import { toBanglaNumber } from "@/lib/utils";

interface OrbitVisualProps {
  totalChapters: number;
  readyChapters?: number;
  approvedQuestions: number;
}

export function OrbitVisual({
  totalChapters,
  readyChapters = totalChapters,
  approvedQuestions,
}: OrbitVisualProps) {
  const allReady = readyChapters >= totalChapters;

  return (
    <div className="relative w-[320px] h-[320px] sm:w-[430px] sm:h-[430px] mx-auto flex items-center justify-center select-none overflow-hidden sm:overflow-visible">
      {/* Orbit 4 (Outermost) */}
      <div className="absolute w-[302px] h-[302px] sm:w-[408px] sm:h-[408px] rounded-full border border-surface-border/70 animate-[spin_60s_linear_infinite]">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-2.5 py-0.5 rounded-full border border-pattern-mastered shadow-xs text-[10px] font-mono font-bold text-ink/70 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-mastered shrink-0" />
          <span>আয়ত্তকৃত (Mastered)</span>
        </div>
      </div>

      {/* Orbit 3 */}
      <div className="absolute w-[252px] h-[252px] sm:w-[344px] sm:h-[344px] rounded-full border border-surface-border/80 animate-[spin_45s_linear_infinite_reverse]">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-2.5 py-0.5 rounded-full border border-pattern-switched shadow-xs text-[10px] font-mono font-bold text-accent flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-switched shrink-0" />
          <span>অপশন পরিবর্তন</span>
        </div>
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-2.5 py-0.5 rounded-full border border-pattern-skipped shadow-xs text-[10px] font-mono font-bold text-ink/60 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-skipped shrink-0" />
          <span>বাদ দেওয়া</span>
        </div>
      </div>

      {/* Orbit 2 */}
      <div className="absolute w-[202px] h-[202px] sm:w-[280px] sm:h-[280px] rounded-full border border-surface-border animate-[spin_30s_linear_infinite]">
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-2.5 py-0.5 rounded-full border border-pattern-slow shadow-xs text-[10px] font-mono font-bold text-amber-800 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-slow shrink-0" />
          <span>স্মৃতি মন্থরতা (Slow)</span>
        </div>
      </div>

      {/* Orbit 1 (Innermost) */}
      <div className="absolute w-[152px] h-[152px] sm:w-[216px] sm:h-[216px] rounded-full border border-red-200 animate-[spin_20s_linear_infinite_reverse]">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-2 py-0.5 rounded-full border border-pattern-danger shadow-xs text-[10px] font-mono font-bold text-pattern-dangerText flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-danger shrink-0" />
          <span>ভুল ধারণা (-০.২৫)</span>
        </div>
      </div>

      {/* Center Core: Real Bank Counts */}
      <div className="relative z-10 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-surface-card border-2 border-surface-border shadow-md flex flex-col items-center justify-center text-center p-2">
        <span className="text-[9px] sm:text-[10px] font-mono font-semibold text-accent uppercase tracking-wider">
          সিলেবাস ও ভেরিফাইড
        </span>
        <div className="text-base sm:text-xl font-bold font-heading text-ink leading-tight mt-0.5">
          {allReady
            ? `${toBanglaNumber(totalChapters)} অধ্যায়`
            : `${toBanglaNumber(readyChapters)}/${toBanglaNumber(totalChapters)}`}
        </div>
        <span className="text-[10px] sm:text-[11px] font-mono font-medium text-emerald-700 mt-0.5">
          {toBanglaNumber(approvedQuestions)}টি প্রশ্ন প্রস্তুত
        </span>
      </div>
    </div>
  );
}
