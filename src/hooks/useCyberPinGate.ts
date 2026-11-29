'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Hook managing the 3-knock Easter Egg trigger and Cyber PIN terminal logic.
 * Follows the Rule of Ptah (Part VI) by keeping state & network logic separate from UI (.tsx).
 */
interface UseCyberPinGateOptions {
  active?: boolean;
  initialPinLength?: number;
  onUnlocked?: () => void;
}

export type PinGateStatus = 'idle' | 'verifying' | 'unlocked' | 'error';

const TRIPLE_CLICK_WINDOW_MS = 1600;

export function useCyberPinGate(options: UseCyberPinGateOptions = {}) {
  const { active = false, initialPinLength = 4, onUnlocked } = options;
  const router = useRouter();

  const [modalOpen, setModalOpen] = useState(false);
  const [knockCount, setKnockCount] = useState(0);
  const [pinLength, setPinLength] = useState(initialPinLength);
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState<PinGateStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('AWAITING_CIPHER_SEQUENCE');

  const knockTimestampsRef = useRef<number[]>([]);
  const knockResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submittingRef = useRef(false);

  const isListening = active || modalOpen;

  const syncGateMetadata = useCallback(async () => {
    try {
      const res = await fetch('/api/study/auth', { method: 'GET', cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { authenticated?: boolean; pinLength?: number };
      if (typeof data.pinLength === 'number' && data.pinLength > 0) {
        setPinLength(data.pinLength);
      }
      if (data.authenticated) {
        setStatus('unlocked');
        setStatusMessage('SESSION_ACTIVE // PER_ANKH_UNLOCKED');
      }
    } catch {
      // Keep fallback pinLength on transient network failure
    }
  }, []);

  useEffect(() => {
    if (isListening) {
      syncGateMetadata();
    }
  }, [isListening, syncGateMetadata]);

  const submitPin = useCallback(
    async (candidateOverride?: string) => {
      const candidate = (candidateOverride ?? digits).trim();
      if (!candidate || submittingRef.current) return;

      submittingRef.current = true;
      setStatus('verifying');
      setStatusMessage('VERIFYING_CIPHER_HASH...');

      try {
        const res = await fetch('/api/study/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: candidate }),
        });

        if (res.ok) {
          setStatus('unlocked');
          setStatusMessage('ACCESS_GRANTED // OPENING_STUDY_VAULT');
          setTimeout(() => {
            if (onUnlocked) {
              onUnlocked();
            } else {
              setModalOpen(false);
              router.push('/study');
              router.refresh();
            }
          }, 420);
        } else {
          setStatus('error');
          setStatusMessage('ACCESS_DENIED // INVALID_CIPHER');
          setTimeout(() => {
            setDigits('');
            setStatus('idle');
            setStatusMessage('AWAITING_CIPHER_SEQUENCE');
          }, 650);
        }
      } catch {
        setStatus('error');
        setStatusMessage('COMM_FAULT // RETRY_TRANSMISSION');
        setTimeout(() => {
          setStatus('idle');
        }, 800);
      } finally {
        submittingRef.current = false;
      }
    },
    [digits, onUnlocked, router]
  );

  const appendDigit = useCallback(
    (digit: string) => {
      if (status === 'verifying' || status === 'unlocked') return;
      if (!/^\d$/.test(digit)) return;

      setDigits((prev) => {
        if (prev.length >= pinLength) return prev;
        const next = prev + digit;
        if (next.length === pinLength) {
          setTimeout(() => {
            submitPin(next);
          }, 80);
        }
        return next;
      });
    },
    [pinLength, status, submitPin]
  );

  const backspace = useCallback(() => {
    if (status === 'verifying' || status === 'unlocked') return;
    setDigits((prev) => prev.slice(0, -1));
  }, [status]);

  const clearDigits = useCallback(() => {
    if (status === 'verifying' || status === 'unlocked') return;
    setDigits('');
    setStatus('idle');
    setStatusMessage('AWAITING_CIPHER_SEQUENCE');
  }, [status]);

  useEffect(() => {
    if (!isListening) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        appendDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        backspace();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (status === 'unlocked') {
          if (onUnlocked) {
            onUnlocked();
          } else {
            setModalOpen(false);
            router.push('/study');
          }
        } else if (digits.length > 0) {
          submitPin(digits);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appendDigit, backspace, digits, isListening, onUnlocked, router, status, submitPin]);

  const registerSecretKnock = useCallback(() => {
    const now = Date.now();
    const recentKnocks = knockTimestampsRef.current.filter(
      (timestamp) => now - timestamp < TRIPLE_CLICK_WINDOW_MS
    );
    recentKnocks.push(now);
    knockTimestampsRef.current = recentKnocks;

    if (knockResetTimerRef.current) {
      clearTimeout(knockResetTimerRef.current);
    }

    if (recentKnocks.length >= 3) {
      knockTimestampsRef.current = [];
      setKnockCount(0);
      setDigits('');
      setStatus('idle');
      setStatusMessage('AWAITING_CIPHER_SEQUENCE');
      setModalOpen(true);
      return;
    }

    setKnockCount(recentKnocks.length);
    knockResetTimerRef.current = setTimeout(() => {
      knockTimestampsRef.current = [];
      setKnockCount(0);
    }, TRIPLE_CLICK_WINDOW_MS);
  }, []);

  const enterUnlockedVault = useCallback(() => {
    if (onUnlocked) {
      onUnlocked();
    } else {
      setModalOpen(false);
      router.push('/study');
    }
  }, [onUnlocked, router]);

  return {
    modalOpen,
    setModalOpen,
    knockCount,
    pinLength,
    digits,
    status,
    statusMessage,
    appendDigit,
    backspace,
    clearDigits,
    submitPin,
    registerSecretKnock,
    enterUnlockedVault,
  };
}
