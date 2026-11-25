import { useState } from 'react';
import { CheckCircle2, Circle, Layers, ArrowDown } from 'lucide-react';
import { toBanglaNumber } from '../../engine/dnaAnalyzer';
import type { AdaptiveNote } from '../../types/adaptiveNotes';
import { McqPracticeBlock } from '../shared/McqPracticeBlock';

interface Pattern05Props {
  note: Extract<AdaptiveNote, { patternId: 'knowledge_gap' }>;
  resetTrigger: number;
  onPracticeComplete?: (correct: number, total: number) => void;
}

export function Pattern05KnowledgeGap({
  note,
  resetTrigger,
  onPracticeComplete,
}: Pattern05Props) {
  const { content } = note;
  const [checkedPrereqs, setCheckedPrereqs] = useState<Record<string, boolean>>({});
  const [completedStages, setCompletedStages] = useState<Record<number, boolean>>({});

  const togglePrereq = (term: string) => {
    setCheckedPrereqs((prev) => ({ ...prev, [term]: !prev[term] }));
  };

  const toggleStage = (stage: number) => {
    setCompletedStages((prev) => ({ ...prev, [stage]: !prev[stage] }));
  };

  const completedCount = content.learningPathway.filter((s) => completedStages[s.stage]).length;

  return (
    <div className="space-y-8">
      {/* Dedicated Header: Knowledge Gap */}
      <header className="bg-orange-50/50 border border-orange-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-semibold text-orange-900">
            বেসিক থেকে শিখে নাও
          </span>
          <span className="text-xs text-slate-600 tabular-nums">
            জীববিজ্ঞান {note.paper} · {note.chapter} · তৈরি: {note.generatedAt}
          </span>
        </div>

        <h1 className="font-serif text-2xl md:text-3xl font-bold text-slate-900 leading-snug text-balance">
          {note.title}
        </h1>

        <p className="text-sm text-slate-700 leading-relaxed mt-3">
          {note.reasonSummary}
        </p>
      </header>

      {/* 1. Missing Foundation + Prerequisites */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-orange-50/50 border border-orange-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-orange-950 flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-orange-700" aria-hidden="true" />
            কোন মৌলিক বিষয়টি বুঝতে সমস্যা হচ্ছে?
          </h2>
          <p className="text-sm text-slate-800 leading-relaxed">{content.missingFoundation}</p>

          <div className="mt-5 pt-4 border-t border-orange-200/70">
            <p className="text-xs font-semibold text-slate-700 mb-2">সহজ ভাষায় মূল ভিত্তি:</p>
            <ul className="space-y-2">
              {content.basicExplanation.map((line, i) => (
                <li key={i} className="text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                  <span className="font-mono text-orange-800 font-semibold shrink-0">
                    {toBanglaNumber(i + 1)}.
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              প্রয়োজনীয় পূর্বজ্ঞান (Prerequisites)
            </h3>
            <span className="text-xs text-slate-500">যে শব্দগুলো বোঝা হয়েছে সেগুলোতে টিক দাও</span>
          </div>

          <div className="mt-4 space-y-3">
            {content.prerequisites.map((item) => {
              const checked = !!checkedPrereqs[item.term];
              return (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => togglePrereq(item.term)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-200 bg-[#F7F9F8] hover:bg-slate-100/70'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.term}</p>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.meaning}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* 2. Progressive Step-by-Step Learning Pathway */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">ধাপে ধাপে শেখার পথ (Learning Pathway)</h3>
            <p className="text-sm text-slate-600 mt-0.5">
              বেসিক থেকে পর্যায়ক্রমে এগিয়ে যাও — প্রতিটি ধাপ শেষে “বুঝেছি” চিহ্নিত করো
            </p>
          </div>
          <span className="font-mono text-xs font-medium text-teal-900 bg-teal-50 px-3 py-1.5 rounded-lg tabular-nums">
            সম্পন্ন ধাপ: {toBanglaNumber(completedCount)} / {toBanglaNumber(content.learningPathway.length)}
          </span>
        </div>

        <div className="mt-6 space-y-4">
          {content.learningPathway.map((step, index) => {
            const isDone = !!completedStages[step.stage];
            return (
              <div key={step.stage}>
                <div
                  className={`p-5 rounded-xl border transition-colors ${
                    isDone ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-[#F7F9F8]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <span className="font-mono text-xs font-semibold text-teal-800">
                        ধাপ {toBanglaNumber(step.stage)}
                      </span>
                      <h4 className="text-base font-semibold text-slate-900">{step.title}</h4>
                      <p className="text-sm text-slate-700 leading-relaxed">{step.summary}</p>
                      <p className="text-xs font-medium text-slate-800 pt-1">
                        মনে রাখবে: {step.checkpointFact}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleStage(step.stage)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        isDone
                          ? 'border-emerald-600 bg-emerald-700 text-white'
                          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      {isDone ? 'বুঝেছি ✓' : 'বুঝেছি চিহ্নিত করো'}
                    </button>
                  </div>
                </div>

                {index < content.learningPathway.length - 1 && (
                  <div className="flex justify-center py-1.5 text-slate-400" aria-hidden="true">
                    <ArrowDown className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Simple Textbook Example */}
      <section className="bg-[#F0F7F6] border border-teal-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-teal-950 mb-1.5">
          সহজ উদাহরণ: {content.simpleExample.title}
        </h3>
        <p className="text-sm text-slate-800 leading-relaxed">{content.simpleExample.description}</p>
      </section>

      {/* 4. Multi-Question Basic Practice (2-3 questions) */}
      <McqPracticeBlock
        questions={note.practiceQuestions}
        title="বেসিক যাচাই অনুশীলন (ধাপভিত্তিক MCQ)"
        subtitle="ধারাবাহিকভাবে সবগুলো মৌলিক প্রশ্নের উত্তর দিয়ে ভিত্তি শক্ত করো।"
        resetTrigger={resetTrigger}
        onPracticeComplete={onPracticeComplete}
      />
    </div>
  );
}
