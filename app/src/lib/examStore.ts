/**
 * ExamStore: Storage-adapter-backed store keeping exam results and per-question AI notes separate.
 * Exam results live under `admitiq_exams` and are saved once (never recomputed).
 * AI notes live under `admitiq_notes_<examId>` and can transition pending -> ready | failed.
 * The StorageDriver abstraction allows migrating to Supabase tables (exams, attempts, pattern_signals, notes)
 * without changing UI components.
 */

import { NotePatternType, OptionSwitch, SignalNumber } from "@/engine/types";
import { NoteDoc } from "@/notes/blocks";

export interface StoredAttempt {
  questionId: string;
  chapterId: number;
  topic: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  trapAnalysis?: string;
  firstChoice: number | null;
  finalChoice: number | null;
  switches: OptionSwitch[];
  skipped: boolean;
  skippedAtSec: number | null;
  returnedAfterSkip: boolean;
  questionsBeforeReturn: number;
  timeMs: number;
  examAvgTimeMs: number;
  previousExamCorrect: boolean | null;
  signalNumber: SignalNumber;
  patternCode: NotePatternType;
  confusedOptionPair: [number, number] | null;
  isHighRisk: boolean;
}

export interface StoredExam {
  examId: string;
  chapterId: number;
  chapterNameBn: string;
  examType: "standard" | "retake";
  attempts: StoredAttempt[];
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  netScore: number;
  totalDurationMs: number;
  examAvgTimeMs: number;
  completedAt: string;
}

export type NoteGenerationStatus = "pending" | "ready" | "failed";

export interface StoredExamNoteEntry {
  questionId: string;
  questionNumber: number;
  signalNumber: SignalNumber;
  patternCode: NotePatternType;
  status: NoteGenerationStatus;
  note: NoteDoc | null;
  error?: string;
}

export interface PreviousTopicAttemptSnapshot {
  isCorrect: boolean;
  questionText: string;
  studentAnswerText: string | null;
  examId: string;
}

export interface StorageDriver {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export const AUTH_SESSION_STORAGE_KEY = "admitiq_tab_auth_session";
export const LEGACY_PERSISTENT_SESSION_KEY = "admitiq_auth_session";
export const EXAMS_STORAGE_KEY = "admitiq_exams";
export const notesStorageKey = (examId: string) => `admitiq_notes_${examId}`;

function createBrowserWebDriver(
  pickStorage: () => Storage,
  beforeGet?: () => void
): StorageDriver {
  return {
    getItem(key: string) {
      if (typeof window === "undefined") return null;
      try {
        beforeGet?.();
        return pickStorage().getItem(key);
      } catch {
        return null;
      }
    },
    setItem(key: string, value: string) {
      if (typeof window === "undefined") return;
      try {
        pickStorage().setItem(key, value);
      } catch {
        // Ignore storage quota errors cleanly
      }
    },
    removeItem(key: string) {
      if (typeof window === "undefined") return;
      try {
        pickStorage().removeItem(key);
      } catch {
        // Ignore storage errors cleanly
      }
    },
  };
}

const browserStorageDriver = createBrowserWebDriver(() => window.localStorage);
const browserSessionDriver = createBrowserWebDriver(
  () => window.sessionStorage,
  () => window.localStorage.removeItem(LEGACY_PERSISTENT_SESSION_KEY)
);

export function createMemoryStorageDriver(): StorageDriver {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

let activeDriver: StorageDriver = browserStorageDriver;

export function getStorageDriver(): StorageDriver {
  return activeDriver;
}

export function getSessionStorageDriver(): StorageDriver {
  return activeDriver === browserStorageDriver ? browserSessionDriver : activeDriver;
}

export function setStorageDriver(driver: StorageDriver): void {
  activeDriver = driver;
}

export function resetStorageDriver(): void {
  activeDriver = browserStorageDriver;
}

function encodeUserScope(email: string): string {
  const bytes = new TextEncoder().encode(email.trim().toLowerCase());
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function resolveUserPrefix(): string | null {
  const raw = getSessionStorageDriver().getItem(AUTH_SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { email?: string; isDemo?: boolean };
    if (!parsed.email || parsed.isDemo) return null;
    return `admitiq_u_${encodeUserScope(parsed.email)}`;
  } catch {
    return null;
  }
}

export function resolveExamsKey(): string {
  const prefix = resolveUserPrefix();
  return prefix ? `${prefix}_exams` : EXAMS_STORAGE_KEY;
}

export function resolveNotesKey(examId: string): string {
  const prefix = resolveUserPrefix();
  return prefix ? `${prefix}_notes_${examId}` : notesStorageKey(examId);
}

function readJson<T>(key: string, fallback: T): T {
  const raw = activeDriver.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, data: T): void {
  activeDriver.setItem(key, JSON.stringify(data));
}

// ─── Exams Repository (never stores notes) ───

export function getAllExams(): StoredExam[] {
  const raw = readJson<StoredExam[]>(resolveExamsKey(), []);
  return Array.isArray(raw)
    ? raw.filter((e) => e && typeof e.examId === "string" && Array.isArray(e.attempts))
    : [];
}

export function getExamsByChapter(chapterId: number): StoredExam[] {
  return getAllExams().filter((e) => e.chapterId === chapterId);
}

export function getExamById(examId: string): StoredExam | null {
  return getAllExams().find((e) => e.examId === examId) ?? null;
}

export function getLatestExamForChapter(chapterId: number): StoredExam | null {
  const exams = getExamsByChapter(chapterId);
  return exams.length > 0 ? exams[exams.length - 1] : null;
}

export function saveExam(exam: StoredExam): void {
  const all = getAllExams();
  const idx = all.findIndex((e) => e.examId === exam.examId);
  if (idx >= 0) {
    all[idx] = exam;
  } else {
    all.push(exam);
  }
  writeJson(resolveExamsKey(), all);
}

export function getPreviousTopicAttempt(
  chapterId: number,
  topic: string,
  excludeExamId?: string
): PreviousTopicAttemptSnapshot | null {
  const exams = getExamsByChapter(chapterId).filter((e) => e.examId !== excludeExamId);
  for (let i = exams.length - 1; i >= 0; i--) {
    const match = exams[i].attempts.find((a) => a.topic === topic && a.finalChoice !== null);
    if (match) {
      const isCorrect = match.finalChoice === match.correctIndex;
      return {
        isCorrect,
        questionText: match.questionText,
        studentAnswerText: match.finalChoice !== null ? match.options[match.finalChoice] ?? null : null,
        examId: exams[i].examId,
      };
    }
  }
  return null;
}

// ─── Notes Repository (isolated under admitiq_notes_<examId>) ───

export function getExamNotes(examId: string): StoredExamNoteEntry[] {
  return readJson<StoredExamNoteEntry[]>(resolveNotesKey(examId), []);
}

export function saveExamNotes(examId: string, entries: StoredExamNoteEntry[]): void {
  writeJson(resolveNotesKey(examId), entries);
}

export function updateExamNoteEntry(
  examId: string,
  questionId: string,
  patch: Partial<StoredExamNoteEntry>
): StoredExamNoteEntry[] {
  const current = getExamNotes(examId);
  const next = current.map((entry) =>
    entry.questionId === questionId ? { ...entry, ...patch } : entry
  );
  saveExamNotes(examId, next);
  return next;
}

export function getChapterStats(chapterId: number) {
  const exams = getExamsByChapter(chapterId);
  if (exams.length === 0) return null;

  let totalCorrect = 0;
  let totalQuestions = 0;
  let totalTimeMs = 0;

  for (const exam of exams) {
    totalCorrect += exam.correctCount;
    totalQuestions += exam.attempts.length;
    totalTimeMs += exam.totalDurationMs;
  }

  return {
    examCount: exams.length,
    avgAccuracy: totalQuestions > 0 ? totalCorrect / totalQuestions : 0,
    avgTimePerQ: totalQuestions > 0 ? totalTimeMs / totalQuestions : 0,
    totalCorrect,
    totalQuestions,
  };
}
