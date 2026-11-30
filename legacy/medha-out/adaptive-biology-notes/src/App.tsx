import { useEffect, useMemo, useState } from 'react';
import { AdaptiveNotePage } from './components/AdaptiveNotePage';
import { ExamDnaReportView } from './components/ExamDnaReportView';
import { NotesOverviewPage } from './components/NotesOverviewPage';
import { SyllabusCoverageView } from './components/SyllabusCoverageView';
import { useAuth } from './context/AuthContext';
import {
  computeDashboardStats,
  filterNotes,
  getAvailableChapters,
} from './engine/dnaAnalyzer';
import { adaptiveNotesService } from './services/adaptiveNotesService';
import type {
  AdaptiveNote,
  BiologyPaper,
  NoteFilterState,
  NoteStatus,
  StudentExamProfile,
} from './types/adaptiveNotes';

type ActiveTab = 'notes' | 'dna_report' | 'syllabus';

const INITIAL_FILTERS: NoteFilterState = {
  paper: 'all',
  chapter: 'all',
  patternId: 'all',
  status: 'all',
  searchQuery: '',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'আ';
  return parts[0].slice(0, 1);
}

export default function App() {
  const { user, isLoading: authLoading } = useAuth();
  const [examProfile, setExamProfile] = useState<StudentExamProfile | null>(null);
  const [studentNotes, setStudentNotes] = useState<AdaptiveNote[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('notes');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [filters, setFilters] = useState<NoteFilterState>(INITIAL_FILTERS);

  useEffect(() => {
    let active = true;

    if (authLoading) return;
    if (!user) {
      setExamProfile(null);
      setStudentNotes([]);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    setDataError(null);

    Promise.all([
      adaptiveNotesService.getExamProfile(user.id),
      adaptiveNotesService.getAdaptiveNotes(user.id),
    ])
      .then(([profile, notes]) => {
        if (!active) return;
        setExamProfile(profile);
        setStudentNotes(notes);
      })
      .catch(() => {
        if (!active) return;
        setDataError(
          'তোমার Exam DNA ও নোটস লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করো।'
        );
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const stats = useMemo(() => computeDashboardStats(studentNotes), [studentNotes]);

  const availableChapters = useMemo(
    () => getAvailableChapters(studentNotes, filters.paper),
    [studentNotes, filters.paper]
  );

  const filteredNotes = useMemo(
    () => filterNotes(studentNotes, filters),
    [studentNotes, filters]
  );

  const activeNote = useMemo(
    () => studentNotes.find((n) => n.id === selectedNoteId) ?? null,
    [studentNotes, selectedNoteId]
  );

  const handleOpenNote = (noteId: string) => {
    setActiveTab('notes');
    setSelectedNoteId(noteId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (noteId: string, nextStatus: NoteStatus) => {
    setStudentNotes((prev) =>
      prev.map((note) =>
        note.id === noteId ? { ...note, status: nextStatus } : note
      )
    );
    if (user) {
      await adaptiveNotesService.updateNoteStatus(user.id, noteId, nextStatus);
    }
  };

  const handleNavigateTab = (tab: ActiveTab) => {
    setSelectedNoteId(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterByChapter = (paper: BiologyPaper, chapter: string) => {
    const matches = studentNotes.filter(
      (n) => n.paper === paper && n.chapter === chapter
    );
    if (matches.length === 1) {
      handleOpenNote(matches[0].id);
      return;
    }
    setSelectedNoteId(null);
    setFilters({
      ...INITIAL_FILTERS,
      paper,
      chapter,
    });
    setActiveTab('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLoading = authLoading || dataLoading;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-slate-900">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#notes"
            onClick={(e) => {
              e.preventDefault();
              handleNavigateTab('notes');
            }}
            className="text-xl font-bold tracking-tight text-teal-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
          >
            AdmitIQ
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => handleNavigateTab('notes')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'notes'
                  ? 'border-teal-800 text-teal-950'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              অ্যাডাপ্টিভ নোটস
            </button>
            <button
              type="button"
              onClick={() => handleNavigateTab('dna_report')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'dna_report'
                  ? 'border-teal-800 text-teal-950'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Exam DNA বিশ্লেষণ
            </button>
            <button
              type="button"
              onClick={() => handleNavigateTab('syllabus')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'syllabus'
                  ? 'border-teal-800 text-teal-950'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              সিলেবাস কাভারেজ
            </button>
          </nav>

          {/* Zone 3: Compact Logged-in Student Profile Area */}
          {user ? (
            <div
              className="flex items-center gap-2.5 shrink-0"
              aria-label="শিক্ষার্থীর প্রোফাইল"
            >
              <div
                className="w-8 h-8 rounded-full bg-teal-800 text-white text-xs font-semibold flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                {getInitials(user.fullName)}
              </div>
              <div className="leading-tight text-right sm:text-left">
                <p className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {user.fullName}
                </p>
                <p className="hidden sm:block text-[11px] text-slate-500 whitespace-nowrap">
                  {user.targetExam}
                </p>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 shrink-0" aria-hidden="true" />
          )}
        </div>
      </header>

      {/* Mobile Navigation Tabs (visible below md) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => handleNavigateTab('notes')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeTab === 'notes'
              ? 'bg-teal-50 text-teal-900'
              : 'text-slate-600'
          }`}
        >
          অ্যাডাপ্টিভ নোটস
        </button>
        <button
          type="button"
          onClick={() => handleNavigateTab('dna_report')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeTab === 'dna_report'
              ? 'bg-teal-50 text-teal-900'
              : 'text-slate-600'
          }`}
        >
          Exam DNA বিশ্লেষণ
        </button>
        <button
          type="button"
          onClick={() => handleNavigateTab('syllabus')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeTab === 'syllabus'
              ? 'bg-teal-50 text-teal-900'
              : 'text-slate-600'
          }`}
        >
          সিলেবাস কাভারেজ
        </button>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6">
        {isLoading ? (
          <div className="space-y-6" aria-busy="true" aria-label="তথ্য লোড হচ্ছে">
            <div className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          </div>
        ) : dataError ? (
          <div className="bg-white border border-rose-200 rounded-xl p-8 text-center">
            <p className="text-base font-semibold text-rose-900">{dataError}</p>
          </div>
        ) : !user || !examProfile ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-base font-semibold text-slate-900">
              তোমার প্রোফাইল ও Exam DNA তথ্য পাওয়া যায়নি
            </p>
            <p className="text-sm text-slate-600 mt-1">
              একটি মডেল টেস্ট সম্পন্ন করলে তোমার পার্সোনালাইজড জীববিজ্ঞান নোটস এখানে স্বয়ংক্রিয়ভাবে তৈরি হবে।
            </p>
          </div>
        ) : activeTab === 'notes' ? (
          activeNote ? (
            <AdaptiveNotePage
              note={activeNote}
              totalNotesCount={stats.total}
              reviewedNotesCount={stats.reviewedCount}
              onBack={() => {
                setSelectedNoteId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <NotesOverviewPage
              examProfile={examProfile}
              studentNotes={studentNotes}
              filteredNotes={filteredNotes}
              stats={stats}
              filters={filters}
              availableChapters={availableChapters}
              onFiltersChange={setFilters}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
              onOpenNote={handleOpenNote}
              onGoToExamDna={() => handleNavigateTab('dna_report')}
            />
          )
        ) : activeTab === 'dna_report' ? (
          <ExamDnaReportView
            user={user}
            examProfile={examProfile}
            generatedNotes={studentNotes}
            onOpenNote={handleOpenNote}
          />
        ) : (
          <SyllabusCoverageView
            notes={studentNotes}
            onFilterByChapter={handleFilterByChapter}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            AdmitIQ — NCTB এইচএসসি জীববিজ্ঞান (১ম ও ২য় পত্র) মেডিকেল ভর্তি প্রস্তুতি
          </span>
          <span>Exam DNA ভিত্তিক অ্যাডাপ্টিভ লার্নিং প্ল্যাটফর্ম</span>
        </div>
      </footer>
    </div>
  );
}
