export type BiologyPaper = '১ম পত্র' | '২য় পত্র';

export type NotePatternId =
  | 'option_confusion'
  | 'concept_difficulty'
  | 'confident_wrong'
  | 'slow_recall'
  | 'knowledge_gap'
  | 'exam_strategy'
  | 'mastery_challenge';

export type NoteStatus = 'new' | 'reviewed' | 'needs_revision';

export interface PatternMeta {
  id: NotePatternId;
  code: string;
  banglaTitle: string;
  englishName: string;
  triggerSummary: string;
  accentTextClass: string;
  surfaceTintClass: string;
}

export interface ExamDnaSignal {
  id: string;
  paper: BiologyPaper;
  chapter: string;
  topic: string;
  totalQuestions: number;
  correctCount: number;
  avgTimeSec: number;
  firstOptionChanges: number;
  skippedCount: number;
  confidentWrongCount: number;
  repeatedMistakeCount: number;
  accuracyPct: number;
}

export interface AuthenticatedStudentUser {
  id: string;
  fullName: string;
  email: string;
  targetExam: string;
  institution: string;
}

export interface StudentExamProfile {
  id: string;
  userId: string;
  examName: string;
  examDate: string;
  overallScore: number;
  maxScore: number;
  avgTimePerQuestionSec: number;
  signals: ExamDnaSignal[];
}

export interface McqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceTag?: string;
}

export interface OptionConfusionContent {
  confusedOptions: {
    term: string;
    shortHint: string;
    studentSwitchCount: number;
  }[];
  comparisonColumns: string[];
  comparisonRows: {
    criterion: string;
    values: string[];
    highlightNote?: string;
  }[];
  keyDifferences: string[];
  recognitionTricks: string[];
  examHighYieldFacts: string[];
}

export interface ConceptDiagramPart {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
}

export interface ConceptDifficultyContent {
  simpleDefinition: string;
  coreIdea: string;
  steps: {
    stepNumber: number;
    title: string;
    description: string;
    keyTerm?: string;
  }[];
  diagramSpec: {
    type: 'bohr_effect' | 'nephron_filtration';
    title: string;
    caption: string;
    parts: ConceptDiagramPart[];
  };
  realExample: {
    title: string;
    text: string;
  };
}

export interface ConfidentWrongContent {
  wrongAssumption: string;
  correctFact: string;
  whyMistakeHappens: string;
  scientificExplanation: string[];
  criticalDistinctions: {
    aspect: string;
    misconceptionSide: string;
    actualFactSide: string;
  }[];
  shortMemoryTip: string;
}

export interface SlowRecallContent {
  conciseDefinition: string;
  keywords: {
    term: string;
    clue: string;
  }[];
  importantTraits: string[];
  memoryTechnique: string;
  mnemonic: {
    phrase: string;
    breakdown: {
      token: string;
      meaning: string;
    }[];
  };
  flashcards: {
    id: string;
    front: string;
    back: string;
    tag: string;
  }[];
}

export interface KnowledgeGapContent {
  missingFoundation: string;
  prerequisites: {
    term: string;
    meaning: string;
  }[];
  basicExplanation: string[];
  learningPathway: {
    stage: number;
    title: string;
    summary: string;
    checkpointFact: string;
  }[];
  simpleExample: {
    title: string;
    description: string;
  };
}

export interface ExamStrategyContent {
  detectedProblem: string;
  behaviorMetrics: {
    label: string;
    value: string;
  }[];
  questionReadingTechnique: string[];
  eliminationSteps: string[];
  keyClues: {
    word: string;
    meaningInMcq: string;
  }[];
  timeManagementAdvice: string[];
  commonTraps: {
    trapTitle: string;
    howStudentsFail: string;
    safeRule: string;
  }[];
  practiceScenario: {
    prompt: string;
    options: string[];
    trapOptionIndex: number;
    correctIndex: number;
    clueHighlight: string;
    walkthrough: string;
  };
}

export interface MasteryChallengeContent {
  masteredAreas: string[];
  advancedFacts: {
    title: string;
    detail: string;
  }[];
  criticalExceptions: {
    generalRule: string;
    exceptionCase: string;
    admissionRelevance: string;
  }[];
  relatedConcepts: {
    connectedChapter: string;
    linkSummary: string;
  }[];
}

export type PatternSpecificContent =
  | { patternId: 'option_confusion'; content: OptionConfusionContent }
  | { patternId: 'concept_difficulty'; content: ConceptDifficultyContent }
  | { patternId: 'confident_wrong'; content: ConfidentWrongContent }
  | { patternId: 'slow_recall'; content: SlowRecallContent }
  | { patternId: 'knowledge_gap'; content: KnowledgeGapContent }
  | { patternId: 'exam_strategy'; content: ExamStrategyContent }
  | { patternId: 'mastery_challenge'; content: MasteryChallengeContent };

export type AdaptiveNote = PatternSpecificContent & {
  id: string;
  studentId: string;
  patternLabel: string;
  title: string;
  paper: BiologyPaper;
  chapter: string;
  topic: string;
  generatedAt: string;
  status: NoteStatus;
  reasonSummary: string;
  dnaMetrics: {
    avgTimeSec: number;
    optionSwitches: number;
    accuracyPct: number;
    skippedCount: number;
    repeatedErrors: number;
  };
  practiceQuestions: McqQuestion[];
};

export interface NoteFilterState {
  paper: BiologyPaper | 'all';
  chapter: string | 'all';
  patternId: NotePatternId | 'all';
  status: NoteStatus | 'all';
  searchQuery: string;
}

export interface DashboardStats {
  total: number;
  newCount: number;
  reviewedCount: number;
  needsRevisionCount: number;
  byPattern: Record<NotePatternId, number>;
}
