import { describe, it, expect } from "vitest";
import { validateQuestion, validateQuestionBank } from "./validator";
import { QUESTIONS_BANK, getQuestionsByChapterId } from "./questionsBank";
import { NCTB_CHAPTERS } from "./nctbSyllabus";
import { Question } from "./types";

describe("Question Bank Validator", () => {
  it("should validate all 240 questions with exactly 10 pre-made MCQs per chapter", () => {
    expect(QUESTIONS_BANK.length).toBe(240);
    const summary = validateQuestionBank(QUESTIONS_BANK);

    if (summary.hasErrors) {
      console.error("Content issues detected:", summary.issues);
    }

    expect(summary.hasErrors).toBe(false);
    expect(summary.validQuestions).toBe(240);
    expect(summary.issues).toHaveLength(0);

    const uniqueIds = new Set(QUESTIONS_BANK.map((q) => q.id));
    expect(uniqueIds.size).toBe(240);

    const uniqueStems = new Set(QUESTIONS_BANK.map((q) => q.questionText.trim()));
    expect(uniqueStems.size).toBe(240);

    for (const ch of NCTB_CHAPTERS) {
      expect(getQuestionsByChapterId(ch.id)).toHaveLength(10);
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
