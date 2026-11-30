import { z } from "zod";
import {
  ChainBlockSchema,
  ColsItemSchema,
  RuleBlockSchema,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P06ColsSchema = z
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

export const pattern06Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(6),
    patternCode: z.literal("knowledge_gap"),
    blocks: z.tuple([ChainBlockSchema, P06ColsSchema, RuleBlockSchema]),
  })
);

export function buildPattern06Prompt(input: NotePromptInput): string {
  const chosen =
    input.finalChoice !== null ? input.options[input.finalChoice] : "ভুল বিকল্প";
  const correct = input.options[input.correctIndex];

  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: knowledge_gap (সিগন্যাল ৬ — স্কিপ করে ফিরে এসেও ভুল হয়েছে; বিষয়টি ভালোভাবে জানা নেই)।
অবশ্যই নিচের ঠিক ৩টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="chain", steps=[প্রক্রিয়া বা ধারার ধাপসমূহ], keyIndex=প্রশ্নের মূল ধাপের ইনডেক্স (0-ভিত্তিক)।
2. blocks[1]: type="cols" (ঠিক ২টি কলাম):
   - কলাম ০: title="তুমি বেছে নিয়েছ (${chosen})", tone="red", text=এটি কেন ভুল (১ লাইনে)।
   - কলাম ১: title="সঠিক (${correct})", tone="green", text=এটি কেন সঠিক (১ লাইনে)।
3. blocks[2]: type="rule", label="মনে রাখো", text=প্রশ্নের মূল শব্দটির সাথে সঠিক উত্তরটি কীভাবে যুক্ত তা ১ লাইনে।

JSON ফরম্যাট:
{
  "signalNumber": 6,
  "patternCode": "knowledge_gap",
  "blocks": [
    { "type": "chain", "steps": ["ধাপ ১", "ধাপ ২", "ধাপ ৩"], "keyIndex": 1 },
    {
      "type": "cols",
      "items": [
        { "title": "তুমি বেছে নিয়েছ", "tone": "red", "text": "..." },
        { "title": "সঠিক", "tone": "green", "text": "..." }
      ]
    },
    { "type": "rule", "label": "মনে রাখো", "text": "..." }
  ]
}`;
}
