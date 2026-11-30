import { ColsBlock, ColTone } from "@/notes/blocks";

interface ColsBlockProps {
  block: ColsBlock;
}

const TONE_STYLES: Record<ColTone, { box: string; title: string }> = {
  red: {
    box: "bg-red-50/80 border-red-300 text-red-950",
    title: "text-pattern-dangerText",
  },
  green: {
    box: "bg-emerald-50/90 border-emerald-400 text-emerald-950",
    title: "text-emerald-800",
  },
  grey: {
    box: "bg-stone-100 border-stone-300 text-stone-800",
    title: "text-stone-700",
  },
  blue: {
    box: "bg-accent-light/70 border-accent/30 text-ink",
    title: "text-accent",
  },
};

export function ColsBlockView({ block }: ColsBlockProps) {
  const gridColsClass =
    block.items.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={`grid ${gridColsClass} gap-2.5`}>
      {block.items.map((item, idx) => {
        const style = TONE_STYLES[item.tone];
        return (
          <div
            key={idx}
            className={`rounded-xl border p-3.5 space-y-1 ${style.box}`}
          >
            <span className={`text-xs font-bold block ${style.title}`}>
              {item.title}
            </span>
            <p className="text-xs sm:text-sm bn-text leading-relaxed">{item.text}</p>
          </div>
        );
      })}
    </div>
  );
}
