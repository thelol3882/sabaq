import type { QuestionBase, QuestionPlugin } from "../types";
import { Option } from "../_shared/Option";
import { RichText } from "@/shared/ui/RichText";

export interface McQuestion extends QuestionBase {
  type: "mc";
  options: string[];
  /** index into options */
  answer: number;
}
type R = { choice: number | null };

export const mc: QuestionPlugin<McQuestion, R> = {
  type: "mc",
  label: "Multiple choice",
  keyHint: "Keys 1–9 pick · Enter submits",
  emptyResponse: () => ({ choice: null }),
  isAnswerable: (r) => r.choice !== null,
  grade: (q, r) => r.choice === q.answer,
  onNumberKey: (q, _r, n) => (n <= q.options.length ? { choice: n - 1 } : null),
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <div className="space-y-2.5">
      {q.options.map((opt, i) => (
        <Option
          key={i}
          index={i}
          kind="radio"
          selected={r.choice === i}
          disabled={revealed}
          state={revealed ? (i === q.answer ? "right" : r.choice === i ? "wrong" : "idle") : "idle"}
          onClick={() => onChange({ choice: i })}
        >
          <RichText text={opt} />
        </Option>
      ))}
    </div>
  ),
  toMc: (q) => [q],
  validate: (q) => ({
    errors: [
      ...(q.options.length < 3 ? ["mc needs ≥3 options"] : []),
      ...(q.answer < 0 || q.answer >= q.options.length ? ["mc answer out of range"] : []),
    ],
  }),
};
