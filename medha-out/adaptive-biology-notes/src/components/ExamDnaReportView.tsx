import { ArrowRight } from 'lucide-react';
import {
  detectPatternsFromSignal,
  toBanglaNumber,
} from '../engine/dnaAnalyzer';
import type {
  AdaptiveNote,
  AuthenticatedStudentUser,
  StudentExamProfile,
} from '../types/adaptiveNotes';

interface ExamDnaReportViewProps {
  user: AuthenticatedStudentUser;
  examProfile: StudentExamProfile;
  generatedNotes: AdaptiveNote[];
  onOpenNote: (noteId: string) => void;
}

export function ExamDnaReportView({
  user,
  examProfile,
  generatedNotes,
  onOpenNote,
}: ExamDnaReportViewProps) {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="font-serif text-2xl font-bold text-slate-900">
              Exam DNA বিশ্লেষণ
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {examProfile.examName} · তারিখ: {examProfile.examDate} · {user.institution}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-slate-500">প্রাপ্ত নম্বর</p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {toBanglaNumber(examProfile.overallScore)} / {toBanglaNumber(examProfile.maxScore)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">গড় উত্তর সময়</p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                {toBanglaNumber(examProfile.avgTimePerQuestionSec)} সেকেন্ড
              </p>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-700 mt-4 leading-relaxed">
          AdmitIQ প্রতিটি অধ্যায়ে তোমার উত্তর দেওয়ার সময়, প্রথম ও চূড়ান্ত অপশন পরিবর্তন, প্রশ্ন ছেড়ে দেওয়ার হার এবং পুনরাবৃত্তি ভুল বিশ্লেষণ করে কেবল প্রয়োজনীয় ব্যক্তিগত নোট তৈরি করে।
        </p>
      </section>

      {/* Topic-wise Exam DNA Signal Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            টপিকভিত্তিক আচরণগত বিশ্লেষণ ও তৈরি হওয়া নোট
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F9F8] border-b border-slate-200 text-xs font-semibold text-slate-700">
                <th scope="col" className="px-5 py-3.5">পত্র ও অধ্যায়</th>
                <th scope="col" className="px-5 py-3.5">টপিক</th>
                <th scope="col" className="px-5 py-3.5 text-right">সঠিকতা</th>
                <th scope="col" className="px-5 py-3.5 text-right">গড় সময়</th>
                <th scope="col" className="px-5 py-3.5 text-right">অপশন বদল</th>
                <th scope="col" className="px-5 py-3.5 text-right">স্কিপ</th>
                <th scope="col" className="px-5 py-3.5 text-right">ব্যক্তিগত নোট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {examProfile.signals.map((signal) => {
                const patterns = detectPatternsFromSignal(signal);
                const matchingNote = generatedNotes.find(
                  (n) => n.chapter === signal.chapter && patterns.includes(n.patternId)
                );

                return (
                  <tr key={signal.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 align-top">
                      <div className="font-medium text-slate-900">{signal.chapter}</div>
                      <div className="text-xs text-slate-500">জীববিজ্ঞান {signal.paper}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-700 align-top">{signal.topic}</td>
                    <td className="px-5 py-4 text-right font-medium tabular-nums text-slate-900 align-top">
                      {toBanglaNumber(signal.accuracyPct)}%
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums text-slate-700 align-top">
                      {toBanglaNumber(signal.avgTimeSec)} সে.
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums text-slate-700 align-top">
                      {toBanglaNumber(signal.firstOptionChanges)}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums text-slate-700 align-top">
                      {toBanglaNumber(signal.skippedCount)}
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      {matchingNote ? (
                        <button
                          type="button"
                          onClick={() => onOpenNote(matchingNote.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0"
                        >
                          নোট পড়ো
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">প্রয়োজন হয়নি</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
