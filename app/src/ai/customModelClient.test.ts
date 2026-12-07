import { describe, it, expect, vi } from "vitest";
import { generateRetakeWithCustomModel, buildWrongQuestion, textSimilarity } from "./customModelClient";
import { RetakeNoteTarget } from "@/retake/retakePrompts";

process.env.MODEL_SERVER_URL = "https://example.trycloudflare.com/";

const target: RetakeNoteTarget = {
  questionId: "q1",
  topic: "মাইটোসিস",
  originalQuestionText: "মাইটোসিস কোথায় ঘটে?",
  options: ["দেহকোষে", "জনন কোষে", "রক্তে", "স্নায়ুতে"],
  correctIndex: 0,
  explanation: "মাইটোসিস দেহকোষে ঘটে।",
  signalNumber: 8,
  patternCode: "confident_wrong",
  noteSummary: "মাইটোসিস দেহকোষে ঘটে।",
  studentChoiceIndex: 1,
  confusedOptionPair: [0, 1],
};

const reply = (q: unknown) =>
  vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ ok: true, results: [{ source_question: "x", new_questions: q ? [q] : [] }] }),
  });

describe("custom model client", () => {
  it("maps a model question into a valid Question", async () => {
    const f = reply({ text: "দেহকোষের বিভাজন কোনটি?", options: ["মাইটোসিস", "মায়োসিস", "অ্যামাইটোসিস", "বাইনারি"], correct: 0, explanation: "" });
    const res = await generateRetakeWithCustomModel(1, [target], f as unknown as typeof fetch);
    expect(res.status).toBe("ready");
    expect(res.questions[0].topic).toBe("মাইটোসিস");
    expect(res.questions[0].explanation).toContain("মাইটোসিস দেহকোষে ঘটে");
    expect(f.mock.calls[0][0]).toBe("https://example.trycloudflare.com/retest");
  });

  it("fails when the model returns a copy or nothing", async () => {
    const copy = reply({ text: target.originalQuestionText, options: ["ক", "খ", "গ", "ঘ"], correct: 1 });
    expect((await generateRetakeWithCustomModel(1, [target], copy as unknown as typeof fetch)).status).toBe("failed");
    const none = reply(null);
    expect((await generateRetakeWithCustomModel(1, [target], none as unknown as typeof fetch)).status).toBe("failed");
  });

  it("sends the note, the student's wrong pick and the confused options to the model", () => {
    const w = buildWrongQuestion(target);
    expect(w.student_choice).toBe("জনন কোষে");
    expect(w.confused).toEqual(["দেহকোষে", "জনন কোষে"]);
    expect(w.note).toContain("দেহকোষে ঘটে");
    expect(w.correct).toBe(0);
    expect(buildWrongQuestion({ ...target, studentChoiceIndex: null }).student_choice).toBe("");
  });

  it("rejects a near-copy of the original and reports the target as missing", async () => {
    const near = reply({ text: "মাইটোসিস কোথায় ঘটে ?", options: ["ক", "খ", "গ", "ঘ"], correct: 1 });
    const res = await generateRetakeWithCustomModel(1, [target], near as unknown as typeof fetch);
    expect(res.status).toBe("failed");
    expect(res.missing).toHaveLength(1);
  });

  it("returns one question per wrong answer and lists the ones the model missed", async () => {
    const t2 = { ...target, questionId: "q2", originalQuestionText: "হিমোগ্লোবিনে কোন ধাতু থাকে?" };
    const f = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [{ new_questions: [{ text: "দেহকোষের বিভাজনের নাম কী?", options: ["মাইটোসিস", "মায়োসিস", "অ্যামাইটোসিস", "বাইনারি"], correct: 0 }] }] }) })
      .mockResolvedValueOnce({ ok: false, json: async () => ({}) });
    const res = await generateRetakeWithCustomModel(1, [target, t2], f as unknown as typeof fetch);
    expect(res.status).toBe("ready");
    expect(res.questions).toHaveLength(1);
    expect(res.missing.map((m) => m.questionId)).toEqual(["q2"]);
  });

  it("measures text similarity", () => {
    expect(textSimilarity("মাইটোসিস কোথায় ঘটে?", "মাইটোসিস কোথায় ঘটে ?")).toBeGreaterThan(0.9);
    expect(textSimilarity("মাইটোসিস কোথায় ঘটে?", "হিমোগ্লোবিনে কোন ধাতু থাকে?")).toBeLessThan(0.4);
  });
});
