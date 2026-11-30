import { Question } from "@/content/types";
import { classifyAttempt } from "./classifier";
import { RawAttemptTelemetry } from "./types";
import {
  StoredAttempt,
  StoredExam,
  StoredExamNoteEntry,
} from "@/lib/examStore";
import { NEGATIVE_MARK_PENALTY } from "@/lib/constants";

export interface FinalizeExamInput {
  examId: string;
  chapterId: number;
  chapterNameBn: string;
  questions: Question[];
  telemetryByIndex: Record<number, RawAttemptTelemetry>;
  isRetake?: boolean;
  previousTopicCorrectMap?: Record<string, boolean | null>;
  completedAt?: string;
}

export interface FinalizedExamResult {
  exam: StoredExam;
  pendingNotes: StoredExamNoteEntry[];
}

export function finalizeExamAttempts(input: FinalizeExamInput): FinalizedExamResult {
  const {
    examId,
    chapterId,
    chapterNameBn,
    questions,
    telemetryByIndex,
    isRetake = false,
    previousTopicCorrectMap = {},
    completedAt = new Date().toISOString(),
  } = input;

  const rawEntries: RawAttemptTelemetry[] = questions.map((q, idx) => {
    const existing = telemetryByIndex[idx];
    const previousExamCorrect = isRetake
      ? (existing?.previousExamCorrect ?? previousTopicCorrectMap[q.topic] ?? null)
      : null;

    if (!existing) {
      return {
        questionId: q.id,
        timeMs: 0,
        firstChoice: null,
        finalChoice: null,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: true,
        isCorrect: false,
        previousExamCorrect,
      };
    }

    const finalChoice = existing.finalChoice;
    const unanswered = existing.unanswered || finalChoice === null || finalChoice === undefined;
    const isCorrect = !unanswered && finalChoice === q.correctIndex;

    return {
      ...existing,
      questionId: q.id,
      unanswered,
      isCorrect,
      previousExamCorrect,
    };
  });

  const totalDurationMs = rawEntries.reduce((sum, item) => sum + Math.max(0, item.timeMs), 0);
  const examAvgTimeMs =
    questions.length > 0 ? Math.round(totalDurationMs / questions.length) : 0;

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const attempts: StoredAttempt[] = questions.map((q, idx) => {
    const raw = rawEntries[idx];
    const signal = classifyAttempt(raw, { examAvgTimeMs, slowMultiplier: 1.5 });

    if (raw.unanswered || raw.finalChoice === null) {
      unansweredCount++;
    } else if (raw.isCorrect) {
      correctCount++;
    } else {
      wrongCount++;
    }

    return {
      questionId: q.id,
      chapterId: q.chapterId,
      topic: q.topic,
      questionText: q.questionText,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      trapAnalysis: q.trapAnalysis,
      firstChoice: raw.firstChoice,
      finalChoice: raw.finalChoice,
      switches: [...raw.switches],
      skipped: raw.skipped,
      skippedAtSec: raw.skippedAtSec,
      returnedAfterSkip: raw.returnedAfterSkip,
      questionsBeforeReturn: raw.questionsBeforeReturn,
      timeMs: raw.timeMs,
      examAvgTimeMs,
      previousExamCorrect: raw.previousExamCorrect ?? null,
      signalNumber: signal.signalNumber,
      patternCode: signal.noteType,
      confusedOptionPair: signal.confusedOptionPair,
      isHighRisk: signal.isHighRisk,
    };
  });

  const netScore = Number((correctCount - wrongCount * NEGATIVE_MARK_PENALTY).toFixed(2));

  const exam: StoredExam = {
    examId,
    chapterId,
    chapterNameBn,
    examType: isRetake ? "retake" : "standard",
    attempts,
    correctCount,
    wrongCount,
    unansweredCount,
    netScore,
    totalDurationMs,
    examAvgTimeMs,
    completedAt,
  };

  // Every question gets one initial pending note job
  const pendingNotes: StoredExamNoteEntry[] = attempts.map((att, idx) => ({
    questionId: att.questionId,
    questionNumber: idx + 1,
    signalNumber: att.signalNumber,
    patternCode: att.patternCode,
    status: "pending",
    note: null,
  }));

  return { exam, pendingNotes };
}
