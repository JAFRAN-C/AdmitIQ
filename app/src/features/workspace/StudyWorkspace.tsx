"use client";

import { useEffect, useState } from "react";
import { getChapterById } from "@/content/chapters";
import { getQuestionsByChapterId, QUESTIONS_BANK } from "@/content/questionsBank";
import { StoredExam } from "@/lib/examStore";
import {
  AUTH_CHANGE_EVENT,
  AuthSession,
  getAuthSession,
  signOutUser,
} from "@/lib/authStore";
import { ExamRunner } from "@/features/exam/components/ExamRunner";
import { ExamReviewView } from "@/features/review/ExamReviewView";
import { ExamNotesView } from "@/features/notes/ExamNotesView";
import { RetakeRunnerView } from "@/features/retake/RetakeRunnerView";
import { AuthPanel } from "@/features/auth/AuthPanel";
import { ChapterHubSection } from "./ChapterHubSection";
import { ProgressSection } from "./ProgressSection";
import { AboutOverviewSection } from "./AboutOverviewSection";
import { WorkspaceHeader, WorkspaceTab } from "./WorkspaceHeader";
import { ArrowLeft } from "lucide-react";

type ActiveFlow =
  | { mode: "exam"; chapterId: number; examId: string }
  | { mode: "report"; exam: StoredExam }
  | { mode: "notes"; chapterId: number; examId: string }
  | { mode: "retake"; chapterId: number; sourceExamId: string | null };

type PendingIntent =
  | { type: "tab"; tab: WorkspaceTab }
  | { type: "exam"; chapterId: number }
  | null;

export function StudyWorkspace() {
  const [tab, setTab] = useState<WorkspaceTab>("home");
  const [flow, setFlow] = useState<ActiveFlow | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: "signin" | "signup";
    notice: string | null;
  }>({ open: false, mode: "signin", notice: null });
  const [pendingIntent, setPendingIntent] = useState<PendingIntent>(null);

  useEffect(() => {
    const sync = () => setSession(getAuthSession());
    sync();
    setAuthReady(true);
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, sync);
  }, []);

  const promptAuth = (
    mode: "signin" | "signup",
    notice: string | null,
    intent: PendingIntent = null
  ) => {
    setFlow(null);
    setPendingIntent(intent);
    setAuthModal({ open: true, mode, notice });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const launchChapterExam = (chapterId: number) => {
    setAuthModal({ open: false, mode: "signin", notice: null });
    setFlow({
      mode: "exam",
      chapterId,
      examId: `ch_${chapterId}_${Date.now()}`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startChapterExam = (chapterId: number) => {
    if (!getAuthSession()) {
      promptAuth(
        "signin",
        "অধ্যায়ের পরীক্ষা ও AI নোট শুরু করতে লগইন বা ডেমো অ্যাকাউন্ট ব্যবহার করো।",
        { type: "exam", chapterId }
      );
      return;
    }
    launchChapterExam(chapterId);
  };

  const openReport = (exam: StoredExam) => {
    setFlow({ mode: "report", exam });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openNotes = (chapterId: number, examId: string) => {
    setFlow({ mode: "notes", chapterId, examId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startRetake = (chapterId: number, sourceExamId: string | null) => {
    setFlow({ mode: "retake", chapterId, sourceExamId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goTab = (targetTab: WorkspaceTab) => {
    if (targetTab !== "home" && !getAuthSession()) {
      const notice =
        targetTab === "progress"
          ? "তোমার ব্যক্তিগত পরীক্ষার ইতিহাস ও অগ্রগতি দেখতে লগইন করো।"
          : "সব অধ্যায়, পরীক্ষা ও AI নোট ব্যবহার করতে লগইন বা নতুন অ্যাকাউন্ট তৈরি করো।";
      promptAuth("signin", notice, { type: "tab", tab: targetTab });
      return;
    }
    setAuthModal({ open: false, mode: "signin", notice: null });
    setFlow(null);
    setTab(targetTab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAuthSuccess = (nextSession: AuthSession) => {
    setSession(nextSession);
    const intent = pendingIntent;
    setPendingIntent(null);
    setAuthModal({ open: false, mode: "signin", notice: null });

    if (intent?.type === "exam") {
      launchChapterExam(intent.chapterId);
      return;
    }
    if (intent?.type === "tab") {
      setFlow(null);
      setTab(intent.tab);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setFlow(null);
    setTab("chapters");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    signOutUser();
    setSession(null);
    setFlow(null);
    setPendingIntent(null);
    setTab("home");
    setAuthModal({
      open: true,
      mode: "signin",
      notice: "সফলভাবে লগআউট সম্পন্ন হয়েছে। নতুন অ্যাকাউন্ট অথবা ডেমো দিয়ে আবার প্রবেশ করো।",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const userScopeKey = session?.email ?? "guest";

  const mainContainerClass =
    !flow && !authModal.open && tab === "home"
      ? "w-full"
      : !flow && !authModal.open && (tab === "chapters" || tab === "progress")
        ? "w-full px-4 sm:px-8 lg:px-14 py-6"
        : "w-full max-w-4xl mx-auto px-4 sm:px-6 py-5";

  return (
    <div className="min-h-screen bg-ground flex flex-col selection:bg-accent selection:text-white">
      <WorkspaceHeader
        tab={tab}
        hasFlow={Boolean(flow)}
        isAuthOpen={authModal.open}
        session={session}
        authReady={authReady}
        onGoTab={goTab}
        onOpenAuth={(mode) => promptAuth(mode, null)}
        onLogout={handleLogout}
      />

      <main className={`flex-1 ${mainContainerClass}`}>
        {authModal.open ? (
          <AuthPanel
            key={authModal.mode}
            initialMode={authModal.mode}
            notice={authModal.notice}
            onSuccess={handleAuthSuccess}
            onCancel={() => {
              setAuthModal({ open: false, mode: "signin", notice: null });
              setPendingIntent(null);
              setTab("home");
            }}
          />
        ) : (
          <>
            {flow && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-border">
                <button
                  type="button"
                  onClick={() => goTab("chapters")}
                  className="min-h-[44px] px-3 py-1.5 rounded-xl border border-surface-border bg-surface-card hover:bg-surface-muted text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>সব অধ্যায়ে ফিরো</span>
                </button>

                <div className="flex items-center gap-1.5 text-[11px] font-mono">
                  <span className={flow.mode === "exam" ? "font-bold text-accent" : "text-ink/50"}>
                    পরীক্ষা
                  </span>
                  <span className="text-ink/30">→</span>
                  <span className={flow.mode === "report" ? "font-bold text-accent" : "text-ink/50"}>
                    ফলাফল
                  </span>
                  <span className="text-ink/30">→</span>
                  <span className={flow.mode === "notes" ? "font-bold text-accent" : "text-ink/50"}>
                    AI নোট
                  </span>
                  <span className="text-ink/30">→</span>
                  <span className={flow.mode === "retake" ? "font-bold text-accent" : "text-ink/50"}>
                    নোট-রিটেক
                  </span>
                </div>
              </div>
            )}

            {flow?.mode === "exam" && (() => {
              const ch = getChapterById(flow.chapterId) || getChapterById(1)!;
              const qs = getQuestionsByChapterId(ch.id);
              const examQuestions = qs.length > 0 ? qs : QUESTIONS_BANK.slice(0, 5);
              return (
                <div className="space-y-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-mono text-accent font-semibold uppercase">
                      লাইভ পরীক্ষা
                    </span>
                    <h1 className="text-lg sm:text-xl font-bold font-heading text-ink">
                      {ch.nameBn}
                    </h1>
                  </div>

                  <ExamRunner
                    examId={flow.examId}
                    chapterId={ch.id}
                    chapterNameBn={ch.nameBn}
                    questions={examQuestions}
                    durationMinutes={Math.max(3, Math.ceil(examQuestions.length * 0.75))}
                    onComplete={openReport}
                  />
                </div>
              );
            })()}

            {flow?.mode === "report" && (
              <ExamReviewView
                exam={flow.exam}
                onOpenNotes={() => openNotes(flow.exam.chapterId, flow.exam.examId)}
                onStartRetake={() => startRetake(flow.exam.chapterId, flow.exam.examId)}
              />
            )}

            {flow?.mode === "notes" && (
              <ExamNotesView
                chapterId={flow.chapterId}
                initialExamId={flow.examId}
                onBackToReport={openReport}
                onStartRetake={(ex) => startRetake(ex.chapterId, ex.examId)}
                onStartChapterExam={() => goTab("chapters")}
              />
            )}

            {flow?.mode === "retake" && (
              <RetakeRunnerView
                chapterId={flow.chapterId}
                sourceExamId={flow.sourceExamId}
                onComplete={openReport}
              />
            )}

            {!flow && tab === "home" && (
              <AboutOverviewSection
                onGoToChapters={() => goTab("chapters")}
                onSelectChapter={startChapterExam}
              />
            )}

            {!flow && tab === "chapters" && (
              <ChapterHubSection
                key={`chapters_${userScopeKey}`}
                onStartExam={startChapterExam}
                onOpenReport={openReport}
                onOpenNotes={openNotes}
                onStartRetake={startRetake}
              />
            )}

            {!flow && tab === "progress" && (
              <ProgressSection
                key={`progress_${userScopeKey}`}
                onOpenReport={openReport}
                onOpenNotes={openNotes}
                onStartRetake={startRetake}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
