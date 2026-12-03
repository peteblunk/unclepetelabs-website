import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { isStudySessionAuthenticated } from '@/lib/study-vault/study-auth';
import { getChapterLabBlueprint } from '@/lib/study-vault/curriculum-blueprint';
import { listAllChapterLabEntries } from '@/lib/study-vault/study-catalog';
import ChapterMasteryLabClient from '@/components/study/ChapterMasteryLabClient';

export const metadata: Metadata = {
  title: 'Chapter Mastery Lab | Uncle Pete Labs',
  robots: {
    index: false,
    follow: false,
  },
};

interface ChapterLabPageProps {
  params: Promise<{ chapterId: string }>;
  searchParams: Promise<{ mode?: string }>;
}

export default async function ChapterLabPage({
  params,
  searchParams,
}: ChapterLabPageProps) {
  const authenticated = await isStudySessionAuthenticated();
  if (!authenticated) {
    redirect('/study');
  }

  const [{ chapterId }, resolvedSearch] = await Promise.all([params, searchParams]);
  const decodedId = decodeURIComponent(chapterId).toLowerCase();
  const blueprint = getChapterLabBlueprint(decodedId);

  if (!blueprint) {
    notFound();
  }

  const allEntries = await listAllChapterLabEntries();
  const currentEntryIndex = allEntries.findIndex((entry) => entry.chapterId === decodedId);
  const currentEntry = allEntries[currentEntryIndex];

  const validMode =
    resolvedSearch?.mode === 'flashcards' || resolvedSearch?.mode === 'glossary'
      ? resolvedSearch.mode
      : 'quiz';
  const modeSuffix = resolvedSearch?.mode ? `?mode=${encodeURIComponent(resolvedSearch.mode)}` : '';

  // If a standalone HTML quiz exists in study/ for this chapter (e.g., ch1), redirect seamlessly to its Vault Viewer!
  if (currentEntry?.standaloneSlug) {
    redirect(`/study/${encodeURIComponent(currentEntry.standaloneSlug)}${modeSuffix}`);
  }

  const prevChapter = currentEntryIndex > 0 ? allEntries[currentEntryIndex - 1] : null;
  const nextChapter =
    currentEntryIndex >= 0 && currentEntryIndex < allEntries.length - 1
      ? allEntries[currentEntryIndex + 1]
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#04070d]">
      {/* Compact Cyber-Egyptian Vault Toolbar */}
      <div className="h-12 px-4 bg-[#05080f] border-b border-[#00ffff]/30 flex items-center justify-between gap-3 font-mono shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/study"
            className="text-xs text-[#33ff33] hover:text-[#00ffff] transition-colors flex items-center gap-1 uppercase tracking-widest shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
            VAULT
          </Link>
          <span className="text-slate-700">|</span>
          <Link
            href="/study/spiral"
            className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#33ff33]/50 text-[#33ff33] hover:border-[#33ff33] transition-colors shrink-0"
          >
            ↻ SPIRAL &amp; GATE
          </Link>
          <Link
            href="/study/flashcards"
            className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#ffaa00]/45 text-[#ffaa00] hover:border-[#ffaa00] transition-colors shrink-0"
          >
            ⇄ FLASHCARD MIXER
          </Link>
          <Link
            href="/study/nsca_cpt_study_schedule_progress_tracker.html"
            className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#00ffff]/20 text-slate-300 hover:border-[#00ffff]/60 hover:text-[#00ffff] transition-colors shrink-0"
          >
            MASTER SCHEDULE
          </Link>
          <span className="px-2.5 py-1 rounded-sm text-[11px] uppercase tracking-wider border border-[#33ff33]/70 bg-[#33ff33]/15 text-[#33ff33] font-bold truncate">
            {blueprint.badge} LAB ({blueprint.questions.length > 0 ? 'LIVE' : 'STAGED'})
          </span>
        </div>

        <span className="text-[11px] text-[#ffaa00] uppercase tracking-widest hidden sm:inline">
          85% PASS GATE // UNLIMITED RETRIES
        </span>
      </div>

      <ChapterMasteryLabClient
        blueprint={blueprint}
        prevChapter={prevChapter}
        nextChapter={nextChapter}
        initialMode={validMode}
      />
    </div>
  );
}
