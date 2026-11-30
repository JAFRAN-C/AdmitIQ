import { TableBlock } from "@/notes/blocks";

interface TableBlockProps {
  block: TableBlock;
  correctOptionText?: string;
}

export function TableBlockView({ block, correctOptionText }: TableBlockProps) {
  const correctColIndex = correctOptionText
    ? block.head.findIndex((h, i) => {
        if (i === 0) return false;
        const headTrim = h.trim();
        const ansTrim = correctOptionText.trim();
        return headTrim.includes(ansTrim) || ansTrim.includes(headTrim);
      })
    : -1;

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-surface-border">
      <table className="w-full min-w-[420px] text-left border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-ground border-b border-surface-border">
            {block.head.map((col, idx) => {
              const isCorrectCol = idx === correctColIndex;
              return (
                <th
                  key={idx}
                  className={`p-3 font-bold ${
                    idx === 0
                      ? "text-ink/70 font-mono text-xs"
                      : isCorrectCol
                      ? "bg-emerald-50 text-emerald-900"
                      : "text-ink"
                  }`}
                >
                  {col}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border/70 bg-surface-card">
          {block.rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((cell, cIdx) => {
                const isCorrectCol = cIdx === correctColIndex;
                return (
                  <td
                    key={cIdx}
                    className={`p-3 bn-text align-top ${
                      cIdx === 0
                        ? "font-semibold text-ink/80 bg-ground/40"
                        : isCorrectCol
                        ? "bg-emerald-50/50 text-emerald-950 font-medium"
                        : "text-ink/85"
                    }`}
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
