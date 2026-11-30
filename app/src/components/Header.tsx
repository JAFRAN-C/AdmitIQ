"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Home, BarChart2, Settings, LogIn, User } from "lucide-react";
import { AUTH_CHANGE_EVENT, AuthSession, getAuthSession } from "@/lib/authStore";

export function Header() {
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    const sync = () => setSession(getAuthSession());
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, sync);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-ground/90 backdrop-blur-md border-b border-surface-border w-full">
      <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between sm:max-w-xl md:max-w-3xl">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-heading font-bold text-xl tracking-tight text-ink group-hover:text-accent transition-colors">
            Admit<span className="text-accent">IQ</span>
          </span>
          <span className="text-[11px] font-mono uppercase bg-accent-light text-accent px-1.5 py-0.5 rounded font-medium border border-accent/20">
            MBBS 2026
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/"
            className="p-2 rounded-lg text-ink/70 hover:text-ink hover:bg-surface-muted transition-colors flex items-center gap-1 text-sm font-medium"
            title="হোম"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">হোম</span>
          </Link>
          <Link
            href="/chapters"
            className="p-2 rounded-lg text-ink/70 hover:text-ink hover:bg-surface-muted transition-colors flex items-center gap-1 text-sm font-medium"
            title="অধ্যায়"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">অধ্যায়</span>
          </Link>
          <Link
            href="/progress"
            className="p-2 rounded-lg text-ink/70 hover:text-ink hover:bg-surface-muted transition-colors flex items-center gap-1 text-sm font-medium"
            title="অগ্রগতি"
          >
            <BarChart2 className="w-4 h-4" />
            <span className="hidden sm:inline">অগ্রগতি</span>
          </Link>
          {session ? (
            <Link
              href="/settings"
              className="px-2 py-1.5 rounded-lg bg-accent-light/60 text-accent hover:bg-accent-light transition-colors flex items-center gap-1 text-xs font-semibold"
              title={session.email}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline max-w-[90px] truncate">
                {session.isDemo ? "ডেমো" : session.name}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-2.5 py-1.5 rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors flex items-center gap-1 text-xs font-semibold"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>লগইন</span>
            </Link>
          )}
          <Link
            href="/settings"
            className="p-2 rounded-lg text-ink/70 hover:text-ink hover:bg-surface-muted transition-colors"
            title="সেটিংস"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
