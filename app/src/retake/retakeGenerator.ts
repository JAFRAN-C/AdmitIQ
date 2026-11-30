import { Question } from "@/content/types";
import { StoredExam } from "@/lib/examStore";

export interface RetakeTargetPlan {
  chapterId: number;
  questions: Question[];
  focusTopics: string[];
  totalQuestions: number;
}

const PRIORITY_SIGNALS = new Set<number>([8, 10, 4, 2, 6, 7, 3, 1, 5]);

/**
 * Selects retake questions by prioritizing topics where the student showed
 * weak or risky patterns in their previous exam for the chapter.
 */
export function generateSmartRetakeExam(
  chapterId: number,
  availablePool: Question[],
  previousExam: StoredExam | null,
  targetCount: number = 5
): RetakeTargetPlan {
  const focusTopics = new Set<string>();

  if (previousExam) {
    for (const att of previousExam.attempts) {
      if (PRIORITY_SIGNALS.has(att.signalNumber) || att.finalChoice !== att.correctIndex) {
        focusTopics.add(att.topic);
      }
    }
  }

  const prioritized: Question[] = [];
  const secondary: Question[] = [];

  for (const q of availablePool) {
    if (focusTopics.has(q.topic)) {
      prioritized.push(q);
    } else {
      secondary.push(q);
    }
  }

  const selected = [...prioritized, ...secondary].slice(0, targetCount);

  return {
    chapterId,
    questions: selected,
    focusTopics: Array.from(focusTopics),
    totalQuestions: selected.length,
  };
}
