import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { QUESTIONS_BANK } from "@/content/questionsBank";
import { toBanglaNumber } from "@/lib/utils";

interface ChapterCoverageSectionProps {
  onSelectChapter?: (chapterId: number) => void;
}

export function ChapterCoverageSection({ onSelectChapter }: ChapterCoverageSectionProps) {
  const MIN_APPROVED = 10;

  const counts: Record<number, number> = {};
  QUESTIONS_BANK.forEach((q) => {
    counts[q.chapterId] = (counts[q.chapterId] || 0) + 1;
  });

  return (
    <section id="chapters" className="py-16 sm:py-24 space-y-10">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
          সিলেবাস কভারেজ
        </span>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-ink">
          সম্পূর্ণ NCTB এইচএসসি জীববিজ্ঞান পাঠ্যক্রম
        </h2>
        <p className="text-sm text-ink/70 bn-text">
          কোনো কৃত্রিম পরিসংখ্যান নয়; আমাদের ডেটাবেসে থাকা প্রতিটি ভেরিফাইড প্রশ্নের বাস্তব হিসাব। প্রস্তুত অধ্যায়ে ক্লিক করেই পরীক্ষা শুরু করো।
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {NCTB_CHAPTERS.map((ch) => {
          const count = counts[ch.id] || 0;
          const isUnlocked = count >= MIN_APPROVED;
          const isInteractive = isUnlocked && Boolean(onSelectChapter);

          const inner = (
            <>
              <div className="flex items-center gap-2.5 min-w-0 text-left">
                <span className="w-6 h-6 rounded-md bg-ground border border-surface-border font-mono font-bold text-ink/70 flex items-center justify-center shrink-0">
                  {toBanglaNumber(ch.chapterNo)}
                </span>
                <div className="min-w-0">
                  <span className="font-semibold text-ink truncate block">
                    {ch.nameBn}
                  </span>
                  <span className="text-[11px] text-ink/50 font-mono">
                    {ch.subject === "botany" ? "১ম পত্র" : "২য় পত্র"}
                  </span>
                </div>
              </div>

              <div className="shrink-0 text-right">
                {isUnlocked ? (
                  <span className="font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 block">
                    {toBanglaNumber(count)} প্রশ্ন
                  </span>
                ) : (
                  <span className="font-mono text-amber-800 text-[11px] bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 block">
                    প্রশ্ন যোগ হচ্ছে ({toBanglaNumber(count)}/{toBanglaNumber(MIN_APPROVED)})
                  </span>
                )}
              </div>
            </>
          );

          if (isInteractive && onSelectChapter) {
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className="w-full p-3.5 rounded-xl border border-surface-border hover:border-accent/60 bg-surface-card flex items-center justify-between text-xs shadow-2xs transition-colors"
              >
                {inner}
              </button>
            );
          }

          return (
            <div
              key={ch.id}
              className="p-3.5 rounded-xl border border-surface-border bg-surface-card flex items-center justify-between text-xs shadow-2xs"
            >
              {inner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
