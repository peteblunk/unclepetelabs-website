import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { ChevronLeft, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isStudySessionAuthenticated } from '@/lib/study-vault/study-auth';
import {
  listStudyDocuments,
  resolveStudyDocumentFile,
} from '@/lib/study-vault/study-catalog';

export const metadata: Metadata = {
  title: 'Study Scroll Viewer | Uncle Pete Labs',
  robots: {
    index: false,
    follow: false,
  },
};

interface StudyViewerPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string }>;
}

export default async function StudyDocumentViewerPage({
  params,
  searchParams,
}: StudyViewerPageProps) {
  const authenticated = await isStudySessionAuthenticated();
  if (!authenticated) {
    redirect('/study');
  }

  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const decodedSlug = decodeURIComponent(slug);
  const resolved = await resolveStudyDocumentFile(decodedSlug);

  if (!resolved) {
    notFound();
  }

  const allDocs = await listStudyDocuments();
  const modeQuery =
    resolvedSearch?.mode && ['quiz', 'flashcards', 'glossary'].includes(resolvedSearch.mode)
      ? `?mode=${encodeURIComponent(resolvedSearch.mode)}`
      : '';
  const rawDocHref = `/api/study/doc/${encodeURIComponent(resolved.meta.slug)}${modeQuery}`;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#04070d] overflow-hidden">
      {/* Compact Cyber-Egyptian Vault Toolbar with Quick-Switch Pills */}
      <header className="h-12 px-4 bg-[#05080f] border-b border-[#00ffff]/30 flex items-center justify-between gap-3 font-mono shrink-0 overflow-x-auto">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/study"
            className="text-xs text-[#33ff33] hover:text-[#00ffff] transition-colors flex items-center gap-1 uppercase tracking-widest shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
            VAULT
          </Link>

          <span className="text-slate-700">|</span>

          <nav className="flex items-center gap-1.5" aria-label="Study documents">
            <Link
              href="/study/spiral"
              className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#33ff33]/50 text-[#33ff33] hover:border-[#33ff33] hover:bg-[#33ff33]/10 transition-colors shrink-0"
            >
              ↻ SPIRAL &amp; GATE
            </Link>
            <Link
              href="/study/flashcards"
              className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#ffaa00]/45 text-[#ffaa00] hover:border-[#ffaa00] hover:bg-[#ffaa00]/10 transition-colors shrink-0"
            >
              ⇄ FLASHCARD MIXER
            </Link>
            {allDocs.map((doc) => {
              const isActive = doc.slug === resolved.meta.slug;
              return (
                <Link
                  key={doc.slug}
                  href={`/study/${encodeURIComponent(doc.slug)}`}
                  className={cn(
                    'px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border transition-colors shrink-0',
                    isActive
                      ? 'border-[#33ff33]/70 bg-[#33ff33]/15 text-[#33ff33] font-bold'
                      : 'border-[#00ffff]/20 text-slate-300 hover:border-[#00ffff]/60 hover:text-[#00ffff]'
                  )}
                >
                  {doc.shortLabel}
                </Link>
              );
            })}
          </nav>
        </div>

        <a
          href={rawDocHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] text-[#00ffff] hover:text-[#33ff33] transition-colors flex items-center gap-1 uppercase tracking-widest shrink-0"
        >
          STANDALONE_TAB
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </header>

      {/* Isolated Same-Origin Document Frame (preserves localStorage & Tailwind CDN styling) */}
      <iframe
        src={rawDocHref}
        title={resolved.meta.title}
        className="w-full flex-1 border-0 bg-white"
      />
    </div>
  );
}
