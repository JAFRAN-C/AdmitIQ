import { describe, it, expect } from "vitest";
import { aggregateExamReport, AttemptWithSignal } from "./reportAggregator";

describe("Exam Report Aggregator & Pattern Map", () => {
  it("should aggregate stats, net score, and pattern tiles correctly", () => {
    const attempts: AttemptWithSignal[] = [
      {
        questionId: "q1",
        isCorrect: true,
        timeMs: 3000,
        skipped: false,
        signal: {
          signalNumber: 9,
          noteType: "mastery_challenge",
          meaning: "mastered",
          isHighRisk: false,
          confusedOptionPair: null,
        },
      },
      {
        questionId: "q2",
        isCorrect: false,
        timeMs: 2500,
        skipped: false,
        signal: {
          signalNumber: 8,
          noteType: "confident_wrong",
          meaning: "confident wrong",
          isHighRisk: true,
          confusedOptionPair: null,
        },
      },
      {
        questionId: "q3",
        isCorrect: true,
        timeMs: 4000,
        skipped: false,
        signal: {
          signalNumber: 3,
          noteType: "option_confusion",
          meaning: "option confusion",
          isHighRisk: false,
          confusedOptionPair: [0, 1],
        },
      },
      {
        questionId: "q4",
        isCorrect: false,
        timeMs: 0,
        skipped: true,
        signal: {
          signalNumber: 7,
          noteType: "knowledge_gap",
          meaning: "skipped",
          isHighRisk: false,
          confusedOptionPair: null,
        },
      },
    ];

    const report = aggregateExamReport(attempts, "কোষ ও এর গঠন");

    expect(report.totalQuestions).toBe(4);
    expect(report.correctCount).toBe(2);
    expect(report.wrongCount).toBe(1);
    expect(report.skippedCount).toBe(1);
    // Net score: 2 - 1 * 0.25 = 1.75
    expect(report.netScore).toBe(1.75);

    expect(report.tiles).toHaveLength(4);
    expect(report.tiles[1].isDanger).toBe(true);
    expect(report.primaryProblemArea).toBe("confident_wrong");

    // 3 sentences check
    expect(report.sentences.whatHappened).toContain("খুব দ্রুত নিশ্চিত মনে করে ভুল");
    expect(report.sentences.whyItMatters).toContain("০.২৫");
    expect(report.sentences.whatNext).toContain("তোমার নোট");
  });
});
