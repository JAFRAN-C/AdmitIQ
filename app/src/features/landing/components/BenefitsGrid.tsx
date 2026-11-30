"use client";

import { useState } from "react";
import { Eye, Cpu, RotateCcw, CheckCircle2 } from "lucide-react";
import { toBanglaNumber } from "@/lib/utils";

export function BenefitsGrid() {
  const [activeSquare, setActiveSquare] = useState<number>(3);

  // Mock mini pattern tiles for Card 2
  const miniTiles = [
    { id: 1, color: "bg-emerald-500", label: "সঠিক ও দ্রুত" },
    { id: 2, color: "bg-pattern-slow", label: "সময় বেশি লাগছে" },
    { id: 3, color: "bg-pattern-switched", label: "দুই অপশনে দ্বিধা" },
    { id: 4, color: "bg-pattern-danger", label: "ভুল ধারণা (-০.২৫)" },
    { id: 5, color: "bg-stone-300", label: "বাদ দিয়েছ" },
    { id: 6, color: "bg-emerald-500", label: "সঠিক ও দ্রুত" },
  ];

  return (
    <section id="patterns" className="py-16 sm:py-24 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
          প্রযুক্তি ও বৈজ্ঞানিক ভিত্তি
        </span>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-ink">
          কেন সাধারণ প্র্যাকটিস অ্যাপের চেয়ে AdmitIQ আলাদা?
        </h2>
        <p className="text-sm sm:text-base text-ink/70 bn-text">
          শুধু নম্বর নয়, আমরা পরীক্ষা করি তোমার সিদ্ধান্ত গ্রহণের মনস্তত্ত্ব।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1 */}
        <div className="bg-surface-card border border-surface-border rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:border-accent/40 transition-all">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-accent-light text-accent flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-heading text-ink">
              ১. উত্তরের আচরণ নীরবে লক্ষ্য করে
            </h3>
            <p className="text-sm text-ink/70 bn-text leading-relaxed">
              প্রতিটি MCQ-তে তুমি কত সেকেন্ড সময় নিচ্ছ, কোন দুটি অপশনের মধ্যে হাত পরিবর্তন করেছ, এবং কোথায় নিশ্চিত মনে করে ভুল দাগিয়েছ—সব রেকর্ড হয়।
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-surface-border/60 text-xs text-ink/50 font-mono">
            Time • Switches • Skips • Latency
          </div>
        </div>

        {/* Card 2 (Signature Visual: Animated Pattern Map) */}
        <div className="bg-surface-card border-2 border-accent/40 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-md relative overflow-hidden">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-accent text-white flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-heading text-ink">
              ২. তোমার চিন্তার প্যাটার্ন খুঁজে বের করে
            </h3>
            <p className="text-sm text-ink/70 bn-text leading-relaxed">
              পরীক্ষা শেষেই তৈরি হয় তোমার ব্যক্তিগত প্যাটার্ন ম্যাপ। ১০টি আলাদা আচরণ থেকে তোমার প্রধান দুর্বলতা চিহ্নিত হয়।
            </p>

            {/* Interactive Pattern Map Preview */}
            <div className="p-3 bg-ground rounded-xl border border-surface-border space-y-2 mt-4">
              <span className="text-[11px] font-mono font-bold text-ink/60 block">
                লাইভ প্যাটার্ন ম্যাপ প্রিভিউ:
              </span>
              <div className="grid grid-cols-6 gap-1.5">
                {miniTiles.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveSquare(tile.id)}
                    className={`h-8 rounded-lg ${tile.color} transition-all flex items-center justify-center text-white text-[10px] font-mono font-bold ${
                      activeSquare === tile.id ? "ring-2 ring-ink ring-offset-1 scale-105" : "opacity-85 hover:opacity-100"
                    }`}
                  >
                    {toBanglaNumber(tile.id)}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-accent font-semibold block text-center pt-1">
                {miniTiles[activeSquare - 1]?.label}
              </span>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-surface-border/60 text-xs text-accent font-semibold">
            ১০-সিগন্যাল ক্লাসিফায়ার ইঞ্জিন
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-surface-card border border-surface-border rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:border-accent/40 transition-all">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-heading text-ink">
              ৩. নোট ও স্মার্ট রিটেকে ঘাটতি দূর করে
            </h3>
            <p className="text-sm text-ink/70 bn-text leading-relaxed">
              যে দুটি অপশনে গুলিয়ে ফেলেছ, ঠিক তাদের তুলনামূলক ছক ও ফাঁদ সতর্কতা সাজিয়ে নোট তৈরি হয়। রিটেকে সেই অপশনগুলো নতুন বাক্যে আবার টেস্ট করা হয়।
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-surface-border/60 text-xs text-emerald-700 font-semibold">
            অ্যাডাপটিভ রিটেক ও নোট শিখন
          </div>
        </div>
      </div>
    </section>
  );
}
