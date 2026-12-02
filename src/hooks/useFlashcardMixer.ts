'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ChapterFlashcardDeck,
  UnifiedFlashcardItem,
} from '@/lib/study-vault/flashcard-decks';

/**
 * Multi-Chapter Flashcard Mixer state & localStorage sync hook.
 * Follows Rule of Ptah (Part VI) by keeping all filtering, shuffling, and storage logic separate from UI (.tsx).
 */
export type MixerStatusFilter =
  | 'all'
  | 'needs_work'
  | 'extra_review'
  | 'unmastered'
  | 'mastered';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function useFlashcardMixer(decks: ChapterFlashcardDeck[]) {
  const allChapterIds = useMemo(() => decks.map((d) => d.chapterId), [decks]);

  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>(allChapterIds);
  const [statusFilter, setStatusFilter] = useState<MixerStatusFilter>('all');
  const [systemFilter, setSystemFilter] = useState<string>('All');
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  const [masteryByChapter, setMasteryByChapter] = useState<Record<string, string[]>>({});
  const [reviewByChapter, setReviewByChapter] = useState<Record<string, string[]>>({});

  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const loadAllChapterFlags = useCallback(() => {
    const nextMastery: Record<string, string[]> = {};
    const nextReview: Record<string, string[]> = {};

    for (const chId of allChapterIds) {
      try {
        const mRaw = window.localStorage.getItem(`nsca_${chId}_vocab_mastery_v1`);
        if (mRaw) {
          const parsed = JSON.parse(mRaw) as unknown;
          if (Array.isArray(parsed)) {
            nextMastery[chId] = parsed.filter((v): v is string => typeof v === 'string');
          }
        }
      } catch {
        // Ignore malformed storage
      }

      try {
        const rRaw = window.localStorage.getItem(`nsca_${chId}_vocab_review_v1`);
        if (rRaw) {
          const parsed = JSON.parse(rRaw) as unknown;
          if (Array.isArray(parsed)) {
            nextReview[chId] = parsed.filter((v): v is string => typeof v === 'string');
          }
        }
      } catch {
        // Ignore malformed storage
      }
    }

    setMasteryByChapter(nextMastery);
    setReviewByChapter(nextReview);
  }, [allChapterIds]);

  useEffect(() => {
    loadAllChapterFlags();
    window.addEventListener('storage', loadAllChapterFlags);
    window.addEventListener('focus', loadAllChapterFlags);
    return () => {
      window.removeEventListener('storage', loadAllChapterFlags);
      window.removeEventListener('focus', loadAllChapterFlags);
    };
  }, [loadAllChapterFlags]);

  const isCardMastered = useCallback(
    (card: UnifiedFlashcardItem) => {
      return (masteryByChapter[card.chapterId] ?? []).includes(card.id);
    },
    [masteryByChapter]
  );

  const isCardExtraReview = useCallback(
    (card: UnifiedFlashcardItem) => {
      return (reviewByChapter[card.chapterId] ?? []).includes(card.id);
    },
    [reviewByChapter]
  );

  const allCards = useMemo(() => decks.flatMap((d) => d.cards), [decks]);

  const chapterSelectedCards = useMemo(() => {
    const activeSet = new Set(selectedChapterIds);
    return allCards.filter((card) => activeSet.has(card.chapterId));
  }, [allCards, selectedChapterIds]);

  const availableSystems = useMemo(() => {
    const set = new Set<string>();
    for (const card of chapterSelectedCards) {
      set.add(card.system);
    }
    return Array.from(set);
  }, [chapterSelectedCards]);

  useEffect(() => {
    if (systemFilter !== 'All' && !availableSystems.includes(systemFilter)) {
      setSystemFilter('All');
    }
  }, [availableSystems, systemFilter]);

  const counts = useMemo(() => {
    let mastered = 0;
    let extraReview = 0;
    let unmastered = 0;
    let needsWork = 0;

    for (const card of chapterSelectedCards) {
      const m = isCardMastered(card);
      const r = isCardExtraReview(card);
      if (m) mastered++;
      else unmastered++;
      if (r) extraReview++;
      if (!m || r) needsWork++;
    }

    return {
      total: chapterSelectedCards.length,
      mastered,
      extraReview,
      unmastered,
      needsWork,
    };
  }, [chapterSelectedCards, isCardExtraReview, isCardMastered]);

  const filteredCards = useMemo(() => {
    const base = chapterSelectedCards.filter((card) => {
      const sysMatch = systemFilter === 'All' || card.system === systemFilter;
      if (!sysMatch) return false;

      const m = isCardMastered(card);
      const r = isCardExtraReview(card);

      if (statusFilter === 'mastered') return m;
      if (statusFilter === 'extra_review') return r;
      if (statusFilter === 'unmastered') return !m;
      if (statusFilter === 'needs_work') return !m || r;
      return true;
    });

    if (shuffledOrder) {
      const orderMap = new Map(shuffledOrder.map((uid, idx) => [uid, idx]));
      return [...base].sort(
        (a, b) => (orderMap.get(a.uid) ?? 999999) - (orderMap.get(b.uid) ?? 999999)
      );
    }

    if (statusFilter === 'needs_work') {
      return [...base].sort((a, b) => {
        const aRev = isCardExtraReview(a) ? 0 : 1;
        const bRev = isCardExtraReview(b) ? 0 : 1;
        return aRev - bRev;
      });
    }

    return base;
  }, [chapterSelectedCards, isCardExtraReview, isCardMastered, shuffledOrder, statusFilter, systemFilter]);

  const safeIndex =
    filteredCards.length === 0 ? 0 : Math.min(cardIndex, filteredCards.length - 1);
  const currentCard = filteredCards[safeIndex] ?? null;

  const toggleChapter = useCallback(
    (chapterId: string) => {
      setSelectedChapterIds((prev) => {
        if (prev.includes(chapterId)) {
          if (prev.length === 1) return prev; // Keep at least 1 chapter active
          return prev.filter((id) => id !== chapterId);
        }
        return [...prev, chapterId];
      });
      setCardIndex(0);
      setIsFlipped(false);
    },
    []
  );

  const selectOnlyChapter = useCallback((chapterId: string) => {
    setSelectedChapterIds([chapterId]);
    setCardIndex(0);
    setIsFlipped(false);
  }, []);

  const selectAllChapters = useCallback(() => {
    setSelectedChapterIds(allChapterIds);
    setCardIndex(0);
    setIsFlipped(false);
  }, [allChapterIds]);

  const updateStatusFilter = useCallback((next: MixerStatusFilter) => {
    setStatusFilter(next);
    setCardIndex(0);
    setIsFlipped(false);
  }, []);

  const updateSystemFilter = useCallback((next: string) => {
    setSystemFilter(next);
    setCardIndex(0);
    setIsFlipped(false);
  }, []);

  const shuffleDeck = useCallback(() => {
    const shuffledUids = shuffleArray(chapterSelectedCards.map((c) => c.uid));
    setShuffledOrder(shuffledUids);
    setCardIndex(0);
    setIsFlipped(false);
  }, [chapterSelectedCards]);

  const resetOrder = useCallback(() => {
    setShuffledOrder(null);
    setCardIndex(0);
    setIsFlipped(false);
  }, []);

  const flipCard = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const nextCard = useCallback(() => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % filteredCards.length);
  }, [filteredCards.length]);

  const prevCard = useCallback(() => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  }, [filteredCards.length]);

  const toggleCurrentExtraReview = useCallback(() => {
    if (!currentCard) return;
    const chId = currentCard.chapterId;
    const itemId = currentCard.id;

    const currentRev = reviewByChapter[chId] ?? [];
    const willBeReview = !currentRev.includes(itemId);
    const nextRev = willBeReview
      ? [...currentRev, itemId]
      : currentRev.filter((id) => id !== itemId);

    setReviewByChapter((prev) => ({ ...prev, [chId]: nextRev }));
    try {
      window.localStorage.setItem(`nsca_${chId}_vocab_review_v1`, JSON.stringify(nextRev));
    } catch {}

    if (willBeReview) {
      const currentMast = masteryByChapter[chId] ?? [];
      if (currentMast.includes(itemId)) {
        const nextMast = currentMast.filter((id) => id !== itemId);
        setMasteryByChapter((prev) => ({ ...prev, [chId]: nextMast }));
        try {
          window.localStorage.setItem(`nsca_${chId}_vocab_mastery_v1`, JSON.stringify(nextMast));
        } catch {}
      }
    }
  }, [currentCard, masteryByChapter, reviewByChapter]);

  const toggleCurrentMastered = useCallback(() => {
    if (!currentCard) return;
    const chId = currentCard.chapterId;
    const itemId = currentCard.id;

    const currentMast = masteryByChapter[chId] ?? [];
    const willBeMastered = !currentMast.includes(itemId);
    const nextMast = willBeMastered
      ? [...currentMast, itemId]
      : currentMast.filter((id) => id !== itemId);

    setMasteryByChapter((prev) => ({ ...prev, [chId]: nextMast }));
    try {
      window.localStorage.setItem(`nsca_${chId}_vocab_mastery_v1`, JSON.stringify(nextMast));
    } catch {}

    if (willBeMastered) {
      const currentRev = reviewByChapter[chId] ?? [];
      if (currentRev.includes(itemId)) {
        const nextRev = currentRev.filter((id) => id !== itemId);
        setReviewByChapter((prev) => ({ ...prev, [chId]: nextRev }));
        try {
          window.localStorage.setItem(`nsca_${chId}_vocab_review_v1`, JSON.stringify(nextRev));
        } catch {}
      }
    }
  }, [currentCard, masteryByChapter, reviewByChapter]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        flipCard();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        nextCard();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        prevCard();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        toggleCurrentExtraReview();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleCurrentMastered();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipCard, nextCard, prevCard, toggleCurrentExtraReview, toggleCurrentMastered]);

  return {
    selectedChapterIds,
    isAllChaptersSelected: selectedChapterIds.length === allChapterIds.length,
    toggleChapter,
    selectOnlyChapter,
    selectAllChapters,
    statusFilter,
    updateStatusFilter,
    systemFilter,
    updateSystemFilter,
    availableSystems,
    counts,
    filteredCards,
    safeIndex,
    currentCard,
    isFlipped,
    isShuffled: shuffledOrder !== null,
    shuffleDeck,
    resetOrder,
    flipCard,
    nextCard,
    prevCard,
    isCardMastered,
    isCardExtraReview,
    toggleCurrentExtraReview,
    toggleCurrentMastered,
  };
}
