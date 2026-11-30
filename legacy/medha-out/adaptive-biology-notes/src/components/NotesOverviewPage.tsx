import { ArrowRight, BookOpen, RotateCcw, Search } from 'lucide-react';
import { toBanglaNumber } from '../engine/dnaAnalyzer';
import type {
  AdaptiveNote,
  BiologyPaper,
  DashboardStats,
  NoteFilterState,
  NoteStatus,
  StudentExamProfile,
} from '../types/adaptiveNotes';

interface NotesOverviewPageProps {
  examProfile: StudentExamProfile;
  studentNotes: AdaptiveNote[];
  filteredNotes: AdaptiveNote[];
  stats: DashboardStats;
  filters: NoteFilterState;
  availableChapters: string[];
  onFiltersChange: (next: NoteFilterState) => void;
  onResetFilters: () => void;
  onOpenNote: (noteId: string) => void;
  onGoToExamDna: () => void;
}

const STATUS_DISPLAY: Record<NoteStatus, string> = {
  new: 'নতুন নোট',
  reviewed: 'পড়া হয়েছে',
  needs_revision: 'পুনরায় পড়তে হবে',
};

const STATUS_TEXT_CLASS: Record<NoteStatus, string> = {
  new: 'text-sky-800',
  reviewed: 'text-emerald-800',
  needs_revision: 'text-amber-800',
};

export function NotesOverviewPage({
  examProfile,
  studentNotes,
  filteredNotes,
  stats,
  filters,
  availableChapters,
  onFiltersChange,
  onResetFilters,
  onOpenNote,
  onGoToExamDna,
}: NotesOverviewPageProps) {
  const updateFilter = <K extends keyof NoteFilterState>(
    key: K,
    value: NoteFilterState[K]
  ) => {
    const next = { ...filters, [key]: value };
    if (key === 'paper') {
      next.chapter = 'all';
    }
    onFiltersChange(next);
  };

  const hasActiveFilter =
    filters.paper !== 'all' ||
    filters.chapter !== 'all' ||
    filters.status !== 'all' ||
    filters.searchQuery.trim().length > 0;

  return (
    <div className="space-y-7">
      {/* Page Title & Compact Exam Context */}
      <section className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-slate-900 text-balance">
            তোমার বায়োলজি নোটস
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            তোমার Exam DNA অনুযায়ী তৈরি ব্যক্তিগত নোট
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs text-slate-500">সর্বশেষ পরীক্ষা</p>
          <p className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
            {examProfile.examName} · {toBanglaNumber(examProfile.overallScore)}/
            {toBanglaNumber(examProfile.maxScore)}
          </p>
        </div>
      </section>

      {studentNotes.length === 0 ? (
        /* Empty State when student has no generated notes yet */
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-800 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-xl font-bold text-slate-900">
            এখনো কোনো ব্যক্তিগত নোট তৈরি হয়নি
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            তুমি একটি জীববিজ্ঞান মডেল টেস্ট সম্পন্ন করলে এবং তোমার Exam DNA বিশ্লেষণ শেষ হলে প্রয়োজন অনুযায়ী ব্যক্তিগত নোট এখানে যুক্ত হবে।
          </p>
          <button
            type="button"
            onClick={onGoToExamDna}
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors"
          >
            Exam DNA বিশ্লেষণ দেখো
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      ) : (
        <>
          {/* Compact Revision Status Strip (only reflects student's own generated notes) */}
          <section aria-label="নোটস অগ্রগতির সারসংক্ষেপ" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => updateFilter('status', 'all')}
              className={`text-left bg-white border rounded-xl p-5 transition-colors ${
                filters.status === 'all'
                  ? 'border-teal-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-medium text-slate-500">মোট তৈরি হওয়া নোট</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
                {toBanglaNumber(stats.total)}
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                updateFilter('status', filters.status === 'new' ? 'all' : 'new')
              }
              className={`text-left bg-white border rounded-xl p-5 transition-colors ${
                filters.status === 'new'
                  ? 'border-teal-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-medium text-sky-800">নতুন নোট</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
                {toBanglaNumber(stats.newCount)}
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                updateFilter(
                  'status',
                  filters.status === 'reviewed' ? 'all' : 'reviewed'
                )
              }
              className={`text-left bg-white border rounded-xl p-5 transition-colors ${
                filters.status === 'reviewed'
                  ? 'border-teal-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-medium text-emerald-800">পড়া হয়েছে</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
                {toBanglaNumber(stats.reviewedCount)}
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                updateFilter(
                  'status',
                  filters.status === 'needs_revision' ? 'all' : 'needs_revision'
                )
              }
              className={`text-left bg-white border rounded-xl p-5 transition-colors ${
                filters.status === 'needs_revision'
                  ? 'border-teal-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-medium text-amber-800">পুনরায় পড়তে হবে</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
                {toBanglaNumber(stats.needsRevisionCount)}
              </p>
            </button>
          </section>

          {/* Search & NCTB Paper/Chapter Filter Bar */}
          <section
            aria-label="বিষয়, অধ্যায় ও টপিক ফিল্টার"
            className="bg-white border border-slate-200 rounded-xl p-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 relative">
                <label htmlFor="topic-search" className="sr-only">
                  টপিক বা অধ্যায় দিয়ে খুঁজুন
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="topic-search"
                  type="search"
                  value={filters.searchQuery}
                  onChange={(e) => updateFilter('searchQuery', e.target.value)}
                  placeholder="টপিক বা অধ্যায় দিয়ে খুঁজুন (যেমন: বোর প্রভাব, মিয়োসিস, এনজাইম)..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-[#F7F9F8] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="md:col-span-3">
                <label htmlFor="paper-filter" className="sr-only">
                  জীববিজ্ঞান পত্র নির্বাচন
                </label>
                <select
                  id="paper-filter"
                  value={filters.paper}
                  onChange={(e) =>
                    updateFilter('paper', e.target.value as BiologyPaper | 'all')
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F7F9F8] border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="all">সকল পত্র (১ম ও ২য় পত্র)</option>
                  <option value="১ম পত্র">জীববিজ্ঞান ১ম পত্র</option>
                  <option value="২য় পত্র">জীববিজ্ঞান ২য় পত্র</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="chapter-filter" className="sr-only">
                  অধ্যায় নির্বাচন
                </label>
                <select
                  id="chapter-filter"
                  value={filters.chapter}
                  onChange={(e) => updateFilter('chapter', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F7F9F8] border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="all">সকল অধ্যায়</option>
                  {availableChapters.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-1 flex justify-end">
                <button
                  type="button"
                  disabled={!hasActiveFilter}
                  onClick={onResetFilters}
                  aria-label="সব ফিল্টার রিসেট করো"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  রিসেট
                </button>
              </div>
            </div>
          </section>

          {/* Personalized Generated Notes List */}
          <section aria-label="তোমার ব্যক্তিগত নোটসমূহ" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                নির্বাচিত নোটসমূহ ({toBanglaNumber(filteredNotes.length)}টি)
              </h2>
            </div>

            {filteredNotes.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                <p className="text-base font-semibold text-slate-900">
                  নির্বাচিত ফিল্টারে কোনো নোট পাওয়া যায়নি
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  অন্য অধ্যায়, অবস্থা বা সার্চ কীওয়ার্ড পরিবর্তন করে চেষ্টা করো।
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors"
                >
                  সব নোট দেখো
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredNotes.map((note) => (
                  <article
                    key={note.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-teal-600/60 transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
                        <span className="font-medium text-teal-800">
                          জীববিজ্ঞান {note.paper} · {note.chapter}
                        </span>
                        <span className={`font-medium ${STATUS_TEXT_CLASS[note.status]}`}>
                          {STATUS_DISPLAY[note.status]}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl font-bold text-slate-900 leading-snug">
                        {note.title}
                      </h3>

                      <p className="text-xs text-slate-500 mt-1.5">
                        টপিক: {note.topic}
                      </p>

                      <p className="text-sm text-slate-600 leading-relaxed mt-3.5">
                        {note.reasonSummary}
                      </p>
                    </div>

                    <div className="pt-4 mt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
                        <span>তৈরি: {note.generatedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          সঠিকতা: {toBanglaNumber(note.dnaMetrics.accuracyPct)}%
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenNote(note.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                      >
                        নোটটি পড়ো
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
