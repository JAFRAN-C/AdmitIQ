import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardStats,
  detectPatternsFromSignal,
  evaluateMcqAttempt,
  filterNotes,
  formatBanglaIndex,
  generateStudentAdaptiveNotes,
  getAvailableChapters,
  toBanglaNumber,
} from './dnaAnalyzer';
import type { AdaptiveNote, ExamDnaSignal, McqQuestion } from '../types/adaptiveNotes';

const baseSignal: ExamDnaSignal = {
  id: 'sig-1',
  paper: '১ম পত্র',
  chapter: 'অধ্যায় ২: কোষ বিভাজন',
  topic: 'মিয়োসিস প্রোফেজ-১',
  totalQuestions: 6,
  correctCount: 3,
  avgTimeSec: 28,
  firstOptionChanges: 0,
  skippedCount: 0,
  confidentWrongCount: 0,
  repeatedMistakeCount: 0,
  accuracyPct: 50,
};

test('detectPatternsFromSignal identifies option_confusion when option switching is high', () => {
  const patterns = detectPatternsFromSignal({ ...baseSignal, firstOptionChanges: 3 });
  assert.equal(patterns.includes('option_confusion'), true);
});

test('detectPatternsFromSignal identifies confident_wrong on fast inaccurate answers', () => {
  const patterns = detectPatternsFromSignal({
    ...baseSignal,
    avgTimeSec: 15,
    confidentWrongCount: 2,
    accuracyPct: 40,
  });
  assert.equal(patterns.includes('confident_wrong'), true);
});

test('detectPatternsFromSignal identifies slow_recall when time is high with decent accuracy', () => {
  const patterns = detectPatternsFromSignal({
    ...baseSignal,
    avgTimeSec: 52,
    accuracyPct: 70,
  });
  assert.equal(patterns.includes('slow_recall'), true);
});

test('detectPatternsFromSignal identifies knowledge_gap on repeated mistakes', () => {
  const patterns = detectPatternsFromSignal({
    ...baseSignal,
    repeatedMistakeCount: 3,
    accuracyPct: 30,
  });
  assert.equal(patterns.includes('knowledge_gap'), true);
});

test('detectPatternsFromSignal identifies mastery_challenge on fast high accuracy', () => {
  const patterns = detectPatternsFromSignal({
    ...baseSignal,
    avgTimeSec: 20,
    accuracyPct: 92,
    repeatedMistakeCount: 0,
  });
  assert.equal(patterns.includes('mastery_challenge'), true);
});

test('generateStudentAdaptiveNotes only produces notes matching student signals and applies status overrides', () => {
  const signals: ExamDnaSignal[] = [
    { ...baseSignal, firstOptionChanges: 3, avgTimeSec: 30, accuracyPct: 55 },
  ];
  const mockNotes = [
    {
      id: 'n1',
      studentId: 'stu-1',
      patternId: 'option_confusion',
      patternLabel: 'বিকল্পের পার্থক্য বুঝে নাও',
      title: 'মিয়োসিস প্রোফেজ-১',
      paper: '১ম পত্র',
      chapter: 'অধ্যায় ২: কোষ বিভাজন',
      topic: 'মিয়োসিস প্রোফেজ-১',
      generatedAt: '২০২৬-১১-২৪',
      status: 'new',
      reasonSummary: 'টেস্ট',
      dnaMetrics: { avgTimeSec: 20, optionSwitches: 1, accuracyPct: 50, skippedCount: 0, repeatedErrors: 0 },
      practiceQuestions: [],
      content: {
        confusedOptions: [],
        comparisonColumns: [],
        comparisonRows: [],
        keyDifferences: [],
        recognitionTricks: [],
        examHighYieldFacts: [],
      },
    },
    {
      id: 'n2',
      studentId: 'stu-1',
      patternId: 'mastery_challenge',
      patternLabel: 'আরও ভালো করার চ্যালেঞ্জ',
      title: 'কোষ ও এর গঠন',
      paper: '১ম পত্র',
      chapter: 'অধ্যায় ১: কোষ ও এর গঠন',
      topic: 'মাইটোকন্ড্রিয়া',
      generatedAt: '২০২৬-১১-২৪',
      status: 'new',
      reasonSummary: 'টেস্ট',
      dnaMetrics: { avgTimeSec: 20, optionSwitches: 0, accuracyPct: 90, skippedCount: 0, repeatedErrors: 0 },
      practiceQuestions: [],
      content: {
        masteredAreas: [],
        advancedFacts: [],
        criticalExceptions: [],
        relatedConcepts: [],
      },
    },
  ] as AdaptiveNote[];

  const result = generateStudentAdaptiveNotes('stu-1', signals, mockNotes, { n1: 'reviewed' });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'n1');
  assert.equal(result[0].status, 'reviewed');
  assert.equal(result[0].dnaMetrics.optionSwitches, 3);
});

test('computeDashboardStats counts statuses and pattern totals accurately', () => {
  const sampleNotes = [
    { id: '1', patternId: 'option_confusion', status: 'new' },
    { id: '2', patternId: 'slow_recall', status: 'reviewed' },
    { id: '3', patternId: 'slow_recall', status: 'needs_revision' },
  ] as AdaptiveNote[];

  const stats = computeDashboardStats(sampleNotes);
  assert.equal(stats.total, 3);
  assert.equal(stats.newCount, 1);
  assert.equal(stats.reviewedCount, 1);
  assert.equal(stats.needsRevisionCount, 1);
  assert.equal(stats.byPattern.slow_recall, 2);
  assert.equal(stats.byPattern.option_confusion, 1);
});

test('filterNotes filters by paper, chapter, pattern, status, and Bangla search query', () => {
  const sampleNotes = [
    {
      id: '1',
      paper: '১ম পত্র',
      chapter: 'অধ্যায় ২: কোষ বিভাজন',
      patternId: 'option_confusion',
      status: 'new',
      title: 'মাইটোসিস বনাম মিয়োসিস',
      topic: 'ক্রসিং ওভার',
      patternLabel: 'বিকল্পের পার্থক্য বুঝে নাও',
      reasonSummary: 'বিকল্প পরিবর্তন',
    },
    {
      id: '2',
      paper: '২য় পত্র',
      chapter: 'অধ্যায় ৫: শ্বসন ও শ্বাসক্রিয়া',
      patternId: 'concept_difficulty',
      status: 'reviewed',
      title: 'বোর প্রভাব ও অক্সিজেন পরিবহন',
      topic: 'হিমোগ্লোবিন',
      patternLabel: 'ধারণাটি সহজে বুঝে নাও',
      reasonSummary: 'ধারণাগত জটিলতা',
    },
  ] as AdaptiveNote[];

  const filtered = filterNotes(sampleNotes, {
    paper: '২য় পত্র',
    chapter: 'all',
    patternId: 'all',
    status: 'all',
    searchQuery: 'হিমোগ্লোবিন',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, '2');

  const chapters = getAvailableChapters(sampleNotes, '১ম পত্র');
  assert.deepEqual(chapters, ['অধ্যায় ২: কোষ বিভাজন']);
});

test('evaluateMcqAttempt and toBanglaNumber behave deterministically', () => {
  const q: McqQuestion = {
    id: 'q1',
    question: 'ক্রসিং ওভার কোন উপ-পর্যায়ে ঘটে?',
    options: ['লেপ্টোটিন', 'জাইগোটিন', 'প্যাকাইটিন', 'ডিপ্লোটিন'],
    correctIndex: 2,
    explanation: 'প্যাকাইটিন উপ-পর্যায়ে নন-সিস্টার ক্রোমাটিডের মধ্যে ক্রসিং ওভার ঘটে।',
  };

  assert.equal(evaluateMcqAttempt(q, 2).isCorrect, true);
  assert.equal(evaluateMcqAttempt(q, 1).isCorrect, false);
  assert.equal(toBanglaNumber(42), '৪২');
  assert.equal(formatBanglaIndex(1), '০১');
  assert.equal(formatBanglaIndex(12), '১২');
});
