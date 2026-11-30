import { NotePatternType } from "@/engine/types";

export interface ComparisonItem {
  topic: string;
  questionText: string;
  optionA: string;
  optionB: string;
  distinctionKey: string;
  textbookFact: string;
}

export interface TrapItem {
  topic: string;
  questionText: string;
  studentBelief: string;
  correctFact: string;
  negativePenaltyWarning: string;
  memoryHook: string;
  isRepeatTrap: boolean;
}

export interface MnemonicItem {
  topic: string;
  mnemonicBn: string;
  keyRule: string;
  speedTargetSec: number;
}

export interface ConceptStepItem {
  topic: string;
  steps: [string, string, string];
  keyTakeaway: string;
}

export interface PrimerItem {
  topic: string;
  foundationalConcept: string;
  highYieldFact: string;
}

export interface StrategyItem {
  topic: string;
  skipRule: string;
  reviewTrigger: string;
}

export interface MasteredItem {
  topic: string;
  resolvedFrom?: string;
  instantRecallTimeSec: number;
}

export interface ChapterLivingNoteDocument {
  chapterId: number;
  chapterNameBn: string;
  examCount: number;
  comparisonBox: ComparisonItem[];
  trapBox: TrapItem[];
  memoryBox: MnemonicItem[];
  conceptBox: ConceptStepItem[];
  primerBox: PrimerItem[];
  strategyBox: StrategyItem[];
  masteredBox: MasteredItem[];
  updatedAt: string;
}
