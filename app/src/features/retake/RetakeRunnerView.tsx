"use client";

import { useEffect, useState, useCallback } from "react";
import { Question } from "@/content/types";
import { getChapterById } from "@/content/chapters";
import { getQuestionsByChapterId, QUESTIONS_BANK } from "@/content/questionsBank";
import {
  StoredExam,
  getExamById,
  getExamNotes,
  getLatestExamForChapter,
} from "@/lib/examStore";
import { generatePendingNotesForExam } from "@/lib/noteClient";
import { generateRetakeFromNotes } from "@/lib/retakeClient";
import { generateSmartRetakeExam } from "@/retake/retakeGenerator";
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
  const [sourceLabel, setSourceLabel] = useState<string>("");
  const [focusTopics, setFocusTopics] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [retakeExamId, setRetakeExamId] = useState<string>("");

  const buildFromNotes = useCallback(async () => {
    setPhase("loading");
    setErrorMsg("");

    const baseExam =
      (sourceExamId ? getExamById(sourceExamId) : null) ||
      getLatestExamForChapter(chapterId);

    const chapterPool = getQuestionsByChapterId(chapterId);
    const fallbackPool =
      chapterPool.length >= 3 ? chapterPool : QUESTIONS_BANK.slice(0, 5);

    if (!baseExam) {
      const plan = generateSmartRetakeExam(chapterId, fallbackPool, null, 5);
      setQuestions(plan.questions);
      setFocusTopics([]);
      setSourceLabel("অধ্যায়ের প্রশ্ন থেকে রিটেক");
      setRetakeExamId(`retake_${chapterId}_${Date.now()}`);
      setPhase("ready");
      return;
    }

    let notes = getExamNotes(baseExam.examId);
    if (notes.some((n) => n.status === "pending")) {
      await generatePendingNotesForExam(baseExam);
      notes = getExamNotes(baseExam.examId);
    }
    const aiResult = await generateRetakeFromNotes(baseExam, notes, 5);

    if (aiResult.status === "ready" && aiResult.questions.length > 0) {
      setQuestions(aiResult.questions);
      setFocusTopics(aiResult.focusTopics);
      setSourceLabel("তোমার নোট থেকে AI তৈরি নতুন প্রশ্ন");
      setRetakeExamId(`retake_${chapterId}_${Date.now()}`);
      setPhase("ready");
      return;
    }

    setFocusTopics(aiResult.focusTopics);
    setErrorMsg(aiResult.error || "নোট থেকে AI প্রশ্ন তৈরি হয়নি");
    setPhase("error");
  }, [chapterId, sourceExamId]);

  useEffect(() => {
    void buildFromNotes();
  }, [buildFromNotes]);

  const useChapterFallback = () => {
    const baseExam =
      (sourceExamId ? getExamById(sourceExamId) : null) ||
      getLatestExamForChapter(chapterId);
    const chapterPool = getQuestionsByChapterId(chapterId);
    const pool =
      chapterPool.length >= 3 ? chapterPool : QUESTIONS_BANK.slice(0, 5);
    const plan = generateSmartRetakeExam(chapterId, pool, baseExam, 5);
    setQuestions(plan.questions);
    setFocusTopics(plan.focusTopics);
    setSourceLabel("অধ্যায়ের সংরক্ষিত প্রশ্ন থেকে রিটেক");
    setRetakeExamId(`retake_${chapterId}_${Date.now()}`);
    setPhase("ready");
  };

  if (!chapter) return null;

  if (phase === "loading") {
    return (
      <div className="bg-surface-card border border-surface-border rounded-2xl p-8 text-center space-y-3">
        <Loader2 className="w-7 h-7 animate-spin text-accent mx-auto" />
        <h2 className="text-base font-bold text-ink">
          তোমার নোট অনুযায়ী নতুন প্রশ্ন তৈরি হচ্ছে...
        </h2>
        <p className="text-xs sm:text-sm text-ink/70 bn-text max-w-md mx-auto">
          আগের পরীক্ষার ভুল ধারণা, বিভ্রান্তিকর অপশন ও ব্যক্তিগত নোট থেকে ঘুরিয়ে নতুন প্রশ্ন সাজানো হচ্ছে।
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
            <p className="font-bold text-ink">নোট থেকে নতুন AI প্রশ্ন তৈরি হয়নি</p>
            <p className="text-xs text-ink/60 mt-1">{errorMsg}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => void buildFromNotes()}
            className="flex-1 min-h-[44px] bg-accent hover:bg-accent-hover text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>আবার চেষ্টা করো</span>
          </button>
          <button
            type="button"
            onClick={useChapterFallback}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-surface-border bg-ground hover:bg-surface-muted text-ink text-xs sm:text-sm font-semibold"
          >
            অধ্যায়ের প্রশ্ন দিয়ে পরীক্ষা দাও
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-mono text-accent font-semibold bg-accent-light px-2.5 py-0.5 rounded-md border border-accent/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{sourceLabel}</span>
          </span>
        </div>
        <h1 className="text-lg sm:text-xl font-bold font-heading text-ink">
          {chapter.nameBn} — রিটেক পরীক্ষা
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
        durationMinutes={Math.max(3, Math.ceil(questions.length * 0.75))}
        isRetake={true}
        onComplete={onComplete}
      />
    </div>
  );
}
