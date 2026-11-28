import type { BlockPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";

/** 1–3 sentences: the one idea to walk away with. */
export interface BigIdeaBlock {
  kind: "bigIdea";
  text: string;
}

export const bigIdea: BlockPlugin<BigIdeaBlock> = {
  kind: "bigIdea",
  Render: ({ block }) => (
    <div className="rounded-xl border-l-4 border-brand bg-brand-soft/60 px-6 py-5">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-strong">Big idea</p>
      <p className="font-serif text-[19px] leading-relaxed text-ink">
        <RichText text={block.text} />
      </p>
    </div>
  ),
  validate: (b) => ({ errors: b.text.trim() ? [] : ["bigIdea is empty"] }),
};
