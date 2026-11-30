import { Clock, SkipForward } from "lucide-react";
import { toBanglaNumber } from "@/lib/utils";

interface ExamHeaderProps {
  currentIndex: number;
  totalCount: number;
  remainingSeconds: number;
  onSkip: () => void;
}

export function ExamHeader({
  currentIndex,
  totalCount,
  remainingSeconds,
  onSkip,
}: ExamHeaderProps) {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const timeFormatted = `${toBanglaNumber(String(mins).padStart(2, "0"))}:${toBanglaNumber(
    String(secs).padStart(2, "0")
  )}`;

  const isLowTime = remainingSeconds <= 60;

  return (
    <div className="flex items-center justify-between border-b border-surface-border pb-3">
      {/* Question Counter */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono font-bold bg-ground border border-surface-border px-2 py-1 rounded-md text-ink/80">
          প্রশ্ন {toBanglaNumber(currentIndex + 1)} / {toBanglaNumber(totalCount)}
        </span>
      </div>

      {/* Timer */}
      <div
        className={`flex items-center gap-1.5 font-mono text-sm font-semibold px-2.5 py-1 rounded-md transition-colors ${
          isLowTime
            ? "bg-red-50 text-red-600 border border-red-200 animate-pulse"
            : "bg-ground text-ink/80 border border-surface-border"
        }`}
      >
        <Clock className="w-4 h-4" />
        <span>{timeFormatted}</span>
      </div>

      {/* Skip Button */}
      <button
        type="button"
        onClick={onSkip}
        className="flex items-center gap-1 text-xs font-medium text-ink/60 hover:text-ink hover:bg-surface-muted px-2.5 py-1 rounded-md transition-colors border border-transparent hover:border-surface-border"
        title="পরে ফিরে আসার জন্য বাদ দাও"
      >
        <span>বাদ দাও</span>
        <SkipForward className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
