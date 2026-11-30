import { ListBlock } from "@/notes/blocks";

interface ListBlockProps {
  block: ListBlock;
}

export function ListBlockView({ block }: ListBlockProps) {
  return (
    <div className="rounded-xl border border-surface-border bg-ground/60 p-3.5 space-y-2">
      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink/70 block">
        {block.label}
      </span>
      <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-ink/90 bn-text">
        {block.items.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
