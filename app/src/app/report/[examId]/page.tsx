"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getExamById, StoredExam } from "@/lib/examStore";
import { StudentShell } from "@/components/StudentShell";
import { ExamReviewView } from "@/features/review/ExamReviewView";

export default function ReportPage() {
  const params = useParams();
  const examId = String(params.examId || "");

  const [exam, setExam] = useState<StoredExam | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setExam(getExamById(examId));
    setLoaded(true);
  }, [examId]);

  if (!loaded) {
    return (
      <StudentShell>
        <div className="py-12 text-center">
          <p className="text-sm text-ink/70 bn-text">ফলাফল লোড হচ্ছে...</p>
        </div>
      </StudentShell>
    );
  }

  if (!exam || exam.attempts.length === 0) {
    return (
      <StudentShell>
        <div className="py-12 text-center space-y-4">
          <p className="text-sm text-ink/70 bn-text">
            এই পরীক্ষার সংরক্ষিত তথ্য পাওয়া যায়নি।
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-medium"
          >
            হোমে ফিরে যাও
          </Link>
        </div>
      </StudentShell>
    );
  }

  return (
    <StudentShell>
      <ExamReviewView exam={exam} />
    </StudentShell>
  );
}
