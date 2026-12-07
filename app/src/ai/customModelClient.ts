import { Question } from "@/content/types";
import { validateQuestion } from "@/content/validator";
import { RetakeNoteTarget } from "@/retake/retakePrompts";
import type { GeneratedRetakeOutcome } from "@/retake/generateRetakeService";

export interface CustomRetakeOutcome extends GeneratedRetakeOutcome {
  /** Targets the model could not produce a valid, new question for. */
  missing: RetakeNoteTarget[];
}

/**
 * Client for the fine-tuned Qwen3 model served from the Colab notebook
 * (POST {MODEL_SERVER_URL}/retest). Used only for retake questions.
 */

interface RetestNewQuestion {
  text: string;
  options: string[];
  correct: number;
  explanation?: string;
}

interface RetestResponse {
  ok: boolean;
  results: { source_question: string; new_questions: RetestNewQuestion[] }[];
}

type FetchLike = typeof fetch;

function normalizeText(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
}

/** Character-bigram Dice similarity, 0..1 (1 = identical). */
export function textSimilarity(a: string, b: string): number {
  const x = Array.from(normalizeText(a));
  const y = Array.from(normalizeText(b));
  if (x.length < 2 || y.length < 2) return x.join("") === y.join("") ? 1 : 0;
  const grams = (c: string[]) => {
    const m = new Map<string, number>();
    for (let i = 0; i < c.length - 1; i++) {
      const g = c[i] + c[i + 1];
      m.set(g, (m.get(g) ?? 0) + 1);
    }
    return m;
  };
  const gx = grams(x);
  const gy = grams(y);
  let overlap = 0;
  for (const [g, n] of gx) overlap += Math.min(n, gy.get(g) ?? 0);
  return (2 * overlap) / (x.length - 1 + (y.length - 1));
}

const MAX_SIMILARITY = 0.7;

export function isCustomModelConfigured(): boolean {
  return Boolean(process.env.MODEL_SERVER_URL?.trim());
}

function baseUrl(): string {
  return (process.env.MODEL_SERVER_URL || "").trim().replace(/\/+$/, "");
}

/** What the model needs to write a trap question: the question, the note, what the student picked and what they confused. */
export function buildWrongQuestion(target: RetakeNoteTarget) {
  const wrongPick =
    target.studentChoiceIndex !== null && target.studentChoiceIndex !== undefined
      ? target.options[target.studentChoiceIndex] ?? ""
      : "";
  return {
    question: target.originalQuestionText,
    options: target.options,
    correct: target.correctIndex,
    student_choice: wrongPick === target.options[target.correctIndex] ? "" : wrongPick,
    confused: target.confusedOptionPair
      ? target.confusedOptionPair.map((i) => target.options[i] ?? "").filter(Boolean)
      : [],
    note: target.noteSummary,
  };
}

async function requestRetest(
  target: RetakeNoteTarget,
  fetchImpl: FetchLike,
  timeoutMs: number
): Promise<RetestNewQuestion | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(`${baseUrl()}/retest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        per_question: 1,
        attempts: 3,
        wrong_questions: [buildWrongQuestion(target)],
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as RetestResponse;
    return data.results?.[0]?.new_questions?.[0] ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * One request per target (keeps each call well under the tunnel's ~100s limit).
 * Targets that fail are skipped; the outcome is "ready" if at least one succeeds.
 */
export async function generateRetakeWithCustomModel(
  chapterId: number,
  targets: RetakeNoteTarget[],
  fetchImpl: FetchLike = fetch,
  timeoutMs = 90000
): Promise<CustomRetakeOutcome> {
  const questions: Question[] = [];
  const missing: RetakeNoteTarget[] = [];

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    const item = await requestRetest(target, fetchImpl, timeoutMs);
    const tooSimilar =
      !item ||
      textSimilarity(item.text, target.originalQuestionText) >= MAX_SIMILARITY ||
      questions.some((q) => textSimilarity(item.text, q.questionText) >= MAX_SIMILARITY);
    if (!item || item.options?.length !== 4 || tooSimilar) {
      missing.push(target);
      continue;
    }

    const q: Question = {
      id: `retake_model_${Date.now()}_${i + 1}`,
      chapterId,
      topic: target.topic,
      questionText: item.text.trim(),
      options: item.options as [string, string, string, string],
      correctIndex: item.correct as 0 | 1 | 2 | 3,
      // The model is not trained to write explanations, so reuse the textbook fact of the original question.
      explanation:
        item.explanation?.trim() || `পাঠ্যবইয়ের তথ্য: ${target.explanation}`,
    };
    if (validateQuestion(q).length === 0) questions.push(q);
    else missing.push(target);
  }

  if (questions.length === 0) {
    return {
      status: "failed",
      questions: [],
      missing,
      error: "কাস্টম মডেল থেকে কোনো বৈধ প্রশ্ন পাওয়া যায়নি",
    };
  }
  return { status: "ready", questions, missing };
}
