import { notFound } from "next/navigation";
import { getChapterById } from "@/content/chapters";
import { getQuestionsByChapterId, QUESTIONS_BANK } from "@/content/questionsBank";
import { ExamRunner } from "@/features/exam/components/ExamRunner";
import { StudentShell } from "@/components/StudentShell";

interface ExamPageProps {
  params: Promise<{ examId: string }>;
  searchParams: Promise<{ chapterId?: string }>;
}

export default async function ExamPage({ params, searchParams }: ExamPageProps) {
  const { examId } = await params;
  const { chapterId } = await searchParams;

  const resolvedChId = chapterId ? parseInt(chapterId, 10) : 1;
  const chapter = getChapterById(resolvedChId) || getChapterById(1);

  if (!chapter) {
    notFound();
  }

  let questions = getQuestionsByChapterId(chapter.id);
  if (questions.length === 0) {
    questions = QUESTIONS_BANK.slice(0, 5);
  }

  return (
    <StudentShell>
      <div className="py-4 sm:py-6 space-y-4">
        <div className="space-y-0.5">
          <span className="text-xs font-mono text-accent font-semibold uppercase">
            লাইভ পরীক্ষা
          </span>
          <h1 className="text-lg sm:text-xl font-bold font-heading text-ink">
            {chapter.nameBn}
          </h1>
        </div>

        <ExamRunner
          examId={examId}
          chapterId={chapter.id}
          chapterNameBn={chapter.nameBn}
          questions={questions}
          durationMinutes={Math.max(3, Math.ceil(questions.length * 0.75))}
        />
      </div>
    </StudentShell>
  );
}
