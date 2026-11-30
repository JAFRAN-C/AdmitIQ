import { z } from "zod";
import {
  RuleBlockSchema,
  ChainBlockSchema,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

export const pattern01Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(1),
    patternCode: z.literal("slow_recall"),
    blocks: z.tuple([RuleBlockSchema, ChainBlockSchema, RuleBlockSchema]),
  })
);

export function buildPattern01Prompt(input: NotePromptInput): string {
  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: slow_recall (সিগন্যাল ১ — শিক্ষার্থী সঠিক উত্তর জানে, কিন্তু মনে আনতে দেরি হচ্ছে; তাই দ্রুত মনে করার কাঠামো দাও)।
অবশ্যই নিচের ঠিক ৩টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="rule", label="কোথায় ঘটে", text=মূল তথ্যটি এক সংক্ষিপ্ত বাক্যে।
2. blocks[1]: type="chain", steps=[প্রক্রিয়া বা ধারার ২-৫টি ধাপ এক লাইনে], keyIndex=মূল ধাপের ইনডেক্স (0-ভিত্তিক)।
3. blocks[2]: type="rule", label="মনে রাখো", text=সহজ ও সংক্ষিপ্ত স্মৃতি-সূত্র বা ছন্দ।

JSON ফরম্যাট:
{
  "signalNumber": 1,
  "patternCode": "slow_recall",
  "blocks": [
    { "type": "rule", "label": "কোথায় ঘটে", "text": "..." },
    { "type": "chain", "steps": ["ধাপ ১", "ধাপ ২", "ধাপ ৩"], "keyIndex": 1 },
    { "type": "rule", "label": "মনে রাখো", "text": "..." }
  ]
}`;
}
