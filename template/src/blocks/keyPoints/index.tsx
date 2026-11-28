import type { BlockPlugin } from "../types";
import { BlockTitle, Dot } from "../_shared";
import { RichText } from "@/shared/ui/RichText";

/** A short bulleted list (3–6). */
export interface KeyPointsBlock {
  kind: "keyPoints";
  title: string;
  items: string[];
}

export const keyPoints: BlockPlugin<KeyPointsBlock> = {
  kind: "keyPoints",
  Render: ({ block }) => (
    <div>
      <BlockTitle title={block.title} label="Key points" />
      <ul className="mt-3 space-y-2">
        {block.items.map((p, i) => (
          <li key={i} className="flex gap-3 text-[16px] leading-relaxed text-ink-soft">
            <Dot className="bg-brand" />
            <span>
              <RichText text={p} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  ),
};
