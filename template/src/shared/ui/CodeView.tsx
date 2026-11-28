import { cn } from "@/shared/lib/cn";

export type LineTone = "bad" | "good" | "info" | "warn";

const toneRow: Record<LineTone, string> = {
  bad: "bg-bad-soft",
  good: "bg-good-soft",
  info: "bg-info-soft",
  warn: "bg-warn-soft",
};
const toneBar: Record<LineTone, string> = {
  bad: "bg-bad",
  good: "bg-good",
  info: "bg-info",
  warn: "bg-warn",
};

/**
 * Plain monospace code with line numbers, per-line tones and optional click-to-select lines.
 * No syntax highlighting on purpose: colour is reserved for meaning (bad / good / selected).
 */
export function CodeView({
  code,
  lang,
  tones = {},
  notes = {},
  selectable,
  selected = [],
  onToggle,
  disabled,
}: {
  code: string;
  lang?: string;
  /** 1-based line → tone */
  tones?: Record<number, LineTone>;
  /** 1-based line → note shown at the end of the line */
  notes?: Record<number, string>;
  selectable?: boolean;
  selected?: number[];
  onToggle?: (line: number) => void;
  disabled?: boolean;
}) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-[#fafbf8]">
      {lang && (
        <div className="border-b border-line px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
          {lang}
        </div>
      )}
      <div className="overflow-x-auto py-2 font-mono text-[13.5px] leading-[1.65]">
        {lines.map((l, i) => {
          const n = i + 1;
          const tone = tones[n];
          const isSel = selected.includes(n);
          const Row = selectable ? "button" : "div";
          return (
            <Row
              key={i}
              type={selectable ? "button" : undefined}
              disabled={selectable ? disabled : undefined}
              onClick={selectable ? () => onToggle?.(n) : undefined}
              className={cn(
                "relative flex w-full min-w-max items-start pr-4 text-left",
                tone && toneRow[tone],
                isSel && !tone && "bg-brand-soft",
                selectable && !disabled && "cursor-pointer hover:bg-subtle",
              )}
            >
              {(tone || isSel) && (
                <span className={cn("absolute inset-y-0 left-0 w-[3px]", tone ? toneBar[tone] : "bg-brand")} />
              )}
              <span className="w-10 shrink-0 select-none pr-3 text-right text-ink-faint">{n}</span>
              <span className="whitespace-pre text-ink">{l || " "}</span>
              {notes[n] && <span className="ml-6 whitespace-nowrap font-sans text-[12.5px] text-ink-soft">← {notes[n]}</span>}
            </Row>
          );
        })}
      </div>
    </div>
  );
}
