import Link from "next/link";
import { CHAPTERS } from "@/content/chapters";
import { toBanglaNumber } from "@/lib/utils";
import { BarChart2, Award, Clock, ArrowRight } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { ExamDateTracker } from "@/features/tracker/ExamDateTracker";

export default function ProgressPage() {
  return (
    <StudentShell>
      <div className="space-y-6 pb-12">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
            তোমার অগ্রগতি ও প্রস্তুতি চার্ট
          </h1>
          <p className="text-sm text-ink/70 bn-text">
            প্রতিটি অধ্যায়ের নির্ভুলতা ও উত্তরের গতির ধারাবাহিক রিপোর্ট
          </p>
        </div>

        {/* Admission Countdown Tracker */}
        <ExamDateTracker />

        {/* Aggregate Stats */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-center">
            <span className="text-[11px] text-ink/60 block font-mono">মোট পরীক্ষা</span>
            <span className="text-lg sm:text-xl font-bold text-ink mt-0.5 block font-heading">
              {toBanglaNumber(4)}
            </span>
          </div>
          <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-center">
            <span className="text-[11px] text-ink/60 block font-mono">গড় নির্ভুলতা</span>
            <span className="text-lg sm:text-xl font-bold text-accent mt-0.5 block font-heading">
              ৭৮%
            </span>
          </div>
          <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-center">
            <span className="text-[11px] text-ink/60 block font-mono">গড় সময়/MCQ</span>
            <span className="text-lg sm:text-xl font-bold text-emerald-700 mt-0.5 block font-heading">
              {toBanglaNumber(5.2)} সে.
            </span>
          </div>
        </div>

        {/* Chapter by Chapter Timeline */}
        <section className="bg-surface-card border border-surface-border rounded-2xl p-4 sm:p-5 space-y-4">
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Award className="w-4 h-4 text-accent" />
            <span>অধ্যায়ভিত্তিক পারফরম্যান্স</span>
          </h2>

          <div className="space-y-3">
            {CHAPTERS.slice(0, 5).map((ch, idx) => {
              const acc = [85, 70, 90, 60, 75][idx];
              return (
                <div
                  key={ch.id}
                  className="p-3 rounded-xl border border-surface-border/60 bg-ground/40 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-ink/60">
                        {toBanglaNumber(ch.chapterNo)}.
                      </span>
                      <span className="text-xs font-semibold text-ink">{ch.nameBn}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-accent">
                      {toBanglaNumber(acc)}% নির্ভুল
                    </span>
                  </div>

                  <div className="w-full bg-surface-muted h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        acc >= 80 ? "bg-emerald-600" : acc >= 70 ? "bg-accent" : "bg-amber-500"
                      }`}
                      style={{ width: `${acc}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </StudentShell>
  );
}
