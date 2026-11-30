"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Student session setup
    window.location.href = isSignUp ? "/start" : "/chapters";
  };

  return (
    <StudentShell>
      <div className="py-8 sm:py-12 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-ink">
            {isSignUp ? "নতুন অ্যাকাউন্ট তৈরি করো" : "AdmitIQ-তে লগইন করো"}
          </h1>
          <p className="text-sm text-ink/70 bn-text">
            মেডিকেল ভর্তি পরীক্ষার নির্ভুল আচরণ বিশ্লেষণ ও পারসোনালাইজড স্টাডি নোট
          </p>
        </div>

        <div className="bg-surface-card border border-surface-border rounded-2xl p-6 shadow-sm space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink/80 block">
                  তোমার পুরো নাম
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="যেমন: শ্রেয়া রহমান"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-ground/50 focus:bg-white text-sm outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink/80 block">
                ইমেইল অ্যাড্রেস
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="sreya@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-ground/50 focus:bg-white text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink/80 block">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-ground/50 focus:bg-white text-sm outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm shadow-xs mt-2"
            >
              <span>{isSignUp ? "অ্যাকাউন্ট তৈরি করো" : "প্রবেশ করো"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-ink/70 border-t border-surface-border/60">
            {isSignUp ? (
              <p>
                ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className="text-accent font-semibold hover:underline"
                >
                  লগইন করো
                </button>
              </p>
            ) : (
              <p>
                নতুন শিক্ষার্থী?{" "}
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className="text-accent font-semibold hover:underline"
                >
                  ফ্রি অ্যাকাউন্ট তৈরি করো
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </StudentShell>
  );
}
