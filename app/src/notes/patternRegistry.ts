import { z } from "zod";
import { NotePatternType, SignalNumber } from "@/engine/types";
import { NoteDoc } from "./blocks";
import { NotePromptInput } from "./systemPrompt";
import { pattern01Schema, buildPattern01Prompt } from "./pattern01";
import { pattern02Schema, buildPattern02Prompt } from "./pattern02";
import { pattern03Schema, buildPattern03Prompt } from "./pattern03";
import { pattern04Schema, buildPattern04Prompt } from "./pattern04";
import { pattern05Schema, buildPattern05Prompt } from "./pattern05";
import { pattern06Schema, buildPattern06Prompt } from "./pattern06";
import { pattern07Schema, buildPattern07Prompt } from "./pattern07";
import { pattern08Schema, buildPattern08Prompt } from "./pattern08";
import { pattern09Schema, buildPattern09Prompt } from "./pattern09";
import { pattern10Schema, buildPattern10Prompt } from "./pattern10";

export interface PatternDefinition {
  signalNumber: SignalNumber;
  patternCode: NotePatternType;
  noteTypeLabelBn: string;
  schema: z.ZodTypeAny;
  buildPrompt: (input: NotePromptInput) => string;
}

export const PATTERN_REGISTRY: Record<SignalNumber, PatternDefinition> = {
  1: {
    signalNumber: 1,
    patternCode: "slow_recall",
    noteTypeLabelBn: "দ্রুত স্মরণ নোট",
    schema: pattern01Schema,
    buildPrompt: buildPattern01Prompt,
  },
  2: {
    signalNumber: 2,
    patternCode: "concept_difficulty",
    noteTypeLabelBn: "ধারণা স্পষ্টীকরণ",
    schema: pattern02Schema,
    buildPrompt: buildPattern02Prompt,
  },
  3: {
    signalNumber: 3,
    patternCode: "option_confusion",
    noteTypeLabelBn: "অপশন তুলনা ছক",
    schema: pattern03Schema,
    buildPrompt: buildPattern03Prompt,
  },
  4: {
    signalNumber: 4,
    patternCode: "concept_difficulty",
    noteTypeLabelBn: "ভুল ধারণা বিশ্লেষণ",
    schema: pattern04Schema,
    buildPrompt: buildPattern04Prompt,
  },
  5: {
    signalNumber: 5,
    patternCode: "exam_strategy",
    noteTypeLabelBn: "মনে রাখার ছন্দ",
    schema: pattern05Schema,
    buildPrompt: buildPattern05Prompt,
  },
  6: {
    signalNumber: 6,
    patternCode: "knowledge_gap",
    noteTypeLabelBn: "ধারাবাহিক প্রক্রিয়া",
    schema: pattern06Schema,
    buildPrompt: buildPattern06Prompt,
  },
  7: {
    signalNumber: 7,
    patternCode: "knowledge_gap",
    noteTypeLabelBn: "মৌলিক ৩ তথ্য",
    schema: pattern07Schema,
    buildPrompt: buildPattern07Prompt,
  },
  8: {
    signalNumber: 8,
    patternCode: "confident_wrong",
    noteTypeLabelBn: "ভুল বিশ্বাস সংশোধন",
    schema: pattern08Schema,
    buildPrompt: buildPattern08Prompt,
  },
  9: {
    signalNumber: 9,
    patternCode: "mastery_challenge",
    noteTypeLabelBn: "উচ্চতর চ্যালেঞ্জ",
    schema: pattern09Schema,
    buildPrompt: buildPattern09Prompt,
  },
  10: {
    signalNumber: 10,
    patternCode: "concept_difficulty",
    noteTypeLabelBn: "মূল ধারণা বিশ্লেষণ",
    schema: pattern10Schema,
    buildPrompt: buildPattern10Prompt,
  },
};

export function extractJsonFromModelText(raw: string): unknown {
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```(?:json)?/gi, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("বৈধ JSON অবজেক্ট পাওয়া যায়নি");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

export type ValidationResult =
  | { ok: true; data: NoteDoc }
  | { ok: false; error: string };

export function validatePatternNote(
  signalNumber: SignalNumber,
  rawOrObj: string | unknown
): ValidationResult {
  const def = PATTERN_REGISTRY[signalNumber];
  let parsedObj: unknown;
  try {
    parsedObj = typeof rawOrObj === "string" ? extractJsonFromModelText(rawOrObj) : rawOrObj;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "JSON পার্স করা যায়নি",
    };
  }

  const res = def.schema.safeParse(parsedObj);
  if (!res.success) {
    const details = res.error.issues
      .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
      .join("; ");
    return { ok: false, error: details };
  }

  return { ok: true, data: res.data as NoteDoc };
}
