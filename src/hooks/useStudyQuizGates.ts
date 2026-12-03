'use client';

import { useCallback, useEffect, useState } from 'react';
import type {
  CumulativeGateRecord,
  DailyWarmupStats,
  GateEnforcementMode,
} from './useSpiralReviewLab';

/**
 * Hook reading chapter quiz 85% gate progress, cumulative pre-chapter unlock gates,
 * and Daily Spiral Warm-Up telemetry from same-origin localStorage.
 * Follows Rule of Ptah (Part VI) by keeping persistence logic separate from UI (.tsx).
 */
export interface ChapterQuizGateRecord {
  passed: boolean;
  bestScorePct: number;
  lastScorePct: number | null;
  attempts: number;
  passedAt?: string;
}

const QUIZ_GATES_STORAGE_KEY = 'nsca_cpt_quiz_gates_v1';
const CUMULATIVE_GATES_STORAGE_KEY = 'nsca_cpt_cumulative_gates_v1';
const CUMULATIVE_MODE_STORAGE_KEY = 'nsca_cpt_cumulative_gate_mode_v1';
const SPIRAL_WARMUP_STORAGE_KEY = 'nsca_spiral_warmup_v1';

function getTodayLocalIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function useStudyQuizGates() {
  const [gates, setGates] = useState<Record<string, ChapterQuizGateRecord>>({});
  const [cumulativeGates, setCumulativeGates] = useState<Record<string, CumulativeGateRecord>>({});
  const [gateEnforcementMode, setGateEnforcementMode] = useState<GateEnforcementMode>('strict');
  const [warmupStats, setWarmupStats] = useState<DailyWarmupStats>({
    lastCompletedDate: '',
    streakDays: 0,
    totalSessions: 0,
    lastScorePct: null,
  });

  const refreshGates = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(QUIZ_GATES_STORAGE_KEY);
      setGates(raw ? (JSON.parse(raw) as Record<string, ChapterQuizGateRecord>) : {});
    } catch {
      setGates({});
    }

    try {
      const rawCum = window.localStorage.getItem(CUMULATIVE_GATES_STORAGE_KEY);
      setCumulativeGates(
        rawCum ? (JSON.parse(rawCum) as Record<string, CumulativeGateRecord>) : {}
      );
    } catch {
      setCumulativeGates({});
    }

    try {
      const rawMode = window.localStorage.getItem(CUMULATIVE_MODE_STORAGE_KEY);
      if (rawMode === 'strict' || rawMode === 'advisory') {
        setGateEnforcementMode(rawMode);
      } else {
        setGateEnforcementMode('strict');
      }
    } catch {
      setGateEnforcementMode('strict');
    }

    try {
      const rawWarmup = window.localStorage.getItem(SPIRAL_WARMUP_STORAGE_KEY);
      if (rawWarmup) {
        const parsed = JSON.parse(rawWarmup) as Partial<DailyWarmupStats>;
        setWarmupStats({
          lastCompletedDate: parsed.lastCompletedDate ?? '',
          streakDays: parsed.streakDays ?? 0,
          totalSessions: parsed.totalSessions ?? 0,
          lastScorePct: parsed.lastScorePct ?? null,
        });
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    refreshGates();
    window.addEventListener('storage', refreshGates);
    window.addEventListener('focus', refreshGates);
    return () => {
      window.removeEventListener('storage', refreshGates);
      window.removeEventListener('focus', refreshGates);
    };
  }, [refreshGates]);

  const isWarmupDoneToday = warmupStats.lastCompletedDate === getTodayLocalIso();

  const getChapterAccessState = useCallback(
    (
      chapterId: string,
      orderedUnits: Array<{ chapterId: string; numberLabel: string }>
    ):
      | { state: 'completed' }
      | { state: 'unlocked' }
      | { state: 'needs_cumulative_gate'; priorRangeLabel: string }
      | { state: 'sealed_future'; blockingLabel: string } => {
      if (gates[chapterId]?.passed) {
        return { state: 'completed' };
      }
      if (gateEnforcementMode !== 'strict') {
        return { state: 'unlocked' };
      }
      const idx = orderedUnits.findIndex((u) => u.chapterId === chapterId);
      if (idx <= 0) {
        return { state: 'unlocked' };
      }

      for (let i = 0; i < idx; i++) {
        const prior = orderedUnits[i];
        if (!gates[prior.chapterId]?.passed) {
          return { state: 'sealed_future', blockingLabel: prior.numberLabel };
        }
      }

      if (!cumulativeGates[chapterId]?.passed) {
        const priorRangeLabel =
          idx === 1
            ? orderedUnits[0].numberLabel
            : `${orderedUnits[0].numberLabel}–${orderedUnits[idx - 1].numberLabel}`;
        return { state: 'needs_cumulative_gate', priorRangeLabel };
      }

      return { state: 'unlocked' };
    },
    [gates, cumulativeGates, gateEnforcementMode]
  );

  return {
    gates,
    cumulativeGates,
    gateEnforcementMode,
    warmupStats,
    isWarmupDoneToday,
    getChapterAccessState,
  };
}
