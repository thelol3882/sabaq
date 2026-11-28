import type { BlockPlugin, SourceRef } from "../types";
import { BlockTitle } from "../_shared";
import { RichText } from "@/shared/ui/RichText";

/**
 * A worked example: an algorithm run on small numbers, step by step.
 * Each step = what you do (text) + the computation (monospace) + optional why.
 * Pair it with `calc` questions that use different numbers.
 */
export interface WorkedBlock {
  kind: "worked";
  title: string;
  /** the given values, e.g. "p = 5, q = 11, e = 3" */
  given?: string;
  steps: { do: string; math?: string; why?: string }[];
  /** the final answer, highlighted */
  result?: string;
  ref?: SourceRef;
}

export const worked: BlockPlugin<WorkedBlock> = {
  kind: "worked",
  Render: ({ block }) => (
    <div>
      <BlockTitle title={block.title} refText={block.ref} label="Worked example" />
      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
        {block.given && (
          <p className="border-b border-line bg-subtle px-5 py-2.5 text-[14.5px] text-ink-soft">
            Given: <span className="font-mono text-ink">{block.given}</span>
          </p>
        )}
        <ol>
          {block.steps.map((s, i) => (
            <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1.1fr)] items-baseline gap-4 border-b border-line px-5 py-3 last:border-0">
              <span className="text-[13px] font-semibold text-ink-faint">{i + 1}</span>
              <div>
                <p className="text-[15.5px] text-ink">
                  <RichText text={s.do} />
                </p>
                {s.why && (
                  <p className="mt-0.5 text-[13.5px] text-ink-faint">
                    <RichText text={s.why} />
                  </p>
                )}
              </div>
              <p className="font-mono text-[15px] text-ink">{s.math}</p>
            </li>
          ))}
        </ol>
        {block.result && (
          <p className="border-t border-line bg-brand-soft px-5 py-3 text-[15.5px] font-semibold text-brand-strong">
            <RichText text={block.result} />
          </p>
        )}
      </div>
    </div>
  ),
  validate: (b) => ({
    warnings: b.steps.length < 2 || b.steps.length > 10 ? [`worked "${b.title}" should have 2–10 steps`] : [],
  }),
};
