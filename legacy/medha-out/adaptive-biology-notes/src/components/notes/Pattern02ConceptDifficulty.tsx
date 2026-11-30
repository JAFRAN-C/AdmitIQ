import { useState } from 'react';
import { BookOpenCheck, Lightbulb } from 'lucide-react';
import { toBanglaNumber } from '../../engine/dnaAnalyzer';
import type { AdaptiveNote } from '../../types/adaptiveNotes';
import { InteractiveBiologyDiagram } from '../shared/InteractiveBiologyDiagram';
import { McqPracticeBlock } from '../shared/McqPracticeBlock';

interface Pattern02Props {
  note: Extract<AdaptiveNote, { patternId: 'concept_difficulty' }>;
  resetTrigger: number;
  onPracticeComplete?: (correct: number, total: number) => void;
}

export function Pattern02ConceptDifficulty({
  note,
  resetTrigger,
  onPracticeComplete,
}: Pattern02Props) {
  const { content } = note;
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  return (
    <div className="space-y-8">
      {/* Dedicated Header: Concept Difficulty */}
      <header className="bg-sky-50/50 border border-sky-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-semibold text-sky-900">
            ধারণাটি সহজে বুঝে নাও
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

      {/* 1. Simple Definition & Core Idea */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-sky-800 mb-2">সহজ সংজ্ঞা</p>
            <p className="font-serif text-lg md:text-xl text-slate-900 leading-relaxed">
              {content.simpleDefinition}
            </p>
          </div>
          <div className="pt-4 mt-5 border-t border-slate-200 text-xs text-slate-500">
            {note.chapter} · টপিক: {note.topic}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F0F7F6] border border-teal-200/80 rounded-xl p-6 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-teal-900 font-semibold text-sm mb-2">
            <Lightbulb className="w-4 h-4 text-teal-700" aria-hidden="true" />
            মূল ধারণা (Core Mechanism)
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">{content.coreIdea}</p>
        </div>
      </section>

      {/* 2. Interactive Labeled Biology Diagram */}
      <InteractiveBiologyDiagram spec={content.diagramSpec} />

      {/* 3. Step-by-Step Mechanism Flow */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="pb-4 border-b border-slate-200 mb-5">
          <h2 className="text-lg font-semibold text-slate-900">ধাপে ধাপে ব্যাখ্যা</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            প্রতিটি ধাপ পর্যায়ক্রমে দেখে নাও কীভাবে প্রক্রিয়াটি সম্পন্ন হয়
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {content.steps.map((step, idx) => {
            const isActive = idx === activeStepIndex;
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => setActiveStepIndex(idx)}
                className={`text-left p-4 rounded-lg border transition-colors flex flex-col justify-between ${
                  isActive
                    ? 'border-sky-600 bg-sky-50/60'
                    : 'border-slate-200 bg-[#F7F9F8] hover:bg-slate-100/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-semibold text-sky-800 tabular-nums">
                      ধাপ {toBanglaNumber(step.stepNumber)}
                    </span>
                    {step.keyTerm && (
                      <span className="text-xs text-slate-500 truncate max-w-[140px]">
                        {step.keyTerm}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1.5 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{step.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Real or Textbook Example */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-2">
          <BookOpenCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
          {content.realExample.title}
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed">{content.realExample.text}</p>
      </section>

      {/* 5. Understanding Check */}
      <McqPracticeBlock
        questions={note.practiceQuestions}
        title="ধারণা যাচাই (Understanding Check)"
        subtitle="ডায়াগ্রাম ও ধাপগুলো বোঝার পর এই প্রয়োগমূলক প্রশ্নটি সমাধান করো।"
        resetTrigger={resetTrigger}
        onPracticeComplete={onPracticeComplete}
      />
    </div>
  );
}
