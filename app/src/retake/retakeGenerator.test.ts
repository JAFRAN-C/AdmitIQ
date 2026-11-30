import { describe, it, expect } from "vitest";
import { generateSmartRetakeExam } from "./retakeGenerator";
import { Question } from "@/content/types";
import { ChapterLivingNoteDocument } from "@/notes/types";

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

  it("prioritizes questions matching weak topics from living notes", () => {
    const mockNote: ChapterLivingNoteDocument = {
      chapterId: 1,
      chapterNameBn: "কোষ",
      examCount: 1,
      comparisonBox: [],
      trapBox: [
        {
          topic: "রাইবোজোম",
          questionText: "ভুল প্রশ্ন",
          studentBelief: "ভুল",
          correctFact: "সঠিক",
          negativePenaltyWarning: "সতর্কতা",
          memoryHook: "হুক",
          isRepeatTrap: false,
        },
      ],
      memoryBox: [],
      conceptBox: [],
      primerBox: [],
      strategyBox: [],
      masteredBox: [],
      updatedAt: new Date().toISOString(),
    };

    const retake = generateSmartRetakeExam(1, pool, mockNote, 2);
    expect(retake.questions).toHaveLength(2);
    // Question with weak topic 'রাইবোজোম' must be first
    expect(retake.questions[0].topic).toBe("রাইবোজোম");
    expect(retake.focusTopics).toContain("রাইবোজোম");
  });
});
