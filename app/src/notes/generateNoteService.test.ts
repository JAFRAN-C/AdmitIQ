import { describe, it, expect, vi } from "vitest";
import { generateSinglePatternNote } from "./generateNoteService";
import { VALID_NOTES_BY_SIGNAL } from "./patternSchemas.test";
import { AiProvider } from "@/ai/types";
import { NotePatternType, SignalNumber } from "@/engine/types";
import { NotePromptInput } from "./systemPrompt";

const PATTERN_CODE_BY_SIGNAL: Record<SignalNumber, NotePatternType> = {
  1: "slow_recall",
  2: "concept_difficulty",
  3: "option_confusion",
  4: "concept_difficulty",
  5: "exam_strategy",
  6: "knowledge_gap",
  7: "knowledge_gap",
  8: "confident_wrong",
  9: "mastery_challenge",
  10: "concept_difficulty",
};

function makeInput(signalNumber: SignalNumber): NotePromptInput {
  return {
    questionId: `q_${signalNumber}`,
    questionNumber: signalNumber,
    chapterId: 1,
    topic: "কোষ অঙ্গাণু",
    questionText: "কোষের শক্তিঘর কোনটি?",
    options: ["রাইবোজোম", "মাইটোকন্ড্রিয়া", "গলজি বস্তু", "লাইসোজোম"],
    correctIndex: 1,
    explanation: "মাইটোকন্ড্রিয়াতে ATP তৈরি হয়।",
    trapAnalysis: "রাইবোজোম প্রোটিন বানায়।",
    firstChoice: 0,
    finalChoice: 1,
    switches: [{ from: 0, to: 1, atMs: 2000 }],
    skipped: signalNumber >= 5 && signalNumber <= 7,
    returnedAfterSkip: signalNumber === 5 || signalNumber === 6,
    timeMs: 4000,
    examAvgTimeMs: 4000,
    previousExamCorrect: signalNumber === 10 ? true : null,
    signalNumber,
    patternCode: PATTERN_CODE_BY_SIGNAL[signalNumber],
    confusedOptionPair: [0, 1],
  };
}

describe("AI Note Generation Service", () => {
  it("produces 10 valid notes using a mocked AiProvider across all 10 signals", async () => {
    const signals: SignalNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    for (const sig of signals) {
      const mockProvider: AiProvider = {
        name: "mock_ai",
        generateTutorExplanation: vi.fn(),
        generateStructuredJson: vi
          .fn()
          .mockResolvedValue(JSON.stringify(VALID_NOTES_BY_SIGNAL[sig])),
      };

      const outcome = await generateSinglePatternNote(mockProvider, makeInput(sig));
      expect(outcome.status).toBe("ready");
      expect(outcome.note).not.toBeNull();
      expect(outcome.note?.signalNumber).toBe(sig);
    }
  });

  it("retries ONCE with validation error when AI returns invalid JSON, then fails if retry also fails", async () => {
    const invalidJson = JSON.stringify({
      signalNumber: 9,
      patternCode: "mastery_challenge",
      blocks: [
        { type: "qa", q: "Save time?", a: "Finish in 2 minutes." }, // forbidden words!
      ],
    });

    const generateStructuredJson = vi.fn().mockResolvedValue(invalidJson);
    const mockProvider: AiProvider = {
      name: "mock_failing_ai",
      generateTutorExplanation: vi.fn(),
      generateStructuredJson,
    };

    const outcome = await generateSinglePatternNote(mockProvider, makeInput(9));
    expect(generateStructuredJson).toHaveBeenCalledTimes(2);
    // Second call must receive the validation error feedback
    const retryPrompt = generateStructuredJson.mock.calls[1][1] as string;
    expect(retryPrompt).toContain("ভ্যালিডেশন ত্রুটির কারণে বাতিল");
    expect(outcome.status).toBe("failed");
    expect(outcome.note).toBeNull();
    expect(outcome.error).toBeTruthy();
  });

  it("recovers cleanly when the 1st response fails validation and the retry succeeds", async () => {
    const generateStructuredJson = vi
      .fn()
      .mockResolvedValueOnce('{"signalNumber": 7, "patternCode": "knowledge_gap", "blocks": []}')
      .mockResolvedValueOnce(JSON.stringify(VALID_NOTES_BY_SIGNAL[7]));

    const mockProvider: AiProvider = {
      name: "mock_recovering_ai",
      generateTutorExplanation: vi.fn(),
      generateStructuredJson,
    };

    const outcome = await generateSinglePatternNote(mockProvider, makeInput(7));
    expect(generateStructuredJson).toHaveBeenCalledTimes(2);
    expect(outcome.status).toBe("ready");
    expect(outcome.note?.signalNumber).toBe(7);
  });
});
