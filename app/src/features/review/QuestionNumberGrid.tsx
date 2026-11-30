import { StoredAttempt } from "@/lib/examStore";
import { toBanglaNumber } from "@/lib/utils";

interface QuestionNumberGridProps {
  attempts: StoredAttempt[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export function QuestionNumberGrid({
  attempts,
  selectedIndex,
  onSelect,
}: QuestionNumberGridProps) {
  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-4 space-y-2.5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink/70">
        <span className="font-semibold">প্রশ্ন নম্বর বাছাই করো</span>
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="text-emerald-700">✓ সঠিক</span>
          <span className="text-pattern-dangerText">✗ ভুল</span>
          <span className="text-stone-600">– উত্তর দাওনি</span>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {attempts.map((att, idx) => {
          const isUnanswered = att.finalChoice === null;
          const isCorrect = !isUnanswered && att.finalChoice === att.correctIndex;
          const isSelected = idx === selectedIndex;

          const colorStyle = isUnanswered
            ? "border-dashed border-2 border-stone-400 bg-stone-100 text-stone-700"
            : isCorrect
            ? "border border-emerald-600 bg-emerald-600 text-white"
            : "border border-pattern-danger bg-pattern-danger text-white";

          const marker = isUnanswered ? "–" : isCorrect ? "✓" : "✗";

          return (
            <button
              key={`${att.questionId}_${idx}`}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`প্রশ্ন ${toBanglaNumber(idx + 1)}`}
              aria-current={isSelected ? "true" : undefined}
              className={`min-h-[44px] py-1.5 rounded-xl flex flex-col items-center justify-center leading-tight transition-all ${colorStyle} ${
                isSelected ? "ring-2 ring-ink ring-offset-2 scale-[1.03]" : "hover:opacity-90"
              }`}
            >
              <span className="text-xs font-mono font-bold">
                {toBanglaNumber(idx + 1)}
              </span>
              <span className="text-[10px] font-bold mt-0.5">{marker}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
