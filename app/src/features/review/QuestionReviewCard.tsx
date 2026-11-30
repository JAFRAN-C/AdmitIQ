import { StoredAttempt } from "@/lib/examStore";
import { toBanglaNumber } from "@/lib/utils";
import { PatternBox } from "./PatternBox";

interface QuestionReviewCardProps {
  attempt: StoredAttempt;
  questionNumber: number;
}

const OPTION_PREFIXES = ["ক", "খ", "গ", "ঘ"];

export function QuestionReviewCard({
  attempt,
  questionNumber,
}: QuestionReviewCardProps) {
  const timeSec = Math.round(attempt.timeMs / 1000);

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-surface-border/70 pb-3">
        <span className="text-xs sm:text-sm font-mono font-semibold text-accent">
          প্রশ্ন {toBanglaNumber(questionNumber)} · {attempt.topic}
        </span>
        <span className="text-xs font-mono text-ink/65 shrink-0">
          ব্যয়িত সময়: {toBanglaNumber(timeSec)} সে.
        </span>
      </div>

      {/* Question text */}
      <h2 className="text-base sm:text-lg font-semibold text-ink bn-text leading-relaxed">
        {attempt.questionText}
      </h2>

      {/* All 4 Options */}
      <div className="space-y-2.5">
        {attempt.options.map((opt, idx) => {
          const isCorrectOpt = idx === attempt.correctIndex;
          const isFinalPick = attempt.finalChoice === idx;
          const isFirstChanged =
            attempt.firstChoice === idx && attempt.firstChoice !== attempt.finalChoice;

          let containerClass = "border-surface-border bg-surface-card text-ink/90";
          let textClass = "bn-text text-sm sm:text-base leading-snug";
          let primaryTag: string | null = null;
          let primaryTagClass = "";
          let secondaryTag: string | null = null;

          if (isCorrectOpt && isFinalPick) {
            containerClass = "border-emerald-500 bg-emerald-50/80 text-emerald-950";
            primaryTag = "তোমার উত্তর · সঠিক";
            primaryTagClass = "bg-emerald-600 text-white";
          } else if (isCorrectOpt) {
            containerClass = "border-emerald-500 bg-emerald-50/70 text-emerald-950";
            primaryTag = "সঠিক";
            primaryTagClass = "bg-emerald-600 text-white";
            if (isFirstChanged) {
              secondaryTag = "প্রথমে বেছেছিলে, পরে বদলেছ";
            }
          } else if (isFinalPick) {
            containerClass = "border-pattern-danger bg-red-50/80 text-red-950";
            primaryTag = "তোমার উত্তর";
            primaryTagClass = "bg-pattern-danger text-white";
          } else if (isFirstChanged) {
            containerClass = "border-dashed border-2 border-stone-400 bg-stone-50 text-ink/65";
            textClass = "bn-text text-sm sm:text-base leading-snug line-through";
            primaryTag = "প্রথমে বেছেছিলে, বদলেছ";
            primaryTagClass = "bg-stone-200 text-stone-700";
          }

          return (
            <div
              key={idx}
              className={`w-full p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${containerClass}`}
            >
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-md bg-white/80 border border-surface-border flex items-center justify-center text-xs font-mono font-bold shrink-0 text-ink">
                  {OPTION_PREFIXES[idx]}
                </span>
                <span className={textClass}>{opt}</span>
              </div>

              {(primaryTag || secondaryTag) && (
                <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 pl-9 sm:pl-0">
                  {primaryTag && (
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${primaryTagClass}`}
                    >
                      {primaryTag}
                    </span>
                  )}
                  {secondaryTag && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-stone-200 text-stone-700">
                      {secondaryTag}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pattern Box (pattern & evidence ONLY) */}
      <PatternBox attempt={attempt} />
    </div>
  );
}
