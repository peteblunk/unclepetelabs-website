# Uncle Pete Laboratories — Living Roadmap

## 1. Current Platform Snapshot
- **Stack:** Next.js 15 (App Router, Turbopack), React 18, TypeScript, Tailwind CSS, Radix UI, Recharts, Genkit AI.
- **Hosting & CI/CD:** GitHub (`peteblunk/unclepetelabs-website`) with automatic Vercel production (`master`) and preview branch deployments.
- **Architecture Standards:** Rule of Ptah Part VI (logic separated into hooks/services away from `.tsx` view bodies) and shared global CSS classes (`src/app/globals.css`) with zero inline `style` attributes.
- **Core Modules Live:**
  - Public Landing Experience (`Hero`, `About`, `Services`, `FAQ`, `Contact`, `Creations` subpages)
  - `Project Akh` Suite (`/akh`, `/akh/bond-project` Per-hedj US Treasury telemetry, `/akh/international`, `/akh/per-ankh` knowledge base)
  - `USGS` Stream & Reservoir Live Data view (`/usgs`)
  - **Per-Ankh Study Vault (`/study`)**: Server-verified `httpOnly` HMAC session PIN gate triggered via a 3-click Easter Egg on the Contact section lab artwork, auto-indexing study documents from `study/`.

## 2. Active & Upcoming Prioritized Worklist
- [x] Clone `peteblunk/unclepetelabs-website` locally into `C:\dev\unclepetelabs-website` and establish living `ROADMAP.md`.
- [x] Incorporate `study/` directory (`nsca_cpt_study_schedule_progress_tracker.html`) with automatic server-side catalog discovery.
- [x] Build server-checked Cyber PIN authentication (`/api/study/auth` + `/api/study/doc/[slug]`) with constant-time comparison and signed `httpOnly` cookies.
- [x] Add 3-click Easter Egg trigger + Cyber-Egyptian PIN keypad modal on the Contact section Thoth Scarab Circuit image.
- [x] Confirm `STUDY_VAULT_PIN` (`0510` configured in `.env.local` and server fallback).
- [x] Add Actual Date reset/clear support when unchecking chapters in `nsca_cpt_study_schedule_progress_tracker.html`.
- [x] Wire Chapter 1 Vocabulary Quiz & Flashcards (`nsca_cpt_chapter_1_vocabulary_quiz_flashcards.html`) into Study Vault & Schedule Tracker with unlimited retakes and an 85% mastery pass gate to unlock moving on.
- [x] Pre-wire all remaining curriculum units (`Ch. 2`–`Ch. 25` + `Appendix`) with their exact textbook sections, dynamic `/study/lab/[chapterId]` Mastery Lab shells, and auto-activating 85% pass gates via `/api/study/catalog`.
- [x] Hook up Chapter 2 Cardiorespiratory Vocabulary Lab (`59` spoiler-free NSCA-CPT exam-style items), lock Primary Chapter Checkmarks strictly behind 85%+ quiz attainment (decoupled from TOC reading checkoffs), and auto-stamp `Completed Date` (hidden until passed) with the local quiz-pass date.
- [x] Add `★ Extra Review` card flagging, build the Multi-Chapter Flashcard Mixer (`/study/flashcards`), and add direct `↻ Re-take Quiz` / `Take Quiz →` and `Study Flashcards from this Chapter` buttons on each chapter faceplate.
- [x] Commit & push Study Vault updates to `master` for automatic Vercel production deployment.
- [ ] Optional: Incorporate `portfolio-export/` Cyber-Egyptian vector & animation showcase onto Uncle Pete Labs if desired alongside Ibis Labs.
- [ ] Audit unmerged feature branches (`feature/issue-3-bond-education`, `fix/issue-5-international-bonds`, `fix/issue-10-logic-separation-audit`) for consolidation into `master`.

## 3. Deferred Backlog
- [ ] Cross-device cloud sync for study tracker progress (currently uses same-origin browser `localStorage` + JSON Export/Import inside the tracker).
- [ ] Rate-limiting / lockout cooldown across distributed serverless instances on repeated invalid PIN attempts.
- [ ] Migrate remaining legacy static tools (`waterworks_calculator`, `stock-trader`) from the old Hostinger backup archive if needed.

## 4. Archived Roadmaps
- *No archived milestone files yet (`docs/roadmaps/archive/` will be populated as milestones roll off this active sheet).*
