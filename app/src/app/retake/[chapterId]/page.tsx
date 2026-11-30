"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { StudentShell } from "@/components/StudentShell";
import { RetakeRunnerView } from "@/features/retake/RetakeRunnerView";

function RetakePageInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const chId = parseInt(String(params.chapterId || "1"), 10);
  const sourceExamId = searchParams.get("examId");

  return (
    <StudentShell>
      <div className="py-4 sm:py-6">
        <RetakeRunnerView chapterId={chId} sourceExamId={sourceExamId} />
      </div>
    </StudentShell>
  );
}

export default function RetakePage() {
  return (
    <Suspense
      fallback={
        <StudentShell>
          <div className="py-12 text-center">
            <p className="text-sm text-ink/70 bn-text">রিটেক পরীক্ষা প্রস্তুত হচ্ছে...</p>
          </div>
        </StudentShell>
      }
    >
      <RetakePageInner />
    </Suspense>
  );
}
