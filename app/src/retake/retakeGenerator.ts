import { Question } from "@/content/types";
import { ChapterLivingNoteDocument } from "@/notes/types";

export interface RetakeTargetPlan {
  chapterId: number;
  questions: Question[];
  focusTopics: string[];
  totalQuestions: number;
}

export function generateSmartRetakeExam(
  chapterId: number,
  availablePool: Question[],
  currentNote: ChapterLivingNoteDocument | null,
  targetCount: number = 5
): RetakeTargetPlan {
  const focusTopics = new Set<string>();

  if (currentNote) {
    currentNote.trapBox.forEach((t) => focusTopics.add(t.topic));
    currentNote.comparisonBox.forEach((c) => focusTopics.add(c.topic));
    currentNote.conceptBox.forEach((c) => focusTopics.add(c.topic));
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

  // Combine prioritized problem-area questions first, then secondary
  const selected = [...prioritized, ...secondary].slice(0, targetCount);

  return {
    chapterId,
    questions: selected,
    focusTopics: Array.from(focusTopics),
    totalQuestions: selected.length,
  };
}
