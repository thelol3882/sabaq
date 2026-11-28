import type { QuestionBase, QuestionPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";
import { cn } from "@/shared/lib/cn";

export interface MatchingQuestion extends QuestionBase {
  type: "match";
  left: string[];
  right: string[];
  /** pairs[i] = index in `right` matching left[i]. A permutation when lengths are equal. */
  pairs: number[];
}
type R = { choices: (number | null)[] };

const plain = (s: string) => s.replace(/\*\*/g, "");

export const match: QuestionPlugin<MatchingQuestion, R> = {
  type: "match",
  label: "Matching",
  emptyResponse: (q) => ({ choices: q.left.map(() => null) }),
  isAnswerable: (r) => r.choices.every((c) => c !== null),
  grade: (q, r) => q.pairs.every((p, i) => r.choices[i] === p),
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <div className="space-y-2.5">
      {q.left.map((l, i) => {
        const chosen = r.choices[i];
        const ok = chosen === q.pairs[i];
        return (
          <div
            key={i}
            className={cn(
              "grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-4 rounded-lg border px-4 py-3",
              revealed ? (ok ? "border-good/40 bg-good-soft" : "border-bad/40 bg-bad-soft") : "border-line bg-surface",
            )}
          >
            <span className="text-[15.5px] font-medium text-ink">
              <RichText text={l} />
            </span>
            <div>
              <select
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-[15px] text-ink disabled:opacity-80"
                value={chosen ?? ""}
                disabled={revealed}
                onChange={(e) => {
                  const next = [...r.choices];
                  next[i] = e.target.value === "" ? null : Number(e.target.value);
                  onChange({ choices: next });
                }}
              >
                <option value="">Choose…</option>
                {q.right.map((opt, j) => (
                  <option key={j} value={j}>
                    {plain(opt)}
                  </option>
                ))}
              </select>
              {revealed && !ok && <p className="mt-1 text-[13.5px] text-good">→ {plain(q.right[q.pairs[i]])}</p>}
            </div>
          </div>
        );
      })}
    </div>
  ),
  validate: (q) => ({
    errors: [
      ...(q.left.length < 3 ? ["match needs ≥3 rows"] : []),
      ...(q.pairs.length !== q.left.length ? ["pairs.length must equal left.length"] : []),
      ...(q.pairs.some((p) => p < 0 || p >= q.right.length) ? ["pair index out of range"] : []),
      ...(q.right.length === q.left.length && new Set(q.pairs).size !== q.pairs.length
        ? ["pairs must be a permutation when left/right have equal length"]
        : []),
    ],
  }),
};
