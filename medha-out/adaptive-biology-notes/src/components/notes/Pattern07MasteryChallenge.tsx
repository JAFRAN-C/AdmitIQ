import { Award, GitBranch, ShieldCheck } from 'lucide-react';
import { formatBanglaIndex, toBanglaNumber } from '../../engine/dnaAnalyzer';
import type { AdaptiveNote } from '../../types/adaptiveNotes';
import { McqPracticeBlock } from '../shared/McqPracticeBlock';

interface Pattern07Props {
  note: Extract<AdaptiveNote, { patternId: 'mastery_challenge' }>;
  resetTrigger: number;
  onPracticeComplete?: (correct: number, total: number) => void;
}

export function Pattern07MasteryChallenge({
  note,
  resetTrigger,
  onPracticeComplete,
}: Pattern07Props) {
  const { content } = note;

  return (
    <div className="space-y-8">
      {/* Dedicated Header: Mastery & Challenge */}
      <header className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-semibold text-emerald-900">
            আরও ভালো করার চ্যালেঞ্জ
          </span>
          <span className="text-xs text-slate-600 tabular-nums">
            জীববিজ্ঞান {note.paper} · {note.chapter} · তৈরি: {note.generatedAt}
          </span>
        </div>

        <h1 className="font-serif text-2xl md:text-3xl font-bold text-slate-900 leading-snug text-balance">
          {note.title}
        </h1>

        <div className="mt-4 pt-4 border-t border-emerald-200/80 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
            {note.reasonSummary}
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-600 tabular-nums shrink-0">
            <div>
              <span className="block text-slate-500">সঠিকতা</span>
              <span className="text-sm font-semibold text-emerald-900">
                {toBanglaNumber(note.dnaMetrics.accuracyPct)}%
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

      {/* 1. Mastered Areas + Advanced Biology Facts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-emerald-50/50 border border-emerald-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-emerald-950 flex items-center gap-2 pb-3 border-b border-emerald-200/80">
            <Award className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            যে বিষয়গুলোতে তোমার দক্ষতা শক্তিশালী
          </h2>
          <ul className="mt-4 space-y-2.5">
            {content.masteredAreas.map((area, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-800 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            উচ্চতর জীববিজ্ঞান তথ্য (Advanced Medical Facts)
          </h3>
          <div className="mt-4 space-y-4">
            {content.advancedFacts.map((fact, idx) => (
              <div key={fact.title}>
                <p className="text-sm font-semibold text-slate-900">
                  <span className="text-xs font-semibold text-teal-800 mr-2 tabular-nums">
                    {formatBanglaIndex(idx + 1)}.
                  </span>
                  {fact.title}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed mt-1">{fact.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 2. Critical Exceptions Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            গুরুত্বপূর্ণ ব্যতিক্রমসমূহ (যেখান থেকে মেধাতালিকা নির্ধারণী প্রশ্ন আসে)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-slate-200 text-xs font-semibold text-slate-700">
                <th scope="col" className="px-5 py-3">সাধারণ নিয়ম</th>
                <th scope="col" className="px-5 py-3">গুরুত্বপূর্ণ ব্যতিক্রম</th>
                <th scope="col" className="px-5 py-3">ভর্তি পরীক্ষার গুরুত্ব</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {content.criticalExceptions.map((exc) => (
                <tr key={exc.generalRule}>
                  <td className="px-5 py-4 text-slate-600 align-top">{exc.generalRule}</td>
                  <td className="px-5 py-4 text-slate-900 font-medium align-top">
                    {exc.exceptionCase}
                  </td>
                  <td className="px-5 py-4 text-teal-900 align-top">{exc.admissionRelevance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Cross-Chapter Related Concepts */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-200">
          <GitBranch className="w-4 h-4 text-teal-700" aria-hidden="true" />
          সম্পর্কিত অধ্যায়ের সাথে সংযোগ (Cross-Chapter Links)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {content.relatedConcepts.map((rel) => (
            <div key={rel.connectedChapter} className="p-4 rounded-lg bg-[#F7F9F8] border border-slate-200">
              <p className="text-xs font-semibold text-teal-800 mb-1">{rel.connectedChapter}</p>
              <p className="text-sm text-slate-700 leading-relaxed">{rel.linkSummary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Tricky Medical Admission Challenge MCQs */}
      <McqPracticeBlock
        questions={note.practiceQuestions}
        title="মেডিকেল অ্যাডমিশন চ্যালেঞ্জ MCQ"
        subtitle="উচ্চতর দক্ষতা ও ব্যতিক্রম যাচাইয়ের জন্য বিশেষভাবে বাছাইকৃত চ্যালেঞ্জ প্রশ্ন।"
        resetTrigger={resetTrigger}
        onPracticeComplete={onPracticeComplete}
      />
    </div>
  );
}
