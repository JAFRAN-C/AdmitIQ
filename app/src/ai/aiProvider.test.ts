import { describe, it, expect } from "vitest";
import { FallbackAdapter } from "./fallbackAdapter";
import { getAiProvider } from "./providerFactory";

describe("AiProvider & FallbackAdapter", () => {
  it("provides deterministic Bangla explanation without external API", async () => {
    const fallback = new FallbackAdapter();
    const result = await fallback.generateTutorExplanation({
      questionText: "কোষের পাওয়ার হাউস কোনটি?",
      options: ["রাইবোসোম", "মাইটোকন্ড্রিয়া", "গলগি বডি", "লাইসোজোম"],
      studentChoiceIndex: 0,
      correctChoiceIndex: 1,
      topic: "কোষ অঙ্গাণু",
      explanation: "মাইটোকন্ড্রিয়াতে এটিপি উৎপন্ন হওয়ায় একে কোষের পাওয়ার হাউস বলে।",
    });

    expect(result.provider).toBe("offline_fallback");
    expect(result.whyStudentChoiceWrong).toContain("রাইবোসোম");
    expect(result.keyDistinction).toContain("মাইটোকন্ড্রিয়া");
    expect(result.examTip.length).toBeGreaterThan(10);
  });

  it("factory returns fallback adapter when no GROQ_API_KEY is present", () => {
    const originalKey = process.env.GROQ_API_KEY;
    delete process.env.GROQ_API_KEY;

    const provider = getAiProvider();
    expect(provider.name).toBe("offline_fallback");

    if (originalKey) {
      process.env.GROQ_API_KEY = originalKey;
    }
  });

  it("throws AI_KEY_MISSING in generateStructuredJson when no AI key is present", async () => {
    const fallback = new FallbackAdapter();
    await expect(
      fallback.generateStructuredJson("system", "prompt")
    ).rejects.toThrow("AI_KEY_MISSING");
  });
});
