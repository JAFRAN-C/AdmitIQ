import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAiProvider } from "@/ai/providerFactory";
import { generateAiRetakeQuestions } from "@/retake/generateRetakeService";
import { RetakeNoteTarget } from "@/retake/retakePrompts";

const targetSchema = z.object({
  questionId: z.string().min(1),
  topic: z.string().min(1),
  originalQuestionText: z.string().min(1),
  options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
  correctIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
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
    const provider = getAiProvider();
    const outcome = await generateAiRetakeQuestions(
      provider,
      chapterId,
      chapterNameBn,
      targets as RetakeNoteTarget[]
    );

    return NextResponse.json({
      success: outcome.status === "ready",
      status: outcome.status,
      questions: outcome.questions,
      error: outcome.error,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "অজ্ঞাত ত্রুটি";
    return NextResponse.json(
      { error: "রিটেক প্রশ্ন তৈরি করা যায়নি", message },
      { status: 500 }
    );
  }
}
