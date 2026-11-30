import { describe, it, expect, vi } from "vitest";
import { generateAiRetakeQuestions } from "./generateRetakeService";
import { selectRetakeNoteTargets } from "./retakePrompts";
import { AiProvider } from "@/ai/types";
import { StoredAttempt, StoredExamNoteEntry } from "@/lib/examStore";

const makeAttempt = (
  questionId: string,
  signalNumber: StoredAttempt["signalNumber"],
  patternCode: StoredAttempt["patternCode"]
): StoredAttempt => ({
  questionId,
  chapterId: 1,
  topic: `টপিক_${questionId}`,
  questionText: `মূল প্রশ্ন ${questionId}?`,
  options: ["ক", "খ", "গ", "ঘ"],
  correctIndex: 1,
  explanation: "মূল ব্যাখ্যা।",
  firstChoice: 0,
  finalChoice: signalNumber === 9 ? 1 : 0,
  switches: [],
  skipped: false,
  skippedAtSec: null,
  returnedAfterSkip: false,
  questionsBeforeReturn: 0,
  timeMs: 3000,
  examAvgTimeMs: 3000,
  previousExamCorrect: null,
  signalNumber,
  patternCode,
  confusedOptionPair: [0, 1],
  isHighRisk: signalNumber === 8,
});

describe("AI Retake Question Generator from Notes", () => {
  it("prioritizes risky patterns and embeds ready note summaries", () => {
    const attempts = [
      makeAttempt("q_mastered", 9, "mastery_challenge"),
      makeAttempt("q_danger", 8, "confident_wrong"),
    ];
    const notes: StoredExamNoteEntry[] = [
      {
        questionId: "q_danger",
        questionNumber: 2,
        signalNumber: 8,
        patternCode: "confident_wrong",
        status: "ready",
        note: {
          signalNumber: 8,
          patternCode: "confident_wrong",
          blocks: [
            { type: "rule", label: "সঠিক নিয়ম", text: "মাইটোকন্ড্রিয়াতে ATP তৈরি হয়।" },
            { type: "table", head: ["বৈশিষ্ট্য", "ক", "খ"], rows: [["কাজ", "১", "২"], ["অবস্থান", "৩", "৪"]] },
            { type: "rule", label: "মনে রাখো", text: "ক্রেবস ম্যাট্রিক্সে ঘটে।" },
          ],
        },
      },
    ];

    const targets = selectRetakeNoteTargets(attempts, notes, 1);
    expect(targets).toHaveLength(1);
    expect(targets[0].questionId).toBe("q_danger");
    expect(targets[0].noteSummary).toContain("মাইটোকন্ড্রিয়াতে ATP তৈরি হয়");
  });

  it("generates validated new retake questions and retries once when AI copies original stem", async () => {
    const attempt = makeAttempt("q_1", 8, "confident_wrong");
    const targets = selectRetakeNoteTargets([attempt], [], 1);

    const generateStructuredJson = vi
      .fn()
      .mockResolvedValueOnce(
        JSON.stringify({
          questions: [
            {
              topic: attempt.topic,
              questionText: attempt.questionText, // rejected copy
              options: ["অপশন ১", "অপশন ২", "অপশন ৩", "অপশন ৪"],
              correctIndex: 1,
              explanation: "সঠিক ব্যাখ্যা।",
            },
          ],
        })
      )
      .mockResolvedValueOnce(
        JSON.stringify({
          questions: [
            {
              topic: attempt.topic,
              questionText: "নতুন ভাষায় ঘুরিয়ে করা প্রশ্ন কোনটি?",
              options: ["অপশন ১", "অপশন ২", "অপশন ৩", "অপশন ৪"],
              correctIndex: 1,
              explanation: "সঠিক ব্যাখ্যা।",
            },
          ],
        })
      );

    const mockProvider: AiProvider = {
      name: "mock_retake",
      generateTutorExplanation: vi.fn(),
      generateStructuredJson,
    };

    const res = await generateAiRetakeQuestions(mockProvider, 1, "কোষ ও এর গঠন", targets);
    expect(generateStructuredJson).toHaveBeenCalledTimes(2);
    expect(res.status).toBe("ready");
    expect(res.questions[0].questionText).toBe("নতুন ভাষায় ঘুরিয়ে করা প্রশ্ন কোনটি?");
  });

  it("returns failed status after one retry if AI fails validation twice", async () => {
    const attempt = makeAttempt("q_1", 8, "confident_wrong");
    const targets = selectRetakeNoteTargets([attempt], [], 1);

    const generateStructuredJson = vi.fn().mockResolvedValue('{"questions": []}');
    const mockProvider: AiProvider = {
      name: "mock_fail_retake",
      generateTutorExplanation: vi.fn(),
      generateStructuredJson,
    };

    const res = await generateAiRetakeQuestions(mockProvider, 1, "কোষ ও এর গঠন", targets);
    expect(generateStructuredJson).toHaveBeenCalledTimes(2);
    expect(res.status).toBe("failed");
    expect(res.questions).toHaveLength(0);
  });
});
