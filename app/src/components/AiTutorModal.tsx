"use client";

import { useState } from "react";
import { Sparkles, X, AlertCircle, CheckCircle, HelpCircle, Lightbulb } from "lucide-react";
import { AiTutorResponse } from "@/ai/types";

interface AiTutorModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionText: string;
  options: string[];
  studentChoiceIndex: number;
  correctChoiceIndex: number;
  topic?: string;
  explanation?: string;
}

export function AiTutorModal({
  isOpen,
  onClose,
  questionText,
  options,
  studentChoiceIndex,
  correctChoiceIndex,
  topic = "জীববিজ্ঞান",
  explanation = "",
}: AiTutorModalProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AiTutorResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchExplanation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText,
          options,
          studentChoiceIndex,
          correctChoiceIndex,
          topic,
          explanation,
        }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setData(json.data);
      } else {
        setError(json.error || "ব্যাখ্যা আনা যায়নি");
      }
    } catch {
      setError("নেটওয়ার্ক সমস্যার কারণে ব্যাখ্যা আনা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  // If modal was opened without data, fetch it
  if (isOpen && !data && !loading && !error) {
    fetchExplanation();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-xs">
      <div className="bg-surface-card border border-surface-border rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-surface-border flex items-center justify-between bg-ground/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-ink text-sm sm:text-base">
                কেন ভুল হলো? (AI টিউটর ব্যাখ্যা)
              </h3>
              <p className="text-[11px] text-ink/60">টপিক: {topic}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink/60 hover:text-ink hover:bg-surface-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Question Summary */}
          <div className="p-3 rounded-xl bg-ground/70 border border-surface-border/60 text-xs sm:text-sm text-ink space-y-2">
            <p className="font-semibold">{questionText}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-red-600 bg-red-50/70 p-2 rounded-lg border border-red-100">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>তোমার উত্তর: {options[studentChoiceIndex] || "উত্তর নেই"}</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50/70 p-2 rounded-lg border border-emerald-100">
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                <span>সঠিক উত্তর: {options[correctChoiceIndex]}</span>
              </div>
            </div>
          </div>

          {loading && (
            <div className="py-8 text-center space-y-2">
              <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-ink/60">তোমার ভুলের প্যাটার্ন বিশ্লেষণ করা হচ্ছে...</p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs text-center space-y-2">
              <p>{error}</p>
              <button
                onClick={fetchExplanation}
                className="px-3 py-1 bg-white border border-red-200 rounded-lg font-medium hover:bg-red-50"
              >
                আবার চেষ্টা করো
              </button>
            </div>
          )}

          {data && (
            <div className="space-y-3.5 text-xs sm:text-sm bn-text">
              {/* 1. Why wrong */}
              <div className="p-3.5 rounded-xl border border-red-200 bg-red-50/50 space-y-1">
                <span className="font-bold text-red-700 flex items-center gap-1.5 text-xs">
                  <AlertCircle className="w-3.5 h-3.5" />
                  ১. এই অপশনটি কেন ভুল:
                </span>
                <p className="text-ink/85 leading-relaxed">{data.whyStudentChoiceWrong}</p>
              </div>

              {/* 2. Key distinction */}
              <div className="p-3.5 rounded-xl border border-accent/30 bg-accent-light/40 space-y-1">
                <span className="font-bold text-accent flex items-center gap-1.5 text-xs">
                  <Lightbulb className="w-3.5 h-3.5" />
                  ২. সঠিক উত্তরের সাথে মূল পার্থক্য:
                </span>
                <p className="text-ink/85 leading-relaxed">{data.keyDistinction}</p>
              </div>

              {/* 3. Exam tip */}
              <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-1">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5 text-xs">
                  <CheckCircle className="w-3.5 h-3.5" />
                  ৩. মেডিকেল হলে মনে রাখার টিপ:
                </span>
                <p className="text-emerald-950 font-medium leading-relaxed">{data.examTip}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-surface-border bg-ground/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold hover:bg-accent-hover transition-colors"
          >
            বুঝেছি, বন্ধ করো
          </button>
        </div>
      </div>
    </div>
  );
}
