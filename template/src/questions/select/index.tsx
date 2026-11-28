import type { QuestionBase, QuestionPlugin } from "../types";
import { Option } from "../_shared/Option";
import { RichText } from "@/shared/ui/RichText";

export interface SelectAllQuestion extends QuestionBase {
  type: "select";
  options: string[];
  /** indices of ALL correct options */
  answers: number[];
}
type R = { choices: number[] };

const toggle = (r: R, i: number): R => ({
  choices: r.choices.includes(i) ? r.choices.filter((c) => c !== i) : [...r.choices, i],
});

export const select: QuestionPlugin<SelectAllQuestion, R> = {
  type: "select",
  label: "Select all that apply",
  keyHint: "Keys 1–9 toggle · Enter submits",
  emptyResponse: () => ({ choices: [] }),
  isAnswerable: (r) => r.choices.length > 0,
  grade: (q, r) => {
    const got = [...r.choices].sort();
    const want = [...q.answers].sort();
    return got.length === want.length && got.every((v, i) => v === want[i]);
  },
  onNumberKey: (q, r, n) => (n <= q.options.length ? toggle(r, n - 1) : null),
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <div className="space-y-2.5">
      {q.options.map((opt, i) => {
        const picked = r.choices.includes(i);
        const correct = q.answers.includes(i);
        return (
          <Option
            key={i}
            index={i}
            kind="checkbox"
            selected={picked}
            disabled={revealed}
            state={revealed ? (correct ? (picked ? "right" : "missed") : picked ? "wrong" : "idle") : "idle"}
            onClick={() => onChange(toggle(r, i))}
          >
            <RichText text={opt} />
          </Option>
        );
      })}
    </div>
  ),
  validate: (q) => ({
    errors: [
      ...(q.options.length < 4 ? ["select needs ≥4 options"] : []),
      ...(!q.answers.length ? ["select needs ≥1 answer"] : []),
      ...(q.answers.some((a) => a < 0 || a >= q.options.length) ? ["select answer out of range"] : []),
      ...(new Set(q.answers).size !== q.answers.length ? ["duplicate select answers"] : []),
    ],
  }),
};
