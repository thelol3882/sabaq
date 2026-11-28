import type { QuestionBase, QuestionPlugin } from "../types";
import { CodeView } from "@/shared/ui/CodeView";

/** Click the line(s) in the code that cause the problem (injection, overflow, missing check…). */
export interface SpotQuestion extends QuestionBase {
  type: "spot";
  code: string;
  lang?: string;
  /** 1-based line numbers that are the answer (all must be picked, nothing else) */
  lines: number[];
}
type R = { picked: number[] };

export const spot: QuestionPlugin<SpotQuestion, R> = {
  type: "spot",
  label: "Spot the line",
  keyHint: "Click lines to select · Enter submits",
  emptyResponse: () => ({ picked: [] }),
  isAnswerable: (r) => r.picked.length > 0,
  grade: (q, r) => r.picked.length === q.lines.length && q.lines.every((l) => r.picked.includes(l)),
  Input: ({ question: q, response: r, onChange, revealed }) => {
    const tones: Record<number, "good" | "bad"> = {};
    if (revealed) {
      q.lines.forEach((l) => (tones[l] = "good"));
      r.picked.filter((l) => !q.lines.includes(l)).forEach((l) => (tones[l] = "bad"));
    }
    const notes: Record<number, string> = {};
    if (revealed) {
      q.lines.forEach((l) => (notes[l] = r.picked.includes(l) ? "correct" : "missed"));
      r.picked.filter((l) => !q.lines.includes(l)).forEach((l) => (notes[l] = "your pick"));
    }
    return (
      <CodeView
        code={q.code}
        lang={q.lang}
        selectable
        disabled={revealed}
        selected={r.picked}
        tones={tones}
        notes={notes}
        onToggle={(l) => onChange({ picked: r.picked.includes(l) ? r.picked.filter((x) => x !== l) : [...r.picked, l] })}
      />
    );
  },
  validate: (q) => {
    const n = q.code.replace(/\n$/, "").split("\n").length;
    return {
      errors: [
        ...(!q.lines.length ? ["spot needs ≥1 answer line"] : []),
        ...(q.lines.some((l) => l < 1 || l > n) ? ["spot answer line out of range"] : []),
        ...(n > 25 ? ["spot code should be ≤25 lines"] : []),
      ],
    };
  },
};
