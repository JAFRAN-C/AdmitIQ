import { z } from "zod";
import { AiProvider } from "@/ai/types";
import { Question } from "@/content/types";
import { validateQuestion } from "@/content/validator";
import { extractJsonFromModelText } from "@/notes/patternRegistry";
import {
  RetakeNoteTarget,
  RETAKE_SYSTEM_PROMPT,
  buildRetakePrompt,
} from "./retakePrompts";

const GeneratedMcqSchema = z.object({
  topic: z.string().trim().min(1),
  questionText: z.string().trim().min(5),
  options: z.tuple([
    z.string().trim().min(1),
    z.string().trim().min(1),
    z.string().trim().min(1),
    z.string().trim().min(1),
  ]),
  correctIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  explanation: z.string().trim().min(5),
  trapAnalysis: z.string().trim().optional(),
});

const RetakeResponseSchema = z.object({
  questions: z.array(GeneratedMcqSchema).min(1),
});

export interface GeneratedRetakeOutcome {
  status: "ready" | "failed";
  questions: Question[];
  error?: string;
}

function validateGeneratedQuestions(
  chapterId: number,
  rawText: string,
  targets: RetakeNoteTarget[]
): { ok: true; questions: Question[] } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = extractJsonFromModelText(rawText);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "JSON পার্স করা যায়নি",
    };
  }

  const schemaRes = RetakeResponseSchema.safeParse(parsed);
  if (!schemaRes.success) {
    const details = schemaRes.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    return { ok: false, error: details };
  }

  const originalStems = new Set(
    targets.map((t) => t.originalQuestionText.trim())
  );

  const validQuestions: Question[] = [];
  for (let i = 0; i < schemaRes.data.questions.length; i++) {
    const item = schemaRes.data.questions[i];
    if (originalStems.has(item.questionText.trim())) {
      return {
        ok: false,
        error: `প্রশ্ন #${i + 1} আগের প্রশ্নের হুবহু নকল; নতুন ভাষায় লিখতে হবে`,
      };
    }

    const q: Question = {
      id: `retake_ai_${Date.now()}_${i + 1}`,
      chapterId,
      topic: item.topic,
      questionText: item.questionText,
      options: item.options,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      trapAnalysis: item.trapAnalysis,
    };

    const issues = validateQuestion(q);
    if (issues.length > 0) {
      return {
        ok: false,
        error: `প্রশ্ন #${i + 1} ত্রুটি: ${issues.map((is) => is.message).join(", ")}`,
      };
    }
    validQuestions.push(q);
  }

  return { ok: true, questions: validQuestions };
}

/**
 * Uses AiProvider to generate new note-based retake MCQs with 1 validation retry.
 */
export async function generateAiRetakeQuestions(
  provider: AiProvider,
  chapterId: number,
  chapterNameBn: string,
  targets: RetakeNoteTarget[]
): Promise<GeneratedRetakeOutcome> {
  if (targets.length === 0) {
    return {
      status: "failed",
      questions: [],
      error: "রিটেক তৈরির জন্য কোনো টার্গেট নোট নেই",
    };
  }

  const basePrompt = buildRetakePrompt(chapterNameBn, targets);
  let lastError = "অজ্ঞাত ত্রুটি";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt =
      attempt === 1
        ? basePrompt
        : `${basePrompt}\n\nআগের উত্তরটি নিচের ত্রুটির কারণে বাতিল হয়েছে:\n${lastError}\n\nসংশোধন করে শুধু বৈধ JSON দাও।`;

    try {
      const raw = await provider.generateStructuredJson(
        RETAKE_SYSTEM_PROMPT,
        prompt
      );
      const checked = validateGeneratedQuestions(chapterId, raw, targets);
      if (checked.ok) {
        return { status: "ready", questions: checked.questions };
      }
      lastError = checked.error;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "এআই কল ব্যর্থ";
      lastError = msg;
      if (msg.startsWith("AI_KEY_MISSING")) break;
    }
  }

  return { status: "failed", questions: [], error: lastError };
}
