"use client";

import { ArrowLeft, BarChart2, BookOpen, Home, LogIn, LogOut, User, UserPlus } from "lucide-react";
import { AuthSession } from "@/lib/authStore";

export type WorkspaceTab = "home" | "chapters" | "progress";
export type ActiveFlowMode = "exam" | "report" | "notes" | "retake";

const FLOW_STEPS: Array<{ mode: ActiveFlowMode; label: string }> = [
  { mode: "exam", label: "পরীক্ষা" },
  { mode: "report", label: "ফলাফল" },
  { mode: "notes", label: "AI নোট" },
  { mode: "retake", label: "নোট-রিটেক" },
];

export function ActiveFlowBar({
  activeMode,
  onBack,
}: {
  activeMode: ActiveFlowMode;
  onBack: () => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-surface-border">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] px-3 py-1.5 rounded-xl border border-surface-border bg-surface-card hover:bg-surface-muted text-xs font-semibold text-ink inline-flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>সব অধ্যায়ে ফিরো</span>
      </button>

      <div className="flex items-center gap-1.5 text-[11px] font-mono">
        {FLOW_STEPS.map((step, idx) => (
          <span key={step.mode} className="inline-flex items-center gap-1.5">
            {idx > 0 && <span className="text-ink/30">→</span>}
            <span className={activeMode === step.mode ? "font-bold text-accent" : "text-ink/50"}>
              {step.label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

interface WorkspaceHeaderProps {
  tab: WorkspaceTab;
  hasFlow: boolean;
  isAuthOpen: boolean;
  session: AuthSession | null;
  authReady: boolean;
  onGoTab: (tab: WorkspaceTab) => void;
  onOpenAuth: (mode: "signin" | "signup") => void;
  onLogout: () => void;
}

export function WorkspaceHeader({
  tab,
  hasFlow,
  isAuthOpen,
  session,
  authReady,
  onGoTab,
  onOpenAuth,
  onLogout,
}: WorkspaceHeaderProps) {
  const isTabActive = (target: WorkspaceTab) =>
    !hasFlow && !isAuthOpen && tab === target;

  return (
    <header className="sticky top-0 z-50 bg-ground/95 backdrop-blur-md border-b border-surface-border w-full">
      <div className="w-full px-4 sm:px-8 lg:px-14 min-h-16 py-2 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onGoTab("home")}
          className="flex items-center gap-2 text-left min-h-[44px]"
        >
          <span className="font-heading font-bold text-xl tracking-tight text-ink">
            Admit<span className="text-accent">IQ</span>
          </span>
          <span className="hidden sm:inline text-[10px] font-mono uppercase bg-accent-light text-accent px-1.5 py-0.5 rounded font-bold border border-accent/20">
            HSC BIOLOGY
          </span>
        </button>

        <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onGoTab("home")}
            className={`min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
              isTabActive("home")
                ? "bg-ink text-white"
                : "text-ink/75 hover:bg-surface-muted"
            }`}
          >
            <Home className="w-4 h-4" />
            <span>হোম</span>
          </button>

          <button
            type="button"
            onClick={() => onGoTab("chapters")}
            className={`min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
              isTabActive("chapters")
                ? "bg-ink text-white"
                : "text-ink/75 hover:bg-surface-muted"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>অধ্যায় ও পরীক্ষা</span>
          </button>

          <button
            type="button"
            onClick={() => onGoTab("progress")}
            className={`min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
              isTabActive("progress")
                ? "bg-ink text-white"
                : "text-ink/75 hover:bg-surface-muted"
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span className="hidden sm:inline">অগ্রগতি</span>
          </button>

          {authReady && (
            <div className="flex items-center gap-1.5 pl-1 sm:pl-2 border-l border-surface-border">
              {session ? (
                <>
                  <div
                    className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-surface-card border border-surface-border text-xs text-ink/85"
                    title={session.email}
                  >
                    <User className="w-3.5 h-3.5 text-accent" />
                    <span className="font-semibold max-w-[120px] truncate">
                      {session.isDemo ? "ডেমো অ্যাকাউন্ট" : session.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>লগআউট</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth("signin")}
                    className={`min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      isAuthOpen
                        ? "border-accent bg-accent-light text-accent"
                        : "border-surface-border bg-white hover:bg-surface-muted text-ink"
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>লগইন</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth("signup")}
                    className="min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span className="hidden xs:inline">সাইন আপ</span>
                  </button>
                </>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
