import { describe, it, expect } from "vitest";
import { RawAttemptTelemetry } from "./types";
import { classifyAttempt } from "./classifier";
import { aggregateExamReport, AttemptWithSignal } from "./reportAggregator";
import { compileChapterLivingNote, ExamAttemptInput } from "@/notes/noteCompiler";
import { generateSmartRetakeExam } from "@/retake/retakeGenerator";
import { QUESTIONS_BANK } from "@/content/questionsBank";

describe("AdmitIQ End-to-End Admission Workflow", () => {
  it("executes Full Flow 1: Exam -> Telemetry -> Signal -> Pattern Report -> Living Notes", () => {
    // 1. Student takes Chapter 1 Botany exam (5 MCQs)
    const chapter1Questions = QUESTIONS_BANK.filter((q) => q.chapterId === 1);
    expect(chapter1Questions.length).toBeGreaterThanOrEqual(3);

    const q0 = chapter1Questions[0];
    const q1 = chapter1Questions[1];
    const q2 = chapter1Questions[2];

    // Question 1: Confident Wrong (student quickly picks wrong option under 4s)
    const telem1: RawAttemptTelemetry = {
      questionId: q0.id,
      timeMs: 3200,
      firstChoice: 0,
      finalChoice: 0,
      switches: [],
      skipped: false,
      returnedAfterSkip: false,
      answeredAtEnd: false,
      unanswered: false,
      isCorrect: false,
    };
    const signal1 = classifyAttempt(telem1);
    expect(signal1.signalNumber).toBe(8);
    expect(signal1.noteType).toBe("confident_wrong");

    // Question 2: Option Confusion (switched between 2 options)
    const telem2: RawAttemptTelemetry = {
      questionId: q1.id,
      timeMs: 14000,
      firstChoice: 1,
      finalChoice: 2,
      switches: [{ from: 1, to: 2, atMs: 11000 }],
      skipped: false,
      returnedAfterSkip: false,
      answeredAtEnd: false,
      unanswered: false,
      isCorrect: false,
    };
    const signal2 = classifyAttempt(telem2);
    expect(signal2.signalNumber).toBe(4);
    expect(signal2.noteType).toBe("concept_difficulty");

    // Question 3: Instant Recall (mastered under 5s, correct)
    const telem3: RawAttemptTelemetry = {
      questionId: q2.id,
      timeMs: 3800,
      firstChoice: q2.correctIndex,
      finalChoice: q2.correctIndex,
      switches: [],
      skipped: false,
      returnedAfterSkip: false,
      answeredAtEnd: false,
      unanswered: false,
      isCorrect: true,
    };
    const signal3 = classifyAttempt(telem3);
    expect(signal3.signalNumber).toBe(9);
    expect(signal3.noteType).toBe("mastery_challenge");

    // 2. Aggregate exam report
    const attemptsWithSignals: AttemptWithSignal[] = [
      { questionId: telem1.questionId, isCorrect: false, timeMs: 3200, skipped: false, signal: signal1 },
      { questionId: telem2.questionId, isCorrect: false, timeMs: 14000, skipped: false, signal: signal2 },
      { questionId: telem3.questionId, isCorrect: true, timeMs: 3800, skipped: false, signal: signal3 },
    ];

    const report = aggregateExamReport(attemptsWithSignals, "কোষ ও এর গঠন");
    expect(report.totalQuestions).toBe(3);
    expect(report.correctCount).toBe(1);
    expect(report.wrongCount).toBe(2);
    // Net score: 1 - 2*0.25 = 0.50
    expect(report.netScore).toBe(0.5);
    expect(report.tiles.length).toBe(3);
    expect(report.sentences.whatHappened).toBeDefined();

    // 3. Compile living personal notes from attempt inputs
    const noteInputs: ExamAttemptInput[] = [
      { question: q0, isCorrect: false, timeMs: 3200, signal: signal1, studentChoiceIndex: 0 },
      { question: q1, isCorrect: false, timeMs: 14000, signal: signal2, studentChoiceIndex: 2 },
      { question: q2, isCorrect: true, timeMs: 3800, signal: signal3, studentChoiceIndex: q2.correctIndex },
    ];

    const noteDoc = compileChapterLivingNote(1, "কোষ ও এর গঠন", noteInputs);
    expect(noteDoc.examCount).toBe(1);
    expect(noteDoc.trapBox).toHaveLength(1);
    expect(noteDoc.trapBox[0].isRepeatTrap).toBe(false);
    expect(noteDoc.conceptBox).toHaveLength(1);
  });

  it("executes Full Flow 2: Living Note Evolution & Adaptive Retake Prioritization", () => {
    const chapter1Questions = QUESTIONS_BANK.filter((q) => q.chapterId === 1);
    const q0 = chapter1Questions[0];

    const exam1Input: ExamAttemptInput = {
      question: q0,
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

    // First Exam -> note with 1 trap
    const noteExam1 = compileChapterLivingNote(1, "কোষ ও এর গঠন", [exam1Input]);
    expect(noteExam1.trapBox).toHaveLength(1);
    expect(noteExam1.trapBox[0].isRepeatTrap).toBe(false);

    // Second Exam -> student repeats the same confident wrong mistake on q0
    const exam2Input: ExamAttemptInput = {
      question: q0,
      isCorrect: false,
      timeMs: 2800,
      signal: {
        signalNumber: 8,
        noteType: "confident_wrong",
        meaning: "confident wrong repeated",
        isHighRisk: true,
        confusedOptionPair: null,
      },
      studentChoiceIndex: 0,
    };

    const noteExam2 = compileChapterLivingNote(1, "কোষ ও এর গঠন", [exam2Input], noteExam1);
    expect(noteExam2.examCount).toBe(2);
    // Escalates to repeated trap!
    expect(noteExam2.trapBox[0].isRepeatTrap).toBe(true);
    expect(noteExam2.trapBox[0].negativePenaltyWarning).toContain("🚨 REPEAT DANGER TRAP");

    // Adaptive Retake Generation: prioritizes weak topics from noteExam2
    const retakePlan = generateSmartRetakeExam(1, chapter1Questions, noteExam2, 3);
    expect(retakePlan.questions.length).toBeGreaterThanOrEqual(1);
    expect(retakePlan.focusTopics).toContain(q0.topic);
    expect(retakePlan.questions[0].topic).toBe(q0.topic);
  });
});
