"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MEDICAL_COLLEGES } from "@/lib/constants";
import { ArrowRight, CheckCircle2, GraduationCap, Clock } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";

export default function StartOnboardingPage() {
  const router = useRouter();
  const [selectedCollege, setSelectedCollege] = useState<string>(MEDICAL_COLLEGES[0]);
  const [studyHours, setStudyHours] = useState(4);

  const handleFinish = () => {
    router.push("/chapters");
  };

  return (
    <StudentShell>
      <div className="py-6 sm:py-10 space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
            প্রথম ধাপ
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-ink">
            তোমার লক্ষ্য নির্ধারণ করো
          </h1>
          <p className="text-sm text-ink/70 bn-text">
            তোমার স্বপ্ন ও পড়ার রুটিনের ওপর ভিত্তি করে AdmitIQ তোমার দুর্বল টপিকগুলোর ট্র্যাকিং শুরু করবে।
          </p>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 space-y-6 shadow-sm">
          {/* Target College */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-accent" />
              <span>স্বপ্নের মেডিকেল কলেজ</span>
            </label>
            <select
              value={selectedCollege}
              onChange={(e) => setSelectedCollege(e.target.value as (typeof MEDICAL_COLLEGES)[number])}
              className="w-full p-3 rounded-xl border border-surface-border bg-ground/50 focus:bg-white text-sm outline-none"
            >
              {MEDICAL_COLLEGES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Daily Study Hours */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent" />
              <span>প্রতিদিন জীববিজ্ঞান পড়ার লক্ষ্য</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[2, 4, 6].map((hours) => (
                <button
                  key={hours}
                  type="button"
                  onClick={() => setStudyHours(hours)}
                  className={`py-3 px-3 rounded-xl border text-center transition-all ${
                    studyHours === hours
                      ? "border-accent bg-accent-light text-accent font-semibold"
                      : "border-surface-border bg-ground/50 text-ink/70 hover:bg-white"
                  }`}
                >
                  <span className="text-base font-bold block">{hours} ঘণ্টা</span>
                  <span className="text-[11px] block mt-0.5">প্রতিদিন</span>
                </button>
              ))}
            </div>
          </div>

          {/* Single Big Button */}
          <button
            onClick={handleFinish}
            className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs text-base mt-4"
          >
            <span>প্রস্তুতি শুরু করো</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </StudentShell>
  );
}
