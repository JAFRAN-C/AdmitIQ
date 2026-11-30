import { AiProvider } from "@/ai/types";
import { NoteDoc } from "./blocks";
import {
  NotePromptInput,
  SHARED_NOTE_SYSTEM_PROMPT,
} from "./systemPrompt";
import { PATTERN_REGISTRY, validatePatternNote } from "./patternRegistry";

export interface GeneratedNoteOutcome {
  questionId: string;
  questionNumber: number;
  signalNumber: NotePromptInput["signalNumber"];
  patternCode: NotePromptInput["patternCode"];
  status: "ready" | "failed";
  note: NoteDoc | null;
  error?: string;
}

/**
 * Generates and strictly validates one AI note for a question attempt.
 * Retries ONCE with the validation error before marking as "failed".
 * Never returns unvalidated content or fake generic fallback notes.
 */
export async function generateSinglePatternNote(
  provider: AiProvider,
  input: NotePromptInput
): Promise<GeneratedNoteOutcome> {
  const def = PATTERN_REGISTRY[input.signalNumber];
  const basePrompt = def.buildPrompt(input);

  let lastError = "অজ্ঞাত ত্রুটি";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt =
      attempt === 1
        ? basePrompt
        : `${basePrompt}\n\nআগের উত্তরটি নিচের ভ্যালিডেশন ত্রুটির কারণে বাতিল হয়েছে:\n${lastError}\n\nত্রুটি ঠিক করে আবার শুধুমাত্র বৈধ JSON দাও।`;

    try {
      const rawReply = await provider.generateStructuredJson(
        SHARED_NOTE_SYSTEM_PROMPT,
        prompt
      );
      const validation = validatePatternNote(input.signalNumber, rawReply);
      if (validation.ok) {
        return {
          questionId: input.questionId,
          questionNumber: input.questionNumber,
          signalNumber: input.signalNumber,
          patternCode: input.patternCode,
          status: "ready",
          note: validation.data,
        };
      }
      lastError = validation.error;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "এআই কল ব্যর্থ হয়েছে";
      lastError = msg;
      // Missing API key cannot succeed on retry
      if (msg.startsWith("AI_KEY_MISSING")) {
        break;
      }
    }
  }

  return {
    questionId: input.questionId,
    questionNumber: input.questionNumber,
    signalNumber: input.signalNumber,
    patternCode: input.patternCode,
    status: "failed",
    note: null,
    error: lastError,
  };
}
