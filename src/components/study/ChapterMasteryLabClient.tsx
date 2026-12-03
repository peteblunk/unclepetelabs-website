'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Layers,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChapterLabBlueprint } from '@/lib/study-vault/curriculum-blueprint';
import type { ChapterLabCatalogEntry } from '@/lib/study-vault/study-catalog';
import { useChapterMasteryLab, type LabMode } from '@/hooks/useChapterMasteryLab';

interface ChapterMasteryLabClientProps {
  blueprint: ChapterLabBlueprint;
  prevChapter: ChapterLabCatalogEntry | null;
  nextChapter: ChapterLabCatalogEntry | null;
  initialMode?: LabMode;
}

const SCHEDULE_VIEWER_HREF = '/study/nsca_cpt_study_schedule_progress_tracker.html';

export default function ChapterMasteryLabClient({
  blueprint,
  prevChapter,
  nextChapter,
  initialMode = 'quiz',
}: ChapterMasteryLabClientProps) {
  const lab = useChapterMasteryLab(blueprint, initialMode);
  const totalTerms = blueprint.questions.length;
  const hasQuestions = totalTerms > 0;
  const currentQ = lab.quizQuestions[lab.currentQIndex];
  const currentCard = lab.filteredFlashcards[lab.fcIndex];

  const summaryTotal = lab.quizQuestions.length;
  const summaryPct = summaryTotal > 0 ? Math.round((lab.quizScore / summaryTotal) * 100) : 0;
  const summaryNeeded = Math.ceil((blueprint.passThresholdPct / 100) * summaryTotal);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      {/* Top Sticky Lab Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="px-2.5 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white font-extrabold text-xs sm:text-sm shadow-md shrink-0">
              {blueprint.badge}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-lg font-bold tracking-tight text-white truncate">
                  NSCA-CPT {blueprint.numberLabel} Vocabulary &amp; Mastery Lab
                </h1>
                {blueprint.domains.map((dom) => (
                  <span
                    key={dom}
                    className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/15 text-teal-300 border border-teal-500/30"
                  >
                    {dom}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400 truncate">{blueprint.title}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={SCHEDULE_VIEWER_HREF}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Study Schedule
            </Link>

            <nav
              className="inline-flex rounded-xl bg-slate-800 p-1 border border-slate-700"
              role="tablist"
            >
              {(['quiz', 'flashcards', 'glossary'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => lab.setMode(tab)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold capitalize transition-all',
                    lab.mode === tab
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  )}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {lab.chapterLockState ? (
          <section className="rounded-3xl bg-slate-900 border border-amber-500/40 p-8 sm:p-10 text-center space-y-5 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-400">
              <Lock className="h-7 w-7" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Strict Cumulative Gate Active
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {blueprint.numberLabel} Is Currently Locked
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {lab.chapterLockState.type === 'sealed_future' ? (
                  <>
                    Complete <strong>{lab.chapterLockState.blockingLabel}</strong> (85%+ Chapter
                    Quiz) and pass {blueprint.numberLabel}&apos;s{' '}
                    <strong>85%+ Cumulative Spiral Gate</strong> before opening{' '}
                    {blueprint.numberLabel}.
                  </>
                ) : (
                  <>
                    Pass the <strong>{lab.chapterLockState.priorRangeLabel} Cumulative Quiz</strong>{' '}
                    with <strong>85%+</strong> to unlock {blueprint.numberLabel}.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {lab.chapterLockState.type === 'needs_cumulative_gate' && (
                <Link
                  href={`/study/spiral?mode=gate&target=${encodeURIComponent(blueprint.chapterId)}`}
                  className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition-colors"
                >
                  Take {lab.chapterLockState.priorRangeLabel} Cumulative Unlock Quiz &rarr;
                </Link>
              )}
              <Link
                href={SCHEDULE_VIEWER_HREF}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm transition-colors"
              >
                &larr; Return to Study Schedule
              </Link>
            </div>
          </section>
        ) : (
          <>
        {/* Chapter Mastery & 85% Pass Gate Strip */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Chapter Mastery
              </span>
              <span className="text-sm font-bold text-teal-400">
                {hasQuestions
                  ? `${lab.masteredCount} / ${totalTerms} Mastered`
                  : `${blueprint.sections.length} Chapter Sections Prepared`}
              </span>
            </div>

            <div className="w-full sm:w-56">
              <progress
                className="nsca-progress-bar"
                value={hasQuestions ? lab.masteredCount : 0}
                max={hasQuestions ? totalTerms : 100}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-300 font-medium">
              <span className="inline-block w-2 h-2 rounded-full bg-teal-400" />
              <span>
                <strong>Progression Gate:</strong> Score{' '}
                <strong>{blueprint.passThresholdPct}%+</strong> on a quiz to pass{' '}
                {blueprint.numberLabel} &amp; move on (unlimited attempts).
              </span>
            </div>

            {lab.gate.passed ? (
              <span className="px-2.5 py-1 rounded-full font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                ✓ PASSED • Best: {lab.gate.bestScorePct}% ({lab.gate.attempts}{' '}
                {lab.gate.attempts === 1 ? 'Attempt' : 'Attempts'})
              </span>
            ) : hasQuestions ? (
              <span className="px-2.5 py-1 rounded-full font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {lab.gate.attempts > 0
                  ? `Best: ${lab.gate.bestScorePct}% • Need ${blueprint.passThresholdPct}%+ (${lab.gate.attempts} Tries)`
                  : `${blueprint.passThresholdPct}% Required • Unlimited Attempts`}
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                Sections Staged • Awaiting Questions
              </span>
            )}
          </div>
        </div>

        {/* ==================== QUIZ MODE ==================== */}
        {lab.mode === 'quiz' && (
          <section className="space-y-6">
            {lab.quizStage === 'setup' && (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Configure {blueprint.numberLabel} Practice Quiz
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                      Authors: {blueprint.authors} • Target Completion: {blueprint.targetDate}
                    </p>
                  </div>
                  <span className="self-start sm:self-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {hasQuestions ? `${lab.availableQuizPool.length} Terms Available` : '0 Terms Loaded Yet'}
                  </span>
                </div>

                {/* 1. Prepared Chapter Sections Grid */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                    1. Select {blueprint.numberLabel} Section ({blueprint.sections.length} Prepared)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => lab.setSelectedSection('All')}
                      className={cn(
                        'p-3 rounded-xl border text-left transition-all text-sm',
                        lab.selectedSection === 'All'
                          ? 'border-teal-500 bg-teal-500/10 text-teal-300 font-semibold'
                          : 'border-slate-800 hover:border-slate-700 text-slate-200'
                      )}
                    >
                      <div className="font-semibold">All {blueprint.numberLabel} Sections</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {lab.sectionCounts.All ?? 0} terms
                      </div>
                    </button>

                    {blueprint.sections.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => lab.setSelectedSection(sec)}
                        className={cn(
                          'p-3 rounded-xl border text-left transition-all text-sm',
                          lab.selectedSection === sec
                            ? 'border-teal-500 bg-teal-500/10 text-teal-300 font-semibold'
                            : 'border-slate-800 hover:border-slate-700 text-slate-200'
                        )}
                      >
                        <div className="font-semibold leading-snug">{sec}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {hasQuestions ? `${lab.sectionCounts[sec] ?? 0} terms` : 'Section staged'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Quiz Length & 3. Question Pool */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                      2. Quiz Length
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {([10, 20, 'ALL'] as const).map((len) => (
                        <button
                          key={String(len)}
                          type="button"
                          onClick={() => lab.setQuizLength(len)}
                          className={cn(
                            'p-3 rounded-xl border font-semibold text-sm text-center transition-all',
                            lab.quizLength === len
                              ? 'border-teal-500 bg-teal-500/10 text-teal-300'
                              : 'border-slate-800 hover:border-slate-700 text-slate-300'
                          )}
                        >
                          {len === 'ALL' ? 'All Terms' : `${len} Qs`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                      3. Question Pool
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(['all', 'unmastered'] as const).map((pool) => (
                        <button
                          key={pool}
                          type="button"
                          onClick={() => lab.setQuizPool(pool)}
                          className={cn(
                            'p-3 rounded-xl border font-semibold text-sm text-center transition-all',
                            lab.quizPool === pool
                              ? 'border-teal-500 bg-teal-500/10 text-teal-300'
                              : 'border-slate-800 hover:border-slate-700 text-slate-300'
                          )}
                        >
                          {pool === 'all' ? 'All Selected' : 'Needs Review'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {hasQuestions ? (
                  <button
                    type="button"
                    onClick={() => lab.startQuiz()}
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white font-bold text-base shadow-lg transition-all"
                  >
                    Start {blueprint.numberLabel} Quiz &rarr;
                  </button>
                ) : (
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
                      <Sparkles className="h-4 w-4 shrink-0" />
                      <span>
                        {blueprint.numberLabel} Section Structure Wired — Ready for Questions!
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      All <strong>{blueprint.sections.length} textbook sections</strong>, unlimited-attempt quiz engine, 3D flashcards, glossary, and the{' '}
                      <strong>{blueprint.passThresholdPct}% progression gate</strong> are pre-configured for{' '}
                      <strong>{blueprint.numberLabel}</strong>. Whenever you&apos;re ready to add questions, either drop{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-800 text-teal-300 font-mono text-xs">
                        study/{blueprint.expectedStandaloneFilename}
                      </code>{' '}
                      into the <code className="text-teal-300 font-mono text-xs">study/</code> folder or populate{' '}
                      <code className="text-teal-300 font-mono text-xs">{blueprint.chapterId}</code> in{' '}
                      <code className="text-teal-300 font-mono text-xs">curriculum-blueprint.ts</code> — the{' '}
                      {blueprint.passThresholdPct}% gate on your Study Schedule will activate automatically!
                    </p>
                  </div>
                )}
              </div>
            )}

            {lab.quizStage === 'active' && currentQ && (
              <div className="space-y-5">
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={lab.resetQuizToSetup}
                      className="text-xs font-semibold text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg bg-slate-800"
                    >
                      &larr; Exit
                    </button>
                    <span className="text-sm font-bold">
                      Question {lab.currentQIndex + 1} of {lab.quizQuestions.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold">
                    <span className="text-emerald-400">Score: {lab.quizScore}</span>
                    <span className="text-amber-400">Streak: {lab.quizStreak}</span>
                  </div>
                </div>

                <progress
                  className="nsca-progress-bar"
                  value={lab.currentQIndex + 1}
                  max={lab.quizQuestions.length}
                />

                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-teal-500/15 text-teal-300">
                      {currentQ.target.section}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Identify the Term</span>
                  </div>

                  <p className="text-lg sm:text-xl font-semibold leading-relaxed text-white">
                    {currentQ.target.definition}
                  </p>

                  <div className="space-y-3">
                    {currentQ.options.map((opt, idx) => {
                      const answered = lab.selectedAnswerId !== null;
                      const isTarget = opt.id === currentQ.target.id;
                      const isPickedWrong =
                        answered && opt.id === lab.selectedAnswerId && !isTarget;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={answered}
                          onClick={() => lab.selectAnswer(opt.id)}
                          className={cn(
                            'w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3.5',
                            !answered &&
                              'border-slate-800 bg-slate-800/50 hover:border-teal-500 hover:bg-teal-500/5',
                            answered &&
                              isTarget &&
                              'border-emerald-500 bg-emerald-500/15 text-emerald-300',
                            isPickedWrong && 'border-rose-500 bg-rose-500/15 text-rose-300',
                            answered && !isTarget && !isPickedWrong && 'border-slate-800 opacity-50'
                          )}
                        >
                          <span className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                            {['A', 'B', 'C', 'D'][idx]}
                          </span>
                          <span className="font-semibold text-sm sm:text-base">{opt.term}</span>
                        </button>
                      );
                    })}
                  </div>

                  {lab.selectedAnswerId !== null && (
                    <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/60 space-y-2 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'font-bold',
                            lab.selectedAnswerId === currentQ.target.id
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          )}
                        >
                          {lab.selectedAnswerId === currentQ.target.id
                            ? `Correct! — ${currentQ.target.term}`
                            : `Correct Answer: ${currentQ.target.term}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => lab.toggleMastered(currentQ.target.id)}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-600 hover:border-teal-400 text-slate-200"
                        >
                          {lab.masteredSet.has(currentQ.target.id)
                            ? '✓ Mastered'
                            : '+ Mark Mastered'}
                        </button>
                      </div>
                      <p className="text-slate-300">{currentQ.target.context}</p>
                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={lab.advanceQuestion}
                          className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm"
                        >
                          {lab.currentQIndex < lab.quizQuestions.length - 1
                            ? 'Next Question →'
                            : 'See Quiz Results →'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {lab.quizStage === 'summary' && (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6">
                <div className="text-center max-w-md mx-auto">
                  <div
                    className={cn(
                      'inline-flex items-center justify-center w-20 h-20 rounded-2xl text-3xl font-extrabold mb-3 border',
                      summaryPct >= blueprint.passThresholdPct && !lab.isDrillRetry
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    )}
                  >
                    {summaryPct}%
                  </div>
                  <h2 className="text-2xl font-extrabold text-white">
                    {lab.isDrillRetry
                      ? 'Missed-Terms Drill Complete!'
                      : summaryPct >= blueprint.passThresholdPct
                      ? `${blueprint.numberLabel} Passed!`
                      : `${blueprint.passThresholdPct}% Needed to Pass & Move On`}
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    You answered {lab.quizScore} out of {summaryTotal} correctly.
                  </p>
                </div>

                <div
                  className={cn(
                    'p-4 rounded-xl border text-sm text-center font-medium',
                    summaryPct >= blueprint.passThresholdPct && !lab.isDrillRetry
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  )}
                >
                  {lab.isDrillRetry
                    ? `Targeted review complete! Start a standard quiz anytime to clear the ${blueprint.passThresholdPct}% gate.`
                    : summaryPct >= blueprint.passThresholdPct
                    ? `✓ ${blueprint.passThresholdPct}%+ Mastery Gate Cleared! ${blueprint.numberLabel} is marked complete on your Study Schedule and the next chapter is unlocked.`
                    : `You needed at least ${summaryNeeded}/${summaryTotal} (${blueprint.passThresholdPct}%) to pass ${blueprint.numberLabel}. Unlimited attempts — retake anytime!`}
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                  {lab.gate.passed && (
                    <Link
                      href={SCHEDULE_VIEWER_HREF}
                      className="flex-1 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm text-center"
                    >
                      ✓ Return to Schedule &amp; Move On &rarr;
                    </Link>
                  )}
                  {lab.missedItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => lab.startQuiz(lab.missedItems)}
                      className="flex-1 py-3 px-5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm"
                    >
                      Drill Missed Terms ({lab.missedItems.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={lab.resetQuizToSetup}
                    className="flex-1 py-3 px-5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm"
                  >
                    Retake / New Quiz (Unlimited)
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ==================== FLASHCARDS MODE ==================== */}
        {lab.mode === 'flashcards' && (
          <section className="space-y-5">
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
              <select
                value={lab.fcSectionFilter}
                onChange={(e) => {
                  lab.setFcSectionFilter(e.target.value);
                  lab.setFcIndex(0);
                  lab.setFcRevealed(false);
                }}
                aria-label="Filter flashcards by section"
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-800 border border-slate-700 text-slate-200"
              >
                <option value="All">All {blueprint.numberLabel} Sections</option>
                {blueprint.sections.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>

              <span className="text-xs font-bold text-slate-400">
                {lab.filteredFlashcards.length > 0
                  ? `${lab.fcIndex + 1} / ${lab.filteredFlashcards.length}`
                  : '0 Cards Loaded'}
              </span>
            </div>

            {currentCard ? (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => lab.setFcRevealed(!lab.fcRevealed)}
                  className="w-full min-h-[280px] rounded-3xl bg-slate-900 border-2 border-slate-800 hover:border-teal-500/60 p-8 flex flex-col justify-between text-left transition-colors"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/15 text-teal-300">
                      {currentCard.section}
                    </span>
                    <span className="text-xs text-slate-400">
                      {lab.fcRevealed ? 'Showing Definition' : 'Click to Reveal'}
                    </span>
                  </div>

                  {!lab.fcRevealed ? (
                    <div className="my-auto py-6 text-center w-full">
                      <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-2">
                        Vocabulary Term
                      </div>
                      <h3 className="text-2xl sm:text-4xl font-extrabold text-white">
                        {currentCard.term}
                      </h3>
                    </div>
                  ) : (
                    <div className="my-auto py-4 space-y-3 w-full">
                      <h3 className="text-lg font-bold text-teal-300">{currentCard.term}</h3>
                      <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                        {currentCard.definition}
                      </p>
                      <p className="text-xs sm:text-sm text-teal-200/80 bg-teal-950/50 border border-teal-800/40 rounded-xl p-3">
                        <strong>Training Application:</strong> {currentCard.context}
                      </p>
                    </div>
                  )}

                  <div className="text-xs text-slate-500 text-center w-full">
                    Click card to flip
                  </div>
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-10 text-center space-y-2">
                <Layers className="h-8 w-8 text-teal-400 mx-auto" />
                <p className="text-base font-bold text-white">
                  {blueprint.numberLabel} Flashcard Deck Staged
                </p>
                <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
                  Section filters ({blueprint.sections.join(' • ')}) are pre-wired above and ready as soon as {blueprint.numberLabel} vocabulary cards are added.
                </p>
              </div>
            )}
          </section>
        )}

        {/* ==================== GLOSSARY MODE ==================== */}
        {lab.mode === 'glossary' && (
          <section className="space-y-4">
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={lab.glossarySearch}
                onChange={(e) => lab.setGlossarySearch(e.target.value)}
                placeholder={`Search ${blueprint.numberLabel} terms & definitions...`}
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-teal-500"
              />
              <select
                value={lab.selectedSection}
                onChange={(e) => lab.setSelectedSection(e.target.value)}
                aria-label="Filter glossary by section"
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-800 border border-slate-700 text-slate-200"
              >
                <option value="All">All Sections ({blueprint.sections.length})</option>
                {blueprint.sections.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            {lab.filteredGlossary.length > 0 ? (
              <div className="space-y-3">
                {lab.filteredGlossary.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white">{item.term}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-500/15 text-teal-300">
                        {item.section}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{item.definition}</p>
                    <p className="text-xs text-slate-400">
                      <strong className="text-teal-400">Training Application:</strong>{' '}
                      {item.context}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <BookOpen className="h-4 w-4 text-teal-400" />
                  <span>Prepared {blueprint.numberLabel} Sections Overview</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {blueprint.sections.map((sec, idx) => (
                    <div
                      key={sec}
                      className="p-3 rounded-xl bg-slate-800/60 border border-slate-800 flex items-center gap-2.5 text-xs sm:text-sm text-slate-200"
                    >
                      <CheckCircle2 className="h-4 w-4 text-teal-500/70 shrink-0" />
                      <span>
                        <strong className="text-slate-400 mr-1.5">{idx + 1}.</strong>
                        {sec}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Bottom Prev / Next Chapter Navigator */}
        <footer className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
          {prevChapter ? (
            <Link
              href={prevChapter.viewerHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-teal-400" />
              <span>
                {prevChapter.numberLabel}{' '}
                <span className="hidden sm:inline text-slate-400 font-normal">
                  ({prevChapter.hasQuestions ? 'Live Quiz' : 'Staged'})
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}

          <Link
            href="/study"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-teal-300"
          >
            <Target className="h-3.5 w-3.5" />
            All 26 Units in Vault
          </Link>

          {nextChapter ? (
            lab.gate.passed ? (
              <Link
                href={nextChapter.viewerHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors"
              >
                <span>
                  {nextChapter.numberLabel}{' '}
                  <span className="hidden sm:inline text-slate-400 font-normal">
                    ({nextChapter.hasQuestions ? 'Live Quiz' : 'Staged'})
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-teal-400" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-500 cursor-not-allowed">
                <Lock className="h-3.5 w-3.5" />
                <span>{nextChapter.numberLabel} Locked</span>
              </span>
            )
          ) : (
            <span />
          )}
        </footer>
          </>
        )}
      </main>
    </div>
  );
}
