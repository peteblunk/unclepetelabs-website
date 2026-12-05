'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  Flame,
  Lock,
  Unlock,
  RotateCcw,
  Star,
  Check,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Trophy,
  Target,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  ChapterFlashcardDeck,
  CurriculumUnitOutline,
} from '@/lib/study-vault/flashcard-decks';
import {
  useSpiralReviewLab,
  type GateLengthOption,
  type SpiralMode,
  type WarmupLengthOption,
} from '@/hooks/useSpiralReviewLab';

interface SpiralReviewClientProps {
  units: CurriculumUnitOutline[];
  decks: ChapterFlashcardDeck[];
  initialMode?: SpiralMode;
  initialTargetChapterId?: string;
}

const WARMUP_LENGTHS: WarmupLengthOption[] = [10, 15, 20];
const GATE_LENGTHS: GateLengthOption[] = [15, 20, 30];

export default function SpiralReviewClient({
  units,
  decks,
  initialMode = 'warmup',
  initialTargetChapterId,
}: SpiralReviewClientProps) {
  const spiral = useSpiralReviewLab(units, decks, initialMode, initialTargetChapterId);
  const currentQ = spiral.currentQuestion;
  const answered = spiral.selectedOptionKey !== null;

  // Keyboard shortcuts during active quiz (1-4 to answer, Enter to advance)
  useEffect(() => {
    if (spiral.quizStage !== 'active' || !currentQ) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const opt = currentQ.options[idx];
        if (opt) {
          e.preventDefault();
          spiral.selectOption(opt.key);
        }
      } else if (answered && e.key === 'Enter') {
        e.preventDefault();
        spiral.advanceQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spiral, currentQ, answered]);

  const totalQuestions = spiral.questions.length;
  const finalPct =
    totalQuestions > 0 ? Math.round((spiral.score / totalQuestions) * 100) : 0;
  const passedThisRun = finalPct >= spiral.passThresholdPct;

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 font-sans flex flex-col">
      {/* Sticky Subheader */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="px-3 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-slate-950 font-extrabold text-xs sm:text-sm shadow-md">
              SPIRAL
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Cumulative Spiral Review &amp; Chapter Unlock Lab
              </h1>
              <p className="text-xs text-slate-400">
                Anti-forgetting-curve drills • 85%+ cumulative pre-chapter unlock gate
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher */}
            <div
              className="inline-flex rounded-xl bg-slate-800 p-1 border border-slate-700"
              role="tablist"
            >
              <button
                type="button"
                onClick={() => spiral.setMode('warmup')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5',
                  spiral.mode === 'warmup'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                )}
              >
                <Flame className="h-3.5 w-3.5" />
                Daily Spiral
              </button>
              <button
                type="button"
                onClick={() => spiral.setMode('gate')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5',
                  spiral.mode === 'gate'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                )}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                85% Unlock Gate
              </button>
            </div>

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
        {/* Global Cumulative Pre-Chapter Gate Enforcement Toggle Bar */}
        <section className="rounded-2xl bg-slate-900/90 border border-slate-800 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {spiral.gateEnforcementMode === 'strict' ? (
              <Lock className="h-4 w-4 text-amber-400 shrink-0" />
            ) : (
              <Unlock className="h-4 w-4 text-slate-400 shrink-0" />
            )}
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-white">
                Pre-Chapter Cumulative Gate:{' '}
              </span>
              {spiral.gateEnforcementMode === 'strict' ? (
                <span className="text-amber-300 font-semibold">
                  ON — Must score 85%+ on prior chapters before starting the next chapter
                </span>
              ) : (
                <span className="text-slate-400">
                  Optional — Cumulative quizzes tracked without locking upcoming chapters
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={spiral.toggleGateEnforcementMode}
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
              spiral.gateEnforcementMode === 'strict'
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/30'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-amber-500/50'
            )}
          >
            {spiral.gateEnforcementMode === 'strict'
              ? 'Strict 85% Gate: ON'
              : 'Turn Strict 85% Gate ON'}
          </button>
        </section>

        {/* ==================== STAGE 1: SETUP ==================== */}
        {spiral.quizStage === 'setup' && (
          <div className="space-y-6">
            {spiral.mode === 'warmup' ? (
              /* DAILY SPIRAL WARM-UP SETUP */
              <section className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-xs font-bold uppercase tracking-wider">
                      <Flame className="h-3.5 w-3.5" />
                      Anti-Forgetting-Curve Warm-Up
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      Daily Cumulative Spiral Quiz
                    </h2>
                    <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
                      Keeps earlier chapters sharp as you advance through the textbook. Questions are
                      automatically weighted toward your{' '}
                      <span className="text-rose-300 font-semibold">previously missed blind spots</span>{' '}
                      and cards marked{' '}
                      <span className="text-amber-300 font-semibold">★ Extra Review</span>.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    {spiral.isWarmupDoneToday ? (
                      <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300">
                        ✓ Done Today ({spiral.warmupStats.lastScorePct ?? 0}%)
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
                        Warm-Up Ready Today
                      </span>
                    )}
                    {spiral.warmupStats.streakDays > 0 && (
                      <span className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-teal-300">
                        🔥 {spiral.warmupStats.streakDays}-Day Streak
                      </span>
                    )}
                  </div>
                </div>

                {/* Telemetry Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Active Pool
                    </div>
                    <div className="text-xl font-extrabold text-white mt-1">
                      {spiral.priorityCounts.totalPool}
                    </div>
                    <div className="text-xs text-slate-500">
                      across {spiral.warmupActiveDecks.length} chapter
                      {spiral.warmupActiveDecks.length === 1 ? '' : 's'}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-950/80 border border-rose-500/25 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                      Missed Blind Spots
                    </div>
                    <div className="text-xl font-extrabold text-rose-300 mt-1">
                      {spiral.priorityCounts.missed}
                    </div>
                    <div className="text-xs text-slate-500">3.6× priority boost</div>
                  </div>

                  <div className="rounded-2xl bg-slate-950/80 border border-amber-500/25 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      ★ Extra Review
                    </div>
                    <div className="text-xl font-extrabold text-amber-300 mt-1">
                      {spiral.priorityCounts.extraReview}
                    </div>
                    <div className="text-xs text-slate-500">2.9× priority boost</div>
                  </div>

                  <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Unmastered
                    </div>
                    <div className="text-xl font-extrabold text-teal-300 mt-1">
                      {spiral.priorityCounts.unmastered}
                    </div>
                    <div className="text-xs text-slate-500">1.6× priority boost</div>
                  </div>
                </div>

                {/* Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Chapter Pool Scope
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => spiral.setWarmupScope('completed_only')}
                        className={cn(
                          'py-2.5 px-3 rounded-xl text-xs font-bold border transition-all',
                          spiral.warmupScope === 'completed_only'
                            ? 'border-teal-500 bg-teal-500/20 text-teal-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                        )}
                      >
                        Completed Chapters (
                        {spiral.completedDecks.length > 0
                          ? spiral.completedDecks.length
                          : decks.length}
                        )
                      </button>
                      <button
                        type="button"
                        onClick={() => spiral.setWarmupScope('all_live')}
                        className={cn(
                          'py-2.5 px-3 rounded-xl text-xs font-bold border transition-all',
                          spiral.warmupScope === 'all_live'
                            ? 'border-teal-500 bg-teal-500/20 text-teal-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                        )}
                      >
                        All Live Chapters ({decks.length})
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Warm-Up Length
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {WARMUP_LENGTHS.map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => spiral.setWarmupLength(len)}
                          className={cn(
                            'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all',
                            spiral.warmupLength === len
                              ? 'border-teal-500 bg-teal-500/20 text-teal-200'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          )}
                        >
                          {len} Qs
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Included Chapters Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-slate-400">Pulling from:</span>
                  {spiral.warmupActiveDecks.map((d) => (
                    <span
                      key={d.chapterId}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200"
                    >
                      {d.numberLabel}: {(d.quizItems ?? d.cards).length} items
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={spiral.priorityCounts.totalPool === 0}
                  onClick={spiral.startSpiralQuiz}
                  className="w-full py-4 px-6 rounded-2xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-extrabold text-sm sm:text-base shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  Start {spiral.warmupLength}-Question Daily Spiral Quiz &rarr;
                </button>
              </section>
            ) : (
              /* 85% CUMULATIVE PRE-CHAPTER UNLOCK GATE SETUP */
              <section className="rounded-3xl bg-slate-900 border border-amber-500/35 p-6 sm:p-8 space-y-6 shadow-lg">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-bold uppercase tracking-wider">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      85% Cumulative Unlock Gate
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      Unlock Next Chapter via Cumulative Review
                    </h2>
                    <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
                      Before beginning a new chapter, prove{' '}
                      <span className="text-amber-300 font-bold">85%+ retention</span> across all
                      prior chapters combined. Unlimited retakes allowed—every attempt strengthens
                      long-term exam recall.
                    </p>
                  </div>

                  {spiral.currentTargetGateRecord.passed ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/45 text-emerald-300 text-xs font-extrabold">
                      <Trophy className="h-3.5 w-3.5" />
                      {spiral.selectedTargetUnit?.numberLabel} UNLOCKED (BEST{' '}
                      {spiral.currentTargetGateRecord.bestScorePct}%)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-extrabold">
                      <Target className="h-3.5 w-3.5" />
                      NEED 85%+ TO UNLOCK {spiral.selectedTargetUnit?.numberLabel}
                    </span>
                  )}
                </div>

                {/* Target Chapter Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="gate-target-select"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-400"
                    >
                      Chapter You Are Unlocking
                    </label>
                    <select
                      id="gate-target-select"
                      value={spiral.selectedTargetUnit?.chapterId || ''}
                      onChange={(e) => spiral.setTargetChapterId(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl text-sm font-bold bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    >
                      {spiral.gateEligibleUnits.map((unit) => {
                        const rec = spiral.cumulativeGates[unit.chapterId];
                        const selfDone = Boolean(spiral.chapterGates[unit.chapterId]?.passed);
                        const isUnlocked = Boolean(rec?.passed) || selfDone;
                        const readiness = spiral.getUnitUnlockReadiness(unit);
                        const isSealedFuture =
                          spiral.gateEnforcementMode === 'strict' && !readiness.ready && !isUnlocked;

                        return (
                          <option
                            key={unit.chapterId}
                            value={unit.chapterId}
                            disabled={isSealedFuture}
                          >
                            {isUnlocked
                              ? '✓ '
                              : isSealedFuture
                                ? `🔒 [Complete ${readiness.blockingLabel} First] `
                                : '🔓 [Ready to Unlock] '}
                            {unit.numberLabel}: {unit.title}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                      Cumulative Exam Length (85%+ Required)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {GATE_LENGTHS.map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => spiral.setGateLength(len)}
                          className={cn(
                            'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all',
                            spiral.gateLength === len
                              ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                          )}
                        >
                          {len} Qs
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Covered Prior Chapters Summary Box */}
                <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Stratified Cumulative Pool ({spiral.priorityCounts.totalPool} Total Items)
                    </span>
                    {spiral.currentTargetGateRecord.attempts > 0 && (
                      <span className="text-xs font-semibold text-slate-300">
                        Attempts: {spiral.currentTargetGateRecord.attempts} • Best:{' '}
                        {spiral.currentTargetGateRecord.bestScorePct}%
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {spiral.gatePriorDecks.map((d) => (
                      <span
                        key={d.chapterId}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-teal-500/30 text-xs font-bold text-teal-300"
                      >
                        ✓ {d.numberLabel}: {d.title} ({(d.quizItems ?? d.cards).length})
                      </span>
                    ))}
                  </div>

                  {spiral.gateUnpassedPriorUnits.length > 0 && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 flex items-start gap-2.5 text-xs text-amber-200">
                      <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        Note: Earlier unit(s){' '}
                        <strong>
                          {spiral.gateUnpassedPriorUnits.map((u) => u.numberLabel).join(', ')}
                        </strong>{' '}
                        have not had their individual 85% chapter quiz passed yet. This cumulative
                        quiz will pull from the {spiral.gatePriorDecks.length} live prior chapter
                        deck{spiral.gatePriorDecks.length === 1 ? '' : 's'} currently loaded.
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={
                    spiral.gatePriorDecks.length === 0 ||
                    (spiral.gateEnforcementMode === 'strict' &&
                      spiral.gateUnpassedPriorUnits.length > 0 &&
                      !spiral.currentTargetGateRecord.passed)
                  }
                  onClick={spiral.startSpiralQuiz}
                  className="w-full py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {spiral.gateEnforcementMode === 'strict' &&
                  spiral.gateUnpassedPriorUnits.length > 0 &&
                  !spiral.currentTargetGateRecord.passed
                    ? `🔒 Complete ${spiral.gateUnpassedPriorUnits[0].numberLabel} Quiz Before Unlocking ${spiral.selectedTargetUnit?.numberLabel}`
                    : spiral.currentTargetGateRecord.passed
                      ? `↻ Re-take ${spiral.selectedTargetUnit?.numberLabel} Cumulative Quiz (${spiral.gateLength} Qs)`
                      : `Take ${spiral.selectedTargetUnit?.numberLabel} Cumulative Unlock Quiz (${spiral.gateLength} Qs • 85%+ Required) →`}
                </button>
              </section>
            )}
          </div>
        )}

        {/* ==================== STAGE 2: ACTIVE QUIZ ==================== */}
        {spiral.quizStage === 'active' && currentQ && (
          <section className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
            {/* Top Progress & Badges */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-extrabold text-white">
                    Q {spiral.currentIndex + 1} / {totalQuestions}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-teal-500/15 border border-teal-500/30 text-xs font-bold text-teal-300">
                    {currentQ.card.chapterLabel} • {currentQ.card.system}
                  </span>
                  {currentQ.card.domains.map((dom) => (
                    <span
                      key={dom}
                      className="px-2 py-0.5 rounded-md bg-slate-800 text-[11px] font-semibold text-slate-300 border border-slate-700"
                    >
                      {dom}
                    </span>
                  ))}
                  {currentQ.priorityReason === 'missed' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/35 text-[11px] font-bold text-rose-300">
                      ⚡ Previously Missed
                    </span>
                  )}
                  {currentQ.priorityReason === 'extra_review' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[11px] font-bold text-amber-300">
                      ★ Extra Review
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="text-emerald-400">Score: {spiral.score}</span>
                  <span className="text-amber-300">Streak: {spiral.streak}</span>
                </div>
              </div>

              <progress
                value={spiral.currentIndex + 1}
                max={totalQuestions}
                className="w-full h-2 rounded-full overflow-hidden accent-teal-500 bg-slate-800"
              />
            </div>

            {/* Question Stem */}
            <div className="py-2">
              <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed whitespace-pre-line">
                {currentQ.prompt}
              </h2>
            </div>

            {/* 4 Options */}
            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = spiral.selectedOptionKey === opt.key;
                let stateClass =
                  'border-slate-800 bg-slate-950/70 hover:border-teal-500/60 text-slate-100';

                if (answered) {
                  if (opt.isCorrect) {
                    stateClass =
                      'border-emerald-500 bg-emerald-500/15 text-emerald-200 font-semibold';
                  } else if (isSelected && !opt.isCorrect) {
                    stateClass = 'border-rose-500 bg-rose-500/15 text-rose-200';
                  } else {
                    stateClass = 'border-slate-800 bg-slate-950/40 text-slate-500 opacity-60';
                  }
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={answered}
                    onClick={() => spiral.selectOption(opt.key)}
                    className={cn(
                      'w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3.5',
                      stateClass
                    )}
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-extrabold text-slate-300 shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-sm sm:text-base leading-snug">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Post-Answer Feedback + Card Flagging */}
            {answered && (
              <div className="space-y-4 pt-2">
                <div
                  className={cn(
                    'rounded-2xl border p-4 space-y-2',
                    currentQ.options.find((o) => o.key === spiral.selectedOptionKey)?.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-rose-500/40 bg-rose-500/10'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        'font-bold text-sm sm:text-base',
                        currentQ.options.find((o) => o.key === spiral.selectedOptionKey)?.isCorrect
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      )}
                    >
                      {currentQ.options.find((o) => o.key === spiral.selectedOptionKey)?.isCorrect
                        ? `Correct! — ${currentQ.card.term}`
                        : `Review Concept — ${currentQ.card.term}`}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={spiral.toggleCurrentCardExtraReview}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors inline-flex items-center gap-1',
                          spiral.isCardExtraReview(currentQ.card)
                            ? 'border-amber-500 bg-amber-500/25 text-amber-200'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-500/60'
                        )}
                      >
                        <Star className="h-3 w-3" />
                        {spiral.isCardExtraReview(currentQ.card)
                          ? 'Extra Review'
                          : '+ Extra Review'}
                      </button>

                      <button
                        type="button"
                        onClick={spiral.toggleCurrentCardMastered}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors inline-flex items-center gap-1',
                          spiral.isCardMastered(currentQ.card)
                            ? 'border-emerald-500 bg-emerald-500/25 text-emerald-200'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-500/60'
                        )}
                      >
                        <Check className="h-3 w-3" />
                        {spiral.isCardMastered(currentQ.card) ? 'Mastered' : '+ Mastered'}
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {currentQ.card.definition}{' '}
                    {currentQ.card.context && (
                      <span className="text-teal-300 font-medium">{currentQ.card.context}</span>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={spiral.advanceQuestion}
                  className="w-full py-3.5 px-5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-sm sm:text-base transition-colors"
                >
                  {spiral.currentIndex < totalQuestions - 1
                    ? 'Next Question (Enter) →'
                    : 'See Cumulative Results →'}
                </button>
              </div>
            )}
          </section>
        )}

        {/* ==================== STAGE 3: SUMMARY ==================== */}
        {spiral.quizStage === 'summary' && (
          <section className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="text-center space-y-2">
              <div
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border',
                  passedThisRun
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                )}
              >
                {spiral.mode === 'gate' && !spiral.isDrillRetry
                  ? passedThisRun
                    ? `✓ ${spiral.selectedTargetUnit?.numberLabel} UNLOCKED (85%+ ATTAINED)`
                    : `NEED 85%+ TO UNLOCK ${spiral.selectedTargetUnit?.numberLabel}`
                  : passedThisRun
                    ? '✓ STRONG SPIRAL RETENTION'
                    : 'SPIRAL REVIEW COMPLETE'}
              </div>

              <div className="text-5xl sm:text-6xl font-extrabold text-white pt-2">
                {finalPct}%
              </div>
              <p className="text-sm text-slate-400">
                Answered <strong className="text-white">{spiral.score}</strong> of{' '}
                <strong className="text-white">{totalQuestions}</strong> correctly
                {spiral.clearedBlindSpotCount > 0 && (
                  <span className="text-emerald-400 font-semibold">
                    {' '}
                    • Cleared {spiral.clearedBlindSpotCount} prior blind spot
                    {spiral.clearedBlindSpotCount === 1 ? '' : 's'}!
                  </span>
                )}
              </p>
            </div>

            {/* Per-Chapter Retention Breakdown */}
            {spiral.chapterBreakdown.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Accuracy by Chapter
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {spiral.chapterBreakdown.map((row) => {
                    const chPct = Math.round((row.correct / row.total) * 100);
                    return (
                      <div
                        key={row.chapterId}
                        className="rounded-2xl bg-slate-950 border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-teal-300">{row.label}</div>
                          <div className="text-xs text-slate-400 truncate">{row.title}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div
                            className={cn(
                              'text-sm font-extrabold',
                              chPct >= 85 ? 'text-emerald-400' : 'text-amber-300'
                            )}
                          >
                            {chPct}%
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {row.correct}/{row.total}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Missed Items List */}
            {spiral.sessionMissedCards.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">
                  Concepts Logged to Missed Blind-Spot Bank ({spiral.sessionMissedCards.length})
                </h3>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {spiral.sessionMissedCards.map((card) => (
                    <div
                      key={card.uid}
                      className="rounded-xl bg-slate-950 border border-rose-500/25 p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{card.term}</span>
                        <span className="text-[11px] font-semibold text-teal-300">
                          {card.chapterLabel} • {card.system}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{card.definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary Actions */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
              {(spiral.mode === 'warmup' || spiral.currentTargetGateRecord.passed) && (
                <Link
                  href="/study/nsca_cpt_study_schedule_progress_tracker.html"
                  className="flex-1 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm text-center transition-colors"
                >
                  {spiral.mode === 'gate'
                    ? `✓ ${spiral.selectedTargetUnit?.numberLabel} Unlocked! Return to Schedule →`
                    : 'Return to Study Schedule →'}
                </Link>
              )}

              {spiral.sessionMissedCards.length > 0 && (
                <button
                  type="button"
                  onClick={spiral.retrySessionMissed}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition-colors"
                >
                  Drill Missed Only ({spiral.sessionMissedCards.length})
                </button>
              )}

              <button
                type="button"
                onClick={spiral.resetToSetup}
                className="flex-1 py-3.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                New / Retake Quiz (Unlimited)
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
