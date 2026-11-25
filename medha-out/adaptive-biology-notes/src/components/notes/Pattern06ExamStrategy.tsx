import { useState } from 'react';
import { AlertCircle, CheckSquare, Clock, Compass, Eye, Square } from 'lucide-react';
import { formatBanglaIndex } from '../../engine/dnaAnalyzer';
import type { AdaptiveNote } from '../../types/adaptiveNotes';
import { McqPracticeBlock } from '../shared/McqPracticeBlock';

interface Pattern06Props {
  note: Extract<AdaptiveNote, { patternId: 'exam_strategy' }>;
  resetTrigger: number;
  onPracticeComplete?: (correct: number, total: number) => void;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export function Pattern06ExamStrategy({
  note,
  resetTrigger,
  onPracticeComplete,
}: Pattern06Props) {
  const { content } = note;
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [eliminatedOptions, setEliminatedOptions] = useState<Record<number, boolean>>({});
  const [revealScenarioWalkthrough, setRevealScenarioWalkthrough] = useState<boolean>(false);

  const toggleEliminationStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleCrossOutOption = (optIdx: number) => {
    setEliminatedOptions((prev) => ({ ...prev, [optIdx]: !prev[optIdx] }));
  };

  return (
    <div className="space-y-8">
      {/* Dedicated Header: Exam Strategy */}
      <header className="bg-[#F0F7F6] border border-teal-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-semibold text-teal-900">
            পরীক্ষায় উত্তর দেওয়ার কৌশল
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

      {/* 1. Detected Exam Issue + Metrics Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <h2 className="text-base font-semibold text-teal-900 flex items-center gap-2 mb-2">
              <Compass className="w-4 h-4 text-teal-700" aria-hidden="true" />
              শনাক্ত করা পরীক্ষার সমস্যা
            </h2>
            <p className="text-sm text-slate-800 leading-relaxed">{content.detectedProblem}</p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-3 gap-3 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
            {content.behaviorMetrics.map((metric) => (
              <div key={metric.label}>
                <p className="text-xs text-slate-500">{metric.label}</p>
                <p className="text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Question Reading + Elimination Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            প্রশ্ন বোঝার কৌশল
          </h3>
          <ul className="mt-4 space-y-3">
            {content.questionReadingTechnique.map((tip, idx) => (
              <li key={idx} className="text-sm text-slate-700 leading-relaxed flex items-start gap-2.5">
                <span className="text-xs font-semibold text-teal-800 mt-0.5 shrink-0 tabular-nums">
                  {formatBanglaIndex(idx + 1)}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 pt-4 border-t border-slate-200">
            <h4 className="text-sm font-semibold text-slate-900 mb-2.5 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-teal-700" aria-hidden="true" />
              সময় ব্যবস্থাপনার পরামর্শ
            </h4>
            <ul className="space-y-2">
              {content.timeManagementAdvice.map((advice, i) => (
                <li key={i} className="text-xs text-slate-700 leading-relaxed">
                  · {advice}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              কীভাবে ভুল বিকল্প বাদ দেবে (Option Elimination চেকলিস্ট)
            </h3>
            <span className="text-xs text-slate-500">ক্লিক করে অনুশীলন করো</span>
          </div>

          <div className="mt-4 space-y-2.5">
            {content.eliminationSteps.map((step, idx) => {
              const checked = !!checkedSteps[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleEliminationStep(idx)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 ${
                    checked
                      ? 'border-teal-500 bg-teal-50/50 text-slate-900'
                      : 'border-slate-200 bg-[#F7F9F8] hover:bg-slate-100/70 text-slate-700'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-sm leading-relaxed">{step}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-700 mb-2.5">প্রশ্নের গুরুত্বপূর্ণ সংকেত শব্দ (Clues):</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {content.keyClues.map((clue) => (
                <div key={clue.word} className="p-3 rounded-lg bg-[#F7F9F8] border border-slate-200">
                  <p className="text-xs font-semibold text-teal-900">{clue.word}</p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{clue.meaningInMcq}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 3. Common Admission Test Traps */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">
            ভর্তি পরীক্ষার প্রচলিত ফাঁদ (Common Admission Traps)
          </h3>
        </div>
        <div className="divide-y divide-slate-200">
          {content.commonTraps.map((trap) => (
            <div key={trap.trapTitle} className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">{trap.trapTitle}</p>
              </div>
              <div>
                <p className="text-xs text-rose-800 font-medium mb-0.5">যেভাবে ভুল হয়</p>
                <p className="text-sm text-slate-700 leading-relaxed">{trap.howStudentsFail}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-800 font-medium mb-0.5">নিরাপদ সূত্র</p>
                <p className="text-sm text-slate-800 font-medium leading-relaxed">{trap.safeRule}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Interactive Practice Scenario (Cross-out Simulator) */}
      <section className="bg-[#F0F7F6] border border-teal-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-teal-200">
          <div>
            <h3 className="text-base font-semibold text-teal-950">
              হাতে-কলমে এলিমিনেশন সিমুলেটর (Practice Scenario)
            </h3>
            <p className="text-xs text-slate-700 mt-0.5">
              যে বিকল্পগুলো ভুল মনে হচ্ছে সেগুলোর ওপর ক্লিক করে কেটে দাও, তারপর কৌশলগত বিশ্লেষণ দেখো।
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRevealScenarioWalkthrough((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            {revealScenarioWalkthrough ? 'বিশ্লেষণ লুকাও' : 'সঠিক কৌশল দেখো'}
          </button>
        </div>

        <div className="mt-4">
          <p className="text-base font-medium text-slate-900 mb-1.5">
            {content.practiceScenario.prompt}
          </p>
          <p className="text-xs text-teal-900 mb-4">
            সংকেত: {content.practiceScenario.clueHighlight}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {content.practiceScenario.options.map((opt, idx) => {
              const isCrossed = !!eliminatedOptions[idx];
              const isCorrect = idx === content.practiceScenario.correctIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleCrossOutOption(idx)}
                  className={`text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center justify-between gap-2 ${
                    revealScenarioWalkthrough && isCorrect
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                      : isCrossed
                        ? 'border-slate-300 bg-slate-200/70 text-slate-500 line-through'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span>
                    <span className="font-semibold text-slate-500 mr-2">
                      {OPTION_LABELS[idx]})
                    </span>
                    {opt}
                  </span>
                  <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                    {isCrossed ? 'বাদ দেওয়া হয়েছে' : 'বাদ দিতে ক্লিক করো'}
                  </span>
                </button>
              );
            })}
          </div>

          {revealScenarioWalkthrough && (
            <div className="mt-4 p-4 rounded-lg bg-white border border-teal-200 text-sm text-slate-800 leading-relaxed">
              <p className="font-semibold text-teal-900 mb-1">কৌশলগত সমাধান:</p>
              <p>{content.practiceScenario.walkthrough}</p>
            </div>
          )}
        </div>
      </section>

      {/* 5. MCQ Practice */}
      <McqPracticeBlock
        questions={note.practiceQuestions}
        title="কৌশল প্রয়োগ MCQ অনুশীলন"
        subtitle="এলিমিনেশন কৌশল কাজে লাগিয়ে দ্রুত সঠিক উত্তরটি খুঁজে বের করো।"
        resetTrigger={resetTrigger}
        onPracticeComplete={onPracticeComplete}
      />
    </div>
  );
}
