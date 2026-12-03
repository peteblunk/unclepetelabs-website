import fs from 'fs/promises';
import path from 'path';
import { NSCA_CURRICULUM_LABS } from './curriculum-blueprint';
import { getStudyDirectoryPath, listAllChapterLabEntries } from './study-catalog';

export interface UnifiedFlashcardItem {
  uid: string;
  id: string;
  chapterId: string;
  chapterBadge: string;
  chapterLabel: string;
  chapterTitle: string;
  term: string;
  system: string;
  definition: string;
  context: string;
}

export interface ChapterFlashcardDeck {
  chapterId: string;
  order: number;
  badge: string;
  numberLabel: string;
  title: string;
  viewerHref: string;
  cards: UnifiedFlashcardItem[];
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

function parseVocabItemsFromHtml(html: string): Array<{
  id: string;
  term: string;
  system: string;
  definition: string;
  context: string;
}> {
  const rawSlice = extractVocabArraySlice(html);
  if (!rawSlice) return [];

  // Strip full-line // comments, quote known object keys, and remove trailing commas
  const normalized = rawSlice
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/([{,]\s*)(id|term|system|section|definition|context|question|answer|distractors)\s*:/g, '$1"$2":')
    .replace(/,\s*([}\]])/g, '$1');

  try {
    const parsed = JSON.parse(normalized) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((obj) => obj && typeof obj.id === 'string' && typeof obj.term === 'string')
      .map((obj) => ({
        id: String(obj.id),
        term: String(obj.term),
        system: String(obj.system ?? obj.section ?? 'General'),
        definition: String(obj.definition ?? ''),
        context: String(obj.context ?? ''),
      }));
  } catch {
    return [];
  }
}

export async function loadAllChapterFlashcardDecks(): Promise<ChapterFlashcardDeck[]> {
  const studyDir = getStudyDirectoryPath();
  const entries = await listAllChapterLabEntries();
  const decks: ChapterFlashcardDeck[] = [];

  for (const entry of entries) {
    if (!entry.hasQuestions) continue;

    let rawItems: Array<{
      id: string;
      term: string;
      system: string;
      definition: string;
      context: string;
    }> = [];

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
      viewerHref: entry.viewerHref,
      cards: rawItems.map((item) => ({
        uid: `${entry.chapterId}::${item.id}`,
        id: item.id,
        chapterId: entry.chapterId,
        chapterBadge: entry.badge,
        chapterLabel: entry.numberLabel,
        chapterTitle: entry.title,
        term: item.term,
        system: item.system,
        definition: item.definition,
        context: item.context,
      })),
    });
  }

  return decks.sort((a, b) => a.order - b.order);
}
