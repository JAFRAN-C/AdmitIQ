"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ExamReportSummary, PatternTile } from "@/engine/reportAggregator";
import { toBanglaNumber, formatScoreBn } from "@/lib/utils";
import { ArrowRight, BookOpen, AlertCircle, Award, RotateCcw, Sparkles } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { AiTutorModal } from "@/components/AiTutorModal";

export default function ReportPage({ params }: { params: Promise<{ examId: string }> }) {
  const [report, setReport] = useState<ExamReportSummary | null>(null);
  const [selectedTile, setSelectedTile] = useState<PatternTile | null>(null);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const searchParams = useSearchParams();
  const chapterId = searchParams.get("chapterId") || "1";

  useEffect(() => {
    params.then(({ examId }) => {
      const stored = localStorage.getItem(`admitiq_report_${examId}`);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setReport(parsed);
          if (parsed.tiles && parsed.tiles.length > 0) {
            setSelectedTile(parsed.tiles[0]);
          }
        } catch (e) {
          console.error("Failed to parse report", e);
        }
      }
    });
  }, [params]);

  if (!report) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-sm text-ink/70">রিপোর্ট লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <StudentShell>
      <div className="space-y-6 pb-12">
      {/* 1. Header & Score Card */}
      <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
            উত্তরের রিপোর্ট
          </span>
          <span className="text-xs font-mono text-ink/60">
            গড় গতি: {toBanglaNumber((report.avgTimeMs / 1000).toFixed(1))} সে./MCQ
          </span>
        </div>

        <div className="flex items-baseline justify-between border-b border-surface-border/60 pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-ink">
              {formatScoreBn(report.netScore)}
            </h1>
            <span className="text-xs text-ink/60">
              মোট প্রশ্ন: {toBanglaNumber(report.totalQuestions)}টি (সঠিক: {toBanglaNumber(report.correctCount)}, ভুল: {toBanglaNumber(report.wrongCount)})
            </span>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono text-red-600 font-semibold block">
              নেগেটিভ মার্ক: -{toBanglaNumber((report.wrongCount * 0.25).toFixed(2))}
            </span>
          </div>
        </div>

        {/* 2. Signature Visual: The Pattern Map */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-ink/70">
            <span className="font-semibold">প্যাটার্ন ম্যাপ (প্রতিটি বক্স একটি প্রশ্ন)</span>
            <span className="text-[11px] font-mono">ট্যাপ করে বিশদ দেখো</span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {report.tiles.map((tile) => {
              const isSelected = selectedTile?.index === tile.index;
              return (
                <button
                  key={tile.index}
                  type="button"
                  onClick={() => setSelectedTile(tile)}
                  style={{
                    backgroundColor: tile.isCorrect ? tile.colorHex : "#FEECEB",
                    borderColor: tile.isDanger ? "#E5322D" : tile.colorHex,
                  }}
                  className={`h-11 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    isSelected ? "ring-2 ring-ink ring-offset-2 scale-105" : "hover:opacity-90"
                  }`}
                  title={`প্রশ্ন ${toBanglaNumber(tile.index)}: ${tile.labelBn}`}
                >
                  <span className={`text-xs font-mono font-bold ${tile.isCorrect ? "text-white" : "text-pattern-dangerText"}`}>
                    {toBanglaNumber(tile.index)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Selected Tile Details */}
        {selectedTile && (
          <div className="p-3.5 rounded-xl bg-ground border border-surface-border text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-ink">
                প্রশ্ন {toBanglaNumber(selectedTile.index)}: {selectedTile.labelBn}
              </span>
              <span className="font-mono text-ink/60">
                সময়: {toBanglaNumber((selectedTile.timeMs / 1000).toFixed(1))} সে.
              </span>
            </div>
            <p className="text-ink/80 bn-text">
              {selectedTile.isDanger
                ? "⚠️ আত্মবিশ্বাসের সাথে দ্রুত ভুল দাগিয়েছ! নেগেটিভ মার্কিং ফাঁদ থেকে বাঁচতে নোটটি পড়ো।"
                : selectedTile.isCorrect
                ? "সঠিক উত্তর দিয়েছ।"
                : "ভুল হয়েছে, কনসেপ্ট রিভিশন প্রয়োজন।"}
            </p>
            {!selectedTile.isCorrect && (
              <div className="pt-1.5">
                <button
                  type="button"
                  onClick={() => setIsTutorOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white font-medium text-xs hover:bg-accent-hover transition-colors shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>কেন ভুল হলো? (AI ব্যাখ্যা)</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. Three Plain Sentences */}
        <div className="bg-accent-light/50 border border-accent/20 rounded-xl p-4 space-y-2 text-sm text-ink/90 bn-text">
          <p>• <strong>কী ঘটল:</strong> {report.sentences.whatHappened}</p>
          <p>• <strong>কেন জরুরি:</strong> {report.sentences.whyItMatters}</p>
          <p>• <strong>এখন কী করবে:</strong> {report.sentences.whatNext}</p>
        </div>

        {/* Big Single Main Action Button */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            href={`/notes/${chapterId}`}
            className="flex-1 bg-accent hover:bg-accent-hover text-white font-medium py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs text-base"
          >
            <BookOpen className="w-5 h-5" />
            <span>তোমার নোট খোলো</span>
          </Link>

          <Link
            href={`/retake/${chapterId}`}
            className="sm:w-auto px-5 py-3.5 rounded-xl border border-surface-border hover:bg-surface-muted text-ink font-semibold flex items-center justify-center gap-2 transition-colors text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>আবার চেষ্টা করো</span>
          </Link>
        </div>
      </div>

      {/* AI Tutor Modal */}
      {selectedTile && (
        <AiTutorModal
          isOpen={isTutorOpen}
          onClose={() => setIsTutorOpen(false)}
          questionText={`অধ্যায় ${toBanglaNumber(chapterId)}-এর প্রশ্ন #${toBanglaNumber(selectedTile.index)}`}
          options={["বিকল্প ১", "বিকল্প ২", "বিকল্প ৩", "বিকল্প ৪"]}
          studentChoiceIndex={0}
          correctChoiceIndex={1}
          topic={selectedTile.labelBn}
          explanation="মেডিকেল ভর্তি পরীক্ষায় এই প্রশ্নের সঠিক তথ্যটি জানা বাধ্যতামূলক।"
        />
      )}
    </StudentShell>
  );
}
