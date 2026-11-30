import { beforeEach, afterEach, describe, it, expect } from "vitest";
import {
  StoredExam,
  StoredExamNoteEntry,
  createMemoryStorageDriver,
  getAllExams,
  getExamNotes,
  getPreviousTopicAttempt,
  resetStorageDriver,
  saveExam,
  saveExamNotes,
  setStorageDriver,
} from "./examStore";
import {
  DEMO_ACCOUNT,
  getAuthSession,
  signInWithDemo,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from "./authStore";
import { selectVisibleNoteExams } from "./noteClient";

function makeSampleExam(examId: string, topic = "মাইটোকন্ড্রিয়া"): StoredExam {
  return {
    examId,
    chapterId: 1,
    chapterNameBn: "কোষ ও এর গঠন",
    examType: "standard",
    attempts: [
      {
        questionId: "q_001",
        chapterId: 1,
        topic,
        questionText: "নমুনা প্রশ্ন?",
        options: ["ক", "খ", "গ", "ঘ"],
        correctIndex: 1,
        explanation: "ব্যাখ্যা",
        firstChoice: 1,
        finalChoice: 1,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        timeMs: 3000,
        examAvgTimeMs: 3000,
        previousExamCorrect: null,
        signalNumber: 9,
        patternCode: "mastery_challenge",
        confusedOptionPair: null,
        isHighRisk: false,
      },
    ],
    correctCount: 1,
    wrongCount: 0,
    unansweredCount: 0,
    netScore: 1,
    totalDurationMs: 3000,
    examAvgTimeMs: 3000,
    completedAt: "2026-11-30T10:00:00.000Z",
  };
}

describe("authStore + user-isolated examStore", () => {
  beforeEach(() => {
    setStorageDriver(createMemoryStorageDriver());
  });

  afterEach(() => {
    resetStorageDriver();
  });

  it("preserves prior work in Demo account while isolating new users cleanly", () => {
    // Prior work saved before auth (existing browser history)
    const demoExam = makeSampleExam("demo_exam_1", "কোষঝিল্লি");
    const demoNote: StoredExamNoteEntry[] = [
      {
        questionId: "q_001",
        questionNumber: 1,
        signalNumber: 9,
        patternCode: "mastery_challenge",
        status: "ready",
        note: null,
      },
    ];
    saveExam(demoExam);
    saveExamNotes("demo_exam_1", demoNote);

    // Log in with Demo credentials via email+password
    const demoLogin = signInWithEmail(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    expect(demoLogin.ok).toBe(true);
    expect(getAuthSession()?.isDemo).toBe(true);
    expect(getAllExams().map((e) => e.examId)).toEqual(["demo_exam_1"]);
    expect(getExamNotes("demo_exam_1")).toHaveLength(1);

    // Log out and register a brand-new student account
    signOutUser();
    expect(getAuthSession()).toBeNull();

    const signUp = signUpWithEmail("আরিফ হাসান", "arif@student.bd", "pass1234");
    expect(signUp.ok).toBe(true);
    expect(getAuthSession()?.isDemo).toBe(false);

    // New user starts 100% empty and clean
    expect(getAllExams()).toEqual([]);
    expect(getExamNotes("demo_exam_1")).toEqual([]);
    expect(getPreviousTopicAttempt(1, "কোষঝিল্লি")).toBeNull();

    // New user completes their own exam
    const arifExam = makeSampleExam("arif_exam_1", "রাইবোজোম");
    saveExam(arifExam);
    expect(getAllExams().map((e) => e.examId)).toEqual(["arif_exam_1"]);

    // Switching back to Demo shows ONLY Demo's data
    signOutUser();
    expect(signInWithDemo().ok).toBe(true);
    expect(getAllExams().map((e) => e.examId)).toEqual(["demo_exam_1"]);

    // Logging back in as Arif restores ONLY Arif's data
    signOutUser();
    const arifRelogin = signInWithEmail("ARIF@student.bd", "pass1234");
    expect(arifRelogin.ok).toBe(true);
    expect(getAllExams().map((e) => e.examId)).toEqual(["arif_exam_1"]);
  });

  it("rejects duplicate emails, wrong passwords, and reserved demo signup", () => {
    expect(signUpWithEmail("টেস্ট", DEMO_ACCOUNT.email, "123456").ok).toBe(false);
    expect(signInWithEmail(DEMO_ACCOUNT.email, "wrongpass").ok).toBe(false);
    expect(signUpWithEmail("নাদিয়া", "nadia@mail.com", "123").ok).toBe(false);
    expect(signUpWithEmail("নাদিয়া", "nadia@mail.com", "123456").ok).toBe(true);
    expect(signUpWithEmail("নাদিয়া ২", "nadia@mail.com", "123456").ok).toBe(false);
    expect(signInWithEmail("nadia@mail.com", "wrong123").ok).toBe(false);
  });

  it("excludes note-less broken exams when valid noted exams exist and preserves retake numbering", () => {
    const emptyExam1 = makeSampleExam("legacy_1");
    const failedExam2 = makeSampleExam("legacy_2");
    const validExam3 = makeSampleExam("valid_3");
    const validRetake4 = { ...makeSampleExam("valid_4"), examType: "retake" as const };
    const validRetake5 = { ...makeSampleExam("valid_5"), examType: "retake" as const };

    saveExam(emptyExam1);
    saveExam(failedExam2);
    saveExamNotes("legacy_2", [
      {
        questionId: "q_001",
        questionNumber: 1,
        signalNumber: 9,
        patternCode: "mastery_challenge",
        status: "failed",
        note: null,
      },
    ]);

    saveExam(validExam3);
    saveExamNotes("valid_3", [
      {
        questionId: "q_001",
        questionNumber: 1,
        signalNumber: 9,
        patternCode: "mastery_challenge",
        status: "ready",
        note: {
          signalNumber: 9,
          patternCode: "mastery_challenge",
          blocks: [
            { type: "rule", label: "মূল কথা", text: "সঠিক" },
            { type: "rule", label: "ব্যাখ্যা", text: "সঠিক তথ্য" },
            { type: "rule", label: "চ্যালেঞ্জ", text: "মনে রাখো" },
          ],
        },
      },
    ]);

    saveExam(validRetake4);
    saveExamNotes("valid_4", [
      {
        questionId: "q_001",
        questionNumber: 1,
        signalNumber: 8,
        patternCode: "confident_wrong",
        status: "ready",
        note: {
          signalNumber: 8,
          patternCode: "confident_wrong",
          blocks: [
            { type: "rule", label: "মূল কথা", text: "ভুল" },
            { type: "rule", label: "সঠিক", text: "সঠিক উত্তর" },
            { type: "rule", label: "সতর্কতা", text: "ফাঁদ এড়াও" },
          ],
        },
      },
    ]);

    saveExam(validRetake5);
    saveExamNotes("valid_5", [
      {
        questionId: "q_001",
        questionNumber: 1,
        signalNumber: 5,
        patternCode: "exam_strategy",
        status: "pending",
        note: null,
      },
    ]);

    const visible = selectVisibleNoteExams(1);
    expect(visible.map((e) => e.examId)).toEqual(["valid_3", "valid_4", "valid_5"]);
    expect(visible.map((e) => e.examType)).toEqual(["standard", "retake", "retake"]);
  });
});
