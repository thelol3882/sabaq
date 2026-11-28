import type { BlockPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";

/** Short explanatory paragraphs (≤3, ~60 words each). */
export interface ProseBlock {
  kind: "prose";
  title?: string;
  paragraphs: string[];
}

export const prose: BlockPlugin<ProseBlock> = {
  kind: "prose",
  Render: ({ block }) => (
    <div className="space-y-3">
      {block.title && <h3 className="text-[17px] font-semibold text-ink">{block.title}</h3>}
      {block.paragraphs.map((p, i) => (
        <p key={i} className="text-[16.5px] leading-[1.75] text-ink-soft">
          <RichText text={p} />
        </p>
      ))}
    </div>
  ),
  validate: (b) => ({ warnings: b.paragraphs.length > 3 ? ["prose has more than 3 paragraphs — split or cut"] : [] }),
};
