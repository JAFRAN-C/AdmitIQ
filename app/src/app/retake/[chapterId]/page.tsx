import { notFound } from "next/navigation";
import { getChapterById } from "@/content/chapters";
import { getQuestionsByChapterId, QUESTIONS_BANK } from "@/content/questionsBank";
import { ExamRunner } from "@/features/exam/components/ExamRunner";
import { StudentShell } from "@/components/StudentShell";

interface RetakePageProps {
  params: Promise<{ chapterId: string }>;
}

export default async function RetakePage({ params }: RetakePageProps) {
  const { chapterId } = await params;
  const chId = parseInt(chapterId, 10);
  const chapter = getChapterById(chId);

  if (!chapter) {
    notFound();
  }

  // Load questions for adaptive retake
  const chapterQuestions = getQuestionsByChapterId(chId);
  const retakeQuestions =
    chapterQuestions.length >= 3
      ? chapterQuestions.slice(0, 5)
      : QUESTIONS_BANK.slice(0, 5);

  return (
    <StudentShell>
      <div className="py-4 sm:py-6 space-y-4">
        <div className="space-y-1">
          <span className="text-xs font-mono text-accent font-semibold uppercase">
            স্মার্ট রিটেক (আবার চেষ্টা)
          </span>
          <h1 className="text-lg sm:text-xl font-bold font-heading text-ink">
            {chapter.nameBn} - অ্যাডাপটিভ পরীক্ষা
          </h1>
          <p className="text-xs text-ink/70 bn-text">
            তোমার দ্বিধা হওয়া অপশন ও ফাঁদ প্রশ্নগুলোর ওপর ভিত্তি করে তৈরি।
          </p>
        </div>

        <ExamRunner
          examId={`retake_${chapter.id}_${Date.now()}`}
          chapterId={chapter.id}
          chapterNameBn={chapter.nameBn}
          questions={retakeQuestions}
          durationMinutes={Math.max(3, Math.ceil(retakeQuestions.length * 0.75))}
        />
      </div>
    </StudentShell>
  );
}
