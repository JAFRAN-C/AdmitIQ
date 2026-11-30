import { useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  RotateCcw,
} from 'lucide-react';
import { toBanglaNumber } from '../engine/dnaAnalyzer';
import type { AdaptiveNote, NoteStatus } from '../types/adaptiveNotes';
import { Pattern01OptionConfusion } from './notes/Pattern01OptionConfusion';
import { Pattern02ConceptDifficulty } from './notes/Pattern02ConceptDifficulty';
import { Pattern03ConfidentWrong } from './notes/Pattern03ConfidentWrong';
import { Pattern04SlowRecall } from './notes/Pattern04SlowRecall';
import { Pattern05KnowledgeGap } from './notes/Pattern05KnowledgeGap';
import { Pattern06ExamStrategy } from './notes/Pattern06ExamStrategy';
import { Pattern07MasteryChallenge } from './notes/Pattern07MasteryChallenge';

interface AdaptiveNotePageProps {
  note: AdaptiveNote;
  totalNotesCount: number;
  reviewedNotesCount: number;
  onBack: () => void;
  onStatusChange: (noteId: string, nextStatus: NoteStatus) => void;
}

export function AdaptiveNotePage({
  note,
  totalNotesCount,
  reviewedNotesCount,
  onBack,
  onStatusChange,
}: AdaptiveNotePageProps) {
  const [practiceResetCounter, setPracticeResetCounter] = useState<number>(0);
  const [practiceSummary, setPracticeSummary] = useState<{
    correct: number;
    total: number;
  } | null>(null);

  const handleRetakePractice = () => {
    setPracticeSummary(null);
    setPracticeResetCounter((c) => c + 1);
  };

  const handlePracticeComplete = (correct: number, total: number) => {
    setPracticeSummary({ correct, total });
  };

  const progressPct =
    totalNotesCount > 0
      ? Math.round((reviewedNotesCount / totalNotesCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Back Navigation & Overall Revision Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md px-1 py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          তোমার বায়োলজি নোটসে ফিরে যাও
        </button>

        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="whitespace-nowrap tabular-nums">
            রিভিশন অগ্রগতি: {toBanglaNumber(reviewedNotesCount)} /{' '}
            {toBanglaNumber(totalNotesCount)} নোট ({toBanglaNumber(progressPct)}%)
          </span>
          <div
            className="w-28 h-2 bg-slate-200 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="নোটস রিভিশন অগ্রগতি"
          >
            <div
              className="h-full bg-teal-700 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Compact Note Study Controls */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onStatusChange(
                note.id,
                note.status === 'reviewed' ? 'new' : 'reviewed'
              )
            }
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              note.status === 'reviewed'
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-teal-800 text-white hover:bg-teal-900'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
            {note.status === 'reviewed'
              ? 'পড়া সম্পন্ন হয়েছে ✓'
              : 'পড়া হয়েছে চিহ্নিত করো'}
          </button>

          <button
            type="button"
            onClick={() =>
              onStatusChange(
                note.id,
                note.status === 'needs_revision' ? 'new' : 'needs_revision'
              )
            }
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              note.status === 'needs_revision'
                ? 'border-amber-600 bg-amber-50 text-amber-950'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
            {note.status === 'needs_revision'
              ? 'পুনরায় পড়ার তালিকায় আছে'
              : 'পুনরায় পড়তে হবে'}
          </button>
        </div>

        <div className="flex items-center gap-3">
          {practiceSummary && (
            <span className="text-xs font-medium text-emerald-800 tabular-nums">
              সর্বশেষ স্কোর: {toBanglaNumber(practiceSummary.correct)}/
              {toBanglaNumber(practiceSummary.total)}
            </span>
          )}
          <button
            type="button"
            onClick={handleRetakePractice}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            আবার প্র্যাকটিস করুন
          </button>
        </div>
      </div>

      {/* Dynamically Selected Internal Note UI Template */}
      {note.patternId === 'option_confusion' && (
        <Pattern01OptionConfusion
          note={note}
          resetTrigger={practiceResetCounter}
          onPracticeComplete={handlePracticeComplete}
        />
      )}
      {note.patternId === 'concept_difficulty' && (
        <Pattern02ConceptDifficulty
          note={note}
          resetTrigger={practiceResetCounter}
          onPracticeComplete={handlePracticeComplete}
        />
      )}
      {note.patternId === 'confident_wrong' && (
        <Pattern03ConfidentWrong
          note={note}
          resetTrigger={practiceResetCounter}
          onPracticeComplete={handlePracticeComplete}
        />
      )}
      {note.patternId === 'slow_recall' && (
        <Pattern04SlowRecall
          note={note}
          resetTrigger={practiceResetCounter}
          onPracticeComplete={handlePracticeComplete}
        />
      )}
      {note.patternId === 'knowledge_gap' && (
        <Pattern05KnowledgeGap
          note={note}
          resetTrigger={practiceResetCounter}
          onPracticeComplete={handlePracticeComplete}
        />
      )}
      {note.patternId === 'exam_strategy' && (
        <Pattern06ExamStrategy
          note={note}
          resetTrigger={practiceResetCounter}
          onPracticeComplete={handlePracticeComplete}
        />
      )}
      {note.patternId === 'mastery_challenge' && (
        <Pattern07MasteryChallenge
          note={note}
          resetTrigger={practiceResetCounter}
          onPracticeComplete={handlePracticeComplete}
        />
      )}
    </div>
  );
}
