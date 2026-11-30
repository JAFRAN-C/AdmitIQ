import { describe, it, expect } from "vitest";
import { validateQuestion, validateQuestionBank } from "./validator";
import { QUESTIONS_BANK, getQuestionsByChapterId } from "./questionsBank";
import { NCTB_CHAPTERS } from "./nctbSyllabus";
import { Question } from "./types";

describe("Question Bank Validator", () => {
  it("should validate all 88 questions across all 24 NCTB chapters without errors", () => {
    expect(QUESTIONS_BANK.length).toBe(88);
    const summary = validateQuestionBank(QUESTIONS_BANK);

    if (summary.hasErrors) {
      console.error("Content issues detected:", summary.issues);
    }

    expect(summary.hasErrors).toBe(false);
    expect(summary.validQuestions).toBe(88);
    expect(summary.issues).toHaveLength(0);

    for (const ch of NCTB_CHAPTERS) {
      expect(getQuestionsByChapterId(ch.id).length).toBeGreaterThanOrEqual(3);
    }
  });

  it("should detect duplicate options", () => {
    const badQuestion: Question = {
      id: "test_dup",
      chapterId: 1,
      topic: "টেস্ট",
      questionText: "টেস্ট প্রশ্ন?",
      options: ["ক্লোরোপ্লাস্ট", "মাইটোকন্ড্রিয়া", "ক্লোরোপ্লাস্ট", "গলজি বস্তু"],
      correctIndex: 1,
      explanation: "সঠিক ব্যাখ্যা",
    };

    const issues = validateQuestion(badQuestion);
    expect(issues.some((i) => i.issueType === "duplicate_options")).toBe(true);
  });

  it("should detect missing options", () => {
    const badQuestion = {
      id: "test_missing",
      chapterId: 1,
      topic: "টেস্ট",
      questionText: "টেস্ট প্রশ্ন?",
      options: ["অপশন ১", "অপশন ২"],
      correctIndex: 0,
      explanation: "সঠিক ব্যাখ্যা",
    } as unknown as Question;

    const issues = validateQuestion(badQuestion);
    expect(issues.some((i) => i.issueType === "missing_options")).toBe(true);
  });

  it("should detect invalid correctIndex", () => {
    const badQuestion = {
      id: "test_idx",
      chapterId: 1,
      topic: "টেস্ট",
      questionText: "টেস্ট প্রশ্ন?",
      options: ["ক", "খ", "গ", "ঘ"],
      correctIndex: 5,
      explanation: "সঠিক ব্যাখ্যা",
    } as unknown as Question;

    const issues = validateQuestion(badQuestion);
    expect(issues.some((i) => i.issueType === "invalid_correct_index")).toBe(true);
  });
});
