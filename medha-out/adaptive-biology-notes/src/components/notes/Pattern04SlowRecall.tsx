import { useState } from 'react';
import { ChevronLeft, ChevronRight, Repeat, Sparkles } from 'lucide-react';
import { toBanglaNumber } from '../../engine/dnaAnalyzer';
import type { AdaptiveNote } from '../../types/adaptiveNotes';
import { McqPracticeBlock } from '../shared/McqPracticeBlock';

interface Pattern04Props {
  note: Extract<AdaptiveNote, { patternId: 'slow_recall' }>;
  resetTrigger: number;
  onPracticeComplete?: (correct: number, total: number) => void;
}

export function Pattern04SlowRecall({
  note,
  resetTrigger,
  onPracticeComplete,
}: Pattern04Props) {
  const { content } = note;
  const [selectedKeywordIdx, setSelectedKeywordIdx] = useState<number>(0);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const activeFlashcard = content.flashcards[cardIndex];
  const activeKeyword = content.keywords[selectedKeywordIdx];

  const handleNextCard = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % content.flashcards.length);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + content.flashcards.length) % content.flashcards.length);
  };

  return (
    <div className="space-y-8">
      {/* Dedicated Header: Slow Recall */}
      <header className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-semibold text-indigo-900">
            দ্রুত মনে রাখার নোট
          </span>
          <span className="text-xs text-slate-600 tabular-nums">
            জীববিজ্ঞান {note.paper} · {note.chapter} · তৈরি: {note.generatedAt}
          </span>
        </div>

        <h1 className="font-serif text-2xl md:text-3xl font-bold text-slate-900 leading-snug text-balance">
          {note.title}
        </h1>

        <div className="mt-4 pt-4 border-t border-indigo-200/80 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
            {note.reasonSummary}
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-600 tabular-nums shrink-0">
            <div>
              <span className="block text-slate-500">গড় স্মরণ সময়</span>
              <span className="text-sm font-semibold text-indigo-950">
                {toBanglaNumber(note.dnaMetrics.avgTimeSec)} সে./প্রশ্ন
              </span>
            </div>
            <div>
              <span className="block text-slate-500">সঠিকতা</span>
              <span className="text-sm font-semibold text-slate-900">
                {toBanglaNumber(note.dnaMetrics.accuracyPct)}%
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 1. Concise Definition + Interactive Keyword Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <p className="text-xs font-medium text-indigo-800 mb-2">সংক্ষিপ্ত সংজ্ঞা</p>
          <p className="text-base text-slate-900 leading-relaxed font-medium">
            {content.conciseDefinition}
          </p>
          <p className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
            কৌশল: {content.memoryTechnique}
          </p>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h2 className="text-base font-semibold text-slate-900">মূল শব্দ (Keywords)</h2>
            <span className="text-xs text-slate-500">শব্দের ওপর ক্লিক করে সূত্র দেখো</span>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {content.keywords.map((kw, idx) => {
              const isSelected = idx === selectedKeywordIdx;
              return (
                <button
                  key={kw.term}
                  type="button"
                  onClick={() => setSelectedKeywordIdx(idx)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border-indigo-700 bg-indigo-50 text-indigo-950'
                      : 'border-slate-200 bg-[#F7F9F8] text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {kw.term}
                </button>
              );
            })}
          </div>

          {activeKeyword && (
            <div className="p-4 rounded-lg bg-[#F7F9F8] border border-slate-200">
              <p className="text-xs text-slate-500 mb-1">দ্রুত স্মরণ সূত্র — {activeKeyword.term}</p>
              <p className="text-sm font-medium text-slate-900">{activeKeyword.clue}</p>
            </div>
          )}
        </section>
      </div>

      {/* 2. Mnemonic Memory Box */}
      <section className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-indigo-200/80">
          <h3 className="text-base font-semibold text-indigo-950 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-700" aria-hidden="true" />
            মনে রাখার নেমনিক (Mnemonic)
          </h3>
          <span className="font-semibold text-sm text-indigo-900">{content.mnemonic.phrase}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {content.mnemonic.breakdown.map((item, idx) => (
            <div key={`${item.token}-${idx}`} className="bg-white border border-indigo-100 rounded-lg p-3.5">
              <span className="text-sm font-bold text-indigo-900 block mb-1">{item.token}</span>
              <span className="text-xs text-slate-700 leading-relaxed">{item.meaning}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Flashcard Quick Revision Deck + Traits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-slate-900">
                ফ্ল্যাশকার্ড রিভিশন ({toBanglaNumber(cardIndex + 1)}/{toBanglaNumber(content.flashcards.length)})
              </h3>
              <span className="text-xs text-slate-500">{activeFlashcard?.tag}</span>
            </div>

            {activeFlashcard && (
              <button
                type="button"
                onClick={() => setIsFlipped((f) => !f)}
                aria-label="ফ্ল্যাশকার্ড উল্টিয়ে উত্তর দেখুন"
                className={`w-full min-h-[170px] p-6 rounded-xl border text-left transition-colors flex flex-col justify-between ${
                  isFlipped
                    ? 'bg-teal-50/70 border-teal-300'
                    : 'bg-[#F7F9F8] border-slate-200 hover:bg-slate-100/70'
                }`}
              >
                <span className="text-xs font-medium text-slate-500">
                  {isFlipped ? 'উত্তর ও তথ্য' : 'প্রশ্ন (উত্তর দেখতে ক্লিক করো)'}
                </span>
                <p className="text-base font-medium text-slate-900 leading-relaxed my-3">
                  {isFlipped ? activeFlashcard.back : activeFlashcard.front}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800">
                  <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                  {isFlipped ? 'প্রশ্নে ফিরে যাও' : 'উত্তর উল্টিয়ে দেখো'}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handlePrevCard}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              পূর্ববর্তী কার্ড
            </button>
            <button
              type="button"
              onClick={handleNextCard}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              পরবর্তী কার্ড
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            গুরুত্বপূর্ণ বৈশিষ্ট্যসমূহ (দ্রুত পয়েন্ট)
          </h3>
          <ul className="mt-4 space-y-2.5">
            {content.importantTraits.map((trait, idx) => (
              <li key={idx} className="text-sm text-slate-700 leading-relaxed">
                {trait}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 4. Quick MCQ */}
      <McqPracticeBlock
        questions={note.practiceQuestions}
        title="দ্রুত স্মরণ যাচাই (Speed Recall MCQ)"
        subtitle="২০ সেকেন্ডের মধ্যে সঠিক উত্তর শনাক্ত করার চেষ্টা করো।"
        resetTrigger={resetTrigger}
        onPracticeComplete={onPracticeComplete}
      />
    </div>
  );
}
