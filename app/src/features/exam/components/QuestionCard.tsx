import { Question } from "@/content/types";

interface QuestionCardProps {
  question: Question;
  selectedOptionIndex: number | null;
  onSelectOption: (index: number) => void;
}

const OPTION_PREFIXES = ["ক", "খ", "গ", "ঘ"];

export function QuestionCard({
  question,
  selectedOptionIndex,
  onSelectOption,
}: QuestionCardProps) {
  return (
    <div className="space-y-5">
      {/* Topic Badge & Question */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono font-medium text-accent uppercase tracking-wider bg-accent-light px-2 py-0.5 rounded border border-accent/20">
          টপিক: {question.topic}
        </span>
        <h2 className="text-base sm:text-lg font-semibold text-ink bn-text leading-relaxed">
          {question.questionText}
        </h2>
      </div>

      {/* 4 Options */}
      <div className="space-y-2.5">
        {question.options.map((option, idx) => {
          const isSelected = selectedOptionIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectOption(idx)}
              className={`w-full p-3.5 sm:p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                isSelected
                  ? "border-accent bg-accent-light/80 text-ink shadow-xs ring-1 ring-accent"
                  : "border-surface-border bg-surface-card hover:bg-ground/70 text-ink/90"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-colors ${
                  isSelected
                    ? "bg-accent text-white"
                    : "bg-ground border border-surface-border text-ink/70"
                }`}
              >
                {OPTION_PREFIXES[idx]}
              </span>
              <span className="bn-text text-sm sm:text-base pt-0.5 leading-snug">
                {option}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
