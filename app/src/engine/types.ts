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
  returnedAfterSkip: boolean;
  answeredAtEnd: boolean;
  unanswered: boolean;
  isCorrect: boolean;
  previousExamCorrect?: boolean; // Signal 10: Retake check
}

export interface ClassifierConfig {
  slowThresholdMs: number; // default: 6000ms
}

export interface ClassifiedSignal {
  signalNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  noteType: NotePatternType;
  meaning: string;
  isHighRisk: boolean;
  confusedOptionPair: [number, number] | null; // [from, to]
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
