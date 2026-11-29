'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useCyberPinGate } from '@/hooks/useCyberPinGate';
import CyberPinPad from './CyberPinPad';

export default function ContactLabEasterEgg() {
  const {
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
  } = useCyberPinGate();

  return (
    <>
      <div
        onClick={registerSecretKnock}
        className={cn(
          'cyber-easter-egg-frame rounded-lg overflow-hidden shadow-lg h-full border border-primary/20 select-none',
          knockCount === 1 && 'cyber-easter-egg-knock-1',
          knockCount === 2 && 'cyber-easter-egg-knock-2'
        )}
      >
        <img
          src="/images/thoth-drawing-scarab-circuit.png"
          alt="A high-tech lab with glowing data screens and metallic surfaces"
          width={600}
          height={700}
          draggable={false}
          className="w-full h-full object-cover"
          data-ai-hint="futuristic laboratory"
        />
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="cyber-terminal-modal max-w-md text-white p-6 sm:rounded-md overflow-hidden">
          <div className="cyber-scanlines pointer-events-none absolute inset-0" />
          <div className="relative z-10 space-y-5">
            <DialogHeader className="space-y-1.5 border-b border-[#00ffff]/25 pb-3 text-left">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#33ff33]">
                  PER-ANKH // RESTRICTED NODE
                </span>
                <span className="font-mono text-[10px] tracking-widest text-[#ffaa00]">
                  SEAL_03
                </span>
              </div>
              <DialogTitle className="font-headline text-xl sm:text-2xl font-bold tracking-wider text-[#00ffff]">
                CYBER CIPHER GATE
              </DialogTitle>
              <DialogDescription className="font-mono text-xs text-slate-400">
                Thoth Scarab circuit resonance detected. Enter authorization PIN to unseal the Study Archive.
              </DialogDescription>
            </DialogHeader>

            <CyberPinPad
              pinLength={pinLength}
              digits={digits}
              status={status}
              statusMessage={statusMessage}
              onDigit={appendDigit}
              onBackspace={backspace}
              onClear={clearDigits}
              onSubmit={() => submitPin()}
              onEnterVault={enterUnlockedVault}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
