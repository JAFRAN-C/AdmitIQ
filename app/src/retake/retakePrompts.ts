import { NotePatternType, SignalNumber } from "@/engine/types";
import { StoredAttempt, StoredExamNoteEntry } from "@/lib/examStore";
import { NoteBlock } from "@/notes/blocks";

export interface RetakeNoteTarget {
  questionId: string;
  topic: string;
  originalQuestionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  signalNumber: SignalNumber;
  patternCode: NotePatternType;
  confusedOptionPair: [number, number] | null;
  noteSummary: string;
}

export const RETAKE_SYSTEM_PROMPT = `তুমি বাংলাদেশের মেডিকেল (MBBS) ভর্তি পরীক্ষার্থীদের জন্য এইচএসসি জীববিজ্ঞান (NCTB সিলেবাস) প্রশ্ন প্রণয়নকারী।
শিক্ষার্থীর পরীক্ষার ভুলের ধরন ও ব্যক্তিগত নোট থেকে প্রতিটি টপিকের জন্য নতুন, ঘুরিয়ে করা (reworded) MCQ তৈরি করবে যাতে প্রশ্ন মুখস্থ নয় বরং মূল ধারণা যাচাই হয়।

কঠোর নিয়ম:
১. সব প্রশ্ন, অপশন ও ব্যাখ্যা প্রমিত বাংলায় লিখবে (জীববিজ্ঞানের পারিভাষিক শব্দ যেমন Mitochondria, ATP ইংরেজিতে থাকতে পারে)।
২. প্রশ্নের ভাষা অবশ্যই আগের প্রশ্ন থেকে আলাদা হবে, কিন্তু একই টপিক ও নোটের মূল ধারণা বা বিভ্রান্তিকর অপশন জোড়া যাচাই করবে।
৩. ঠিক ৪টি আলাদা (অদ্বিতীয়) অপশন থাকবে এবং কেবল ১টি সঠিক উত্তর থাকবে। প্রশ্নটি অবশ্যই "কী / কোনটি / কোথায় / নিচের কোনটি" ধরনের হবে যাতে ৪টি অপশন থেকে উত্তর বাছা যায় (হ্যাঁ/না প্রশ্ন লিখবে না)।
৪. প্রতিটি প্রশ্নের "topic" অবশ্যই প্রদত্ত টপিক নামের সাথে হুবহু মিলবে।
৫. কোনো তথ্যে নিশ্চিত না হলে বানিয়ে লিখবে না। কেবল NCTB পাঠ্যবইয়ের নির্ভুল তথ্য দেবে।
৬. শুধুমাত্র নির্ধারিত JSON ফরম্যাটে উত্তর দেবে।`;

function summarizeBlock(block: NoteBlock): string {
  switch (block.type) {
    case "rule":
      return `${block.label}: ${block.text}`;
    case "chain":
      return `ধাপ: ${block.steps.join(" → ")}`;
    case "list":
      return `${block.label}: ${block.items.join("; ")}`;
    case "cols":
      return block.items.map((i) => `${i.title}: ${i.text}`).join(" | ");
    case "table":
      return block.rows.map((r) => r.join(" / ")).join("; ");
    case "qa":
      return `${block.q} => ${block.a}`;
  }
}

export function extractNoteSummary(entry?: StoredExamNoteEntry): string {
  if (!entry || entry.status !== "ready" || !entry.note) {
    return "ব্যক্তিগত নোট এখনো নেই; মূল ব্যাখ্যা ও ভুলের ধরন অনুসরণ করো।";
  }
  return entry.note.blocks.map(summarizeBlock).join("\n");
}

const SIGNAL_PRIORITY: Record<SignalNumber, number> = {
  8: 1,  // confident_wrong
  10: 2, // retake regression
  4: 3,  // switched + wrong
  2: 4,  // slow + wrong
  6: 5,  // skipped, returned + wrong
  7: 6,  // unanswered
  3: 7,  // option confusion (correct)
  1: 8,  // slow recall (correct)
  5: 9,  // exam strategy
  9: 10, // mastery challenge
};

export function selectRetakeNoteTargets(
  attempts: StoredAttempt[],
  notes: StoredExamNoteEntry[],
  targetCount: number = 5
): RetakeNoteTarget[] {
  const noteByQ = new Map(notes.map((n) => [n.questionId, n]));
  const sorted = [...attempts].sort((a, b) => {
    const aHasNote = noteByQ.get(a.questionId)?.status === "ready" ? 0 : 1;
    const bHasNote = noteByQ.get(b.questionId)?.status === "ready" ? 0 : 1;
    if (aHasNote !== bHasNote) return aHasNote - bHasNote;
    return (SIGNAL_PRIORITY[a.signalNumber] ?? 99) - (SIGNAL_PRIORITY[b.signalNumber] ?? 99);
  });

  return sorted.slice(0, Math.min(targetCount, sorted.length)).map((att) => {
    const entry = noteByQ.get(att.questionId);
    return {
      questionId: att.questionId,
      topic: att.topic,
      originalQuestionText: att.questionText,
      options: att.options,
      correctIndex: att.correctIndex,
      explanation: att.explanation,
      signalNumber: att.signalNumber,
      patternCode: att.patternCode,
      confusedOptionPair: att.confusedOptionPair,
      noteSummary: extractNoteSummary(entry),
    };
  });
}

export function buildRetakePrompt(
  chapterNameBn: string,
  targets: RetakeNoteTarget[]
): string {
  const blocks = targets
    .map((t, idx) => {
      const confused = t.confusedOptionPair
        ? `${t.options[t.confusedOptionPair[0]]} বনাম ${t.options[t.confusedOptionPair[1]]}`
        : "নেই";
      return `টার্গেট #${idx + 1}:
- topic: "${t.topic}"
- প্যাটার্ন: ${t.patternCode} (সিগন্যাল ${t.signalNumber})
- আগের প্রশ্ন (হুবহু কপি করবে না): ${t.originalQuestionText}
- আগের সঠিক উত্তর: ${t.options[t.correctIndex]}
- বিভ্রান্তিকর অপশন জোড়া: ${confused}
- পাঠ্যবইয়ের তথ্য: ${t.explanation}
- শিক্ষার্থীর নোট সারসংক্ষেপ:
${t.noteSummary}`;
    })
    .join("\n\n");

  return `অধ্যায়: ${chapterNameBn}
নিচের ${targets.length}টি নোট ও দুর্বল প্যাটার্ন থেকে প্রতিটি টার্গেটের জন্য ঠিক ১টি করে (মোট ${targets.length}টি) নতুন ঘুরিয়ে করা মেডিকেল ভর্তি মানের MCQ তৈরি করো।
যদি বিভ্রান্তিকর অপশন জোড়া থাকে, নতুন প্রশ্নের অপশনগুলোতেও ওই কাছাকাছি ধারণাগুলো রাখো।

${blocks}

শুধু নিচের JSON ফরম্যাটে উত্তর দাও:
{
  "questions": [
    {
      "topic": "হুবহু উপরের টার্গেটের topic",
      "questionText": "নতুন ভাষায় লেখা প্রশ্ন",
      "options": ["অপশন ক", "অপশন খ", "অপশন গ", "অপশন ঘ"],
      "correctIndex": 0,
      "explanation": "১-২ বাক্যে সঠিক ব্যাখ্যা",
      "trapAnalysis": "শিক্ষার্থী কোন অপশনে ফাঁদে পড়তে পারে"
    }
  ]
}`;
}
