import { describe, it, expect } from "vitest";
import { validatePatternNote } from "./patternRegistry";
import { SignalNumber } from "@/engine/types";

export const VALID_NOTES_BY_SIGNAL: Record<SignalNumber, unknown> = {
  1: {
    signalNumber: 1,
    patternCode: "slow_recall",
    blocks: [
      { type: "rule", label: "কোথায় ঘটে", text: "মাইটোকন্ড্রিয়ার কৃষ্টিতে ETS সম্পন্ন হয়।" },
      { type: "chain", steps: ["গ্লাইকোলাইসিস", "ক্রেবস চক্র", "ETS"], keyIndex: 2 },
      { type: "rule", label: "মনে রাখো", text: "ক্রেবস ম্যাট্রিক্সে, আর বেশি ATP হয় কৃষ্টিতে।" },
    ],
  },
  2: {
    signalNumber: 2,
    patternCode: "concept_difficulty",
    blocks: [
      {
        type: "cols",
        items: [
          { title: "তুমি বেছে নিয়েছ", tone: "red", text: "রাইবোজোম কেবল প্রোটিন তৈরি করে।" },
          { title: "সঠিক", tone: "green", text: "মাইটোকন্ড্রিয়াতে সর্বাধিক ATP উৎপন্ন হয়।" },
        ],
      },
      {
        type: "list",
        label: "অঙ্গাণু ও কাজ",
        items: ["মাইটোকন্ড্রিয়া — ATP উৎপাদন", "রাইবোজোম — প্রোটিন সংশ্লেষণ"],
      },
    ],
  },
  3: {
    signalNumber: 3,
    patternCode: "option_confusion",
    blocks: [
      {
        type: "table",
        head: ["বৈশিষ্ট্য", "tRNA", "mRNA"],
        rows: [
          ["মূল কাজ", "অ্যামিনো অ্যাসিড বহন", "জেনেটিক বার্তা বহন"],
          ["গঠন", "ক্লোভার পাতা আকৃতি", "সরল একসূত্রক"],
          ["প্রধান বৈশিষ্ট্য", "অ্যান্টিকোডন থাকে", "কোডন থাকে"],
          ["মনে রাখার সংকেত", "t = Transfer", "m = Messenger"],
        ],
      },
      { type: "rule", label: "আলাদা করার উপায়", text: "বার্তা বা কোডন উল্লেখ থাকলে উত্তর হবে mRNA।" },
    ],
  },
  4: {
    signalNumber: 4,
    patternCode: "concept_difficulty",
    blocks: [
      {
        type: "cols",
        items: [
          { title: "বাদ দেওয়া পছন্দ", tone: "grey", text: "গলজি বস্তু ক্ষরণ কাজে যুক্ত, ATP তৈরি করে না।" },
          { title: "চূড়ান্ত ভুল", tone: "red", text: "নিউক্লিয়াস জিন নিয়ন্ত্রণ করে।" },
          { title: "সঠিক", tone: "green", text: "মাইটোকন্ড্রিয়া অক্সিডেটিভ ফসফোরাইলেশনে ATP বানায়।" },
        ],
      },
      { type: "rule", label: "মূল তথ্য", text: "কোষের শক্তিঘর বলতে কেবল মাইটোকন্ড্রিয়াকে বোঝায়।" },
    ],
  },
  5: {
    signalNumber: 5,
    patternCode: "exam_strategy",
    blocks: [
      { type: "rule", label: "মনে রাখার ছন্দ", text: "সাই-অক্ষ, মট-প্রা, সূ-ভি।" },
      {
        type: "list",
        label: "ছন্দটির মূল তথ্য",
        items: ["জবা (Malvaceae) — অক্ষীয় অমরাবিন্যাস", "মটরশুঁটি — প্রান্তীয় অমরাবিন্যাস"],
      },
    ],
  },
  6: {
    signalNumber: 6,
    patternCode: "knowledge_gap",
    blocks: [
      { type: "chain", steps: ["লেপ্টোটিন", "জাইগোটিন", "প্যাকাইটিন", "ডিপ্লোটিন"], keyIndex: 2 },
      {
        type: "cols",
        items: [
          { title: "তুমি বেছে নিয়েছ", tone: "red", text: "জাইগোটিনে কেবল সিন্যাপসিস হয়।" },
          { title: "সঠিক", tone: "green", text: "প্যাকাইটিনে ক্রসিং ওভার সম্পন্ন হয়।" },
        ],
      },
      { type: "rule", label: "মনে রাখো", text: "প্যাকেটে অংশ বিনিময় অর্থাৎ প্যাকাইটিনে ক্রসিং ওভার।" },
    ],
  },
  7: {
    signalNumber: 7,
    patternCode: "knowledge_gap",
    blocks: [
      {
        type: "list",
        label: "অবশ্যই জানো",
        items: [
          "C3 চক্রে প্রথম কার্বন গ্রাহক RuBP।",
          "C3 চক্রে প্রথম স্থায়ী যৌগ ৩-PGA।",
          "C4 চক্রে প্রথম গ্রাহক PEP (প্রায়ই RuBP-এর সাথে গুলিয়ে যায়)।",
        ],
      },
    ],
  },
  8: {
    signalNumber: 8,
    patternCode: "confident_wrong",
    blocks: [
      { type: "rule", label: "কেন ভুল মনে হয়", text: "জাইগোটিনে ক্রোমোজোম জোড় বাঁধে বলে অনেকে ক্রসিং ওভার মনে করে।" },
      {
        type: "table",
        head: ["বৈশিষ্ট্য", "জাইগোটিন", "প্যাকাইটিন"],
        rows: [
          ["মূল ঘটনা", "সিন্যাপসিস ঘটে", "ক্রসিং ওভার ঘটে"],
          ["গঠন", "বাইভ্যালেন্ট তৈরি", "কায়াজমা সৃষ্টি"],
        ],
      },
      { type: "rule", label: "সঠিক নিয়ম", text: "জোড় বাঁধলে জাইগোটিন, অংশ বদলালে প্যাকাইটিন।" },
    ],
  },
  9: {
    signalNumber: 9,
    patternCode: "mastery_challenge",
    blocks: [
      {
        type: "qa",
        q: "সিন্যাপটোনেমাল কমপ্লেক্স মিয়োসিসের কোন উপদশায় গঠিত হয় এবং কোন দশায় বিলুপ্ত হয়?",
        a: "জাইগোটিনে গঠিত হয় এবং ডিপ্লোটিনে বিলুপ্ত হয়।",
      },
    ],
  },
  10: {
    signalNumber: 10,
    patternCode: "concept_difficulty",
    blocks: [
      {
        type: "cols",
        items: [
          { title: "আগের পরীক্ষা · সঠিক", tone: "grey", text: "শক্তিঘর কোনটি? — উত্তর: মাইটোকন্ড্রিয়া" },
          { title: "রিটেক · ভুল", tone: "red", text: "ETS কোথায় ঘটে? — ভুল উত্তর: রাইবোজোম" },
        ],
      },
      { type: "rule", label: "মূল ধারণা", text: "শক্তি উৎপাদন ও ETS উভয়ই মাইটোকন্ড্রিয়ার কাজ।" },
      {
        type: "list",
        label: "একই ধারণা যেভাবে আসতে পারে",
        items: [
          "অক্সিডেটিভ ফসফোরাইলেশন কোন অঙ্গাণুতে হয়?",
          "কোষের কোন অঙ্গাণুর কৃষ্টিতে ATP সিন্থেজ থাকে?",
          "সর্বাধিক ATP কোন কোষীয় অঙ্গাণু তৈরি করে?",
        ],
      },
    ],
  },
};

describe("All 10 Pattern Note Zod Schemas", () => {
  (Object.keys(VALID_NOTES_BY_SIGNAL) as unknown as SignalNumber[]).forEach((sigKey) => {
    const sig = Number(sigKey) as SignalNumber;

    it(`Signal ${sig}: accepts valid note structure`, () => {
      const res = validatePatternNote(sig, VALID_NOTES_BY_SIGNAL[sig]);
      expect(res.ok).toBe(true);
    });
  });

  it("rejects missing block or wrong block order", () => {
    const missingBlock = {
      signalNumber: 1,
      patternCode: "slow_recall",
      blocks: [
        { type: "rule", label: "কোথায় ঘটে", text: "মাইটোকন্ড্রিয়াতে ঘটে।" },
      ],
    };
    expect(validatePatternNote(1, missingBlock).ok).toBe(false);

    const wrongOrder = {
      signalNumber: 8,
      patternCode: "confident_wrong",
      blocks: [
        {
          type: "table",
          head: ["বৈশিষ্ট্য", "জাইগোটিন", "প্যাকাইটিন"],
          rows: [
            ["মূল ঘটনা", "সিন্যাপসিস", "ক্রসিং ওভার"],
            ["গঠন", "বাইভ্যালেন্ট", "কায়াজমা"],
          ],
        },
        { type: "rule", label: "কেন ভুল মনে হয়", text: "কারণ..." },
        { type: "rule", label: "সঠিক নিয়ম", text: "নিয়ম..." },
      ],
    };
    expect(validatePatternNote(8, wrongOrder).ok).toBe(false);
  });

  it("rejects missing green marker or wrong column count", () => {
    const noGreen = {
      signalNumber: 2,
      patternCode: "concept_difficulty",
      blocks: [
        {
          type: "cols",
          items: [
            { title: "তুমি বেছে নিয়েছ", tone: "red", text: "ভুল" },
            { title: "সঠিক", tone: "blue", text: "এখানে সবুজ নেই" },
          ],
        },
        { type: "list", label: "তালিকা", items: ["১", "২"] },
      ],
    };
    expect(validatePatternNote(2, noGreen).ok).toBe(false);

    const wrongColsCount = {
      signalNumber: 4,
      patternCode: "concept_difficulty",
      blocks: [
        {
          type: "cols",
          items: [
            { title: "চূড়ান্ত ভুল", tone: "red", text: "ভুল" },
            { title: "সঠিক", tone: "green", text: "সঠিক" },
          ],
        },
        { type: "rule", label: "মূল তথ্য", text: "তথ্য" },
      ],
    };
    expect(validatePatternNote(4, wrongColsCount).ok).toBe(false);
  });

  it("rejects forbidden words (time, minutes, schedule, drill, Bangla equivalents)", () => {
    const withTime = {
      signalNumber: 9,
      patternCode: "mastery_challenge",
      blocks: [
        { type: "qa", q: "কোন ধাপ?", a: "উত্তরটি 2 minutes এর মধ্যে লিখতে হবে।" },
      ],
    };
    expect(validatePatternNote(9, withTime).ok).toBe(false);

    const withSchedule = {
      signalNumber: 7,
      patternCode: "knowledge_gap",
      blocks: [
        {
          type: "list",
          label: "অবশ্যই জানো",
          items: ["তথ্য ১", "তথ্য ২", "প্রতিদিন schedule মেনে পড়বে"],
        },
      ],
    };
    expect(validatePatternNote(7, withSchedule).ok).toBe(false);

    const withDrill = {
      signalNumber: 5,
      patternCode: "exam_strategy",
      blocks: [
        { type: "rule", label: "মনে রাখার ছন্দ", text: "প্রতিদিন এই drill অনুশীলন করো।" },
        { type: "list", label: "তালিকা", items: ["১", "২"] },
      ],
    };
    expect(validatePatternNote(5, withDrill).ok).toBe(false);

    const withEnglishTime = {
      signalNumber: 9,
      patternCode: "mastery_challenge",
      blocks: [
        { type: "qa", q: "Save time on this topic?", a: "Yes, use the rule." },
      ],
    };
    expect(validatePatternNote(9, withEnglishTime).ok).toBe(false);
  });
});
