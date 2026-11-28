import type { BlockPlugin, SourceRef } from "../types";
import { BlockTitle } from "../_shared";
import { RichText } from "@/shared/ui/RichText";

/** Cause → effect logic, rendered as connected numbered steps. 3–8 steps. */
export interface ChainBlock {
  kind: "chain";
  title: string;
  steps: string[];
  ref?: SourceRef;
}

export const chain: BlockPlugin<ChainBlock> = {
  kind: "chain",
  Render: ({ block }) => (
    <div>
      <BlockTitle title={block.title} refText={block.ref} label="Logic chain" />
      <ol className="mt-3">
        {block.steps.map((s, i) => (
          <li key={i} className="flex gap-4 pb-4 last:pb-0">
            <div className="flex flex-col items-center">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand/40 bg-surface text-[13px] font-semibold text-brand-strong">
                {i + 1}
              </span>
              {i < block.steps.length - 1 && <span className="mt-1 w-px flex-1 bg-line-strong" />}
            </div>
            <p className="pt-0.5 text-[16px] leading-relaxed text-ink">
              <RichText text={s} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  ),
  validate: (b) => ({
    warnings: b.steps.length < 3 || b.steps.length > 8 ? [`chain "${b.title}" should have 3–8 steps`] : [],
  }),
};
