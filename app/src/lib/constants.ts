export const APP_NAME = "AdmitIQ";
export const APP_TAGLINE_BN = "মেডিকেল ভর্তি পরীক্ষার স্মার্ট প্রস্তুতি";
export const APP_TAGLINE_EN = "Exams that understand how you think.";

export const DEFAULT_SLOW_THRESHOLD_MS = 6000;
export const NEGATIVE_MARK_PENALTY = 0.25;

export const PATTERN_COLORS = {
  slow: {
    bg: "#FFF9E6",
    border: "#F2A900",
    text: "#B27B00",
    nameBn: "সময় বেশি লাগছে",
  },
  switched: {
    bg: "#EBF0FF",
    border: "#2F5BFF",
    text: "#2F5BFF",
    nameBn: "দুই অপশনে গুলিয়ে ফেলো",
  },
  danger: {
    bg: "#FEECEB",
    border: "#E5322D",
    text: "#C8261F",
    nameBn: "ভুল ধারণা (খুব নিশ্চিত, কিন্তু ভুল)",
  },
  skipped: {
    bg: "#F4F5F7",
    border: "#A0A5B5",
    text: "#6B7280",
    nameBn: "বাদ দিয়েছ",
  },
  mastered: {
    bg: "#F3F4F6",
    border: "#D9DCE3",
    text: "#4B5563",
    nameBn: "একদম ঠিক ও দ্রুত",
  },
} as const;

export const MEDICAL_COLLEGES = [
  "Dhaka Medical College (DMC)",
  "Sir Salimullah Medical College (SSMC)",
  "Shaheed Suhrawardy Medical College (ShSMC)",
  "Mymensingh Medical College (MMC)",
  "Chittagong Medical College (CMC)",
  "Rajshahi Medical College (RMC)",
  "Sylhet MAG Osmani Medical College (SOMC)",
  "Sher-e-Bangla Medical College (SBMC)",
  "Rangpur Medical College (RpMC)",
] as const;
