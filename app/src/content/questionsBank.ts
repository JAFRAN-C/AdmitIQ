import { Question } from "./types";
import { BOTANY_QUESTIONS_P1 } from "./questionsBotanyPart1";
import { BOTANY_QUESTIONS_P2 } from "./questionsBotanyPart2";
import { BOTANY_QUESTIONS_P3 } from "./questionsBotanyPart3";
import { ZOOLOGY_QUESTIONS_P1 } from "./questionsZoologyPart1";
import { ZOOLOGY_QUESTIONS_P2 } from "./questionsZoologyPart2";
import { ZOOLOGY_QUESTIONS_P3 } from "./questionsZoologyPart3";

export const QUESTIONS_BANK: Question[] = [
  ...BOTANY_QUESTIONS_P1,
  ...BOTANY_QUESTIONS_P2,
  ...BOTANY_QUESTIONS_P3,
  ...ZOOLOGY_QUESTIONS_P1,
  ...ZOOLOGY_QUESTIONS_P2,
  ...ZOOLOGY_QUESTIONS_P3,
];

export function getQuestionsByChapterId(chapterId: number): Question[] {
  return QUESTIONS_BANK.filter((q) => q.chapterId === chapterId);
}

export function getQuestionById(questionId: string): Question | undefined {
  return QUESTIONS_BANK.find((q) => q.id === questionId);
}

export function getTotalQuestionCount(): number {
  return QUESTIONS_BANK.length;
}
