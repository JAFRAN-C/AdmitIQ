import Link from "next/link";
import { ArrowRight, Sparkles, BookOpen, Clock, Target } from "lucide-react";
import { CHAPTERS } from "@/content/chapters";
import { toBanglaNumber } from "@/lib/utils";

export default function HomePage() {
  const nextChapter = CHAPTERS[0]; // Ch 1: Cell & Its Structure

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Welcome & Next Step Hero Card */}
      <section className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-accent text-xs font-mono uppercase tracking-wider font-semibold">
          <Sparkles className="w-4 h-4" />
          <span>পরবর্তী পদক্ষেপ</span>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
            {nextChapter.nameBn}
          </h1>
          <p className="text-sm text-ink/70 mt-1 bn-text">
            উদ্ভিদবিজ্ঞান • অধ্যায় {toBanglaNumber(nextChapter.chapterNo)} • মেডিকেল ভর্তি পরীক্ষার গুরুত্বপূর্ণ টপিক
          </p>
        </div>

        {/* 3 Sentences on what this does */}
        <div className="bg-ground/60 border border-surface-border/60 rounded-xl p-3.5 text-xs sm:text-sm text-ink/80 space-y-1 bn-text">
          <p>• <strong>কী পরীক্ষা:</strong> কোষের অঙ্গাণু ও তাদের কাজের ওপর ১০টি বাছাই করা প্রশ্ন।</p>
          <p>• <strong>সুবিধা:</strong> তোমার সময় ও দ্বিধা দেখে ভুলগুলো আলাদা করে নোট বানিয়ে দেওয়া হবে।</p>
          <p>• <strong>সময়:</strong> মাত্র ৬ মিনিট লাগবে।</p>
        </div>

        {/* Big Single Main Action Button */}
        <Link
          href={`/exam/demo-exam?chapterId=${nextChapter.id}`}
          className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm text-base"
        >
          <span>পরীক্ষা শুরু করো</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* 2. Quick Syllabus Status */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-accent" />
            <span>সিলেবাস প্রস্তুতি</span>
          </h2>
          <Link
            href="/chapters"
            className="text-xs text-accent hover:underline font-medium flex items-center gap-1"
          >
            <span>সবগুলো অধ্যায়</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-surface-card border border-surface-border rounded-xl p-4">
            <span className="text-xs text-ink/60 font-mono">উদ্ভিদবিজ্ঞান (১ম পত্র)</span>
            <div className="text-xl sm:text-2xl font-bold text-ink mt-1 font-heading">
              {toBanglaNumber(9)} <span className="text-xs font-normal text-ink/60">অধ্যায়</span>
            </div>
            <div className="w-full bg-surface-muted h-1.5 rounded-full mt-3 overflow-hidden">
              <div className="bg-accent h-full rounded-full w-1/3" />
            </div>
          </div>

          <div className="bg-surface-card border border-surface-border rounded-xl p-4">
            <span className="text-xs text-ink/60 font-mono">প্রাণিবিজ্ঞান (২য় পত্র)</span>
            <div className="text-xl sm:text-2xl font-bold text-ink mt-1 font-heading">
              {toBanglaNumber(9)} <span className="text-xs font-normal text-ink/60">অধ্যায়</span>
            </div>
            <div className="w-full bg-surface-muted h-1.5 rounded-full mt-3 overflow-hidden">
              <div className="bg-accent h-full rounded-full w-1/4" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Recent Pattern Strip / How AdmitIQ Works */}
      <section className="bg-surface-card border border-surface-border rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
          <Target className="w-4 h-4 text-accent" />
          <span>কীভাবে AdmitIQ কাজ করে?</span>
        </h2>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2.5 rounded-xl bg-ground border border-surface-border/50">
            <span className="font-bold text-ink block">১. পরীক্ষা দাও</span>
            <span className="text-[11px] text-ink/60 mt-1 block">নীরবে আচরণ ট্র্যাক হয়</span>
          </div>
          <div className="p-2.5 rounded-xl bg-ground border border-surface-border/50">
            <span className="font-bold text-ink block">২. নোট পাও</span>
            <span className="text-[11px] text-ink/60 mt-1 block">ভুলের প্যাটার্ন অনুযায়ী</span>
          </div>
          <div className="p-2.5 rounded-xl bg-ground border border-surface-border/50">
            <span className="font-bold text-ink block">৩. আবার চেষ্টা</span>
            <span className="text-[11px] text-ink/60 mt-1 block">দ্বিধা দূর না হওয়া পর্যন্ত</span>
          </div>
        </div>
      </section>
    </div>
  );
}
