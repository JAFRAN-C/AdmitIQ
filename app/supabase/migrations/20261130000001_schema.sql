-- AdmitIQ Supabase Schema Migration 01: Core Tables
-- Covers 9 student-centric tables enforcing complete data ownership.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  target_exam TEXT DEFAULT 'Medical Admission Test (MAT)',
  target_college TEXT DEFAULT 'Dhaka Medical College (DMC)',
  hsc_batch TEXT DEFAULT 'HSC 2026',
  daily_study_hours NUMERIC(3,1) DEFAULT 4.0,
  language_preference TEXT DEFAULT 'bn' CHECK (language_preference IN ('bn', 'en')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CHAPTERS (18 HSC Biology Chapters)
CREATE TABLE IF NOT EXISTS public.chapters (
  id SERIAL PRIMARY KEY,
  paper TEXT NOT NULL CHECK (paper IN ('1st_paper', '2nd_paper')),
  chapter_no INTEGER NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  subject TEXT NOT NULL CHECK (subject IN ('botany', 'zoology')),
  high_yield_weight NUMERIC(3,2) DEFAULT 1.00,
  UNIQUE(paper, chapter_no)
);

-- 3. QUESTIONS
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE RESTRICT,
  topic TEXT NOT NULL,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  explanation TEXT NOT NULL,
  trap_analysis TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. EXAMS
CREATE TABLE IF NOT EXISTS public.exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id INTEGER REFERENCES public.chapters(id) ON DELETE SET NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('standard', 'retake', 'rapid')),
  total_questions INTEGER NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0,
  wrong_count INTEGER NOT NULL DEFAULT 0,
  skipped_count INTEGER NOT NULL DEFAULT 0,
  net_score NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  total_duration_ms INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 5. ATTEMPTS (Silent Telemetry)
CREATE TABLE IF NOT EXISTS public.attempts (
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

-- 6. PATTERN_SIGNALS (10 Behavioral Signals)
CREATE TABLE IF NOT EXISTS public.pattern_signals (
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

-- 7. NOTES (Living Notes per Chapter)
CREATE TABLE IF NOT EXISTS public.notes (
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

-- 8. RETAKES
CREATE TABLE IF NOT EXISTS public.retakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  parent_exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  target_question_ids JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'ready' CHECK (status IN ('ready', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. PROGRESS_SNAPSHOTS
CREATE TABLE IF NOT EXISTS public.progress_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  accuracy_rate NUMERIC(5,2) NOT NULL,
  avg_speed_sec NUMERIC(4,1) NOT NULL,
  total_exams_taken INTEGER NOT NULL,
  mastered_count INTEGER NOT NULL DEFAULT 0,
  danger_count INTEGER NOT NULL DEFAULT 0,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);
