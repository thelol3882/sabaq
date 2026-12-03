import type { QuestionBase, QuestionPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";
import { cn } from "@/shared/lib/cn";
import { buildOptions, stripEnd } from "../_shared/derive";

/** Put the steps in the right order (handshakes, incident-response phases, algorithm steps). */
export interface OrderQuestion extends QuestionBase {
  type: "order";
  /** the steps in the CORRECT order; the app shuffles them for display */
  items: string[];
}
/** order[i] = index into q.items shown at position i */
type R = { order: number[]; touched: boolean };

/** Deterministic shuffle per question, never equal to the correct order. */
function initialOrder(q: OrderQuestion): number[] {
  const n = q.items.length;
  let seed = [...q.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
  const a = q.items.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.every((v, i) => v === i)) a.push(a.shift()!);
  return a;
}

const move = (arr: number[], from: number, to: number) => {
  const next = [...arr];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
};

export const order: QuestionPlugin<OrderQuestion, R> = {
  type: "order",
  label: "Put in order",
  keyHint: "Use ↑ ↓ to move a step · Enter submits",
  emptyResponse: (q) => ({ order: initialOrder(q), touched: false }),
  isAnswerable: (r) => r.touched,
  grade: (_q, r) => r.order.every((v, i) => v === i),
  Input: ({ question: q, response: r, onChange, revealed }) => (
    <ol className="space-y-2">
      {r.order.map((itemIdx, pos) => {
        const ok = itemIdx === pos;
        return (
          <li
            key={itemIdx}
            className={cn(
              "flex items-center gap-3 rounded-lg border px-3 py-2.5",
              revealed ? (ok ? "border-good/50 bg-good-soft" : "border-bad/50 bg-bad-soft") : "border-line bg-surface",
            )}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line-strong text-[12px] font-semibold text-ink-faint">
              {pos + 1}
            </span>
            <span className="flex-1 text-[15.5px] text-ink">
              <RichText text={q.items[itemIdx]} />
              {revealed && !ok && <span className="ml-2 text-[13px] text-good">→ step {itemIdx + 1}</span>}
            </span>
            {!revealed && (
              <span className="flex gap-1">
                {[
                  ["↑", pos - 1],
                  ["↓", pos + 1],
                ].map(([label, to]) => (
                  <button
                    key={label as string}
                    type="button"
                    aria-label={`Move ${label === "↑" ? "up" : "down"}`}
                    disabled={(to as number) < 0 || (to as number) >= r.order.length}
                    onClick={() => onChange({ order: move(r.order, pos, to as number), touched: true })}
                    className="h-8 w-8 rounded-md border border-line text-ink-soft hover:border-line-strong hover:text-ink disabled:opacity-30"
                  >
                    {label}
                  </button>
                ))}
              </span>
            )}
          </li>
        );
      })}
      {!revealed && !r.touched && (
        <li>
          <button type="button" onClick={() => onChange({ ...r, touched: true })} className="text-[13.5px] text-ink-faint underline underline-offset-2 hover:text-ink-soft">
            This order looks right to me
          </button>
        </li>
      )}
    </ol>
  ),
  /** "Which comes first?" and "Which comes last?" over the items. */
  toMc: (q) => {
    if (q.items.length < 3) return [];
    const first = buildOptions(q.items[0], q.items, `${q.id}~first`);
    const last = buildOptions(q.items[q.items.length - 1], q.items, `${q.id}~last`);
    return [
      { id: `${q.id}~first`, type: "mc" as const, prompt: `${stripEnd(q.prompt)}. Which comes **first**?`, ...first, explanation: q.explanation, ref: q.ref },
      { id: `${q.id}~last`, type: "mc" as const, prompt: `${stripEnd(q.prompt)}. Which comes **last**?`, ...last, explanation: q.explanation, ref: q.ref },
    ];
  },
  validate: (q) => ({
    errors: q.items.length < 3 || q.items.length > 8 ? ["order needs 3–8 items"] : [],
  }),
};
