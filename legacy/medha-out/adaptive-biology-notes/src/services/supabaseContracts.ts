import type {
  AdaptiveNote,
  AuthenticatedStudentUser,
  ExamDnaSignal,
  NotePatternId,
  NoteStatus,
  StudentExamProfile,
} from '../types/adaptiveNotes';

/**
 * Supabase database table row contracts for seamless future integration
 * with `@supabase/supabase-js` (`profiles`, `exam_dna_reports`,
 * `exam_dna_signals`, `adaptive_notes`, and `note_progress`).
 */
export interface SupabaseProfileRow {
  id: string;
  full_name: string;
  email: string;
  target_exam: string;
  institution: string;
}

export interface SupabaseExamReportRow {
  id: string;
  user_id: string;
  exam_name: string;
  exam_date: string;
  overall_score: number;
  max_score: number;
  avg_time_per_question_sec: number;
}

export interface SupabaseExamSignalRow {
  id: string;
  report_id: string;
  paper: ExamDnaSignal['paper'];
  chapter: string;
  topic: string;
  total_questions: number;
  correct_count: number;
  avg_time_sec: number;
  first_option_changes: number;
  skipped_count: number;
  confident_wrong_count: number;
  repeated_mistake_count: number;
  accuracy_pct: number;
}

export interface SupabaseAdaptiveNoteRow {
  id: string;
  user_id: string;
  pattern_id: NotePatternId;
  pattern_label: string;
  title: string;
  paper: AdaptiveNote['paper'];
  chapter: string;
  topic: string;
  generated_at: string;
  status: NoteStatus;
  reason_summary: string;
  dna_metrics: AdaptiveNote['dnaMetrics'];
  content: AdaptiveNote['content'];
  practice_questions: AdaptiveNote['practiceQuestions'];
}

export interface AuthSessionProvider {
  getCurrentUser(): Promise<AuthenticatedStudentUser | null>;
  onAuthStateChange(
    callback: (user: AuthenticatedStudentUser | null) => void
  ): () => void;
}

export interface AdaptiveNotesRepository {
  getExamProfile(userId: string): Promise<StudentExamProfile | null>;
  getAdaptiveNotes(userId: string): Promise<AdaptiveNote[]>;
  updateNoteStatus(
    userId: string,
    noteId: string,
    status: NoteStatus
  ): Promise<void>;
}
