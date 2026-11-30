import { MasteredItem } from "./types";
import { Question } from "@/content/types";

export function buildMasteryChallengeItem(
  question: Question,
  timeMs: number,
  resolvedFrom?: string
): MasteredItem {
  return {
    topic: question.topic,
    resolvedFrom,
    instantRecallTimeSec: Math.round(timeMs / 1000),
  };
}
