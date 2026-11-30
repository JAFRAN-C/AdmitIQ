import { ChapterLivingNoteDocument, ComparisonItem, TrapItem } from "./types";
import { Question } from "@/content/types";
import { ClassifiedSignal } from "@/engine/types";
import { buildComparisonItem } from "./boxOptionConfusion";
import { buildTrapItem } from "./boxConfidentWrong";
import { buildConceptDifficultyItem } from "./boxConceptDifficulty";
import { buildSlowRecallItem } from "./boxSlowRecall";
import { buildKnowledgeGapItem } from "./boxKnowledgeGap";
import { buildExamStrategyItem } from "./boxExamStrategy";
import { buildMasteryChallengeItem } from "./boxMasteryChallenge";

export interface ExamAttemptInput {
  question: Question;
  isCorrect: boolean;
  timeMs: number;
  signal: ClassifiedSignal;
  studentChoiceIndex: number | null;
}

export function compileChapterLivingNote(
  chapterId: number,
  chapterNameBn: string,
  newAttempts: ExamAttemptInput[],
  previousNote?: ChapterLivingNoteDocument | null
): ChapterLivingNoteDocument {
  const examCount = previousNote ? previousNote.examCount + 1 : 1;

  // Initialize boxes from previous note if present
  let comparisonBox = previousNote ? [...previousNote.comparisonBox] : [];
  let trapBox = previousNote ? [...previousNote.trapBox] : [];
  let memoryBox = previousNote ? [...previousNote.memoryBox] : [];
  let conceptBox = previousNote ? [...previousNote.conceptBox] : [];
  let primerBox = previousNote ? [...previousNote.primerBox] : [];
  let strategyBox = previousNote ? [...previousNote.strategyBox] : [];
  let masteredBox = previousNote ? [...previousNote.masteredBox] : [];

  for (const att of newAttempts) {
    const { question, isCorrect, timeMs, signal, studentChoiceIndex } = att;

    if (isCorrect) {
      // Check if this topic was previously in trap or comparison box
      const hadTrap = trapBox.some((t) => t.topic === question.topic);
      const hadConfusion = comparisonBox.some((c) => c.topic === question.topic);

      if (hadTrap || hadConfusion) {
        // Resolve mistake: remove from traps and add to mastered
        trapBox = trapBox.filter((t) => t.topic !== question.topic);
        comparisonBox = comparisonBox.filter((c) => c.topic !== question.topic);
        masteredBox.push(
          buildMasteryChallengeItem(question, timeMs, "পূর্ববর্তী ভুল রিটেকে সফলভাবে সমাধানকৃত")
        );
      } else if (signal.signalNumber === 9) {
        masteredBox.push(buildMasteryChallengeItem(question, timeMs));
      } else if (signal.signalNumber === 3) {
        comparisonBox.push(buildComparisonItem(question, signal.confusedOptionPair));
      } else if (signal.signalNumber === 1) {
        memoryBox.push(buildSlowRecallItem(question));
      } else if (signal.signalNumber === 5) {
        strategyBox.push(buildExamStrategyItem(question));
      }
    } else {
      // Mistake handling
      if (signal.signalNumber === 8) {
        // Confident wrong: check if it's repeated from previous note
        const isRepeat = trapBox.some((t) => t.topic === question.topic);
        trapBox = trapBox.filter((t) => t.topic !== question.topic);
        trapBox.unshift(buildTrapItem(question, studentChoiceIndex, isRepeat));
      } else if (signal.signalNumber === 4 || signal.signalNumber === 2 || signal.signalNumber === 10) {
        conceptBox.unshift(buildConceptDifficultyItem(question));
      } else if (signal.signalNumber === 6 || signal.signalNumber === 7) {
        primerBox.unshift(buildKnowledgeGapItem(question));
      }
    }
  }

  // Deduplicate items in boxes by topic
  const dedupeByTopic = <T extends { topic: string }>(items: T[]): T[] => {
    const seen = new Set<string>();
    return items.filter((item) => {
      if (seen.has(item.topic)) return false;
      seen.add(item.topic);
      return true;
    });
  };

  return {
    chapterId,
    chapterNameBn,
    examCount,
    comparisonBox: dedupeByTopic(comparisonBox),
    trapBox: dedupeByTopic(trapBox),
    memoryBox: dedupeByTopic(memoryBox),
    conceptBox: dedupeByTopic(conceptBox),
    primerBox: dedupeByTopic(primerBox),
    strategyBox: dedupeByTopic(strategyBox),
    masteredBox: dedupeByTopic(masteredBox),
    updatedAt: new Date().toISOString(),
  };
}
