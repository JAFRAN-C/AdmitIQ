import { describe, it, expect } from "vitest";
import { generateSmartRetakeExam } from "./retakeGenerator";
import { Question } from "@/content/types";
import { StoredExam } from "@/lib/examStore";

describe("Smart Retake Generator", () => {
  const pool: Question[] = [
    {
      id: "q1",
      chapterId: 1,
      topic: "মাইটোকন্ড্রিয়া",
      questionText: "প্রশ্ন ১",
      options: ["ক", "খ", "গ", "ঘ"],
      correctIndex: 0,
      explanation: "ব্যাখ্যা",
    },
    {
      id: "q2",
      chapterId: 1,
      topic: "রাইবোজোম",
      questionText: "প্রশ্ন ২",
      options: ["ক", "খ", "গ", "ঘ"],
      correctIndex: 1,
      explanation: "ব্যাখ্যা",
    },
    {
      id: "q3",
      chapterId: 1,
      topic: "প্লাস্টিড",
      questionText: "প্রশ্ন ৩",
      options: ["ক", "খ", "গ", "ঘ"],
      correctIndex: 2,
      explanation: "ব্যাখ্যা",
    },
  ];

  it("prioritizes questions matching weak/non-mastery topics from saved exam", () => {
    const previousExam: StoredExam = {
      examId: "ex_prev",
      chapterId: 1,
      chapterNameBn: "কোষ ও এর গঠন",
      examType: "standard",
      correctCount: 1,
      wrongCount: 1,
      unansweredCount: 0,
      netScore: 0.75,
      totalDurationMs: 6000,
      examAvgTimeMs: 3000,
      completedAt: new Date().toISOString(),
      attempts: [
        {
          questionId: "q2",
          chapterId: 1,
          topic: "রাইবোজোম",
          questionText: "প্রশ্ন ২",
          options: ["ক", "খ", "গ", "ঘ"],
          correctIndex: 1,
          explanation: "ব্যাখ্যা",
          firstChoice: 0,
          finalChoice: 0,
          switches: [],
          skipped: false,
          skippedAtSec: null,
          returnedAfterSkip: false,
          questionsBeforeReturn: 0,
          timeMs: 2500,
          examAvgTimeMs: 3000,
          previousExamCorrect: null,
          signalNumber: 8,
          patternCode: "confident_wrong",
          confusedOptionPair: null,
          isHighRisk: true,
        },
      ],
    };

    const retake = generateSmartRetakeExam(1, pool, previousExam, 2);
    expect(retake.questions).toHaveLength(2);
    expect(retake.questions[0].topic).toBe("রাইবোজোম");
    expect(retake.focusTopics).toContain("রাইবোজোম");
  });
});
