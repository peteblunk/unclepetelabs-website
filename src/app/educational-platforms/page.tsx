import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import {
  BookOpen,
  Flame,
  Shuffle,
  ShieldCheck,
  CalendarCheck2,
  ArrowRight,
  Sparkles,
  Landmark,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { listAllChapterLabEntries } from '@/lib/study-vault/study-catalog';
import { loadAllChapterFlashcardDecks } from '@/lib/study-vault/flashcard-decks';

export const metadata: Metadata = {
  title: 'Educational Platforms Portfolio | Uncle Pete Labs',
  description:
    'Interactive learning engines, gated mastery systems, cumulative spiral retention, and active-recall platforms forged at Uncle Pete Labs.',
};

export default async function EducationalPlatformsPage() {
  const [chapterLabs, decks] = await Promise.all([
    listAllChapterLabEntries(),
    loadAllChapterFlashcardDecks(),
  ]);

  const totalUnits = chapterLabs.length;
  const totalQuestions = decks.reduce((sum, d) => sum + d.cards.length, 0);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="container mx-auto px-4 pt-28 pb-20 flex-1 space-y-16">
        {/* Portfolio Hero */}
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#33ff33]/40 bg-black/60 font-mono text-xs uppercase tracking-widest text-[#33ff33]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Uncle Pete Labs // Educational Platforms</span>
          </div>
          <h1 className="font-headline text-4xl sm:text-5xl font-bold text-primary">
            Interactive Mastery &amp; Knowledge Systems
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground font-body leading-relaxed">
            Passive reading fades fast. We engineer active-recall learning systems powered by
            mastery gates, anti-forgetting-curve spiral quizzes, 3D flashcard mixers, and real-time
            pacing telemetry.
          </p>
        </section>

        {/* Featured Portfolio Case Study: Per-medjat Custom Study Guides */}
        <section className="rounded-xl border border-[#00ffff]/35 bg-[#050a14]/90 shadow-[0_0_40px_rgba(0,255,255,0.08)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
            {/* Left Column: Portfolio Narrative & CTA */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2 font-mono">
                <Badge
                  variant="outline"
                  className="border-[#33ff33]/70 bg-[#33ff33]/15 text-[#33ff33] text-[10px] tracking-widest"
                >
                  PROJECT AKH // PER-MEDJAT
                </Badge>
                <Badge
                  variant="outline"
                  className="border-[#ffaa00]/60 bg-[#ffaa00]/10 text-[#ffaa00] text-[10px] tracking-widest"
                >
                  FEATURED LIVE PLATFORM
                </Badge>
              </div>

              <div className="space-y-3">
                <h2 className="font-headline text-2xl sm:text-3xl font-bold text-white leading-tight">
                  Per-medjat: Custom Study Guides &amp; NSCA-CPT Mastery Vault
                </h2>
                <p className="text-sm sm:text-base text-slate-300 font-body leading-relaxed">
                  Built inside <strong>Project Akh</strong> as the digital <em>House of Scrolls</em>
                  , <strong>Per-medjat</strong> transforms dense certification textbooks into a
                  gamified, mastery-gated progression loop. Our flagship live deployment covers all{' '}
                  <strong>{totalUnits} curriculum units</strong> of the NSCA-CPT 3rd Edition.
                </p>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200 font-mono">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#33ff33] shrink-0 mt-0.5" />
                  <span>
                    <strong>85%+ Chapter &amp; Cumulative Gates:</strong> Future chapters stay
                    sealed until learners prove 85%+ mastery on both the current chapter and a
                    stratified cumulative spiral exam.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Flame className="h-4 w-4 text-[#ffaa00] shrink-0 mt-0.5" />
                  <span>
                    <strong>Anti-Forgetting-Curve Spiral Engine:</strong> Daily warm-ups
                    automatically boost previously missed blind spots (3.6×) and ★ Extra Review
                    cards (2.9×).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Shuffle className="h-4 w-4 text-[#00ffff] shrink-0 mt-0.5" />
                  <span>
                    <strong>3D Multi-Chapter Flashcard Mixer:</strong> Study single chapters or mix
                    custom decks across {totalQuestions}+ spoiler-free exam items.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CalendarCheck2 className="h-4 w-4 text-[#d600ff] shrink-0 mt-0.5" />
                  <span>
                    <strong>18-Week Schedule &amp; Subchapter Timestamps:</strong> Live variance
                    tracking, timestamped TOC reading checkoffs, and Markdown/JSON export.
                  </span>
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-2 font-mono">
                <Link
                  href="/akh/study-guides"
                  className="cyber-keypad-btn cyber-keypad-btn-enter py-3 px-5 rounded-sm text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2"
                >
                  <BookOpen className="h-4 w-4" />
                  EXPLORE PER-MEDJAT MENU &rarr;
                </Link>
                <Link
                  href="/study"
                  className="cyber-keypad-btn py-3 px-5 rounded-sm text-xs font-bold uppercase tracking-widest text-[#00ffff] border-[#00ffff]/50 inline-flex items-center gap-2"
                >
                  TRY NSCA-CPT VAULT LIVE
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Column: Interactive Visual Preview Card */}
            <div className="lg:col-span-6">
              <Link
                href="/study"
                className="group block rounded-xl border border-[#33ff33]/40 bg-black/90 p-5 sm:p-6 font-mono space-y-4 shadow-[0_0_30px_rgba(51,255,51,0.12)] hover:border-[#33ff33] transition-all"
              >
                {/* Mock Terminal Top Bar */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3 text-[11px]">
                  <span className="text-[#33ff33] font-bold tracking-widest">
                    LIVE PREVIEW // PER-MEDJAT ENGINE
                  </span>
                  <span className="text-[#ffaa00]">85% MASTERY GATE: ON</span>
                </div>

                {/* Mini Chapter Progression Preview */}
                <div className="space-y-2.5">
                  <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/25 p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <div className="truncate">
                        <div className="text-xs font-bold text-white truncate">
                          Ch. 1–2: Neuromuscular &amp; Cardiorespiratory
                        </div>
                        <div className="text-[10px] text-emerald-300">
                          ✓ 85%+ Quizzes Passed • Completed Dates Stamped
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
                      PASSED
                    </span>
                  </div>

                  <div className="rounded-lg border border-[#00ffff]/50 bg-[#051824] p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#00ffff] truncate">
                        🔓 Ch. 3: Bioenergetics (Unlocked via Ch. 1–2 Spiral)
                      </div>
                      <div className="text-[10px] text-slate-300">
                        Subchapter TOC reading stamped • Active study unit
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00ffff]/20 text-[#00ffff] shrink-0">
                      ACTIVE
                    </span>
                  </div>

                  {/* Mini 3D Flashcard + Spiral Preview */}
                  <div className="rounded-lg border border-[#ffaa00]/40 bg-slate-950 p-4 space-y-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-[#ffaa00] font-bold inline-flex items-center gap-1">
                        <Star className="h-3 w-3" /> ★ EXTRA REVIEW &amp; SPIRAL DRILL
                      </span>
                      <span className="text-slate-400">CH 2 • CARDIOVASCULAR</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      Fick Equation (VO₂ = Q × a-vO₂ difference)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Spoiler-free exam stems, parallel distractors, and 3D active-recall cards.
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between text-xs font-bold text-[#33ff33] group-hover:text-[#00ffff] transition-colors">
                  <span>CLICK TO EXPLORE LIVE INTERACTIVE VAULT</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Secondary Educational Creation: Per-ankh Financial Lexicon */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-card/70 border border-primary/20 hover:border-accent/60 transition-colors flex flex-col justify-between">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between font-mono text-xs text-[#d600ff]">
                <span>PROJECT AKH // PER-ANKH</span>
                <Landmark className="h-4 w-4" />
              </div>
              <CardTitle className="font-headline text-xl text-primary">
                Per-ankh: Sovereign Debt &amp; Treasury Knowledge Base
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground font-body leading-relaxed">
                An interactive financial wiki paired with our Per-hedj Treasury dashboard—making
                stop-out yields, bid-to-cover ratios, SOMA holdings, and sovereign bond auctions
                accessible and searchable.
              </p>
              <Link
                href="/akh/per-ankh"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-accent hover:text-[#33ff33]"
              >
                OPEN PER-ANKH LEXICON &rarr;
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-card/70 border border-primary/20 hover:border-accent/60 transition-colors flex flex-col justify-between">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between font-mono text-xs text-[#33ff33]">
                <span>BESPOKE PLATFORMS // UNCLE PETE LABS</span>
                <Sparkles className="h-4 w-4" />
              </div>
              <CardTitle className="font-headline text-xl text-primary">
                Commission a Custom Learning Platform
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground font-body leading-relaxed">
                Preparing for a professional board exam, onboarding engineers, or turning a
                curriculum into an interactive web app? We forge tailored Per-medjat study systems
                for any discipline.
              </p>
              <Link
                href="/#contact"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#33ff33] hover:text-accent"
              >
                ESTABLISH A CONNECTION &rarr;
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}
