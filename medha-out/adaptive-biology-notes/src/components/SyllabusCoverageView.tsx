import { BookOpen } from 'lucide-react';
import { toBanglaNumber } from '../engine/dnaAnalyzer';
import type { AdaptiveNote, BiologyPaper } from '../types/adaptiveNotes';

interface SyllabusCoverageViewProps {
  notes: AdaptiveNote[];
  onFilterByChapter: (paper: BiologyPaper, chapter: string) => void;
}

const NCTB_SYLLABUS: { paper: BiologyPaper; chapters: string[] }[] = [
  {
    paper: '১ম পত্র',
    chapters: [
      'অধ্যায় ১: কোষ ও এর গঠন',
      'অধ্যায় ২: কোষ বিভাজন',
      'অধ্যায় ৩: কোষ রসায়ন',
      'অধ্যায় ৪: অণুজীব',
      'অধ্যায় ৫: শৈবাল ও ছত্রাক',
      'অধ্যায় ৬: ব্রায়োফাইটা ও টেরিডোফাইটা',
      'অধ্যায় ৭: নগ্নবীজী ও আবৃতবীজী উদ্ভিদ',
      'অধ্যায় ৮: টিস্যু ও টিস্যুতন্ত্র',
      'অধ্যায় ৯: উদ্ভিদ শারীরতত্ত্ব',
      'অধ্যায় ১০: উদ্ভিদ প্রজনন',
      'অধ্যায় ১১: জীবপ্রযুক্তি',
      'অধ্যায় ১২: জীবের পরিবেশ, বিস্তার ও সংরক্ষণ',
    ],
  },
  {
    paper: '২য় পত্র',
    chapters: [
      'অধ্যায় ১: প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস',
      'অধ্যায় ২: প্রাণীর পরিচিতি',
      'অধ্যায় ৩: পরিপাক ও শোষণ',
      'অধ্যায় ৪: রক্ত ও সংবহন',
      'অধ্যায় ৫: শ্বসন ও শ্বাসক্রিয়া',
      'অধ্যায় ৬: বর্জ্য ও নিষ্কাশন',
      'অধ্যায় ৭: চলন ও অঙ্গচালনা',
      'অধ্যায় ৮: সমন্বয় ও নিয়ন্ত্রণ',
      'অধ্যায় ৯: মানব জীবনের ধারাবাহিকতা',
      'অধ্যায় ১০: মানবদেহের প্রতিরক্ষা',
      'অধ্যায় ১১: জিনতত্ত্ব ও বিবর্তন',
      'অধ্যায় ১২: প্রাণীর আচরণ',
    ],
  },
];

export function SyllabusCoverageView({ notes, onFilterByChapter }: SyllabusCoverageViewProps) {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="font-serif text-2xl font-bold text-slate-900">
          NCTB এইচএসসি জীববিজ্ঞান সিলেবাস কাভারেজ
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          জীববিজ্ঞান ১ম ও ২য় পত্রের কোন অধ্যায়ে তোমার Exam DNA অনুযায়ী অ্যাডাপ্টিভ নোট তৈরি হয়েছে তা দেখে নাও।
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {NCTB_SYLLABUS.map((section) => (
          <section
            key={section.paper}
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 bg-[#F7F9F8] flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-teal-800" aria-hidden="true" />
                জীববিজ্ঞান {section.paper}
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                মোট অধ্যায়: {toBanglaNumber(section.chapters.length)}টি
              </span>
            </div>

            <div className="divide-y divide-slate-200">
              {section.chapters.map((chapter) => {
                const chapterNotes = notes.filter(
                  (n) => n.paper === section.paper && n.chapter === chapter
                );
                const hasNotes = chapterNotes.length > 0;

                return (
                  <div
                    key={chapter}
                    className="px-6 py-3.5 flex items-center justify-between gap-4"
                  >
                    <span
                      className={`text-sm ${
                        hasNotes ? 'font-medium text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {chapter}
                    </span>

                    {hasNotes ? (
                      <button
                        type="button"
                        onClick={() => onFilterByChapter(section.paper, chapter)}
                        className="text-xs font-medium text-teal-800 hover:text-teal-950 underline-offset-2 hover:underline whitespace-nowrap shrink-0"
                      >
                        {toBanglaNumber(chapterNotes.length)}টি নোট দেখো
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                        নোট প্রয়োজন হয়নি
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
