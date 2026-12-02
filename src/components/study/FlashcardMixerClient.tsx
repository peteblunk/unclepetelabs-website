'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  Shuffle,
  Star,
  Check,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChapterFlashcardDeck } from '@/lib/study-vault/flashcard-decks';
import {
  useFlashcardMixer,
  type MixerStatusFilter,
} from '@/hooks/useFlashcardMixer';

interface FlashcardMixerClientProps {
  decks: ChapterFlashcardDeck[];
}

const STATUS_FILTER_OPTIONS: Array<{ value: MixerStatusFilter; label: string }> = [
  { value: 'all', label: 'All Cards' },
  { value: 'needs_work', label: 'Needs Work (Unmastered + Extra Review)' },
  { value: 'extra_review', label: '★ Marked for Extra Review Only' },
  { value: 'unmastered', label: 'Unmastered Only' },
  { value: 'mastered', label: '✓ Mastered Only' },
];

export default function FlashcardMixerClient({ decks }: FlashcardMixerClientProps) {
  const mixer = useFlashcardMixer(decks);
  const current = mixer.currentCard;
  const isMastered = current ? mixer.isCardMastered(current) : false;
  const isExtraReview = current ? mixer.isCardExtraReview(current) : false;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      {/* Sticky Subheader */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="px-3 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-teal-600 flex items-center justify-center text-slate-950 font-extrabold text-xs sm:text-sm shadow-md">
              MIXER
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Multi-Chapter Flashcard Mixer
              </h1>
              <p className="text-xs text-slate-400">
                Study single chapters or mix chapters together • Flag tricky cards for ★ Extra Review
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/study/nsca_cpt_study_schedule_progress_tracker.html"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Study Schedule
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* 1. Chapter Deck Selector + Live Metrics */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Layers className="h-4 w-4 text-teal-400" />
              <span>1. Choose Chapters to Include (Click to Toggle or Mix)</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
                ✓ {mixer.counts.mastered} / {mixer.counts.total} Mastered
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                ★ {mixer.counts.extraReview} Extra Review
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {mixer.counts.needsWork} Need Work
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={mixer.selectAllChapters}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all',
                mixer.isAllChaptersSelected
                  ? 'border-amber-500 bg-amber-500/20 text-amber-300 shadow-sm'
                  : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-amber-500/50'
              )}
            >
              Mix All Chapters ({decks.reduce((acc, d) => acc + d.cards.length, 0)})
            </button>

            {decks.map((deck) => {
              const isSelected = mixer.selectedChapterIds.includes(deck.chapterId);
              const isSolo =
                mixer.selectedChapterIds.length === 1 &&
                mixer.selectedChapterIds[0] === deck.chapterId;

              return (
                <div
                  key={deck.chapterId}
                  className={cn(
                    'inline-flex items-center rounded-xl border overflow-hidden transition-all',
                    isSelected
                      ? 'border-teal-500 bg-teal-500/15 text-teal-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => mixer.toggleChapter(deck.chapterId)}
                    title={`Toggle ${deck.numberLabel} in mixed deck`}
                    className="px-3 py-2 text-xs sm:text-sm font-semibold flex items-center gap-1.5"
                  >
                    <span>{isSelected ? '✓' : '+'}</span>
                    <span>
                      {deck.numberLabel} ({deck.cards.length})
                    </span>
                  </button>
                  {!isSolo && decks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => mixer.selectOnlyChapter(deck.chapterId)}
                      title={`Study ${deck.numberLabel} only`}
                      className="px-2 py-2 text-[10px] uppercase tracking-wider font-bold border-l border-slate-700/80 hover:bg-teal-500/25 text-slate-300"
                    >
                      Only
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Focus / Status Filter + System Filter + Shuffle */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={mixer.statusFilter}
              onChange={(e) => mixer.updateStatusFilter(e.target.value as MixerStatusFilter)}
              aria-label="Filter cards by review status"
              className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:border-teal-500"
            >
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={mixer.systemFilter}
              onChange={(e) => mixer.updateSystemFilter(e.target.value)}
              aria-label="Filter cards by physiological system"
              className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:border-teal-500"
            >
              <option value="All">All Systems / Sections</option>
              {mixer.availableSystems.map((sys) => (
                <option key={sys} value={sys}>
                  {sys}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={mixer.shuffleDeck}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors"
            >
              <Shuffle className="h-3.5 w-3.5 text-teal-400" />
              Shuffle
            </button>
            {mixer.isShuffled && (
              <button
                type="button"
                onClick={mixer.resetOrder}
                title="Restore chapter order"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
            <span className="text-xs sm:text-sm font-bold text-slate-400 px-2">
              {mixer.filteredCards.length > 0
                ? `${mixer.safeIndex + 1} / ${mixer.filteredCards.length}`
                : '0 / 0'}
            </span>
          </div>
        </section>

        {/* 3. 3D Flip Flashcard Stage */}
        {!current ? (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-10 text-center space-y-3">
            <p className="text-lg font-bold text-white">No flashcards match this filter!</p>
            <p className="text-sm text-slate-400">
              {mixer.statusFilter === 'extra_review'
                ? 'You have not flagged any cards for ★ Extra Review in the selected chapter(s) yet.'
                : 'Switch your filter back to "All Cards" or include more chapters above.'}
            </p>
            <button
              type="button"
              onClick={() => mixer.updateStatusFilter('all')}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold"
            >
              Show All Cards
            </button>
          </div>
        ) : (
          <>
            <div className="perspective-1000">
              <div
                onClick={mixer.flipCard}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') mixer.flipCard();
                }}
                className={cn(
                  'relative w-full min-h-[340px] sm:min-h-[380px] cursor-pointer transition-transform duration-500 transform-style-3d',
                  mixer.isFlipped && 'rotate-y-180'
                )}
              >
                {/* Front of Card */}
                <div className="absolute inset-0 backface-hidden rounded-3xl bg-slate-900 border-2 border-slate-800 hover:border-teal-500/60 p-6 sm:p-10 flex flex-col justify-between shadow-lg transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-slate-800 text-white border border-slate-700">
                        {current.chapterBadge}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/15 text-teal-300">
                        {current.system}
                      </span>
                    </div>

                    {isExtraReview ? (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        ★ Extra Review
                      </span>
                    ) : isMastered ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
                        ✓ Mastered
                      </span>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-400">
                        Needs Work
                      </span>
                    )}
                  </div>

                  <div className="text-center my-auto py-6">
                    <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-3">
                      {current.chapterLabel} Vocabulary Term
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                      {current.term}
                    </h2>
                  </div>

                  <div className="text-center text-xs text-slate-400 font-medium">
                    Click card or press{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">
                      Space
                    </kbd>{' '}
                    to flip •{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">
                      R
                    </kbd>{' '}
                    Extra Review •{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">
                      M
                    </kbd>{' '}
                    Mastered
                  </div>
                </div>

                {/* Back of Card */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-slate-900 text-white border-2 border-teal-500 p-6 sm:p-10 flex flex-col justify-between shadow-xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-teal-400">{current.term}</span>
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                      {current.chapterLabel} • {current.system}
                    </span>
                  </div>

                  <div className="my-auto py-4 space-y-4">
                    <p className="text-base sm:text-xl font-medium leading-relaxed text-slate-100">
                      {current.definition}
                    </p>
                    <div className="p-3.5 rounded-xl bg-teal-950/60 border border-teal-700/40 text-xs sm:text-sm text-teal-200 leading-relaxed">
                      <span className="font-bold text-teal-400">Training Application: </span>
                      <span>{current.context}</span>
                    </div>
                  </div>

                  <div className="text-center text-xs text-slate-400">
                    Press{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">
                      Space
                    </kbd>{' '}
                    to flip back
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Button Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={mixer.prevCard}
                className="py-3.5 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-teal-500 font-bold text-sm transition-all"
              >
                &larr; Prev
              </button>

              <button
                type="button"
                onClick={mixer.toggleCurrentExtraReview}
                className={cn(
                  'py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5',
                  isExtraReview
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500 hover:text-slate-950'
                )}
              >
                <Star className="h-4 w-4" />
                {isExtraReview ? 'Extra Review (On)' : 'Mark Extra Review'}
              </button>

              <button
                type="button"
                onClick={mixer.toggleCurrentMastered}
                className={cn(
                  'py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5',
                  isMastered
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-600/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-600 hover:text-white'
                )}
              >
                <Check className="h-4 w-4" />
                {isMastered ? 'Mastered (Undo)' : 'Mark Mastered'}
              </button>

              <button
                type="button"
                onClick={mixer.nextCard}
                className="py-3.5 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-teal-500 font-bold text-sm transition-all"
              >
                Next &rarr;
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
