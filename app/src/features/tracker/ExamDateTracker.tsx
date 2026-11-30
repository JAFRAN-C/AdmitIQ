"use client";

import { useState } from "react";
import { Calendar, AlertCircle, Clock, ChevronRight } from "lucide-react";
import { toBanglaNumber } from "@/lib/utils";

interface TargetExam {
  id: string;
  nameBn: string;
  targetDate: string; // YYYY-MM-DD
  formDeadline: string;
  totalSeats: number;
  descriptionBn: string;
}

const ADMISSION_EXAMS: TargetExam[] = [
  {
    id: "mbbsh",
    nameBn: "জাতীয় এমবিবিএস ভর্তি পরীক্ষা ২০২৬",
    targetDate: "2026-02-13",
    formDeadline: "২০২৬ সালের জানুয়ারি",
    totalSeats: 5380,
    descriptionBn: "ডিজিএইচএস অনুমোদিত সরকারি ও বেসরকারি মেডিকেল কলেজ",
  },
  {
    id: "bds",
    nameBn: "বিডিএস (ডেন্টাল) ভর্তি পরীক্ষা ২০২৬",
    targetDate: "2026-02-27",
    formDeadline: "২০২৬ সালের জানুয়ারি",
    totalSeats: 545,
    descriptionBn: "সরকারি ডেন্টাল কলেজ ও ডেন্টাল ইউনিট",
  },
  {
    id: "afmc",
    nameBn: "আর্মড ফোর্সেস মেডিকেল কলেজ (AFMC)",
    targetDate: "2026-03-06",
    formDeadline: "২০২৬ সালের ফেব্রুয়ারি",
    totalSeats: 125,
    descriptionBn: "আર્মি মেডিকেল ও সামরিক কমান্ড পরিচালিত",
  },
];

export function ExamDateTracker() {
  const [selectedExam, setSelectedExam] = useState<string>("mbbsh");

  const current = ADMISSION_EXAMS.find((e) => e.id === selectedExam) || ADMISSION_EXAMS[0];

  // Calculate days remaining from today
  const targetTime = new Date(current.targetDate).getTime();
  const now = Date.now();
  const diffDays = Math.max(0, Math.ceil((targetTime - now) / (1000 * 60 * 60 * 24)));

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
      {/* Title & Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-border/60 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-ink text-sm sm:text-base">
              মেডিকেল ভর্তি পরীক্ষা ও আবেদন ট্র্যাকার
            </h3>
            <p className="text-[11px] text-ink/60">সরাসরি কাউন্টডাউন ও আসন তথ্য</p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex bg-ground p-1 rounded-xl border border-surface-border gap-1 text-xs font-medium">
          {ADMISSION_EXAMS.map((exam) => (
            <button
              key={exam.id}
              onClick={() => setSelectedExam(exam.id)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                selectedExam === exam.id
                  ? "bg-white text-ink font-semibold shadow-xs"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              {exam.id.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Countdown Hero Box */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
        <div className="p-3 rounded-xl bg-accent-light/50 border border-accent/20">
          <span className="text-[11px] text-accent font-mono block font-semibold">বাকি আছে</span>
          <span className="text-xl sm:text-2xl font-bold font-heading text-accent mt-0.5 block">
            {toBanglaNumber(diffDays)} দিন
          </span>
        </div>
        <div className="p-3 rounded-xl bg-ground/80 border border-surface-border">
          <span className="text-[11px] text-ink/60 font-mono block">সরকারি আসন</span>
          <span className="text-xl sm:text-2xl font-bold font-heading text-ink mt-0.5 block">
            {toBanglaNumber(current.totalSeats)}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-ground/80 border border-surface-border">
          <span className="text-[11px] text-ink/60 font-mono block">সম্ভাব্য তারিখ</span>
          <span className="text-xs sm:text-sm font-bold font-heading text-ink mt-1.5 block">
            {current.targetDate}
          </span>
        </div>
      </div>

      {/* Info Notice Banner */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 bn-text">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold">{current.nameBn}</p>
          <p className="text-amber-800/80">
            আবেদন সময়সীমা: {current.formDeadline}। পরীক্ষার হলে প্রতি প্রশ্নে বরাদ্দ মাত্র ৩৬ সেকেন্ড।
          </p>
        </div>
      </div>
    </div>
  );
}
