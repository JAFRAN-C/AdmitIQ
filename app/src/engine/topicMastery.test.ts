import { describe, it, expect } from "vitest";
import { updateTopicMastery, TopicMasteryState } from "./topicMastery";

describe("Topic Mastery Engine", () => {
  const initialTopic: TopicMasteryState = {
    topicId: "t_mitochondria",
    topicNameBn: "মাইটোকন্ড্রিয়া ও শক্তি রূপান্তর",
    masteryScore: 50,
    totalAttempts: 1,
    correctAttempts: 1,
  };

  it("should reward solid fast mastery (Signal 9)", () => {
    const updated = updateTopicMastery(initialTopic, {
      isCorrect: true,
      timeMs: 2500,
      signalNumber: 9,
    });
    expect(updated.masteryScore).toBe(65);
    expect(updated.correctAttempts).toBe(2);
    expect(updated.totalAttempts).toBe(2);
  });

  it("should heavily penalize confident wrong answer (Signal 8)", () => {
    const updated = updateTopicMastery(initialTopic, {
      isCorrect: false,
      timeMs: 2200,
      signalNumber: 8,
    });
    expect(updated.masteryScore).toBe(30);
    expect(updated.totalAttempts).toBe(2);
    expect(updated.correctAttempts).toBe(1);
  });

  it("should clamp scores between 0 and 100", () => {
    let state = { ...initialTopic, masteryScore: 5 };
    state = updateTopicMastery(state, {
      isCorrect: false,
      timeMs: 2000,
      signalNumber: 8,
    });
    expect(state.masteryScore).toBe(0);

    let highState = { ...initialTopic, masteryScore: 95 };
    highState = updateTopicMastery(highState, {
      isCorrect: true,
      timeMs: 2000,
      signalNumber: 9,
    });
    expect(highState.masteryScore).toBe(100);
  });
});
