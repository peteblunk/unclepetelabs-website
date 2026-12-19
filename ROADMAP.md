# Uncle Pete Laboratories — Living Roadmap

## 1. Current Platform Snapshot
- **Stack:** Next.js 15 (App Router, Turbopack), React 18, TypeScript, Tailwind CSS, Radix UI, Recharts, Genkit AI.
- **Hosting & CI/CD:** GitHub (`peteblunk/unclepetelabs-website`) with automatic Vercel production (`master`) and preview branch deployments.
- **Architecture Standards:** Rule of Ptah Part VI (logic separated into hooks/services away from `.tsx` view bodies) and shared global CSS classes (`src/app/globals.css`) with zero inline `style` attributes.
- **Core Modules Live:**
  - **Public Landing Experience** (`Hero`, `About`, `Services`, `FAQ`, `Contact`, `Educational Platforms` portfolio case study, and always-visible Cyber-Egyptian desktop/mobile Hamburger drawer)
  - **`Project Akh` Dual-Chamber Suite (`/akh`)**:
    - **Chamber 01 — `Per-hedj`** (`/akh/bond-project`, `/akh/international`, `/akh/per-ankh` bond lexicon)
    - **Chamber 02 — `Per-medjat: Custom Study Guides`** (`/akh/study-guides` multi-curriculum catalog + live NSCA-CPT Mastery Vault at `/study`, `/study/spiral`, `/study/flashcards`)

## 2. Active & Upcoming Prioritized Worklist
- [x] Clone `peteblunk/unclepetelabs-website`, establish living `ROADMAP.md`, and build server-checked Cyber PIN auth (`/api/study/auth` + `/api/study/doc/[slug]`) with 3-click Scarab Easter Egg trigger.
- [x] Pre-wire all 26 curriculum units (`Ch. 1`–`Ch. 25` + `Appendix`) with textbook sections, dynamic `/study/lab/[chapterId]` Mastery Lab shells, and auto-activating 85% pass gates.
- [x] Hook up Chapter 1 (`71` items), Chapter 2 (`59` spoiler-free exam items), Chapter 3 Bioenergetics Suite (`50` exam questions + `60` flashcards + `3` quick-reference matrices), and Chapter 4 Biomechanics Suite (`55` psychometrically clean exam questions + `64` flashcards + `4` reference matrices), lock Primary Chapter Checkmarks behind 85%+ quiz attainment, and auto-stamp `Completed Date` + subchapter completion dates.
- [x] Build Multi-Chapter Flashcard Mixer (`/study/flashcards`, `254` live cards across `Ch. 1–4`), `★ Extra Review` flagging, and direct `↻ Re-take Quiz` + `Study Flashcards from this Chapter` buttons on each chapter faceplate.
- [x] Build **Cumulative Spiral Review & 85% Pre-Chapter Unlock Lab (`/study/spiral`, `235` live exam items across `Ch. 1–4`)** with weighted blind-spot/extra-review sampling, Daily Spiral Warm-Up streak tracking, and strict future-chapter lockdown across both standalone suites and staged chapters until each prior chapter & cumulative gate is passed.
- [ ] **Standing Per-Chapter Ingestion Protocol (`Ch. 5` → `Ch. 25` + `Appendix` — Prep for Domain Radar & Mock Exam Simulator):**
  - [ ] Author spoiler-free NSCA-CPT exam-style stems (`question`, `answer`, and 3 parallel `distractors` with zero answer giveaways in the prompt).
  - [ ] Tag every item with its official NSCA-CPT Exam Domain (`domain`: `'Domain I'` Consultation/Assessment ~25%, `'Domain II'` Program Planning ~31%, `'Domain III'` Exercise Technique ~31%, `'Domain IV'` Safety/Legal ~13%, or `'Foundations'` bridge mapping for `Ch. 1–6`) — schema already wired in `curriculum-blueprint.ts` & `flashcard-decks.ts`.
  - [ ] Tag every item's cognitive `questionType` (`'recall' | 'applied' | 'calculation' | 'scenario'`) so applied math (Karvonen HRR, METs/$\text{VO}_2$, %1RM) and client case-study questions are indexed from day one.
  - [ ] Verify new deck auto-registers in `/study/spiral` (Cumulative Unlock Gate) and `/study/flashcards` (Multi-Chapter Mixer), and mirror `study/*` to `C:\dev\uncle-pete-laboratories\study\`.
- [ ] **Build NSCA-CPT 4-Domain Readiness Radar & Timed Mock Exam Simulator** once enough domain-tagged chapters are live (proportional 140 scored + 15 unscored domain weighting, ~75s/question exam pacing, deferred post-submission review).
- [ ] Optional: Incorporate `portfolio-export/` Cyber-Egyptian vector & animation showcase onto Uncle Pete Labs if desired alongside Ibis Labs.
- [ ] Audit unmerged feature branches (`feature/issue-3-bond-education`, `fix/issue-5-international-bonds`, `fix/issue-10-logic-separation-audit`) for consolidation into `master`.

## 3. Deferred Backlog
- [ ] Applied Formula & Client Scenario Drill Generator (randomized Karvonen HRR, $\text{VO}_2$/METs, 1RM load charts, blood pressure / risk-factor clearance cases for `Ch. 9–16`).
- [ ] Spaced-repetition "Due Today" interval queue (`1d → 3d → 7d → 21d`) on flashcards.
- [ ] Cross-device cloud sync for study tracker & quiz gates (seamless phone-to-laptop handoff behind the `0510` Vault session).
- [ ] Rate-limiting / lockout cooldown across distributed serverless instances on repeated invalid PIN attempts.

## 4. Archived Roadmaps
- *No archived milestone files yet (`docs/roadmaps/archive/` will be populated as milestones roll off this active sheet).*
