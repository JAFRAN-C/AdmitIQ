import Link from "next/link";
import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { QUESTIONS_BANK } from "@/content/questionsBank";
import { toBanglaNumber } from "@/lib/utils";
import { ArrowRight, BookOpen, AlertCircle, CheckCircle2 } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { ExamDateTracker } from "@/features/tracker/ExamDateTracker";

export default function ChaptersPage() {
  const MIN_APPROVED = 10;

  // Real question count per chapter from verified questions bank
  const questionCounts: Record<number, number> = {};
  QUESTIONS_BANK.forEach((q) => {
    questionCounts[q.chapterId] = (questionCounts[q.chapterId] || 0) + 1;
  });

  const botany = NCTB_CHAPTERS.filter((c) => c.subject === "botany");
  const zoology = NCTB_CHAPTERS.filter((c) => c.subject === "zoology");

  return (
    <StudentShell>
      <div className="space-y-6 pb-12">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
          সিলেবাস ও অধ্যায় তালিকা
        </h1>
        <p className="text-sm text-ink/70 bn-text">
          অফিসিয়াল NCTB এইচএসসি জীববিজ্ঞান ১ম ও ২য় পত্রের ২৪টি অধ্যায়। প্রস্তুত অধ্যায়ে ক্লিক করেই অনুশীলন পরীক্ষা শুরু করো।
        </p>
      </div>

      {/* Target Admission Exam Tracker */}
      <ExamDateTracker />

      {/* Botany */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-surface-border pb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-accent" />
            <h2 className="text-base font-semibold text-ink">
              ১ম পত্র: উদ্ভিদবিজ্ঞান ({toBanglaNumber(botany.length)}টি অধ্যায়)
            </h2>
          </div>
        </div>

        <div className="space-y-2.5">
          {botany.map((ch) => {
            const count = questionCounts[ch.id] || 0;
            const isUnlocked = count >= MIN_APPROVED;

            return isUnlocked ? (
              <Link
                key={ch.id}
                href={`/exam/ch_${ch.id}_${Date.now()}?chapterId=${ch.id}`}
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
                      {ch.nameEn} • {toBanglaNumber(count)}টি প্রশ্ন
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
            ) : (
              <div
                key={ch.id}
                className="bg-surface-card/60 border border-surface-border/60 rounded-xl p-3.5 flex items-center justify-between opacity-80"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-ground border border-surface-border text-xs font-mono font-bold flex items-center justify-center text-ink/40">
                    {toBanglaNumber(ch.chapterNo)}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink/70">
                      {ch.nameBn}
                    </h3>
                    <span className="text-xs text-ink/50 font-mono">
                      {ch.nameEn}
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                  <AlertCircle className="w-3 h-3 text-amber-600" />
                  <span>প্রশ্ন যোগ হচ্ছে ({toBanglaNumber(count)}/{toBanglaNumber(MIN_APPROVED)})</span>
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Zoology */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-surface-border pb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <h2 className="text-base font-semibold text-ink">
              ২য় পত্র: প্রাণিবিজ্ঞান ({toBanglaNumber(zoology.length)}টি অধ্যায়)
            </h2>
          </div>
        </div>

        <div className="space-y-2.5">
          {zoology.map((ch) => {
            const count = questionCounts[ch.id] || 0;
            const isUnlocked = count >= MIN_APPROVED;

            return isUnlocked ? (
              <Link
                key={ch.id}
                href={`/exam/ch_${ch.id}_${Date.now()}?chapterId=${ch.id}`}
                className="bg-surface-card border border-surface-border hover:border-emerald-500/50 rounded-xl p-3.5 flex items-center justify-between transition-all group shadow-xs"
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
                      {ch.nameEn} • {toBanglaNumber(count)}টি প্রশ্ন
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
            ) : (
              <div
                key={ch.id}
                className="bg-surface-card/60 border border-surface-border/60 rounded-xl p-3.5 flex items-center justify-between opacity-80"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-ground border border-surface-border text-xs font-mono font-bold flex items-center justify-center text-ink/40">
                    {toBanglaNumber(ch.chapterNo)}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink/70">
                      {ch.nameBn}
                    </h3>
                    <span className="text-xs text-ink/50 font-mono">
                      {ch.nameEn}
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                  <AlertCircle className="w-3 h-3 text-amber-600" />
                  <span>প্রশ্ন যোগ হচ্ছে ({toBanglaNumber(count)}/{toBanglaNumber(MIN_APPROVED)})</span>
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
    </StudentShell>
  );
}
