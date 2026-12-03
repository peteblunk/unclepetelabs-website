'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  NSCA_CURRICULUM_LABS,
  type ChapterLabBlueprint,
  type ChapterVocabItem,
} from '@/lib/study-vault/curriculum-blueprint';

/**
 * Universal Chapter Mastery Lab state & 85% Pass Gate hook.
 * Follows the Rule of Ptah (Part VI) by keeping all quiz/flashcard/persistence logic separate from UI (.tsx).
 */
export type LabMode = 'quiz' | 'flashcards' | 'glossary';
export type QuizLengthOption = 10 | 20 | 'ALL';
export type PoolFilterOption = 'all' | 'unmastered';

export interface QuizQuestionEntry {
  target: ChapterVocabItem;
  options: ChapterVocabItem[];
}

export interface ChapterGateState {
  passed: boolean;
  bestScorePct: number;
  lastScorePct: number | null;
  attempts: number;
  passedAt: string;
}

const QUIZ_GATES_KEY = 'nsca_cpt_quiz_gates_v1';
const CUMULATIVE_GATES_KEY = 'nsca_cpt_cumulative_gates_v1';
const CUMULATIVE_GATE_MODE_KEY = 'nsca_cpt_cumulative_gate_mode_v1';
const SCHEDULE_TRACKER_KEY = 'nsca_cpt_tracker_v2';

export type ChapterLabLockState =
  | null
  | { type: 'sealed_future'; blockingLabel: string }
  | { type: 'needs_cumulative_gate'; priorRangeLabel: string };

function getTodayLocalIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function shuffleItems<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function useChapterMasteryLab(
  blueprint: ChapterLabBlueprint,
  initialMode: LabMode = 'quiz'
) {
  const masteryStorageKey = `nsca_${blueprint.chapterId}_vocab_mastery_v1`;

  const [mode, setMode] = useState<LabMode>(initialMode);
  const [selectedSection, setSelectedSection] = useState<string>('All');
  const [quizLength, setQuizLength] = useState<QuizLengthOption>(10);
  const [quizPool, setQuizPool] = useState<PoolFilterOption>('all');

  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [chapterLockState, setChapterLockState] = useState<ChapterLabLockState>(null);
  const [gate, setGate] = useState<ChapterGateState>({
    passed: false,
    bestScorePct: 0,
    lastScorePct: null,
    attempts: 0,
    passedAt: '',
  });

  // Active quiz session state
  const [quizStage, setQuizStage] = useState<'setup' | 'active' | 'summary'>('setup');
  const [isDrillRetry, setIsDrillRetry] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestionEntry[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [missedItems, setMissedItems] = useState<ChapterVocabItem[]>([]);

  // Flashcards & Glossary state
  const [fcSectionFilter, setFcSectionFilter] = useState<string>('All');
  const [fcIndex, setFcIndex] = useState(0);
  const [fcRevealed, setFcRevealed] = useState(false);
  const [glossarySearch, setGlossarySearch] = useState('');

  useEffect(() => {
    try {
      const savedMastery = window.localStorage.getItem(masteryStorageKey);
      if (savedMastery) {
        const parsed = JSON.parse(savedMastery) as unknown;
        if (Array.isArray(parsed)) {
          setMasteredIds(parsed.filter((v): v is string => typeof v === 'string'));
        }
      }
    } catch {
      // Ignore malformed storage
    }

    try {
      const rawGates = window.localStorage.getItem(QUIZ_GATES_KEY);
      const parsedGates: Record<string, Partial<ChapterGateState>> = rawGates
        ? JSON.parse(rawGates)
        : {};
      const existing = parsedGates?.[blueprint.chapterId];
      if (existing) {
        setGate({
          passed: Boolean(existing.passed),
          bestScorePct: existing.bestScorePct ?? 0,
          lastScorePct: existing.lastScorePct ?? null,
          attempts: existing.attempts ?? 0,
          passedAt: existing.passedAt ?? '',
        });
      }

      const gateMode = window.localStorage.getItem(CUMULATIVE_GATE_MODE_KEY);
      const isStrict = gateMode !== 'advisory';
      const rawCum = window.localStorage.getItem(CUMULATIVE_GATES_KEY);
      const parsedCum: Record<string, { passed?: boolean }> = rawCum ? JSON.parse(rawCum) : {};

      if (!isStrict || existing?.passed || blueprint.order <= 1) {
        setChapterLockState(null);
      } else {
        const priors = NSCA_CURRICULUM_LABS.filter((u) => u.order < blueprint.order);
        const firstUnpassedPrior = priors.find((u) => !parsedGates?.[u.chapterId]?.passed);
        if (firstUnpassedPrior) {
          setChapterLockState({
            type: 'sealed_future',
            blockingLabel: firstUnpassedPrior.numberLabel,
          });
        } else if (!parsedCum?.[blueprint.chapterId]?.passed) {
          const priorRangeLabel =
            priors.length === 1
              ? priors[0].numberLabel
              : `${priors[0].numberLabel}–${priors[priors.length - 1].numberLabel}`;
          setChapterLockState({
            type: 'needs_cumulative_gate',
            priorRangeLabel,
          });
        } else {
          setChapterLockState(null);
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }, [blueprint.chapterId, blueprint.order, masteryStorageKey]);

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const toggleMastered = useCallback(
    (itemId: string) => {
      setMasteredIds((prev) => {
        const next = prev.includes(itemId)
          ? prev.filter((id) => id !== itemId)
          : [...prev, itemId];
        try {
          window.localStorage.setItem(masteryStorageKey, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    [masteryStorageKey]
  );

  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = { All: blueprint.questions.length };
    for (const sec of blueprint.sections) {
      counts[sec] = 0;
    }
    for (const item of blueprint.questions) {
      counts[item.section] = (counts[item.section] ?? 0) + 1;
    }
    return counts;
  }, [blueprint.questions, blueprint.sections]);

  const availableQuizPool = useMemo(() => {
    return blueprint.questions.filter((item) => {
      const secMatch = selectedSection === 'All' || item.section === selectedSection;
      const poolMatch = quizPool === 'all' || !masteredSet.has(item.id);
      return secMatch && poolMatch;
    });
  }, [blueprint.questions, masteredSet, quizPool, selectedSection]);

  const syncPassToScheduleTracker = useCallback(
    (scorePct: number, attempts: number) => {
      try {
        const raw = window.localStorage.getItem(SCHEDULE_TRACKER_KEY);
        if (!raw) return;
        const schedule = JSON.parse(raw) as {
          referenceDate?: string;
          chapters?: Array<{
            id: string;
            completed: boolean;
            actualDate: string;
            notes: string;
            subtopics?: string[];
            subtopicsChecked?: boolean[];
          }>;
        };
        if (!schedule || !Array.isArray(schedule.chapters)) return;
        const targetCh = schedule.chapters.find((c) => c.id === blueprint.chapterId);
        if (!targetCh) return;

        targetCh.completed = true;
        if (Array.isArray(targetCh.subtopics)) {
          targetCh.subtopicsChecked = targetCh.subtopics.map(() => true);
        }
        if (!targetCh.actualDate) {
          targetCh.actualDate = getTodayLocalIso();
        }
        const stamp = `Passed ${blueprint.numberLabel} Quiz (${scorePct}% on attempt #${attempts})`;
        if (!targetCh.notes) {
          targetCh.notes = stamp;
        } else if (!targetCh.notes.includes(`Passed ${blueprint.numberLabel} Quiz`)) {
          targetCh.notes = `${targetCh.notes} • ${stamp}`;
        }
        window.localStorage.setItem(SCHEDULE_TRACKER_KEY, JSON.stringify(schedule));
      } catch {
        // Ignore storage sync failure
      }
    },
    [blueprint.chapterId, blueprint.numberLabel]
  );

  const recordOfficialAttempt = useCallback(
    (scorePct: number) => {
      setGate((prev) => {
        const attempts = prev.attempts + 1;
        const bestScorePct = Math.max(prev.bestScorePct, scorePct);
        const passed = prev.passed || scorePct >= blueprint.passThresholdPct;
        const passedAt =
          passed && !prev.passedAt ? getTodayLocalIso() : prev.passedAt;

        const updated: ChapterGateState = {
          passed,
          bestScorePct,
          lastScorePct: scorePct,
          attempts,
          passedAt,
        };

        try {
          const allRaw = window.localStorage.getItem(QUIZ_GATES_KEY);
          const allParsed = allRaw ? JSON.parse(allRaw) : {};
          allParsed[blueprint.chapterId] = updated;
          window.localStorage.setItem(QUIZ_GATES_KEY, JSON.stringify(allParsed));
        } catch {
          // Ignore storage error
        }

        if (scorePct >= blueprint.passThresholdPct) {
          syncPassToScheduleTracker(scorePct, attempts);
        }

        return updated;
      });
    },
    [blueprint.chapterId, blueprint.passThresholdPct, syncPassToScheduleTracker]
  );

  const startQuiz = useCallback(
    (customDrillItems?: ChapterVocabItem[]) => {
      if (blueprint.questions.length === 0) return;

      const drill = Boolean(customDrillItems && customDrillItems.length > 0);
      setIsDrillRetry(drill);

      let pool = customDrillItems ?? availableQuizPool;
      if (pool.length === 0) {
        pool = blueprint.questions.filter(
          (item) => selectedSection === 'All' || item.section === selectedSection
        );
      }
      if (pool.length === 0) return;

      const shuffled = shuffleItems(pool);
      const count = drill
        ? shuffled.length
        : quizLength === 'ALL'
        ? shuffled.length
        : Math.min(quizLength, shuffled.length);

      const chosen = shuffled.slice(0, count);
      const generated: QuizQuestionEntry[] = chosen.map((target) => {
        const sameSec = blueprint.questions.filter(
          (v) => v.id !== target.id && v.section === target.section
        );
        const otherSec = blueprint.questions.filter(
          (v) => v.id !== target.id && v.section !== target.section
        );
        const distractors = [...shuffleItems(sameSec), ...shuffleItems(otherSec)].slice(0, 3);
        return {
          target,
          options: shuffleItems([target, ...distractors]),
        };
      });

      setQuizQuestions(generated);
      setCurrentQIndex(0);
      setQuizScore(0);
      setQuizStreak(0);
      setSelectedAnswerId(null);
      setMissedItems([]);
      setQuizStage('active');
    },
    [availableQuizPool, blueprint.questions, quizLength, selectedSection]
  );

  const selectAnswer = useCallback(
    (optionId: string) => {
      if (selectedAnswerId !== null) return;
      const currentQ = quizQuestions[currentQIndex];
      if (!currentQ) return;

      setSelectedAnswerId(optionId);
      if (optionId === currentQ.target.id) {
        setQuizScore((s) => s + 1);
        setQuizStreak((st) => st + 1);
      } else {
        setQuizStreak(0);
        setMissedItems((prev) => [...prev, currentQ.target]);
        try {
          const uid = `${blueprint.chapterId}::${currentQ.target.id}`;
          const rawMissed = window.localStorage.getItem('nsca_spiral_missed_v1');
          const parsedMissed: string[] = rawMissed ? JSON.parse(rawMissed) : [];
          if (!parsedMissed.includes(uid)) {
            parsedMissed.push(uid);
            window.localStorage.setItem('nsca_spiral_missed_v1', JSON.stringify(parsedMissed));
          }
        } catch {
          // Ignore storage error
        }
      }
    },
    [blueprint.chapterId, currentQIndex, quizQuestions, selectedAnswerId]
  );

  const advanceQuestion = useCallback(() => {
    if (currentQIndex < quizQuestions.length - 1) {
      setCurrentQIndex((idx) => idx + 1);
      setSelectedAnswerId(null);
    } else {
      const total = quizQuestions.length;
      const pct = total > 0 ? Math.round((quizScore / total) * 100) : 0;
      if (!isDrillRetry) {
        recordOfficialAttempt(pct);
      }
      setQuizStage('summary');
    }
  }, [currentQIndex, isDrillRetry, quizQuestions.length, quizScore, recordOfficialAttempt]);

  const resetQuizToSetup = useCallback(() => {
    setQuizStage('setup');
    setSelectedAnswerId(null);
  }, []);

  const filteredFlashcards = useMemo(() => {
    return blueprint.questions.filter(
      (item) => fcSectionFilter === 'All' || item.section === fcSectionFilter
    );
  }, [blueprint.questions, fcSectionFilter]);

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    return blueprint.questions.filter((item) => {
      const secMatch = selectedSection === 'All' || item.section === selectedSection;
      const txtMatch =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.context.toLowerCase().includes(q);
      return secMatch && txtMatch;
    });
  }, [blueprint.questions, glossarySearch, selectedSection]);

  return {
    mode,
    setMode,
    selectedSection,
    setSelectedSection,
    quizLength,
    setQuizLength,
    quizPool,
    setQuizPool,
    masteredSet,
    masteredCount: masteredIds.length,
    toggleMastered,
    gate,
    chapterLockState,
    sectionCounts,
    availableQuizPool,
    quizStage,
    isDrillRetry,
    quizQuestions,
    currentQIndex,
    quizScore,
    quizStreak,
    selectedAnswerId,
    missedItems,
    startQuiz,
    selectAnswer,
    advanceQuestion,
    resetQuizToSetup,
    fcSectionFilter,
    setFcSectionFilter,
    filteredFlashcards,
    fcIndex,
    setFcIndex,
    fcRevealed,
    setFcRevealed,
    glossarySearch,
    setGlossarySearch,
    filteredGlossary,
  };
}
