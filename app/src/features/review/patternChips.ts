import { StoredAttempt } from "@/lib/examStore";
import { toBanglaNumber } from "@/lib/utils";

export interface EvidenceChip {
  label: string;
  tone: "default" | "danger" | "warn" | "accent" | "success" | "muted";
}

function formatClockBn(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${toBanglaNumber(mins)}:${toBanglaNumber(String(secs).padStart(2, "0"))}`;
}

/**
 * Builds behavior evidence chips strictly from the saved StoredAttempt fields.
 * Never invents numbers or recomputes patterns.
 */
export function buildPatternEvidenceChips(attempt: StoredAttempt): EvidenceChip[] {
  const chips: EvidenceChip[] = [];

  const timeSec = Math.round(attempt.timeMs / 1000);
  const avgSec = Math.round(attempt.examAvgTimeMs / 1000);
  const isSlow =
    attempt.examAvgTimeMs > 0 && attempt.timeMs > attempt.examAvgTimeMs * 1.5;

  if (isSlow) {
    chips.push({
      label: `ধীর: ${toBanglaNumber(timeSec)} সে. (গড় ${toBanglaNumber(avgSec)} সে.)`,
      tone: "warn",
    });
  } else if (attempt.examAvgTimeMs > 0 && attempt.timeMs > 0) {
    chips.push({
      label: `সময়: ${toBanglaNumber(timeSec)} সে. (গড় ${toBanglaNumber(avgSec)} সে.)`,
      tone: "default",
    });
  }

  const hasChanged =
    attempt.confusedOptionPair !== null ||
    attempt.switches.length > 0 ||
    (attempt.firstChoice !== null &&
      attempt.finalChoice !== null &&
      attempt.firstChoice !== attempt.finalChoice);

  if (hasChanged) {
    const pair: [number, number] =
      attempt.confusedOptionPair ??
      (attempt.switches.length > 0
        ? [attempt.switches[0].from, attempt.switches[attempt.switches.length - 1].to]
        : [attempt.firstChoice!, attempt.finalChoice!]);
    const fromText = attempt.options[pair[0]] ?? "";
    const toText = attempt.options[pair[1]] ?? "";
    chips.push({
      label: `অপশন বদলেছ: ${fromText} → ${toText}`,
      tone: "accent",
    });
  } else if (!attempt.skipped && attempt.finalChoice !== null) {
    chips.push({
      label: "কখনো দ্বিধা করোনি",
      tone: "muted",
    });
  }

  if (attempt.skipped && attempt.skippedAtSec !== null) {
    chips.push({
      label: `বাদ দিয়েছিলে ${formatClockBn(attempt.skippedAtSec)}-এ`,
      tone: "muted",
    });
  }

  if (attempt.returnedAfterSkip) {
    chips.push({
      label: `ফিরে এসেছ ${toBanglaNumber(attempt.questionsBeforeReturn)}টি প্রশ্নের পর`,
      tone: "accent",
    });
  }

  if (attempt.previousExamCorrect === true) {
    chips.push({
      label: "আগের পরীক্ষায় সঠিক ছিল",
      tone: "warn",
    });
  }

  if (attempt.finalChoice === null) {
    chips.push({ label: "উত্তর দাওনি", tone: "muted" });
  } else if (attempt.finalChoice === attempt.correctIndex) {
    chips.push({ label: "সঠিক", tone: "success" });
  } else {
    chips.push({ label: "ভুল", tone: "danger" });
  }

  return chips;
}
