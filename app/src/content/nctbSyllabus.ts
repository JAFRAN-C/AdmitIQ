export interface NctbChapter {
  id: number;
  paperCode: "1st_paper" | "2nd_paper";
  chapterNo: number;
  nameBn: string;
  nameEn: string;
  subject: "botany" | "zoology";
  highYieldWeight: number;
  minApprovedRequired: number;
}

export const NCTB_CHAPTERS: NctbChapter[] = [
  // ─── 1st Paper - Botany (উদ্ভিদবিজ্ঞান - ১২টি অধ্যায়) ───
  { id: 1, paperCode: "1st_paper", chapterNo: 1, nameBn: "কোষ ও এর গঠন", nameEn: "Cell & Its Structure", subject: "botany", highYieldWeight: 1.3, minApprovedRequired: 30 },
  { id: 2, paperCode: "1st_paper", chapterNo: 2, nameBn: "কোষ বিভাজন", nameEn: "Cell Division", subject: "botany", highYieldWeight: 1.2, minApprovedRequired: 30 },
  { id: 3, paperCode: "1st_paper", chapterNo: 3, nameBn: "কোষ রসায়ন", nameEn: "Cell Chemistry", subject: "botany", highYieldWeight: 1.1, minApprovedRequired: 30 },
  { id: 4, paperCode: "1st_paper", chapterNo: 4, nameBn: "অণুজীব", nameEn: "Microorganisms", subject: "botany", highYieldWeight: 1.3, minApprovedRequired: 30 },
  { id: 5, paperCode: "1st_paper", chapterNo: 5, nameBn: "শৈবাল ও ছত্রাক", nameEn: "Algae & Fungi", subject: "botany", highYieldWeight: 1.0, minApprovedRequired: 30 },
  { id: 6, paperCode: "1st_paper", chapterNo: 6, nameBn: "ব্রায়োফাইটা ও টেরিডোফাইটা", nameEn: "Bryophyta & Pteridophyta", subject: "botany", highYieldWeight: 1.0, minApprovedRequired: 30 },
  { id: 7, paperCode: "1st_paper", chapterNo: 7, nameBn: "নগ্নবীজী ও আবৃতবীজী উদ্ভিদ", nameEn: "Gymnosperms & Angiosperms", subject: "botany", highYieldWeight: 1.15, minApprovedRequired: 30 },
  { id: 8, paperCode: "1st_paper", chapterNo: 8, nameBn: "টিস্যু ও টিস্যুতন্ত্র", nameEn: "Tissue & Tissue Systems", subject: "botany", highYieldWeight: 1.15, minApprovedRequired: 30 },
  { id: 9, paperCode: "1st_paper", chapterNo: 9, nameBn: "উদ্ভিদ শারীরতত্ত্ব", nameEn: "Plant Physiology", subject: "botany", highYieldWeight: 1.35, minApprovedRequired: 30 },
  { id: 10, paperCode: "1st_paper", chapterNo: 10, nameBn: "উদ্ভিদ প্রজনন", nameEn: "Plant Reproduction", subject: "botany", highYieldWeight: 1.0, minApprovedRequired: 30 },
  { id: 11, paperCode: "1st_paper", chapterNo: 11, nameBn: "জীবপ্রযুক্তি", nameEn: "Biotechnology", subject: "botany", highYieldWeight: 1.25, minApprovedRequired: 30 },
  { id: 12, paperCode: "1st_paper", chapterNo: 12, nameBn: "জীবের পরিবেশ, বিস্তার ও সংরক্ষণ", nameEn: "Ecosystem & Conservation", subject: "botany", highYieldWeight: 1.0, minApprovedRequired: 30 },

  // ─── 2nd Paper - Zoology (প্রাণিবিজ্ঞান - ১২টি অধ্যায়) ───
  { id: 13, paperCode: "2nd_paper", chapterNo: 1, nameBn: "প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস", nameEn: "Animal Diversity & Classification", subject: "zoology", highYieldWeight: 1.25, minApprovedRequired: 30 },
  { id: 14, paperCode: "2nd_paper", chapterNo: 2, nameBn: "প্রাণীর পরিচিতি (হাইড্রা, রুই মাছ, ঘাসফড়িং)", nameEn: "Animal Identification", subject: "zoology", highYieldWeight: 1.3, minApprovedRequired: 30 },
  { id: 15, paperCode: "2nd_paper", chapterNo: 3, nameBn: "মানব শারীরতত্ত্ব: পরিপাক ও শোষণ", nameEn: "Digestion & Absorption", subject: "zoology", highYieldWeight: 1.35, minApprovedRequired: 30 },
  { id: 16, paperCode: "2nd_paper", chapterNo: 4, nameBn: "মানব শারীরতত্ত্ব: রক্ত ও সংবহন", nameEn: "Blood & Circulation", subject: "zoology", highYieldWeight: 1.35, minApprovedRequired: 30 },
  { id: 17, paperCode: "2nd_paper", chapterNo: 5, nameBn: "মানব শারীরতত্ত্ব: শ্বাসক্রিয়া ও শ্বসন", nameEn: "Respiration", subject: "zoology", highYieldWeight: 1.15, minApprovedRequired: 30 },
  { id: 18, paperCode: "2nd_paper", chapterNo: 6, nameBn: "মানব শারীরতত্ত্ব: বর্জ্য ও নিষ্কাশন", nameEn: "Excretion", subject: "zoology", highYieldWeight: 1.15, minApprovedRequired: 30 },
  { id: 19, paperCode: "2nd_paper", chapterNo: 7, nameBn: "মানব শারীরতত্ত্ব: চলন ও অঙ্গচালনা", nameEn: "Locomotion & Movement", subject: "zoology", highYieldWeight: 1.1, minApprovedRequired: 30 },
  { id: 20, paperCode: "2nd_paper", chapterNo: 8, nameBn: "মানব শারীরতত্ত্ব: সমন্বয় ও নিয়ন্ত্রণ", nameEn: "Coordination & Control", subject: "zoology", highYieldWeight: 1.25, minApprovedRequired: 30 },
  { id: 21, paperCode: "2nd_paper", chapterNo: 9, nameBn: "মানব জীবনের ধারাবাহিকতা", nameEn: "Human Continuity & Reproduction", subject: "zoology", highYieldWeight: 1.2, minApprovedRequired: 30 },
  { id: 22, paperCode: "2nd_paper", chapterNo: 10, nameBn: "মানবদেহের প্রতিরক্ষা (রোগ প্রতিরোধ)", nameEn: "Human Immunity & Defense", subject: "zoology", highYieldWeight: 1.25, minApprovedRequired: 30 },
  { id: 23, paperCode: "2nd_paper", chapterNo: 11, nameBn: "জিনতত্ত্ব ও বিবর্তন", nameEn: "Genetics & Evolution", subject: "zoology", highYieldWeight: 1.35, minApprovedRequired: 30 },
  { id: 24, paperCode: "2nd_paper", chapterNo: 12, nameBn: "প্রাণীর আচরণ", nameEn: "Animal Behavior", subject: "zoology", highYieldWeight: 1.0, minApprovedRequired: 30 },
];

export function getNctbChapterById(id: number): NctbChapter | undefined {
  return NCTB_CHAPTERS.find((c) => c.id === id);
}

export function getNctbChaptersByPaper(paper: "1st_paper" | "2nd_paper"): NctbChapter[] {
  return NCTB_CHAPTERS.filter((c) => c.paperCode === paper);
}
