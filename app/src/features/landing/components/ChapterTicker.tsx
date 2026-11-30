import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { toBanglaNumber } from "@/lib/utils";

export function ChapterTicker() {
  // Double list for infinite seamless marquee
  const tickerItems = [...NCTB_CHAPTERS, ...NCTB_CHAPTERS];

  return (
    <div className="w-full border-y border-surface-border bg-ground/50 py-3 overflow-hidden select-none">
      <div className="flex items-center gap-6 whitespace-nowrap animate-[marquee_40s_linear_infinite] hover:[animation-play-state:paused]">
        {tickerItems.map((ch, idx) => (
          <div
            key={idx}
            className="inline-flex items-center gap-2 text-xs font-medium text-ink/70 px-3 py-1 rounded-full bg-surface-card border border-surface-border shadow-2xs"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="font-mono text-[11px] text-ink/50">
              {ch.subject === "botany" ? "উদ্ভিদ" : "প্রাণি"} {toBanglaNumber(ch.chapterNo)}:
            </span>
            <span className="font-semibold text-ink">{ch.nameBn}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
