"use client";

import { useEffect, useState, useCallback } from "react";
import { Question } from "@/content/types";
import { getChapterById } from "@/content/chapters";
import {
  StoredExam,
  getExamById,
  getLatestExamForChapter,
} from "@/lib/examStore";
import { ensureNotesReadyForExam } from "@/lib/noteClient";
import { generateRetakeFromNotes } from "@/lib/retakeClient";
import { ExamRunner } from "@/features/exam/components/ExamRunner";
import { AlertCircle, Loader2, RotateCcw, Sparkles } from "lucide-react";

interface RetakeRunnerViewProps {
  chapterId: number;
  sourceExamId?: string | null;
  onComplete?: (exam: StoredExam) => void;
}

export function RetakeRunnerView({
  chapterId,
  sourceExamId,
  onComplete,
}: RetakeRunnerViewProps) {
  const chapter = getChapterById(chapterId);

  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [focusTopics, setFocusTopics] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [retakeExamId, setRetakeExamId] = useState<string>("");

  const buildFromNotes = useCallback(async () => {
    setPhase("loading");
    setErrorMsg("");

    const baseExam =
      (sourceExamId ? getExamById(sourceExamId) : null) ||
      getLatestExamForChapter(chapterId);

    if (!baseExam) {
      setErrorMsg(
        "রিটেক পরীক্ষার আগে এই অধ্যায়ের মূল ১০ প্রশ্নের পরীক্ষাটি সম্পন্ন করো—তাহলেই তোমার AI নোট থেকে নতুন রিটেক প্রশ্ন তৈরি হবে।"
      );
      setPhase("error");
      return;
    }

    const notes = await ensureNotesReadyForExam(baseExam);
    const readyCount = notes.filter((n) => n.status === "ready" && n.note !== null).length;
    if (readyCount === 0) {
      setErrorMsg(
        "নোট তৈরি সম্পন্ন হয়নি। AI নোট প্রস্তুত হলেই কেবল সেই নোটের ওপর ভিত্তি করে রিটেক প্রশ্ন বানানো সম্ভব।"
      );
      setPhase("error");
      return;
    }

    const aiResult = await generateRetakeFromNotes(baseExam, notes, 5);
    if (aiResult.status === "ready" && aiResult.questions.length > 0) {
      setQuestions(aiResult.questions);
      setFocusTopics(aiResult.focusTopics);
      setRetakeExamId(`retake_${chapterId}_${Date.now()}`);
      setPhase("ready");
      return;
    }

    setFocusTopics(aiResult.focusTopics);
    setErrorMsg(aiResult.error || "নোট থেকে AI রিটেক প্রশ্ন তৈরি হয়নি");
    setPhase("error");
  }, [chapterId, sourceExamId]);

  useEffect(() => {
    void buildFromNotes();
  }, [buildFromNotes]);

  if (!chapter) return null;

  if (phase === "loading") {
    return (
      <div className="bg-surface-card border border-surface-border rounded-2xl p-8 text-center space-y-3">
        <Loader2 className="w-7 h-7 animate-spin text-accent mx-auto" />
        <h2 className="text-base font-bold text-ink">
          তোমার AI নোট থেকে নতুন রিটেক প্রশ্ন তৈরি হচ্ছে...
        </h2>
        <p className="text-xs sm:text-sm text-ink/70 bn-text max-w-md mx-auto">
          আগের পরীক্ষার ভুল ধারণা, দ্বিধা ও AI নোট বিশ্লেষণ করে সম্পূর্ণ নতুন প্রশ্ন সাজানো হচ্ছে।
        </p>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="bg-surface-card border border-surface-border rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-2.5 text-sm text-ink/80 bn-text">
          <AlertCircle className="w-5 h-5 text-pattern-dangerText shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-ink">নোট থেকে AI রিটেক প্রশ্ন তৈরি করা যায়নি</p>
            <p className="text-xs text-ink/60 mt-1">{errorMsg}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void buildFromNotes()}
          className="w-full sm:w-auto min-h-[44px] bg-accent hover:bg-accent-hover text-white font-medium py-2.5 px-5 rounded-xl inline-flex items-center justify-center gap-2 text-sm"
        >
          <RotateCcw className="w-4 h-4" />
          <span>আবার AI নোট থেকে প্রশ্ন তৈরি করো</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-mono text-accent font-semibold bg-accent-light px-2.5 py-0.5 rounded-md border border-accent/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>তোমার নোট থেকে AI তৈরি রিটেক প্রশ্ন</span>
          </span>
        </div>
        <h1 className="text-lg sm:text-xl font-bold font-heading text-ink">
          {chapter.nameBn} — AI নোট-ভিত্তিক রিটেক
        </h1>
        {focusTopics.length > 0 && (
          <p className="text-xs text-ink/70 bn-text">
            লক্ষ্যকৃত টপিক: {focusTopics.join(" · ")}
          </p>
        )}
      </div>

      <ExamRunner
        examId={retakeExamId}
        chapterId={chapter.id}
        chapterNameBn={chapter.nameBn}
        questions={questions}
        durationMinutes={Math.max(4, Math.ceil(questions.length * 0.75))}
        isRetake={true}
        onComplete={onComplete}
      />
    </div>
  );
}
