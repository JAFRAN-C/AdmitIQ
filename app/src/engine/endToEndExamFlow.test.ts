import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { finalizeExamAttempts } from "./examFinalizer";
import { RawAttemptTelemetry } from "./types";
import { QUESTIONS_BANK } from "@/content/questionsBank";
import {
  createMemoryStorageDriver,
  setStorageDriver,
  resetStorageDriver,
  saveExam,
  saveExamNotes,
  getExamById,
  getExamNotes,
  EXAMS_STORAGE_KEY,
  notesStorageKey,
} from "@/lib/examStore";

describe("Full Exam Flow: Telemetry -> All 10 Signals -> Isolated Storage", () => {
  let memoryDriver: ReturnType<typeof createMemoryStorageDriver>;

  beforeEach(() => {
    memoryDriver = createMemoryStorageDriver();
    setStorageDriver(memoryDriver);
  });

  afterEach(() => {
    resetStorageDriver();
  });

  it("classifies one question per signal (1..10), stores all evidence fields, and keeps notes separate", () => {
    const questions = QUESTIONS_BANK.slice(0, 10);
    expect(questions).toHaveLength(10);

    // Pick times whose exact average is 6000ms -> slow threshold = 9000ms (> 9000ms is slow)
    const telemetryByIndex: Record<number, RawAttemptTelemetry> = {
      // 0: Signal 1 (slow_recall): slow (>9000) + correct
      0: {
        questionId: questions[0].id,
        timeMs: 12000,
        firstChoice: questions[0].correctIndex,
        finalChoice: questions[0].correctIndex,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: true,
      },
      // 1: Signal 2 (concept_difficulty): slow (>9000) + wrong
      1: {
        questionId: questions[1].id,
        timeMs: 12000,
        firstChoice: 0,
        finalChoice: 0,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: false,
      },
      // 2: Signal 3 (option_confusion): switched + correct
      2: {
        questionId: questions[2].id,
        timeMs: 6000,
        firstChoice: (questions[2].correctIndex + 1) % 4,
        finalChoice: questions[2].correctIndex,
        switches: [{ from: (questions[2].correctIndex + 1) % 4, to: questions[2].correctIndex, atMs: 3000 }],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: true,
      },
      // 3: Signal 4 (concept_difficulty): switched + wrong
      3: {
        questionId: questions[3].id,
        timeMs: 6000,
        firstChoice: 0,
        finalChoice: (questions[3].correctIndex + 1) % 4,
        switches: [{ from: 0, to: (questions[3].correctIndex + 1) % 4, atMs: 4000 }],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: false,
      },
      // 4: Signal 5 (exam_strategy): skipped, came back after 4 questions, correct
      4: {
        questionId: questions[4].id,
        timeMs: 5000,
        firstChoice: questions[4].correctIndex,
        finalChoice: questions[4].correctIndex,
        switches: [],
        skipped: true,
        skippedAtSec: 41,
        returnedAfterSkip: true,
        questionsBeforeReturn: 4,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: true,
      },
      // 5: Signal 6 (knowledge_gap): skipped, came back after 3 questions, wrong
      5: {
        questionId: questions[5].id,
        timeMs: 5000,
        firstChoice: (questions[5].correctIndex + 2) % 4,
        finalChoice: (questions[5].correctIndex + 2) % 4,
        switches: [],
        skipped: true,
        skippedAtSec: 55,
        returnedAfterSkip: true,
        questionsBeforeReturn: 3,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: false,
      },
      // 6: Signal 7 (knowledge_gap): skipped / never answered
      6: {
        questionId: questions[6].id,
        timeMs: 4000,
        firstChoice: null,
        finalChoice: null,
        switches: [],
        skipped: true,
        skippedAtSec: 70,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: true,
        isCorrect: false,
      },
      // 7: Signal 8 (confident_wrong): fast, no switch, wrong
      7: {
        questionId: questions[7].id,
        timeMs: 2500,
        firstChoice: (questions[7].correctIndex + 1) % 4,
        finalChoice: (questions[7].correctIndex + 1) % 4,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: false,
      },
      // 8: Signal 9 (mastery_challenge): fast, no switch, correct
      8: {
        questionId: questions[8].id,
        timeMs: 3000,
        firstChoice: questions[8].correctIndex,
        finalChoice: questions[8].correctIndex,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: true,
      },
      // 9: Signal 10 (concept_difficulty): retake wrong where topic was right earlier
      9: {
        questionId: questions[9].id,
        timeMs: 4500,
        firstChoice: (questions[9].correctIndex + 1) % 4,
        finalChoice: (questions[9].correctIndex + 1) % 4,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: false,
        isCorrect: false,
      },
    };

    const previousTopicCorrectMap: Record<string, boolean | null> = {
      [questions[9].topic]: true,
    };

    const { exam, pendingNotes } = finalizeExamAttempts({
      examId: "exam_10_signals",
      chapterId: 1,
      chapterNameBn: "কোষ ও এর গঠন",
      questions,
      telemetryByIndex,
      isRetake: true,
      previousTopicCorrectMap,
    });

    expect(exam.examAvgTimeMs).toBe(6000);
    expect(exam.correctCount).toBe(4); // indices 0, 2, 4, 8
    expect(exam.wrongCount).toBe(5); // indices 1, 3, 5, 7, 9
    expect(exam.unansweredCount).toBe(1); // index 6

    const expectedSignals = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(exam.attempts.map((a) => a.signalNumber)).toEqual(expectedSignals);

    // Save once to exam key & notes key separately
    saveExam(exam);
    saveExamNotes(exam.examId, pendingNotes);

    const savedExam = getExamById(exam.examId);
    expect(savedExam).not.toBeNull();
    expect(savedExam!.attempts).toHaveLength(10);

    // Every required StoredAttempt evidence field is persisted
    const sig5 = savedExam!.attempts[4];
    expect(sig5.skipped).toBe(true);
    expect(sig5.skippedAtSec).toBe(41);
    expect(sig5.returnedAfterSkip).toBe(true);
    expect(sig5.questionsBeforeReturn).toBe(4);
    expect(sig5.patternCode).toBe("exam_strategy");

    const sig8 = savedExam!.attempts[7];
    expect(sig8.isHighRisk).toBe(true);
    expect(sig8.patternCode).toBe("confident_wrong");

    const sig10 = savedExam!.attempts[9];
    expect(sig10.previousExamCorrect).toBe(true);
    expect(sig10.signalNumber).toBe(10);

    // Notes never mixed into exams payload
    const rawExamStorage = memoryDriver.getItem(EXAMS_STORAGE_KEY)!;
    expect(rawExamStorage).not.toContain('"blocks"');
    const savedNotes = getExamNotes(exam.examId);
    expect(savedNotes).toHaveLength(10);
    expect(savedNotes.every((n) => n.status === "pending" && n.note === null)).toBe(true);
    expect(memoryDriver.getItem(notesStorageKey(exam.examId))).not.toBeNull();
  });
});
