import Link from "next/link";
import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { QUESTIONS_BANK } from "@/content/questionsBank";
import { toBanglaNumber } from "@/lib/utils";
import { CheckCircle2, AlertCircle, UploadCloud, Plus, BookOpen } from "lucide-react";

export function AdminOverview() {
  const MIN_APPROVED = 30;

  // Real database/content counts
  const chapterCounts: Record<number, number> = {};
  QUESTIONS_BANK.forEach((q) => {
    chapterCounts[q.chapterId] = (chapterCounts[q.chapterId] || 0) + 1;
  });

  const totalQuestions = QUESTIONS_BANK.length;
  let unlockedChapters = 0;

  NCTB_CHAPTERS.forEach((ch) => {
    if ((chapterCounts[ch.id] || 0) >= MIN_APPROVED) {
      unlockedChapters++;
    }
  });

  return (
    <div className="space-y-6">
      {/* 4 Core Content Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-surface-card border border-surface-border rounded-xl p-4">
          <span className="text-xs text-ink/60 font-mono block">মোট NCTB অধ্যায়</span>
          <span className="text-2xl font-bold font-heading text-ink mt-1 block">
            {toBanglaNumber(NCTB_CHAPTERS.length)}
          </span>
          <span className="text-[11px] text-ink/50 mt-1 block">১২ উদ্ভিদ + ১২ প্রাণি</span>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-xl p-4">
          <span className="text-xs text-ink/60 font-mono block">অনুমোদিত প্রশ্নসংখ্যা</span>
          <span className="text-2xl font-bold font-heading text-emerald-600 mt-1 block">
            {toBanglaNumber(totalQuestions)}
          </span>
          <span className="text-[11px] text-emerald-700/70 mt-1 block">শিক্ষার্থীদের জন্য প্রস্তুত</span>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-xl p-4">
          <span className="text-xs text-ink/60 font-mono block">আনলকড অধ্যায়</span>
          <span className="text-2xl font-bold font-heading text-accent mt-1 block">
            {toBanglaNumber(unlockedChapters)} / {toBanglaNumber(NCTB_CHAPTERS.length)}
          </span>
          <span className="text-[11px] text-ink/50 mt-1 block">ন্যূনতম ৩০টি প্রশ্ন প্রয়োজন</span>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-xl p-4">
          <span className="text-xs text-ink/60 font-mono block">রিভিউ বাকি (ড্রাফট)</span>
          <span className="text-2xl font-bold font-heading text-amber-600 mt-1 block">
            {toBanglaNumber(0)}
          </span>
          <span className="text-[11px] text-amber-700/70 mt-1 block">কিউ সম্পূর্ণ পরিষ্কার</span>
        </div>
      </div>

      {/* Chapter-by-Chapter Content Status */}
      <div className="bg-surface-card border border-surface-border rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-ink">অধ্যায়ভিত্তিক প্রশ্নের স্থিতি</h2>
            <p className="text-xs text-ink/60 mt-0.5">
              প্রতিটি অধ্যায়ে ন্যূনতম ৩০টি প্রশ্ন থাকলে শিক্ষার্থীরা সেটি প্র্যাকটিস করতে পারে
            </p>
          </div>
          <Link
            href="/admin/import"
            className="px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-accent-hover transition-colors shadow-xs"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>নতুন প্রশ্ন যোগ</span>
          </Link>
        </div>

        <div className="divide-y divide-surface-border/60">
          {NCTB_CHAPTERS.map((ch) => {
            const count = chapterCounts[ch.id] || 0;
            const isUnlocked = count >= MIN_APPROVED;
            const pct = Math.min(100, Math.round((count / MIN_APPROVED) * 100));

            return (
              <div key={ch.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-ink/60">
                      {toBanglaNumber(ch.chapterNo)}.
                    </span>
                    <span className="text-sm font-semibold text-ink truncate">
                      {ch.nameBn}
                    </span>
                    <span className="text-[10px] font-mono uppercase bg-ground border border-surface-border px-1.5 py-0.2 rounded text-ink/60">
                      {ch.subject === "botany" ? "১ম পত্র" : "২য় পত্র"}
                    </span>
                  </div>

                  {/* Real progress bar toward MIN_APPROVED */}
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="w-36 bg-surface-muted h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isUnlocked ? "bg-emerald-600" : "bg-amber-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-ink/60">
                      {toBanglaNumber(count)} / {toBanglaNumber(MIN_APPROVED)}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>উন্মুক্ত</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 text-xs font-medium border border-amber-200">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>প্রশ্ন যোগ হচ্ছে</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
