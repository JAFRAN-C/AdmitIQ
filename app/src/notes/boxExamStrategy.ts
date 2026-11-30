import { StrategyItem } from "./types";
import { Question } from "@/content/types";

export function buildExamStrategyItem(question: Question): StrategyItem {
  return {
    topic: question.topic,
    skipRule: "প্রথমবারে দ্বিধা হলে স্কিপ করে পরবর্তী প্রশ্নে চলে যাও। সময় নষ্ট করা যাবে না।",
    reviewTrigger: "পরীক্ষার শেষ ৫ মিনিটে ফিরে এসে শান্ত মনে অপশনগুলো তুলনা করো।",
  };
}
