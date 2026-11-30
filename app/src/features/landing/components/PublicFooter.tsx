import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="w-full border-t border-surface-border bg-ground/80 py-12 text-ink/70 text-xs">
      <div className="w-full px-4 sm:px-8 lg:px-14 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="space-y-3 col-span-2 md:col-span-1">
          <Link href="/" className="font-heading font-bold text-lg text-ink">
            Admit<span className="text-accent">IQ</span>
          </Link>
          <p className="text-ink/60 bn-text">
            মেডিকেল ভর্তি পরীক্ষার্থীদের জন্য আচরণভিত্তিক স্মার্ট প্ল্যাটফর্ম।
          </p>
          <div className="text-[11px] font-mono text-ink/40">
            © ২০২৬ AdmitIQ. সর্বস্বত্ব সংরক্ষিত।
          </div>
        </div>

        <div className="space-y-2">
          <span className="font-bold text-ink text-xs uppercase font-mono block">সিলেবাস</span>
          <ul className="space-y-1.5 text-xs">
            <li><Link href="/chapters" className="hover:text-ink">উদ্ভিদবিজ্ঞান (১ম পত্র)</Link></li>
            <li><Link href="/chapters" className="hover:text-ink">প্রাণিবিজ্ঞান (২য় পত্র)</Link></li>
            <li><Link href="/chapters" className="hover:text-ink">অধ্যায় কভারেজ</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <span className="font-bold text-ink text-xs uppercase font-mono block">প্রযুক্তি</span>
          <ul className="space-y-1.5 text-xs">
            <li><a href="#patterns" className="hover:text-ink">প্যাটার্ন ক্লাসিফায়ার</a></li>
            <li><a href="#how-it-works" className="hover:text-ink">আচরণ ট্র্যাকিং</a></li>
            <li><Link href="/admin" className="hover:text-ink">অ্যাডমিন কনসোল</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <span className="font-bold text-ink text-xs uppercase font-mono block">যোগাযোগ ও নিয়ম</span>
          <ul className="space-y-1.5 text-xs">
            <li><a href="mailto:support@admitiq.app" className="hover:text-ink">সাপোর্ট ইমেইল</a></li>
            <li><span className="text-ink/40">প্রাইভেসি পলিসি</span></li>
            <li><span className="text-ink/40">শর্তাবলি</span></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
