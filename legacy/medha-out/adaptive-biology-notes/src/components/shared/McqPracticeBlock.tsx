import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { evaluateMcqAttempt, toBanglaNumber } from '../../engine/dnaAnalyzer';
import type { McqQuestion } from '../../types/adaptiveNotes';

interface McqPracticeBlockProps {
  questions: McqQuestion[];
  title?: string;
  subtitle?: string;
  resetTrigger: number;
  onPracticeComplete?: (correctCount: number, totalCount: number) => void;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

export function McqPracticeBlock({
  questions,
  title = 'ছোট MCQ অনুশীলন',
  subtitle = 'এই নোটটি পড়ার পর নিচের প্রশ্নগুলোর উত্তর দিয়ে নিজেকে যাচাই করো।',
  resetTrigger,
  onPracticeComplete,
}: McqPracticeBlockProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setSelectedAnswers({});
  }, [resetTrigger]);

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce((acc, q) => {
    const selected = selectedAnswers[q.id];
    if (selected === undefined) return acc;
    return evaluateMcqAttempt(q, selected).isCorrect ? acc + 1 : acc;
  }, 0);

  const handleSelectOption = (question: McqQuestion, optionIndex: number) => {
    if (selectedAnswers[question.id] !== undefined) return;
    const next = { ...selectedAnswers, [question.id]: optionIndex };
    setSelectedAnswers(next);

    if (Object.keys(next).length === questions.length && onPracticeComplete) {
      const totalCorrect = questions.reduce((acc, item) => {
        const chosen = next[item.id];
        return chosen !== undefined && chosen === item.correctIndex ? acc + 1 : acc;
      }, 0);
      onPracticeComplete(totalCorrect, questions.length);
    }
  };

  const handleLocalReset = () => {
    setSelectedAnswers({});
  };

  return (
    <section
      aria-label={title}
      className="bg-white border border-slate-200 rounded-xl p-6 md:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          {answeredCount > 0 && (
            <span className="text-sm font-medium text-slate-700 tabular-nums">
              সঠিক: {toBanglaNumber(correctCount)} / {toBanglaNumber(questions.length)}
            </span>
          )}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleLocalReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              আবার প্র্যাকটিস করুন
            </button>
          )}
        </div>
      </div>

      <div className="divide-y divide-slate-200">
        {questions.map((question, qIdx) => {
          const selected = selectedAnswers[question.id];
          const hasAnswered = selected !== undefined;
          const result = hasAnswered ? evaluateMcqAttempt(question, selected) : null;

          return (
            <div key={question.id} className="py-5 first:pt-5 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
                <p className="text-base font-medium text-slate-900 leading-relaxed">
                  {questions.length > 1 && (
                    <span className="font-mono text-sm text-slate-500 mr-2 tabular-nums">
                      প্রশ্ন {toBanglaNumber(qIdx + 1)}.
                    </span>
                  )}
                  {question.question}
                </p>
                {question.sourceTag && (
                  <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                    {question.sourceTag}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {question.options.map((option, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isCorrectOption = optIdx === question.correctIndex;

                  let buttonClasses =
                    'border-slate-200 bg-slate-50/60 hover:bg-slate-100/80 text-slate-800';
                  if (hasAnswered) {
                    if (isCorrectOption) {
                      buttonClasses = 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-medium';
                    } else if (isSelected && !isCorrectOption) {
                      buttonClasses = 'border-rose-500 bg-rose-50/70 text-rose-950';
                    } else {
                      buttonClasses = 'border-slate-200 bg-white text-slate-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(question, optIdx)}
                      className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${buttonClasses}`}
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="font-semibold text-slate-500 shrink-0">
                          {OPTION_LABELS[optIdx] ?? optIdx + 1})
                        </span>
                        <span className="leading-snug">{option}</span>
                      </span>
                      {hasAnswered && isCorrectOption && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                      )}
                      {hasAnswered && isSelected && !isCorrectOption && (
                        <XCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && result && (
                <div
                  role="status"
                  className={`mt-4 p-4 rounded-lg text-sm leading-relaxed ${
                    result.isCorrect
                      ? 'bg-emerald-50/60 text-emerald-950'
                      : 'bg-rose-50/60 text-rose-950'
                  }`}
                >
                  <p className="font-semibold flex items-center gap-1.5 mb-1">
                    {result.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                        সঠিক উত্তর! চমৎকার।
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-700" aria-hidden="true" />
                        ভুল উত্তর — সঠিক বিকল্প: {OPTION_LABELS[result.correctIndex]}) {question.options[result.correctIndex]}
                      </>
                    )}
                  </p>
                  <p className="text-slate-700">{result.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
