import {
  StoredAttempt,
  StoredExam,
  StoredExamNoteEntry,
  getExamNotes,
  getExamsByChapter,
  getPreviousTopicAttempt,
  updateExamNoteEntry,
} from "./examStore";

export function selectVisibleNoteExams(chapterId: number): StoredExam[] {
  const rawExams = getExamsByChapter(chapterId).filter(
    (ex) => Array.isArray(ex.attempts) && ex.attempts.length > 0
  );
  const notedExams = rawExams.filter((ex) =>
    getExamNotes(ex.examId).some(
      (n) => (n.status === "ready" && n.note !== null) || n.status === "pending"
    )
  );
  return notedExams.length > 0 ? notedExams : rawExams.slice(-1);
}
import { NotePromptInput } from "@/notes/systemPrompt";

const inFlightExamJobs = new Map<string, Promise<void>>();

export function buildNotePromptInput(
  exam: StoredExam,
  attempt: StoredAttempt,
  questionNumber: number
): NotePromptInput {
  let previousQuestionText: string | null = null;
  let previousStudentAnswer: string | null = null;

  if (attempt.signalNumber === 10) {
    const prev = getPreviousTopicAttempt(exam.chapterId, attempt.topic, exam.examId);
    if (prev) {
      previousQuestionText = prev.questionText;
      previousStudentAnswer = prev.studentAnswerText;
    }
  }

  return {
    questionId: attempt.questionId,
    questionNumber,
    chapterId: exam.chapterId,
    topic: attempt.topic,
    questionText: attempt.questionText,
    options: attempt.options,
    correctIndex: attempt.correctIndex,
    explanation: attempt.explanation,
    trapAnalysis: attempt.trapAnalysis,
    firstChoice: attempt.firstChoice,
    finalChoice: attempt.finalChoice,
    switches: attempt.switches,
    skipped: attempt.skipped,
    returnedAfterSkip: attempt.returnedAfterSkip,
    timeMs: attempt.timeMs,
    examAvgTimeMs: attempt.examAvgTimeMs,
    previousExamCorrect: attempt.previousExamCorrect,
    previousQuestionText,
    previousStudentAnswer,
    signalNumber: attempt.signalNumber,
    patternCode: attempt.patternCode,
    confusedOptionPair: attempt.confusedOptionPair,
  };
}

async function generateBatch(
  examId: string,
  batchItems: NotePromptInput[],
  onProgress?: (entries: StoredExamNoteEntry[]) => void
) {
  try {
    const res = await fetch("/api/notes/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examId, items: batchItems }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      const errMsg = errJson.error || `সার্ভার ত্রুটি (${res.status})`;
      let latest = getExamNotes(examId);
      for (const item of batchItems) {
        latest = updateExamNoteEntry(examId, item.questionId, {
          status: "failed",
          note: null,
          error: errMsg,
        });
      }
      onProgress?.(latest);
      return;
    }

    const json = await res.json();
    const outcomes = Array.isArray(json.results) ? json.results : [];
    let latest = getExamNotes(examId);
    for (const out of outcomes) {
      latest = updateExamNoteEntry(examId, out.questionId, {
        status: out.status,
        note: out.note ?? null,
        error: out.error,
      });
    }
    onProgress?.(latest);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "নেটওয়ার্ক সমস্যা";
    let latest = getExamNotes(examId);
    for (const item of batchItems) {
      latest = updateExamNoteEntry(examId, item.questionId, {
        status: "failed",
        note: null,
        error: errMsg,
      });
    }
    onProgress?.(latest);
  }
}

export function generatePendingNotesForExam(
  exam: StoredExam,
  onProgress?: (entries: StoredExamNoteEntry[]) => void
): Promise<void> {
  const existing = inFlightExamJobs.get(exam.examId);
  if (existing) return existing;

  const job = (async () => {
    const entries = getExamNotes(exam.examId);
    const pendingIds = new Set(
      entries.filter((e) => e.status === "pending").map((e) => e.questionId)
    );
    if (pendingIds.size === 0) return;

    const inputs = exam.attempts
      .map((att, idx) => ({ att, num: idx + 1 }))
      .filter(({ att }) => pendingIds.has(att.questionId))
      .map(({ att, num }) => buildNotePromptInput(exam, att, num));

    const BATCH_SIZE = 3;
    for (let i = 0; i < inputs.length; i += BATCH_SIZE) {
      await generateBatch(exam.examId, inputs.slice(i, i + BATCH_SIZE), onProgress);
    }
  })().finally(() => {
    inFlightExamJobs.delete(exam.examId);
  });

  inFlightExamJobs.set(exam.examId, job);
  return job;
}

export async function retrySingleNote(
  exam: StoredExam,
  questionId: string,
  onProgress?: (entries: StoredExamNoteEntry[]) => void
): Promise<void> {
  const idx = exam.attempts.findIndex((a) => a.questionId === questionId);
  if (idx < 0) return;

  const resetEntries = updateExamNoteEntry(exam.examId, questionId, {
    status: "pending",
    note: null,
    error: undefined,
  });
  onProgress?.(resetEntries);

  const input = buildNotePromptInput(exam, exam.attempts[idx], idx + 1);
  await generateBatch(exam.examId, [input], onProgress);
}

export async function ensureNotesReadyForExam(
  exam: StoredExam,
  onProgress?: (entries: StoredExamNoteEntry[]) => void
): Promise<StoredExamNoteEntry[]> {
  let entries = getExamNotes(exam.examId);
  for (const entry of entries) {
    if (entry.status === "failed") {
      entries = updateExamNoteEntry(exam.examId, entry.questionId, {
        status: "pending",
        note: null,
        error: undefined,
      });
    }
  }
  if (entries.some((e) => e.status === "pending")) {
    await generatePendingNotesForExam(exam, onProgress);
  }
  return getExamNotes(exam.examId);
}
