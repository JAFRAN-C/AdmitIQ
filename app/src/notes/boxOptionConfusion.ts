import { ComparisonItem } from "./types";
import { Question } from "@/content/types";

export function buildComparisonItem(
  question: Question,
  optionPair: [number, number] | null
): ComparisonItem {
  const [idxA, idxB] = optionPair || [0, 1];
  const optionA = question.options[idxA] || question.options[0];
  const optionB = question.options[idxB] || question.options[1];

  let distinctionKey = "উভয় বিকল্পের কাজ ও গঠনে সূক্ষ্ম পার্থক্য রয়েছে।";
  if (question.trapAnalysis) {
    distinctionKey = question.trapAnalysis;
  }

  return {
    topic: question.topic,
    questionText: question.questionText,
    optionA,
    optionB,
    distinctionKey,
    textbookFact: question.explanation,
  };
}
