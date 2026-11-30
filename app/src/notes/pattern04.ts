import { z } from "zod";
import {
  ColsItemSchema,
  RuleBlockSchema,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P04ColsSchema = z
  .object({
    type: z.literal("cols"),
    items: z.tuple([
      ColsItemSchema.extend({ tone: z.literal("grey") }),
      ColsItemSchema.extend({ tone: z.literal("red") }),
      ColsItemSchema.extend({ tone: z.literal("green") }),
    ]),
  })
  .superRefine((val, ctx) => {
    if (!val.items.some((i) => i.tone === "green")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "সঠিক উত্তরের সবুজ কলাম থাকতে হবে",
      });
    }
  });

export const pattern04Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(4),
    patternCode: z.literal("concept_difficulty"),
    blocks: z.tuple([P04ColsSchema, RuleBlockSchema]),
  })
);

export function buildPattern04Prompt(input: NotePromptInput): string {
  const firstOpt =
    input.firstChoice !== null ? input.options[input.firstChoice] : input.options[0];
  const finalOpt =
    input.finalChoice !== null ? input.options[input.finalChoice] : input.options[1];
  const correctOpt = input.options[input.correctIndex];

  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: concept_difficulty (সিগন্যাল ৪ — অপশন বদলানোর পরও ভুল হয়েছে, ভুল ধারণা শিখে রাখা আছে)।
অবশ্যই নিচের ঠিক ২টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="cols" (ঠিক ৩টি কলাম):
   - কলাম ০: title="বাদ দেওয়া পছন্দ (${firstOpt})", tone="grey", text=এটি কেন এই প্রশ্নে খাটে বা খাটে না (১ লাইনে)।
   - কলাম ১: title="চূড়ান্ত ভুল (${finalOpt})", tone="red", text=এটি কেন ভুল (১ লাইনে)।
   - কলাম ২: title="সঠিক (${correctOpt})", tone="green", text=এটি কেন সঠিক (১ লাইনে)।
2. blocks[1]: type="rule", label="মূল তথ্য", text=যে একটি সিদ্ধান্তমূলক বাক্যে সঠিক উত্তরটি নির্ধারিত হয়।

JSON ফরম্যাট:
{
  "signalNumber": 4,
  "patternCode": "concept_difficulty",
  "blocks": [
    {
      "type": "cols",
      "items": [
        { "title": "বাদ দেওয়া পছন্দ", "tone": "grey", "text": "..." },
        { "title": "চূড়ান্ত ভুল", "tone": "red", "text": "..." },
        { "title": "সঠিক", "tone": "green", "text": "..." }
      ]
    },
    { "type": "rule", "label": "মূল তথ্য", "text": "..." }
  ]
}`;
}
