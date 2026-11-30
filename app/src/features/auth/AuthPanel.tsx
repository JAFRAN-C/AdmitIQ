"use client";

import { useState } from "react";
import {
  ArrowRight,
  Copy,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import {
  AuthSession,
  DEMO_ACCOUNT,
  signInWithDemo,
  signInWithEmail,
  signUpWithEmail,
} from "@/lib/authStore";

interface AuthPanelProps {
  notice?: string | null;
  initialMode?: "signin" | "signup";
  onSuccess: (session: AuthSession) => void;
  onCancel?: () => void;
}

export function AuthPanel({
  notice,
  initialMode = "signin",
  onSuccess,
  onCancel,
}: AuthPanelProps) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedDemo, setCopiedDemo] = useState(false);

  const switchMode = (next: "signin" | "signup") => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const res =
      mode === "signup"
        ? signUpWithEmail(name, email, password)
        : signInWithEmail(email, password);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    onSuccess(res.session);
  };

  const handleDemoLogin = () => {
    setError(null);
    const res = signInWithDemo();
    if (res.ok) {
      onSuccess(res.session);
    }
  };

  const handleFillDemo = () => {
    setMode("signin");
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setError(null);
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 1800);
  };

  return (
    <div className="w-full max-w-md mx-auto py-4 sm:py-8 space-y-5">
      <div className="text-center space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-ink">
          {mode === "signup" ? "নতুন অ্যাকাউন্ট তৈরি করো" : "AdmitIQ-তে লগইন করো"}
        </h1>
        <p className="text-sm text-ink/70 bn-text">
          {notice ||
            "তোমার পরীক্ষা, AI নোট ও রিটেক আলাদা অ্যাকাউন্টে নিরাপদে সংরক্ষিত থাকে।"}
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="bg-surface-card border border-surface-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-ground border border-surface-border">
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
              mode === "signin"
                ? "bg-white text-ink shadow-2xs"
                : "text-ink/65 hover:text-ink"
            }`}
          >
            লগইন (Sign In)
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
              mode === "signup"
                ? "bg-white text-ink shadow-2xs"
                : "text-ink/65 hover:text-ink"
            }`}
          >
            নতুন অ্যাকাউন্ট
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 bn-text"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink/80 block">
                তোমার পুরো নাম
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={2}
                  placeholder="যেমন: আরিফ হাসান"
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
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-surface-border bg-ground/50 focus:bg-white text-sm outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink/80 block">
              পাসওয়ার্ড {mode === "signup" ? "(কমপক্ষে ৬ অক্ষর)" : ""}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={mode === "signup" ? 6 : 1}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-surface-border bg-ground/50 focus:bg-white text-sm outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="পাসওয়ার্ড দেখাও"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink/45 hover:text-ink"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] bg-accent hover:bg-accent-hover text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm shadow-xs"
          >
            <span>
              {mode === "signup"
                ? "নতুন ও পরিষ্কার অ্যাকাউন্ট শুরু করো"
                : "ইমেইল দিয়ে প্রবেশ করো"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Login Box */}
        <div className="rounded-xl border border-accent/25 bg-accent-light/40 p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ডেমো অ্যাকাউন্ট (Demo Login)</span>
              </span>
              <p className="text-[11px] text-ink/70 bn-text">
                এখন পর্যন্ত করা সব পরীক্ষা, AI নোট ও রিটেক এই ডেমো অ্যাকাউন্টে সংরক্ষিত থাকবে।
              </p>
            </div>

            <button
              type="button"
              onClick={handleFillDemo}
              className="shrink-0 px-2.5 py-1 rounded-lg border border-surface-border bg-white text-[11px] font-mono text-ink/75 hover:text-ink inline-flex items-center gap-1"
            >
              {copiedDemo ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              <span>{copiedDemo ? "বসানো হয়েছে" : "ফর্মে বসাও"}</span>
            </button>
          </div>

          <div className="text-xs font-mono bg-white/90 border border-surface-border rounded-lg px-3 py-2 flex flex-col gap-0.5 text-ink/85">
            <span>ইমেইল: {DEMO_ACCOUNT.email}</span>
            <span>পাসওয়ার্ড: {DEMO_ACCOUNT.password}</span>
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full min-h-[44px] rounded-xl bg-ink hover:bg-ink/90 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <span>ডেমো অ্যাকাউন্টে সরাসরি প্রবেশ করো</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {onCancel && (
          <div className="text-center">
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-ink/60 hover:text-ink underline"
            >
              হোম পেজে ফিরে যাও
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
