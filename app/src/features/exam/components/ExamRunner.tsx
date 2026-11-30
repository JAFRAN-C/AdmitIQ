"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Question } from "@/content/types";
import { RawAttemptTelemetry } from "@/engine/types";
import { classifyAttempt } from "@/engine/classifier";
import { aggregateExamReport, AttemptWithSignal } from "@/engine/reportAggregator";
import { ExamHeader } from "./ExamHeader";
import { QuestionCard } from "./QuestionCard";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

interface ExamRunnerProps {
  examId: string;
  chapterId: number;
  chapterNameBn: string;
  questions: Question[];
  durationMinutes?: number;
}

export function ExamRunner({
  examId,
  chapterId,
  chapterNameBn,
  questions,
  durationMinutes = 6,
}: ExamRunnerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(durationMinutes * 60);
  const [isPressureMode, setIsPressureMode] = useState(false);
  const [questionSecondsRemaining, setQuestionSecondsRemaining] = useState(36);

  // Per-question tracking state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const attemptsTelemetryRef = useRef<Record<number, RawAttemptTelemetry>>({});
  const questionStartTimeRef = useRef<number>(Date.now());

  const currentQ = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  // Question timer
  useEffect(() => {
    questionStartTimeRef.current = Date.now();
    setQuestionSecondsRemaining(36);
  }, [currentIndex]);

  // Pressure mode question countdown
  useEffect(() => {
    if (!isPressureMode) return;

    const qInterval = setInterval(() => {
      setQuestionSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Time expired for this question: record timeout and advance
          handleSkip();
          return 36;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(qInterval);
  }, [isPressureMode, currentIndex]);

  // Overall countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectOption = (optIndex: number) => {
    const now = Date.now();
    const timeSpent = now - questionStartTimeRef.current;
    const prevAnswer = answers[currentIndex];

    const currentTelem = attemptsTelemetryRef.current[currentIndex] || {
      questionId: currentQ.id,
      timeMs: 0,
      firstChoice: optIndex,
      finalChoice: optIndex,
      switches: [],
      skipped: false,
      returnedAfterSkip: false,
      answeredAtEnd: false,
      unanswered: false,
      isCorrect: optIndex === currentQ.correctIndex,
    };

    if (prevAnswer !== undefined && prevAnswer !== optIndex) {
      currentTelem.switches.push({
        from: prevAnswer,
        to: optIndex,
        atMs: timeSpent,
      });
    }

    currentTelem.finalChoice = optIndex;
    currentTelem.isCorrect = optIndex === currentQ.correctIndex;
    currentTelem.timeMs += timeSpent;
    attemptsTelemetryRef.current[currentIndex] = currentTelem;

    setAnswers((prev) => ({ ...prev, [currentIndex]: optIndex }));
  };

  const handleSkip = () => {
    const currentTelem = attemptsTelemetryRef.current[currentIndex] || {
      questionId: currentQ.id,
      timeMs: Date.now() - questionStartTimeRef.current,
      firstChoice: null,
      finalChoice: null,
      switches: [],
      skipped: true,
      returnedAfterSkip: false,
      answeredAtEnd: false,
      unanswered: true,
      isCorrect: false,
    };
    currentTelem.skipped = true;
    attemptsTelemetryRef.current[currentIndex] = currentTelem;

    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleFinishExam = () => {
    const finalAttempts: AttemptWithSignal[] = questions.map((q, idx) => {
      const telem = attemptsTelemetryRef.current[idx] || {
        questionId: q.id,
        timeMs: 0,
        firstChoice: null,
        finalChoice: null,
        switches: [],
        skipped: true,
        returnedAfterSkip: false,
        answeredAtEnd: false,
        unanswered: true,
        isCorrect: false,
      };

      const signal = classifyAttempt(telem);
      return {
        questionId: q.id,
        isCorrect: telem.isCorrect,
        timeMs: telem.timeMs,
        skipped: telem.skipped,
        signal,
      };
    });

    const report = aggregateExamReport(finalAttempts, chapterNameBn);

    // Save in sessionStorage / localStorage for instant report retrieval
    if (typeof window !== "undefined") {
      localStorage.setItem(`admitiq_report_${examId}`, JSON.stringify(report));
      localStorage.setItem(`admitiq_chapter_${chapterId}`, JSON.stringify(report));
    }

    router.push(`/report/${examId}?chapterId=${chapterId}`);
  };

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
      <ExamHeader
        currentIndex={currentIndex}
        totalCount={questions.length}
        remainingSeconds={remainingSeconds}
        onSkip={handleSkip}
        isPressureMode={isPressureMode}
        onTogglePressureMode={() => setIsPressureMode(!isPressureMode)}
        questionSecondsRemaining={questionSecondsRemaining}
      />

      <QuestionCard
        question={currentQ}
        selectedOptionIndex={answers[currentIndex] ?? null}
        onSelectOption={handleSelectOption}
      />

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-surface-border">
        <button
          type="button"
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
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
            onClick={() => setCurrentIndex((prev) => prev + 1)}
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
