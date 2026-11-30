import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function PublicNav() {
  return (
    <header className="sticky top-0 z-50 bg-ground/90 backdrop-blur-md border-b border-surface-border">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-heading font-bold text-xl tracking-tight text-ink group-hover:text-accent transition-colors">
            Admit<span className="text-accent">IQ</span>
          </span>
          <span className="text-[10px] font-mono uppercase bg-accent-light text-accent px-1.5 py-0.5 rounded font-bold border border-accent/20">
            HSC BIOLOGY
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink/70">
          <a href="#how-it-works" className="hover:text-ink transition-colors">কীভাবে কাজ করে</a>
          <a href="#patterns" className="hover:text-ink transition-colors">প্যাটার্ন প্রযুক্তি</a>
          <a href="#chapters" className="hover:text-ink transition-colors">অধ্যায়সমূহ</a>
          <a href="#pricing" className="hover:text-ink transition-colors">প্ল্যান ও ফি</a>
          <a href="#faq" className="hover:text-ink transition-colors">সাধারণ জিজ্ঞাসা</a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs sm:text-sm font-semibold text-ink/80 hover:text-ink px-3 py-1.5 rounded-lg hover:bg-surface-muted transition-colors"
          >
            লগইন
          </Link>

          {/* Rotating gradient pill button */}
          <Link
            href="/start"
            className="relative p-[1.5px] rounded-full overflow-hidden group inline-flex"
          >
            <span className="absolute inset-0 bg-[conic-gradient(from_0deg,#2F5BFF,#60A5FA,#2F5BFF)] animate-[spin_4s_linear_infinite]" />
            <span className="relative px-4 py-2 rounded-full bg-ink text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 group-hover:bg-ink/90 transition-colors">
              <span>ফ্রি শুরু করো</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
