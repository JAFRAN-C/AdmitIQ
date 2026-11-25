import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { toBanglaNumber } from '../../engine/dnaAnalyzer';
import type { AdaptiveNote } from '../../types/adaptiveNotes';
import { McqPracticeBlock } from '../shared/McqPracticeBlock';

interface Pattern01Props {
  note: Extract<AdaptiveNote, { patternId: 'option_confusion' }>;
  resetTrigger: number;
  onPracticeComplete?: (correct: number, total: number) => void;
}

export function Pattern01OptionConfusion({
  note,
  resetTrigger,
  onPracticeComplete,
}: Pattern01Props) {
  const { content } = note;
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);

  return (
    <div className="space-y-8">
      {/* Dedicated Header: Option Confusion */}
      <header className="bg-amber-50/50 border border-amber-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-semibold text-amber-900">
            বিকল্পের পার্থক্য বুঝে নাও
          </span>
          <span className="text-xs text-slate-600 tabular-nums">
            জীববিজ্ঞান {note.paper} · {note.chapter} · তৈরি: {note.generatedAt}
          </span>
        </div>

        <h1 className="font-serif text-2xl md:text-3xl font-bold text-slate-900 leading-snug text-balance">
          {note.title}
        </h1>

        <div className="mt-4 pt-4 border-t border-amber-200/80 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
            {note.reasonSummary}
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-600 tabular-nums shrink-0">
            <div>
              <span className="block text-slate-500">অপশন বদল</span>
              <span className="text-sm font-semibold text-amber-950">
                {toBanglaNumber(note.dnaMetrics.optionSwitches)} বার
              </span>
            </div>
            <div>
              <span className="block text-slate-500">গড় সময়</span>
              <span className="text-sm font-semibold text-slate-900">
                {toBanglaNumber(note.dnaMetrics.avgTimeSec)} সে.
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 1. Confused Options Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            কোন বিকল্পগুলোতে বিভ্রান্তি হচ্ছে?
          </h2>
          <span className="text-xs text-slate-500">
            টেবিলে হাইলাইট করতে যেকোনো একটি বিকল্প নির্বাচন করো
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {content.confusedOptions.map((item, idx) => {
            const isSelected = focusedOptionIndex === idx;
            return (
              <button
                key={item.term}
                type="button"
                onClick={() => setFocusedOptionIndex(isSelected ? null : idx)}
                className={`text-left p-4 rounded-lg border transition-colors ${
                  isSelected
                    ? 'border-amber-600 bg-amber-50/70'
                    : 'border-slate-200 bg-[#F7F9F8] hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-base font-semibold text-slate-900">{item.term}</span>
                  <span className="text-xs font-medium text-amber-800 tabular-nums shrink-0">
                    {toBanglaNumber(item.studentSwitchCount)} বার পরিবর্তন
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{item.shortHint}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Side-by-side Comparative Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            বিকল্পগুলোর তুলনামূলক ছক (Side-by-Side Comparison)
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            এক নজরে প্রতিটি বৈশিষ্ট্যের বিপরীতে সঠিক পার্থক্য মিলিয়ে নাও
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-slate-200">
                {content.comparisonColumns.map((col, colIdx) => {
                  const isHighlightedCol =
                    focusedOptionIndex !== null && colIdx === focusedOptionIndex + 1;
                  return (
                    <th
                      key={col}
                      scope="col"
                      className={`px-5 py-3.5 text-sm font-semibold text-slate-900 ${
                        isHighlightedCol ? 'bg-amber-50 text-amber-950' : ''
                      }`}
                    >
                      {col}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {content.comparisonRows.map((row) => (
                <tr key={row.criterion} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 text-sm font-semibold text-slate-900 align-top whitespace-nowrap">
                    <div>{row.criterion}</div>
                    {row.highlightNote && (
                      <div className="text-xs font-normal text-amber-800 mt-1">
                        {row.highlightNote}
                      </div>
                    )}
                  </td>
                  {row.values.map((val, valIdx) => {
                    const isHighlightedCell =
                      focusedOptionIndex !== null && valIdx === focusedOptionIndex;
                    return (
                      <td
                        key={valIdx}
                        className={`px-5 py-4 text-sm text-slate-700 leading-relaxed align-top ${
                          isHighlightedCell ? 'bg-amber-50/60 text-slate-900 font-medium' : ''
                        }`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Key Differences & Recognition Tricks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            মূল পার্থক্য (হাইলাইট)
          </h3>
          <ul className="mt-4 space-y-3">
            {content.keyDifferences.map((diff, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                <Check className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{diff}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            সঠিক উত্তর চেনার কৌশল
          </h3>
          <ul className="mt-4 space-y-3">
            {content.recognitionTricks.map((trick, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                <span className="font-mono text-xs font-semibold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                  কৌশল {toBanglaNumber(i + 1)}
                </span>
                <span>{trick}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 4. High Yield Admission Facts */}
      <section className="bg-[#F0F7F6] border border-teal-200/80 rounded-xl p-6">
        <h3 className="text-base font-semibold text-teal-950 flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-teal-700" aria-hidden="true" />
          পরীক্ষায় আসতে পারে এমন গুরুত্বপূর্ণ তথ্য
        </h3>
        <ul className="space-y-2.5">
          {content.examHighYieldFacts.map((fact, idx) => (
            <li key={idx} className="text-sm text-slate-800 leading-relaxed flex items-start gap-2">
              <span className="text-teal-700 font-bold" aria-hidden="true">·</span>
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Mini MCQ Practice */}
      <McqPracticeBlock
        questions={note.practiceQuestions}
        title="পার্থক্য যাচাই MCQ প্র্যাকটিস"
        subtitle="উপরের তুলনামূলক ছক অনুযায়ী বিভ্রান্তি দূর হয়েছে কি না যাচাই করো।"
        resetTrigger={resetTrigger}
        onPracticeComplete={onPracticeComplete}
      />
    </div>
  );
}
