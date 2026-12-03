# Uncle Pete Laboratories — Living Roadmap

## 1. Current Platform Snapshot
- **Stack:** Next.js 15 (App Router, Turbopack), React 18, TypeScript, Tailwind CSS, Radix UI, Recharts, Genkit AI.
- **Hosting & CI/CD:** GitHub (`peteblunk/unclepetelabs-website`) with automatic Vercel production (`master`) and preview branch deployments.
- **Architecture Standards:** Rule of Ptah Part VI (logic separated into hooks/services away from `.tsx` view bodies) and shared global CSS classes (`src/app/globals.css`) with zero inline `style` attributes.
- **Core Modules Live:**
  - Public Landing Experience (`Hero`, `About`, `Services`, `FAQ`, `Contact`, `Creations` subpages)
  - `Project Akh` Suite (`/akh`, `/akh/bond-project` Per-hedj US Treasury telemetry, `/akh/international`, `/akh/per-ankh` knowledge base)
  - `USGS` Stream & Reservoir Live Data view (`/usgs`)
  - **Per-Ankh Study Vault (`/study`)**: Server-verified `httpOnly` HMAC session PIN gate (`0510`), Master Study Schedule, Ch. 1–2 Mastery Labs, Multi-Chapter Flashcard Mixer (`/study/flashcards`), and Cumulative Spiral Review & 85% Pre-Chapter Unlock Lab (`/study/spiral`).

## 2. Active & Upcoming Prioritized Worklist
- [x] Clone `peteblunk/unclepetelabs-website`, establish living `ROADMAP.md`, and build server-checked Cyber PIN auth (`/api/study/auth` + `/api/study/doc/[slug]`) with 3-click Scarab Easter Egg trigger.
- [x] Pre-wire all 26 curriculum units (`Ch. 1`–`Ch. 25` + `Appendix`) with textbook sections, dynamic `/study/lab/[chapterId]` Mastery Lab shells, and auto-activating 85% pass gates.
- [x] Hook up Chapter 1 (`71` items) and Chapter 2 (`59` spoiler-free NSCA-CPT exam-style items), lock Primary Chapter Checkmarks behind 85%+ quiz attainment, and auto-stamp `Completed Date` (hidden until passed) with the local pass date.
- [x] Build Multi-Chapter Flashcard Mixer (`/study/flashcards`), `★ Extra Review` flagging, and direct `↻ Re-take Quiz` + `Study Flashcards from this Chapter` buttons on each chapter faceplate.
- [x] Build **Cumulative Spiral Review & 85% Pre-Chapter Unlock Lab (`/study/spiral`)** with weighted blind-spot/extra-review sampling, Daily Spiral Warm-Up streak tracking, and a toggleable 85%+ cumulative pre-check gate required before starting each next chapter (`Ch. 3`+).
- [ ] **Standing Per-Chapter Ingestion Protocol (`Ch. 3` → `Ch. 25` + `Appendix` — Prep for Domain Radar & Mock Exam Simulator):**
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
