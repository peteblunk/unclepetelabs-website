'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  ExternalLink,
  FileCode2,
  Lock,
  ChevronLeft,
  Sparkles,
  FolderOpen,
  Trophy,
  Target,
  CalendarRange,
  Layers,
  ArrowRight,
  Shuffle,
  Flame,
  ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useCyberPinGate } from '@/hooks/useCyberPinGate';
import { useStudyQuizGates } from '@/hooks/useStudyQuizGates';
import CyberPinPad from './CyberPinPad';
import type {
  ChapterLabCatalogEntry,
  StudyDocumentMeta,
} from '@/lib/study-vault/study-catalog';

interface StudyVaultClientProps {
  authenticated: boolean;
  initialPinLength: number;
  documents: StudyDocumentMeta[];
  chapterLabs: ChapterLabCatalogEntry[];
}

export default function StudyVaultClient({
  authenticated,
  initialPinLength,
  documents,
  chapterLabs,
}: StudyVaultClientProps) {
  const router = useRouter();
  const [locking, setLocking] = useState(false);
  const {
    gates,
    cumulativeGates,
    gateEnforcementMode,
    warmupStats,
    isWarmupDoneToday,
    getChapterAccessState,
  } = useStudyQuizGates();

  const gate = useCyberPinGate({
    active: !authenticated,
    initialPinLength,
    onUnlocked: () => {
      router.refresh();
    },
  });

  const handleLockVault = async () => {
    setLocking(true);
    try {
      await fetch('/api/study/auth', { method: 'DELETE' });
      router.push('/');
      router.refresh();
    } finally {
      setLocking(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto mt-10">
        <Card className="cyber-terminal-modal text-white rounded-md overflow-hidden relative">
          <div className="cyber-scanlines pointer-events-none absolute inset-0" />
          <CardHeader className="relative z-10 border-b border-[#00ffff]/25 pb-4 space-y-1">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
              <span className="text-[#33ff33]">PER-ANKH // STUDY VAULT</span>
              <span className="text-[#ffaa00]">SEALED</span>
            </div>
            <CardTitle className="font-headline text-2xl text-[#00ffff] tracking-wider">
              AUTHORIZATION REQUIRED
            </CardTitle>
            <p className="font-mono text-xs text-slate-400">
              Enter your Cyber PIN to decrypt personal study materials.
            </p>
          </CardHeader>
          <CardContent className="relative z-10 pt-5">
            <CyberPinPad
              pinLength={gate.pinLength}
              digits={gate.digits}
              status={gate.status}
              statusMessage={gate.statusMessage}
              onDigit={gate.appendDigit}
              onBackspace={gate.backspace}
              onClear={gate.clearDigits}
              onSubmit={() => gate.submitPin()}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Inline-populated blueprint labs (where no standalone .html file was dropped, but questions were added to curriculum-blueprint.ts)
  const activeInlineLabs = chapterLabs.filter((lab) => lab.hasQuestions && !lab.standaloneSlug);
  const stagedLabs = chapterLabs.filter((lab) => !lab.hasQuestions);
  const liveCount = chapterLabs.length - stagedLabs.length;

  return (
    <div className="space-y-10">
      {/* Vault Header Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#00ffff]/30 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#33ff33] uppercase tracking-[0.2em] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>PROJECT AKH // PER-MEDJAT // ALL 26 UNITS WIRED</span>
          </div>
          <h1 className="font-headline text-3xl sm:text-4xl font-bold tracking-wider text-[#00ffff]">
            NSCA-CPT STUDY VAULT
          </h1>
          <p className="font-mono text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl">
            Master Study Schedule &amp; 26 Chapter Mastery Labs ({liveCount} live, {stagedLabs.length}{' '}
            staged with sections pre-wired). Quizzes allow{' '}
            <span className="text-[#33ff33]">unlimited attempts</span> and require{' '}
            <span className="text-[#ffaa00]">85%+</span> to pass and unlock moving on.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono">
          <Link
            href="/akh/study-guides"
            className="cyber-keypad-btn px-3.5 py-2 rounded-sm text-xs uppercase tracking-widest text-[#ffaa00] border-[#ffaa00]/45 flex items-center gap-1.5"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            PER-MEDJAT GUIDES
          </Link>
          <Link
            href="/"
            className="cyber-keypad-btn px-3.5 py-2 rounded-sm text-xs uppercase tracking-widest flex items-center gap-1.5"
          >
            MAIN SITE
          </Link>
        </div>
      </div>

      {/* Active Study Scrolls Grid */}
      {documents.length === 0 && activeInlineLabs.length === 0 ? (
        <Card className="bg-black/70 border-[#00ffff]/25 text-center py-14 font-mono">
          <CardContent className="space-y-3">
            <FolderOpen className="h-10 w-10 text-[#00ffff]/60 mx-auto" />
            <p className="text-sm text-white uppercase tracking-widest">
              NO STUDY SCROLLS DETECTED IN study/
            </p>
            <p className="text-xs text-slate-400">
              Drop an <code>.html</code> or <code>.pdf</code> file into <code>study/</code> to populate the vault.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Cumulative Spiral Review & 85% Pre-Chapter Unlock Gate Card */}
          <Card className="bg-black/80 border-[#33ff33]/50 hover:border-[#33ff33] transition-colors flex flex-col justify-between overflow-hidden">
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                <Badge
                  variant="outline"
                  className="border-[#33ff33]/60 text-[#33ff33] bg-[#33ff33]/10 text-[10px] tracking-widest"
                >
                  <Flame className="h-3 w-3 mr-1" />
                  SPIRAL REVIEW &amp; 85% GATE
                </Badge>
                <span className="text-[11px] text-[#ffaa00]">
                  {isWarmupDoneToday
                    ? `✓ DAILY WARM-UP DONE (${warmupStats.lastScorePct ?? 0}%)`
                    : gateEnforcementMode === 'strict'
                      ? 'STRICT 85% PRE-CHAPTER GATE ON'
                      : 'DAILY 10 READY'}
                </span>
              </div>
              <CardTitle className="font-headline text-xl text-white leading-snug">
                Cumulative Spiral Quiz &amp; Next-Chapter Unlock
              </CardTitle>
              <p className="font-mono text-xs text-slate-300 leading-relaxed">
                Beat the forgetting curve with a weighted{' '}
                <span className="text-[#33ff33]">Daily Spiral Warm-Up</span>, or score{' '}
                <span className="text-[#ffaa00]">85%+ on all prior chapters combined</span> to
                unlock starting your next chapter ({Object.values(cumulativeGates).filter((g) => g.passed).length}{' '}
                cumulative gates passed).
              </p>
            </CardHeader>
            <CardContent className="pt-2 flex flex-wrap gap-2.5 font-mono">
              <Link
                href="/study/spiral?mode=warmup"
                className="cyber-keypad-btn cyber-keypad-btn-enter flex-1 py-2.5 px-4 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5"
              >
                <Flame className="h-4 w-4" />
                DAILY SPIRAL
              </Link>
              <Link
                href="/study/spiral?mode=gate"
                className="cyber-keypad-btn flex-1 py-2.5 px-4 rounded-sm text-xs font-bold uppercase tracking-widest text-[#ffaa00] border-[#ffaa00]/45 flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="h-4 w-4" />
                85% UNLOCK GATE
              </Link>
            </CardContent>
          </Card>

          {/* Multi-Chapter Flashcard Mixer Feature Card */}
          <Card className="bg-black/80 border-[#ffaa00]/45 hover:border-[#ffaa00] transition-colors flex flex-col justify-between overflow-hidden">
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                <Badge
                  variant="outline"
                  className="border-[#ffaa00]/60 text-[#ffaa00] bg-[#ffaa00]/10 text-[10px] tracking-widest"
                >
                  <Shuffle className="h-3 w-3 mr-1" />
                  MULTI-CHAPTER DECK MIXER
                </Badge>
                <span className="text-[11px] text-[#33ff33]">
                  {liveCount} ACTIVE CHAPTER DECKS
                </span>
              </div>
              <CardTitle className="font-headline text-xl text-white leading-snug">
                Cross-Chapter Flashcard Mixer &amp; ★ Extra Review Lab
              </CardTitle>
              <p className="font-mono text-xs text-slate-300 leading-relaxed">
                Study flashcards chapter-by-chapter or mix any combination of chapters together. Filter by{' '}
                <span className="text-[#ffaa00]">★ Extra Review</span>,{' '}
                <span className="text-[#00ffff]">Needs Work</span>, Unmastered, Mastered, or All Cards.
              </p>
            </CardHeader>
            <CardContent className="pt-2 font-mono">
              <Link
                href="/study/flashcards"
                className="cyber-keypad-btn cyber-keypad-btn-enter w-full sm:w-auto inline-flex py-2.5 px-5 rounded-sm text-xs font-bold uppercase tracking-widest items-center justify-center gap-2"
              >
                <Shuffle className="h-4 w-4" />
                OPEN MULTI-CHAPTER FLASHCARD MIXER
              </Link>
            </CardContent>
          </Card>

          {documents.map((doc) => {
            const quizGate = doc.chapterId ? gates[doc.chapterId] : undefined;
            const isSchedule = doc.category === 'schedule';
            const isQuiz = doc.category === 'quiz';
            const access =
              isQuiz && doc.chapterId
                ? getChapterAccessState(doc.chapterId, chapterLabs)
                : null;
            const isSealedFuture = access?.state === 'sealed_future';
            const needsCumGate = access?.state === 'needs_cumulative_gate';

            return (
              <Card
                key={doc.slug}
                className={cn(
                  'bg-black/80 transition-colors flex flex-col justify-between overflow-hidden',
                  isSchedule
                    ? 'border-[#33ff33]/45 hover:border-[#33ff33] md:col-span-2'
                    : isSealedFuture
                      ? 'border-slate-800 opacity-65'
                      : needsCumGate
                        ? 'border-[#ffaa00]/60 hover:border-[#ffaa00]'
                        : 'border-[#00ffff]/30 hover:border-[#33ff33]/70'
                )}
              >
                <CardHeader className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          'text-[10px] tracking-widest',
                          isSchedule
                            ? 'border-[#33ff33]/60 text-[#33ff33] bg-[#33ff33]/10'
                            : isSealedFuture
                              ? 'border-slate-700 text-slate-400 bg-slate-900/70'
                              : needsCumGate
                                ? 'border-[#ffaa00]/60 text-[#ffaa00] bg-[#ffaa00]/10'
                                : 'border-[#00ffff]/50 text-[#00ffff] bg-[#00ffff]/10'
                        )}
                      >
                        {isSchedule ? (
                          <CalendarRange className="h-3 w-3 mr-1" />
                        ) : isSealedFuture || needsCumGate ? (
                          <Lock className="h-3 w-3 mr-1" />
                        ) : (
                          <FileCode2 className="h-3 w-3 mr-1" />
                        )}
                        {doc.shortLabel}
                      </Badge>

                      {isQuiz && (
                        isSealedFuture ? (
                          <Badge
                            variant="outline"
                            className="border-slate-700 text-slate-400 bg-slate-900/70 text-[10px] tracking-widest"
                          >
                            <Lock className="h-3 w-3 mr-1" />
                            LOCKED • COMPLETE {access.blockingLabel} FIRST
                          </Badge>
                        ) : needsCumGate ? (
                          <Badge
                            variant="outline"
                            className="border-[#ffaa00]/60 text-[#ffaa00] bg-[#ffaa00]/10 text-[10px] tracking-widest"
                          >
                            <ShieldCheck className="h-3 w-3 mr-1" />
                            85% CUMULATIVE GATE READY ({access.priorRangeLabel})
                          </Badge>
                        ) : quizGate?.passed ? (
                          <Badge
                            variant="outline"
                            className="border-[#33ff33]/60 text-[#33ff33] bg-[#33ff33]/15 text-[10px] tracking-widest"
                          >
                            <Trophy className="h-3 w-3 mr-1" />
                            PASSED • BEST {quizGate.bestScorePct}% ({quizGate.attempts}{' '}
                            {quizGate.attempts === 1 ? 'TRY' : 'TRIES'})
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-[#ffaa00]/60 text-[#ffaa00] bg-[#ffaa00]/10 text-[10px] tracking-widest"
                          >
                            <Target className="h-3 w-3 mr-1" />
                            {quizGate && quizGate.attempts > 0
                              ? `BEST ${quizGate.bestScorePct}% • NEED 85%+ (${quizGate.attempts} ${quizGate.attempts === 1 ? 'TRY' : 'TRIES'
                              })`
                              : '85% TO PASS • UNLIMITED RETRIES'}
                          </Badge>
                        )
                      )}
                    </div>

                    <span className="text-[11px] text-slate-400">{doc.sizeKb} KB</span>
                  </div>

                  <CardTitle className="font-headline text-xl text-white leading-snug">
                    {doc.title}
                  </CardTitle>
                  <p className="font-mono text-xs text-[#00ffff]/80 leading-relaxed">
                    {doc.subtitle}
                  </p>
                </CardHeader>

                <CardContent className="pt-2 space-y-4">
                  <div className="text-[11px] font-mono text-slate-500 truncate">
                    FILE: study/{doc.filename}
                  </div>

                  {isSealedFuture ? (
                    <div className="py-2.5 px-4 rounded-sm border border-slate-800 bg-slate-950/90 font-mono text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center justify-center gap-2">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>COMPLETE {access.blockingLabel} &amp; 85% CUMULATIVE GATE FIRST</span>
                    </div>
                  ) : needsCumGate ? (
                    <div className="flex flex-wrap items-center gap-3 font-mono">
                      <Link
                        href={`/study/spiral?mode=gate&target=${encodeURIComponent(doc.chapterId ?? '')}`}
                        className="cyber-keypad-btn flex-1 py-2.5 px-4 rounded-sm text-xs font-bold uppercase tracking-widest border-[#ffaa00]/70 text-[#ffaa00] hover:border-[#ffaa00] flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        UNLOCK VIA {access.priorRangeLabel} CUMULATIVE QUIZ →
                      </Link>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3 font-mono">
                      <Link
                        href={`/study/${encodeURIComponent(doc.slug)}`}
                        className="cyber-keypad-btn cyber-keypad-btn-enter flex-1 py-2.5 px-4 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
                      >
                        <BookOpen className="h-4 w-4" />
                        {isQuiz ? 'LAUNCH QUIZ & FLASHCARDS' : 'OPEN IN VAULT VIEWER'}
                      </Link>
                      <a
                        href={`/api/study/doc/${encodeURIComponent(doc.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cyber-keypad-btn py-2.5 px-3.5 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5"
                        title="Open standalone full-screen tab"
                      >
                        FULL TAB
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {activeInlineLabs.map((lab) => {
            const quizGate = gates[lab.chapterId];
            return (
              <Card
                key={lab.chapterId}
                className="bg-black/80 border-[#00ffff]/30 hover:border-[#33ff33]/70 transition-colors flex flex-col justify-between overflow-hidden"
              >
                <CardHeader className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                    <Badge
                      variant="outline"
                      className="border-[#00ffff]/50 text-[#00ffff] bg-[#00ffff]/10 text-[10px] tracking-widest"
                    >
                      {lab.badge} QUIZ &amp; CARDS
                    </Badge>
                    <span className="text-[11px] text-[#33ff33]">
                      {quizGate?.passed ? `PASSED (${quizGate.bestScorePct}%)` : `${lab.questionCount} TERMS`}
                    </span>
                  </div>
                  <CardTitle className="font-headline text-xl text-white leading-snug">
                    {lab.numberLabel}: {lab.title}
                  </CardTitle>
                  <p className="font-mono text-xs text-[#00ffff]/80">
                    {lab.sections.length} Sections • Unlimited Retakes • {lab.requiredPct}%+ Pass Gate
                  </p>
                </CardHeader>
                <CardContent className="pt-2">
                  <Link
                    href={lab.viewerHref}
                    className="cyber-keypad-btn cyber-keypad-btn-enter w-full py-2.5 px-4 rounded-sm text-xs font-bold font-mono uppercase tracking-widest flex items-center justify-center gap-2"
                  >
                    <BookOpen className="h-4 w-4" />
                    LAUNCH QUIZ &amp; FLASHCARDS
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Staged Upcoming Chapters Grid (Ch. 2 - Ch. 25 + Appendix) */}
      {stagedLabs.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#00ffff]/20 pb-3">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ffaa00]">
                <Layers className="h-3.5 w-3.5" />
                <span>PRE-WIRED CHAPTER LAB SHELLS ({stagedLabs.length} UNITS STAGED)</span>
              </div>
              <h2 className="font-headline text-xl sm:text-2xl font-bold text-white mt-1">
                Prepared Upcoming Chapter Setups
              </h2>
            </div>
            <p className="font-mono text-[11px] text-slate-400">
              Textbook sections &amp; 85% gate wired • Ready for question banks
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stagedLabs.map((lab) => {
              const access = getChapterAccessState(lab.chapterId, chapterLabs);
              const isSealed = access.state === 'sealed_future';
              const needsCumGate = access.state === 'needs_cumulative_gate';

              if (isSealed) {
                return (
                  <div
                    key={lab.chapterId}
                    className="rounded-md border border-slate-800 bg-black/50 opacity-55 p-4 flex flex-col justify-between gap-3 select-none"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 font-mono">
                        <span className="px-2 py-0.5 rounded-sm text-[10px] font-bold tracking-widest bg-slate-900 text-slate-400 border border-slate-700 inline-flex items-center gap-1">
                          <Lock className="h-2.5 w-2.5" />
                          {lab.badge}
                        </span>
                        <span className="text-[10px] text-slate-500 tracking-wider uppercase">
                          LOCKED
                        </span>
                      </div>

                      <h3 className="font-headline text-sm font-bold text-slate-400 leading-snug line-clamp-2">
                        {lab.title}
                      </h3>

                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {lab.domains.map((dom) => (
                          <span
                            key={dom}
                            className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-white/5 text-slate-500 border border-white/10"
                          >
                            {dom}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono text-[10px] text-slate-500 uppercase tracking-wider">
                      <span>COMPLETE {access.blockingLabel} FIRST</span>
                      <Lock className="h-3.5 w-3.5" />
                    </div>
                  </div>
                );
              }

              if (needsCumGate) {
                return (
                  <Link
                    key={lab.chapterId}
                    href={`/study/spiral?mode=gate&target=${encodeURIComponent(lab.chapterId)}`}
                    className="group rounded-md border border-[#ffaa00]/55 bg-black/80 hover:border-[#ffaa00] p-4 transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 font-mono">
                        <span className="px-2 py-0.5 rounded-sm text-[10px] font-bold tracking-widest bg-[#ffaa00]/15 text-[#ffaa00] border border-[#ffaa00]/40 inline-flex items-center gap-1">
                          <Lock className="h-2.5 w-2.5" />
                          {lab.badge}
                        </span>
                        <span className="text-[10px] text-[#ffaa00] tracking-wider uppercase font-bold">
                          85% GATE READY
                        </span>
                      </div>

                      <h3 className="font-headline text-sm font-bold text-white group-hover:text-[#ffaa00] transition-colors leading-snug line-clamp-2">
                        {lab.title}
                      </h3>

                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {lab.domains.map((dom) => (
                          <span
                            key={dom}
                            className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-white/5 text-slate-300 border border-white/10"
                          >
                            {dom}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-[#ffaa00] font-bold">
                      <span>UNLOCK ({access.priorRangeLabel} QUIZ)</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              }

              return (
                <Link
                  key={lab.chapterId}
                  href={lab.viewerHref}
                  className="group rounded-md border border-[#33ff33]/55 bg-[#041010] hover:border-[#33ff33] p-4 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 font-mono">
                      <span className="px-2 py-0.5 rounded-sm text-[10px] font-bold tracking-widest bg-[#33ff33]/15 text-[#33ff33] border border-[#33ff33]/40">
                        {lab.badge}
                      </span>
                      <span className="text-[10px] text-[#33ff33] tracking-wider uppercase font-bold">
                        ✓ UNLOCKED ({lab.sections.length} SECTIONS)
                      </span>
                    </div>

                    <h3 className="font-headline text-sm font-bold text-white group-hover:text-[#33ff33] transition-colors leading-snug line-clamp-2">
                      {lab.title}
                    </h3>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {lab.domains.map((dom) => (
                        <span
                          key={dom}
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-white/5 text-slate-300 border border-white/10"
                        >
                          {dom}
                        </span>
                      ))}
                      {lab.priority && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          High Priority
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-[#33ff33] font-bold">
                    <span>OPEN UNLOCKED CHAPTER</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
