import { PrimerItem } from "./types";
import { Question } from "@/content/types";

export function buildKnowledgeGapItem(question: Question): PrimerItem {
  return {
    topic: question.topic,
    foundationalConcept: `এই প্রশ্নটি বাদ দেওয়া হয়েছে। NCTB জীববিজ্ঞান বই থেকে '${question.topic}' বিষয়ের প্রারম্ভিক সংজ্ঞাটি দেখে নাও।`,
    highYieldFact: question.explanation,
  };
}
