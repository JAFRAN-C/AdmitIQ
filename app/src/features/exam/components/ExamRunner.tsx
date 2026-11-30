"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Question } from "@/content/types";
import { RawAttemptTelemetry } from "@/engine/types";
import { finalizeExamAttempts } from "@/engine/examFinalizer";
import {
  saveExam,
  saveExamNotes,
  getPreviousTopicAttempt,
  StoredExam,
} from "@/lib/examStore";
import { generatePendingNotesForExam } from "@/lib/noteClient";
import { ExamHeader } from "./ExamHeader";
import { QuestionCard } from "./QuestionCard";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

interface ExamRunnerProps {
  examId: string;
  chapterId: number;
  chapterNameBn: string;
  questions: Question[];
  durationMinutes?: number;
  isRetake?: boolean;
  onComplete?: (exam: StoredExam) => void;
}

export function ExamRunner({
  examId,
  chapterId,
  chapterNameBn,
  questions,
  durationMinutes = 6,
  isRetake = false,
  onComplete,
}: ExamRunnerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(durationMinutes * 60);
  const [isPressureMode, setIsPressureMode] = useState(false);
  const [questionSecondsRemaining, setQuestionSecondsRemaining] = useState(36);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const examStartRef = useRef<number>(Date.now());
  const visitStartRef = useRef<number>(Date.now());
  const telemetryRef = useRef<Record<number, RawAttemptTelemetry>>({});
  // Tracks which skipped question indices the user has navigated away from
  const leftAfterSkipRef = useRef<Set<number>>(new Set());
  // Tracks distinct other questions answered after skipping index i
  const postSkipAnsweredRef = useRef<Map<number, Set<number>>>(new Map());
  const hasFinishedRef = useRef(false);

  const currentQ = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  const ensureTelemetry = (idx: number): RawAttemptTelemetry => {
    if (!telemetryRef.current[idx]) {
      const q = questions[idx];
      telemetryRef.current[idx] = {
        questionId: q.id,
        timeMs: 0,
        firstChoice: null,
        finalChoice: null,
        switches: [],
        skipped: false,
        skippedAtSec: null,
        returnedAfterSkip: false,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: true,
        isCorrect: false,
        previousExamCorrect: null,
      };
    }
    return telemetryRef.current[idx];
  };

  /** Add elapsed time for the current visit only, then reset visitStartRef. */
  const flushCurrentVisitTime = (idx: number) => {
    const now = Date.now();
    const elapsed = Math.max(0, now - visitStartRef.current);
    const telem = ensureTelemetry(idx);
    telem.timeMs += elapsed;
    visitStartRef.current = now;
  };

  const navigateToIndex = (nextIdx: number) => {
    if (nextIdx === currentIndex) return;
    const now = Date.now();
    const prevTelem = ensureTelemetry(currentIndex);
    flushCurrentVisitTime(currentIndex);

    // Moving forward without choosing an answer records an implicit skip ("answer later")
    if (prevTelem.finalChoice === null && nextIdx > currentIndex) {
      if (!prevTelem.skipped) {
        prevTelem.skipped = true;
        prevTelem.skippedAtSec = Math.max(
          0,
          Math.round((now - examStartRef.current) / 1000)
        );
        postSkipAnsweredRef.current.set(currentIndex, new Set<number>());
      }
      leftAfterSkipRef.current.add(currentIndex);
    } else if (prevTelem.skipped) {
      leftAfterSkipRef.current.add(currentIndex);
    }

    setCurrentIndex(nextIdx);
    setQuestionSecondsRemaining(36);
    visitStartRef.current = Date.now();
  };

  const handleSelectOption = (optIndex: number) => {
    const now = Date.now();
    const currentVisitMs = Math.max(0, now - visitStartRef.current);
    const telem = ensureTelemetry(currentIndex);
    const totalTimeSoFar = telem.timeMs + currentVisitMs;
    const prevChoice = telem.finalChoice;

    if (telem.firstChoice === null) {
      telem.firstChoice = optIndex;
    } else if (prevChoice !== null && prevChoice !== optIndex) {
      telem.switches.push({
        from: prevChoice,
        to: optIndex,
        atMs: totalTimeSoFar,
      });
    }

    // If this question was skipped and we visited another question before returning:
    if (telem.skipped && leftAfterSkipRef.current.has(currentIndex)) {
      telem.returnedAfterSkip = true;
      const beforeCount = postSkipAnsweredRef.current.get(currentIndex)?.size ?? 0;
      telem.questionsBeforeReturn = Math.max(telem.questionsBeforeReturn, beforeCount);
    }

    // Record this answered question for all other currently skipped questions waiting for return
    postSkipAnsweredRef.current.forEach((answeredSet, skippedIdx) => {
      if (skippedIdx !== currentIndex) {
        answeredSet.add(currentIndex);
      }
    });

    telem.finalChoice = optIndex;
    telem.unanswered = false;
    telem.isCorrect = optIndex === currentQ.correctIndex;
    setAnswers((prev) => ({ ...prev, [currentIndex]: optIndex }));
  };

  const handleSkip = () => {
    const now = Date.now();
    const telem = ensureTelemetry(currentIndex);
    if (!telem.skipped) {
      telem.skipped = true;
      telem.skippedAtSec = Math.max(0, Math.round((now - examStartRef.current) / 1000));
      postSkipAnsweredRef.current.set(currentIndex, new Set<number>());
    }

    if (!isLastQuestion) {
      flushCurrentVisitTime(currentIndex);
      leftAfterSkipRef.current.add(currentIndex);
      setCurrentIndex((prev) => prev + 1);
      setQuestionSecondsRemaining(36);
      visitStartRef.current = Date.now();
    } else {
      flushCurrentVisitTime(currentIndex);
    }
  };

  const handleFinishExam = () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;

    flushCurrentVisitTime(currentIndex);

    const previousTopicCorrectMap: Record<string, boolean | null> = {};
    if (isRetake) {
      for (const q of questions) {
        if (!(q.topic in previousTopicCorrectMap)) {
          const prev = getPreviousTopicAttempt(chapterId, q.topic, examId);
          previousTopicCorrectMap[q.topic] = prev ? prev.isCorrect : null;
        }
      }
    }

    const { exam, pendingNotes } = finalizeExamAttempts({
      examId,
      chapterId,
      chapterNameBn,
      questions,
      telemetryByIndex: telemetryRef.current,
      isRetake,
      previousTopicCorrectMap,
    });

    saveExam(exam);
    saveExamNotes(examId, pendingNotes);
    void generatePendingNotesForExam(exam);

    if (onComplete) {
      onComplete(exam);
    } else {
      router.push(`/report/${examId}?chapterId=${chapterId}`);
    }
  };

  const skipRef = useRef(handleSkip);
  skipRef.current = handleSkip;

  const finishRef = useRef(handleFinishExam);
  finishRef.current = handleFinishExam;

  useEffect(() => {
    if (!isPressureMode) return;
    const qInterval = setInterval(() => {
      setQuestionSecondsRemaining((prev) => {
        if (prev <= 1) {
          skipRef.current();
          return 36;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(qInterval);
  }, [isPressureMode, currentIndex]);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          finishRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!currentQ) return null;

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
      <ExamHeader
        currentIndex={currentIndex}
        totalCount={questions.length}
        remainingSeconds={remainingSeconds}
        isPressureMode={isPressureMode}
        onTogglePressureMode={() => setIsPressureMode((p) => !p)}
        questionSecondsRemaining={questionSecondsRemaining}
      />

      <QuestionCard
        question={currentQ}
        selectedOptionIndex={answers[currentIndex] ?? null}
        onSelectOption={handleSelectOption}
      />

      <div className="flex items-center justify-between pt-4 border-t border-surface-border">
        <button
          type="button"
          onClick={() => navigateToIndex(Math.max(0, currentIndex - 1))}
          disabled={currentIndex === 0}
          className="px-3.5 py-2 rounded-xl border border-surface-border text-xs font-semibold text-ink/70 hover:bg-surface-muted disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>আগের প্রশ্ন</span>
        </button>

        {isLastQuestion ? (
          <button
            type="button"
            onClick={handleFinishExam}
            className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold flex items-center gap-2 transition-colors shadow-xs"
          >
            <span>পরীক্ষা শেষ করো</span>
            <CheckCircle2 className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigateToIndex(currentIndex + 1)}
            className="px-4 py-2 rounded-xl bg-ink hover:bg-ink/90 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <span>পরবর্তী প্রশ্ন</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
