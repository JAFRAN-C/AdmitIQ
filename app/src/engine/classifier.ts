import {
  RawAttemptTelemetry,
  ClassifierConfig,
  ClassifiedSignal,
  OptionSwitch,
} from "./types";

function extractConfusedPair(
  switches: OptionSwitch[],
  firstChoice: number | null,
  finalChoice: number | null
): [number, number] | null {
  if (switches && switches.length > 0) {
    const first = switches[0].from;
    if (finalChoice !== null && finalChoice !== first) {
      return [first, finalChoice];
    }
    for (let i = switches.length - 1; i >= 0; i--) {
      if (switches[i].to !== first) {
        return [first, switches[i].to];
      }
    }
    return [first, switches[switches.length - 1].to];
  }

  if (firstChoice !== null && finalChoice !== null && firstChoice !== finalChoice) {
    return [firstChoice, finalChoice];
  }

  return null;
}

/**
 * Classifies one MCQ attempt into exactly one of the 10 behavioral signals.
 * Rules are evaluated in priority order (first match wins).
 */
export function classifyAttempt(
  attempt: RawAttemptTelemetry,
  config: ClassifierConfig
): ClassifiedSignal {
  const slowMultiplier = config.slowMultiplier ?? 1.5;
  const slowLimitMs =
    config.examAvgTimeMs > 0 ? config.examAvgTimeMs * slowMultiplier : Infinity;

  const {
    timeMs,
    switches,
    firstChoice,
    finalChoice,
    skipped,
    returnedAfterSkip,
    answeredAtEnd,
    unanswered,
    isCorrect,
    previousExamCorrect,
  } = attempt;

  const confusedOptionPair = extractConfusedPair(switches, firstChoice, finalChoice);
  const hasSwitched =
    (switches && switches.length > 0) ||
    (firstChoice !== null && finalChoice !== null && firstChoice !== finalChoice);
  const isUnanswered = unanswered || finalChoice === null || finalChoice === undefined;
  const isSlow = timeMs > slowLimitMs;
  const cameBackAfterSkip = returnedAfterSkip || (skipped && answeredAtEnd);

  // 10. Retake: got topic right earlier, wrong now
  if (previousExamCorrect === true && !isCorrect && !isUnanswered) {
    return {
      signalNumber: 10,
      noteType: "concept_difficulty",
      meaning: "আগের পরীক্ষায় সঠিক ছিল, কিন্তু নতুন প্রশ্নে ভুল হয়েছে",
      isHighRisk: false,
      confusedOptionPair,
    };
  }

  // 7. Skipped or left unanswered, never answered
  if (isUnanswered) {
    return {
      signalNumber: 7,
      noteType: "knowledge_gap",
      meaning: "প্রশ্নটির উত্তর দাওনি বা ছেড়ে দিয়েছ",
      isHighRisk: false,
      confusedOptionPair: null,
    };
  }

  // 5 & 6. Skipped first, came back later and answered
  if (cameBackAfterSkip) {
    if (isCorrect) {
      return {
        signalNumber: 5,
        noteType: "exam_strategy",
        meaning: "প্রথমে স্কিপ করে পরে ফিরে এসে সঠিক উত্তর দিয়েছ",
        isHighRisk: false,
        confusedOptionPair,
      };
    }
    return {
      signalNumber: 6,
      noteType: "knowledge_gap",
      meaning: "প্রথমে স্কিপ করে পরে ফিরে এসে উত্তর দিলেও ভুল হয়েছে",
      isHighRisk: false,
      confusedOptionPair,
    };
  }

  // 3 & 4. Changed answer between options
  if (hasSwitched) {
    if (isCorrect) {
      return {
        signalNumber: 3,
        noteType: "option_confusion",
        meaning: "দুটি অপশনের মধ্যে বদলানোর পর সঠিক উত্তর দিয়েছ",
        isHighRisk: false,
        confusedOptionPair,
      };
    }
    return {
      signalNumber: 4,
      noteType: "concept_difficulty",
      meaning: "অপশন বদলানোর পরও ভুল উত্তর হয়েছে",
      isHighRisk: false,
      confusedOptionPair,
    };
  }

  // 1 & 2. Slow (> 1.5x student's exam average)
  if (isSlow) {
    if (isCorrect) {
      return {
        signalNumber: 1,
        noteType: "slow_recall",
        meaning: "সঠিক উত্তর দিয়েছ, কিন্তু গড় সময়ের তুলনায় বেশি সময় লেগেছে",
        isHighRisk: false,
        confusedOptionPair: null,
      };
    }
    return {
      signalNumber: 2,
      noteType: "concept_difficulty",
      meaning: "বেশি সময় নিয়েও উত্তরটি ভুল হয়েছে",
      isHighRisk: false,
      confusedOptionPair: null,
    };
  }

  // 8. Fast, no switch, wrong (highest risk)
  if (!isCorrect) {
    return {
      signalNumber: 8,
      noteType: "confident_wrong",
      meaning: "দ্রুত ও কোনো দ্বিধা ছাড়াই ভুল উত্তর বেছে নিয়েছ",
      isHighRisk: true,
      confusedOptionPair: null,
    };
  }

  // 9. Fast, no switch, correct
  return {
    signalNumber: 9,
    noteType: "mastery_challenge",
    meaning: "দ্রুত ও দ্বিধা ছাড়াই সঠিক উত্তর দিয়েছ",
    isHighRisk: false,
    confusedOptionPair: null,
  };
}
