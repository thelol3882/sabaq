import type { QuestionBase, QuestionPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";

/**
 * Compute a number: modular arithmetic, RSA/DH on small numbers, key space, entropy bits,
 * ALE = SLE × ARO… Show the working in `solution`; it appears after answering.
 */
export interface CalcQuestion extends QuestionBase {
  type: "calc";
  answer: number;
  /** absolute tolerance, default 0 (exact). e.g. 0.01 for money, 0.5 for bits */
  tolerance?: number;
  /** shown after the input, e.g. "bits", "$ / year" */
  unit?: string;
  /** worked solution, one step per line */
  solution: string[];
}
type R = { text: string };

/** "1,000" "1 000" "1e3" "0,5" → number */
const parse = (s: string) => Number(s.trim().replace(/[\s_]/g, "").replace(/,(?=\d{3}\b)/g, "").replace(",", "."));

export const calc: QuestionPlugin<CalcQuestion, R> = {
  type: "calc",
  label: "Calculate",
  keyHint: "Enter submits",
  emptyResponse: () => ({ text: "" }),
  isAnswerable: (r) => r.text.trim() !== "" && Number.isFinite(parse(r.text)),
  grade: (q, r) => Math.abs(parse(r.text) - q.answer) <= (q.tolerance ?? 0) + 1e-9,
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <div className="flex items-center gap-3">
      <input
        autoFocus
        inputMode="decimal"
        className="w-56 rounded-lg border border-line-strong bg-surface px-4 py-3 font-mono text-[17px] text-ink placeholder:text-ink-faint disabled:bg-subtle"
        placeholder="Your answer"
        value={r.text}
        disabled={revealed}
        onChange={(e) => onChange({ text: e.target.value })}
      />
      {q.unit && <span className="text-[15px] text-ink-soft">{q.unit}</span>}
      {revealed && (
        <span className="ml-2 text-[15px] text-ink-soft">
          Answer: <span className="font-mono font-semibold text-ink">{q.answer}</span>
          {q.tolerance ? <span className="text-ink-faint"> (±{q.tolerance})</span> : null}
        </span>
      )}
    </div>
  ),
  FeedbackExtra: ({ question: q }) => (
    <ol className="mt-3 space-y-1 rounded-lg bg-surface/70 px-4 py-3">
      {q.solution.map((s, i) => (
        <li key={i} className="font-mono text-[14px] text-ink">
          <RichText text={s} />
        </li>
      ))}
    </ol>
  ),
  validate: (q) => ({
    errors: [
      ...(!Number.isFinite(q.answer) ? ["calc answer must be a number"] : []),
      ...(!q.solution.length ? ["calc needs a worked solution"] : []),
    ],
  }),
};
