import { toBanglaNumber } from "@/lib/utils";

interface OrbitVisualProps {
  totalChapters: number;
  approvedQuestions: number;
}

export function OrbitVisual({ totalChapters, approvedQuestions }: OrbitVisualProps) {
  return (
    <div className="relative w-full max-w-[420px] aspect-square mx-auto flex items-center justify-center select-none overflow-hidden sm:overflow-visible">
      {/* Orbit 4 (Outermost: 380px) */}
      <div className="absolute w-[360px] h-[360px] sm:w-[380px] sm:h-[380px] rounded-full border border-surface-border/70 animate-[spin_60s_linear_infinite]">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full border border-pattern-mastered shadow-xs text-[10px] font-mono font-bold text-ink/70 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-mastered" />
          <span>আয়ত্তকৃত (Mastered)</span>
        </div>
      </div>

      {/* Orbit 3 (300px) */}
      <div className="absolute w-[280px] h-[280px] sm:w-[300px] sm:h-[300px] rounded-full border border-surface-border/80 animate-[spin_45s_linear_infinite_reverse]">
        <div className="absolute top-1/2 -right-4 -translate-y-1/2 bg-white px-2 py-0.5 rounded-full border border-pattern-switched shadow-xs text-[10px] font-mono font-bold text-accent flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-switched" />
          <span>অপশন পরিবর্তন</span>
        </div>
        <div className="absolute top-1/2 -left-4 -translate-y-1/2 bg-white px-2 py-0.5 rounded-full border border-pattern-skipped shadow-xs text-[10px] font-mono font-bold text-ink/60 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-skipped" />
          <span>বাদ দেওয়া</span>
        </div>
      </div>

      {/* Orbit 2 (220px) */}
      <div className="absolute w-[200px] h-[200px] sm:w-[220px] sm:h-[220px] rounded-full border border-surface-border animate-[spin_30s_linear_infinite]">
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full border border-pattern-slow shadow-xs text-[10px] font-mono font-bold text-amber-800 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-slow" />
          <span>স্মৃতি মন্থরতা (Slow)</span>
        </div>
      </div>

      {/* Orbit 1 (Innermost: 150px) */}
      <div className="absolute w-[140px] h-[140px] sm:w-[150px] sm:h-[150px] rounded-full border border-red-200 animate-[spin_20s_linear_infinite_reverse]">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full border border-pattern-danger shadow-xs text-[10px] font-mono font-bold text-pattern-dangerText flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-pattern-danger" />
          <span>ভুল ধারণা (-০.২৫)</span>
        </div>
      </div>

      {/* Center Core: Real DB Counts */}
      <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-surface-card border-2 border-surface-border shadow-md flex flex-col items-center justify-center text-center p-2">
        <span className="text-[10px] font-mono font-semibold text-accent uppercase tracking-wider">
          সিলেবাস ও ভেরিফাইড
        </span>
        <div className="text-xl sm:text-2xl font-bold font-heading text-ink leading-tight mt-0.5">
          {toBanglaNumber(totalChapters)} <span className="text-xs font-normal text-ink/60">অধ্যায়</span>
        </div>
        <span className="text-[11px] font-mono font-medium text-emerald-600 mt-0.5">
          {toBanglaNumber(approvedQuestions)}+ প্রশ্ন প্রস্তুত
        </span>
      </div>
    </div>
  );
}
