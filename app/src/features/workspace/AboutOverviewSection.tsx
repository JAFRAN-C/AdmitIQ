"use client";

import { NCTB_CHAPTERS } from "@/content/nctbSyllabus";
import { QUESTIONS_BANK } from "@/content/questionsBank";
import { TypewriterHero } from "@/features/landing/components/TypewriterHero";
import { OrbitVisual } from "@/features/landing/components/OrbitVisual";
import { ChapterTicker } from "@/features/landing/components/ChapterTicker";
import { BenefitsGrid } from "@/features/landing/components/BenefitsGrid";
import { ExampleReportPreview } from "@/features/landing/components/ExampleReportPreview";
import { ChapterCoverageSection } from "@/features/landing/components/ChapterCoverageSection";
import { PricingWaitlistSection } from "@/features/landing/components/PricingWaitlistSection";
import { FaqSection } from "@/features/landing/components/FaqSection";
import { PublicFooter } from "@/features/landing/components/PublicFooter";

interface AboutOverviewSectionProps {
  onGoToChapters: () => void;
  onSelectChapter?: (chapterId: number) => void;
}

export function AboutOverviewSection({
  onGoToChapters,
  onSelectChapter,
}: AboutOverviewSectionProps) {
  const countsByChapter: Record<number, number> = {};
  for (const q of QUESTIONS_BANK) {
    countsByChapter[q.chapterId] = (countsByChapter[q.chapterId] || 0) + 1;
  }
  const readyChapters = NCTB_CHAPTERS.filter(
    (ch) => (countsByChapter[ch.id] || 0) >= 10
  ).length;

  return (
    <div className="w-full">
      <section className="w-full min-h-[calc(100vh-8.5rem)] flex items-center px-4 sm:px-8 lg:px-14 py-8 sm:py-12">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <TypewriterHero onStartClick={onGoToChapters} />
          </div>
          <div className="lg:col-span-5 flex items-center justify-center">
            <OrbitVisual
              totalChapters={NCTB_CHAPTERS.length}
              readyChapters={readyChapters}
              approvedQuestions={QUESTIONS_BANK.length}
            />
          </div>
        </div>
      </section>

      <ChapterTicker />

      <div
        id="how-it-works"
        className="w-full px-4 sm:px-8 lg:px-14"
      >
        <BenefitsGrid />
        <ExampleReportPreview />
        <ChapterCoverageSection onSelectChapter={onSelectChapter} />
        <PricingWaitlistSection onStartClick={onGoToChapters} />
        <FaqSection />
      </div>

      <PublicFooter />
    </div>
  );
}
