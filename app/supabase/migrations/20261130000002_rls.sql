-- AdmitIQ Supabase Schema Migration 02: Row Level Security Policies
-- Ensures complete multi-tenant isolation where auth.uid() = user_id.

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pattern_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retakes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_snapshots ENABLE ROW LEVEL SECURITY;

-- 1. CHAPTERS & QUESTIONS: Public read for authenticated users; write denied
CREATE POLICY "Chapters are viewable by all authenticated users"
  ON public.chapters FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Questions are viewable by all authenticated users"
  ON public.questions FOR SELECT
  TO authenticated
  USING (true);

-- 2. PROFILES: Users can view and update only their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- 3. EXAMS: Users can CRUD only their own exams
CREATE POLICY "Users can view own exams"
  ON public.exams FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exams"
  ON public.exams FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own exams"
  ON public.exams FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. ATTEMPTS: Users can view and insert own attempts
CREATE POLICY "Users can view own attempts"
  ON public.attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own attempts"
  ON public.attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 5. PATTERN_SIGNALS: Users can view and insert own signals
CREATE POLICY "Users can view own pattern signals"
  ON public.pattern_signals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own pattern signals"
  ON public.pattern_signals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 6. NOTES: Users can CRUD own notes
CREATE POLICY "Users can view own notes"
  ON public.notes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notes"
  ON public.notes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes"
  ON public.notes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- 7. RETAKES: Users can CRUD own retakes
CREATE POLICY "Users can view own retakes"
  ON public.retakes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own retakes"
  ON public.retakes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own retakes"
  ON public.retakes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- 8. PROGRESS_SNAPSHOTS: Users can view and insert own snapshots
CREATE POLICY "Users can view own progress snapshots"
  ON public.progress_snapshots FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress snapshots"
  ON public.progress_snapshots FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
