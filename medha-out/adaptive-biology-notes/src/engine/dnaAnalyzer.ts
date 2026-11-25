import type {
  AdaptiveNote,
  BiologyPaper,
  DashboardStats,
  ExamDnaSignal,
  McqQuestion,
  NoteFilterState,
  NotePatternId,
  PatternMeta,
} from '../types/adaptiveNotes';

export const PATTERN_CATALOG: Record<NotePatternId, PatternMeta> = {
  option_confusion: {
    id: 'option_confusion',
    code: '০১',
    banglaTitle: 'বিকল্পের পার্থক্য বুঝে নাও',
    englishName: 'Option Confusion',
    triggerSummary: 'সাদৃশ্যপূর্ণ MCQ বিকল্পের মধ্যে বারবার উত্তর পরিবর্তন',
    accentTextClass: 'text-amber-800',
    surfaceTintClass: 'bg-amber-50/70',
  },
  concept_difficulty: {
    id: 'concept_difficulty',
    code: '০২',
    banglaTitle: 'ধারণাটি সহজে বুঝে নাও',
    englishName: 'Concept Difficulty',
    triggerSummary: 'জীববিজ্ঞানের জটিল প্রক্রিয়া বুঝতে বা প্রয়োগ করতে সমস্যা',
    accentTextClass: 'text-sky-800',
    surfaceTintClass: 'bg-sky-50/70',
  },
  confident_wrong: {
    id: 'confident_wrong',
    code: '০৩',
    banglaTitle: 'ভুল ধারণাটি সংশোধন করো',
    englishName: 'Confident Wrong Answer',
    triggerSummary: 'খুব দ্রুত ও আত্মবিশ্বাসের সাথে ভুল বিকল্প নির্বাচন',
    accentTextClass: 'text-rose-800',
    surfaceTintClass: 'bg-rose-50/70',
  },
  slow_recall: {
    id: 'slow_recall',
    code: '০৪',
    banglaTitle: 'দ্রুত মনে রাখার নোট',
    englishName: 'Slow Recall',
    triggerSummary: 'তথ্য মনে করতে স্বাভাবিকের চেয়ে বেশি সময় ব্যয়',
    accentTextClass: 'text-indigo-800',
    surfaceTintClass: 'bg-indigo-50/70',
  },
  knowledge_gap: {
    id: 'knowledge_gap',
    code: '০৫',
    banglaTitle: 'বেসিক থেকে শিখে নাও',
    englishName: 'Knowledge Gap',
    triggerSummary: 'একই মৌলিক বিষয়ে বারবার ভুল বা প্রশ্ন ছেড়ে দেওয়া',
    accentTextClass: 'text-orange-800',
    surfaceTintClass: 'bg-orange-50/70',
  },
  exam_strategy: {
    id: 'exam_strategy',
    code: '০৬',
    banglaTitle: 'পরীক্ষায় উত্তর দেওয়ার কৌশল',
    englishName: 'Exam Strategy',
    triggerSummary: 'ঘন ঘন প্রশ্ন স্কিপ করা বা সময় ব্যবস্থাপনায় অদক্ষতা',
    accentTextClass: 'text-teal-800',
    surfaceTintClass: 'bg-teal-50/70',
  },
  mastery_challenge: {
    id: 'mastery_challenge',
    code: '০৭',
    banglaTitle: 'আরও ভালো করার চ্যালেঞ্জ',
    englishName: 'Mastery and Challenge',
    triggerSummary: 'ধারাবাহিকভাবে সঠিক ও দ্রুত উত্তর দেওয়ার উচ্চ দক্ষতা',
    accentTextClass: 'text-emerald-800',
    surfaceTintClass: 'bg-emerald-50/70',
  },
};

export const PATTERN_ORDER: NotePatternId[] = [
  'option_confusion',
  'concept_difficulty',
  'confident_wrong',
  'slow_recall',
  'knowledge_gap',
  'exam_strategy',
  'mastery_challenge',
];

/**
 * Pure behavioral classifier that inspects a student's raw Exam DNA topic signal
 * and identifies which adaptive note pattern(s) should be triggered.
 */
export function detectPatternsFromSignal(signal: ExamDnaSignal): NotePatternId[] {
  const detected: NotePatternId[] = [];

  if (signal.firstOptionChanges >= 2) {
    detected.push('option_confusion');
  }

  if (signal.confidentWrongCount >= 2 && signal.avgTimeSec <= 22) {
    detected.push('confident_wrong');
  }

  if (signal.repeatedMistakeCount >= 2 || (signal.accuracyPct < 40 && signal.skippedCount >= 1)) {
    detected.push('knowledge_gap');
  } else if (signal.accuracyPct >= 35 && signal.accuracyPct < 65 && signal.avgTimeSec >= 32) {
    detected.push('concept_difficulty');
  }

  if (signal.avgTimeSec >= 45 && signal.accuracyPct >= 50) {
    detected.push('slow_recall');
  }

  if (signal.skippedCount >= 2 || (signal.firstOptionChanges >= 2 && signal.avgTimeSec >= 40)) {
    detected.push('exam_strategy');
  }

  if (signal.accuracyPct >= 85 && signal.avgTimeSec <= 26 && signal.repeatedMistakeCount === 0) {
    detected.push('mastery_challenge');
  }

  return Array.from(new Set(detected));
}

/**
 * Selects only the adaptive notes relevant to a student's detected Exam DNA patterns.
 * Ensures a student does NOT automatically receive all 7 notes unless their DNA triggers them.
 */
export function generateStudentAdaptiveNotes(
  studentId: string,
  signals: ExamDnaSignal[],
  noteTemplates: AdaptiveNote[],
  statusOverrides: Record<string, AdaptiveNote['status']> = {}
): AdaptiveNote[] {
  const triggeredPatterns = new Set<NotePatternId>();
  const patternToSignal = new Map<NotePatternId, ExamDnaSignal>();

  for (const signal of signals) {
    const patterns = detectPatternsFromSignal(signal);
    for (const p of patterns) {
      triggeredPatterns.add(p);
      if (!patternToSignal.has(p)) {
        patternToSignal.set(p, signal);
      }
    }
  }

  // Match templates belonging to the student's topic signals and detected patterns
  const studentTemplates = noteTemplates.filter(
    (note) => note.studentId === studentId && triggeredPatterns.has(note.patternId)
  );

  return studentTemplates.map((note) => {
    const matchedSignal =
      signals.find(
        (s) => s.chapter === note.chapter && detectPatternsFromSignal(s).includes(note.patternId)
      ) ?? patternToSignal.get(note.patternId);

    const status = statusOverrides[note.id] ?? note.status;

    if (!matchedSignal) {
      return { ...note, status };
    }

    return {
      ...note,
      status,
      dnaMetrics: {
        avgTimeSec: matchedSignal.avgTimeSec,
        optionSwitches: matchedSignal.firstOptionChanges,
        accuracyPct: matchedSignal.accuracyPct,
        skippedCount: matchedSignal.skippedCount,
        repeatedErrors: matchedSignal.repeatedMistakeCount,
      },
    };
  });
}

export function computeDashboardStats(notes: AdaptiveNote[]): DashboardStats {
  const byPattern: Record<NotePatternId, number> = {
    option_confusion: 0,
    concept_difficulty: 0,
    confident_wrong: 0,
    slow_recall: 0,
    knowledge_gap: 0,
    exam_strategy: 0,
    mastery_challenge: 0,
  };

  let newCount = 0;
  let reviewedCount = 0;
  let needsRevisionCount = 0;

  for (const note of notes) {
    byPattern[note.patternId] += 1;
    if (note.status === 'new') newCount += 1;
    else if (note.status === 'reviewed') reviewedCount += 1;
    else if (note.status === 'needs_revision') needsRevisionCount += 1;
  }

  return {
    total: notes.length,
    newCount,
    reviewedCount,
    needsRevisionCount,
    byPattern,
  };
}

export function filterNotes(notes: AdaptiveNote[], filters: NoteFilterState): AdaptiveNote[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return notes.filter((note) => {
    if (filters.paper !== 'all' && note.paper !== filters.paper) return false;
    if (filters.chapter !== 'all' && note.chapter !== filters.chapter) return false;
    if (filters.patternId !== 'all' && note.patternId !== filters.patternId) return false;
    if (filters.status !== 'all' && note.status !== filters.status) return false;

    if (query.length > 0) {
      const searchableText = [
        note.title,
        note.topic,
        note.chapter,
        note.paper,
        note.patternLabel,
        note.reasonSummary,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchableText.includes(query)) return false;
    }

    return true;
  });
}

export function getAvailableChapters(
  notes: AdaptiveNote[],
  paper: BiologyPaper | 'all'
): string[] {
  const chapters = new Set<string>();
  for (const note of notes) {
    if (paper === 'all' || note.paper === paper) {
      chapters.add(note.chapter);
    }
  }
  return Array.from(chapters);
}

export function evaluateMcqAttempt(
  question: McqQuestion,
  selectedIndex: number
): { isCorrect: boolean; correctIndex: number; explanation: string } {
  const isCorrect = selectedIndex === question.correctIndex;
  return {
    isCorrect,
    correctIndex: question.correctIndex,
    explanation: question.explanation,
  };
}

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function formatBanglaIndex(indexOneBased: number): string {
  const padded = String(indexOneBased).padStart(2, '0');
  return toBanglaNumber(padded);
}
