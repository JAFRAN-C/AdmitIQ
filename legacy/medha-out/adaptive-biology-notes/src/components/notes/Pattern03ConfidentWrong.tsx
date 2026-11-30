import { AlertTriangle, CheckCircle2, HelpCircle, Lightbulb, XCircle } from 'lucide-react';
import { formatBanglaIndex, toBanglaNumber } from '../../engine/dnaAnalyzer';
import type { AdaptiveNote } from '../../types/adaptiveNotes';
import { McqPracticeBlock } from '../shared/McqPracticeBlock';

interface Pattern03Props {
  note: Extract<AdaptiveNote, { patternId: 'confident_wrong' }>;
  resetTrigger: number;
  onPracticeComplete?: (correct: number, total: number) => void;
}

export function Pattern03ConfidentWrong({
  note,
  resetTrigger,
  onPracticeComplete,
}: Pattern03Props) {
  const { content } = note;

  return (
    <div className="space-y-8">
      {/* Dedicated Header: Confidently Wrong */}
      <header className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-semibold text-rose-800">
            ভুল ধারণাটি সংশোধন করো
          </span>
          <span className="text-xs text-slate-500 tabular-nums">
            জীববিজ্ঞান {note.paper} · {note.chapter} · তৈরি: {note.generatedAt}
          </span>
        </div>

        <h1 className="font-serif text-2xl md:text-3xl font-bold text-slate-900 leading-snug text-balance">
          {note.title}
        </h1>

        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
            {note.reasonSummary}
          </p>
          <div className="text-xs text-slate-600 tabular-nums shrink-0">
            <span className="block text-slate-500">গড় উত্তর সময়</span>
            <span className="text-sm font-semibold text-rose-800">
              {toBanglaNumber(note.dnaMetrics.avgTimeSec)} সে. (তাড়াহুড়োয় ভুল)
            </span>
          </div>
        </div>
      </header>

      {/* 1. Misconception vs Reality Split */}
      <section aria-label="ভুল ধারণা বনাম সঠিক ধারণা">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-6">
            <div className="flex items-center gap-2 text-rose-800 text-sm font-semibold mb-3">
              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              তুমি যে ধারণাটি ভুলভাবে বুঝেছো
            </div>
            <p className="text-base text-slate-900 leading-relaxed font-medium">
              “{content.wrongAssumption}”
            </p>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-6">
            <div className="flex items-center gap-2 text-emerald-800 text-sm font-semibold mb-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              সঠিক তথ্য কী?
            </div>
            <p className="text-base text-slate-900 leading-relaxed font-medium">
              {content.correctFact}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Why Mistake Happens + Scientific Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-200">
            <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
            ভুল হওয়ার কারণ
          </h2>
          <p className="mt-4 text-sm text-slate-700 leading-relaxed">
            {content.whyMistakeHappens}
          </p>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-200">
            <HelpCircle className="w-4 h-4 text-teal-700" aria-hidden="true" />
            সঠিক বৈজ্ঞানিক ব্যাখ্যা
          </h2>
          <ul className="mt-4 space-y-3">
            {content.scientificExplanation.map((point, idx) => (
              <li key={idx} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2.5">
                <span className="text-xs font-semibold text-teal-800 mt-0.5 shrink-0 tabular-nums">
                  {formatBanglaIndex(idx + 1)}.
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 3. Critical Distinctions Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">গুরুত্বপূর্ণ পার্থক্য সংশোধন</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-slate-200 text-xs font-semibold text-slate-700">
                <th scope="col" className="px-5 py-3">বিষয়</th>
                <th scope="col" className="px-5 py-3 text-rose-800">প্রচলিত ভুল ধারণা</th>
                <th scope="col" className="px-5 py-3 text-emerald-800">সঠিক পাঠ্যবই তথ্য</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {content.criticalDistinctions.map((row) => (
                <tr key={row.aspect}>
                  <td className="px-5 py-3.5 font-medium text-slate-900">{row.aspect}</td>
                  <td className="px-5 py-3.5 text-rose-900 bg-rose-50/30">{row.misconceptionSide}</td>
                  <td className="px-5 py-3.5 text-emerald-950 bg-emerald-50/30 font-medium">
                    {row.actualFactSide}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Short Memory Tip */}
      <section className="bg-[#F0F7F6] border border-teal-200 rounded-xl p-5 flex items-start gap-3">
        <Lightbulb className="w-5 h-5 text-teal-800 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold text-teal-950">মনে রাখার সংক্ষিপ্ত টিপ</h3>
          <p className="text-sm text-slate-800 mt-1 leading-relaxed">{content.shortMemoryTip}</p>
        </div>
      </section>

      {/* 5. Practice Check */}
      <McqPracticeBlock
        questions={note.practiceQuestions}
        title="ভুল সংশোধন যাচাই (Correction Check)"
        subtitle="সঠিক ধারণাটি আয়ত্ত হয়েছে কি না এখনই পরীক্ষা করে দেখো।"
        resetTrigger={resetTrigger}
        onPracticeComplete={onPracticeComplete}
      />
    </div>
  );
}
