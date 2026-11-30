import { z } from "zod";
import {
  RuleBlockSchema,
  TableBlockSchema,
  attachForbiddenWordCheck,
} from "./blocks";
import { NotePromptInput, formatQuestionContextBlock } from "./systemPrompt";

const P08TableSchema = TableBlockSchema.superRefine((val, ctx) => {
  if (val.head.length !== 3) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "টেবিলে ঠিক ৩টি কলাম (বৈশিষ্ট্য, ভুল বিকল্প, সঠিক বিকল্প) থাকতে হবে",
      path: ["head"],
    });
  }
  if (val.rows.length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "তুলনামূলক টেবিলে কমপক্ষে ২টি বৈশিষ্ট্যের সারি থাকতে হবে",
      path: ["rows"],
    });
  }
});

export const pattern08Schema = attachForbiddenWordCheck(
  z.object({
    signalNumber: z.literal(8),
    patternCode: z.literal("confident_wrong"),
    blocks: z.tuple([RuleBlockSchema, P08TableSchema, RuleBlockSchema]),
  })
);

export function buildPattern08Prompt(input: NotePromptInput): string {
  const wrongOpt =
    input.finalChoice !== null && input.finalChoice !== input.correctIndex
      ? input.options[input.finalChoice]
      : input.options.find((_, i) => i !== input.correctIndex) || input.options[0];
  const correctOpt = input.options[input.correctIndex];

  return `${formatQuestionContextBlock(input)}

প্যাটার্ন: confident_wrong (সিগন্যাল ৮ — সর্বোচ্চ ঝুঁকিপূর্ণ অতিআত্মবিশ্বাসের ভুল; ভুল বিশ্বাসটি ভেঙে সঠিক নিয়ম বসাও)।
অবশ্যই নিচের ঠিক ৩টি ব্লক এই ক্রমে JSON আকারে দাও:
1. blocks[0]: type="rule", label="কেন ভুল মনে হয়", text=১-২ বাক্যে ব্যাখ্যা করো কেন ভুল বিকল্পটি সত্য বলে মনে হয়েছিল।
2. blocks[1]: type="table", head=["বৈশিষ্ট্য", "${wrongOpt}", "${correctOpt}"], rows=কমপক্ষে ২-৩টি সারি যেখানে ভুল ও সঠিক বিকল্পের স্পষ্ট পার্থক্য থাকবে।
3. blocks[2]: type="rule", label="সঠিক নিয়ম", text=সংশোধিত সঠিক নিয়মটি এক লাইনে।

JSON ফরম্যাট:
{
  "signalNumber": 8,
  "patternCode": "confident_wrong",
  "blocks": [
    { "type": "rule", "label": "কেন ভুল মনে হয়", "text": "..." },
    {
      "type": "table",
      "head": ["বৈশিষ্ট্য", "${wrongOpt}", "${correctOpt}"],
      "rows": [
        ["মূল পার্থক্য", "...", "..."],
        ["উদাহরণ বা অবস্থান", "...", "..."]
      ]
    },
    { "type": "rule", "label": "সঠিক নিয়ম", "text": "..." }
  ]
}`;
}
