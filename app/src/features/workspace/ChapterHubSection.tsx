"use client";

import { useEffect, useState } from "react";
import { NCTB_CHAPTERS, NctbChapter } from "@/content/nctbSyllabus";
import { QUESTIONS_BANK } from "@/content/questionsBank";
import { getAllExams, StoredExam } from "@/lib/examStore";
import { toBanglaNumber } from "@/lib/utils";
import { ExamDateTracker } from "@/features/tracker/ExamDateTracker";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  FileText,
  RotateCcw,
} from "lucide-react";

interface ChapterHubSectionProps {
  onStartExam: (chapterId: number) => void;
  onOpenReport: (exam: StoredExam) => void;
  onOpenNotes: (chapterId: number, examId: string) => void;
  onStartRetake: (chapterId: number, examId: string) => void;
}

export function ChapterHubSection({
  onStartExam,
  onOpenReport,
  onOpenNotes,
  onStartRetake,
}: ChapterHubSectionProps) {
  const MIN_APPROVED = 10;
  const [latestByChapter, setLatestByChapter] = useState<Record<number, StoredExam>>({});

  useEffect(() => {
    const map: Record<number, StoredExam> = {};
    for (const exam of getAllExams()) {
      map[exam.chapterId] = exam;
    }
    setLatestByChapter(map);
  }, []);

  const questionCounts: Record<number, number> = {};
  QUESTIONS_BANK.forEach((q) => {
    questionCounts[q.chapterId] = (questionCounts[q.chapterId] || 0) + 1;
  });

  const botany = NCTB_CHAPTERS.filter((c) => c.subject === "botany");
  const zoology = NCTB_CHAPTERS.filter((c) => c.subject === "zoology");

  const renderChapterCard = (ch: NctbChapter, accentType: "botany" | "zoology") => {
    const count = questionCounts[ch.id] || 0;
    const isUnlocked = count >= MIN_APPROVED;
    const latestExam = latestByChapter[ch.id];

    if (!isUnlocked) {
      return (
        <div
          key={ch.id}
          className="bg-surface-card/60 border border-surface-border/60 rounded-xl p-3.5 flex items-center justify-between gap-3 opacity-80"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-ground border border-surface-border text-xs font-mono font-bold flex items-center justify-center text-ink/40 shrink-0">
              {toBanglaNumber(ch.chapterNo)}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-ink/70 truncate">
                {ch.nameBn}
              </h3>
              <span className="text-xs text-ink/50 font-mono block truncate">
                {ch.nameEn}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
            <AlertCircle className="w-3 h-3 text-amber-600" />
            <span>
              প্রশ্ন যোগ হচ্ছে ({toBanglaNumber(count)}/{toBanglaNumber(MIN_APPROVED)})
            </span>
          </span>
        </div>
      );
    }

    const badgeBg =
      accentType === "botany"
        ? "group-hover:bg-accent group-hover:text-white"
        : "group-hover:bg-emerald-600 group-hover:text-white";
    const startPill =
      accentType === "botany"
        ? "bg-accent text-white hover:bg-accent-hover"
        : "bg-emerald-600 text-white hover:bg-emerald-700";

    return (
      <div
        key={ch.id}
        className="bg-surface-card border border-surface-border rounded-xl p-3.5 space-y-3 shadow-2xs group"
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onStartExam(ch.id)}
            className="flex items-center gap-3 text-left min-w-0 flex-1 min-h-[44px]"
          >
            <span
              className={`w-7 h-7 rounded-lg bg-ground border border-surface-border text-xs font-mono font-bold flex items-center justify-center text-ink/80 transition-colors shrink-0 ${badgeBg}`}
            >
              {toBanglaNumber(ch.chapterNo)}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-ink truncate">
                {ch.nameBn}
              </h3>
              <span className="text-xs text-ink/60 font-mono block truncate">
                {ch.nameEn} • {toBanglaNumber(count)}টি প্রশ্ন
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartExam(ch.id)}
            className={`min-h-[44px] text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition-colors ${startPill}`}
          >
            <span>পরীক্ষা দাও</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {latestExam && (
          <div className="pt-2 border-t border-surface-border/60 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenReport(latestExam)}
              className="min-h-[44px] px-3 py-1.5 rounded-lg border border-surface-border bg-ground/60 hover:bg-surface-muted text-xs font-medium text-ink inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-ink/65" />
              <span>শেষ ফলাফল</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenNotes(ch.id, latestExam.examId)}
              className="min-h-[44px] px-3 py-1.5 rounded-lg border border-accent/30 bg-accent-light/60 hover:bg-accent-light text-xs font-semibold text-accent inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>AI নোট</span>
            </button>
            <button
              type="button"
              onClick={() => onStartRetake(ch.id, latestExam.examId)}
              className="min-h-[44px] px-3 py-1.5 rounded-lg border border-surface-border bg-white hover:bg-surface-muted text-xs font-semibold text-ink inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-ink/70" />
              <span>নোট থেকে রিটেক</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
          অধ্যায় নির্বাচন করো — এক জায়গাতেই পরীক্ষা, ফলাফল, AI নোট ও রিটেক
        </h1>
        <p className="text-sm text-ink/70 bn-text">
          যেকোনো প্রস্তুত অধ্যায়ে ট্যাপ করে পরীক্ষা শুরু করো। পরীক্ষা শেষেই চিন্তার ধরন, AI নোট ও নোটভিত্তিক রিটেক পাবে।
        </p>
      </div>

      <ExamDateTracker />

      <section className="space-y-3">
        <div className="flex items-center gap-2 border-b border-surface-border pb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-accent" />
          <h2 className="text-base font-semibold text-ink">
            ১ম পত্র: উদ্ভিদবিজ্ঞান ({toBanglaNumber(botany.length)}টি অধ্যায়)
          </h2>
        </div>
        <div className="space-y-2.5">
          {botany.map((ch) => renderChapterCard(ch, "botany"))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2 border-b border-surface-border pb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          <h2 className="text-base font-semibold text-ink">
            ২য় পত্র: প্রাণিবিজ্ঞান ({toBanglaNumber(zoology.length)}টি অধ্যায়)
          </h2>
        </div>
        <div className="space-y-2.5">
          {zoology.map((ch) => renderChapterCard(ch, "zoology"))}
        </div>
      </section>
    </div>
  );
}
