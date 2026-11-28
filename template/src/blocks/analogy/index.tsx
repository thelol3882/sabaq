import type { BlockPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";

/** A hard idea explained through an everyday / programming / gaming analogy. */
export interface AnalogyBlock {
  kind: "analogy";
  title: string;
  text: string;
}

export const analogy: BlockPlugin<AnalogyBlock> = {
  kind: "analogy",
  Render: ({ block }) => (
    <div className="rounded-xl bg-info-soft px-6 py-5">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-info">Analogy · {block.title}</p>
      <p className="text-[16px] leading-relaxed text-ink">
        <RichText text={block.text} />
      </p>
    </div>
  ),
};
