import { StoredAttempt } from "@/lib/examStore";
import { PATTERN_CATALOG } from "@/engine/patternCatalog";
import { buildPatternEvidenceChips, EvidenceChip } from "./patternChips";

interface PatternBoxProps {
  attempt: StoredAttempt;
}

const CHIP_TONE_CLASSES: Record<EvidenceChip["tone"], string> = {
  default: "bg-ground border-surface-border text-ink/80",
  danger: "bg-red-100 border-red-300 text-pattern-dangerText font-semibold",
  warn: "bg-amber-50 border-amber-300 text-amber-900",
  accent: "bg-accent-light border-accent/30 text-accent",
  success: "bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold",
  muted: "bg-stone-100 border-stone-300 text-stone-700",
};

export function PatternBox({ attempt }: PatternBoxProps) {
  const catalogMeta = PATTERN_CATALOG[attempt.patternCode];
  const chips = buildPatternEvidenceChips(attempt);
  const isConfidentWrong = attempt.patternCode === "confident_wrong";

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        isConfidentWrong
          ? "bg-red-50/70 border-red-300"
          : "bg-ground/70 border-surface-border"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <span className="text-[11px] font-mono uppercase tracking-wider text-ink/60 block">
            তোমার চিন্তার ধরন
          </span>
          <h3 className="text-base sm:text-lg font-bold font-heading text-ink">
            {catalogMeta.banglaTitle}
          </h3>
        </div>

        <span
          className={`text-xs font-mono px-2.5 py-1 rounded-md border ${
            isConfidentWrong
              ? "bg-pattern-danger text-white border-pattern-danger font-bold"
              : "bg-surface-card text-ink/70 border-surface-border"
          }`}
        >
          {attempt.patternCode}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {chips.map((chip, idx) => (
          <span
            key={idx}
            className={`text-xs px-2.5 py-1 rounded-lg border bn-text ${CHIP_TONE_CLASSES[chip.tone]}`}
          >
            {chip.label}
          </span>
        ))}
      </div>
    </div>
  );
}
