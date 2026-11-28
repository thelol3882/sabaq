import type { QuestionBase, QuestionPlugin } from "../types";
import { normalize } from "../_shared/Option";

export interface FillInQuestion extends QuestionBase {
  type: "fill";
  /** Accepted answers; compared case-insensitively, ignoring punctuation and extra spaces. Show the blank as ___ in the prompt. */
  accept: string[];
}
type R = { text: string };

export const fill: QuestionPlugin<FillInQuestion, R> = {
  type: "fill",
  label: "Fill in the blank",
  keyHint: "Enter submits",
  emptyResponse: () => ({ text: "" }),
  isAnswerable: (r) => r.text.trim().length > 0,
  grade: (q, r) => q.accept.some((a) => normalize(a) === normalize(r.text)),
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <div>
      <input
        autoFocus
        className="w-full rounded-lg border border-line-strong bg-surface px-4 py-3 text-[16px] text-ink placeholder:text-ink-faint disabled:bg-subtle"
        placeholder="Type your answer"
        value={r.text}
        disabled={revealed}
        onChange={(e) => onChange({ text: e.target.value })}
      />
      {revealed && (
        <p className="mt-2 text-[14.5px] text-ink-soft">
          Accepted: <span className="font-medium text-ink">{q.accept.join(" / ")}</span>
        </p>
      )}
    </div>
  ),
  validate: (q) => ({
    errors: q.accept.length ? [] : ["fill needs ≥1 accepted answer"],
    warnings: q.prompt.includes("___") ? [] : ["fill prompt should show the blank as ___"],
  }),
};
