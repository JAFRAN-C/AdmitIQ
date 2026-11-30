"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { OptionSwitch, RawAttemptTelemetry } from "@/engine/types";

export function useTelemetry(questionId: string) {
  const [firstChoice, setFirstChoice] = useState<number | null>(null);
  const [finalChoice, setFinalChoice] = useState<number | null>(null);
  const [switches, setSwitches] = useState<OptionSwitch[]>([]);
  const [hasSkipped, setHasSkipped] = useState(false);
  const [returnedAfterSkip, setReturnedAfterSkip] = useState(false);

  const startTimeRef = useRef<number>(Date.now());
  const elapsedMsRef = useRef<number>(0);

  // Reset timer on question change
  useEffect(() => {
    startTimeRef.current = Date.now();
    elapsedMsRef.current = 0;
  }, [questionId]);

  const selectOption = useCallback(
    (optionIndex: number) => {
      const now = Date.now();
      const currentElapsed = elapsedMsRef.current + (now - startTimeRef.current);

      if (firstChoice === null) {
        setFirstChoice(optionIndex);
        setFinalChoice(optionIndex);
      } else if (finalChoice !== optionIndex) {
        setSwitches((prev) => [
          ...prev,
          {
            from: finalChoice !== null ? finalChoice : firstChoice,
            to: optionIndex,
            atMs: currentElapsed,
          },
        ]);
        setFinalChoice(optionIndex);
      }

      if (hasSkipped) {
        setReturnedAfterSkip(true);
      }
    },
    [firstChoice, finalChoice, hasSkipped]
  );

  const markSkip = useCallback(() => {
    setHasSkipped(true);
  }, []);

  const getSnapshot = useCallback(
    (isCorrect: boolean): RawAttemptTelemetry => {
      const now = Date.now();
      const totalTimeMs = elapsedMsRef.current + (now - startTimeRef.current);

      return {
        questionId,
        timeMs: totalTimeMs,
        firstChoice,
        finalChoice,
        switches,
        skipped: hasSkipped,
        skippedAtSec: null,
        returnedAfterSkip,
        questionsBeforeReturn: 0,
        answeredAtEnd: false,
        unanswered: finalChoice === null,
        isCorrect,
      };
    },
    [questionId, firstChoice, finalChoice, switches, hasSkipped, returnedAfterSkip]
  );

  return {
    firstChoice,
    finalChoice,
    switches,
    hasSkipped,
    returnedAfterSkip,
    selectOption,
    markSkip,
    getSnapshot,
  };
}
