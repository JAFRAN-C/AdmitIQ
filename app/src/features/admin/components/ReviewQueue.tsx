"use client";

import { useState } from "react";
import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { Question } from "@/content/types";
import { toBanglaNumber } from "@/lib/utils";
import { Check, X, Edit3, Sparkles, CheckCircle2 } from "lucide-react";

interface DraftQuestion extends Question {
  status: "draft" | "approved" | "rejected";
}

export function ReviewQueue() {
  const [selectedChapterId, setSelectedChapterId] = useState(1);
  const [drafts, setDrafts] = useState<DraftQuestion[]>([
    {
      id: "draft_101",
      chapterId: 1,
      topic: "কোষঝিল্লি ও ফ্লুইড মোজাইক মডেল",
      questionText: "ফ্লুইড মোজাইক মডেল অনুসারে প্লাজমামেমব্রেনে ফসফোলিপিডের মধ্যে কোন উপাদানটি বেশি গতিশীল থাকে?",
      options: ["ইন্টিগ্রাল প্রোটিন", "পেরিফেরাল প্রোটিন", "ফসফোলিপিড অণু", "কোলেস্টেরল"],
      correctIndex: 2,
      explanation: "ফসফোলিপিড অণুগুলো তরল পদার্থের মতো নিজস্ব স্তরে দ্রুত স্থান পরিবর্তন (ফ্লিপ-ফ্লপ ও পার্শ্বীয় চলন) করতে পারে।",
      trapAnalysis: "প্রোটিনগুলো ভাসমান থাকে তবে ফসফোলিপিডের মতো এত দ্রুত গতিশীল হয় না।",
      status: "draft",
    },
  ]);

  const handleApprove = (id: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "approved" } : d))
    );
  };

  const handleReject = (id: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "rejected" } : d))
    );
  };

  const pendingDrafts = drafts.filter((d) => d.status === "draft");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-ink">
            প্রশ্ন রিভিউ কিউ
          </h2>
          <p className="text-xs text-ink/60">
            শিক্ষার্থীদের পরীক্ষায় আসার আগে প্রতিটি এআই ও শিক্ষক-প্রণীত প্রশ্ন অনুমোদন বাধ্যতামূলক।
          </p>
        </div>

        <select
          value={selectedChapterId}
          onChange={(e) => setSelectedChapterId(Number(e.target.value))}
          className="p-2 rounded-xl border border-surface-border bg-surface-card text-xs font-semibold outline-none"
        >
          {NCTB_CHAPTERS.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {toBanglaNumber(ch.chapterNo)}. {ch.nameBn}
            </option>
          ))}
        </select>
      </div>

      {pendingDrafts.length === 0 ? (
        <div className="bg-surface-card border border-surface-border rounded-2xl p-8 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h3 className="text-sm font-bold text-ink">কোনো পেন্ডিং ড্রাফট নেই</h3>
          <p className="text-xs text-ink/60">
            এই অধ্যায়ে রিভিউ করার মতো কোনো প্রশ্ন বাকি নেই। নতুন প্রশ্ন ইম্পোর্ট করতে পারো।
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingDrafts.map((draft) => (
            <div
              key={draft.id}
              className="bg-surface-card border border-surface-border rounded-2xl p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-accent font-semibold uppercase bg-accent-light px-2 py-0.5 rounded border border-accent/20">
                  টপিক: {draft.topic}
                </span>
                <span className="text-[11px] font-mono text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  অপেক্ষমাণ ড্রাফট
                </span>
              </div>

              <h3 className="text-sm sm:text-base font-semibold text-ink bn-text">
                {draft.questionText}
              </h3>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {draft.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                      i === draft.correctIndex
                        ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold"
                        : "border-surface-border bg-ground/50 text-ink/80"
                    }`}
                  >
                    <span className="font-mono text-xs opacity-60">[{i + 1}]</span>
                    <span>{opt}</span>
                    {i === draft.correctIndex && (
                      <Check className="w-3.5 h-3.5 text-emerald-600 ml-auto" />
                    )}
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-ground/60 border border-surface-border/60 text-xs space-y-1">
                <p><strong>পাঠ্যবইয়ের ব্যাখ্যা:</strong> {draft.explanation}</p>
                {draft.trapAnalysis && (
                  <p className="text-red-700"><strong>ফাঁদ বিশ্লেষণ:</strong> {draft.trapAnalysis}</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-border/60">
                <button
                  type="button"
                  onClick={() => handleReject(draft.id)}
                  className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>বাতিল করুন</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApprove(draft.id)}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>অনুমোদন ও প্রকাশ করুন</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
