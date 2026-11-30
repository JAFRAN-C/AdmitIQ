import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAiProvider } from "@/ai/providerFactory";
import {
  enqueueNoteJob,
  updateNoteJobStatus,
  runWithConcurrency,
} from "@/lib/queue/noteJobQueue";
import { generateSinglePatternNote } from "@/notes/generateNoteService";
import { NotePromptInput } from "@/notes/systemPrompt";

const switchSchema = z.object({
  from: z.number().int(),
  to: z.number().int(),
  atMs: z.number().min(0),
});

const noteItemSchema = z.object({
  questionId: z.string().min(1),
  questionNumber: z.number().int().min(1),
  chapterId: z.number().int().min(1),
  topic: z.string().min(1),
  questionText: z.string().min(1),
  options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
  correctIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  explanation: z.string(),
  trapAnalysis: z.string().optional(),
  firstChoice: z.number().int().nullable(),
  finalChoice: z.number().int().nullable(),
  switches: z.array(switchSchema),
  skipped: z.boolean(),
  returnedAfterSkip: z.boolean(),
  timeMs: z.number().min(0),
  examAvgTimeMs: z.number().min(0),
  previousExamCorrect: z.boolean().nullable(),
  previousQuestionText: z.string().nullable().optional(),
  previousStudentAnswer: z.string().nullable().optional(),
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
});

const requestSchema = z.object({
  examId: z.string().min(1),
  items: z.array(noteItemSchema).min(1).max(30),
});

const requestCounts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = requestCounts.get(ip);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (entry.count >= 25) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local_student";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "খুব বেশি অনুরোধ পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করো।" },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "অবৈধ অনুরোধের তথ্য", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { examId, items } = parsed.data;
    const provider = getAiProvider();
    const CONCURRENCY_LIMIT = 3;

    const results = await runWithConcurrency(
      items,
      CONCURRENCY_LIMIT,
      async (item) => {
        const job = enqueueNoteJob({
          examId,
          questionId: item.questionId,
          signalNumber: item.signalNumber,
        });
        updateNoteJobStatus(job.id, "processing");

        const outcome = await generateSinglePatternNote(
          provider,
          item as NotePromptInput
        );

        updateNoteJobStatus(
          job.id,
          outcome.status === "ready" ? "completed" : "failed",
          outcome.error
        );

        return outcome;
      }
    );

    return NextResponse.json({ success: true, results });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "অজ্ঞাত সমস্যা";
    return NextResponse.json(
      { error: "নোট তৈরি করা যায়নি", message },
      { status: 500 }
    );
  }
}
