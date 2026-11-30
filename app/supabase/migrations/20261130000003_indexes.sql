-- AdmitIQ Supabase Schema Migration 03: Performance Indexes

CREATE INDEX IF NOT EXISTS idx_questions_chapter ON public.questions(chapter_id);
CREATE INDEX IF NOT EXISTS idx_exams_user ON public.exams(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_exam ON public.attempts(exam_id);
CREATE INDEX IF NOT EXISTS idx_attempts_user_q ON public.attempts(user_id, question_id);
CREATE INDEX IF NOT EXISTS idx_pattern_signals_exam ON public.pattern_signals(exam_id);
CREATE INDEX IF NOT EXISTS idx_notes_user_chapter ON public.notes(user_id, chapter_id);
CREATE INDEX IF NOT EXISTS idx_retakes_user_status ON public.retakes(user_id, status);
CREATE INDEX IF NOT EXISTS idx_progress_user_chapter ON public.progress_snapshots(user_id, chapter_id, recorded_at DESC);
