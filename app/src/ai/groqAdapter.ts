import { AiProvider, AiTutorRequest, AiTutorResponse } from "./types";
import { FallbackAdapter } from "./fallbackAdapter";

async function callGroqChat(
  apiKey: string,
  model: string,
  messages: Array<{ role: "system" | "user"; content: string }>,
  maxTokens: number,
  timeoutMs: number
): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.25,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`GROQ_HTTP_${response.status}: ${body.slice(0, 120)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content || typeof content !== "string") {
      throw new Error("GROQ_EMPTY_RESPONSE");
    }

    return content;
  } finally {
    clearTimeout(timeoutId);
  }
}

export class GroqAdapter implements AiProvider {
  name = "groq";
  private fallback = new FallbackAdapter();

  async generateStructuredJson(
    systemPrompt: string,
    userPrompt: string
  ): Promise<string> {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("AI_KEY_MISSING: GROQ_API_KEY কনফিগার করা নেই");
    }

    const primaryModel = process.env.QWEN_MODEL || "qwen/qwen3.8-27b";
    const messages: Array<{ role: "system" | "user"; content: string }> = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    try {
      return await callGroqChat(apiKey, primaryModel, messages, 1400, 20000);
    } catch (primaryErr) {
      if (primaryModel !== "openai/gpt-oss-20b") {
        try {
          return await callGroqChat(apiKey, "openai/gpt-oss-20b", messages, 1400, 20000);
        } catch {
          throw primaryErr;
        }
      }
      throw primaryErr;
    }
  }

  async generateTutorExplanation(req: AiTutorRequest): Promise<AiTutorResponse> {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return this.fallback.generateTutorExplanation(req);
    }

    const model = process.env.QWEN_MODEL || "qwen/qwen3.8-27b";
    const studentOption = req.options[req.studentChoiceIndex] || "নির্বাচিত বিকল্প";
    const correctOption = req.options[req.correctChoiceIndex] || "সঠিক বিকল্প";

    const prompt = `তুমি একজন অভিজ্ঞ মেডিকেল ভর্তি কোচিংয়ের জীববিজ্ঞান শিক্ষক।
একজন এইচএসসি শিক্ষার্থী নিচের মেডিকেল ভর্তি পরীক্ষার প্রশ্নে ভুল উত্তর দিয়েছে:

প্রশ্ন: ${req.questionText}
টপিক: ${req.topic}
বিকল্পসমূহ: ${req.options.map((opt, i) => `${i + 1}. ${opt}`).join(", ")}
শিক্ষার্থীর নির্বাচিত ভুল উত্তর: ${studentOption}
সঠিক উত্তর: ${correctOption}
পাঠ্যবইয়ের ব্যাখ্যা: ${req.explanation}

শিক্ষার্থীকে সহজ, প্রাঞ্জল বাংলায় (কোনো জটিল টার্ম ছাড়া) বুঝিয়ে বলো:
১. কেন তার নির্বাচিত অপশনটি ভুল হলো (কী বিভ্রান্তি তৈরি হয়েছিল)।
২. সঠিক উত্তরের সাথে মূল পার্থক্য কী।
৩. ভর্তি পরীক্ষার হলে মনে রাখার একটি সহজ টিপ।

শুধুমাত্র বৈধ JSON আকারে উত্তর দাও, অন্য কোনো লেখা ছাড়া:
{
  "whyStudentChoiceWrong": "সংক্ষিপ্ত ও স্পষ্ট ১-২ বাক্য",
  "keyDistinction": "সংক্ষিপ্ত ও স্পষ্ট ১-২ বাক্য",
  "examTip": "সংক্ষিপ্ত ১ বাক্য"
}`;

    try {
      const content = await callGroqChat(
        apiKey,
        model,
        [{ role: "user", content: prompt }],
        500,
        8000
      );
      const parsed = JSON.parse(content);
      return {
        whyStudentChoiceWrong: parsed.whyStudentChoiceWrong || "",
        keyDistinction: parsed.keyDistinction || "",
        examTip: parsed.examTip || "",
        provider: "groq",
      };
    } catch {
      return this.fallback.generateTutorExplanation(req);
    }
  }
}
