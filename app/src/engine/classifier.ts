import { RawAttemptTelemetry, ClassifierConfig, ClassifiedSignal } from "./types";

export function classifyAttempt(
  attempt: RawAttemptTelemetry,
  config: ClassifierConfig = { slowThresholdMs: 6000 }
): ClassifiedSignal {
  const { slowThresholdMs } = config;
  const {
    timeMs,
    switches,
    firstChoice,
    finalChoice,
    skipped,
    returnedAfterSkip,
    unanswered,
    isCorrect,
    previousExamCorrect,
  } = attempt;

  // Extract confused option pair if any switch happened
  let confusedOptionPair: [number, number] | null = null;
  if (switches && switches.length > 0) {
    const first = switches[0].from;
    const last = switches[switches.length - 1].to;
    confusedOptionPair = [first, last];
  } else if (firstChoice !== null && finalChoice !== null && firstChoice !== finalChoice) {
    confusedOptionPair = [firstChoice, finalChoice];
  }

  // Row 10: Right in Exam 1, wrong in Retake (question changed)
  if (previousExamCorrect === true && !isCorrect) {
    return {
      signalNumber: 10,
      noteType: "concept_difficulty",
      meaning: "আগের পরীক্ষায় সঠিক ছিল কিন্তু নতুন প্রশ্নে ভুল হয়েছে (প্রশ্ন মুখস্থ ছিল, ধারণা পরিষ্কার নয়)",
      isHighRisk: false,
      confusedOptionPair,
    };
  }

  // Row 7: Skipped, never answered
  if ((skipped || unanswered) && (finalChoice === null || finalChoice === undefined)) {
    return {
      signalNumber: 7,
      noteType: "knowledge_gap",
      meaning: "প্রশ্নটি না দাগিয়ে ছেড়ে দেওয়া হয়েছে (সম্ভবত টপিকটি পড়া হয়নি)",
      isHighRisk: false,
      confusedOptionPair: null,
    };
  }

  // Row 5 & 6: Skipped, returned after skip
  if ((skipped || returnedAfterSkip) && finalChoice !== null && finalChoice !== undefined) {
    if (isCorrect) {
      return {
        signalNumber: 5,
        noteType: "exam_strategy",
        meaning: "প্রথমে মনে পড়েনি, পরে ফিরে এসে সঠিক উত্তর দেওয়া হয়েছে (পরীক্ষার হলে ভুলে যাওয়ার ঝুঁকি থাকে)",
        isHighRisk: false,
        confusedOptionPair,
      };
    } else {
      return {
        signalNumber: 6,
        noteType: "knowledge_gap",
        meaning: "প্রথমে স্কিপ করে পরে দাগানো হলেও ভুল হয়েছে (টপিকে স্পষ্ট ঘাটতি আছে)",
        isHighRisk: false,
        confusedOptionPair,
      };
    }
  }

  // Row 3 & 4: Switched options
  if (switches && switches.length > 0) {
    if (isCorrect) {
      return {
        signalNumber: 3,
        noteType: "option_confusion",
        meaning: "দুটি বিকল্পের মধ্যে দ্বিধাদ্বন্দ্বে পড়েছিলে, পরে সঠিক উত্তরটি দাগিয়েছ",
        isHighRisk: false,
        confusedOptionPair,
      };
    } else {
      return {
        signalNumber: 4,
        noteType: "concept_difficulty",
        meaning: "বিকল্প পরিবর্তনের পরও ভুল হয়েছে (ভুল ধারণা শিখে রাখা হয়েছে)",
        isHighRisk: false,
        confusedOptionPair,
      };
    }
  }

  // Row 1 & 2: Slow (timeMs > slowThresholdMs)
  if (timeMs > slowThresholdMs) {
    if (isCorrect) {
      return {
        signalNumber: 1,
        noteType: "slow_recall",
        meaning: "উত্তর জানা ছিল, কিন্তু তথ্য মনে করতে অতিরিক্ত সময় লেগেছে (স্মৃতি মন্থরতা)",
        isHighRisk: false,
        confusedOptionPair: null,
      };
    } else {
      return {
        signalNumber: 2,
        noteType: "concept_difficulty",
        meaning: "অনেক সময় নিয়ে চিন্তা করেও ভুল উত্তর দেওয়া হয়েছে (টপিকটি পরিষ্কার নয়)",
        isHighRisk: false,
        confusedOptionPair: null,
      };
    }
  }

  // Row 8: Fast, no switch, wrong (Highest Risk)
  if (!isCorrect) {
    return {
      signalNumber: 8,
      noteType: "confident_wrong",
      meaning: "সবচেয়ে বিপজ্জনক: খুব আত্মবিশ্বাসের সাথে দ্রুত ভুল বিকল্প বেছে নিয়েছ (নেগেটিভ মার্কিং ফাঁদ)",
      isHighRisk: true,
      confusedOptionPair: null,
    };
  }

  // Row 9: Fast, no switch, correct (Mastered)
  return {
    signalNumber: 9,
    noteType: "mastery_challenge",
    meaning: "দ্রুত ও সঠিকভাবে সমাধান করেছ (টপিকটিতে পূর্ণ দখল আছে)",
    isHighRisk: false,
    confusedOptionPair: null,
  };
}
