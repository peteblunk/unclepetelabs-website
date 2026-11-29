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
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useCyberPinGate } from '@/hooks/useCyberPinGate';
import { useStudyQuizGates } from '@/hooks/useStudyQuizGates';
import CyberPinPad from './CyberPinPad';
import type { StudyDocumentMeta } from '@/lib/study-vault/study-catalog';

interface StudyVaultClientProps {
  authenticated: boolean;
  initialPinLength: number;
  documents: StudyDocumentMeta[];
}

export default function StudyVaultClient({
  authenticated,
  initialPinLength,
  documents,
}: StudyVaultClientProps) {
  const router = useRouter();
  const [locking, setLocking] = useState(false);
  const { gates } = useStudyQuizGates();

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

  return (
    <div className="space-y-8">
      {/* Vault Header Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#00ffff]/30 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#33ff33] uppercase tracking-[0.2em] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>RESTRICTED SCRIBE ARCHIVE // SESSION UNSEALED</span>
          </div>
          <h1 className="font-headline text-3xl sm:text-4xl font-bold tracking-wider text-[#00ffff]">
            PER-ANKH STUDY VAULT
          </h1>
          <p className="font-mono text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl">
            Master Study Schedule &amp; Chapter Mastery Labs. Quizzes allow{' '}
            <span className="text-[#33ff33]">unlimited attempts</span> and require{' '}
            <span className="text-[#ffaa00]">85%+</span> to pass and unlock the next chapter.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono">
          <Link
            href="/"
            className="cyber-keypad-btn px-3.5 py-2 rounded-sm text-xs uppercase tracking-widest flex items-center gap-1.5"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            MAIN SITE
          </Link>
          <button
            type="button"
            disabled={locking}
            onClick={handleLockVault}
            className="cyber-keypad-btn px-3.5 py-2 rounded-sm text-xs uppercase tracking-widest text-[#ffaa00] border-[#ffaa00]/40 flex items-center gap-1.5"
          >
            <Lock className="h-3.5 w-3.5" />
            {locking ? 'SEALING...' : 'LOCK VAULT'}
          </button>
        </div>
      </div>

      {/* Study Scrolls Grid */}
      {documents.length === 0 ? (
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
          {documents.map((doc) => {
            const quizGate = doc.chapterId ? gates[doc.chapterId] : undefined;
            const isSchedule = doc.category === 'schedule';
            const isQuiz = doc.category === 'quiz';

            return (
              <Card
                key={doc.slug}
                className={cn(
                  'bg-black/80 transition-colors flex flex-col justify-between overflow-hidden',
                  isSchedule
                    ? 'border-[#33ff33]/45 hover:border-[#33ff33] md:col-span-2'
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
                            : 'border-[#00ffff]/50 text-[#00ffff] bg-[#00ffff]/10'
                        )}
                      >
                        {isSchedule ? (
                          <CalendarRange className="h-3 w-3 mr-1" />
                        ) : (
                          <FileCode2 className="h-3 w-3 mr-1" />
                        )}
                        {doc.shortLabel}
                      </Badge>

                      {isQuiz && (
                        quizGate?.passed ? (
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
                              ? `BEST ${quizGate.bestScorePct}% • NEED 85%+ (${quizGate.attempts} ${
                                  quizGate.attempts === 1 ? 'TRY' : 'TRIES'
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
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
