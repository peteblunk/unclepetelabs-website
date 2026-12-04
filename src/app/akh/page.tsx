import Link from 'next/link';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { BookOpen, Landmark, ArrowRight } from 'lucide-react';

export default function ProjectAkhLanding() {
  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Header />
      <div className="flex-1 bg-black text-green-500 font-mono px-4 sm:px-8 pt-28 pb-20 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.05)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
        <div className="cyber-scanlines pointer-events-none fixed inset-0 z-40" />

        <div className="z-10 text-center space-y-8 max-w-4xl w-full border border-green-500/35 p-8 sm:p-12 bg-black/85 backdrop-blur-sm rounded-sm shadow-[0_0_35px_rgba(0,255,0,0.12)]">
          <div className="space-y-3">
            <div className="text-xs tracking-[0.25em] uppercase text-[#00ffff]">
              IBIS LABS // DUAL ARCHIVE TERMINAL
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-green-400 drop-shadow-[0_0_10px_rgba(0,255,0,0.8)]">
              PROJECT AKH
            </h1>
            <p className="text-sm sm:text-lg text-green-600">
              SYSTEM INITIALIZED. WELCOME TO THE DIGITAL ETHER. SELECT AN ARCHIVE CHAMBER:
            </p>
          </div>

          <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            {/* Tab 1: Per-hedj (The Bond Project) */}
            <Link
              href="/akh/bond-project"
              className="group border border-green-500/60 bg-green-950/20 hover:bg-green-500/15 hover:border-green-400 p-6 rounded-sm transition-all duration-300 flex flex-col justify-between gap-5 shadow-[0_0_15px_rgba(0,255,0,0.15)] hover:shadow-[0_0_25px_rgba(0,255,0,0.45)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-green-400/80">
                  <span>CHAMBER_01 // PER-HEDJ</span>
                  <Landmark className="h-4 w-4 text-green-400" />
                </div>
                <h2 className="text-xl font-bold text-green-400 group-hover:text-white transition-colors uppercase tracking-wider">
                  The Bond Project (Per-hedj)
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The House of Silver — live US Treasury debt telemetry, auction analytics,
                  international sovereign yields, and the Per-ankh bond lexicon.
                </p>
              </div>

              <div className="pt-3 border-t border-green-500/30 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-green-400 group-hover:text-[#33ff33]">
                <span>Access The Bond Project (Per-hedj)</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Tab 2: Per-medjat (Custom Study Guides) */}
            <Link
              href="/akh/study-guides"
              className="group border border-[#00ffff]/60 bg-[#04121a]/60 hover:bg-[#00ffff]/15 hover:border-[#33ff33] p-6 rounded-sm transition-all duration-300 flex flex-col justify-between gap-5 shadow-[0_0_15px_rgba(0,255,255,0.15)] hover:shadow-[0_0_25px_rgba(51,255,51,0.45)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-[#ffaa00]">
                  <span>CHAMBER_02 // PER-MEDJAT</span>
                  <BookOpen className="h-4 w-4 text-[#00ffff]" />
                </div>
                <h2 className="text-xl font-bold text-[#00ffff] group-hover:text-[#33ff33] transition-colors uppercase tracking-wider">
                  Custom Study Guides (Per-medjat)
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The House of Scrolls — interactive certification mastery systems with 85%
                  progression gates, cumulative spiral review, and 3D multi-chapter flashcards.
                </p>
              </div>

              <div className="pt-3 border-t border-[#00ffff]/30 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#00ffff] group-hover:text-[#33ff33]">
                <span>Access Custom Study Guides (Per-medjat)</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
