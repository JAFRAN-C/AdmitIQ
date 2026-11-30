export type SignalNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type NotePatternType =
  | "option_confusion"
  | "concept_difficulty"
  | "confident_wrong"
  | "slow_recall"
  | "knowledge_gap"
  | "exam_strategy"
  | "mastery_challenge";

export interface OptionSwitch {
  from: number;
  to: number;
  atMs: number;
}

export interface RawAttemptTelemetry {
  questionId: string;
  timeMs: number;
  firstChoice: number | null;
  finalChoice: number | null;
  switches: OptionSwitch[];
  skipped: boolean;
  skippedAtSec: number | null;
  returnedAfterSkip: boolean;
  questionsBeforeReturn: number;
  answeredAtEnd: boolean;
  unanswered: boolean;
  isCorrect: boolean;
  previousExamCorrect?: boolean | null;
}

export interface ClassifierConfig {
  /** Student's own average time per question in the same exam (ms). */
  examAvgTimeMs: number;
  /** Question is slow when timeMs > examAvgTimeMs * slowMultiplier (default: 1.5). */
  slowMultiplier?: number;
}

export interface ClassifiedSignal {
  signalNumber: SignalNumber;
  noteType: NotePatternType;
  meaning: string;
  isHighRisk: boolean;
  confusedOptionPair: [number, number] | null;
}

export interface PatternCatalogItem {
  id: NotePatternType;
  code: string;
  banglaTitle: string;
  englishName: string;
  triggerSummary: string;
  accentTextClass: string;
  surfaceTintClass: string;
  colorHex: string;
}
