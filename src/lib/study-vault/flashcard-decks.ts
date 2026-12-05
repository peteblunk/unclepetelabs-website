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
  quizItems: UnifiedFlashcardItem[];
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

function extractNamedArraySlice(html: string, identifier: string): string | null {
  const regex = new RegExp(`(?:const|let|var)\\s+${identifier}\\s*=\\s*\\[`);
  const markerMatch = html.match(regex);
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

    if (ch === '/' && next === '/') {
      while (i < rawSlice.length && rawSlice[i] !== '\n') {
        i++;
      }
      continue;
    }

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

    if (ch === '{' || ch === ',') {
      out += ch;
      i++;
      while (i < rawSlice.length && /\s/.test(rawSlice[i])) {
        out += rawSlice[i];
        i++;
      }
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

function inferQuestionType(
  explicitType: unknown,
  stem?: string
): ExamQuestionType {
  if (
    explicitType === 'applied' ||
    explicitType === 'calculation' ||
    explicitType === 'scenario' ||
    explicitType === 'recall'
  ) {
    return explicitType;
  }
  if (!stem) return 'recall';
  if (/\b(client|lifter|shot-putter|athlete|trainer|hike|jog|cycling|sprint)\b/i.test(stem)) {
    return 'scenario';
  }
  if (/^(why|how|following|during|when|under which)\b/i.test(stem.trim())) {
    return 'applied';
  }
  return 'recall';
}

function parseVocabItemsFromSlice(rawSlice: string | null): ParsedRawVocabItem[] {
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
        const qText =
          typeof obj.question === 'string' && obj.question.trim() ? obj.question.trim() : undefined;

        return {
          id: String(obj.id),
          term: String(obj.term),
          system: String(obj.system ?? obj.category ?? obj.section ?? 'General'),
          definition: String(obj.definition ?? ''),
          context: String(obj.context ?? ''),
          domain: typeof obj.domain === 'string' ? obj.domain : undefined,
          domains: domainsRaw,
          questionType: inferQuestionType(obj.questionType, qText),
          question: qText,
          answer: typeof obj.answer === 'string' && obj.answer.trim() ? obj.answer.trim() : undefined,
          distractors: distractorsRaw && distractorsRaw.length > 0 ? distractorsRaw : undefined,
        };
      });
  } catch {
    return [];
  }
}

function parseQuizBankFromSlice(rawSlice: string | null): ParsedRawVocabItem[] {
  if (!rawSlice) return [];
  const normalized = normalizeJsArrayToJson(rawSlice);

  try {
    const parsed = JSON.parse(normalized) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (obj) =>
          obj &&
          typeof obj.id === 'string' &&
          typeof obj.stem === 'string' &&
          Array.isArray(obj.options)
      )
      .map((obj) => {
        const opts = (obj.options as unknown[]).map((o) => String(o));
        const correctIdx = typeof obj.correct === 'number' ? obj.correct : 0;
        const correctAnswer = opts[correctIdx] ?? opts[0] ?? '';
        const distractors = opts.filter((_, idx) => idx !== correctIdx);
        const topic = String(obj.topic ?? 'General');
        const stem = String(obj.stem).trim();
        const rationale = String(obj.rationale ?? '');
        const distractorNote =
          typeof obj.distractorNote === 'string' && obj.distractorNote.trim()
            ? `Why distractors fail: ${obj.distractorNote.trim()}`
            : '';

        const domainsRaw = Array.isArray(obj.domains)
          ? obj.domains.filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
          : /Practical Application/i.test(topic)
            ? ['Foundations', 'Domain II']
            : undefined;

        return {
          id: String(obj.id),
          term: `${topic} (${String(obj.id)})`,
          system: topic,
          definition: `Correct: ${correctAnswer}. ${rationale}`.trim(),
          context: distractorNote,
          domain: typeof obj.domain === 'string' ? obj.domain : undefined,
          domains: domainsRaw,
          questionType: inferQuestionType(obj.questionType, stem),
          question: stem,
          answer: correctAnswer,
          distractors,
        };
      });
  } catch {
    return [];
  }
}

function toUnifiedItem(
  entry: {
    chapterId: string;
    order: number;
    badge: string;
    numberLabel: string;
    title: string;
    domains: string[];
  },
  item: ParsedRawVocabItem
): UnifiedFlashcardItem {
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

    let rawCards: ParsedRawVocabItem[] = [];
    let rawQuizItems: ParsedRawVocabItem[] = [];

    if (entry.standaloneSlug) {
      const fullPath = path.join(studyDir, entry.standaloneSlug);
      const html = await fs.readFile(fullPath, 'utf8').catch(() => '');
      if (html) {
        const vocabSlice = extractNamedArraySlice(html, 'VOCAB_DATA');
        if (vocabSlice) {
          rawCards = parseVocabItemsFromSlice(vocabSlice);
          rawQuizItems = rawCards;
        } else {
          const fcSlice = extractNamedArraySlice(html, 'FLASHCARD_DECK');
          const qbSlice = extractNamedArraySlice(html, 'QUIZ_BANK');
          rawCards = parseVocabItemsFromSlice(fcSlice);
          rawQuizItems = parseQuizBankFromSlice(qbSlice);
          if (rawCards.length === 0 && rawQuizItems.length > 0) {
            rawCards = rawQuizItems;
          }
          if (rawQuizItems.length === 0 && rawCards.length > 0) {
            rawQuizItems = rawCards;
          }
        }
      }
    } else {
      const bp = NSCA_CURRICULUM_LABS.find((b) => b.chapterId === entry.chapterId);
      if (bp && bp.questions.length > 0) {
        rawCards = bp.questions.map((q) => ({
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
        rawQuizItems = rawCards;
      }
    }

    if (rawCards.length === 0 && rawQuizItems.length === 0) continue;

    decks.push({
      chapterId: entry.chapterId,
      order: entry.order,
      badge: entry.badge,
      numberLabel: entry.numberLabel,
      title: entry.title,
      domains: entry.domains,
      viewerHref: entry.viewerHref,
      cards: rawCards.map((item) => toUnifiedItem(entry, item)),
      quizItems: rawQuizItems.map((item) => toUnifiedItem(entry, item)),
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
