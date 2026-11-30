import { toBanglaNumber, formatScoreBn } from "@/lib/utils";
import { BookOpen, AlertTriangle } from "lucide-react";

export function ExampleReportPreview() {
  const exampleTiles = [
    { num: 1, color: "bg-emerald-600 text-white", label: "সঠিক ও দ্রুত" },
    { num: 2, color: "bg-amber-500 text-white", label: "সময় বেশি লাগছে (৭.৫ সে.)" },
    { num: 3, color: "bg-accent text-white", label: "দুই অপশনে গুলিয়ে ফেলেছ" },
    { num: 4, color: "bg-pattern-danger text-white", label: "ভুল ধারণা (বিপজ্জনক -০.২৫)" },
    { num: 5, color: "bg-stone-200 text-ink/70 border border-stone-300", label: "বাদ দিয়েছ (স্কিপ)" },
    { num: 6, color: "bg-emerald-600 text-white", label: "সঠিক ও দ্রুত" },
    { num: 7, color: "bg-accent text-white", label: "দুই অপশনে গুলিয়ে ফেলেছ" },
    { num: 8, color: "bg-emerald-600 text-white", label: "সঠিক ও দ্রুত" },
    { num: 9, color: "bg-pattern-danger text-white", label: "ভুল ধারণা (বিপজ্জনক -০.২৫)" },
    { num: 10, color: "bg-emerald-600 text-white", label: "সঠিক ও দ্রুত" },
  ];

  return (
    <section className="py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-mono font-bold text-accent uppercase tracking-wider bg-accent-light px-2.5 py-1 rounded-full border border-accent/20">
          প্রকৃত স্ক্রিন ডেমো
        </span>
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold font-heading text-ink">
          একটি উদাহরণ রিপোর্ট (Example Report)
        </h2>
        <p className="text-xs sm:text-sm text-ink/60 bn-text max-w-lg mx-auto">
          পরীক্ষা শেষে শিক্ষার্থী যেভাবে তার চিন্তার দুর্বলতা ও প্যাটার্ন দেখতে পায়
        </p>
      </div>

      <div className="max-w-2xl mx-auto bg-surface-card border-2 border-surface-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-surface-border/60 pb-4">
          <div>
            <span className="text-xs font-mono font-semibold text-accent uppercase">
              উত্তরের রিপোর্ট • নমুনা অধ্যায়: কোষ ও এর গঠন
            </span>
            <div className="text-3xl font-bold font-heading text-ink mt-1">
              {formatScoreBn(5.5)}
            </div>
            <span className="text-xs text-ink/60">
              ১০টির মধ্যে ৬টি সঠিক, ২টি ভুল, ১টি স্কিপ (নেগেটিভ মার্ক: -০.৫০)
            </span>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono text-emerald-700 font-bold block">
              গড় গতি: ৪.২ সে./MCQ
            </span>
          </div>
        </div>

        {/* The Pattern Map Grid */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-ink block">
            প্যাটার্ন ম্যাপ (১০টি প্রশ্নের মানসিক আচরণ):
          </span>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {exampleTiles.map((t) => (
              <div
                key={t.num}
                className={`h-11 rounded-xl flex items-center justify-center font-mono font-bold text-xs ${t.color} shadow-2xs`}
                title={`প্রশ্ন ${t.num}: ${t.label}`}
              >
                {toBanglaNumber(t.num)}
              </div>
            ))}
          </div>
        </div>

        {/* 3 Plain Sentences */}
        <div className="bg-ground/70 border border-surface-border rounded-xl p-4 text-xs sm:text-sm text-ink/90 space-y-2 bn-text">
          <p>
            • <strong>কী ঘটল:</strong> ২ নম্বর ও ৯ নম্বর প্রশ্নে নিশ্চিত মনে করে ভুল দাগিয়েছ। ৩ ও ৭ নম্বর প্রশ্নে দুটি অপশনে বারবার হাত পরিবর্তন করেছ।
          </p>
          <p>
            • <strong>কেন জরুরি:</strong> মেডিকেল ভর্তি পরীক্ষায় ভুল ধারণার কারণে মূল্যবান ০.৫০ নম্বর কাটা গেছে এবং বিভ্রান্তির কারণে অযথা সময় নষ্ট হয়েছে।
          </p>
          <p>
            • <strong>এখন কী করবে:</strong> নিচের বোতাম চেপে বিশেষ পার্থক্য ছকটি পড়ো এবং দ্বিধা দূর করতে আবার চেষ্টা (Smart Retake) দাও।
          </p>
        </div>
      </div>
    </section>
  );
}
