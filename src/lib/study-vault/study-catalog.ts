import fs from 'fs/promises';
import path from 'path';
import {
  NSCA_CURRICULUM_LABS,
  type ChapterLabBlueprint,
} from './curriculum-blueprint';

export type StudyDocCategory = 'schedule' | 'quiz' | 'resource';

export interface StudyDocumentMeta {
  slug: string;
  filename: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  category: StudyDocCategory;
  chapterId?: string;
  chapterNumber?: number;
  termCount?: number;
  extension: string;
  sizeKb: number;
  updatedAtIso: string;
}

export interface ChapterLabCatalogEntry {
  chapterId: string;
  order: number;
  badge: string;
  numberLabel: string;
  title: string;
  domains: string[];
  priority: boolean;
  targetDate: string;
  sections: string[];
  hasQuestions: boolean;
  questionCount: number;
  requiredPct: number;
  viewerHref: string;
  standaloneSlug?: string;
  expectedStandaloneFilename: string;
}

const ALLOWED_EXTENSIONS = new Set(['.html', '.htm', '.pdf', '.md', '.txt']);
const SAFE_SLUG_PATTERN = /^[a-zA-Z0-9._-]+$/;

export function getStudyDirectoryPath(): string {
  return path.join(process.cwd(), 'study');
}

function humanizeFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, '');
  return withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function classifyStudyDocument(filename: string): {
  category: StudyDocCategory;
  chapterId?: string;
  chapterNumber?: number;
  shortLabel: string;
} {
  const lower = filename.toLowerCase();
  const chapterMatch = lower.match(/chapter[_-]?(\d+)/i) || lower.match(/\bch[_-]?(\d+)\b/i);
  const isAppendix = lower.includes('appendix');

  if (lower.includes('schedule') || lower.includes('progress_tracker')) {
    return {
      category: 'schedule',
      shortLabel: 'MASTER SCHEDULE',
    };
  }

  if (
    isAppendix &&
    (lower.includes('quiz') ||
      lower.includes('flashcard') ||
      lower.includes('vocab') ||
      lower.includes('study_suite'))
  ) {
    return {
      category: 'quiz',
      chapterNumber: 26,
      chapterId: 'app',
      shortLabel: 'APPENDIX QUIZ',
    };
  }

  if (
    chapterMatch ||
    lower.includes('quiz') ||
    lower.includes('flashcard') ||
    lower.includes('study_suite')
  ) {
    const num = chapterMatch ? parseInt(chapterMatch[1], 10) : undefined;
    return {
      category: 'quiz',
      chapterNumber: num,
      chapterId: num ? `ch${num}` : undefined,
      shortLabel: num ? `CH. ${num} QUIZ & CARDS` : 'QUIZ & FLASHCARDS',
    };
  }

  return {
    category: 'resource',
    shortLabel: humanizeFilename(filename).slice(0, 20).toUpperCase(),
  };
}

function extractHtmlMetadata(
  htmlSource: string,
  fallbackFilename: string,
  category: StudyDocCategory,
  chapterNumber?: number
): {
  title: string;
  subtitle: string;
  termCount?: number;
} {
  const titleMatch = htmlSource.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch?.[1]?.replace(/\s+/g, ' ').trim();

  const cleanTitle = rawTitle
    ? rawTitle
        .replace(/&amp;/g, '&')
        .replace(/&bull;/g, '•')
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
    : humanizeFilename(fallbackFilename);

  if (category === 'quiz') {
    const questionsMatch = htmlSource.match(/(\d+)\s+Questions\s+Available/i);
    const categoriesMatch = htmlSource.match(/All\s+Categories\s*\((\d+)\)/i);
    const termsMatch = htmlSource.match(/(\d+)\s+Terms\s+Available/i);

    const parsedQuestions = questionsMatch ? parseInt(questionsMatch[1], 10) : undefined;
    const parsedCards = categoriesMatch ? parseInt(categoriesMatch[1], 10) : undefined;
    const parsedTerms = termsMatch ? parseInt(termsMatch[1], 10) : undefined;

    const parsedCount = parsedQuestions ?? parsedTerms ?? parsedCards;
    const termPart =
      parsedQuestions && parsedCards
        ? `${parsedQuestions} Exam Questions & ${parsedCards} Flashcards`
        : parsedQuestions
          ? `${parsedQuestions} Exam-Style Questions`
          : parsedTerms
            ? `${parsedTerms} Vocabulary Terms`
            : 'Interactive Quiz & 3D Flashcards';

    const chLabel =
      chapterNumber === 26 ? 'Appendix' : chapterNumber ? `Chapter ${chapterNumber}` : 'Chapter';
    return {
      title: cleanTitle,
      subtitle: `${termPart} • Unlimited Retakes • 85%+ Required to Pass ${chLabel}`,
      termCount: parsedCount,
    };
  }

  const badgeMatch = htmlSource.match(/NSCA[^<]{3,80}/i);
  const planMatch = htmlSource.match(/\d+-Week[^<]{3,90}/i);
  const subtitleParts = [badgeMatch?.[0]?.trim(), planMatch?.[0]?.trim()].filter(Boolean);

  const subtitle =
    subtitleParts.length > 0
      ? subtitleParts.join(' • ').replace(/&amp;/g, '&')
      : 'Interactive HTML Study Module';

  return { title: cleanTitle, subtitle };
}

function sortStudyDocuments(a: StudyDocumentMeta, b: StudyDocumentMeta): number {
  const rank = (cat: StudyDocCategory) => (cat === 'schedule' ? 0 : cat === 'quiz' ? 1 : 2);
  if (rank(a.category) !== rank(b.category)) {
    return rank(a.category) - rank(b.category);
  }
  if (a.chapterNumber !== undefined && b.chapterNumber !== undefined && a.chapterNumber !== b.chapterNumber) {
    return a.chapterNumber - b.chapterNumber;
  }
  return a.title.localeCompare(b.title);
}

export async function listStudyDocuments(): Promise<StudyDocumentMeta[]> {
  const studyDir = getStudyDirectoryPath();

  let entries: string[] = [];
  try {
    entries = await fs.readdir(studyDir);
  } catch {
    return [];
  }

  const docs: StudyDocumentMeta[] = [];

  for (const entry of entries) {
    if (!SAFE_SLUG_PATTERN.test(entry)) continue;
    const ext = path.extname(entry).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) continue;

    const fullPath = path.join(studyDir, entry);
    const stat = await fs.stat(fullPath).catch(() => null);
    if (!stat || !stat.isFile()) continue;

    const classification = classifyStudyDocument(entry);
    let title = humanizeFilename(entry);
    let subtitle = `${ext.replace('.', '').toUpperCase()} Study Resource`;
    let termCount: number | undefined;

    if (ext === '.html' || ext === '.htm') {
      const headChunk = await fs
        .readFile(fullPath, 'utf8')
        .then((content) => content.slice(0, 12000))
        .catch(() => '');
      if (headChunk) {
        const extracted = extractHtmlMetadata(
          headChunk,
          entry,
          classification.category,
          classification.chapterNumber
        );
        title = extracted.title;
        subtitle = extracted.subtitle;
        termCount = extracted.termCount;
      }
    }

    docs.push({
      slug: entry,
      filename: entry,
      title,
      shortLabel: classification.shortLabel,
      subtitle,
      category: classification.category,
      chapterId: classification.chapterId,
      chapterNumber: classification.chapterNumber,
      termCount,
      extension: ext.replace('.', '').toUpperCase(),
      sizeKb: Math.max(1, Math.round(stat.size / 1024)),
      updatedAtIso: stat.mtime.toISOString(),
    });
  }

  return docs.sort(sortStudyDocuments);
}

export async function listAllChapterLabEntries(): Promise<ChapterLabCatalogEntry[]> {
  const docs = await listStudyDocuments();
  const docsByChapterId = new Map<string, StudyDocumentMeta>();

  for (const doc of docs) {
    if (doc.category === 'quiz' && doc.chapterId) {
      docsByChapterId.set(doc.chapterId, doc);
    }
  }

  return NSCA_CURRICULUM_LABS.map((lab: ChapterLabBlueprint) => {
    const standaloneDoc = docsByChapterId.get(lab.chapterId);
    const hasStandalone = Boolean(standaloneDoc);
    const inlineCount = lab.questions.length;
    const questionCount = hasStandalone ? standaloneDoc?.termCount ?? 1 : inlineCount;
    const hasQuestions = hasStandalone || inlineCount > 0;

    return {
      chapterId: lab.chapterId,
      order: lab.order,
      badge: lab.badge,
      numberLabel: lab.numberLabel,
      title: lab.title,
      domains: lab.domains,
      priority: lab.priority,
      targetDate: lab.targetDate,
      sections: lab.sections,
      hasQuestions,
      questionCount,
      requiredPct: lab.passThresholdPct,
      viewerHref: standaloneDoc
        ? `/study/${encodeURIComponent(standaloneDoc.slug)}`
        : `/study/lab/${encodeURIComponent(lab.chapterId)}`,
      standaloneSlug: standaloneDoc?.slug,
      expectedStandaloneFilename: lab.expectedStandaloneFilename,
    };
  });
}

export async function resolveStudyDocumentFile(slug: string): Promise<{
  fullPath: string;
  contentType: string;
  meta: StudyDocumentMeta;
} | null> {
  if (!SAFE_SLUG_PATTERN.test(slug)) return null;

  const studyDir = path.resolve(getStudyDirectoryPath());
  const fullPath = path.resolve(studyDir, slug);

  if (!fullPath.startsWith(studyDir + path.sep)) {
    return null;
  }

  const ext = path.extname(slug).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) return null;

  const docs = await listStudyDocuments();
  const meta = docs.find((d) => d.slug === slug);
  if (!meta) return null;

  const contentTypeMap: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.htm': 'text/html; charset=utf-8',
    '.pdf': 'application/pdf',
    '.md': 'text/markdown; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
  };

  return {
    fullPath,
    contentType: contentTypeMap[ext] || 'application/octet-stream',
    meta,
  };
}
