import { ClassifiedSignal } from "./types";

export interface TopicAttemptRecord {
  isCorrect: boolean;
  timeMs: number;
  signalNumber: number;
}

export interface TopicMasteryState {
  topicId: string;
  topicNameBn: string;
  masteryScore: number; // 0.00 to 100.00
  totalAttempts: number;
  correctAttempts: number;
  lastSignalNumber?: number;
}

/**
 * Calculates updated topic mastery score based on student behavior.
 * Correct instant recall adds up to +15%.
 * Confident wrong (Signal 8) penalizes by -20% due to negative marking risk.
 * Option confusion or slow recall scales between -5% and +8%.
 */
export function updateTopicMastery(
  currentState: TopicMasteryState,
  latestAttempt: TopicAttemptRecord
): TopicMasteryState {
  const { isCorrect, signalNumber } = latestAttempt;
  let currentScore = currentState.masteryScore;

  if (isCorrect) {
    if (signalNumber === 9) {
      // Fast, no switch: solid mastery (+15%)
      currentScore += 15;
    } else if (signalNumber === 1) {
      // Slow recall: memory fading (+8%)
      currentScore += 8;
    } else if (signalNumber === 3) {
      // Option confusion resolved (+10%)
      currentScore += 10;
    } else if (signalNumber === 5) {
      // Skipped & returned: delayed activation (+6%)
      currentScore += 6;
    } else {
      currentScore += 10;
    }
  } else {
    if (signalNumber === 8) {
      // Confident wrong: severe penalty (-20%)
      currentScore -= 20;
    } else if (signalNumber === 4) {
      // Option confusion wrong (-12%)
      currentScore -= 12;
    } else if (signalNumber === 2) {
      // Slow wrong (-10%)
      currentScore -= 10;
    } else if (signalNumber === 6 || signalNumber === 7) {
      // Knowledge gap (-15%)
      currentScore -= 15;
    } else if (signalNumber === 10) {
      // Retake failure after passing (-15%)
      currentScore -= 15;
    } else {
      currentScore -= 10;
    }
  }

  // Clamp mastery between 0 and 100
  const boundedScore = Math.max(0, Math.min(100, Math.round(currentScore * 100) / 100));

  return {
    ...currentState,
    masteryScore: boundedScore,
    totalAttempts: currentState.totalAttempts + 1,
    correctAttempts: currentState.correctAttempts + (isCorrect ? 1 : 0),
    lastSignalNumber: signalNumber,
  };
}
