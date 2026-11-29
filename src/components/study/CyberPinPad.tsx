'use client';

import React from 'react';
import { Delete, ShieldCheck, Lock, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PinGateStatus } from '@/hooks/useCyberPinGate';

interface CyberPinPadProps {
  pinLength: number;
  digits: string;
  status: PinGateStatus;
  statusMessage: string;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onEnterVault?: () => void;
}

const KEYPAD_NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function CyberPinPad({
  pinLength,
  digits,
  status,
  statusMessage,
  onDigit,
  onBackspace,
  onClear,
  onSubmit,
  onEnterVault,
}: CyberPinPadProps) {
  const slots = Array.from({ length: pinLength }, (_, idx) => digits[idx] ?? '');
  const isBusy = status === 'verifying';

  return (
    <div className="font-mono select-none space-y-5">
      {/* Status Banner */}
      <div className="flex items-center justify-between border border-[#00ffff]/25 bg-black/70 px-3 py-2 text-[11px] tracking-widest uppercase">
        <span
          className={cn(
            'flex items-center gap-2',
            status === 'error' && 'text-[#ff3333]',
            status === 'unlocked' && 'text-[#33ff33]',
            (status === 'idle' || status === 'verifying') && 'text-[#00ffff]'
          )}
        >
          {status === 'unlocked' ? (
            <ShieldCheck className="h-3.5 w-3.5 text-[#33ff33]" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
          {statusMessage}
        </span>
        <span className="text-[#ffaa00]/80">KA-OS</span>
      </div>

      {status === 'unlocked' && onEnterVault ? (
        <div className="py-4 text-center space-y-4">
          <p className="text-xs text-white/75 tracking-wider">
            AUTHENTICATION SEAL VERIFIED. RESTRICTED STUDY SCROLLS READY.
          </p>
          <button
            type="button"
            onClick={onEnterVault}
            className="cyber-keypad-btn cyber-keypad-btn-enter w-full py-3.5 px-4 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 rounded-sm"
          >
            ENTER PER-ANKH STUDY VAULT
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          {/* Masked Cipher Slots */}
          <div
            className={cn(
              'flex items-center justify-center gap-3 py-2',
              status === 'error' && 'cyber-pin-shake'
            )}
          >
            {slots.map((char, idx) => {
              const isFilled = char.length > 0;
              return (
                <div
                  key={idx}
                  className={cn(
                    'cyber-pin-slot h-14 w-12 sm:h-16 sm:w-14 rounded-sm flex items-center justify-center text-2xl font-bold',
                    isFilled && status !== 'error' && 'cyber-pin-slot-filled',
                    status === 'error' && 'cyber-pin-slot-error'
                  )}
                  aria-hidden="true"
                >
                  {isFilled ? '◈' : <span className="text-[#00ffff]/25 text-sm">•</span>}
                </div>
              );
            })}
          </div>

          {/* Tactile Matrix Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {KEYPAD_NUMBERS.map((num) => (
              <button
                key={num}
                type="button"
                disabled={isBusy}
                onClick={() => onDigit(num)}
                className="cyber-keypad-btn h-12 sm:h-14 rounded-sm text-lg font-bold tracking-wider"
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              disabled={isBusy}
              onClick={onClear}
              className="cyber-keypad-btn h-12 sm:h-14 rounded-sm text-xs font-bold tracking-widest text-[#ffaa00] border-[#ffaa00]/30"
            >
              CLR
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => onDigit('0')}
              className="cyber-keypad-btn h-12 sm:h-14 rounded-sm text-lg font-bold tracking-wider"
            >
              0
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={digits.length === pinLength ? onSubmit : onBackspace}
              aria-label={digits.length === pinLength ? 'Submit PIN' : 'Backspace'}
              className={cn(
                'cyber-keypad-btn h-12 sm:h-14 rounded-sm text-xs font-bold tracking-widest flex items-center justify-center',
                digits.length === pinLength && 'cyber-keypad-btn-enter'
              )}
            >
              {digits.length === pinLength ? 'ENT' : <Delete className="h-4 w-4" />}
            </button>
          </div>

          <p className="text-[10px] text-center text-muted-foreground tracking-widest uppercase">
            KEYBOARD INPUT ENABLED // {pinLength}-DIGIT CIPHER REQUIRED
          </p>
        </>
      )}
    </div>
  );
}
