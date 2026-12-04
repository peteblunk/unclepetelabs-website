import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import {
  ChevronLeft,
  BookOpen,
  CalendarRange,
  Flame,
  Shuffle,
  ShieldCheck,
  Sparkles,
  PlusCircle,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { listAllChapterLabEntries } from '@/lib/study-vault/study-catalog';
import { loadAllChapterFlashcardDecks } from '@/lib/study-vault/flashcard-decks';

export const metadata: Metadata = {
  title: 'Per-medjat Custom Study Guides | Project Akh | Uncle Pete Labs',
  description:
    'Per-medjat (The House of Scrolls) — custom interactive study guides, 85% mastery gates, cumulative spiral review, and 3D flashcard engines by Uncle Pete Labs.',
};

const UPCOMING_GUIDE_SLOTS = [
  {
    code: 'SCROLL_SLOT_02',
    title: 'STEM & Technical Certification Modules',
    subtitle: 'Modular Blueprint Ready',
    description:
      'Built on the universal Per-medjat engine: structured domain tagging, formula/scenario drills, and cumulative anti-forgetting-curve quizzes.',
  },
  {
    code: 'SCROLL_SLOT_03',
    title: 'Bespoke Commissioned Study Systems',
    subtitle: 'Custom Forge Available',
    description:
      'Have a textbook, professional exam, or training manual? We transform static material into gated, active-recall mastery platforms.',
  },
];

export default async function PerMedjatStudyGuidesPage() {
  const [chapterLabs, decks] = await Promise.all([
    listAllChapterLabEntries(),
    loadAllChapterFlashcardDecks(),
  ]);

  const totalUnits = chapterLabs.length;
  const liveDecks = decks.length;
  const totalQuestions = decks.reduce((sum, d) => sum + d.cards.length, 0);

  return (
    <div className="min-h-screen bg-[#04070d] text-white font-mono flex flex-col relative overflow-x-hidden">
      <Header />
      <div className="cyber-grid-backdrop pointer-events-none fixed inset-0" />
      <div className="cyber-scanlines pointer-events-none fixed inset-0 z-40" />

      <main className="container mx-auto px-4 pt-28 pb-16 flex-1 relative z-10 space-y-12">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/akh"
            className="text-xs text-[#ffaa00] hover:text-[#33ff33] transition-colors inline-flex items-center gap-1.5 uppercase tracking-widest"
          >
            <ChevronLeft className="h-4 w-4" />
            BACK_TO_PROJECT_AKH_TERMINAL
          </Link>

          <Link
            href="/educational-platforms"
            className="text-xs text-[#00ffff] hover:text-[#33ff33] transition-colors uppercase tracking-widest"
          >
            VIEW_PORTFOLIO_CASE_STUDY &rarr;
          </Link>
        </div>

        {/* Per-medjat Chamber Header */}
        <section className="border-b border-[#00ffff]/35 pb-6 space-y-3">
          <div className="flex items-center gap-2 text-xs text-[#33ff33] uppercase tracking-[0.22em]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>PROJECT AKH // CHAMBER_02 // HOUSE OF SACRED SCROLLS</span>
          </div>
          <h1 className="font-headline text-3xl sm:text-5xl font-bold tracking-wider text-[#00ffff] drop-shadow-[0_0_10px_rgba(0,255,255,0.45)]">
            PER-MEDJAT: CUSTOM STUDY GUIDES
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            Named for the Ancient Egyptian temple scriptorium (<em>pr-mḏꜣt</em>, &ldquo;House of
            Scrolls&rdquo;), <strong>Per-medjat</strong> houses Uncle Pete Labs&apos; custom
            active-recall learning platforms—combining pacing schedules, spoiler-free exam quizzes,
            85%+ mastery gates, cumulative spiral retention, and 3D flashcard mixers.
          </p>
        </section>

        {/* Active Study Guide Offerings Menu */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#33ff33] tracking-wider uppercase">
              Current Study Guide Offerings
            </h2>
            <span className="text-xs text-[#ffaa00] uppercase tracking-widest">
              1 LIVE SYSTEM // MULTI-CURRICULUM ENGINE
            </span>
          </div>

          {/* Offering #01: NSCA-CPT Mastery System */}
          <Card className="bg-black/85 border-[#33ff33]/55 shadow-[0_0_30px_rgba(51,255,51,0.1)] overflow-hidden">
            <CardHeader className="border-b border-white/10 pb-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-[#33ff33]/70 bg-[#33ff33]/15 text-[#33ff33] text-[10px] tracking-widest"
                  >
                    OFFERING_01 // LIVE
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-[#00ffff]/50 bg-[#00ffff]/10 text-[#00ffff] text-[10px] tracking-widest"
                  >
                    {totalUnits} CURRICULUM UNITS WIRED
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-[#ffaa00]/50 bg-[#ffaa00]/10 text-[#ffaa00] text-[10px] tracking-widest"
                  >
                    {totalQuestions} EXAM ITEMS ({liveDecks} LIVE DECKS)
                  </Badge>
                </div>

                <span className="text-[11px] text-slate-400">
                  EDITION: NSCA ESSENTIALS OF PERSONAL TRAINING (3RD ED.)
                </span>
              </div>

              <div>
                <CardTitle className="font-headline text-2xl sm:text-3xl text-white tracking-wide">
                  NSCA-CPT Certification Mastery Vault
                </CardTitle>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
                  A complete 18-week certification companion engineered around cognitive retention:
                  read and timestamp each textbook subchapter, drill 3D flashcards with{' '}
                  <span className="text-[#ffaa00]">★ Extra Review</span> flagging, pass an{' '}
                  <span className="text-[#33ff33]">85%+ chapter quiz gate</span> to complete each
                  unit, and clear an{' '}
                  <span className="text-[#00ffff]">85%+ cumulative spiral quiz</span> over all prior
                  chapters to unlock the next chapter.
                </p>
              </div>
            </CardHeader>

            <CardContent className="pt-6 space-y-6">
              {/* 4-Pillar Interactive Module Menu for Current Offering */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                  href="/study"
                  className="group rounded-sm border border-[#33ff33]/45 bg-[#06140c]/80 hover:border-[#33ff33] hover:bg-[#33ff33]/15 p-4 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[#33ff33]">
                      <BookOpen className="h-5 w-5" />
                      <span className="text-[10px] uppercase tracking-widest">MAIN HUB</span>
                    </div>
                    <h3 className="font-headline text-sm font-bold text-white group-hover:text-[#33ff33]">
                      Full Study Vault Overview
                    </h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Browse all 26 wired chapter labs, live score badges, and unlocked units.
                    </p>
                  </div>
                  <div className="text-[11px] font-bold text-[#33ff33] flex items-center justify-between pt-2 border-t border-white/10">
                    <span>ENTER VAULT</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                <Link
                  href="/study/nsca_cpt_study_schedule_progress_tracker.html"
                  className="group rounded-sm border border-[#00ffff]/40 bg-[#05121c]/80 hover:border-[#00ffff] hover:bg-[#00ffff]/15 p-4 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[#00ffff]">
                      <CalendarRange className="h-5 w-5" />
                      <span className="text-[10px] uppercase tracking-widest">TRACKER</span>
                    </div>
                    <h3 className="font-headline text-sm font-bold text-white group-hover:text-[#00ffff]">
                      18-Week Schedule &amp; TOC
                    </h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Pacing variance gauge, subchapter completion dates, and direct quiz shortcuts.
                    </p>
                  </div>
                  <div className="text-[11px] font-bold text-[#00ffff] flex items-center justify-between pt-2 border-t border-white/10">
                    <span>OPEN SCHEDULE</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                <Link
                  href="/study/spiral"
                  className="group rounded-sm border border-[#ffaa00]/45 bg-[#171004]/80 hover:border-[#ffaa00] hover:bg-[#ffaa00]/15 p-4 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[#ffaa00]">
                      <Flame className="h-5 w-5" />
                      <span className="text-[10px] uppercase tracking-widest">85% GATE</span>
                    </div>
                    <h3 className="font-headline text-sm font-bold text-white group-hover:text-[#ffaa00]">
                      Spiral &amp; Cumulative Quiz
                    </h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Daily anti-forgetting warm-ups plus the 85% cumulative next-chapter unlock
                      exam.
                    </p>
                  </div>
                  <div className="text-[11px] font-bold text-[#ffaa00] flex items-center justify-between pt-2 border-t border-white/10">
                    <span>LAUNCH SPIRAL</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>

                <Link
                  href="/study/flashcards"
                  className="group rounded-sm border border-[#d600ff]/45 bg-[#14051c]/80 hover:border-[#d600ff] hover:bg-[#d600ff]/15 p-4 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[#d600ff]">
                      <Shuffle className="h-5 w-5" />
                      <span className="text-[10px] uppercase tracking-widest">3D DECKS</span>
                    </div>
                    <h3 className="font-headline text-sm font-bold text-white group-hover:text-[#d600ff]">
                      Multi-Chapter Card Mixer
                    </h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Study single chapters or blend decks together; filter by ★ Extra Review or
                      Needs Work.
                    </p>
                  </div>
                  <div className="text-[11px] font-bold text-[#d600ff] flex items-center justify-between pt-2 border-t border-white/10">
                    <span>MIX FLASHCARDS</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck className="h-4 w-4 text-[#33ff33] shrink-0" />
                  <span>
                    Progress auto-saves locally in each visitor&apos;s browser (with Markdown &amp;
                    JSON export built in).
                  </span>
                </div>

                <Link
                  href="/study"
                  className="cyber-keypad-btn cyber-keypad-btn-enter py-2.5 px-6 rounded-sm text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2"
                >
                  <BookOpen className="h-4 w-4" />
                  LAUNCH NSCA-CPT STUDY VAULT &rarr;
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Future Study Guide Archive Slots */}
        <section className="space-y-5 pt-2">
          <div className="flex items-center gap-2 text-xs text-[#00ffff] uppercase tracking-[0.2em]">
            <Layers className="h-4 w-4" />
            <span>EXPANSION SLOTS // FUTURE STUDY GUIDES ARCHIVE</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {UPCOMING_GUIDE_SLOTS.map((slot) => (
              <Card
                key={slot.code}
                className="bg-black/70 border border-white/15 hover:border-[#00ffff]/45 transition-colors flex flex-col justify-between"
              >
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-slate-400">
                    <span>{slot.code}</span>
                    <span className="text-[#ffaa00]">{slot.subtitle}</span>
                  </div>
                  <CardTitle className="font-headline text-lg text-white">{slot.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">{slot.description}</p>
                  <Link
                    href="/#contact"
                    className="inline-flex items-center gap-1.5 text-xs text-[#00ffff] hover:text-[#33ff33] font-bold uppercase tracking-wider"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    INQUIRE ABOUT CUSTOM STUDY GUIDES &rarr;
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
