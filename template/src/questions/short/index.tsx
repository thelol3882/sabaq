import type { QuestionBase, QuestionPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";

/** One-sentence short answer, self-graded against a must-contain checklist. */
export interface ShortAnswerQuestion extends QuestionBase {
  type: "short";
  modelAnswer: string;
  /** 2–4 concrete concepts/terms a full-credit answer must contain. */
  mustContain: string[];
}
type R = { text: string; covered: boolean[] };

/** Sentence ends, ignoring initials/abbreviations like "e.g.", "Fig. 2" or "J. Smith". */
const sentenceEnds = (s: string) => (s.match(/(?<!\b[A-Za-z]{1,2})[.!?](\s|$)/g) ?? []).length;

export const short: QuestionPlugin<ShortAnswerQuestion, R> = {
  type: "short",
  label: "Short answer · one sentence",
  keyHint: "Enter shows the model answer · Shift+Enter for a new line",
  emptyResponse: (q) => ({ text: "", covered: q.mustContain.map(() => false) }),
  isAnswerable: (r) => r.text.trim().length > 0,
  grade: (_q, r) => r.covered.every(Boolean),
  Input: ({ response: r, onChange, revealed }) => (
    <textarea
      autoFocus
      rows={3}
      className="w-full resize-none rounded-lg border border-line-strong bg-surface px-4 py-3 text-[16px] leading-relaxed text-ink placeholder:text-ink-faint disabled:bg-subtle"
      placeholder="Answer in one sentence, as you would on the exam"
      value={r.text}
      disabled={revealed}
      onChange={(e) => onChange({ ...r, text: e.target.value })}
    />
  ),
  SelfCheck: ({ question: q, response: r, onChange }) => (
    <div className="mt-6 rounded-xl border border-line bg-subtle px-6 py-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Model answer</p>
      <p className="mt-1 text-[16px] leading-relaxed text-ink">
        <RichText text={q.modelAnswer} />
      </p>
      <p className="mt-4 text-[14.5px] font-medium text-ink">Grade yourself honestly. Does your sentence contain:</p>
      <div className="mt-2 space-y-2">
        {q.mustContain.map((m, i) => (
          <label key={i} className="flex cursor-pointer items-start gap-3 text-[15px] text-ink">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-[var(--color-brand)]"
              checked={r.covered[i]}
              onChange={() => {
                const covered = [...r.covered];
                covered[i] = !covered[i];
                onChange({ ...r, covered });
              }}
            />
            <RichText text={m} />
          </label>
        ))}
      </div>
    </div>
  ),
  FeedbackExtra: ({ question: q }) => (
    <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
      <span className="font-medium text-ink">Model: </span>
      <RichText text={q.modelAnswer} />
    </p>
  ),
  validate: (q) => ({
    errors: q.mustContain.length < 2 || q.mustContain.length > 4 ? ["short needs 2–4 mustContain items"] : [],
    warnings: sentenceEnds(q.modelAnswer) > 1 ? ["model answer looks like more than one sentence"] : [],
  }),
};
