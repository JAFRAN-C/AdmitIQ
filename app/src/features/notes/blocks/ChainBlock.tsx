import { ChainBlock } from "@/notes/blocks";
import { ArrowRight } from "lucide-react";

interface ChainBlockProps {
  block: ChainBlock;
}

export function ChainBlockView({ block }: ChainBlockProps) {
  return (
    <div className="rounded-xl border border-accent/25 bg-accent-light/40 p-3.5">
      <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm bn-text text-ink">
        {block.steps.map((step, idx) => {
          const isKey = idx === block.keyIndex;
          return (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <span
                className={
                  isKey
                    ? "underline decoration-2 decoration-accent underline-offset-4 font-bold text-accent bg-white px-2 py-0.5 rounded-md border border-accent/30"
                    : "bg-white/70 px-2 py-0.5 rounded-md border border-surface-border text-ink/85"
                }
              >
                {step}
              </span>
              {idx < block.steps.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 text-ink/50 shrink-0" />
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
