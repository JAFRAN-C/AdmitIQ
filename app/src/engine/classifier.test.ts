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
  returnedAfterSkip: false,
  answeredAtEnd: false,
  unanswered: false,
  isCorrect: true,
};

describe("10-Signal Behavioral Classifier", () => {
  it("Row 1: slow, correct -> slow_recall", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      timeMs: 7500,
      isCorrect: true,
    });
    expect(res.signalNumber).toBe(1);
    expect(res.noteType).toBe("slow_recall");
    expect(res.isHighRisk).toBe(false);
  });

  it("Row 2: slow, wrong -> concept_difficulty", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      timeMs: 8200,
      isCorrect: false,
    });
    expect(res.signalNumber).toBe(2);
    expect(res.noteType).toBe("concept_difficulty");
    expect(res.isHighRisk).toBe(false);
  });

  it("Row 3: switched options, correct -> option_confusion", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      timeMs: 4500,
      firstChoice: 0,
      finalChoice: 1,
      switches: [{ from: 0, to: 1, atMs: 2500 }],
      isCorrect: true,
    });
    expect(res.signalNumber).toBe(3);
    expect(res.noteType).toBe("option_confusion");
    expect(res.confusedOptionPair).toEqual([0, 1]);
    expect(res.isHighRisk).toBe(false);
  });

  it("Row 4: switched options, wrong -> concept_difficulty", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      timeMs: 5000,
      firstChoice: 2,
      finalChoice: 3,
      switches: [{ from: 2, to: 3, atMs: 3100 }],
      isCorrect: false,
    });
    expect(res.signalNumber).toBe(4);
    expect(res.noteType).toBe("concept_difficulty");
    expect(res.confusedOptionPair).toEqual([2, 3]);
  });

  it("Row 5: skipped, returned, correct -> exam_strategy", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      skipped: true,
      returnedAfterSkip: true,
      finalChoice: 2,
      isCorrect: true,
    });
    expect(res.signalNumber).toBe(5);
    expect(res.noteType).toBe("exam_strategy");
  });

  it("Row 6: skipped, returned, wrong -> knowledge_gap", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      skipped: true,
      returnedAfterSkip: true,
      finalChoice: 1,
      isCorrect: false,
    });
    expect(res.signalNumber).toBe(6);
    expect(res.noteType).toBe("knowledge_gap");
  });

  it("Row 7: skipped, never answered -> knowledge_gap", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      skipped: true,
      returnedAfterSkip: false,
      finalChoice: null,
      unanswered: true,
      isCorrect: false,
    });
    expect(res.signalNumber).toBe(7);
    expect(res.noteType).toBe("knowledge_gap");
    expect(res.confusedOptionPair).toBeNull();
  });

  it("Row 8: fast, no switch, wrong -> confident_wrong (highest risk)", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      timeMs: 2500,
      switches: [],
      isCorrect: false,
    });
    expect(res.signalNumber).toBe(8);
    expect(res.noteType).toBe("confident_wrong");
    expect(res.isHighRisk).toBe(true);
  });

  it("Row 9: fast, no switch, correct -> mastery_challenge", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      timeMs: 3100,
      switches: [],
      isCorrect: true,
    });
    expect(res.signalNumber).toBe(9);
    expect(res.noteType).toBe("mastery_challenge");
    expect(res.isHighRisk).toBe(false);
  });

  it("Row 10: right in exam 1, wrong in retake -> concept_difficulty", () => {
    const res = classifyAttempt({
      ...baseAttempt,
      timeMs: 3500,
      isCorrect: false,
      previousExamCorrect: true,
    });
    expect(res.signalNumber).toBe(10);
    expect(res.noteType).toBe("concept_difficulty");
  });
});
