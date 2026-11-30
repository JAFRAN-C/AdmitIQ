import { NotePatternType, OptionSwitch, SignalNumber } from "@/engine/types";

export interface NotePromptInput {
  questionId: string;
  questionNumber: number;
  chapterId: number;
  topic: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  trapAnalysis?: string;
  firstChoice: number | null;
  finalChoice: number | null;
  switches: OptionSwitch[];
  skipped: boolean;
  returnedAfterSkip: boolean;
  timeMs: number;
  examAvgTimeMs: number;
  previousExamCorrect: boolean | null;
  previousQuestionText?: string | null;
  previousStudentAnswer?: string | null;
  signalNumber: SignalNumber;
  patternCode: NotePatternType;
  confusedOptionPair: [number, number] | null;
}

export const SHARED_NOTE_SYSTEM_PROMPT = `তুমি বাংলাদেশের মেডিকেল (MBBS) ভর্তি পরীক্ষার্থীদের জন্য এইচএসসি জীববিজ্ঞান (NCTB সিলেবাস) শিক্ষাদায়ক নোট লেখক।

কঠোর নিয়মাবলি:
১. নোটের সব লেখা সহজ ও প্রমিত বাংলায় লিখবে (শুধু জীববিজ্ঞানের পারিভাষিক শব্দ যেমন Golgi body, ATP, mRNA ইংরেজিতে থাকতে পারে)।
২. প্রদত্ত পাঠ্যবইয়ের ব্যাখ্যা ও NCTB এইচএসসি জীববিজ্ঞান পাঠ্যবইয়ের নির্ভুল তথ্য ব্যবহার করবে। কোনো তথ্যে নিশ্চিত না হলে সেটি বাদ দাও, কখনো নিজের থেকে বানিয়ে লিখবে না।
৩. শুধু পড়াশোনার মূল তথ্য লিখবে। কোনো সময়, মিনিট, সেকেন্ড, গড় সময়, রুটিন, সময়সূচি, অনুশীলনের ড্রিল, অভ্যাসের পরামর্শ বা "এখন কী করবে" ধরনের উপদেশ কখনোই লিখবে না। (সময় সংক্রান্ত কোনো শব্দ যেমন সময়, মিনিট, সেকেন্ড, রুটিন, ড্রিল, time, minutes, schedule, drill সম্পূর্ণ নিষিদ্ধ)।
৪. ভুল অপশন শুধু নাম ধরে বলবে না, এক লাইনে সংক্ষেপে ব্যাখ্যা করবে কেন সেটি ভুল।
৫. প্রতিটি নোট সংক্ষিপ্ত ও সম্পূর্ণ হবে (৩০ সেকেন্ডের মধ্যে পড়া যায় এমন), এবং শেষে মনে রাখার উপযোগী নিয়ম, ছন্দ, ধাপ বা ছক থাকবে।
৬. শুধুমাত্র নির্ধারিত JSON ফরম্যাটে উত্তর দেবে, অন্য কোনো ভূমিকা, মন্তব্য বা markdown দেবে না।`;

export function formatQuestionContextBlock(input: NotePromptInput): string {
  const optLines = input.options
    .map((opt, idx) => `${idx}: ${opt}${idx === input.correctIndex ? " [সঠিক]" : ""}`)
    .join("\n");

  const firstText =
    input.firstChoice !== null ? input.options[input.firstChoice] ?? "নেই" : "নেই";
  const finalText =
    input.finalChoice !== null ? input.options[input.finalChoice] ?? "উত্তর দেয়নি" : "উত্তর দেয়নি";
  const pairText = input.confusedOptionPair
    ? `${input.options[input.confusedOptionPair[0]]} এবং ${input.options[input.confusedOptionPair[1]]}`
    : "নেই";

  const timeSec = Math.round(input.timeMs / 1000);
  const avgSec = Math.round(input.examAvgTimeMs / 1000);

  return `প্রশ্ন নম্বর: ${input.questionNumber}
টপিক: ${input.topic}
প্রশ্ন: ${input.questionText}
বিকল্পসমূহ:
${optLines}
সঠিক উত্তর: ${input.options[input.correctIndex]}
পাঠ্যবইয়ের ব্যাখ্যা: ${input.explanation}
ফাঁদ বিশ্লেষণ: ${input.trapAnalysis || "নেই"}

শিক্ষার্থীর আচরণের তথ্য (শুধু বোঝার জন্য, নোটে সময় বা গড়ের সংখ্যা লিখবে না):
- প্রথম পছন্দ: ${firstText}
- চূড়ান্ত উত্তর: ${finalText}
- বদলানো অপশন জোড়া: ${pairText}
- প্রশ্নে ব্যয় বনাম পরীক্ষার গড়: ${timeSec}s বনাম ${avgSec}s
- স্কিপ ও ফিরে আসা: skipped=${input.skipped}, returnedAfterSkip=${input.returnedAfterSkip}
- পূর্ববর্তী পরীক্ষায় এই টপিকের ফল: ${
    input.previousExamCorrect === true
      ? `সঠিক ছিল (আগের প্রশ্ন: ${input.previousQuestionText || "একই টপিক"}, উত্তর: ${input.previousStudentAnswer || "সঠিক"})`
      : input.previousExamCorrect === false
      ? "ভুল ছিল"
      : "পূর্বের তথ্য নেই"
  }`;
}
