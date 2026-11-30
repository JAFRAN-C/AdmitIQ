import Link from "next/link";
import { CHAPTERS } from "@/content/chapters";
import { toBanglaNumber } from "@/lib/utils";
import { ArrowRight, BookOpen, CheckCircle2, Clock } from "lucide-react";

export default function ChaptersPage() {
  const botany = CHAPTERS.filter((c) => c.paper === "1st_paper");
  const zoology = CHAPTERS.filter((c) => c.paper === "2nd_paper");

  return (
    <div className="space-y-6 pb-12">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
          সিলেবাস ও অধ্যায় তালিকা
        </h1>
        <p className="text-sm text-ink/70 bn-text">
          এইচএসসি জীববিজ্ঞান ১ম ও ২য় পত্রের ১৮টি মেডিকেল গুরুত্বপূর্ণ অধ্যায়
        </p>
      </div>

      {/* Botany */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 border-b border-surface-border pb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-accent" />
          <h2 className="text-base font-semibold text-ink">
            ১ম পত্র: উদ্ভিদবিজ্ঞান ({toBanglaNumber(botany.length)}টি অধ্যায়)
          </h2>
        </div>

        <div className="space-y-2.5">
          {botany.map((ch) => (
            <Link
              key={ch.id}
              href={`/exam/start?chapterId=${ch.id}`}
              className="bg-surface-card border border-surface-border hover:border-accent/50 rounded-xl p-3.5 flex items-center justify-between transition-all group shadow-xs"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-ground border border-surface-border text-xs font-mono font-bold flex items-center justify-center text-ink/80 group-hover:bg-accent group-hover:text-white transition-colors">
                  {toBanglaNumber(ch.chapterNo)}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                    {ch.nameBn}
                  </h3>
                  <span className="text-xs text-ink/60 font-mono">
                    {ch.nameEn}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-accent-light text-accent">
                  পরীক্ষা দাও
                </span>
                <ArrowRight className="w-4 h-4 text-ink/40 group-hover:text-accent transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Zoology */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 border-b border-surface-border pb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          <h2 className="text-base font-semibold text-ink">
            ২য় পত্র: প্রাণিবিজ্ঞান ({toBanglaNumber(zoology.length)}টি অধ্যায়)
          </h2>
        </div>

        <div className="space-y-2.5">
          {zoology.map((ch) => (
            <Link
              key={ch.id}
              href={`/exam/start?chapterId=${ch.id}`}
              className="bg-surface-card border border-surface-border hover:border-accent/50 rounded-xl p-3.5 flex items-center justify-between transition-all group shadow-xs"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-ground border border-surface-border text-xs font-mono font-bold flex items-center justify-center text-ink/80 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  {toBanglaNumber(ch.chapterNo)}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink group-hover:text-emerald-700 transition-colors">
                    {ch.nameBn}
                  </h3>
                  <span className="text-xs text-ink/60 font-mono">
                    {ch.nameEn}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                  পরীক্ষা দাও
                </span>
                <ArrowRight className="w-4 h-4 text-ink/40 group-hover:text-emerald-700 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
