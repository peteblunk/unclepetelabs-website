'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Hook reading chapter quiz 85% gate progress from same-origin localStorage.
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

export function useStudyQuizGates() {
  const [gates, setGates] = useState<Record<string, ChapterQuizGateRecord>>({});

  const refreshGates = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(QUIZ_GATES_STORAGE_KEY);
      if (!raw) {
        setGates({});
        return;
      }
      const parsed = JSON.parse(raw) as Record<string, ChapterQuizGateRecord>;
      if (parsed && typeof parsed === 'object') {
        setGates(parsed);
      }
    } catch {
      setGates({});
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

  return { gates };
}
