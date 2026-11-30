export type BiologyPaper = "1st_paper" | "2nd_paper";
export type BiologySubject = "botany" | "zoology";

export interface Chapter {
  id: number;
  paper: BiologyPaper;
  chapterNo: number;
  nameBn: string;
  nameEn: string;
  subject: BiologySubject;
  highYieldWeight: number;
}

export interface Question {
  id: string;
  chapterId: number;
  topic: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  trapAnalysis?: string;
}

export interface ContentIssue {
  questionId: string;
  chapterId: number;
  issueType: "missing_options" | "duplicate_options" | "invalid_correct_index" | "empty_field";
  message: string;
}

export interface ValidationSummary {
  totalQuestions: number;
  validQuestions: number;
  hasErrors: boolean;
  issues: ContentIssue[];
}
