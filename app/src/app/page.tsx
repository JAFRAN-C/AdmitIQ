import { PublicNav } from "@/features/landing/components/PublicNav";
import { TypewriterHero } from "@/features/landing/components/TypewriterHero";
import { OrbitVisual } from "@/features/landing/components/OrbitVisual";
import { ChapterTicker } from "@/features/landing/components/ChapterTicker";
import { BenefitsGrid } from "@/features/landing/components/BenefitsGrid";
import { ExampleReportPreview } from "@/features/landing/components/ExampleReportPreview";
import { ChapterCoverageSection } from "@/features/landing/components/ChapterCoverageSection";
import { PricingWaitlistSection } from "@/features/landing/components/PricingWaitlistSection";
import { FaqSection } from "@/features/landing/components/FaqSection";
import { PublicFooter } from "@/features/landing/components/PublicFooter";
import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { QUESTIONS_BANK } from "@/content/questionsBank";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ground flex flex-col selection:bg-accent selection:text-white">
      <PublicNav />

      {/* 1. Full-Viewport Network Hero */}
      <section className="relative px-4 pt-10 sm:pt-16 pb-12 sm:pb-20 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7">
          <TypewriterHero />
        </div>
        <div className="lg:col-span-5 flex items-center justify-center">
          <OrbitVisual
            totalChapters={NCTB_CHAPTERS.length}
            approvedQuestions={QUESTIONS_BANK.length}
          />
        </div>
      </section>

      {/* 2. Infinite Real Chapter Marquee Ticker */}
      <ChapterTicker />

      {/* 3. Main Sections */}
      <main className="max-w-6xl mx-auto px-4 w-full">
        <BenefitsGrid />
        <ExampleReportPreview />
        <ChapterCoverageSection />
        <PricingWaitlistSection />
        <FaqSection />
      </main>

      <PublicFooter />
    </div>
  );
}
