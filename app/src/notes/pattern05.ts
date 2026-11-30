import { z } from "zod";
import {
  RuleBlockSchema,
  ListBlockSchema,
  nonEmptyText,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P05ListSchema = ListBlockSchema.extend({
  items: z.array(nonEmptyText).min(2),
});

export const pattern05Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(5),
    patternCode: z.literal("exam_strategy"),
    blocks: z.tuple([RuleBlockSchema, P05ListSchema]),
  })
);

export function buildPattern05Prompt(input: NotePromptInput): string {
  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: exam_strategy (সিগন্যাল ৫ — শিক্ষার্থী প্রশ্নটি প্রথমে স্কিপ করে পরে সঠিক করেছে; পরীক্ষার হলে যেন ভুলে না যায় তাই সবচেয়ে সংক্ষিপ্ত ছন্দ দাও)।
অবশ্যই নিচের ঠিক ২টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="rule", label="মনে রাখার ছন্দ", text=যতটা সম্ভব ছোট ছন্দ বা সংকেত।
2. blocks[1]: type="list", label="ছন্দটি যে তথ্য বোঝায়", items=ছন্দের প্রতিটি অংশ কোন সঠিক তথ্যটি নির্দেশ করে (কমপক্ষে ২টি লাইন)।

JSON ফরম্যাট:
{
  "signalNumber": 5,
  "patternCode": "exam_strategy",
  "blocks": [
    { "type": "rule", "label": "মনে রাখার ছন্দ", "text": "..." },
    { "type": "list", "label": "ছন্দটির মূল তথ্য", "items": ["...", "..."] }
  ]
}`;
}
