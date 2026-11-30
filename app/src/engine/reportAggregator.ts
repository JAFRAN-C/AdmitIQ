import { ClassifiedSignal, NotePatternType } from "./types";
import { PATTERN_CATALOG } from "./patternCatalog";

export interface PatternTile {
  index: number;
  questionId: string;
  isCorrect: boolean;
  timeMs: number;
  noteType: NotePatternType;
  signalNumber: number;
  colorHex: string;
  labelBn: string;
  isDanger: boolean;
}

export interface ExamReportSummary {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  netScore: number;
  avgTimeMs: number;
  tiles: PatternTile[];
  primaryProblemArea: NotePatternType | null;
  sentences: {
    whatHappened: string;
    whyItMatters: string;
    whatNext: string;
  };
}

export interface AttemptWithSignal {
  questionId: string;
  isCorrect: boolean;
  timeMs: number;
  skipped: boolean;
  signal: ClassifiedSignal;
}

export function aggregateExamReport(
  attempts: AttemptWithSignal[],
  chapterNameBn?: string
): ExamReportSummary {
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  let totalTimeMs = 0;

  const typeCounts: Record<NotePatternType, number> = {
    option_confusion: 0,
    concept_difficulty: 0,
    confident_wrong: 0,
    slow_recall: 0,
    knowledge_gap: 0,
    exam_strategy: 0,
    mastery_challenge: 0,
  };

  const tiles: PatternTile[] = attempts.map((att, idx) => {
    if (att.skipped || att.signal.signalNumber === 7) {
      skippedCount++;
    } else if (att.isCorrect) {
      correctCount++;
    } else {
      wrongCount++;
    }

    totalTimeMs += att.timeMs;
    typeCounts[att.signal.noteType] = (typeCounts[att.signal.noteType] || 0) + 1;

    const meta = PATTERN_CATALOG[att.signal.noteType];
    return {
      index: idx + 1,
      questionId: att.questionId,
      isCorrect: att.isCorrect,
      timeMs: att.timeMs,
      noteType: att.signal.noteType,
      signalNumber: att.signal.signalNumber,
      colorHex: meta.colorHex,
      labelBn: meta.banglaTitle,
      isDanger: att.signal.isHighRisk,
    };
  });

  const total = attempts.length;
  // Net score: +1 for correct, -0.25 for wrong, 0 for skipped
  const netScore = Math.max(0, Number((correctCount - wrongCount * 0.25).toFixed(2)));
  const avgTimeMs = total > 0 ? Math.round(totalTimeMs / total) : 0;

  // Find primary problem area
  let primaryProblemArea: NotePatternType | null = null;
  if (typeCounts.confident_wrong > 0) {
    primaryProblemArea = "confident_wrong";
  } else if (typeCounts.option_confusion > 0) {
    primaryProblemArea = "option_confusion";
  } else if (typeCounts.concept_difficulty > 0) {
    primaryProblemArea = "concept_difficulty";
  } else if (typeCounts.slow_recall > 0) {
    primaryProblemArea = "slow_recall";
  } else if (typeCounts.knowledge_gap > 0) {
    primaryProblemArea = "knowledge_gap";
  }

  // Generate 3 plain sentences
  const ch = chapterNameBn || "এই অধ্যায়ের";
  let whatHappened = `${ch} পরীক্ষায় তুমি ${total}টির মধ্যে ${correctCount}টি সঠিক উত্তর দিয়েছ।`;
  let whyItMatters = "সবগুলো উত্তরের আচরণ স্বাভাবিক ও নিয়ন্ত্রিত ছিল।";
  let whatNext = "নোট দেখে প্রস্তুতি আরও সুদৃঢ় করো।";

  if (primaryProblemArea === "confident_wrong") {
    whatHappened = `${typeCounts.confident_wrong}টি প্রশ্নে তুমি খুব দ্রুত নিশ্চিত মনে করে ভুল উত্তর বেছে নিয়েছ।`;
    whyItMatters = "মেডিকেল ভর্তি পরীক্ষায় এমন ওভারকনফিডেন্ট ভুলে প্রতিটি ভুল উত্তরের জন্য ০.২৫ নম্বর কাটা যায়।";
    whatNext = "নিচের 'তোমার নোট' অপশনে গিয়ে ভুল ধারণাগুলো সংশোধন করে নাও।";
  } else if (primaryProblemArea === "option_confusion") {
    whatHappened = `${typeCounts.option_confusion}টি প্রশ্নে দুটি কাছাকাছি বিকল্পের মধ্যে বারবার উত্তর পরিবর্তন করেছ।`;
    whyItMatters = "মেডিকেল পরীক্ষার ট্রিকি অপশনগুলোতে এই দ্বিধার কারণে অযথা সময় ও নম্বর নষ্ট হয়।";
    whatNext = "তুলনামূলক ছকটি দেখে অপশন দুটির মূল পার্থক্য বুঝে নাও।";
  } else if (primaryProblemArea === "slow_recall") {
    whatHappened = `${typeCounts.slow_recall}টি প্রশ্নে উত্তর সঠিক হলেও মনে করতে স্বাভাবিকের চেয়ে অনেক বেশি সময় নিয়েছ।`;
    whyItMatters = "মেডিকেল ভর্তি পরীক্ষায় প্রতি প্রশ্নে গড়ে মাত্র ৩৬ সেকেন্ড সময় পাওয়া যায়।";
    whatNext = "স্মৃতি ছন্দ ও শর্টকাট নোট দেখে দ্রুত উত্তর দেওয়ার প্র্যাকটিস করো।";
  } else if (primaryProblemArea === "knowledge_gap") {
    whatHappened = `${typeCounts.knowledge_gap}টি প্রশ্ন বাদ দিয়েছ বা না জেনে ভুল উত্তর দিয়েছ।`;
    whyItMatters = "মৌলিক বিষয় বাদ দিলে পুরো অধ্যায়ের ওপর আত্মবিশ্বাস কমে যায়।";
    whatNext = "বেসিক কনসেপ্ট রিভিশন দিয়ে নতুন করে অধ্যায়টি শুরু করো।";
  }

  return {
    totalQuestions: total,
    correctCount,
    wrongCount,
    skippedCount,
    netScore,
    avgTimeMs,
    tiles,
    primaryProblemArea,
    sentences: {
      whatHappened,
      whyItMatters,
      whatNext,
    },
  };
}
