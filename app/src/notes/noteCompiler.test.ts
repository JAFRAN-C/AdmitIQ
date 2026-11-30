import { describe, it, expect } from "vitest";
import { compileChapterLivingNote, ExamAttemptInput } from "./noteCompiler";
import { Question } from "@/content/types";

describe("Living Notes Compiler & Multi-Exam Evolution", () => {
  const sampleQ: Question = {
    id: "q_mito",
    chapterId: 1,
    topic: "মাইটোকন্ড্রিয়া",
    questionText: "কোষের শক্তিঘর কোনটি?",
    options: ["রাইবোজোম", "মাইটোকন্ড্রিয়া", "গলজি বস্তু", "লাইসোজোম"],
    correctIndex: 1,
    explanation: "মাইটোকন্ড্রিয়াতে ক্রেবস চক্র ও ETS এর মাধ্যমে ATP তৈরি হয়।",
    trapAnalysis: "রাইবোজোম প্রোটিন সংশ্লেষণ করে, শক্তি উৎপন্ন করে না।",
  };

  it("Exam 1: adds confident wrong answer to trapBox", () => {
    const input: ExamAttemptInput = {
      question: sampleQ,
      isCorrect: false,
      timeMs: 2500,
      signal: {
        signalNumber: 8,
        noteType: "confident_wrong",
        meaning: "confident wrong",
        isHighRisk: true,
        confusedOptionPair: null,
      },
      studentChoiceIndex: 0,
    };

    const note = compileChapterLivingNote(1, "কোষ ও এর গঠন", [input]);
    expect(note.examCount).toBe(1);
    expect(note.trapBox).toHaveLength(1);
    expect(note.trapBox[0].isRepeatTrap).toBe(false);
  });

  it("Exam 2 (Retake): resolves mistake when student answers correctly", () => {
    // Start with note from Exam 1
    const exam1Input: ExamAttemptInput = {
      question: sampleQ,
      isCorrect: false,
      timeMs: 2500,
      signal: {
        signalNumber: 8,
        noteType: "confident_wrong",
        meaning: "confident wrong",
        isHighRisk: true,
        confusedOptionPair: null,
      },
      studentChoiceIndex: 0,
    };
    const exam1Note = compileChapterLivingNote(1, "কোষ ও এর গঠন", [exam1Input]);
    expect(exam1Note.trapBox).toHaveLength(1);

    // Exam 2: Student solves it correctly!
    const exam2Input: ExamAttemptInput = {
      question: sampleQ,
      isCorrect: true,
      timeMs: 3000,
      signal: {
        signalNumber: 9,
        noteType: "mastery_challenge",
        meaning: "mastered",
        isHighRisk: false,
        confusedOptionPair: null,
      },
      studentChoiceIndex: 1,
    };

    const exam2Note = compileChapterLivingNote(1, "কোষ ও এর গঠন", [exam2Input], exam1Note);
    expect(exam2Note.examCount).toBe(2);
    // Removed from trap box
    expect(exam2Note.trapBox).toHaveLength(0);
    // Added to mastered box with resolved label
    expect(exam2Note.masteredBox).toHaveLength(1);
    expect(exam2Note.masteredBox[0].resolvedFrom).toContain("সফলভাবে সমাধানকৃত");
  });

  it("Exam 2 (Retake): escalates to repeat trap when repeated", () => {
    const exam1Input: ExamAttemptInput = {
      question: sampleQ,
      isCorrect: false,
      timeMs: 2500,
      signal: {
        signalNumber: 8,
        noteType: "confident_wrong",
        meaning: "confident wrong",
        isHighRisk: true,
        confusedOptionPair: null,
      },
      studentChoiceIndex: 0,
    };
    const exam1Note = compileChapterLivingNote(1, "কোষ ও এর গঠন", [exam1Input]);

    // Exam 2: Student fails again!
    const exam2Input: ExamAttemptInput = {
      question: sampleQ,
      isCorrect: false,
      timeMs: 2000,
      signal: {
        signalNumber: 8,
        noteType: "confident_wrong",
        meaning: "confident wrong",
        isHighRisk: true,
        confusedOptionPair: null,
      },
      studentChoiceIndex: 0,
    };

    const exam2Note = compileChapterLivingNote(1, "কোষ ও এর গঠন", [exam2Input], exam1Note);
    expect(exam2Note.trapBox).toHaveLength(1);
    expect(exam2Note.trapBox[0].isRepeatTrap).toBe(true);
    expect(exam2Note.trapBox[0].negativePenaltyWarning).toContain("REPEAT DANGER TRAP");
  });
});
