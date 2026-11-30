import { Clock, SkipForward, Flame } from "lucide-react";
import { toBanglaNumber } from "@/lib/utils";

interface ExamHeaderProps {
  currentIndex: number;
  totalCount: number;
  remainingSeconds: number;
  onSkip: () => void;
  isPressureMode?: boolean;
  onTogglePressureMode?: () => void;
  questionSecondsRemaining?: number;
}

export function ExamHeader({
  currentIndex,
  totalCount,
  remainingSeconds,
  onSkip,
  isPressureMode = false,
  onTogglePressureMode,
  questionSecondsRemaining,
}: ExamHeaderProps) {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const timeFormatted = `${toBanglaNumber(String(mins).padStart(2, "0"))}:${toBanglaNumber(
    String(secs).padStart(2, "0")
  )}`;

  const isLowTime = remainingSeconds <= 60;

  return (
    <div className="space-y-2 border-b border-surface-border pb-3">
      <div className="flex items-center justify-between">
        {/* Question Counter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold bg-ground border border-surface-border px-2 py-1 rounded-md text-ink/80">
            প্রশ্ন {toBanglaNumber(currentIndex + 1)} / {toBanglaNumber(totalCount)}
          </span>

          {/* Pressure mode toggle */}
          {onTogglePressureMode && (
            <button
              type="button"
              onClick={onTogglePressureMode}
              className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md border transition-all ${
                isPressureMode
                  ? "bg-red-50 text-red-600 border-red-200"
                  : "bg-ground text-ink/60 border-surface-border hover:text-ink"
              }`}
              title="আসল ভর্তি পরীক্ষার মতো প্রতি প্রশ্নে ৩৬ সেকেন্ড বরাদ্দ"
            >
              <Flame className={`w-3 h-3 ${isPressureMode ? "text-red-500 fill-red-500" : ""}`} />
              <span>হল প্রেশার</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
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
      </div>

      {/* Pressure Mode Per-Question Tension Bar */}
      {isPressureMode && questionSecondsRemaining !== undefined && (
        <div className="space-y-1 pt-1">
          <div className="flex justify-between items-center text-[10px] font-mono text-ink/60">
            <span>এই প্রশ্নের বরাদ্দ সময় (৩৬ সে.)</span>
            <span
              className={
                questionSecondsRemaining <= 8
                  ? "text-red-600 font-bold"
                  : questionSecondsRemaining <= 16
                  ? "text-amber-600 font-bold"
                  : "text-ink/80"
              }
            >
              বাকি: {toBanglaNumber(questionSecondsRemaining)} সে.
            </span>
          </div>
          <div className="w-full bg-surface-muted h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                questionSecondsRemaining <= 8
                  ? "bg-red-500"
                  : questionSecondsRemaining <= 16
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${Math.min(100, (questionSecondsRemaining / 36) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
