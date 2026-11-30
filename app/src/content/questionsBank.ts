import { Question } from "./types";
import { BOTANY_QUESTIONS_P1 } from "./questionsBotanyPart1";
import { BOTANY_QUESTIONS_P2 } from "./questionsBotanyPart2";
import { BOTANY_QUESTIONS_P3 } from "./questionsBotanyPart3";
import { BOTANY_QUESTIONS_EXTRA_1 } from "./questionsBotanyExtra1";
import { BOTANY_QUESTIONS_EXTRA_2 } from "./questionsBotanyExtra2";
import { BOTANY_QUESTIONS_EXTRA_3 } from "./questionsBotanyExtra3";
import { BOTANY_QUESTIONS_EXTRA_4 } from "./questionsBotanyExtra4";
import { BOTANY_QUESTIONS_EXTRA_5 } from "./questionsBotanyExtra5";
import { BOTANY_QUESTIONS_EXTRA_6 } from "./questionsBotanyExtra6";
import { ZOOLOGY_QUESTIONS_P1 } from "./questionsZoologyPart1";
import { ZOOLOGY_QUESTIONS_P2 } from "./questionsZoologyPart2";
import { ZOOLOGY_QUESTIONS_P3 } from "./questionsZoologyPart3";
import { ZOOLOGY_QUESTIONS_EXTRA_1 } from "./questionsZoologyExtra1";
import { ZOOLOGY_QUESTIONS_EXTRA_2 } from "./questionsZoologyExtra2";
import { ZOOLOGY_QUESTIONS_EXTRA_3 } from "./questionsZoologyExtra3";
import { ZOOLOGY_QUESTIONS_EXTRA_4 } from "./questionsZoologyExtra4";
import { ZOOLOGY_QUESTIONS_EXTRA_5 } from "./questionsZoologyExtra5";
import { ZOOLOGY_QUESTIONS_EXTRA_6 } from "./questionsZoologyExtra6";

export const QUESTIONS_BANK: Question[] = [
  ...BOTANY_QUESTIONS_P1,
  ...BOTANY_QUESTIONS_P2,
  ...BOTANY_QUESTIONS_P3,
  ...BOTANY_QUESTIONS_EXTRA_1,
  ...BOTANY_QUESTIONS_EXTRA_2,
  ...BOTANY_QUESTIONS_EXTRA_3,
  ...BOTANY_QUESTIONS_EXTRA_4,
  ...BOTANY_QUESTIONS_EXTRA_5,
  ...BOTANY_QUESTIONS_EXTRA_6,
  ...ZOOLOGY_QUESTIONS_P1,
  ...ZOOLOGY_QUESTIONS_P2,
  ...ZOOLOGY_QUESTIONS_P3,
  ...ZOOLOGY_QUESTIONS_EXTRA_1,
  ...ZOOLOGY_QUESTIONS_EXTRA_2,
  ...ZOOLOGY_QUESTIONS_EXTRA_3,
  ...ZOOLOGY_QUESTIONS_EXTRA_4,
  ...ZOOLOGY_QUESTIONS_EXTRA_5,
  ...ZOOLOGY_QUESTIONS_EXTRA_6,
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
