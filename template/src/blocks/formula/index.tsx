import type { BlockPlugin, SourceRef } from "../types";
import { BlockTitle } from "../_shared";
import { RichText } from "@/shared/ui/RichText";

/**
 * One formula in monospace with a legend of its symbols.
 *   { kind: "formula", title: "RSA encryption", expr: "c = mᵉ mod n", legend: [{ sym: "m", meaning: "message as a number < n" }] }
 * Use Unicode for super/subscripts (ᵉ ᵈ ⁻¹ ₁ ₂) and ⊕ · ≡ ≠ ≤.
 */
export interface FormulaBlock {
  kind: "formula";
  title: string;
  /** one or more lines, e.g. ["c = mᵉ mod n", "m = cᵈ mod n"] */
  expr: string | string[];
  legend?: { sym: string; meaning: string }[];
  /** why it works / what it guarantees, one sentence */
  note?: string;
  ref?: SourceRef;
}

export const formula: BlockPlugin<FormulaBlock> = {
  kind: "formula",
  Render: ({ block }) => {
    const lines = Array.isArray(block.expr) ? block.expr : [block.expr];
    return (
      <div>
        <BlockTitle title={block.title} refText={block.ref} label="Formula" />
        <div className="mt-3 rounded-xl border border-line bg-surface px-6 py-5">
          <div className="space-y-1.5 text-center font-mono text-[19px] text-ink">
            {lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
          {block.legend && (
            <dl className="mx-auto mt-4 grid max-w-[560px] grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-line pt-3 text-[14.5px]">
              {block.legend.map((l) => (
                <div key={l.sym} className="contents">
                  <dt className="font-mono font-semibold text-brand-strong">{l.sym}</dt>
                  <dd className="text-ink-soft">
                    <RichText text={l.meaning} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {block.note && (
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            <RichText text={block.note} />
          </p>
        )}
      </div>
    );
  },
};
