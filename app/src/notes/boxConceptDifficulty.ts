import { ConceptStepItem } from "./types";
import { Question } from "@/content/types";

export function buildConceptDifficultyItem(question: Question): ConceptStepItem {
  const steps: [string, string, string] = [
    `১. মূল ধারণা: ${question.topic}-এর মৌলিক কাজ ও প্রক্রিয়া ভালোভাবে লক্ষ্য করো।`,
    `২. বিভ্রান্তির কারণ: ${question.trapAnalysis || "উত্তরের কাছাকাছি অপশনগুলোর কারণে প্রায়ই এই বিষয়ে ভুল হয়।"}`,
    `৩. সমাধান: ${question.explanation}`,
  ];

  return {
    topic: question.topic,
    steps,
    keyTakeaway: question.explanation,
  };
}
