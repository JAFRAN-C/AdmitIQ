import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Convert English numbers to Bangla numerals
export function toBanglaNumber(num: number | string): string {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => bnDigits[parseInt(d, 10)]);
}

// Format duration in seconds to "১মিনিট ২০সেকেন্ড" or "৪৫সেকেন্ড"
export function formatDurationBn(ms: number): string {
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) {
    return `${toBanglaNumber(totalSec)} সেকেন্ড`;
  }
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (secs === 0) {
    return `${toBanglaNumber(mins)} মিনিট`;
  }
  return `${toBanglaNumber(mins)} মিনিট ${toBanglaNumber(secs)} সেকেন্ড`;
}

// Format score with sign e.g. "+৮.৫০" or "-০.২৫"
export function formatScoreBn(score: number): string {
  const formatted = score.toFixed(2);
  const bn = toBanglaNumber(formatted);
  return score >= 0 ? `+${bn}` : bn;
}
