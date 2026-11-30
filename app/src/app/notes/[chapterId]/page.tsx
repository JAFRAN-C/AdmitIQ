import { notFound } from "next/navigation";
import Link from "next/link";
import { getChapterById } from "@/content/chapters";
import { getQuestionsByChapterId } from "@/content/questionsBank";
import { buildComparisonItem } from "@/notes/boxOptionConfusion";
import { buildTrapItem } from "@/notes/boxConfidentWrong";
import { toBanglaNumber } from "@/lib/utils";
import { ArrowRight, RotateCcw, AlertTriangle, GitCompare, Zap, Sparkles } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";

interface NotePageProps {
  params: Promise<{ chapterId: string }>;
}

export default async function NotePage({ params }: NotePageProps) {
  const { chapterId } = await params;
  const chId = parseInt(chapterId, 10);
  const chapter = getChapterById(chId);

  if (!chapter) {
    notFound();
  }

  const questions = getQuestionsByChapterId(chId);

  // Derive pattern note boxes from verified chapter questions
  const q0 = questions[0] || questions[1];
  const q1 = questions[1] || questions[0];
  const q2 = questions[2] || questions[0];

  const comparisonItem = q0 ? buildComparisonItem(q0, [0, 1]) : null;
  const trapItem = q1 ? buildTrapItem(q1, 0, false) : null;

  return (
    <StudentShell>
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div className="space-y-1">
          <span className="text-xs font-mono font-semibold text-accent uppercase tracking-wider">
            তোমার ব্যক্তিগত স্টাডি নোট
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
            {chapter.nameBn}
          </h1>
          <p className="text-sm text-ink/70 bn-text">
            তোমার ভুল ও দ্বিধার প্যাটার্ন বিশ্লেষণ করে এই নোটটি সাজানো হয়েছে।
          </p>
        </div>

        {/* Box 1: Option Confusion Side-by-Side Comparison */}
        {comparisonItem && (
          <section className="bg-surface-card border border-surface-border rounded-2xl p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 text-accent text-xs font-bold font-heading uppercase tracking-wider">
              <GitCompare className="w-4 h-4" />
              <span>১. দুই অপশনে গুলিয়ে ফেলো: পার্থক্য ছক</span>
            </div>

            <h2 className="text-sm font-semibold text-ink bn-text">
              টপিক: {comparisonItem.topic}
            </h2>

            <div className="grid grid-cols-2 gap-3 border border-surface-border rounded-xl overflow-hidden bg-ground/30">
              <div className="p-3 bg-accent-light/50 border-r border-surface-border">
                <span className="text-[11px] font-mono text-accent font-bold uppercase block mb-1">
                  বিকল্প ১
                </span>
                <p className="text-sm font-bold text-ink bn-text">{comparisonItem.optionA}</p>
              </div>
              <div className="p-3 bg-surface-card">
                <span className="text-[11px] font-mono text-ink/60 font-bold uppercase block mb-1">
                  বিকল্প ২
                </span>
                <p className="text-sm font-bold text-ink bn-text">{comparisonItem.optionB}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-ground/80 border border-surface-border/60 text-xs sm:text-sm text-ink/80 bn-text space-y-1">
              <p><strong>কীভাবে আলাদা করবে:</strong> {comparisonItem.distinctionKey}</p>
              <p className="text-ink/60"><strong>পাঠ্যবইয়ের সত্য:</strong> {comparisonItem.textbookFact}</p>
            </div>
          </section>
        )}

        {/* Box 2: Confident Wrong & Negative Marking Trap */}
        {trapItem && (
          <section className="bg-surface-card border border-red-200/80 rounded-2xl p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 text-red-600 text-xs font-bold font-heading uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>২. ভুল ধারণা ও নেগেটিভ মার্কিং ফাঁদ</span>
            </div>

            <h2 className="text-sm font-semibold text-ink bn-text">
              প্রশ্ন: {trapItem.questionText}
            </h2>

            <div className="bg-red-50/70 border border-red-200 rounded-xl p-3.5 space-y-2 text-xs sm:text-sm bn-text">
              <div className="text-red-800 font-semibold">
                {trapItem.negativePenaltyWarning}
              </div>
              <div className="text-ink/80">
                <strong>তোমার ভুল বিশ্বাস:</strong> {trapItem.studentBelief}
              </div>
              <div className="text-emerald-800 font-medium">
                <strong>সঠিক তথ্য:</strong> {trapItem.correctFact}
              </div>
            </div>
          </section>
        )}

        {/* Box 3: Slow Recall Mnemonic Trick */}
        {q2 && (
          <section className="bg-surface-card border border-amber-200/80 rounded-2xl p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 text-amber-700 text-xs font-bold font-heading uppercase tracking-wider">
              <Zap className="w-4 h-4" />
              <span>৩. দ্রুত মনে রাখার সহজ ছন্দ</span>
            </div>

            <h2 className="text-sm font-semibold text-ink bn-text">
              টপিক: {q2.topic}
            </h2>

            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 text-xs sm:text-sm text-ink/90 bn-text space-y-1">
              <p className="font-semibold text-amber-900">
                স্মৃতি ট্রিক: {q2.explanation}
              </p>
              <p className="text-ink/60 text-xs">
                মেডিকেল লক্ষ্য: প্রতি MCQ-তে ১২ সেকেন্ডের বেশি সময় দেওয়া যাবে না।
              </p>
            </div>
          </section>
        )}

        {/* Single Big Action Button: Smart Retake */}
        <div className="pt-2">
          <Link
            href={`/retake/${chapter.id}`}
            className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm text-base"
          >
            <RotateCcw className="w-5 h-5" />
            <span>নোট পড়ার পর আবার চেষ্টা করো</span>
          </Link>
        </div>
      </div>
    </StudentShell>
  );
}
