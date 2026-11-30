"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getChapterById } from "@/content/chapters";
import { getNctbChapterById } from "@/content/nctbSyllabus";
import {
  StoredExam,
  StoredExamNoteEntry,
  getExamById,
  getExamNotes,
} from "@/lib/examStore";
import {
  generatePendingNotesForExam,
  retrySingleNote,
  selectVisibleNoteExams,
} from "@/lib/noteClient";
import { toBanglaNumber } from "@/lib/utils";
import { QuestionNoteCard } from "./QuestionNoteCard";
import { ArrowLeft, BookOpen, RotateCcw, Sparkles } from "lucide-react";

interface ExamNotesViewProps {
  chapterId: number;
  initialExamId?: string | null;
  onBackToReport?: (exam: StoredExam) => void;
  onStartRetake?: (exam: StoredExam) => void;
  onStartChapterExam?: () => void;
}

export function ExamNotesView({
  chapterId,
  initialExamId,
  onBackToReport,
  onStartRetake,
  onStartChapterExam,
}: ExamNotesViewProps) {
  const chapterMeta = getNctbChapterById(chapterId) || getChapterById(chapterId);

  const [chapterExams, setChapterExams] = useState<StoredExam[]>([]);
  const [activeExam, setActiveExam] = useState<StoredExam | null>(null);
  const [noteEntries, setNoteEntries] = useState<StoredExamNoteEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const exams = selectVisibleNoteExams(chapterId);

    setChapterExams(exams);
    const requested =
      initialExamId && exams.some((ex) => ex.examId === initialExamId)
        ? getExamById(initialExamId)
        : null;
    const chosen = requested || (exams.length > 0 ? exams[exams.length - 1] : null);
    setActiveExam(chosen);
    setNoteEntries(chosen ? getExamNotes(chosen.examId) : []);
    setLoaded(true);
  }, [chapterId, initialExamId]);

  useEffect(() => {
    if (!activeExam) return;
    const entries = getExamNotes(activeExam.examId);
    setNoteEntries(entries);
    if (entries.some((e) => e.status === "pending")) {
      void generatePendingNotesForExam(activeExam, (updated) => {
        setNoteEntries([...updated]);
      });
    }
  }, [activeExam]);

  const handleRetry = (questionId: string) => {
    if (!activeExam) return;
    void retrySingleNote(activeExam, questionId, (updated) => {
      setNoteEntries([...updated]);
    });
  };

  if (!loaded) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-ink/70 bn-text">নোট লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!activeExam) {
    return (
      <div className="py-8 space-y-6">
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
          {chapterMeta?.nameBn || `অধ্যায় ${toBanglaNumber(chapterId)}`} — তোমার নোট
        </h1>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-6 text-center space-y-4">
          <BookOpen className="w-10 h-10 text-ink/30 mx-auto" />
          <h2 className="text-base font-semibold text-ink">এখনো কোনো নোট তৈরি হয়নি</h2>
          <p className="text-sm text-ink/70 bn-text max-w-sm mx-auto">
            প্রথমে এই অধ্যায়ের পরীক্ষা দাও। পরীক্ষা শেষ হলে প্রতিটি প্রশ্নের প্যাটার্ন অনুযায়ী নোট তৈরি হবে।
          </p>
          {onStartChapterExam ? (
            <button
              type="button"
              onClick={onStartChapterExam}
              className="inline-flex items-center justify-center min-h-[44px] gap-2 bg-accent hover:bg-accent-hover text-white font-medium py-3 px-6 rounded-xl transition-colors text-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>অধ্যায় বেছে পরীক্ষা দাও</span>
            </button>
          ) : (
            <Link
              href="/chapters"
              className="inline-flex items-center justify-center min-h-[44px] gap-2 bg-accent hover:bg-accent-hover text-white font-medium py-3 px-6 rounded-xl transition-colors text-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>অধ্যায় বেছে পরীক্ষা দাও</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const readyCount = noteEntries.filter((e) => e.status === "ready").length;

  return (
    <div className="space-y-5 pb-12">
      <div className="space-y-1">
        <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
          তোমার নোট
        </span>
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
          {activeExam.chapterNameBn}
        </h1>
        <p className="text-xs sm:text-sm text-ink/70 bn-text">
          মোট {toBanglaNumber(activeExam.attempts.length)}টি প্রশ্নের মধ্যে{" "}
          {toBanglaNumber(readyCount)}টি নোট প্রস্তুত।
        </p>
      </div>

      {chapterExams.length >= 1 && (
        <div className="flex flex-wrap gap-2">
          {chapterExams.map((ex, i) => {
            const isSelected = ex.examId === activeExam.examId;
            return (
              <button
                key={ex.examId}
                type="button"
                onClick={() => setActiveExam(ex)}
                className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  isSelected
                    ? "bg-ink text-white border-ink"
                    : "bg-surface-card text-ink/75 border-surface-border hover:bg-surface-muted"
                }`}
              >
                পরীক্ষা {toBanglaNumber(i + 1)}
                {ex.examType === "retake" ? " (রিটেক)" : ""}
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-4">
        {activeExam.attempts.map((att, idx) => {
          const entry = noteEntries.find((n) => n.questionId === att.questionId) ?? {
            questionId: att.questionId,
            questionNumber: idx + 1,
            signalNumber: att.signalNumber,
            patternCode: att.patternCode,
            status: "failed" as const,
            note: null,
            error: "নোটের তথ্য পাওয়া যায়নি",
          };

          return (
            <QuestionNoteCard
              key={`${att.questionId}_${idx}`}
              attempt={att}
              entry={entry}
              onRetry={handleRetry}
            />
          );
        })}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row gap-3">
        {onBackToReport ? (
          <button
            type="button"
            onClick={() => onBackToReport(activeExam)}
            className="min-h-[44px] px-5 py-3 rounded-xl border border-surface-border bg-surface-card hover:bg-surface-muted text-ink font-semibold flex items-center justify-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ফলাফলে ফিরে যাও</span>
          </button>
        ) : (
          <Link
            href={`/report/${activeExam.examId}?chapterId=${activeExam.chapterId}`}
            className="min-h-[44px] px-5 py-3 rounded-xl border border-surface-border bg-surface-card hover:bg-surface-muted text-ink font-semibold flex items-center justify-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ফলাফলে ফিরে যাও</span>
          </Link>
        )}

        {onStartRetake ? (
          <button
            type="button"
            onClick={() => onStartRetake(activeExam)}
            className="flex-1 min-h-[44px] bg-accent hover:bg-accent-hover text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs text-sm sm:text-base"
          >
            <RotateCcw className="w-4 h-4" />
            <span>এই নোট থেকে রিটেক দাও</span>
          </button>
        ) : (
          <Link
            href={`/retake/${activeExam.chapterId}?examId=${encodeURIComponent(activeExam.examId)}`}
            className="flex-1 min-h-[44px] bg-accent hover:bg-accent-hover text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs text-sm sm:text-base"
          >
            <RotateCcw className="w-4 h-4" />
            <span>এই নোট থেকে রিটেক দাও</span>
          </Link>
        )}
      </div>
    </div>
  );
}
