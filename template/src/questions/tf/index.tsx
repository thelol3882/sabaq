import type { QuestionBase, QuestionPlugin } from "../types";
import { Option } from "../_shared/Option";

export interface TrueFalseQuestion extends QuestionBase {
  type: "tf";
  answer: boolean;
}
type R = { choice: boolean | null };

export const tf: QuestionPlugin<TrueFalseQuestion, R> = {
  type: "tf",
  label: "True or false",
  keyHint: "1 = True · 2 = False · Enter submits",
  emptyResponse: () => ({ choice: null }),
  isAnswerable: (r) => r.choice !== null,
  grade: (q, r) => r.choice === q.answer,
  onNumberKey: (_q, _r, n) => (n <= 2 ? { choice: n === 1 } : null),
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <div className="grid grid-cols-2 gap-3">
      {[true, false].map((v, i) => (
        <Option
          key={String(v)}
          index={i}
          kind="radio"
          selected={r.choice === v}
          disabled={revealed}
          state={revealed ? (v === q.answer ? "right" : r.choice === v ? "wrong" : "idle") : "idle"}
          onClick={() => onChange({ choice: v })}
        >
          {v ? "True" : "False"}
        </Option>
      ))}
    </div>
  ),
};
