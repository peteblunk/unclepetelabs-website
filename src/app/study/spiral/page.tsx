import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { isStudySessionAuthenticated } from '@/lib/study-vault/study-auth';
import { listStudyDocuments } from '@/lib/study-vault/study-catalog';
import { loadCurriculumOutlineAndDecks } from '@/lib/study-vault/flashcard-decks';
import SpiralReviewClient from '@/components/study/SpiralReviewClient';
import type { SpiralMode } from '@/hooks/useSpiralReviewLab';

export const metadata: Metadata = {
  title: 'Cumulative Spiral Review & Unlock Gate | Uncle Pete Labs',
  robots: {
    index: false,
    follow: false,
  },
};

interface SpiralReviewPageProps {
  searchParams: Promise<{ mode?: string; target?: string }>;
}

export default async function SpiralReviewPage({ searchParams }: SpiralReviewPageProps) {
  const authenticated = await isStudySessionAuthenticated();
  if (!authenticated) {
    redirect('/study');
  }

  const [{ units, decks }, allDocs, resolvedSearch] = await Promise.all([
    loadCurriculumOutlineAndDecks(),
    listStudyDocuments(),
    searchParams,
  ]);

  const initialMode: SpiralMode = resolvedSearch?.mode === 'gate' ? 'gate' : 'warmup';
  const initialTargetChapterId = resolvedSearch?.target
    ? decodeURIComponent(resolvedSearch.target).toLowerCase()
    : undefined;

  const totalItems = decks.reduce((acc, d) => acc + d.cards.length, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#04070d]">
      {/* Compact Cyber-Egyptian Vault Toolbar */}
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
              className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#33ff33]/80 bg-[#33ff33]/15 text-[#33ff33] font-bold shrink-0"
            >
              ↻ SPIRAL &amp; GATE
            </Link>
            <Link
              href="/study/flashcards"
              className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#ffaa00]/45 text-[#ffaa00] hover:border-[#ffaa00] hover:bg-[#ffaa00]/10 transition-colors shrink-0"
            >
              ⇄ FLASHCARD MIXER
            </Link>
            {allDocs.map((doc) => (
              <Link
                key={doc.slug}
                href={`/study/${encodeURIComponent(doc.slug)}`}
                className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#00ffff]/20 text-slate-300 hover:border-[#00ffff]/60 hover:text-[#00ffff] transition-colors shrink-0"
              >
                {doc.shortLabel}
              </Link>
            ))}
          </nav>
        </div>

        <span className="text-[11px] text-[#33ff33] uppercase tracking-widest hidden md:inline shrink-0">
          {totalItems} ITEMS ACROSS {decks.length} CHAPTERS
        </span>
      </header>

      <SpiralReviewClient
        units={units}
        decks={decks}
        initialMode={initialMode}
        initialTargetChapterId={initialTargetChapterId}
      />
    </div>
  );
}
