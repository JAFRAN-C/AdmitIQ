# AdmitIQ Architecture Decisions (DECISIONS.md)

This log records all foundational architectural, product, and design decisions made for the AdmitIQ rebuild.

---

## 2026-11-30 — Full-Stack Rebuild & Student-Centric Refinements

### Decision 1: Workspace Organization & Legacy Isolation
- **Context**: The existing repo contained prototypes across vanilla JS, AI Studio experiments, and Colab scripts.
- **Decision**: 
  - Placed the legacy codebase in `/legacy` as a **read-only reference** for extracting the 18-chapter biology question bank and pattern titles.
  - The new application is built exclusively in `/app`.
- **Rationale**: Clean slate, zero technical debt carried over, absolute decoupling.

### Decision 2: Elimination of External Colab & Heavy Model Server Dependencies
- **Context**: Previous iterations attempted to connect to a fine-tuned model via a Colab tunnel. Colab tunnels are fragile, session-limited, and impractical for students on mobile devices.
- **Decision**: 
  - Stripped out all Colab, tunnel, and local model server dependencies.
  - The app must work with **zero AI API keys**: all exams, telemetry, 10-signal classification, pattern map visualization, notes, and smart retakes operate 100% deterministically using verified textbook facts.
  - An optional `AiProvider` interface connects to hosted Groq/Qwen only to polish note prose or power student tutor chat when available.
- **Rationale**: Rock-solid reliability, zero latency overhead, works offline or under low bandwidth.

### Decision 3: Removal of Admin Pages & Single-App Focus
- **Context**: Previous revisions included separate review tools (`ai-review.html`, `ai-mcq.html`).
- **Decision**: 
  - Completely discarded all admin pages, AI question review portals, and separate prototypes.
  - The app is strictly student-facing: exactly 10 purposeful screens.
- **Rationale**: Extreme focus on student exam mastery without administrative clutter.

### Decision 4: Jargon-Free, Student-First Language Architecture
- **Context**: Medical aspirants preparing for the MBBS admission test in Bangladesh need immediate clarity under immense pressure.
- **Decision**:
  - Completely ban internal jargon from the student UI: no "DNA", "telemetry", "cognitive diagnosis", or "pattern engine" on screen.
  - Standardized student-facing Bangla:
    - *Behavioral report* $\rightarrow$ **উত্তরের রিপোর্ট**
    - *Smart note* $\rightarrow$ **তোমার নোট**
    - *Smart retake* $\rightarrow$ **আবার চেষ্টা**
    - *Confident wrong* $\rightarrow$ **ভুল ধারণা (খুব নিশ্চিত, কিন্তু ভুল)**
    - *Option confusion* $\rightarrow$ **দুই অপশনে গুলিয়ে ফেলো**
    - *Slow recall* $\rightarrow$ **সময় বেশি লাগছে**
    - *Skipped* $\rightarrow$ **বাদ দিয়েছ**
  - Every feedback block strictly follows: **(1) কী ঘটেছে (What happened), (2) কেন এটা গুরুত্বপূর্ণ (Why it matters), (3) এখন কী করবে (What to do next)**.
- **Rationale**: Empathetic, supportive, crystal-clear cognitive coaching.

### Decision 5: Pure TypeScript Engine & 10-Signal Classifier
- **Context**: Behavioral telemetry and pattern detection must be instant, robust, and mathematically reproducible.
- **Decision**:
  - Telemetry capture, the 10-signal attempt classifier, baseline latency normalizer, and note compiling logic are implemented in `app/src/engine/` as pure TypeScript functions with zero framework dependencies.
  - Every single one of the 10 behavioral scenarios has an explicit Vitest unit test.
- **Rationale**: 100% automated test coverage, sub-millisecond execution, zero regression risk.

### Decision 6: Strict File Size Constraint (< 300 Lines)
- **Context**: Legacy codebase suffered from a 2250-line `server.js` and monolithic files.
- **Decision**: 
  - Every file in `/app` is strictly under 300 lines. Components, route handlers, and engine logic are broken into granular modules.
- **Rationale**: Clean, maintainable, self-documenting code.


---

## 2026-11-30 — Phase 1: Foundation & Pure Engine Implementation

### Completed Deliverables:
1. **Scaffolded Next.js 15+ App Router**:
   - Initialized `/app` with TypeScript Strict (`tsconfig.json`), Tailwind CSS (`tailwind.config.ts`), Vitest (`vitest.config.ts`).
   - Defined Swiss editorial design tokens: Ground `#F3F1EC`, Ink `#0B0F1A`, Accent `#2F5BFF`, Pattern Colors (Slow `#F2A900`, Switched `#2F5BFF`, Danger `#E5322D`, Skipped `#A0A5B5`, Mastered `#D9DCE3`).
   - Integrated Google Fonts: `Space Grotesk`, `Inter`, `JetBrains Mono`, and `Noto Sans Bengali` ($\ge 16\text{px}$).
   - Configured minimum 44px touch targets and 360px viewport responsiveness.
2. **Supabase Schema & RLS Migrations**:
   - `supabase/migrations/20261130000001_schema.sql` (9 tables: `profiles`, `chapters`, `questions`, `exams`, `attempts`, `pattern_signals`, `notes`, `retakes`, `progress_snapshots`).
   - `supabase/migrations/20261130000002_rls.sql` (Strict Row Level Security policies enforcing `auth.uid() = user_id`).
   - `supabase/migrations/20261130000003_indexes.sql` (High-performance query indexes).
   - SQL seeds: `supabase/seed/chapters.seed.sql` (18 chapters) and `supabase/seed/questions.seed.sql` (58 MCQs).
3. **Ported Question Bank & Automated Validation**:
   - Ported 18 chapters (`src/content/chapters.ts`) and 58 authentic MCQs split into 4 modular chunk files under 250 lines each.
   - Built pure function `validateQuestionBank()` in `src/content/validator.ts` with test suite `src/content/validator.test.ts`. Validated all 58 questions with 0 errors.
4. **Pure 10-Signal Pattern Engine & Pattern Map Aggregator**:
   - Implemented `classifyAttempt()` in `src/engine/classifier.ts` covering all 10 signal rows.
   - Implemented `aggregateExamReport()` in `src/engine/reportAggregator.ts` producing the signature Pattern Map and 3-sentence plain Bangla results.
   - 15 passing Vitest unit tests (`vitest run` passed in 3.25s).
5. **Verified Live Execution**:
   - Next.js development server running on `http://localhost:3000`.
   - Verified HTTP 200 OK across `/`, `/chapters`, `/start`, `/progress`, `/settings`.
   - Zero remote git pushes.


---

## 2026-11-30 — Launch-Ready Real Product Scope (No Mock Data, 3-Part Codebase)

### Decision 7: Complete Real Content Architecture (24 NCTB Chapters)
- **Context**: The previous 18-chapter seed was incomplete, skipping chapters 5 & 6 in Botany and 9 & 10 in Zoology, with only 58 sample questions.
- **Decision**: 
  - Restructured the syllabus into the complete official 24 NCTB HSC Biology syllabus (12 Botany + 12 Zoology chapters).
  - Enforced a content gate: chapters require `MIN_APPROVED` (default 30) approved questions to unlock for student testing. Chapters with fewer questions display an honest label: `"প্রশ্ন যোগ হচ্ছে (X/30 প্রস্তুত)"`.
  - Added an admin console for syllabus management, CSV/JSON question import with row validation, and review queue.
- **Rationale**: Eliminates mock data and ensures students only encounter verified curriculum-aligned medical admission questions.

### Decision 8: Public Launch Website Architecture (MotionSites Reference)
- **Context**: Need a world-class public launch landing page that visualizes the core value proposition.
- **Decision**:
  - Implemented the launch website within Next.js using the Swiss Light editorial palette (`#F3F1EC`, `#0B0F1A`, `#2F5BFF`).
  - Adapted MotionSites references (`network-hero`, `guardnet-benefits`, `nimbusos-footer`).
  - Added the concentric orbit visualization with real database numbers in the center and a continuous marquee ticker of real NCTB chapter names.
  - Transparent pricing with a real waitlist table if payment processing is not yet wired up.
- **Rationale**: Professional presentation without stock photos, fake testimonials, or false metrics.

### Decision 9: Full 16-Table Production Schema with Asynchronous Job Queue
- **Context**: Large-scale student exams require reliable tracking, audit logging, and asynchronous note generation.
- **Decision**:
  - Implemented 16 tables covering profiles, papers, chapters, topics, questions, exams, attempts, pattern_signals, notes, note_jobs, retakes, topic_mastery, plans, subscriptions, waitlist, and audit_log.
  - Implemented `note_jobs` queue to generate and update living notes in the background.
- **Rationale**: Scalable, multi-tenant Postgres architecture with strict Row Level Security.

---

## 2026-11-30 — Phases 5, 6, 7 & 8 Deliverables

### Decision 10: Unified StudentShell & Navigation Decoupling
- **Context**: Root `layout.tsx` was conflicting with the public landing page and admin portal layouts.
- **Decision**: Decoupled root layout into a clean, unconstrained canvas. Created `StudentShell.tsx` which wraps student screens (`/chapters`, `/exam/[examId]`, `/report/[examId]`, `/notes/[chapterId]`, `/retake/[chapterId]`, `/progress`, `/settings`, `/start`, `/login`) with the sticky top header, logo, and mobile navigation container.
- **Rationale**: Clean separation of concerns between public landing, admin operations, and student exam runner.

### Decision 11: AiProvider Interface with Offline Fallback & Rate Limiting
- **Context**: App must operate with high reliability without requiring external Colab tunnels or mandatory API keys.
- **Decision**: Implemented `AiProvider` interface with `GroqAdapter` (calling hosted Qwen) and `FallbackAdapter` (providing deterministic, high-quality Bengali cognitive explanations from textbook facts). Implemented `/api/ai/tutor` with Zod validation and IP-based rate limiting, wired to `AiTutorModal.tsx` in the exam report.
- **Rationale**: Zero failure mode: if Groq is slow, timed out, or key is missing, student receives immediate, textbook-accurate explanation without error.

### Decision 12: Admission Countdown & Real Hall Pressure Mode
- **Context**: Students face a 36-second per question constraint in the actual MBBS admission test (100 questions in 60 minutes).
- **Decision**:
  - Built `ExamDateTracker.tsx` displaying real countdowns to DGHS MBBS, BDS, and AFMC exams with seat counts and form deadline notices.
  - Added "হল প্রেশার" (Hall Pressure Mode) toggle to CBT Runner with per-question 36-second countdown, real-time color-coded tension bar (green $\rightarrow$ amber $\rightarrow$ red), and automatic timeout handling.
- **Rationale**: Bridges the critical psychological gap between casual home practice and the high-stakes admission exam hall.

### Decision 13: Local-Only Commits & Strict Git Discipline
- **Decision**: All work is committed locally with User ID `232-35-433`. No code is pushed to remote GitHub repositories without explicit user authorization.

