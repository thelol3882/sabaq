import type { BlockPlugin, SourceRef } from "../types";
import { RichText } from "@/shared/ui/RichText";

/** Look-alikes, "first/oldest" confusions, conflicting sources. trap = the wrong belief, truth = the fix. */
export interface TrapsBlock {
  kind: "traps";
  items: { trap: string; truth: string; ref?: SourceRef }[];
}

export const traps: BlockPlugin<TrapsBlock> = {
  kind: "traps",
  Render: ({ block }) => (
    <div className="rounded-xl border border-warn/25 bg-warn-soft px-6 py-5">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-warn">Exam traps</p>
      <ul className="space-y-3">
        {block.items.map((t, i) => (
          <li key={i} className="text-[15px] leading-snug">
            <p className="text-ink-soft line-through decoration-warn/50">
              <RichText text={t.trap} />
            </p>
            <p className="mt-0.5 text-ink">
              <span className="font-semibold text-warn">→ </span>
              <RichText text={t.truth} />
              {t.ref && <span className="ml-2 text-xs text-ink-faint">{t.ref}</span>}
            </p>
          </li>
        ))}
      </ul>
    </div>
  ),
};
