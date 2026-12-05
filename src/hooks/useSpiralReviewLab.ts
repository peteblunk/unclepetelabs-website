'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ChapterFlashcardDeck,
  CurriculumUnitOutline,
  UnifiedFlashcardItem,
} from '@/lib/study-vault/flashcard-decks';

/**
 * Cumulative Spiral Review & 85% Pre-Chapter Unlock Gate hook.
 * Follows the Rule of Ptah (Part VI): all weighting, stratification, scoring,
 * and localStorage persistence live outside React view (.tsx) components.
 */
export type SpiralMode = 'warmup' | 'gate';
export type WarmupLengthOption = 10 | 15 | 20;
export type GateLengthOption = 15 | 20 | 30;
export type GateEnforcementMode = 'strict' | 'advisory';

export interface SpiralChoiceOption {
  key: string;
  label: string;
  isCorrect: boolean;
}

export interface SpiralQuizQuestion {
  card: UnifiedFlashcardItem;
  prompt: string;
  options: SpiralChoiceOption[];
  priorityReason: 'missed' | 'extra_review' | 'unmastered' | 'retention';
}

export interface ChapterQuizGateState {
  passed: boolean;
  bestScorePct: number;
  lastScorePct: number | null;
  attempts: number;
  passedAt?: string;
}

export interface CumulativeGateRecord {
  passed: boolean;
  bestScorePct: number;
  lastScorePct: number | null;
  attempts: number;
  passedAt?: string;
  coveredChapterIds: string[];
}

export interface DailyWarmupStats {
  lastCompletedDate: string;
  streakDays: number;
  totalSessions: number;
  lastScorePct: number | null;
}

export const CHAPTER_QUIZ_GATES_KEY = 'nsca_cpt_quiz_gates_v1';
export const CUMULATIVE_GATES_KEY = 'nsca_cpt_cumulative_gates_v1';
export const CUMULATIVE_GATE_MODE_KEY = 'nsca_cpt_cumulative_gate_mode_v1';
export const SPIRAL_MISSED_UIDS_KEY = 'nsca_spiral_missed_v1';
export const SPIRAL_WARMUP_STATS_KEY = 'nsca_spiral_warmup_v1';

const PASS_THRESHOLD_PCT = 85;

function getTodayLocalIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getYesterdayLocalIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function maskTermInDefinition(definition: string, term: string): string {
  const baseTerm = term.split('(')[0].trim();
  if (baseTerm.length < 4) return definition;
  const escaped = baseTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
  return definition.replace(regex, '[___]');
}

function buildQuestionFromCard(
  card: UnifiedFlashcardItem,
  deckCards: UnifiedFlashcardItem[],
  allCards: UnifiedFlashcardItem[],
  priorityReason: SpiralQuizQuestion['priorityReason']
): SpiralQuizQuestion {
  // Prefer spoiler-free custom exam question + parallel distractors when present (Ch. 2+)
  if (card.question && card.answer && card.distractors && card.distractors.length >= 3) {
    const selectedDistractors = shuffleArray(card.distractors).slice(0, 3);
    const rawOptions: SpiralChoiceOption[] = [
      { key: 'correct', label: card.answer, isCorrect: true },
      ...selectedDistractors.map((d, idx) => ({
        key: `dist_${idx}`,
        label: d,
        isCorrect: false,
      })),
    ];
    return {
      card,
      prompt: card.question,
      options: shuffleArray(rawOptions),
      priorityReason,
    };
  }

  // Fallback for term-definition decks (e.g., Ch. 1): same-system / same-chapter term distractors
  const sameSystemPeers = deckCards.filter(
    (c) => c.uid !== card.uid && c.system === card.system
  );
  const sameChapterPeers = deckCards.filter(
    (c) => c.uid !== card.uid && c.system !== card.system
  );
  const crossChapterPeers = allCards.filter((c) => c.chapterId !== card.chapterId);

  const distractorPool = [
    ...shuffleArray(sameSystemPeers),
    ...shuffleArray(sameChapterPeers),
    ...shuffleArray(crossChapterPeers),
  ].slice(0, 3);

  const maskedDef = maskTermInDefinition(card.definition, card.term);
  const rawOptions: SpiralChoiceOption[] = [
    { key: 'correct', label: card.term, isCorrect: true },
    ...distractorPool.map((peer, idx) => ({
      key: `peer_${idx}_${peer.uid}`,
      label: peer.term,
      isCorrect: false,
    })),
  ];

  return {
    card,
    prompt: `Which ${card.chapterLabel} (${card.system}) concept or structure is described below?\n"${maskedDef}"`,
    options: shuffleArray(rawOptions),
    priorityReason,
  };
}

function pickWeightedSample(
  pool: UnifiedFlashcardItem[],
  count: number,
  getWeight: (card: UnifiedFlashcardItem) => number
): UnifiedFlashcardItem[] {
  const remaining = [...pool];
  const chosen: UnifiedFlashcardItem[] = [];

  while (chosen.length < count && remaining.length > 0) {
    const weights = remaining.map((item) => Math.max(0.1, getWeight(item)));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);
    let r = Math.random() * totalWeight;
    let pickedIdx = remaining.length - 1;

    for (let i = 0; i < remaining.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        pickedIdx = i;
        break;
      }
    }

    chosen.push(remaining[pickedIdx]);
    remaining.splice(pickedIdx, 1);
  }

  return chosen;
}

export function useSpiralReviewLab(
  units: CurriculumUnitOutline[],
  decks: ChapterFlashcardDeck[],
  initialMode: SpiralMode = 'warmup',
  initialTargetChapterId?: string
) {
  const [mode, setMode] = useState<SpiralMode>(initialMode);
  const [warmupLength, setWarmupLength] = useState<WarmupLengthOption>(10);
  const [gateLength, setGateLength] = useState<GateLengthOption>(15);
  const [warmupScope, setWarmupScope] = useState<'completed_only' | 'all_live'>('completed_only');
  const [gateEnforcementMode, setGateEnforcementMode] = useState<GateEnforcementMode>('strict');

  const [chapterGates, setChapterGates] = useState<Record<string, ChapterQuizGateState>>({});
  const [cumulativeGates, setCumulativeGates] = useState<Record<string, CumulativeGateRecord>>({});
  const [missedUids, setMissedUids] = useState<string[]>([]);
  const [warmupStats, setWarmupStats] = useState<DailyWarmupStats>({
    lastCompletedDate: '',
    streakDays: 0,
    totalSessions: 0,
    lastScorePct: null,
  });

  const [masteredByChapter, setMasteredByChapter] = useState<Record<string, string[]>>({});
  const [extraReviewByChapter, setExtraReviewByChapter] = useState<Record<string, string[]>>({});
  const [targetChapterId, setTargetChapterId] = useState<string>(initialTargetChapterId || 'ch3');

  // Active Quiz Session State
  const [quizStage, setQuizStage] = useState<'setup' | 'active' | 'summary'>('setup');
  const [isDrillRetry, setIsDrillRetry] = useState(false);
  const [questions, setQuestions] = useState<SpiralQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedOptionKey, setSelectedOptionKey] = useState<string | null>(null);
  const [sessionMissedCards, setSessionMissedCards] = useState<UnifiedFlashcardItem[]>([]);
  const [clearedBlindSpotCount, setClearedBlindSpotCount] = useState(0);

  const deckByChapterId = useMemo(() => {
    const map: Record<string, ChapterFlashcardDeck> = {};
    for (const d of decks) {
      map[d.chapterId] = d;
    }
    return map;
  }, [decks]);

  const getDeckQuizPool = useCallback(
    (d: ChapterFlashcardDeck) => (d.quizItems && d.quizItems.length > 0 ? d.quizItems : d.cards),
    []
  );

  const allLiveCards = useMemo(
    () => decks.flatMap((d) => getDeckQuizPool(d)),
    [decks, getDeckQuizPool]
  );

  // Eligible chapters for Cumulative Unlock Gate: any unit (order >= 2) with >=1 prior live deck
  const gateEligibleUnits = useMemo(() => {
    const minLiveOrder = decks.length > 0 ? Math.min(...decks.map((d) => d.order)) : 999;
    return units.filter((u) => u.order > minLiveOrder);
  }, [units, decks]);

  const loadStorageState = useCallback(() => {
    let parsedChGates: Record<string, ChapterQuizGateState> = {};
    let parsedCumGates: Record<string, CumulativeGateRecord> = {};

    try {
      const rawCh = window.localStorage.getItem(CHAPTER_QUIZ_GATES_KEY);
      if (rawCh) {
        const parsed = JSON.parse(rawCh);
        if (parsed && typeof parsed === 'object') parsedChGates = parsed;
      }
    } catch {
      // Ignore malformed storage
    }

    try {
      const rawCum = window.localStorage.getItem(CUMULATIVE_GATES_KEY);
      if (rawCum) {
        const parsed = JSON.parse(rawCum);
        if (parsed && typeof parsed === 'object') parsedCumGates = parsed;
      }
    } catch {
      // Ignore malformed storage
    }

    try {
      const rawMode = window.localStorage.getItem(CUMULATIVE_GATE_MODE_KEY);
      if (rawMode === 'strict' || rawMode === 'advisory') {
        setGateEnforcementMode(rawMode);
      }
    } catch {
      // Default strict
    }

    try {
      const rawMissed = window.localStorage.getItem(SPIRAL_MISSED_UIDS_KEY);
      if (rawMissed) {
        const parsed = JSON.parse(rawMissed);
        if (Array.isArray(parsed)) {
          setMissedUids(parsed.filter((v): v is string => typeof v === 'string'));
        }
      }
    } catch {
      // Ignore
    }

    try {
      const rawWarmup = window.localStorage.getItem(SPIRAL_WARMUP_STATS_KEY);
      if (rawWarmup) {
        const parsed = JSON.parse(rawWarmup) as Partial<DailyWarmupStats>;
        if (parsed && typeof parsed === 'object') {
          setWarmupStats({
            lastCompletedDate: parsed.lastCompletedDate ?? '',
            streakDays: parsed.streakDays ?? 0,
            totalSessions: parsed.totalSessions ?? 0,
            lastScorePct: parsed.lastScorePct ?? null,
          });
        }
      }
    } catch {
      // Ignore
    }

    const nextMastery: Record<string, string[]> = {};
    const nextReview: Record<string, string[]> = {};
    for (const d of decks) {
      try {
        const mRaw = window.localStorage.getItem(`nsca_${d.chapterId}_vocab_mastery_v1`);
        nextMastery[d.chapterId] = mRaw ? JSON.parse(mRaw) : [];
      } catch {
        nextMastery[d.chapterId] = [];
      }
      try {
        const rRaw = window.localStorage.getItem(`nsca_${d.chapterId}_vocab_review_v1`);
        nextReview[d.chapterId] = rRaw ? JSON.parse(rRaw) : [];
      } catch {
        nextReview[d.chapterId] = [];
      }
    }

    setChapterGates(parsedChGates);
    setCumulativeGates(parsedCumGates);
    setMasteredByChapter(nextMastery);
    setExtraReviewByChapter(nextReview);

    // Choose default target chapter if none explicitly passed in URL (or if requested target is still sealed behind an unfinished prior chapter)
    if (gateEligibleUnits.length > 0) {
      const isUnitReady = (u: CurriculumUnitOutline) => {
        const priors = units.filter((p) => p.order < u.order);
        return priors.every((p) => Boolean(parsedChGates[p.chapterId]?.passed));
      };
      const readyUnits = gateEligibleUnits.filter(isUnitReady);

      if (initialTargetChapterId) {
        const requestedUnit = gateEligibleUnits.find(
          (u) => u.chapterId === initialTargetChapterId
        );
        if (requestedUnit && isUnitReady(requestedUnit)) {
          setTargetChapterId(requestedUnit.chapterId);
        } else if (readyUnits.length > 0) {
          const fallback =
            readyUnits.find(
              (u) =>
                !parsedChGates[u.chapterId]?.passed && !parsedCumGates[u.chapterId]?.passed
            ) || readyUnits[readyUnits.length - 1];
          setTargetChapterId(fallback.chapterId);
        }
      } else if (readyUnits.length > 0) {
        const recommended =
          readyUnits.find((u) => {
            const alreadyCompletedSelf = Boolean(parsedChGates[u.chapterId]?.passed);
            const alreadyUnlocked = Boolean(parsedCumGates[u.chapterId]?.passed);
            return !alreadyCompletedSelf && !alreadyUnlocked;
          }) || readyUnits[readyUnits.length - 1];
        setTargetChapterId(recommended.chapterId);
      }
    }
  }, [decks, units, gateEligibleUnits, initialTargetChapterId]);

  useEffect(() => {
    loadStorageState();
    window.addEventListener('storage', loadStorageState);
    return () => window.removeEventListener('storage', loadStorageState);
  }, [loadStorageState]);

  const missedSet = useMemo(() => new Set(missedUids), [missedUids]);

  const toggleGateEnforcementMode = useCallback(() => {
    setGateEnforcementMode((prev) => {
      const next: GateEnforcementMode = prev === 'strict' ? 'advisory' : 'strict';
      try {
        window.localStorage.setItem(CUMULATIVE_GATE_MODE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const isCardMastered = useCallback(
    (card: UnifiedFlashcardItem) =>
      (masteredByChapter[card.chapterId] || []).includes(card.id),
    [masteredByChapter]
  );

  const isCardExtraReview = useCallback(
    (card: UnifiedFlashcardItem) =>
      (extraReviewByChapter[card.chapterId] || []).includes(card.id),
    [extraReviewByChapter]
  );

  const getCardPriorityReason = useCallback(
    (card: UnifiedFlashcardItem): SpiralQuizQuestion['priorityReason'] => {
      if (missedSet.has(card.uid)) return 'missed';
      if (isCardExtraReview(card)) return 'extra_review';
      if (!isCardMastered(card)) return 'unmastered';
      return 'retention';
    },
    [missedSet, isCardExtraReview, isCardMastered]
  );

  const getCardWeight = useCallback(
    (card: UnifiedFlashcardItem): number => {
      let weight = 1.0;
      if (missedSet.has(card.uid)) weight += 2.6;
      if (isCardExtraReview(card)) weight += 1.9;
      if (!isCardMastered(card)) weight += 0.6;
      return weight;
    },
    [missedSet, isCardExtraReview, isCardMastered]
  );

  // Completed decks for Daily Spiral Warm-Up (falls back to all live decks if none passed yet)
  const completedDecks = useMemo(
    () => decks.filter((d) => Boolean(chapterGates[d.chapterId]?.passed)),
    [decks, chapterGates]
  );

  const warmupActiveDecks = useMemo(() => {
    if (warmupScope === 'completed_only' && completedDecks.length > 0) {
      return completedDecks;
    }
    return decks;
  }, [warmupScope, completedDecks, decks]);

  // Prior live decks for the selected Target Chapter in Gate Mode
  const selectedTargetUnit = useMemo(
    () =>
      gateEligibleUnits.find((u) => u.chapterId === targetChapterId) ||
      gateEligibleUnits[0] ||
      null,
    [gateEligibleUnits, targetChapterId]
  );

  const gatePriorDecks = useMemo(() => {
    if (!selectedTargetUnit) return [];
    return decks.filter((d) => d.order < selectedTargetUnit.order);
  }, [decks, selectedTargetUnit]);

  const gateUnpassedPriorUnits = useMemo(() => {
    if (!selectedTargetUnit) return [];
    return units.filter(
      (u) => u.order < selectedTargetUnit.order && !chapterGates[u.chapterId]?.passed
    );
  }, [units, selectedTargetUnit, chapterGates]);

  const getUnitUnlockReadiness = useCallback(
    (unit: CurriculumUnitOutline): { ready: boolean; blockingLabel: string | null } => {
      const firstUnpassedPrior = units.find(
        (p) => p.order < unit.order && !chapterGates[p.chapterId]?.passed
      );
      if (firstUnpassedPrior) {
        return { ready: false, blockingLabel: firstUnpassedPrior.numberLabel };
      }
      return { ready: true, blockingLabel: null };
    },
    [units, chapterGates]
  );

  const currentTargetGateRecord = useMemo((): CumulativeGateRecord => {
    if (!selectedTargetUnit) {
      return {
        passed: false,
        bestScorePct: 0,
        lastScorePct: null,
        attempts: 0,
        coveredChapterIds: [],
      };
    }
    const saved = cumulativeGates[selectedTargetUnit.chapterId];
    const grandfathered = Boolean(chapterGates[selectedTargetUnit.chapterId]?.passed);
    if (saved) {
      return {
        ...saved,
        passed: saved.passed || grandfathered,
      };
    }
    return {
      passed: grandfathered,
      bestScorePct: grandfathered ? 100 : 0,
      lastScorePct: null,
      attempts: 0,
      coveredChapterIds: gatePriorDecks.map((d) => d.chapterId),
    };
  }, [selectedTargetUnit, cumulativeGates, chapterGates, gatePriorDecks]);

  // Summary counts for dashboard pills
  const priorityCounts = useMemo(() => {
    const activeCards = (mode === 'warmup' ? warmupActiveDecks : gatePriorDecks).flatMap((d) =>
      getDeckQuizPool(d)
    );
    let missed = 0;
    let extraReview = 0;
    let unmastered = 0;
    for (const c of activeCards) {
      if (missedSet.has(c.uid)) missed++;
      if (isCardExtraReview(c)) extraReview++;
      if (!isCardMastered(c)) unmastered++;
    }
    return {
      totalPool: activeCards.length,
      missed,
      extraReview,
      unmastered,
    };
  }, [
    mode,
    warmupActiveDecks,
    gatePriorDecks,
    getDeckQuizPool,
    missedSet,
    isCardExtraReview,
    isCardMastered,
  ]);

  const isWarmupDoneToday = warmupStats.lastCompletedDate === getTodayLocalIso();

  const buildStratifiedQuestions = useCallback(
    (sourceDecks: ChapterFlashcardDeck[], requestedCount: number): SpiralQuizQuestion[] => {
      if (sourceDecks.length === 0) return [];
      const totalAvailable = sourceDecks.reduce((acc, d) => acc + getDeckQuizPool(d).length, 0);
      const targetCount = Math.min(requestedCount, totalAvailable);
      if (targetCount === 0) return [];

      // Guarantee floor representation from every prior chapter so older chapters never fade out
      const perDeckFloor =
        targetCount >= sourceDecks.length
          ? Math.max(1, Math.floor(targetCount / sourceDecks.length))
          : 0;

      const selectedCards: UnifiedFlashcardItem[] = [];
      const chosenUids = new Set<string>();

      if (perDeckFloor > 0) {
        for (const deck of sourceDecks) {
          const deckPool = getDeckQuizPool(deck);
          const take = Math.min(perDeckFloor, deckPool.length);
          const picked = pickWeightedSample(deckPool, take, getCardWeight);
          for (const c of picked) {
            selectedCards.push(c);
            chosenUids.add(c.uid);
          }
        }
      }

      if (selectedCards.length < targetCount) {
        const remainingPool = sourceDecks
          .flatMap((d) => getDeckQuizPool(d))
          .filter((c) => !chosenUids.has(c.uid));
        const extraPicked = pickWeightedSample(
          remainingPool,
          targetCount - selectedCards.length,
          getCardWeight
        );
        selectedCards.push(...extraPicked);
      }

      return shuffleArray(selectedCards).map((card) => {
        const parentDeck = deckByChapterId[card.chapterId];
        const deckCards = parentDeck ? getDeckQuizPool(parentDeck) : [];
        return buildQuestionFromCard(
          card,
          deckCards,
          allLiveCards,
          getCardPriorityReason(card)
        );
      });
    },
    [deckByChapterId, allLiveCards, getDeckQuizPool, getCardWeight, getCardPriorityReason]
  );

  const startSpiralQuiz = useCallback(() => {
    const sourceDecks = mode === 'warmup' ? warmupActiveDecks : gatePriorDecks;
    const requestedLen = mode === 'warmup' ? warmupLength : gateLength;
    const built = buildStratifiedQuestions(sourceDecks, requestedLen);
    if (built.length === 0) return;

    setIsDrillRetry(false);
    setQuestions(built);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedOptionKey(null);
    setSessionMissedCards([]);
    setClearedBlindSpotCount(0);
    setQuizStage('active');
  }, [mode, warmupActiveDecks, gatePriorDecks, warmupLength, gateLength, buildStratifiedQuestions]);

  const retrySessionMissed = useCallback(() => {
    if (sessionMissedCards.length === 0) return;
    const built = shuffleArray(sessionMissedCards).map((card) => {
      const parentDeck = deckByChapterId[card.chapterId];
      const deckCards = parentDeck ? getDeckQuizPool(parentDeck) : [];
      return buildQuestionFromCard(card, deckCards, allLiveCards, 'missed');
    });

    setIsDrillRetry(true);
    setQuestions(built);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setSelectedOptionKey(null);
    setSessionMissedCards([]);
    setClearedBlindSpotCount(0);
    setQuizStage('active');
  }, [sessionMissedCards, deckByChapterId, allLiveCards]);

  const selectOption = useCallback(
    (optionKey: string) => {
      if (selectedOptionKey !== null) return;
      const currentQ = questions[currentIndex];
      if (!currentQ) return;

      setSelectedOptionKey(optionKey);
      const chosen = currentQ.options.find((o) => o.key === optionKey);
      const correct = Boolean(chosen?.isCorrect);

      if (correct) {
        setScore((s) => s + 1);
        setStreak((st) => st + 1);
      } else {
        setStreak(0);
        setSessionMissedCards((prev) => [...prev, currentQ.card]);
      }
    },
    [selectedOptionKey, questions, currentIndex]
  );

  const finalizeSession = useCallback(() => {
    const total = questions.length;
    if (total === 0) return;
    const pct = Math.round((score / total) * 100);
    const todayIso = getTodayLocalIso();

    // Update missed blind-spots bank: add newly missed, graduate answered-right items
    const sessionMissedUidSet = new Set(sessionMissedCards.map((c) => c.uid));
    const nextMissedSet = new Set(missedUids);
    let graduated = 0;

    for (const q of questions) {
      if (sessionMissedUidSet.has(q.card.uid)) {
        nextMissedSet.add(q.card.uid);
      } else if (nextMissedSet.has(q.card.uid)) {
        nextMissedSet.delete(q.card.uid);
        graduated++;
      }
    }

    const updatedMissedArr = Array.from(nextMissedSet);
    setMissedUids(updatedMissedArr);
    setClearedBlindSpotCount(graduated);
    try {
      window.localStorage.setItem(SPIRAL_MISSED_UIDS_KEY, JSON.stringify(updatedMissedArr));
    } catch {
      // Ignore
    }

    if (mode === 'warmup' && !isDrillRetry) {
      const yesterdayIso = getYesterdayLocalIso();
      setWarmupStats((prev) => {
        const nextStreak =
          prev.lastCompletedDate === todayIso
            ? Math.max(1, prev.streakDays)
            : prev.lastCompletedDate === yesterdayIso
              ? prev.streakDays + 1
              : 1;
        const next: DailyWarmupStats = {
          lastCompletedDate: todayIso,
          streakDays: nextStreak,
          totalSessions: prev.totalSessions + 1,
          lastScorePct: pct,
        };
        try {
          window.localStorage.setItem(SPIRAL_WARMUP_STATS_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });
    }

    if (mode === 'gate' && !isDrillRetry && selectedTargetUnit) {
      const passedNow = pct >= PASS_THRESHOLD_PCT;
      setCumulativeGates((prev) => {
        const existing = prev[selectedTargetUnit.chapterId];
        const updatedRecord: CumulativeGateRecord = {
          passed: Boolean(existing?.passed) || passedNow,
          bestScorePct: Math.max(existing?.bestScorePct ?? 0, pct),
          lastScorePct: pct,
          attempts: (existing?.attempts ?? 0) + 1,
          passedAt: passedNow ? existing?.passedAt || todayIso : existing?.passedAt,
          coveredChapterIds: gatePriorDecks.map((d) => d.chapterId),
        };
        const nextAll = {
          ...prev,
          [selectedTargetUnit.chapterId]: updatedRecord,
        };
        try {
          window.localStorage.setItem(CUMULATIVE_GATES_KEY, JSON.stringify(nextAll));
        } catch {
          // Ignore
        }
        return nextAll;
      });
    }

    setQuizStage('summary');
  }, [
    questions,
    score,
    sessionMissedCards,
    missedUids,
    mode,
    isDrillRetry,
    selectedTargetUnit,
    gatePriorDecks,
  ]);

  const advanceQuestion = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOptionKey(null);
    } else {
      finalizeSession();
    }
  }, [currentIndex, questions.length, finalizeSession]);

  const resetToSetup = useCallback(() => {
    setQuizStage('setup');
    setSelectedOptionKey(null);
  }, []);

  const toggleCurrentCardMastered = useCallback(() => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;
    const { chapterId, id } = currentQ.card;

    setMasteredByChapter((prev) => {
      const list = new Set(prev[chapterId] || []);
      const willMaster = !list.has(id);
      if (willMaster) {
        list.add(id);
      } else {
        list.delete(id);
      }
      const arr = Array.from(list);
      try {
        window.localStorage.setItem(`nsca_${chapterId}_vocab_mastery_v1`, JSON.stringify(arr));
      } catch {
        // Ignore
      }

      if (willMaster) {
        setExtraReviewByChapter((revPrev) => {
          const revSet = new Set(revPrev[chapterId] || []);
          if (revSet.delete(id)) {
            const revArr = Array.from(revSet);
            try {
              window.localStorage.setItem(
                `nsca_${chapterId}_vocab_review_v1`,
                JSON.stringify(revArr)
              );
            } catch {
              // Ignore
            }
            return { ...revPrev, [chapterId]: revArr };
          }
          return revPrev;
        });
      }

      return { ...prev, [chapterId]: arr };
    });
  }, [questions, currentIndex]);

  const toggleCurrentCardExtraReview = useCallback(() => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;
    const { chapterId, id } = currentQ.card;

    setExtraReviewByChapter((prev) => {
      const list = new Set(prev[chapterId] || []);
      const willFlag = !list.has(id);
      if (willFlag) {
        list.add(id);
      } else {
        list.delete(id);
      }
      const arr = Array.from(list);
      try {
        window.localStorage.setItem(`nsca_${chapterId}_vocab_review_v1`, JSON.stringify(arr));
      } catch {
        // Ignore
      }

      if (willFlag) {
        setMasteredByChapter((mPrev) => {
          const mSet = new Set(mPrev[chapterId] || []);
          if (mSet.delete(id)) {
            const mArr = Array.from(mSet);
            try {
              window.localStorage.setItem(
                `nsca_${chapterId}_vocab_mastery_v1`,
                JSON.stringify(mArr)
              );
            } catch {
              // Ignore
            }
            return { ...mPrev, [chapterId]: mArr };
          }
          return mPrev;
        });
      }

      return { ...prev, [chapterId]: arr };
    });
  }, [questions, currentIndex]);

  // Per-chapter accuracy breakdown for the summary screen
  const chapterBreakdown = useMemo(() => {
    if (quizStage !== 'summary') return [];
    const missedSetSession = new Set(sessionMissedCards.map((c) => c.uid));
    const byCh: Record<
      string,
      { chapterId: string; label: string; title: string; correct: number; total: number }
    > = {};

    for (const q of questions) {
      if (!byCh[q.card.chapterId]) {
        byCh[q.card.chapterId] = {
          chapterId: q.card.chapterId,
          label: q.card.chapterLabel,
          title: q.card.chapterTitle,
          correct: 0,
          total: 0,
        };
      }
      byCh[q.card.chapterId].total++;
      if (!missedSetSession.has(q.card.uid)) {
        byCh[q.card.chapterId].correct++;
      }
    }

    return Object.values(byCh);
  }, [quizStage, questions, sessionMissedCards]);

  return {
    mode,
    setMode: (next: SpiralMode) => {
      setMode(next);
      setQuizStage('setup');
      setSelectedOptionKey(null);
    },
    warmupLength,
    setWarmupLength,
    gateLength,
    setGateLength,
    warmupScope,
    setWarmupScope,
    gateEnforcementMode,
    toggleGateEnforcementMode,
    targetChapterId,
    setTargetChapterId: (chId: string) => {
      setTargetChapterId(chId);
      setQuizStage('setup');
      setSelectedOptionKey(null);
    },
    gateEligibleUnits,
    selectedTargetUnit,
    gatePriorDecks,
    gateUnpassedPriorUnits,
    getUnitUnlockReadiness,
    currentTargetGateRecord,
    completedDecks,
    warmupActiveDecks,
    priorityCounts,
    warmupStats,
    isWarmupDoneToday,
    chapterGates,
    cumulativeGates,
    quizStage,
    isDrillRetry,
    questions,
    currentIndex,
    currentQuestion: questions[currentIndex] || null,
    score,
    streak,
    selectedOptionKey,
    sessionMissedCards,
    clearedBlindSpotCount,
    chapterBreakdown,
    passThresholdPct: PASS_THRESHOLD_PCT,
    isCardMastered,
    isCardExtraReview,
    startSpiralQuiz,
    retrySessionMissed,
    selectOption,
    advanceQuestion,
    resetToSetup,
    toggleCurrentCardMastered,
    toggleCurrentCardExtraReview,
  };
}
