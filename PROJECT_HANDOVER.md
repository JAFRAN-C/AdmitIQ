# AdmitIQ — Project Summary & Technical Handover Report

**Repository Path:** `c:\Projects\medha-fixed`
**Git Remote:** `https://github.com/JAFRAN-C/AdmitIQ.git`
**Current Branch:** `main` (11 local commits ahead of `origin/main` + 4 uncommitted working-tree file changes)
**Report Date:** 2026-11-30

---

## 1. Project Overview

### What is this project?
**AdmitIQ** is a Bangla-first, mobile-first exam preparation web application for **MBBS medical admission candidates in Bangladesh**, focused on **HSC Biology (1st Paper: Botany and 2nd Paper: Zoology)**.

### What problem does it solve?
Standard MCQ practice apps only tell students whether an answer was right or wrong. In Bangladesh's MBBS admission test (100 MCQs in 60 minutes, or 36 seconds per question, with `-0.25` negative marking for wrong answers), how a student *thinks under time pressure* matters as much as raw knowledge. Students lose marks to overconfident mistakes (`-0.25`), hesitating between two close options, slow recall, or skipping unfamiliar topics. AdmitIQ closes the gap between relaxed home practice and the real exam hall.

### Main goals
1. **Silent Behavior Tracking during Exams:** Record response time, option switches, skips, and unanswered items without distracting the student.
2. **Thinking-Pattern Classification:** Classify each MCQ attempt into behavioral signals (such as fast wrong/overconfident, option confusion, slow recall, knowledge gap, strategy skip, mastery) using plain Bangla with zero technical jargon.
3. **Personalized Living Study Notes:** Build and evolve chapter-by-chapter study notes that update after each exam (e.g., flagging repeated mistakes as danger traps and moving resolved topics to mastered).
4. **Adaptive Smart Retakes:** Generate targeted retake quizzes focused on the student's weak/confused topics rather than random questions.
5. **Works Offline / Without AI Keys:** All exam grading, pattern classification, note compilation, and fallback explanations must work deterministically with zero external AI keys, while optional server-side AI (Groq/Qwen) enhances explanations when configured.

### Technologies & frameworks used
**Active Rebuild (`/app`):**
- **Framework:** Next.js `15.1.7` (App Router) with React `19.0.0`
- **Language:** TypeScript `^5.7.3` (strict mode enabled)
- **Styling & Icons:** Tailwind CSS `^3.4.17`, PostCSS `^8.5.2`, Autoprefixer `^10.4.20`, `clsx`, `tailwind-merge`, `lucide-react`
- **Validation:** Zod `^3.24.2`
- **Database / Auth SDK (installed, not yet wired to UI/API):** `@supabase/supabase-js` `^2.49.1`, `@supabase/ssr` `^0.5.2`
- **Testing:** Vitest `^3.0.6`

**Legacy Reference (`/legacy`, read-only):**
- Node.js + Express `5.2.1` + SQLite3 (`sqlite3` `6.0.1`) + `groq-sdk` + vanilla HTML/CSS/JS (`/legacy/medha-out`)
- Separate React 19 + Vite 8 + `@google/genai` prototype (`/legacy/medha-out/adaptive-biology-notes`)
- Python / Google Colab QLoRA fine-tuning notebook for Qwen3-8B (`/legacy/colab/admitiq_qwen3_8b_qlora_colab.ipynb`)

*(Note: Project documentation in `PLAN.md` also mentions `shadcn/ui`, `Playwright`, and `GitHub Actions CI`, but none of those three are installed or configured in the repository.)*

---

## 2. Work Completed

This section separates what is **fully implemented & working**, what is **implemented as pure/offline logic but not wired to the app**, and what is **UI-only / placeholder**.

### A. Previously Existing Work (Moved to `/legacy` on 2026-11-30)
Before the Next.js rebuild, the repository (`origin/main` through commit `eda2830`) consisted of:
- **Express + SQLite App (`legacy/medha-out/server.js`, 2,250 lines):** Single-file backend serving vanilla HTML/JS pages (`index.html`, `js/app.js`, `js/tracker.js`, `js/dna.js`, `js/notes.js`), SQLite database (`legacy/medha-out/data/admitiq.db`), 18-chapter seed (`legacy/medha-out/db/seed_all_chapters.js`), weekly Surprise Quiz onboarding, and `notes-personalized.js` (behavior-based archetype notes).
- **AI MCQ Review & Colab Integration (`legacy/medha-out/ai-mcq.html`, `ai-review.html`, `mcqLlm.js`, `legacy/colab/admitiq_qwen3_8b_qlora_colab.ipynb`):** Draft MCQ generation via hosted Groq/Qwen or a Colab Cloudflare tunnel (`MODEL_SERVER_URL`).
- **Adaptive Biology Notes Prototype (`legacy/medha-out/adaptive-biology-notes/`):** Standalone React/Vite UI prototype (added in commit `bb713ab`) introducing the 7 pattern categories (`PATTERN_CATALOG`) and `Pattern01..07` components.

All of these were moved into `/legacy` in commit `eb737fd` as read-only reference.

### B. New Next.js Rebuild (`/app`) — Implemented & Working
1. **Design System & Typography (`app/tailwind.config.ts`, `app/src/app/layout.tsx`, `app/src/app/globals.css`):**
   - Swiss Light palette: ground `#F3F1EC`, ink `#0B0F1A`, accent `#2F5BFF`, pattern colors (`slow`, `switched`, `danger`, `skipped`, `mastered`).
   - Google Fonts (`Inter`, `Space Grotesk`, `JetBrains Mono`, `Noto Sans Bengali`) configured with `44px` minimum touch targets.
2. **Public Launch Website (`app/src/app/page.tsx` & `app/src/features/landing/components/*`):**
   - Includes `PublicNav`, `TypewriterHero`, `OrbitVisual` (shows 24 chapters and 58+ questions), `ChapterTicker` (marquee of 24 NCTB chapters), `BenefitsGrid` (interactive preview tiles), `ExampleReportPreview`, `ChapterCoverageSection`, `PricingWaitlistSection`, `FaqSection`, and `PublicFooter`.
   - *Limitation:* `PricingWaitlistSection` waitlist modal shows a success message in local component state only; it does not save emails to any backend or database.
3. **Pure Behavioral Engine (`app/src/engine/*`) — Unit Tested:**
   - `classifier.ts`: `classifyAttempt()` maps telemetry (`timeMs`, `switches`, `skipped`, `returnedAfterSkip`, `unanswered`, `isCorrect`, `previousExamCorrect`) into 10 signals across 7 `NotePatternType` categories.
   - `reportAggregator.ts`: `aggregateExamReport()` computes net score (`+1` right, `-0.25` wrong, clamped `>= 0`), pattern tile metadata, `primaryProblemArea`, and 3-sentence Bangla feedback.
   - `topicMastery.ts`: `updateTopicMastery()` calculates weighted mastery scores (0–100) per topic (+15 fast correct, -20 confident wrong, etc.). *(Not yet connected to the UI or storage.)*
   - `patternCatalog.ts`: Defines the 7 Bangla pattern titles and colors.
4. **Question Bank & Validator (`app/src/content/*`):**
   - 58 verified Bangla HSC Biology MCQs split across `questionsBotanyPart1.ts`, `questionsBotanyPart2.ts`, `questionsZoologyPart1.ts`, and `questionsZoologyPart2.ts` (3–5 questions for `chapterId` `1..18`; 0 questions for `19..24`).
   - `validator.ts` checks for missing options, duplicate options, invalid `correctIndex`, and empty fields. All 58 questions pass validation.
5. **CBT Exam Runner (`app/src/features/exam/components/ExamRunner.tsx`, `ExamHeader.tsx`, `QuestionCard.tsx`):**
   - Interactive MCQ UI with total countdown timer, skip button, previous/next navigation, option-switch tracking, and **Hall Pressure Mode (`হল প্রেশার`)** adding a 36-second per-question countdown bar that auto-skips on timeout.
   - On completion, runs `classifyAttempt()` + `aggregateExamReport()`, saves exam report to `localStorage` (`admitiq_report_${examId}`), and (via recent uncommitted edits) saves exam history & updates living notes in `examStore.ts`.
6. **Pattern Report View (`app/src/app/report/[examId]/page.tsx`):**
   - Displays net score, negative marks deducted, average speed per MCQ, clickable 10-tile Pattern Map, 3-sentence summary, and links to Notes and Retake.
7. **AI Tutor API & Fallback (`app/src/ai/*`, `app/src/app/api/ai/tutor/route.ts`, `app/src/components/AiTutorModal.tsx`):**
   - `POST /api/ai/tutor` validates input with Zod, enforces an in-memory per-IP sliding rate limit (20 requests/min), and selects `GroqAdapter` (if `GROQ_API_KEY` is present, with a 4.5s timeout and fallback) or `FallbackAdapter` (deterministic Bangla explanation offline).
   - *Limitation:* In `report/[examId]/page.tsx`, the modal currently passes hardcoded placeholder text (`"বিকল্প ১"`, `"বিকল্প ২"`, etc.) instead of the actual question text/options from the exam.
8. **Exam Date Countdown Widget (`app/src/features/tracker/ExamDateTracker.tsx`):**
   - Displays countdowns and seat counts for MBBS, BDS, and AFMC exams. *(All hardcoded dates are in Feb–Mar 2026, so as of Nov 2026 it displays `০ দিন`.)*

### C. Implemented as Pure Functions / SQL Only (Not Connected to the Running App)
- **Living Note Compiler (`app/src/notes/noteCompiler.ts` & `box*.ts`) and `retakeGenerator.ts`:** Tested in Vitest, but **not called** by the web UI (`notes/[chapterId]` uses a simpler `examStore.ts` format instead, and `retake/[chapterId]` ignores both `examStore.ts` and `retakeGenerator.ts`).
- **In-memory Note Job Queue (`app/src/lib/queue/noteJobQueue.ts`):** Defined, never imported anywhere.
- **Database Schema & Seeds (`app/supabase/migrations/*`, `app/supabase/seed/*`):** SQL files exist, but **no code in `/app` queries or writes to Supabase**. Plus there is a major schema mismatch between migrations and seeds (detailed in Section 6).

### D. UI-Only / Placeholder Pages (No Real Backend Logic)
- **Login & Onboarding (`app/src/app/login/page.tsx`, `app/src/app/start/page.tsx`):** Forms do not authenticate or save anything; submitting simply redirects to `/start` or `/chapters`.
- **Progress (`app/src/app/progress/page.tsx`):** Displays hardcoded mock numbers (`4` exams, `78%` accuracy, `5.2 সে.`, fixed `[85, 70, 90, 60, 75]` bars).
- **Settings (`app/src/app/settings/page.tsx`):** React state only; displays hardcoded `sreya@admitiq.app`; Bangla/English toggle does not translate anything or persist on reload.
- **Admin Console (`app/src/app/(admin)/admin/**` & `app/src/features/admin/components/*`):** Completely unprotected (no auth/admin check). `QuestionImporter` validates CSV/JSON only in browser memory without saving; `ReviewQueue` shows one hardcoded draft (`draft_101`) in React state only; `AdminOverview` hardcodes `0` drafts.

---

## 3. Claude's Changes

### What can be established vs. what cannot be assumed
From inspecting Git history (`git log`), file timestamps, and local repository state:
1. **Git commits do NOT record AI assistant attribution.** Every commit in the repo carries standard human Git author metadata (`JAFRAN-C`, `miftahul-hridi`, or `sreya785`). Therefore, git history alone cannot prove which committed edits were produced by Antigravity vs. an external Claude session.
2. **Evidence across the two recent stages:**
   - **Stage 1 — Local Rebuilt Codebase (11 commits, `eb737fd` through `223da74`, Nov 30 `13:44`–`14:37`):** Built the entire `/app` Next.js rebuild across 8 phases and moved legacy code into `/legacy`. Local Antigravity session metadata indicates Phases 1–8 commits were created prior to the switch to Claude Opus 4.6 at `14:49`.
   - **Stage 2 — Uncommitted Working-Tree Changes (4 files, created/edited `14:50`–`14:53` and three of them re-timestamped `15:21:37`–`15:21:38`):** These changes were initiated after switching to Claude Opus 4.6 in Antigravity at `14:49–14:53` to fix clickable chapters and local persistence, and three of those files also show `LastWriteTime` `15:21:37–15:21:38` (30 minutes later, consistent with files being overwritten/re-extracted after a ZIP round-trip or external edit, though the diff on disk matches the unfinished persistence patch).
   - **Cannot verify from disk alone:** Whether the user transferred the entire project ZIP before or after `14:53`, or whether any specific sub-change inside the `15:21` overwrite came from an external claude.ai session vs. the `14:50–14:53` patch, cannot be independently proven beyond the exact working-tree diff and timestamps observed.

### Exact Working-Tree Changes (Uncommitted vs. `HEAD` commit `223da74`)

| Status | File Path | LastWriteTime | Summary of Change |
|---|---|---|---|
| **New (Untracked)** | `app/src/lib/examStore.ts` | 2026-11-30 `14:51:13` | Creates a `localStorage`-backed persistence layer (`admitiq_exams`, `admitiq_living_notes`) with `StoredExam`, `StoredAttempt`, `StoredLivingNote`, `WeakTopicEntry`, `MasteredTopicEntry`, plus `saveExam()`, `getAllExams()`, `getExamsByChapter()`, `getExamById()`, `getLivingNote()`, `evolveLivingNote()`, and `getChapterStats()`. |
| **Modified** | `app/src/app/chapters/page.tsx` | 2026-11-30 `15:21:37` | Lowers `MIN_APPROVED` from `30` to `3` so chapters 1–18 unlock with the current 58-question bank; changes chapter `<Link>` targets from broken `/exam/start?chapterId=${ch.id}` (nonexistent route) to `/exam/ch_${ch.id}_${Date.now()}?chapterId=${ch.id}` (both Botany and Zoology lists). |
| **Modified** | `app/src/features/exam/components/ExamRunner.tsx` | 2026-11-30 `15:21:38` | Adds optional `isRetake?: boolean` prop; updates `handleFinishExam()` to construct full `StoredAttempt[]` context, call `saveExam(storedExam)` and `evolveLivingNote(storedExam)`, and removes `localStorage.setItem('admitiq_chapter_'...)` while retaining `admitiq_report_${examId}`. |
| **Modified** | `app/src/app/notes/[chapterId]/page.tsx` | 2026-11-30 `15:21:38` | Rewrites page from a static Server Component (that generated sample cards from `q0`, `q1`, `q2`) into a `"use client"` Client Component that reads real `getLivingNote(chapterId)` and `getExamsByChapter(chapterId)` from `examStore.ts`, displays empty state if `examCount === 0`, and groups stored entries into Repeated Danger Traps (`frequency >= 2`), Confident Wrong, Option Confusion / Concept Difficulty, Slow Recall, and Mastered Topics. |

*(Note: No files were deleted in the working tree. Only those 4 files differ from `HEAD`.)*

### Impact on Existing Functionality
- **Fixed:** Clicking chapters 1–18 on `/chapters` previously caused a 404/broken exam routing via `/exam/start` (interpreted as `examId="start"`) or showed every chapter locked (`count < 30`). Now chapters 1–18 are clickable and route to `/exam/ch_...`.
- **Fixed:** Taking an exam now writes structured exam history and updates `admitiq_living_notes` in `localStorage`, and `/notes/[chapterId]` displays actual mistakes rather than hardcoded sample questions.
- **Incomplete / Affected Areas:**
  1. `/retake/[chapterId]` (`app/src/app/retake/[chapterId]/page.tsx`), `/progress` (`app/src/app/progress/page.tsx`), and `/report/[examId]` (`app/src/app/report/[examId]/page.tsx` AI Tutor props) were **not** updated to use `examStore.ts`.
  2. Converting `notes/[chapterId]/page.tsx` to `"use client"` works cleanly, and TypeScript (`tsc --noEmit`) + Vitest + `next build` all pass, **but** note UI filtering has gaps (e.g., `knowledge_gap`, `exam_strategy`, and correct-but-slow `slow_recall` attempts are never displayed).
  3. Changing `MIN_APPROVED` to `3` in `chapters/page.tsx` leaves the page's subtitle (`"ন্যূনতম ৩০টি প্রশ্ন"`), `ChapterCoverageSection.tsx` (`MIN_APPROVED = 30`), and `AdminOverview.tsx` (`MIN_APPROVED = 30`) out of sync.

---

## 4. Project Structure

```text
c:\Projects\medha-fixed\
├── .gitignore                        # Ignores node_modules, .next, .env*.local, *.tsbuildinfo, medha-out/, *.db
├── PLAN.md                           # Architecture plan (root copy, slightly older than app/PLAN.md)
├── DECISIONS.md                      # Decision log (root copy, slightly older than app/DECISIONS.md)
├── README.md                         # Outdated README describing legacy /medha-out setup
├── PROJECT_HANDOVER.md               # This handover report
│
├── app\                              # ACTIVE NEXT.JS 15 APPLICATION
│   ├── .env.example                  # Env var template (Supabase URL/keys, Groq/Qwen, thresholds)
│   ├── package.json                  # Next 15.1.7, React 19, Tailwind 3, Zod, Supabase SSR, Vitest 3
│   ├── next-env.d.ts
│   ├── postcss.config.js
│   ├── tailwind.config.ts            # Swiss theme colors, Bengali/mono/heading fonts, 44px touch targets
│   ├── tsconfig.json                 # Strict TypeScript, path alias @/* -> ./src/*
│   ├── vitest.config.ts              # Node-environment Vitest config with @ alias
│   ├── PLAN.md / DECISIONS.md        # Updated docs inside /app
│   │
│   ├── supabase\
│   │   ├── migrations\
│   │   │   ├── 20261130000001_schema.sql    # 9 tables (18-chapter schema)
│   │   │   ├── 20261130000002_rls.sql       # RLS policies (auth.uid() = user_id)
│   │   │   └── 20261130000003_indexes.sql   # 8 indexes
│   │   └── seed\
│   │       ├── chapters.seed.sql            # Seeds 18 chapters (matches schema.sql)
│   │       ├── questions.seed.sql           # Seeds 58 MCQs (matches schema.sql)
│   │       ├── nctb_syllabus.seed.sql       # INCOMPATIBLE with schema.sql (targets papers table & paper_id)
│   │       └── plans.seed.sql               # INCOMPATIBLE with schema.sql (targets plans table)
│   │
│   └── src\
│       ├── middleware.ts                    # Calls updateSession() on all non-static routes
│       ├── ai\                              # AiProvider interface, GroqAdapter, FallbackAdapter, factory + test
│       ├── content\                         # chapters.ts (18), nctbSyllabus.ts (24), questionsBank (58), validator
│       ├── engine\                          # classifier.ts, patternCatalog.ts, reportAggregator.ts, topicMastery.ts + tests
│       ├── notes\                           # 7 note box builders + noteCompiler.ts + tests (not wired to UI)
│       ├── retake\                          # retakeGenerator.ts + test (not wired to UI)
│       ├── lib\
│       │   ├── constants.ts                 # Pattern colors, MEDICAL_COLLEGES, SLOW_THRESHOLD_MS, penalty
│       │   ├── utils.ts                     # cn(), toBanglaNumber(), formatDurationBn(), formatScoreBn()
│       │   ├── examStore.ts                 # [UNCOMMITTED] localStorage store for exams & living notes
│       │   ├── queue\noteJobQueue.ts        # Unused in-memory job queue stub
│       │   └── supabase\                    # client.ts, server.ts, middleware.ts (placeholder URLs)
│       ├── components\                      # Header.tsx, StudentShell.tsx, AiTutorModal.tsx
│       ├── features\
│       │   ├── landing\components\          # 10 landing page sections/visuals
│       │   ├── exam\                        # ExamRunner.tsx, ExamHeader.tsx, QuestionCard.tsx, unused useTelemetry.ts
│       │   ├── admin\components\            # AdminHeader.tsx, AdminOverview.tsx, QuestionImporter.tsx, ReviewQueue.tsx
│       │   └── tracker\ExamDateTracker.tsx  # MBBS/BDS/AFMC countdown widget
│       └── app\                             # NEXT.JS APP ROUTER ENDPOINTS
│           ├── page.tsx                     # Public landing page (/)
│           ├── layout.tsx / globals.css     # Root layout & CSS
│           ├── login\page.tsx               # Login/Signup UI (/login)
│           ├── start\page.tsx               # Onboarding UI (/start)
│           ├── chapters\page.tsx            # Chapter selection hub (/chapters)
│           ├── exam\[examId]\page.tsx       # Exam runner page (/exam/[examId]?chapterId=...)
│           ├── report\[examId]\page.tsx     # Pattern report page (/report/[examId]?chapterId=...)
│           ├── notes\[chapterId]\page.tsx   # Living notes page (/notes/[chapterId])
│           ├── retake\[chapterId]\page.tsx  # Adaptive retake page (/retake/[chapterId])
│           ├── progress\page.tsx            # Progress dashboard (/progress - mock data)
│           ├── settings\page.tsx            # Settings UI (/settings - local state only)
│           ├── api\ai\tutor\route.ts        # AI explanation endpoint (POST /api/ai/tutor)
│           └── (admin)\admin\               # /admin, /admin/import, /admin/review, /admin/syllabus
│
├── legacy\                                  # READ-ONLY ARCHIVE OF OLD SYSTEM
│   ├── colab\admitiq_qwen3_8b_qlora_colab.ipynb
│   └── medha-out\                           # Old Express+SQLite app + adaptive-biology-notes prototype
│
└── medha-out\                               # Empty leftover dir containing 0-byte index.html (gitignored)
```

### Main Entry Points
- **Web App Entry:** `app/src/app/layout.tsx` -> `app/src/app/page.tsx` (`/`)
- **Middleware Entry:** `app/src/middleware.ts`
- **Student Flow Entry:** `/chapters` (`app/src/app/chapters/page.tsx`) -> `/exam/[examId]` (`app/src/app/exam/[examId]/page.tsx`)
- **Server API Entry:** `POST /api/ai/tutor` (`app/src/app/api/ai/tutor/route.ts`)
- **Pure Logic / Test Entry:** `app/vitest.config.ts` (`npx vitest run` runs all 8 `.test.ts` suites)

---

## 5. Technical Architecture

### How Components Communicate
Currently, `/app` operates **almost entirely client-side / static-bundle**, with one Next.js API route for AI explanations:
1. **Static Question Loading:** Chapter lists (`nctbSyllabus.ts` / `chapters.ts`) and 58 MCQs (`questionsBank.ts`) are bundled directly into Next.js server/client code. No database queries occur at runtime.
2. **Exam & Telemetry Flow:**
   - `/chapters` links to `/exam/ch_<id>_<ts>?chapterId=<id>`.
   - `ExamRunner.tsx` tracks per-question start timestamps, option clicks, switches, and skips inside React refs/state (`attemptsTelemetryRef`).
   - On submission, `ExamRunner` runs `classifyAttempt()` (pure TypeScript) per question and `aggregateExamReport()`.
   - Results are stored only in browser **`localStorage`**:
     - `admitiq_report_<examId>`: JSON of `ExamReportSummary` (read by `/report/[examId]`).
     - `admitiq_exams`: Array of `StoredExam` via `examStore.ts`.
     - `admitiq_living_notes`: Array of `StoredLivingNote` evolved by `evolveLivingNote()` via `examStore.ts` (read by `/notes/[chapterId]`).
3. **AI Tutor Communication:**
   - When the user clicks **"কেন ভুল হলো? (AI ব্যাখ্যা)"** on `/report/[examId]`, `AiTutorModal.tsx` sends a `POST` request to `/api/ai/tutor`.
   - `route.ts` validates the JSON body with Zod, applies an in-memory per-IP rate limit (20/min), and calls `getAiProvider()`:
     - If `process.env.GROQ_API_KEY` exists: `GroqAdapter` calls `https://api.groq.com/openai/v1/chat/completions` using `process.env.QWEN_MODEL || "qwen-2.5-32b"` with a 4.5s `AbortController` timeout, falling back to `FallbackAdapter` on any HTTP/parse/network error.
     - If `GROQ_API_KEY` is missing: `FallbackAdapter` immediately generates deterministic Bangla feedback using the passed options and explanation.
4. **Database / External Services:**
   - **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`) is invoked **only** in `app/src/middleware.ts` -> `updateSession()`, which refreshes auth cookies via `supabase.auth.getUser()`. If Supabase env vars are missing, it falls back to `https://placeholder-project.supabase.co`.

### Environment Variables (`/app/.env.example`)
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL (currently unused in app queries, used in middleware)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon public key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase admin service role key (server-side only; currently unused)
- `GROQ_API_KEY` — Groq API key (optional; server-side only)
- `QWEN_MODEL` — Model name for Groq (`.env.example` specifies `qwen/qwen3.8-27b`; `groqAdapter.ts` defaults to `qwen-2.5-32b`)
- `MIN_APPROVED_QUESTIONS_PER_CHAPTER` — Defined in `.env.example` as `30` (currently **ignored** by code; components hardcode `3` or `30`)
- `SLOW_THRESHOLD_MS` — Defined in `.env.example` as `6000` (currently **ignored**; `classifier.ts` defaults to `6000`)
- `NEXT_PUBLIC_SITE_URL` — Base URL (`http://localhost:3000`)

---

## 6. Current Project Status

### Verification Checks Run During Inspection
- **Vitest (`npx vitest run` in `/app`):** **PASSED** — 8 test files, 26/26 tests passed (`3.79s`).
- **TypeScript (`npx tsc --noEmit --incremental false` in `/app`):** **PASSED** — 0 errors.
- **Production Build (`npx next build` in `/app`):** **PASSED** — Compiled and generated all 14 static/dynamic routes (`105 kB` shared first-load JS).
- **ESLint (`npm run lint` in `/app`):** **NOT CONFIGURED** — prompts interactively to initialize ESLint because no ESLint config file exists.

### Status Breakdown

| Area | Status | Notes |
|---|---|---|
| Landing Page (`/`) | **Working (Static/Partial)** | Renders cleanly; pricing waitlist modal does not persist emails anywhere. |
| Chapter Hub (`/chapters`) | **Working (Buggy Mapping)** | Chapters 1–18 unlock (`MIN_APPROVED = 3`); chapters 19–24 stay locked (`0/3`). Suffers from chapter ID mismatch & frozen `Date.now()` links in static build. |
| CBT Exam Runner (`/exam/[examId]`) | **Working (Buggy Timing/IDs)** | Can take exams, skip, use Hall Pressure mode, and save results to `localStorage`. |
| Exam Report (`/report/[examId]`) | **Working (Partial)** | Score, Pattern Map, and 3 Bangla sentences work from `localStorage`. AI Tutor receives dummy placeholders instead of real question/option text. |
| Living Notes (`/notes/[chapterId]`) | **Partially Implemented** | Reads real `examStore.ts` data, but misses several pattern types (`knowledge_gap`, `exam_strategy`, `slow_recall` on correct answers) and uses mismatched chapter IDs. |
| Smart Retake (`/retake/[chapterId]`) | **Partially Implemented** | Loads static first 5 questions instead of prioritizing weak topics from `examStore` / `retakeGenerator.ts`; does not pass `isRetake={true}`. |
| Progress (`/progress`) | **Mock / Hardcoded** | Shows fake numbers (`4` exams, `78%`, `5.2s`, static bars). |
| Auth (`/login`, `/start`), `/settings` | **UI Stubs Only** | No Supabase auth, no session enforcement, no persistent user profile, language toggle has no effect. |
| Admin (`/admin/*`) | **UI Stubs / Unprotected** | No authentication or role guard; importer and review queue do not persist anything. |
| Supabase DB & RLS | **Incomplete / Conflicting** | Migrations have 9 tables (`18` chapters); newer seed SQL assumes 16 tables (`papers`, `plans`, etc.). Zero runtime integration. |

### Specific Bugs, Errors, and Technical Debt Found in Code
1. **Critical Chapter ID Mismatch (`nctbSyllabus.ts` vs `chapters.ts` / `questionsBank.ts`):**
   - `/chapters` (`nctbSyllabus.ts`) uses **24-chapter IDs (`1..24`)**, where Botany Ch 5 = `id: 5` (Algae & Fungi), Ch 6 = `id: 6` (Bryophyta), Ch 7 = `id: 7` (Gymnosperms), and Zoology Ch 1–12 = `id: 13..24`.
   - However, `exam/[examId]/page.tsx`, `notes/[chapterId]/page.tsx`, `retake/[chapterId]/page.tsx`, `progress/page.tsx`, AND `QUESTIONS_BANK` use **`chapters.ts` (`1..18`)**, where `id: 5` is Botany Ch 7, `id: 7` is Botany Ch 9, and `id: 13` is Zoology Ch 4! Clicking many unlocked chapters on `/chapters` therefore opens the **wrong chapter title and wrong questions**, and chapters `19..24` would silently fall back to Chapter 1.
2. **Static `Date.now()` Link Bug (`app/src/app/chapters/page.tsx`):**
   - Next.js prerenders `/chapters` as a static page (`○`). Using `Date.now()` inside JSX (`href={/exam/ch_${ch.id}_${Date.now()}...}`) freezes a single build-time timestamp into the HTML in production (`next start`), causing repeated exams on the same chapter to reuse and overwrite the same `examId` in `localStorage`.
3. **Report Page Sends Placeholder Question Data to AI Tutor (`app/src/app/report/[examId]/page.tsx` lines 171–180):**
   - Passes hardcoded `questionText="অধ্যায় ... প্রশ্ন #..."`, `options={["বিকল্প ১", "বিকল্প ২", "বিকল্প ৩", "বিকল্প ৪"]}`, `studentChoiceIndex={0}`, `correctChoiceIndex={1}`, and generic `explanation`, so both Groq and the offline fallback explain fake placeholders instead of the real MCQ.
4. **`AiTutorModal.tsx` Side-Effect in Render & Stale Modal Cache (`app/src/components/AiTutorModal.tsx` lines 62–64):**
   - Calls `fetchExplanation()` directly during React render (not inside `useEffect`), and never clears `data` when `questionText` changes between clicked Pattern Map tiles.
5. **Notes Display Gaps (`app/src/app/notes/[chapterId]/page.tsx` & `app/src/lib/examStore.ts`):**
   - `evolveLivingNote()` only adds `!att.isCorrect` attempts to `weakTopics`, meaning Signal 1 (`slow_recall`, where `isCorrect === true`) and Signal 3 (`option_confusion`, where `isCorrect === true`) are **never** stored in `weakTopics` — so the Slow Recall section in `notes/[chapterId]/page.tsx` can never receive items from `examStore.ts`.
   - Meanwhile, `knowledge_gap` (skipped/unanswered wrong items) and `exam_strategy` signals have **no UI section** rendered in `notes/[chapterId]/page.tsx`, and `firstTimeMistakes` is declared on line 80 but unused.
6. **Telemetry Calculation Flaws in `ExamRunner.tsx`:**
   - Every option click executes `currentTelem.timeMs += timeSpent`, where `timeSpent = now - questionStartTimeRef.current` (total time on question so far). Switching between options on the same question **double/triple-counts** elapsed time (e.g., clicking at 4s then switching at 6s records `10,000ms`), prematurely triggering `slow_recall` (>6000ms).
   - `returnedAfterSkip` is never set to `true` when returning to a skipped question, making Signals 5 & 6 (`exam_strategy`, skip-then-wrong) unreachable in live exams.
   - `reportAggregator.ts` clamps `netScore` via `Math.max(0, ...)` (line 87), hiding negative net scores even if a student scores below 0 due to `-0.25` penalties.
7. **Broken SQL Migrations vs. Seeds:** `nctb_syllabus.seed.sql` and `plans.seed.sql` reference tables (`papers`, `plans`) and columns (`paper_id`, `min_approved_required`) that do not exist in `20261130000001_schema.sql`.
8. **Outdated `ExamDateTracker` Dates:** All 3 dates (`2026-02-13`, `2026-02-27`, `2026-03-06`) are in the past relative to Nov 2026.

---

## 7. Setup and Execution

### Installation Commands
Inside the active Next.js app directory (`/app`):
```powershell
cd c:\Projects\medha-fixed\app
npm install
```
*(Note: `app\node_modules` is already installed on disk. Note that root `c:\Projects\medha-fixed` does NOT have a `package.json`; all commands must run inside `app\` or with `--prefix app`.)*

### Environment Configuration
Create `app\.env.local` (never commit `.env.local`) based on `app\.env.example`:
```env
# Required only once Supabase Auth & DB queries are wired up:
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Optional AI Tutor (app works offline without this via FallbackAdapter):
GROQ_API_KEY=your_groq_api_key_here
QWEN_MODEL=qwen/qwen3.8-27b

# App configuration
MIN_APPROVED_QUESTIONS_PER_CHAPTER=30
SLOW_THRESHOLD_MS=6000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
*External configs needed for full production:* A Supabase project (with fixed migrations + Auth providers) and an optional Groq API key. **Right now, the app runs locally with NO `.env.local` file and NO API keys.**

### Running Locally & Testing
```powershell
cd c:\Projects\medha-fixed\app

# Development server (http://localhost:3000)
npm run dev

# Run unit & workflow tests (Vitest)
npm run test

# TypeScript strict check
npm run typecheck
```

### Build & Production Start / Deployment
```powershell
cd c:\Projects\medha-fixed\app
npm run build
npm run start
```
For deployment (e.g., **Vercel**):
- Set **Root Directory** to `app` (CRITICAL: deploying repo root will fail because `package.json` is in `app/`).
- Set production environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, optional `GROQ_API_KEY`, `QWEN_MODEL`, `NEXT_PUBLIC_SITE_URL`) in Vercel project settings before deploying.

---

## 8. Remaining Work

### Essential Tasks (Required for a Working Launchable Product)
1. **Unify Syllabus IDs (18 vs. 24 Chapters):** Update `chapters.ts` or migrate all references (`exam/[examId]`, `notes/[chapterId]`, `retake/[chapterId]`, `progress`, `QUESTIONS_BANK`, SQL seeds) to a single canonical 24-chapter ID mapping (`NCTB_CHAPTERS`).
2. **Finish `examStore.ts` Wiring (or Migrate to Supabase DB):**
   - Rewrite `app/src/app/retake/[chapterId]/page.tsx` to read `getLivingNote(chapterId)`, prioritize weak topics (using `generateSmartRetakeExam()` or `examStore` weak topics), and pass `isRetake={true}` to `ExamRunner`.
   - Rewrite `app/src/app/progress/page.tsx` to compute real stats from `getAllExams()` and `getChapterStats()` instead of hardcoded numbers.
   - Update `app/src/app/report/[examId]/page.tsx` to pass real question/option/choice/explanation data from `getExamById(examId)` into `AiTutorModal`, and fix `AiTutorModal` state reset / `useEffect`.
   - Fix `ExamRunner.tsx` cumulative `timeMs` bug, `returnedAfterSkip` tracking, and `chapters/page.tsx` static `Date.now()` link generation.
   - Capture `slow_recall`, `option_confusion`, `knowledge_gap`, and `exam_strategy` cleanly in `examStore.ts` and render all boxes in `/notes/[chapterId]`.
3. **Implement Real Supabase Authentication & Route Protection:**
   - Wire `login/page.tsx`, `start/page.tsx`, and `settings/page.tsx` to Supabase Auth and `profiles` table.
   - Enforce auth redirects in `middleware.ts` for student routes and strict `role = 'admin'` checks on `/admin/*` and `/api/ai/tutor`.
4. **Reconcile Supabase Migrations & Seeds:**
   - Add missing migrations for the 16-table schema (`papers`, `topics`, `note_jobs`, `topic_mastery`, `plans`, `subscriptions`, `waitlist`, `audit_log`, question `status`, chapter `min_approved_required`) OR align seed files to match `schema.sql`, then execute and test against a real Supabase database.
5. **Expand Question Bank & Wire Admin Persistence:**
   - Current bank has only 58 questions (3–5 per chapter across 18 chapters; 0 in chapters 19–24). Add real reviewed NCTB questions or wire `/admin/import` and `/admin/review` to Supabase so admins can import, review, and approve questions persistently.
6. **Connect Pricing Waitlist & Configure ESLint / CI / E2E:**
   - Wire `PricingWaitlistSection.tsx` modal to a backend API saving into `waitlist` table.
   - Add ESLint config so `npm run lint` passes non-interactively, and add Playwright E2E tests + GitHub Actions CI if planned.

### Optional Improvements
- **Bangla / English Language Toggle:** Currently a static button in `/settings`; implement i18n dictionary switching if bilingual UI is still desired.
- **Wire `topicMastery.ts` & `noteCompiler.ts` + AI Note Polish:** Connect `noteCompiler.ts` and `updateTopicMastery()` directly to backend persistence, and optionally add server-side AI note refinement.
- **Update `ExamDateTracker.tsx`:** Update dates for the next MBBS/BDS/AFMC cycle (2026–2027/2027–2028) or allow student-editable/DB-backed dates.
- **Clean up Repository:** Sync or remove duplicate `PLAN.md`/`DECISIONS.md` copies, remove empty root `medha-out/`, update root `README.md`, and clean unused `useTelemetry.ts` / `noteJobQueue.ts` or wire them in.

---

## 9. Important Warnings

1. **EXPOSED SECRET KEY ON DISK (`legacy/medha-out/.env`):**
   - Inspection confirmed `legacy/medha-out/.env` exists on disk and contains a real, non-placeholder `GROQ_API_KEY` (56 characters). While it is currently ignored by `.gitignore` (not tracked in current git commits), **if you zip this folder to share with external tools or collaborators, that `.env` file and API key can be leaked**.
   - **Action needed:** Revoke/rotate this Groq API key immediately in your Groq console and delete `legacy/medha-out/.env`.
2. **Legacy SQLite Database in Git History (`medha-out/data/admitiq.db`):**
   - Although `*.db` is now in `.gitignore`, earlier commits in git history (`606fba4`–`fcc94b2`) committed the SQLite database file, keeping it inside `.git` history if pushed publicly.
3. **Production Deployment Blocker — Supabase Placeholder Loop in Middleware (`app/src/lib/supabase/middleware.ts`):**
   - `middleware.ts` runs on nearly every request and calls `supabase.auth.getUser()`. If `NEXT_PUBLIC_SUPABASE_URL` is not configured, it falls back to `https://placeholder-project.supabase.co`. In production/serverless deployment, making a network call to a non-existent placeholder domain on every page request can cause slow timeouts or SSR/Edge errors.
4. **Completely Unprotected Admin Console & AI Endpoint:**
   - Anyone can currently visit `/admin`, `/admin/import`, `/admin/review`, and `/admin/syllabus` with zero login or role check.
   - `/api/ai/tutor` has no user session authentication (only an in-memory per-IP rate limit that resets on serverless cold starts and can be bypassed behind proxies or multiple instances).
5. **Groq Model Name Discrepancy:**
   - `app/.env.example` sets `QWEN_MODEL=qwen/qwen3.8-27b`, while `app/src/ai/groqAdapter.ts` defaults to `qwen-2.5-32b`. Before enabling `GROQ_API_KEY` in production, verify which Qwen model ID is actively supported on your Groq account (otherwise `GroqAdapter` will silently fail over to `FallbackAdapter`).
6. **Git State & Unpushed Commits:**
   - Local `main` is **11 commits ahead** of `origin/main` plus 4 uncommitted files. Two copies of `PLAN.md` and `DECISIONS.md` exist (root vs. `app/`), and modified working-tree files trigger Git CRLF/LF line-ending warnings on Windows.
7. **Deployment Path Gotcha:**
   - Deploying the repository root directly will fail because Next.js lives in `/app`, not the repo root. Also `legacy/medha-out/adaptive-biology-notes/package.json` specifies `"typescript": "^7.0.2"` (non-standard version) if anyone ever tries installing inside `/legacy`.

---

## 10. Final Handover Summary

### Concise Project Explanation
**AdmitIQ** is an HSC Biology exam-prep platform for Bangladesh MBBS aspirants built around **behavioral diagnostics**: instead of just scoring right/wrong MCQs, it tracks speed, hesitation (option switching), skips, and overconfident errors, turning those patterns into color-coded reports, evolving personal study notes, and targeted retake exams—all designed to work offline without mandatory AI keys.

### Current Stage
The project is in a **transitional post-rebuild MVP / prototype stage** inside `/app`:
- **Done:** Design system, landing site UI, 58 verified MCQs, pure TypeScript 10-signal engine & unit tests (26/26 passing), production Next.js build passing, AI Tutor API with offline fallback, and an initial `localStorage` persistence patch (`examStore.ts`).
- **Mid-flight / Incomplete:** Database integration (Supabase is not connected and migrations conflict with new seed SQL), authentication/admin security, retake/progress/AI-modal wiring to `examStore.ts`, chapter ID alignment (18 vs. 24 chapters), and full question content (`58` total vs. `720` needed for 30/chapter across 24 chapters).

### Most Important Files to Understand
1. `app/src/engine/classifier.ts` — Core 10-signal behavioral classification engine.
2. `app/src/engine/reportAggregator.ts` — Net score calculation, pattern tiles, and 3-sentence Bangla summary.
3. `app/src/features/exam/components/ExamRunner.tsx` — Exam execution, timer/pressure mode, telemetry collection, and submission flow.
4. `app/src/lib/examStore.ts` — Newly added `localStorage` persistence & living note evolution store.
5. `app/src/app/notes/[chapterId]/page.tsx` — Rewritten living notes reader consuming `examStore.ts`.
6. `app/src/content/chapters.ts` vs `app/src/content/nctbSyllabus.ts` & `app/src/content/questionsBank.ts` — Source of the 18-vs-24 chapter ID mismatch and the 58-question bank.
7. `app/src/ai/groqAdapter.ts` & `app/src/app/api/ai/tutor/route.ts` — Server-side AI tutor integration & deterministic fallback.
8. `app/supabase/migrations/20261130000001_schema.sql` vs `app/supabase/seed/nctb_syllabus.seed.sql` — Database schema vs. incompatible seed files.

### Next 5 Recommended Development Tasks (In Priority Order)
1. **Fix Security Immediately (10 min):** Revoke/rotate the exposed `GROQ_API_KEY` from `legacy/medha-out/.env` and delete that `.env` file; keep `legacy/` out of shared ZIPs with secrets.
2. **Fix the 18-vs-24 Chapter ID Mismatch & Static Exam Link Bug:** Standardize all pages and `QUESTIONS_BANK` onto the 24-chapter `NCTB_CHAPTERS` IDs (or explicitly separate mapped chapters), and move exam ID creation into a client handler instead of SSR/static `Date.now()` in `chapters/page.tsx`.
3. **Finish Wiring `examStore.ts` Across Student Flows:** Update `retake/[chapterId]/page.tsx` (prioritize weak topics + pass `isRetake={true}`), `progress/page.tsx` (real stats instead of fake `78%`), `report/[examId]/page.tsx` (real question/options for `AiTutorModal`), and fix `ExamRunner.tsx` telemetry (`timeMs` double-counting & `returnedAfterSkip`).
4. **Reconcile & Connect Supabase Schema, Auth, and Admin Guard:** Align `supabase/migrations/*` with the 24-chapter syllabus and missing tables, skip placeholder calls in `middleware.ts` when env vars aren't configured, and implement real login + role-based protection for `/admin/*`.
5. **Expand & Persist Verified Question Bank:** Populate real approved NCTB MCQs across all 24 chapters (especially Zoology Ch 7–12 and Botany Ch 5–6/12 which currently have 0 questions) and connect `/admin/import` & `/admin/review` to Postgres.
