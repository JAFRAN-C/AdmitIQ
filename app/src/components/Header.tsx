import Link from "next/link";
import { BookOpen, Home, BarChart2, Settings } from "lucide-react";

export function Header() {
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
