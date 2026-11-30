"use client";

import { useState } from "react";
import Link from "next/link";
import { StoredExam } from "@/lib/examStore";
import { toBanglaNumber } from "@/lib/utils";
import { QuestionNumberGrid } from "./QuestionNumberGrid";
import { QuestionReviewCard } from "./QuestionReviewCard";
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw } from "lucide-react";

interface ExamReviewViewProps {
  exam: StoredExam;
  onOpenNotes?: () => void;
  onStartRetake?: () => void;
}

export function ExamReviewView({
  exam,
  onOpenNotes,
  onStartRetake,
}: ExamReviewViewProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentAttempt = exam.attempts[selectedIndex] ?? exam.attempts[0];

  if (!currentAttempt) return null;

  return (
    <div className="space-y-5 pb-12">
      {/* 1. Summary Line */}
      <div className="bg-surface-card border border-surface-border rounded-2xl p-4 sm:p-5 space-y-1 shadow-2xs">
        <span className="text-xs font-mono font-semibold text-accent block">
          {exam.chapterNameBn} ·{" "}
          {exam.examType === "retake" ? "রিটেক ফলাফল" : "পরীক্ষার ফলাফল"}
        </span>
        <p className="text-base sm:text-lg font-bold font-heading text-ink bn-text">
          {toBanglaNumber(exam.correctCount)}টি সঠিক ·{" "}
          {toBanglaNumber(exam.wrongCount)}টি ভুল ·{" "}
          {toBanglaNumber(exam.unansweredCount)}টি উত্তর দাওনি
        </p>
      </div>

      {/* 2. Question Number Grid */}
      <QuestionNumberGrid
        attempts={exam.attempts}
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
      />

      {/* 3. Selected Question Card + Pattern Box */}
      <QuestionReviewCard
        attempt={currentAttempt}
        questionNumber={selectedIndex + 1}
      />

      {/* 4. Prev / Next + Notes & Retake Actions */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedIndex((p) => Math.max(0, p - 1))}
          disabled={selectedIndex === 0}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-surface-border bg-surface-card text-xs sm:text-sm font-semibold text-ink/80 hover:bg-surface-muted disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>আগের প্রশ্ন</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setSelectedIndex((p) => Math.min(exam.attempts.length - 1, p + 1))
          }
          disabled={selectedIndex === exam.attempts.length - 1}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-surface-border bg-surface-card text-xs sm:text-sm font-semibold text-ink/80 hover:bg-surface-muted disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5"
        >
          <span>পরবর্তী প্রশ্ন</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="pt-1 flex flex-col sm:flex-row gap-3">
        {onOpenNotes ? (
          <button
            type="button"
            onClick={onOpenNotes}
            className="flex-1 min-h-[44px] bg-accent hover:bg-accent-hover text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs text-sm sm:text-base"
          >
            <BookOpen className="w-5 h-5" />
            <span>তোমার নোট দেখো</span>
          </button>
        ) : (
          <Link
            href={`/notes/${exam.chapterId}?examId=${encodeURIComponent(exam.examId)}`}
            className="flex-1 min-h-[44px] bg-accent hover:bg-accent-hover text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs text-sm sm:text-base"
          >
            <BookOpen className="w-5 h-5" />
            <span>তোমার নোট দেখো</span>
          </Link>
        )}

        {onStartRetake ? (
          <button
            type="button"
            onClick={onStartRetake}
            className="sm:w-auto min-h-[44px] px-5 py-3 rounded-xl border border-surface-border bg-surface-card hover:bg-surface-muted text-ink font-semibold flex items-center justify-center gap-2 transition-colors text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>নোট থেকে রিটেক দাও</span>
          </button>
        ) : (
          <Link
            href={`/retake/${exam.chapterId}`}
            className="sm:w-auto min-h-[44px] px-5 py-3 rounded-xl border border-surface-border bg-surface-card hover:bg-surface-muted text-ink font-semibold flex items-center justify-center gap-2 transition-colors text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>নোট থেকে রিটেক দাও</span>
          </Link>
        )}
      </div>
    </div>
  );
}
