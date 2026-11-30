import { Chapter } from "./types";
import { NCTB_CHAPTERS } from "./nctbSyllabus";

export const CHAPTERS: Chapter[] = NCTB_CHAPTERS.map((ch) => ({
  id: ch.id,
  paper: ch.paperCode,
  chapterNo: ch.chapterNo,
  nameBn: ch.nameBn,
  nameEn: ch.nameEn,
  subject: ch.subject,
  highYieldWeight: ch.highYieldWeight,
}));

export function getChapterById(id: number): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

export function getChaptersByPaper(paper: "1st_paper" | "2nd_paper"): Chapter[] {
  return CHAPTERS.filter((c) => c.paper === paper);
}
