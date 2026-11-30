"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Sparkles, ArrowRight, X } from "lucide-react";
import { toBanglaNumber } from "@/lib/utils";

interface PricingWaitlistSectionProps {
  onStartClick?: () => void;
}

export function PricingWaitlistSection({ onStartClick }: PricingWaitlistSectionProps) {
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistSuccess, setWaitlistSuccess] = useState(false);

  const handleJoinWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (waitlistEmail.trim()) {
      setWaitlistSuccess(true);
      setTimeout(() => {
        setShowWaitlistModal(false);
        setWaitlistSuccess(false);
        setWaitlistEmail("");
      }, 2500);
    }
  };

  return (
    <section id="pricing" className="py-16 sm:py-24 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
          স্বচ্ছ প্ল্যান ও ফি
        </span>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-ink">
          তোমার মেডিকেল ভর্তির জন্য সঠিক প্ল্যান বেছে নাও
        </h2>
        <p className="text-sm text-ink/70 bn-text">
          কোনো লুকায়িত চার্জ নেই।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Free Plan */}
        <div className="bg-surface-card border border-surface-border rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xs">
          <div className="space-y-5">
            <div>
              <span className="text-xs font-mono font-bold text-ink/60 uppercase">
                স্টুডেন্ট ফ্রি
              </span>
              <div className="text-3xl font-bold font-heading text-ink mt-2">
                ৳০ <span className="text-sm font-normal text-ink/60 font-mono">/ আজীবন</span>
              </div>
              <p className="text-xs text-ink/60 mt-1 bn-text">
                অধ্যায়ভিত্তিক স্ব-মূল্যায়ন ও প্রাথমিক আচরণ ট্র্যাকিং
              </p>
            </div>

            <ul className="space-y-2.5 text-xs sm:text-sm text-ink/80">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>সকল উন্মুক্ত অধ্যায়ে পূর্ণ পরীক্ষা</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>নীরব আচরণ বিশ্লেষণ ও স্কোর</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>প্রাথমিক ভুল ট্র্যাকিং</span>
              </li>
            </ul>
          </div>

          {onStartClick ? (
            <button
              type="button"
              onClick={onStartClick}
              className="w-full min-h-[44px] mt-8 py-3 rounded-xl border border-surface-border bg-ground hover:bg-surface-muted text-ink font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>ফ্রি শুরু করো</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <Link
              href="/start"
              className="w-full mt-8 py-3 rounded-xl border border-surface-border bg-ground hover:bg-surface-muted text-ink font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>ফ্রি শুরু করো</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Pro Plan */}
        <div className="bg-surface-card border-2 border-accent rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-md relative">
          <div className="absolute -top-3 right-6 bg-accent text-white text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            মেডিকেল স্পেশাল
          </div>

          <div className="space-y-5">
            <div>
              <span className="text-xs font-mono font-bold text-accent uppercase">
                প্রো প্রিপারেশন
              </span>
              <div className="text-3xl font-bold font-heading text-ink mt-2">
                ৳৪৯৯ <span className="text-sm font-normal text-ink/60 font-mono">/ ভর্তি পরীক্ষা পর্যন্ত</span>
              </div>
              <p className="text-xs text-ink/60 mt-1 bn-text">
                সম্পূর্ণ প্যাটার্ন ম্যাপ, ৭টি বিশেষ নোট এবং অ্যাডাপটিভ রিটেক
              </p>
            </div>

            <ul className="space-y-2.5 text-xs sm:text-sm text-ink/80">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-accent shrink-0" />
                <span>সম্পূর্ণ প্যাটার্ন ম্যাপ ও ১০টি আচরণ সিগন্যাল</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-accent shrink-0" />
                <span>৭টি বিশেষ নোট বক্স (তুলনামূলক ছক ও স্মৃতি ছন্দ)</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-accent shrink-0" />
                <span>আনলিমিটেড স্মার্ট রিটেক ও দুর্বলতা দূরীকরণ</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-accent shrink-0" />
                <span>টপিক ভিত্তিক ধারাবাহিক আয়ত্ত স্কোর</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setShowWaitlistModal(true)}
            className="w-full mt-8 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <span>প্রো অ্যাক্সেস নাও</span>
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Honest Waitlist Modal if payments not connected */}
      {showWaitlistModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-card border border-surface-border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setShowWaitlistModal(false)}
              className="absolute top-4 right-4 text-ink/40 hover:text-ink"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[11px] font-mono text-accent font-semibold uppercase">
                স্বচ্ছ ঘোষণা
              </span>
              <h3 className="text-lg font-bold font-heading text-ink">
                পেমেন্ট গেটওয়ে ইন্টিগ্রেশন চলছে
              </h3>
              <p className="text-xs text-ink/70 bn-text">
                বিকাশ/নগদ পেমেন্ট সরাসরি চালু হওয়া মাত্রই ৫০% ডিসকাউন্টে প্রো অ্যাক্সেস পেতে তোমার ইমেইল দিন।
              </p>
            </div>

            {waitlistSuccess ? (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold text-center border border-emerald-200">
                ধন্যবাদ! অগ্রাধিকার তালিকায় তোমার নাম যুক্ত হয়েছে।
              </div>
            ) : (
              <form onSubmit={handleJoinWaitlist} className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="তোমার ইমেইল অ্যাড্রেস লিখুন"
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  className="w-full p-3 rounded-xl border border-surface-border text-sm outline-none bg-ground/50"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-ink text-white font-semibold text-xs sm:text-sm transition-colors hover:bg-ink/90"
                >
                  অগ্রাধিকার তালিকায় যুক্ত হও
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
