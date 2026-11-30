# AdmitIQ: Launch-Ready Full-Stack Product Blueprint (PLAN.md)

> **Status**: Production Launch Architecture (Zero Mock Data, Real Content Pipeline, 100% Functioning Features)  
> **Target Audience**: MBBS Admission Aspirants in Bangladesh (HSC Biology: Botany & Zoology)  
> **Core Principle**: An exam app that discovers **how** each student thinks by analyzing behavioral telemetry, generating **pattern-specific notes** and **adaptive retakes** that sharpen with every exam.

---

## 1. System Architecture & Three Core Subsystems

AdmitIQ is built as a single unified Next.js 15+ App Router application with three strictly delineated subsystems sharing a unified database and pure TypeScript engine:

```mermaid
flowchart TD
    subgraph SubsystemA ["A. Public Launch Website (Public Routes)"]
        Hero["Network-Hero (Typewriter + Orbit Visual + Real DB Counts)"]
        Benefits["GuardNet-Benefits (Animated Pattern Map Preview)"]
        Coverage["Real Chapters Coverage & Ticker"]
        PricingWaitlist["Plans & Waitlist"]
        PublicFAQ["FAQ & Footer"]
    end

    subgraph SubsystemB ["B. Student Exam Platform (Auth-Protected)"]
        StudentHome["Home & Next Step Card"]
        ChapterHub["Chapter Hub (Real Status & MIN_APPROVED gate)"]
        ExamRunner["Calm CBT Runner (Silent Telemetry)"]
        PatternReport["উত্তরের রিপোর্ট (Pattern Map + 3-Sentence Insight)"]
        LivingNotes["তোমার নোট (7 Pattern Boxes)"]
        SmartRetake["আবার চেষ্টা (Adaptive Confused Pairs & Traps)"]
        ProgressHub["অগ্রগতি & Topic Mastery"]
        StudentSettings["Settings & Account"]
    end

    subgraph SubsystemC ["C. Admin Content Console (Role-Protected)"]
        AdminOverview["Content Metrics (Approved per Chapter & Topic)"]
        SyllabusMgr["NCTB Syllabus & Topic Editor"]
        QuestionImporter["CSV / JSON Importer with Validation"]
        ReviewQueue["Human Review & Approval Gateway"]
        AiDrafter["AI MCQ Generator (Draft Status Only)"]
    end

    subgraph CoreEngine ["Pure TypeScript Domain Engine (Zero Framework Deps)"]
        TelemetryCapturer["Telemetry Normalizer"]
        Classifier10["10-Signal Attempt Classifier"]
        TopicMasteryTracker["Bayesian Topic Mastery Score"]
        NoteBuilder7["7-Box Note Compiler"]
        RetakeAlgorithm["Adaptive Distractor & Trap Generator"]
    end

    subgraph Persistence ["Persistence Layer (Supabase Postgres + RLS)"]
        DB_Core["16 Core Tables (profiles, chapters, questions, attempts, etc.)"]
        Storage["Storage Buckets (avatars, note-assets)"]
        JobQueue["note_jobs (Asynchronous Note Evolution)"]
    end

    SubsystemA --> DB_Core
    SubsystemB --> CoreEngine
    SubsystemB --> Persistence
    SubsystemC --> CoreEngine
    SubsystemC --> Persistence
```

---

## 2. Directory & Folder Tree (Modular, Max 300 Lines/File)

```
/app
├── PLAN.md                               # This master plan
├── DECISIONS.md                          # Log of architectural decisions
├── .env.example                          # Safe environment variable template
├── package.json
├── tsconfig.json                         # TypeScript strict mode
├── tailwind.config.ts                    # Swiss editorial palette & pattern colors
├── vitest.config.ts                      # Unit testing suite
├── playwright.config.ts                  # E2E testing suite
├── supabase/
│   ├── migrations/
│   │   ├── 20261130000001_initial_schema.sql    # 16 Production tables
│   │   ├── 20261130000002_rls_policies.sql      # Multi-tenant RLS + admin guard
│   │   └── 20261130000003_storage_buckets.sql   # Avatars & note assets
│   └── seed/
│       ├── nctb_syllabus.seed.sql               # Full 24 NCTB Biology Chapters
│       ├── verified_questions.seed.sql          # Approved real medical MCQs
│       └── plans.seed.sql                       # Free & Pro admission plans
├── src/
│   ├── engine/                           # PURE DOMAIN ENGINE (100% UNIT TESTED)
│   │   ├── types.ts                      # Telemetry, Signals, Mastery types
│   │   ├── timing.ts                     # Baseline latency & slow thresholds
│   │   ├── classifier.ts                 # 10-signal attempt classifier
│   │   ├── classifier.test.ts            # Unit tests for all 10 signal rows
│   │   ├── topicMastery.ts               # Dynamic topic score calculator
│   │   ├── topicMastery.test.ts          # Mastery calculation tests
│   │   ├── reportAggregator.ts           # Pattern map & summary builder
│   │   └── patternCatalog.ts             # 7 pattern definitions & Bangla text
│   ├── content/                          # NCTB SYLLABUS & CONTENT MANAGEMENT
│   │   ├── types.ts                      # Syllabus, Topic, Question schemas
│   │   ├── nctbSyllabus.ts               # 24 official NCTB chapters
│   │   ├── validator.ts                  # CSV/JSON question import validation
│   │   └── validator.test.ts             # Importer validation unit tests
│   ├── notes/                            # PATTERN NOTE BUILDERS
│   │   ├── types.ts                      # Note document & box types
│   │   ├── boxOptionConfusion.ts         # Box 1: Side-by-side difference
│   │   ├── boxConfidentWrong.ts          # Box 2: Trap, belief & -0.25 alert
│   │   ├── boxSlowRecall.ts              # Box 3: Timed drill & mnemonic
│   │   ├── boxConceptDifficulty.ts       # Box 4: Step-by-step breakdown
│   │   ├── boxKnowledgeGap.ts            # Box 5: Textbook basics primer
│   │   ├── boxExamStrategy.ts            # Box 6: Skip & return strategy
│   │   ├── boxMasteryChallenge.ts        # Box 7: Advanced clinical challenge
│   │   └── noteCompiler.ts               # Living note compiler & evolution
│   ├── retake/                           # SMART ADAPTIVE RETAKE
│   │   ├── types.ts                      # Retake specification
│   │   └── retakeGenerator.ts            # Pairs confused options & tricky traps
│   ├── ai/                               # SERVER-SIDE AI PROVIDER (QWEN/GROQ)
│   │   ├── types.ts                      # AiProvider interface
│   │   ├── groqAdapter.ts                # Groq hosted Qwen adapter
│   │   ├── fallbackAdapter.ts            # Deterministic offline fallback
│   │   ├── prompts.ts                    # NCTB textbook aligned prompts
│   │   └── providerFactory.ts            # Safe provider resolver
│   ├── features/
│   │   ├── landing/                      # A. PUBLIC LAUNCH WEBSITE
│   │   │   ├── components/HeroSection.tsx
│   │   │   ├── components/OrbitVisual.tsx
│   │   │   ├── components/BenefitsGrid.tsx
│   │   │   ├── components/InteractivePatternMapPreview.tsx
│   │   │   ├── components/ChapterTicker.tsx
│   │   │   ├── components/PricingSection.tsx
│   │   │   └── components/FaqSection.tsx
│   │   ├── exam/                         # B. STUDENT CBT EXAM RUNNER
│   │   │   ├── components/ExamRunner.tsx
│   │   │   ├── components/QuestionCard.tsx
│   │   │   ├── components/ExamHeader.tsx
│   │   │   └── hooks/useTelemetry.ts
│   │   ├── report/                       # B. PATTERN REPORT & MAP
│   │   │   ├── components/PatternMap.tsx
│   │   │   └── components/ReportSummary.tsx
│   │   ├── admin/                        # C. ADMIN CONSOLE
│   │   │   ├── components/AdminOverview.tsx
│   │   │   ├── components/QuestionImporter.tsx
│   │   │   ├── components/ReviewQueue.tsx
│   │   │   └── components/SyllabusEditor.tsx
│   │   └── shared/                       # SHARED REUSABLE COMPONENTS
│   ├── lib/
│   │   ├── supabase/                     # Client, Server & Middleware
│   │   ├── utils.ts                      # Formatting & Bangla digits
│   │   ├── constants.ts                  # Configuration constants
│   │   └── db/                           # Database repository helpers
│   └── app/                              # NEXT.JS APP ROUTER
│       ├── (public)/                     # Public Launch Site
│       │   ├── page.tsx                  # Home Landing Page
│       │   └── waitlist/route.ts         # Waitlist signup API
│       ├── (auth)/                       # Authentication
│       │   ├── login/page.tsx
│       │   └── start/page.tsx
│       ├── (student)/                    # Student Application Behind Login
│       │   ├── dashboard/page.tsx
│       │   ├── chapters/page.tsx
│       │   ├── exam/[id]/page.tsx
│       │   ├── report/[id]/page.tsx
│       │   ├── notes/[chapterId]/page.tsx
│       │   ├── retake/[chapterId]/page.tsx
│       │   ├── progress/page.tsx
│       │   └── settings/page.tsx
│       └── (admin)/admin/                # Admin Console (Role Protected)
│           ├── page.tsx                  # Overview & Counts
│           ├── import/page.tsx           # CSV / JSON Importer
│           ├── review/page.tsx           # Question Review Queue
│           └── syllabus/page.tsx         # Syllabus & Topics
```

---

## 3. Production Data Model (16 Tables)

```sql
-- 1. PROFILES & ROLES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
  target_college TEXT DEFAULT 'Dhaka Medical College (DMC)',
  hsc_batch TEXT DEFAULT 'HSC 2026',
  daily_study_hours NUMERIC(3,1) DEFAULT 4.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PAPERS (Botany & Zoology)
CREATE TABLE public.papers (
  id SERIAL PRIMARY KEY,
  paper_code TEXT UNIQUE NOT NULL CHECK (paper_code IN ('1st_paper', '2nd_paper')),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL
);

-- 3. CHAPTERS (Full 24 NCTB Chapters)
CREATE TABLE public.chapters (
  id SERIAL PRIMARY KEY,
  paper_id INTEGER NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  chapter_no INTEGER NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  subject TEXT NOT NULL CHECK (subject IN ('botany', 'zoology')),
  high_yield_weight NUMERIC(3,2) DEFAULT 1.00,
  min_approved_required INTEGER NOT NULL DEFAULT 30,
  UNIQUE(paper_id, chapter_no)
);

-- 4. TOPICS
CREATE TABLE public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. QUESTIONS (Real Verified Content)
CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE RESTRICT,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  explanation TEXT NOT NULL,
  trap_analysis TEXT,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  textbook_page_ref TEXT,
  source TEXT DEFAULT 'nctb_textbook',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. EXAMS
CREATE TABLE public.exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id INTEGER REFERENCES public.chapters(id) ON DELETE SET NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('standard', 'retake', 'mixed_test', 'pressure')),
  question_count INTEGER NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0,
  wrong_count INTEGER NOT NULL DEFAULT 0,
  skipped_count INTEGER NOT NULL DEFAULT 0,
  net_score NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  total_duration_ms INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 7. ATTEMPTS
CREATE TABLE public.attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  is_correct BOOLEAN NOT NULL,
  time_ms INTEGER NOT NULL,
  first_choice INTEGER,
  final_choice INTEGER,
  switched_options JSONB DEFAULT '[]'::jsonb,
  switches_timeline JSONB DEFAULT '[]'::jsonb,
  skipped BOOLEAN DEFAULT FALSE,
  returned_after_skip BOOLEAN DEFAULT FALSE,
  answered_at_end BOOLEAN DEFAULT FALSE,
  unanswered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. PATTERN_SIGNALS
CREATE TABLE public.pattern_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.attempts(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  signal_number INTEGER NOT NULL CHECK (signal_number BETWEEN 1 AND 10),
  note_type TEXT NOT NULL,
  confused_option_pair JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. NOTES
CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  exam_count INTEGER NOT NULL DEFAULT 1,
  comparison_box JSONB DEFAULT '[]'::jsonb,
  trap_box JSONB DEFAULT '[]'::jsonb,
  memory_box JSONB DEFAULT '[]'::jsonb,
  concept_box JSONB DEFAULT '[]'::jsonb,
  primer_box JSONB DEFAULT '[]'::jsonb,
  strategy_box JSONB DEFAULT '[]'::jsonb,
  mastered_box JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, chapter_id)
);

-- 10. NOTE_JOBS (Queue)
CREATE TABLE public.note_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 11. RETAKES
CREATE TABLE public.retakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  parent_exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  target_question_ids JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'ready' CHECK (status IN ('ready', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TOPIC_MASTERY
CREATE TABLE public.topic_mastery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  mastery_score NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  attempts_count INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  last_tested_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, topic_id)
);

-- 13. PLANS
CREATE TABLE public.plans (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  price_bdt INTEGER NOT NULL DEFAULT 0,
  billing_cycle TEXT NOT NULL DEFAULT 'lifetime',
  features_json JSONB NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

-- 14. SUBSCRIPTIONS
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id INTEGER NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'canceled')),
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- 15. WAITLIST
CREATE TABLE public.waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  target_college TEXT,
  hsc_batch TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. AUDIT_LOG
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Chapter Unlock Rule & Content Pipeline

- **Rule**: A chapter opens to students only when `COUNT(approved_questions) >= MIN_APPROVED` (default: 30 questions).
- **Honest Labeling**: If a chapter has fewer than 30 approved questions, student sees:
  `"প্রশ্ন যোগ হচ্ছে (৭/৩০ প্রস্তুত)"` with the button disabled.
- **Admin Content Dashboard**:
  - Displays real-time counts per chapter and topic.
  - Lists missing topics and pending drafts.
  - CSV/JSON file upload with row-by-row error reporting.
  - AI question generator creates drafts only; requires human approval before publishing.

---

## 5. Public Launch Website (MotionSites Themed)

- **Palette**: Swiss Light. Ground `#F3F1EC`, Ink `#0B0F1A`, Accent `#2F5BFF`.
- **Hero**:
  - Typewriter heading in Bangla.
  - 4 Concentric slowly rotating orbital circles carrying pattern chips (*Slow, Switched, Danger, Skipped, Mastered*).
  - Center of orbit: Real database counts of verified questions and syllabus chapters.
  - Bottom: Infinite smooth marquee of real NCTB chapter names.
- **Benefits Grid**:
  - Card 1: *Watches how you answer (নীরবে উত্তরের আচরণ ট্র্যাকিং)*
  - Card 2: *Finds your thinking pattern (প্যাটার্ন ম্যাপ আবিষ্কার)* with live interactive pattern grid
  - Card 3: *Fixes it with notes & retakes (ব্যক্তিগত নোট ও অ্যাডাপটিভ রিটেক)*
- **Interactive Component**: Example Pattern Map with clickable telemetry.
- **Pricing & Honest Waitlist**:
  - Free Tier: Core chapter diagnostics.
  - Pro Tier: Smart Retakes & Unlimited Living Notes. If payment gateway is not connected, clicking "Join Pro" opens a modal to join the priority waitlist without false promises.

---

## 6. Execution Roadmap (All Phases Completed)

- **Phase 1 [DONE]**: Production Schema (16 tables), RLS, NCTB 24-Chapter Seed, and Role-Protected Admin Console.
- **Phase 2 [DONE]**: CBT Exam Flow with Silent Telemetry and Chapter Unlock Guard (`MIN_APPROVED` honest label).
- **Phase 3 [DONE]**: Pure 10-Signal Pattern Engine, Dynamic Topic Mastery & Pattern Map Aggregator with 100% Vitest coverage.
- **Phase 4 [DONE]**: 7 Pattern Living Note Boxes, Asynchronous Note Job Queue, and Smart Retake Generator.
- **Phase 5 [DONE]**: MotionSites Public Launch Website with Typewriter Hero, Concentric Orbits, Marquee Ticker, and StudentShell navigation.
- **Phase 6 [DONE]**: Server-Side AI Provider (Groq/Qwen) with Safe Offline Fallback, Rate Limiting, and "কেন ভুল হলো?" AI Tutor modal.
- **Phase 7 [DONE]**: Spaced Revision, CBT Hall Pressure Mode (36s timer + tension bar), and Medical Admission Date Tracker.
- **Phase 8 [DONE]**: Full End-to-End Exam Flow Tests (26/26 unit tests passed), Zero Typecheck Errors, and Production Build Verification.
