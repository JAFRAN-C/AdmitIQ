import Link from "next/link";
import { LayoutDashboard, UploadCloud, CheckSquare, BookOpen, ShieldCheck } from "lucide-react";

export function AdminHeader() {
  return (
    <header className="bg-ink text-white border-b border-white/10 px-4 py-3 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="flex items-center gap-2 font-heading font-bold text-lg">
            <span>Admit<span className="text-accent">IQ</span></span>
            <span className="bg-red-500/20 text-red-400 text-[10px] font-mono px-1.5 py-0.5 rounded border border-red-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              ADMIN
            </span>
          </Link>
        </div>

        <nav className="flex items-center gap-2 sm:gap-4 text-xs font-medium">
          <Link
            href="/admin"
            className="px-2.5 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ওভারভিউ</span>
          </Link>
          <Link
            href="/admin/import"
            className="px-2.5 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>ইম্পোর্ট</span>
          </Link>
          <Link
            href="/admin/review"
            className="px-2.5 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>রিভিউ কিউ</span>
          </Link>
          <Link
            href="/admin/syllabus"
            className="px-2.5 py-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">সিলেবাস</span>
          </Link>
          <Link
            href="/"
            className="text-[11px] font-mono text-white/60 hover:text-white px-2 py-1 rounded border border-white/20 transition-colors ml-2"
          >
            অ্যাপ দেখুন →
          </Link>
        </nav>
      </div>
    </header>
  );
}
