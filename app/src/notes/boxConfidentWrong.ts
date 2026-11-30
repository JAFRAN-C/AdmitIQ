import { TrapItem } from "./types";
import { Question } from "@/content/types";

export function buildTrapItem(
  question: Question,
  studentChoiceIndex: number | null,
  isRepeat: boolean = false
): TrapItem {
  const chosenOpt =
    studentChoiceIndex !== null && question.options[studentChoiceIndex]
      ? question.options[studentChoiceIndex]
      : "ভুল বিকল্প";

  const studentBelief = question.trapAnalysis
    ? question.trapAnalysis
    : `তুমি '${chosenOpt}' কে সঠিক উত্তর ভেবে দ্রুত দাগিয়েছ।`;

  const memoryHook = `সতর্কতা: ${question.options[question.correctIndex]} হলো সঠিক উত্তর। প্রশ্নটি ভালোভাবে পড়ে তবেই নিশ্চিত হও।`;

  return {
    topic: question.topic,
    questionText: question.questionText,
    studentBelief,
    correctFact: question.explanation,
    negativePenaltyWarning: isRepeat
      ? "🚨 REPEAT DANGER TRAP: এই ভুলটি তুমি একাধিকবার করছ! ভর্তি পরীক্ষায় প্রতি এমন ভুলে ০.২৫ নম্বর কাটা যাবে।"
      : "⚠️ নেগেটিভ মার্কিং ফাঁদ: দ্রুত দাগানোর আগে মূল শর্তটি খেয়াল করো (-০.২৫ নম্বর কাটা থেকে বাঁচো)।",
    memoryHook,
    isRepeatTrap: isRepeat,
  };
}
