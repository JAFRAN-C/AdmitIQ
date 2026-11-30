"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";

const HEADING_TEXT = "মেডিকেল ভর্তি পরীক্ষার প্রস্তুতি—যেভাবে তোমার মস্তিষ্ক ভাবে।";

interface TypewriterHeroProps {
  onStartClick?: () => void;
}

export function TypewriterHero({ onStartClick }: TypewriterHeroProps) {
  const [displayText, setDisplayText] = useState("");
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (charIndex < HEADING_TEXT.length) {
      const timer = setTimeout(() => {
        setDisplayText((prev) => prev + HEADING_TEXT[charIndex]);
        setCharIndex((prev) => prev + 1);
      }, 35); // 35ms per character
      return () => clearTimeout(timer);
    }
  }, [charIndex]);

  return (
    <div className="space-y-6 text-left">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-light border border-accent/20 text-accent text-xs font-mono font-semibold">
        <Sparkles className="w-3.5 h-3.5" />
        <span>আচরণভিত্তিক মেডিকেল এক্সাম সিস্টেম</span>
      </div>

      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading text-ink leading-[1.2] min-h-[4rem] sm:min-h-[5.5rem]">
        {displayText}
        <span className="inline-block w-1 h-8 sm:h-10 bg-accent ml-1 align-middle animate-pulse" />
      </h1>

      <p className="text-base sm:text-lg text-ink/75 bn-text max-w-xl">
        সাধারণ অ্যাপ শুধু সঠিক বা ভুল বলে। AdmitIQ দেখে তোমার উত্তরের গতি, দ্বিধাদ্বন্দ্ব এবং অপশন পরিবর্তনের ধরন—যাতে ভর্তি পরীক্ষার হলে নেগেটিভ মার্কিং শূন্যে নেমে আসে।
      </p>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
        {onStartClick ? (
          <button
            type="button"
            onClick={onStartClick}
            className="min-h-[44px] px-6 py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <span>ফ্রি ডায়াগনস্টিক পরীক্ষা দাও</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <Link
            href="/start"
            className="px-6 py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <span>ফ্রি ডায়াগনস্টিক পরীক্ষা দাও</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}

        <a
          href="#how-it-works"
          className="px-5 py-3.5 rounded-xl border border-surface-border bg-surface-card hover:bg-ground text-ink text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-all"
        >
          <BookOpen className="w-4 h-4 text-ink/60" />
          <span>কীভাবে কাজ করে দেখো</span>
        </a>
      </div>
    </div>
  );
}
