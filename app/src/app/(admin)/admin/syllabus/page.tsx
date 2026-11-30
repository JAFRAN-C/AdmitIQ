import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { toBanglaNumber } from "@/lib/utils";

export default function AdminSyllabusPage() {
  const botany = NCTB_CHAPTERS.filter((c) => c.subject === "botany");
  const zoology = NCTB_CHAPTERS.filter((c) => c.subject === "zoology");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold font-heading text-ink">
          অফিসিয়াল NCTB এইচএসসি জীববিজ্ঞান সিলেবাস
        </h1>
        <p className="text-xs text-ink/60 mt-1">
          মোট ২৪টি অধ্যায় (১২টি উদ্ভিদবিজ্ঞান + ১২টি প্রাণিবিজ্ঞান)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Botany */}
        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-surface-border pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-accent" />
            <h2 className="text-sm font-bold text-ink">১ম পত্র: উদ্ভিদবিজ্ঞান ({toBanglaNumber(12)}টি অধ্যায়)</h2>
          </div>
          <div className="space-y-2">
            {botany.map((ch) => (
              <div key={ch.id} className="p-2.5 rounded-xl border border-surface-border/60 bg-ground/40 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  {toBanglaNumber(ch.chapterNo)}. {ch.nameBn}
                </span>
                <span className="text-ink/50 font-mono">{ch.nameEn}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Zoology */}
        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-surface-border pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <h2 className="text-sm font-bold text-ink">২য় পত্র: প্রাণিবিজ্ঞান ({toBanglaNumber(12)}টি অধ্যায়)</h2>
          </div>
          <div className="space-y-2">
            {zoology.map((ch) => (
              <div key={ch.id} className="p-2.5 rounded-xl border border-surface-border/60 bg-ground/40 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  {toBanglaNumber(ch.chapterNo)}. {ch.nameBn}
                </span>
                <span className="text-ink/50 font-mono">{ch.nameEn}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
