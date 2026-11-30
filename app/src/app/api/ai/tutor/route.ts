import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAiProvider } from "@/ai/providerFactory";

// Strict input validation
const tutorRequestSchema = z.object({
  questionText: z.string().min(3),
  options: z.array(z.string()).min(2).max(6),
  studentChoiceIndex: z.number().int().min(0),
  correctChoiceIndex: z.number().int().min(0),
  topic: z.string().default("সাধারণ জীববিজ্ঞান"),
  explanation: z.string().default(""),
});

// Simple sliding window rate limit: max 20 calls per minute per IP
const requestCounts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = requestCounts.get(ip);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (entry.count >= 20) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local_student";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "খুব বেশি অনুরোধ পাঠানো হয়েছে। এক মিনিট পর আবার চেষ্টা করো।" },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = tutorRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "অবৈধ তথ্য পাঠানো হয়েছে", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const provider = getAiProvider();
    const explanation = await provider.generateTutorExplanation(parsed.data);

    return NextResponse.json({
      success: true,
      data: explanation,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "অজ্ঞাত সমস্যা";
    return NextResponse.json(
      { error: "ব্যাখ্যা লোড করা যায়নি", message },
      { status: 500 }
    );
  }
}
