import { describe, it, expect } from "vitest";
import { buildPatternEvidenceChips } from "./patternChips";
import { StoredAttempt } from "@/lib/examStore";

const baseStoredAttempt: StoredAttempt = {
  questionId: "q_1",
  chapterId: 1,
  topic: "মাইটোকন্ড্রিয়া",
  questionText: "কোষের শক্তিঘর কোনটি?",
  options: ["গলজি বস্তু", "মাইটোকন্ড্রিয়া", "রাইবোজোম", "লাইসোজোম"],
  correctIndex: 1,
  explanation: "ব্যাখ্যা",
  firstChoice: 0,
  finalChoice: 1,
  switches: [{ from: 0, to: 1, atMs: 12000 }],
  skipped: true,
  skippedAtSec: 41,
  returnedAfterSkip: true,
  questionsBeforeReturn: 11,
  timeMs: 74000,
  examAvgTimeMs: 40000,
  previousExamCorrect: null,
  signalNumber: 3,
  patternCode: "option_confusion",
  confusedOptionPair: [0, 1],
  isHighRisk: false,
};

describe("Result Evidence Chips Builder", () => {
  it("builds slow, option swap, skip timestamp, return count, and outcome chips strictly from saved evidence", () => {
    const chips = buildPatternEvidenceChips(baseStoredAttempt);
    const labels = chips.map((c) => c.label);

    expect(labels).toContain("ধীর: ৭৪ সে. (গড় ৪০ সে.)");
    expect(labels).toContain("অপশন বদলেছ: গলজি বস্তু → মাইটোকন্ড্রিয়া");
    expect(labels).toContain("বাদ দিয়েছিলে ০:৪১-এ");
    expect(labels).toContain("ফিরে এসেছ ১১টি প্রশ্নের পর");
    expect(labels).toContain("সঠিক");
  });

  it("shows never doubted chip and wrong outcome when confident_wrong", () => {
    const chips = buildPatternEvidenceChips({
      ...baseStoredAttempt,
      firstChoice: 0,
      finalChoice: 0,
      switches: [],
      skipped: false,
      skippedAtSec: null,
      returnedAfterSkip: false,
      questionsBeforeReturn: 0,
      timeMs: 12000,
      examAvgTimeMs: 40000,
      signalNumber: 8,
      patternCode: "confident_wrong",
      confusedOptionPair: null,
      isHighRisk: true,
    });
    const labels = chips.map((c) => c.label);

    expect(labels).toContain("সময়: ১২ সে. (গড় ৪০ সে.)".replace("য়", "য়"));
    expect(labels).toContain("কখনো দ্বিধা করোনি");
    expect(labels).toContain("ভুল");
    expect(labels.some((l) => l.includes("ধীর:"))).toBe(false);
    expect(labels.some((l) => l.includes("বাদ দিয়েছিলে"))).toBe(false);
  });

  it("shows unanswered outcome cleanly when finalChoice is null", () => {
    const chips = buildPatternEvidenceChips({
      ...baseStoredAttempt,
      firstChoice: null,
      finalChoice: null,
      switches: [],
      skipped: true,
      skippedAtSec: 15,
      returnedAfterSkip: false,
      questionsBeforeReturn: 0,
      timeMs: 5000,
      signalNumber: 7,
      patternCode: "knowledge_gap",
      confusedOptionPair: null,
    });
    const labels = chips.map((c) => c.label);
    expect(labels).toContain("বাদ দিয়েছিলে ০:১৫-এ");
    expect(labels).toContain("উত্তর দাওনি");
  });
});
