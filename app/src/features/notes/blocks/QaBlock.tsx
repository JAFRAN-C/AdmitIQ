"use client";

import { useState } from "react";
import { QaBlock } from "@/notes/blocks";
import { ChevronDown, ChevronUp } from "lucide-react";

interface QaBlockProps {
  block: QaBlock;
}

export function QaBlockView({ block }: QaBlockProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
      <p className="text-sm font-semibold text-ink bn-text leading-relaxed">
        {block.q}
      </p>

      <button
        type="button"
        onClick={() => setRevealed((r) => !r)}
        className="min-h-[44px] px-4 py-2 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
      >
        <span>{revealed ? "উত্তর লুকাও" : "উত্তর দেখো"}</span>
        {revealed ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>

      {revealed && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 bn-text leading-relaxed">
          {block.a}
        </div>
      )}
    </div>
  );
}
