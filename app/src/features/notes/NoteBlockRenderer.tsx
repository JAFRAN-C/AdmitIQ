import { NoteBlock } from "@/notes/blocks";
import { ColsBlockView } from "./blocks/ColsBlock";
import { TableBlockView } from "./blocks/TableBlock";
import { ChainBlockView } from "./blocks/ChainBlock";
import { RuleBlockView } from "./blocks/RuleBlock";
import { ListBlockView } from "./blocks/ListBlock";
import { QaBlockView } from "./blocks/QaBlock";

interface NoteBlockRendererProps {
  block: NoteBlock;
  correctOptionText?: string;
}

export function NoteBlockRenderer({
  block,
  correctOptionText,
}: NoteBlockRendererProps) {
  switch (block.type) {
    case "cols":
      return <ColsBlockView block={block} />;
    case "table":
      return (
        <TableBlockView block={block} correctOptionText={correctOptionText} />
      );
    case "chain":
      return <ChainBlockView block={block} />;
    case "rule":
      return <RuleBlockView block={block} />;
    case "list":
      return <ListBlockView block={block} />;
    case "qa":
      return <QaBlockView block={block} />;
  }
}
