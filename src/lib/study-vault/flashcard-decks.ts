import fs from 'fs/promises';
import path from 'path';
import {
  NSCA_CURRICULUM_LABS,
  type ExamQuestionType,
} from './curriculum-blueprint';
import { getStudyDirectoryPath, listAllChapterLabEntries } from './study-catalog';

export interface UnifiedFlashcardItem {
  uid: string;
  id: string;
  chapterId: string;
  chapterOrder: number;
  chapterBadge: string;
  chapterLabel: string;
  chapterTitle: string;
  domains: string[];
  questionType: ExamQuestionType;
  term: string;
  system: string;
  definition: string;
  context: string;
  question?: string;
  answer?: string;
  distractors?: string[];
}

export interface ChapterFlashcardDeck {
  chapterId: string;
  order: number;
  badge: string;
  numberLabel: string;
  title: string;
  domains: string[];
  viewerHref: string;
  cards: UnifiedFlashcardItem[];
}

export interface CurriculumUnitOutline {
  chapterId: string;
  order: number;
  badge: string;
  numberLabel: string;
  title: string;
  domains: string[];
  hasQuestions: boolean;
  questionCount: number;
  viewerHref: string;
}

function extractVocabArraySlice(html: string): string | null {
  const markerMatch = html.match(/(?:const|let|var)\s+VOCAB_DATA\s*=\s*\[/);
  if (!markerMatch || markerMatch.index === undefined) return null;

  const openBracketIdx = html.indexOf('[', markerMatch.index);
  if (openBracketIdx === -1) return null;

  let depth = 0;
  let inString: '"' | "'" | '`' | null = null;
  let escaped = false;
  let inLineComment = false;

  for (let i = openBracketIdx; i < html.length; i++) {
    const ch = html[i];
    const next = html[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === inString) {
        inString = null;
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      inString = ch;
      continue;
    }

    if (ch === '[') {
      depth++;
    } else if (ch === ']') {
      depth--;
      if (depth === 0) {
        return html.slice(openBracketIdx, i + 1);
      }
    }
  }

  return null;
}

/**
 * Converts a JS array literal from standalone study HTML into strict JSON
 * without mutating characters inside quoted string literals.
 */
function normalizeJsArrayToJson(rawSlice: string): string {
  let out = '';
  let i = 0;
  let inString: '"' | "'" | null = null;
  let escaped = false;

  while (i < rawSlice.length) {
    const ch = rawSlice[i];
    const next = rawSlice[i + 1];

    if (inString) {
      if (escaped) {
        out += ch;
        escaped = false;
      } else if (ch === '\\') {
        out += ch;
        escaped = true;
      } else if (ch === inString) {
        out += '"';
        inString = null;
      } else if (ch === '"' && inString === "'") {
        out += '\\"';
      } else {
        out += ch;
      }
      i++;
      continue;
    }

    // Strip // line comments outside strings
    if (ch === '/' && next === '/') {
      while (i < rawSlice.length && rawSlice[i] !== '\n') {
        i++;
      }
      continue;
    }

    // Strip /* block comments */ outside strings
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < rawSlice.length && !(rawSlice[i] === '*' && rawSlice[i + 1] === '/')) {
        i++;
      }
      i += 2;
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = ch;
      out += '"';
      i++;
      continue;
    }

    // Quote unquoted identifier object keys after '{' or ','
    if (ch === '{' || ch === ',') {
      out += ch;
      i++;
      while (i < rawSlice.length && /\s/.test(rawSlice[i])) {
        // Also skip comments between comma/brace and next key
        if (rawSlice[i] === '\n' || rawSlice[i] === '\r' || rawSlice[i] === ' ' || rawSlice[i] === '\t') {
          out += rawSlice[i];
          i++;
        } else {
          break;
        }
      }
      // Skip any // comments before the key
      while (rawSlice[i] === '/' && rawSlice[i + 1] === '/') {
        while (i < rawSlice.length && rawSlice[i] !== '\n') {
          i++;
        }
        while (i < rawSlice.length && /\s/.test(rawSlice[i])) {
          out += rawSlice[i];
          i++;
        }
      }

      const keyMatch = rawSlice.slice(i).match(/^([A-Za-z_$][A-Za-z0-9_$]*)\s*:/);
      if (keyMatch) {
        out += `"${keyMatch[1]}":`;
        i += keyMatch[0].length;
      }
      continue;
    }

    out += ch;
    i++;
  }

  // Remove trailing commas outside strings (safe on structural closing brackets/braces)
  return out.replace(/,(\s*[}\]])/g, '$1');
}

interface ParsedRawVocabItem {
  id: string;
  term: string;
  system: string;
  definition: string;
  context: string;
  domain?: string;
  domains?: string[];
  questionType?: ExamQuestionType;
  question?: string;
  answer?: string;
  distractors?: string[];
}

function normalizeQuestionType(val: unknown): ExamQuestionType {
  if (val === 'applied' || val === 'calculation' || val === 'scenario' || val === 'recall') {
    return val;
  }
  return 'recall';
}

function parseVocabItemsFromHtml(html: string): ParsedRawVocabItem[] {
  const rawSlice = extractVocabArraySlice(html);
  if (!rawSlice) return [];

  const normalized = normalizeJsArrayToJson(rawSlice);

  try {
    const parsed = JSON.parse(normalized) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((obj) => obj && typeof obj.id === 'string' && typeof obj.term === 'string')
      .map((obj) => {
        const distractorsRaw = Array.isArray(obj.distractors)
          ? obj.distractors.filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
          : undefined;
        const domainsRaw = Array.isArray(obj.domains)
          ? obj.domains.filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
          : undefined;

        return {
          id: String(obj.id),
          term: String(obj.term),
          system: String(obj.system ?? obj.section ?? 'General'),
          definition: String(obj.definition ?? ''),
          context: String(obj.context ?? ''),
          domain: typeof obj.domain === 'string' ? obj.domain : undefined,
          domains: domainsRaw,
          questionType: normalizeQuestionType(obj.questionType),
          question: typeof obj.question === 'string' && obj.question.trim() ? obj.question.trim() : undefined,
          answer: typeof obj.answer === 'string' && obj.answer.trim() ? obj.answer.trim() : undefined,
          distractors: distractorsRaw && distractorsRaw.length > 0 ? distractorsRaw : undefined,
        };
      });
  } catch {
    return [];
  }
}

export async function loadCurriculumOutlineAndDecks(): Promise<{
  units: CurriculumUnitOutline[];
  decks: ChapterFlashcardDeck[];
}> {
  const studyDir = getStudyDirectoryPath();
  const entries = await listAllChapterLabEntries();
  const decks: ChapterFlashcardDeck[] = [];

  const units: CurriculumUnitOutline[] = entries
    .map((entry) => ({
      chapterId: entry.chapterId,
      order: entry.order,
      badge: entry.badge,
      numberLabel: entry.numberLabel,
      title: entry.title,
      domains: entry.domains,
      hasQuestions: entry.hasQuestions,
      questionCount: entry.questionCount,
      viewerHref: entry.viewerHref,
    }))
    .sort((a, b) => a.order - b.order);

  for (const entry of entries) {
    if (!entry.hasQuestions) continue;

    let rawItems: ParsedRawVocabItem[] = [];

    if (entry.standaloneSlug) {
      const fullPath = path.join(studyDir, entry.standaloneSlug);
      const html = await fs.readFile(fullPath, 'utf8').catch(() => '');
      if (html) {
        rawItems = parseVocabItemsFromHtml(html);
      }
    } else {
      const bp = NSCA_CURRICULUM_LABS.find((b) => b.chapterId === entry.chapterId);
      if (bp && bp.questions.length > 0) {
        rawItems = bp.questions.map((q) => ({
          id: q.id,
          term: q.term,
          system: q.section,
          definition: q.definition,
          context: q.context,
          domain: q.domain,
          questionType: q.questionType ?? 'recall',
          question: q.question,
          answer: q.answer,
          distractors: q.distractors,
        }));
      }
    }

    if (rawItems.length === 0) continue;

    decks.push({
      chapterId: entry.chapterId,
      order: entry.order,
      badge: entry.badge,
      numberLabel: entry.numberLabel,
      title: entry.title,
      domains: entry.domains,
      viewerHref: entry.viewerHref,
      cards: rawItems.map((item) => {
        const itemDomains =
          item.domains && item.domains.length > 0
            ? item.domains
            : item.domain
              ? [item.domain]
              : entry.domains;

        return {
          uid: `${entry.chapterId}::${item.id}`,
          id: item.id,
          chapterId: entry.chapterId,
          chapterOrder: entry.order,
          chapterBadge: entry.badge,
          chapterLabel: entry.numberLabel,
          chapterTitle: entry.title,
          domains: itemDomains,
          questionType: item.questionType ?? 'recall',
          term: item.term,
          system: item.system,
          definition: item.definition,
          context: item.context,
          question: item.question,
          answer: item.answer,
          distractors: item.distractors,
        };
      }),
    });
  }

  return {
    units,
    decks: decks.sort((a, b) => a.order - b.order),
  };
}

export async function loadAllChapterFlashcardDecks(): Promise<ChapterFlashcardDeck[]> {
  const { decks } = await loadCurriculumOutlineAndDecks();
  return decks;
}
