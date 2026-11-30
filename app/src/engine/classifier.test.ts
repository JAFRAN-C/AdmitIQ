import { describe, it, expect } from "vitest";
import { classifyAttempt } from "./classifier";
import { RawAttemptTelemetry } from "./types";

const baseAttempt: RawAttemptTelemetry = {
  questionId: "q_test",
  timeMs: 4000,
  firstChoice: 0,
  finalChoice: 0,
  switches: [],
  skipped: false,
  skippedAtSec: null,
  returnedAfterSkip: false,
  questionsBeforeReturn: 0,
  answeredAtEnd: false,
  unanswered: false,
  isCorrect: true,
  previousExamCorrect: null,
};

const defaultConfig = { examAvgTimeMs: 4000, slowMultiplier: 1.5 }; // slow > 6000ms

describe("10-Signal Behavioral Classifier", () => {
  it("Signal 1: slow (> 1.5x avg), correct -> slow_recall", () => {
    const res = classifyAttempt(
      { ...baseAttempt, timeMs: 6500, isCorrect: true },
      defaultConfig
    );
    expect(res.signalNumber).toBe(1);
    expect(res.noteType).toBe("slow_recall");
    expect(res.isHighRisk).toBe(false);
  });

  it("Signal 2: slow (> 1.5x avg), wrong -> concept_difficulty", () => {
    const res = classifyAttempt(
      { ...baseAttempt, timeMs: 8200, isCorrect: false },
      defaultConfig
    );
    expect(res.signalNumber).toBe(2);
    expect(res.noteType).toBe("concept_difficulty");
    expect(res.isHighRisk).toBe(false);
  });

  it("Signal 3: switched options, final correct -> option_confusion", () => {
    const res = classifyAttempt(
      {
        ...baseAttempt,
        timeMs: 4500,
        firstChoice: 0,
        finalChoice: 1,
        switches: [{ from: 0, to: 1, atMs: 2500 }],
        isCorrect: true,
      },
      defaultConfig
    );
    expect(res.signalNumber).toBe(3);
    expect(res.noteType).toBe("option_confusion");
    expect(res.confusedOptionPair).toEqual([0, 1]);
  });

  it("Signal 4: switched options, final wrong -> concept_difficulty", () => {
    const res = classifyAttempt(
      {
        ...baseAttempt,
        timeMs: 5000,
        firstChoice: 2,
        finalChoice: 3,
        switches: [{ from: 2, to: 3, atMs: 3100 }],
        isCorrect: false,
      },
      defaultConfig
    );
    expect(res.signalNumber).toBe(4);
    expect(res.noteType).toBe("concept_difficulty");
    expect(res.confusedOptionPair).toEqual([2, 3]);
  });

  it("Signal 5: skipped first, came back later, answered correct -> exam_strategy", () => {
    const res = classifyAttempt(
      {
        ...baseAttempt,
        skipped: true,
        skippedAtSec: 25,
        returnedAfterSkip: true,
        questionsBeforeReturn: 4,
        finalChoice: 2,
        isCorrect: true,
      },
      defaultConfig
    );
    expect(res.signalNumber).toBe(5);
    expect(res.noteType).toBe("exam_strategy");
  });

  it("Signal 6: skipped first, came back later, answered wrong -> knowledge_gap", () => {
    const res = classifyAttempt(
      {
        ...baseAttempt,
        skipped: true,
        skippedAtSec: 30,
        returnedAfterSkip: true,
        questionsBeforeReturn: 6,
        finalChoice: 1,
        isCorrect: false,
      },
      defaultConfig
    );
    expect(res.signalNumber).toBe(6);
    expect(res.noteType).toBe("knowledge_gap");
  });

  it("Signal 7: skipped or unanswered, never answered -> knowledge_gap", () => {
    const res = classifyAttempt(
      {
        ...baseAttempt,
        skipped: true,
        skippedAtSec: 41,
        returnedAfterSkip: false,
        finalChoice: null,
        firstChoice: null,
        unanswered: true,
        isCorrect: false,
      },
      defaultConfig
    );
    expect(res.signalNumber).toBe(7);
    expect(res.noteType).toBe("knowledge_gap");
    expect(res.confusedOptionPair).toBeNull();
  });

  it("Signal 8: fast, no switch, wrong -> confident_wrong (highest risk)", () => {
    const res = classifyAttempt(
      { ...baseAttempt, timeMs: 2500, switches: [], isCorrect: false },
      defaultConfig
    );
    expect(res.signalNumber).toBe(8);
    expect(res.noteType).toBe("confident_wrong");
    expect(res.isHighRisk).toBe(true);
  });

  it("Signal 9: fast, no switch, correct -> mastery_challenge", () => {
    const res = classifyAttempt(
      { ...baseAttempt, timeMs: 3100, switches: [], isCorrect: true },
      defaultConfig
    );
    expect(res.signalNumber).toBe(9);
    expect(res.noteType).toBe("mastery_challenge");
    expect(res.isHighRisk).toBe(false);
  });

  it("Signal 10: retake, right in earlier exam, wrong now -> concept_difficulty", () => {
    const res = classifyAttempt(
      {
        ...baseAttempt,
        timeMs: 3500,
        isCorrect: false,
        previousExamCorrect: true,
      },
      defaultConfig
    );
    expect(res.signalNumber).toBe(10);
    expect(res.noteType).toBe("concept_difficulty");
  });

  it("Relative slow rule: adapts dynamically to student exam average (1.5x)", () => {
    // Student with slow exam average (20s avg -> slow limit is 30s)
    // A 25s question is NOT slow for this exam -> Signal 9 (mastery_challenge)
    const fastRelative = classifyAttempt(
      { ...baseAttempt, timeMs: 25000, isCorrect: true },
      { examAvgTimeMs: 20000 }
    );
    expect(fastRelative.signalNumber).toBe(9);

    // Exactly 1.5x (30,000ms) is not strictly greater -> still Signal 9
    const exactBoundary = classifyAttempt(
      { ...baseAttempt, timeMs: 30000, isCorrect: true },
      { examAvgTimeMs: 20000 }
    );
    expect(exactBoundary.signalNumber).toBe(9);

    // Student with fast exam average (2s avg -> slow limit is 3s)
    // A 3.5s question IS slow relative to their exam -> Signal 1 (slow_recall)
    const slowRelative = classifyAttempt(
      { ...baseAttempt, timeMs: 3500, isCorrect: true },
      { examAvgTimeMs: 2000 }
    );
    expect(slowRelative.signalNumber).toBe(1);
    expect(slowRelative.noteType).toBe("slow_recall");
  });
});
