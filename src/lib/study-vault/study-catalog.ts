import fs from 'fs/promises';
import path from 'path';

export interface StudyDocumentMeta {
  slug: string;
  filename: string;
  title: string;
  subtitle: string;
  extension: string;
  sizeKb: number;
  updatedAtIso: string;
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

function extractHtmlMetadata(htmlSource: string, fallbackFilename: string): {
  title: string;
  subtitle: string;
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

  const badgeMatch = htmlSource.match(/NSCA[^<]{3,80}/i);
  const planMatch = htmlSource.match(/\d+-Week[^<]{3,90}/i);
  const subtitleParts = [badgeMatch?.[0]?.trim(), planMatch?.[0]?.trim()].filter(Boolean);

  const subtitle =
    subtitleParts.length > 0
      ? subtitleParts.join(' • ').replace(/&amp;/g, '&')
      : 'Interactive HTML Study Module';

  return { title: cleanTitle, subtitle };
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

    let title = humanizeFilename(entry);
    let subtitle = `${ext.replace('.', '').toUpperCase()} Study Resource`;

    if (ext === '.html' || ext === '.htm') {
      const headChunk = await fs
        .readFile(fullPath, 'utf8')
        .then((content) => content.slice(0, 8192))
        .catch(() => '');
      if (headChunk) {
        const extracted = extractHtmlMetadata(headChunk, entry);
        title = extracted.title;
        subtitle = extracted.subtitle;
      }
    }

    docs.push({
      slug: entry,
      filename: entry,
      title,
      subtitle,
      extension: ext.replace('.', '').toUpperCase(),
      sizeKb: Math.max(1, Math.round(stat.size / 1024)),
      updatedAtIso: stat.mtime.toISOString(),
    });
  }

  return docs.sort((a, b) => a.title.localeCompare(b.title));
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
