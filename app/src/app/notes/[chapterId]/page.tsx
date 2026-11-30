"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { StudentShell } from "@/components/StudentShell";
import { ExamNotesView } from "@/features/notes/ExamNotesView";

function NotesPageInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const chapterId = parseInt(String(params.chapterId || "1"), 10);
  const queryExamId = searchParams.get("examId");

  return (
    <StudentShell>
      <ExamNotesView chapterId={chapterId} initialExamId={queryExamId} />
    </StudentShell>
  );
}

export default function NotesPage() {
  return (
    <Suspense
      fallback={
        <StudentShell>
          <div className="py-12 text-center">
            <p className="text-sm text-ink/70 bn-text">নোট লোড হচ্ছে...</p>
          </div>
        </StudentShell>
      }
    >
      <NotesPageInner />
    </Suspense>
  );
}
