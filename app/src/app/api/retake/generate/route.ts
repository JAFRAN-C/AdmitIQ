import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAiProvider } from "@/ai/providerFactory";
import { generateAiRetakeQuestions } from "@/retake/generateRetakeService";
import {
  generateRetakeWithCustomModel,
  isCustomModelConfigured,
} from "@/ai/customModelClient";
import { RetakeNoteTarget } from "@/retake/retakePrompts";
import { Question } from "@/content/types";

const targetSchema = z.object({
  questionId: z.string().min(1),
  topic: z.string().min(1),
  originalQuestionText: z.string().min(1),
  options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
  correctIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  studentChoiceIndex: z.number().int().min(0).max(3).nullable().optional(),
  explanation: z.string(),
  signalNumber: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
    z.literal(9),
    z.literal(10),
  ]),
  patternCode: z.enum([
    "option_confusion",
    "concept_difficulty",
    "confident_wrong",
    "slow_recall",
    "knowledge_gap",
    "exam_strategy",
    "mastery_challenge",
  ]),
  confusedOptionPair: z.tuple([z.number().int(), z.number().int()]).nullable(),
  noteSummary: z.string(),
});

const requestSchema = z.object({
  chapterId: z.number().int().min(1),
  chapterNameBn: z.string().min(1),
  targets: z.array(targetSchema).min(1).max(10),
});

export const maxDuration = 300; // custom model generates one question at a time

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "অবৈধ রিটেক অনুরোধ", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { chapterId, chapterNameBn, targets } = parsed.data;

    const allTargets = targets as RetakeNoteTarget[];
    let questions: Question[] = [];
    let remaining = allTargets;
    let source = "ai_provider";
    let lastError: string | undefined;

    // 1) Fine-tuned Colab model (only if MODEL_SERVER_URL is set)
    if (isCustomModelConfigured()) {
      const custom = await generateRetakeWithCustomModel(chapterId, allTargets);
      questions = custom.questions;
      remaining = custom.missing;
      lastError = custom.error;
      if (questions.length > 0) source = "custom_model";
    }

    // 2) Anything the model missed -> hosted Groq model (or the offline fallback)
    if (remaining.length > 0) {
      const provider = getAiProvider();
      const outcome = await generateAiRetakeQuestions(
        provider,
        chapterId,
        chapterNameBn,
        remaining
      );
      if (outcome.status === "ready") {
        questions = [...questions, ...outcome.questions];
        source = source === "custom_model" ? "custom_model+ai_provider" : "ai_provider";
      } else {
        lastError = outcome.error ?? lastError;
      }
    }

    const ready = questions.length > 0;
    return NextResponse.json({
      success: ready,
      status: ready ? "ready" : "failed",
      questions,
      source,
      error: ready ? undefined : lastError,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "অজ্ঞাত ত্রুটি";
    return NextResponse.json(
      { error: "রিটেক প্রশ্ন তৈরি করা যায়নি", message },
      { status: 500 }
    );
  }
}
