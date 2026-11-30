import { StoredAttempt, StoredExamNoteEntry } from "@/lib/examStore";
import { PATTERN_REGISTRY } from "@/notes/patternRegistry";
import { toBanglaNumber } from "@/lib/utils";
import { CheckCircle2, Loader2, RotateCcw, AlertCircle } from "lucide-react";
import { NoteBlockRenderer } from "./NoteBlockRenderer";

interface QuestionNoteCardProps {
  attempt: StoredAttempt;
  entry: StoredExamNoteEntry;
  onRetry: (questionId: string) => void;
}

export function QuestionNoteCard({
  attempt,
  entry,
  onRetry,
}: QuestionNoteCardProps) {
  const def = PATTERN_REGISTRY[entry.signalNumber];
  const isConfidentWrong = entry.patternCode === "confident_wrong";
  const correctOptionText = attempt.options[attempt.correctIndex];

  return (
    <article className="bg-surface-card border border-surface-border rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
      {/* 1. Header: [Note type] · প্রশ্ন N · Topic + pattern tag */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono font-semibold text-ink/75">
          {def.noteTypeLabelBn} · প্রশ্ন {toBanglaNumber(entry.questionNumber)} ·{" "}
          {attempt.topic}
        </span>

        <span
          className={`text-[11px] font-mono px-2 py-0.5 rounded-md border ${
            isConfidentWrong
              ? "bg-pattern-danger text-white border-pattern-danger font-bold"
              : "bg-ground text-ink/70 border-surface-border"
          }`}
        >
          {entry.patternCode}
        </span>
      </div>

      {/* 2. Question Box with full stem and green Answer line */}
      <div className="rounded-xl border border-surface-border bg-ground/50 p-3.5 space-y-2.5">
        <p className="text-sm sm:text-base font-semibold text-ink bn-text leading-relaxed">
          {attempt.questionText}
        </p>

        <div className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs sm:text-sm text-emerald-950 flex items-center gap-2 bn-text">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            <strong>উত্তর:</strong> {correctOptionText}
          </span>
        </div>
      </div>

      {/* 3. Note Body (pending | ready | failed) */}
      {entry.status === "pending" && (
        <div className="rounded-xl border border-surface-border/70 bg-ground/40 p-5 flex items-center justify-center gap-2.5 text-xs sm:text-sm text-ink/70 bn-text">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          <span>এই প্রশ্নের জন্য ব্যক্তিগত নোট তৈরি হচ্ছে...</span>
        </div>
      )}

      {entry.status === "ready" && entry.note && (
        <div className="space-y-3">
          {entry.note.blocks.map((block, idx) => (
            <NoteBlockRenderer
              key={idx}
              block={block}
              correctOptionText={correctOptionText}
            />
          ))}
        </div>
      )}

      {(entry.status === "failed" || (entry.status === "ready" && !entry.note)) && (
        <div className="rounded-xl border border-surface-border bg-stone-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2 text-xs sm:text-sm text-ink/75 bn-text">
            <AlertCircle className="w-4 h-4 text-ink/50 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-ink">নোট তৈরি হয়নি</p>
              {entry.error && (
                <p className="text-xs text-ink/60 mt-0.5">{entry.error}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRetry(entry.questionId)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-surface-border bg-white hover:bg-surface-muted text-ink text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>আবার চেষ্টা করো</span>
          </button>
        </div>
      )}
    </article>
  );
}
