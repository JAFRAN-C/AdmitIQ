import { Question } from "@/content/types";
import { StoredExam, StoredExamNoteEntry } from "./examStore";
import { selectRetakeNoteTargets } from "@/retake/retakePrompts";

export interface AiRetakeClientResult {
  status: "ready" | "failed";
  questions: Question[];
  focusTopics: string[];
  error?: string;
}

export async function generateRetakeFromNotes(
  exam: StoredExam,
  notes: StoredExamNoteEntry[],
  targetCount: number = 5
): Promise<AiRetakeClientResult> {
  const targets = selectRetakeNoteTargets(exam.attempts, notes, targetCount);
  const focusTopics = Array.from(new Set(targets.map((t) => t.topic)));

  try {
    const res = await fetch("/api/retake/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chapterId: exam.chapterId,
        chapterNameBn: exam.chapterNameBn,
        targets,
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success || !Array.isArray(json.questions)) {
      return {
        status: "failed",
        questions: [],
        focusTopics,
        error: json.error || "নোট থেকে রিটেক প্রশ্ন তৈরি হয়নি",
      };
    }

    return {
      status: "ready",
      questions: json.questions as Question[],
      focusTopics,
    };
  } catch (err) {
    return {
      status: "failed",
      questions: [],
      focusTopics,
      error: err instanceof Error ? err.message : "নেটওয়ার্ক সমস্যা",
    };
  }
}
