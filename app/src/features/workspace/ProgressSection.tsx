"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllExams, StoredExam } from "@/lib/examStore";
import { toBanglaNumber } from "@/lib/utils";
import { ExamDateTracker } from "@/features/tracker/ExamDateTracker";
import { Award, BookOpen, FileText, RotateCcw } from "lucide-react";

interface ProgressSectionProps {
  onOpenReport?: (exam: StoredExam) => void;
  onOpenNotes?: (chapterId: number, examId: string) => void;
  onStartRetake?: (chapterId: number, examId: string) => void;
}

export function ProgressSection({
  onOpenReport,
  onOpenNotes,
  onStartRetake,
}: ProgressSectionProps) {
  const [exams, setExams] = useState<StoredExam[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setExams([...getAllExams()].reverse());
    setLoaded(true);
  }, []);

  const totalQuestions = exams.reduce((s, e) => s + e.attempts.length, 0);
  const totalCorrect = exams.reduce((s, e) => s + e.correctCount, 0);
  const totalTimeMs = exams.reduce((s, e) => s + e.totalDurationMs, 0);

  const avgAccuracy =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const avgSecPerMcq =
    totalQuestions > 0 ? (totalTimeMs / totalQuestions / 1000).toFixed(1) : "0";

  return (
    <div className="space-y-6 pb-12">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
          তোমার অগ্রগতি ও পরীক্ষার ইতিহাস
        </h1>
        <p className="text-sm text-ink/70 bn-text">
          সম্পন্ন করা প্রতিটি পরীক্ষার ফলাফল, নোট ও রিটেক ইতিহাস
        </p>
      </div>

      <ExamDateTracker />

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-center">
          <span className="text-[11px] text-ink/60 block font-mono">মোট পরীক্ষা</span>
          <span className="text-lg sm:text-xl font-bold text-ink mt-0.5 block font-heading">
            {toBanglaNumber(exams.length)}
          </span>
        </div>
        <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-center">
          <span className="text-[11px] text-ink/60 block font-mono">গড় নির্ভুলতা</span>
          <span className="text-lg sm:text-xl font-bold text-accent mt-0.5 block font-heading">
            {toBanglaNumber(avgAccuracy)}%
          </span>
        </div>
        <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-center">
          <span className="text-[11px] text-ink/60 block font-mono">গড় সময়/MCQ</span>
          <span className="text-lg sm:text-xl font-bold text-emerald-700 mt-0.5 block font-heading">
            {toBanglaNumber(avgSecPerMcq)} সে.
          </span>
        </div>
      </div>

      <section className="bg-surface-card border border-surface-border rounded-2xl p-4 sm:p-5 space-y-4">
        <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
          <Award className="w-4 h-4 text-accent" />
          <span>পূর্ববর্তী পরীক্ষাসমূহ</span>
        </h2>

        {!loaded ? (
          <p className="text-xs text-ink/60">লোড হচ্ছে...</p>
        ) : exams.length === 0 ? (
          <p className="text-sm text-ink/65 bn-text">
            এখনো কোনো পরীক্ষা দাওনি। অধ্যায় তালিকা থেকে একটি পরীক্ষা দিলে এখানে বাস্তব অগ্রগতি দেখাবে।
          </p>
        ) : (
          <div className="space-y-3">
            {exams.map((ex) => {
              const acc =
                ex.attempts.length > 0
                  ? Math.round((ex.correctCount / ex.attempts.length) * 100)
                  : 0;
              return (
                <div
                  key={ex.examId}
                  className="p-3.5 rounded-xl border border-surface-border bg-ground/40 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-ink block">
                        {ex.chapterNameBn}
                        {ex.examType === "retake" ? " (রিটেক)" : ""}
                      </span>
                      <span className="text-xs text-ink/60 font-mono">
                        সঠিক {toBanglaNumber(ex.correctCount)}/{toBanglaNumber(ex.attempts.length)} ·{" "}
                        {toBanglaNumber(acc)}% নির্ভুল
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {onOpenReport ? (
                      <button
                        type="button"
                        onClick={() => onOpenReport(ex)}
                        className="min-h-[44px] px-3 py-1.5 rounded-lg border border-surface-border bg-white text-xs font-medium text-ink inline-flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>ফলাফল</span>
                      </button>
                    ) : (
                      <Link
                        href={`/report/${ex.examId}`}
                        className="min-h-[44px] px-3 py-1.5 rounded-lg border border-surface-border bg-white text-xs font-medium text-ink inline-flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>ফলাফল</span>
                      </Link>
                    )}

                    {onOpenNotes ? (
                      <button
                        type="button"
                        onClick={() => onOpenNotes(ex.chapterId, ex.examId)}
                        className="min-h-[44px] px-3 py-1.5 rounded-lg border border-accent/30 bg-accent-light/60 text-xs font-semibold text-accent inline-flex items-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>AI নোট</span>
                      </button>
                    ) : (
                      <Link
                        href={`/notes/${ex.chapterId}?examId=${encodeURIComponent(ex.examId)}`}
                        className="min-h-[44px] px-3 py-1.5 rounded-lg border border-accent/30 bg-accent-light/60 text-xs font-semibold text-accent inline-flex items-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>AI নোট</span>
                      </Link>
                    )}

                    {onStartRetake ? (
                      <button
                        type="button"
                        onClick={() => onStartRetake(ex.chapterId, ex.examId)}
                        className="min-h-[44px] px-3 py-1.5 rounded-lg border border-surface-border bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>নোট থেকে রিটেক</span>
                      </button>
                    ) : (
                      <Link
                        href={`/retake/${ex.chapterId}?examId=${encodeURIComponent(ex.examId)}`}
                        className="min-h-[44px] px-3 py-1.5 rounded-lg border border-surface-border bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>নোট থেকে রিটেক</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
