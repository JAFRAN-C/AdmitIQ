import { z } from "zod";
import { QaBlockSchema, attachForbiddenWordCheck } from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

export const pattern09Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(9),
    patternCode: z.literal("mastery_challenge"),
    blocks: z.tuple([QaBlockSchema]),
  })
);

export function buildPattern09Prompt(input: NotePromptInput): string {
  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: mastery_challenge (সিগন্যাল ৯ — শিক্ষার্থী দ্রুত ও আত্মবিশ্বাসের সাথে সঠিক উত্তর দিয়েছে; টপিকটি তার দখলে আছে)।
অবশ্যই নিচের ঠিক ১টি ব্লক JSON আকারে দাও (অন্য কিছু নয়):
1. blocks[0]: type="qa", q=একই টপিকের ওপর একটু গভীর বা প্রয়োগমূলক নতুন একটি মেডিকেল ভর্তি মানের প্রশ্ন, a=সংক্ষিপ্ত সঠিক উত্তর ও ১ লাইন যুক্তি।

JSON ফরম্যাট:
{
  "signalNumber": 9,
  "patternCode": "mastery_challenge",
  "blocks": [
    {
      "type": "qa",
      "q": "...",
      "a": "..."
    }
  ]
}`;
}
