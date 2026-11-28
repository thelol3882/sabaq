import type { BlockPlugin } from "../types";
import { BlockTitle } from "../_shared";
import { RichText } from "@/shared/ui/RichText";

/** Memory hooks built INTO the name (one step, no chains). */
export interface HooksBlock {
  kind: "hooks";
  items: { name: string; hook: string }[];
}

export const hooks: BlockPlugin<HooksBlock> = {
  kind: "hooks",
  Render: ({ block }) => (
    <div>
      <BlockTitle title="Memory hooks" label="Names" />
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {block.items.map((h) => (
          <li key={h.name} className="rounded-lg border border-line bg-surface px-4 py-3">
            <p className="text-[15px] font-semibold text-ink">{h.name}</p>
            <p className="mt-0.5 text-[14.5px] leading-snug text-ink-soft">
              <RichText text={h.hook} />
            </p>
          </li>
        ))}
      </ul>
    </div>
  ),
};
