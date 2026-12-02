import type { QuestionBase, QuestionPlugin } from "../types";
import { Option, normalize } from "../_shared/Option";
import { RichText } from "@/shared/ui/RichText";

/**
 * True/false with correction: if the statement is false, the learner must also fix it.
 * Graded automatically: the fix counts when it contains any of `fixKeys` (the corrected term).
 *
 *   { type: "tfFix", prompt: "K/Ar dating is used on **bone**.", answer: false,
 *     correction: "K/Ar dating is used on **volcanic rock**.", fixKeys: ["volcanic", "lava", "tuff"] }
 */
export interface TfFixQuestion extends QuestionBase {
  type: "tfFix";
  /** the statement */
  prompt: string;
  answer: boolean;
  /** the corrected statement (required when answer is false) */
  correction?: string;
  /** words/phrases that make a fix correct; any one is enough (required when answer is false) */
  fixKeys?: string[];
}
type R = { choice: boolean | null; fix: string };

const plain = (s: string) => s.replace(/\*\*/g, "");

export const tfFix: QuestionPlugin<TfFixQuestion, R> = {
  type: "tfFix",
  label: "True / false · correct it if false",
  keyHint: "1 = True · 2 = False · if False, fix the statement · Enter submits",
  emptyResponse: () => ({ choice: null, fix: "" }),
  isAnswerable: (r) => r.choice === true || (r.choice === false && r.fix.trim().length > 0),
  grade: (q, r) => {
    if (q.answer) return r.choice === true;
    if (r.choice !== false) return false;
    const fix = normalize(r.fix);
    const original = normalize(plain(q.prompt));
    if (!fix || fix === original) return false;
    return (q.fixKeys ?? []).some((k) => fix.includes(normalize(k)));
  },
  onNumberKey: (q, r, n) => (n === 1 ? { ...r, choice: true } : n === 2 ? { choice: false, fix: r.fix || plain(q.prompt) } : null),
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {[true, false].map((v, i) => (
          <Option
            key={String(v)}
            index={i}
            kind="radio"
            selected={r.choice === v}
            disabled={revealed}
            state={revealed ? (v === q.answer ? "right" : r.choice === v ? "wrong" : "idle") : "idle"}
            onClick={() => onChange({ choice: v, fix: v ? r.fix : r.fix || plain(q.prompt) })}
          >
            {v ? "True" : "False"}
          </Option>
        ))}
      </div>
      {r.choice === false && (
        <div className="mt-4">
          <p className="mb-1.5 text-[14px] font-medium text-ink-soft">Correct the statement:</p>
          <textarea
            autoFocus
            rows={2}
            value={r.fix}
            disabled={revealed}
            onChange={(e) => onChange({ ...r, fix: e.target.value })}
            className="w-full resize-none rounded-lg border border-line-strong bg-surface px-4 py-3 text-[15.5px] leading-relaxed text-ink disabled:bg-subtle"
          />
        </div>
      )}
      {revealed && !q.answer && q.correction && (
        <p className="mt-3 text-[15px] text-ink-soft">
          Correct version: <span className="text-ink">
            <RichText text={q.correction} />
          </span>
        </p>
      )}
    </div>
  ),
  validate: (q) => {
    const errors: string[] = [];
    if (typeof q.answer !== "boolean") errors.push("tfFix answer must be true/false");
    if (q.answer === false) {
      if (!q.correction?.trim()) errors.push("false tfFix needs a correction");
      if (!q.fixKeys?.length) errors.push("false tfFix needs fixKeys (the corrected term)");
      else if (q.fixKeys.some((k) => normalize(plain(q.prompt)).includes(normalize(k))))
        errors.push("a fixKey already appears in the false statement, so an unchanged answer could pass");
    }
    return { errors };
  },
};
