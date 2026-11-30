import { z } from "zod";
import {
  TableBlockSchema,
  RuleBlockSchema,
  nonEmptyText,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P03TableSchema = TableBlockSchema.superRefine((val, ctx) => {
  if (val.head.length !== 3) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "তুলনামূলক টেবিলে ঠিক ৩টি কলাম (বৈশিষ্ট্য ও ২টি বিকল্প) থাকতে হবে",
      path: ["head"],
    });
  }
  if (val.rows.length !== 4) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "টেবিলে ঠিক ৪টি সারি (মূল কাজ, গঠন, প্রধান বৈশিষ্ট্য, মনে রাখার সংকেত) থাকতে হবে",
      path: ["rows"],
    });
  }
  if (val.head.some((h) => !nonEmptyText.safeParse(h).success)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "হেডার ফাঁকা হতে পারবে না" });
  }
});

export const pattern03Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(3),
    patternCode: z.literal("option_confusion"),
    blocks: z.tuple([P03TableSchema, RuleBlockSchema]),
  })
);

export function buildPattern03Prompt(input: NotePromptInput): string {
  const pair = input.confusedOptionPair || [0, input.correctIndex === 0 ? 1 : input.correctIndex];
  const optA = input.options[pair[0]] || input.options[0];
  const optB = input.options[pair[1]] || input.options[1];

  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: option_confusion (সিগন্যাল ৩ — শিক্ষার্থী "${optA}" এবং "${optB}" বিকল্প দুটির মধ্যে গুলিয়ে ফেলেছে)।
অবশ্যই নিচের ঠিক ২টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="table", head=["বৈশিষ্ট্য", "${optA}", "${optB}"], rows ঠিক ৪টি সারি:
   - ["মূল কাজ", "...", "..."]
   - ["গঠন", "...", "..."]
   - ["প্রধান বৈশিষ্ট্য", "...", "..."]
   - ["মনে রাখার সংকেত", "...", "..."]
2. blocks[1]: type="rule", label="আলাদা করার উপায়", text=প্রশ্নের কোন কোন শব্দ দেখলে কোন অপশনটি বেছে নেবে তার স্পষ্ট নিয়ম।

JSON ফরম্যাট:
{
  "signalNumber": 3,
  "patternCode": "option_confusion",
  "blocks": [
    {
      "type": "table",
      "head": ["বৈশিষ্ট্য", "${optA}", "${optB}"],
      "rows": [
        ["মূল কাজ", "...", "..."],
        ["গঠন", "...", "..."],
        ["প্রধান বৈশিষ্ট্য", "...", "..."],
        ["মনে রাখার সংকেত", "...", "..."]
      ]
    },
    { "type": "rule", "label": "আলাদা করার উপায়", "text": "..." }
  ]
}`;
}
