import type { BlockPlugin, SourceRef } from "../types";
import { BlockTitle } from "../_shared";
import { RichText } from "@/shared/ui/RichText";
import { cn } from "@/shared/lib/cn";

/** Two-column X vs Y comparison. */
export interface CompareBlock {
  kind: "compare";
  title: string;
  left: { label: string; points: string[] };
  right: { label: string; points: string[] };
  ref?: SourceRef;
}

export const compare: BlockPlugin<CompareBlock> = {
  kind: "compare",
  Render: ({ block }) => (
    <div>
      <BlockTitle title={block.title} refText={block.ref} label="Compare" />
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[block.left, block.right].map((side, idx) => (
          <div key={idx} className="rounded-xl border border-line bg-surface px-5 py-4">
            <p className={cn("mb-2 text-[15px] font-semibold", idx === 0 ? "text-brand-strong" : "text-info")}>{side.label}</p>
            <ul className="space-y-1.5">
              {side.points.map((p, i) => (
                <li key={i} className="flex gap-2 text-[15px] leading-snug text-ink-soft">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-faint" />
                  <span>
                    <RichText text={p} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  ),
};
