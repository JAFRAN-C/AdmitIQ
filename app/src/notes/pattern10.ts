import { z } from "zod";
import {
  ColsItemSchema,
  RuleBlockSchema,
  ListBlockSchema,
  nonEmptyText,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P10ColsSchema = z.object({
  type: z.literal("cols"),
  items: z.tuple([
    ColsItemSchema.extend({ tone: z.literal("grey") }),
    ColsItemSchema.extend({ tone: z.literal("red") }),
  ]),
});

const P10ListSchema = ListBlockSchema.extend({
  items: z.array(nonEmptyText).length(3, "ঠিক ৩টি ভিন্ন প্রশ্ন-ধরন থাকতে হবে"),
});

export const pattern10Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(10),
    patternCode: z.literal("concept_difficulty"),
    blocks: z.tuple([P10ColsSchema, RuleBlockSchema, P10ListSchema]),
  })
);

export function buildPattern10Prompt(input: NotePromptInput): string {
  const prevQ = input.previousQuestionText || `${input.topic} বিষয়ক আগের প্রশ্ন`;
  const prevAns = input.previousStudentAnswer || "সঠিক উত্তর";
  const retakeAns =
    input.finalChoice !== null ? input.options[input.finalChoice] : "ভুল উত্তর";

  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: concept_difficulty (সিগন্যাল ১০ — আগের পরীক্ষায় এই টপিক ঠিক হয়েছিল, কিন্তু রিটেকে প্রশ্নের ভাষা বদলানোয় ভুল হয়েছে; শিক্ষার্থী প্রশ্ন মুখস্থ করেছিল, মূল ধারণা নয়)।
অবশ্যই নিচের ঠিক ৩টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="cols" (ঠিক ২টি কলাম):
   - কলাম ০: title="আগের পরীক্ষা · সঠিক", tone="grey", text=প্রশ্ন "${prevQ}" ও শিক্ষার্থীর সঠিক উত্তর "${prevAns}"।
   - কলাম ১: title="রিটেক · ভুল", tone="red", text=প্রশ্ন "${input.questionText}" ও শিক্ষার্থীর ভুল উত্তর "${retakeAns}" (আর সঠিক উত্তর "${input.options[input.correctIndex]}")।
2. blocks[1]: type="rule", label="মূল ধারণা", text=উভয় প্রশ্নের পেছনের একমাত্র মূল জৈবিক নিয়ম বা ধারণা।
3. blocks[2]: type="list", label="একই ধারণা যেভাবে আসতে পারে", items=একই ধারণা থেকে পরীক্ষায় আসতে পারে এমন ঠিক ৩টি ভিন্ন প্রশ্ন-বাক্যের ধরন।

JSON ফরম্যাট:
{
  "signalNumber": 10,
  "patternCode": "concept_difficulty",
  "blocks": [
    {
      "type": "cols",
      "items": [
        { "title": "আগের পরীক্ষা · সঠিক", "tone": "grey", "text": "..." },
        { "title": "রিটেক · ভুল", "tone": "red", "text": "..." }
      ]
    },
    { "type": "rule", "label": "মূল ধারণা", "text": "..." },
    {
      "type": "list",
      "label": "একই ধারণা যেভাবে আসতে পারে",
      "items": ["...", "...", "..."]
    }
  ]
}`;
}
