import { z } from "zod";
import {
  ListBlockSchema,
  nonEmptyText,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P07ListSchema = ListBlockSchema.extend({
  items: z.array(nonEmptyText).length(3, "অবশ্যই ঠিক ৩টি মূল তথ্য থাকতে হবে"),
});

export const pattern07Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(7),
    patternCode: z.literal("knowledge_gap"),
    blocks: z.tuple([P07ListSchema]),
  })
);

export function buildPattern07Prompt(input: NotePromptInput): string {
  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: knowledge_gap (সিগন্যাল ৭ — প্রশ্নটি বাদ দেওয়া হয়েছে বা উত্তর দেওয়া হয়নি; সম্ভবত টপিকটি পড়া হয়নি)।
অবশ্যই নিচের ঠিক ১টি ব্লক JSON আকারে দাও:
1. blocks[0]: type="list", label="অবশ্যই জানো", items=ঠিক ৩টি মূল তথ্য (কোনো সময়সূচি বা ধাপ নয়; এর মধ্যে যে নিকটবর্তী তথ্যের সাথে প্রায়ই গুলিয়ে যায় সেটিও ১টি আইটেম হিসেবে রাখো)।

JSON ফরম্যাট:
{
  "signalNumber": 7,
  "patternCode": "knowledge_gap",
  "blocks": [
    {
      "type": "list",
      "label": "অবশ্যই জানো",
      "items": ["মূল তথ্য ১", "মূল তথ্য ২", "প্রায়ই যে তথ্যের সাথে গুলিয়ে যায়"]
    }
  ]
}`;
}
