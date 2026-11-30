"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MEDICAL_COLLEGES } from "@/lib/constants";
import { AuthSession, getAuthSession, signOutUser } from "@/lib/authStore";
import { Globe, User, LogOut, LogIn, Check } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";

export default function SettingsPage() {
  const router = useRouter();
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [college, setCollege] = useState<string>(MEDICAL_COLLEGES[0]);
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    setSession(getAuthSession());
  }, []);

  const handleLogout = () => {
    signOutUser();
    setSession(null);
    router.push("/login");
  };

  return (
    <StudentShell>
      <div className="space-y-6 pb-12">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-ink">
            সেটিংস ও প্রোফাইল
          </h1>
          <p className="text-sm text-ink/70 bn-text">
            তোমার ভাষা পছন্দ ও লক্ষ্য পরিবর্তন করো
          </p>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-5 space-y-6 shadow-sm">
          {/* Language Selection */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <Globe className="w-4 h-4 text-accent" />
              <span>অ্যাপের ভাষা (Language)</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={`py-2.5 px-4 rounded-xl border flex items-center justify-between transition-all ${
                  lang === "bn"
                    ? "border-accent bg-accent-light text-accent font-semibold"
                    : "border-surface-border bg-ground/50 text-ink/70 hover:bg-white"
                }`}
              >
                <span>বাংলা (প্রধান)</span>
                {lang === "bn" && <Check className="w-4 h-4 text-accent" />}
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`py-2.5 px-4 rounded-xl border flex items-center justify-between transition-all ${
                  lang === "en"
                    ? "border-accent bg-accent-light text-accent font-semibold"
                    : "border-surface-border bg-ground/50 text-ink/70 hover:bg-white"
                }`}
              >
                <span>English</span>
                {lang === "en" && <Check className="w-4 h-4 text-accent" />}
              </button>
            </div>
          </div>

          {/* Target College */}
          <div className="space-y-3 border-t border-surface-border/60 pt-4">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <User className="w-4 h-4 text-accent" />
              <span>টার্গেট মেডিকেল কলেজ</span>
            </label>
            <select
              value={college}
              onChange={(e) => setCollege(e.target.value as (typeof MEDICAL_COLLEGES)[number])}
              className="w-full p-3 rounded-xl border border-surface-border bg-ground/50 focus:bg-white text-sm outline-none"
            >
              {MEDICAL_COLLEGES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Account Info & Logout */}
          <div className="border-t border-surface-border/60 pt-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs text-ink/60 block font-mono">
                {session
                  ? session.isDemo
                    ? "সক্রিয় ডেমো অ্যাকাউন্ট"
                    : `লগইনকৃত শিক্ষার্থী (${session.name})`
                  : "কোনো অ্যাকাউন্ট লগইন করা নেই"}
              </span>
              <span className="text-sm font-semibold text-ink">
                {session ? session.email : "অতিথি মোড"}
              </span>
            </div>

            {session ? (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>লগআউট</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg bg-accent text-white hover:bg-accent-hover text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>লগইন করো</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </StudentShell>
  );
}
