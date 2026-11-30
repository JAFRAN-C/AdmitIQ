import { MnemonicItem } from "./types";
import { Question } from "@/content/types";

export function buildSlowRecallItem(question: Question): MnemonicItem {
  const mnemonicBn = `স্মৃতি ছন্দ: "${question.topic}" মনে রাখার চাবিকাঠি হলো এর প্রধান বৈশিষ্ট্য (${question.options[question.correctIndex]}) সরাসরি মাথায় রাখা।`;

  return {
    topic: question.topic,
    mnemonicBn,
    keyRule: question.explanation,
    speedTargetSec: 10,
  };
}
