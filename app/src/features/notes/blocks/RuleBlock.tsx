import { RuleBlock } from "@/notes/blocks";

interface RuleBlockProps {
  block: RuleBlock;
}

export function RuleBlockView({ block }: RuleBlockProps) {
  return (
    <div className="rounded-xl border border-surface-border bg-ground/60 p-3.5 space-y-1">
      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-accent block">
        {block.label}
      </span>
      <p className="text-xs sm:text-sm text-ink bn-text leading-relaxed">
        {block.text}
      </p>
    </div>
  );
}
