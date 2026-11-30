import { z } from "zod";
import { NotePatternType, SignalNumber } from "@/engine/types";

export const nonEmptyText = z.string().trim().min(1, "ফাঁকা রাখা যাবে না");

export const ColToneSchema = z.enum(["red", "green", "grey", "blue"]);
export type ColTone = z.infer<typeof ColToneSchema>;

export const ColsItemSchema = z.object({
  title: nonEmptyText,
  tone: ColToneSchema,
  text: nonEmptyText,
});

export const ColsBlockSchema = z.object({
  type: z.literal("cols"),
  items: z.array(ColsItemSchema).min(2).max(3),
});

export const TableBlockSchema = z
  .object({
    type: z.literal("table"),
    head: z.array(nonEmptyText).min(2).max(4),
    rows: z.array(z.array(nonEmptyText).min(2).max(4)).min(1),
  })
  .superRefine((val, ctx) => {
    for (let i = 0; i < val.rows.length; i++) {
      if (val.rows[i].length !== val.head.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `সারি ${i + 1}-এ কলাম সংখ্যা (${val.rows[i].length}) হেডারের (${val.head.length}) সাথে মেলেনি`,
          path: ["rows", i],
        });
      }
    }
  });

export const ChainBlockSchema = z
  .object({
    type: z.literal("chain"),
    steps: z.array(nonEmptyText).min(2),
    keyIndex: z.number().int().min(0),
  })
  .superRefine((val, ctx) => {
    if (val.keyIndex >= val.steps.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "keyIndex ধাপের সীমার বাইরে",
        path: ["keyIndex"],
      });
    }
  });

export const RuleBlockSchema = z.object({
  type: z.literal("rule"),
  label: nonEmptyText,
  text: nonEmptyText,
});

export const ListBlockSchema = z.object({
  type: z.literal("list"),
  label: nonEmptyText,
  items: z.array(nonEmptyText).min(1),
});

export const QaBlockSchema = z.object({
  type: z.literal("qa"),
  q: nonEmptyText,
  a: nonEmptyText,
});

export type ColsBlock = z.infer<typeof ColsBlockSchema>;
export type TableBlock = z.infer<typeof TableBlockSchema>;
export type ChainBlock = z.infer<typeof ChainBlockSchema>;
export type RuleBlock = z.infer<typeof RuleBlockSchema>;
export type ListBlock = z.infer<typeof ListBlockSchema>;
export type QaBlock = z.infer<typeof QaBlockSchema>;

export type NoteBlock =
  | ColsBlock
  | TableBlock
  | ChainBlock
  | RuleBlock
  | ListBlock
  | QaBlock;

export interface NoteDoc {
  signalNumber: SignalNumber;
  patternCode: NotePatternType;
  blocks: NoteBlock[];
}

const FORBIDDEN_EN_REGEX = /\b(time|times|minute|minutes|second|seconds|schedule|scheduled|drill|drills|routine|average|habit)\b/i;
const FORBIDDEN_BN_TERMS = ["মিনিট", "সেকেন্ড", "সময়সূচি", "সময়সূচি", "ড্রিল", "রুটিন", "অভ্যাস"];
const FORBIDDEN_BN_REGEX = /(?<![\u0980-\u09FF])(সময়|সময়)(?![\u0980-\u09FF])/;

export function findForbiddenWord(value: unknown): string | null {
  if (typeof value === "string") {
    const enMatch = value.match(FORBIDDEN_EN_REGEX);
    if (enMatch) return enMatch[1];
    for (const term of FORBIDDEN_BN_TERMS) {
      if (value.includes(term)) return term;
    }
    const bnMatch = value.match(FORBIDDEN_BN_REGEX);
    if (bnMatch) return bnMatch[1];
    return null;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findForbiddenWord(item);
      if (found) return found;
    }
    return null;
  }
  if (value && typeof value === "object") {
    for (const val of Object.values(value as Record<string, unknown>)) {
      const found = findForbiddenWord(val);
      if (found) return found;
    }
  }
  return null;
}

export function attachForbiddenWordCheck<T extends z.ZodTypeAny>(schema: T) {
  return schema.superRefine((val, ctx) => {
    const forbidden = findForbiddenWord(val);
    if (forbidden) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `নিষিদ্ধ শব্দ পাওয়া গেছে (${forbidden}): নোটে সময়, রুটিন বা ড্রিলের পরামর্শ থাকবে না`,
      });
    }
  });
}
