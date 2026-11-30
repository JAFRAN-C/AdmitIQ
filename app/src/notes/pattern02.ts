import { z } from "zod";
import {
  ColsItemSchema,
  ListBlockSchema,
  nonEmptyText,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P02ColsSchema = z
  .object({
    type: z.literal("cols"),
    items: z.tuple([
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

const P02ListSchema = ListBlockSchema.extend({
  label: nonEmptyText,
  items: z.array(nonEmptyText).min(2),
});

export const pattern02Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(2),
    patternCode: z.literal("concept_difficulty"),
    blocks: z.tuple([P02ColsSchema, P02ListSchema]),
  })
);

export function buildPattern02Prompt(input: NotePromptInput): string {
  const chosen =
    input.finalChoice !== null ? input.options[input.finalChoice] : "ভুল বিকল্প";
  const correct = input.options[input.correctIndex];

  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: concept_difficulty (সিগন্যাল ২ — বিষয়টির মূল ধারণা পরিষ্কার নয়)।
অবশ্যই নিচের ঠিক ২টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="cols" (ঠিক ২টি কলাম):
   - কলাম ০: title="তুমি বেছে নিয়েছ (${chosen})", tone="red", text=এই বিকল্পটি আসলে কী কাজ করে এবং কেন এখানে প্রযোজ্য নয় (১ লাইনে)।
   - কলাম ১: title="সঠিক (${correct})", tone="green", text=সঠিক বিকল্পটি আসলে কী কাজ করে (১ লাইনে)।
2. blocks[1]: type="list", label="সম্পর্কিত সম্পূর্ণ তালিকা", items=একই বিষয়ের সব সম্পর্কিত উপাদান বা ধাপ ধারাবাহিকভাবে এক লাইন করে (কমপক্ষে ২টি)।

JSON ফরম্যাট:
{
  "signalNumber": 2,
  "patternCode": "concept_difficulty",
  "blocks": [
    {
      "type": "cols",
      "items": [
        { "title": "তুমি বেছে নিয়েছ", "tone": "red", "text": "..." },
        { "title": "সঠিক", "tone": "green", "text": "..." }
      ]
    },
    { "type": "list", "label": "সম্পর্কিত মূল তালিকা", "items": ["...", "..."] }
  ]
}`;
}
