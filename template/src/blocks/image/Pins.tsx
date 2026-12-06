"use client";

import { cn } from "@/shared/lib/cn";
import type { ImagePin } from "./types";

/**
 * Numbered markers over an image. In test mode labels are hidden until a pin (or its legend row)
 * is clicked, so the reader recalls the name first.
 * `chips` shows each label next to its pin (viewer); otherwise only on hover (inline).
 * `counterScale` keeps pins the same size on screen while the image is zoomed.
 */
export function PinLayer({
  pins,
  testMode,
  revealed,
  onReveal,
  chips,
  counterScale = 1,
  active,
  onHover,
}: {
  pins: ImagePin[];
  testMode: boolean;
  revealed: Set<number>;
  onReveal: (i: number) => void;
  chips?: boolean;
  counterScale?: number;
  active?: number | null;
  onHover?: (i: number | null) => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {pins.map((p, i) => {
        const shown = !testMode || revealed.has(i);
        const hot = active === i;
        return (
          <div
            key={i}
            className="absolute"
            style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, transform: `translate(-50%, -50%) scale(${counterScale})` }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReveal(i);
              }}
              onMouseEnter={() => onHover?.(i)}
              onMouseLeave={() => onHover?.(null)}
              aria-label={shown ? `${i + 1}: ${p.label}` : `Pin ${i + 1}: click to reveal`}
              className={cn(
                "peer pointer-events-auto flex h-[22px] min-w-[22px] items-center justify-center rounded-full border-2 border-white px-1 text-[11.5px] font-bold text-white shadow-[0_1px_4px_rgba(0,0,0,0.45)] transition-transform",
                testMode && !shown ? "bg-warn" : "bg-brand",
                hot && "scale-125",
              )}
            >
              {i + 1}
            </button>
            <span
              className={cn(
                "pointer-events-none absolute left-[calc(100%+6px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-ink/90 px-2 py-0.5 text-[12.5px] font-medium text-white shadow transition-opacity",
                shown && (chips || hot) ? "opacity-100" : "opacity-0",
                shown && !chips && "peer-hover:opacity-100",
              )}
            >
              {p.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** The numbered list that goes with the pins. In test mode each row is a blur you click to reveal. */
export function PinLegend({
  pins,
  testMode,
  revealed,
  onReveal,
  active,
  onHover,
  dark,
}: {
  pins: ImagePin[];
  testMode: boolean;
  revealed: Set<number>;
  onReveal: (i: number) => void;
  active?: number | null;
  onHover?: (i: number | null) => void;
  dark?: boolean;
}) {
  return (
    <ol className="space-y-1">
      {pins.map((p, i) => {
        const shown = !testMode || revealed.has(i);
        return (
          <li key={i}>
            <button
              type="button"
              onClick={() => onReveal(i)}
              onMouseEnter={() => onHover?.(i)}
              onMouseLeave={() => onHover?.(null)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-md px-1.5 py-1 text-left text-[14px] transition-colors",
                dark ? "hover:bg-white/10" : "hover:bg-subtle",
                active === i && (dark ? "bg-white/10" : "bg-subtle"),
              )}
            >
              <span
                className={cn(
                  "flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-bold text-white",
                  testMode && !shown ? "bg-warn" : "bg-brand",
                )}
              >
                {i + 1}
              </span>
              {shown ? (
                <span className={dark ? "text-white/90" : "text-ink"}>{p.label}</span>
              ) : (
                <span className={cn("select-none rounded px-2 text-[13px] blur-[3px]", dark ? "bg-white/15 text-white/60" : "bg-subtle text-ink-faint")}>
                  {"■".repeat(Math.max(5, Math.min(14, p.label.length)))}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** "Test yourself" switch shared by the inline block and the viewer. */
export function TestToggle({ on, onChange, dark }: { on: boolean; onChange: (v: boolean) => void; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      title="Hide the labels and recall them first (L)"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px] font-medium transition-colors",
        dark
          ? on
            ? "border-warn bg-warn/25 text-white"
            : "border-white/25 text-white/80 hover:bg-white/10"
          : on
            ? "border-warn bg-warn-soft text-warn"
            : "border-line-strong bg-surface text-ink-soft hover:border-ink-faint",
      )}
    >
      <span aria-hidden>{on ? "◉" : "○"}</span>
      {on ? "Testing: labels hidden" : "Test yourself"}
    </button>
  );
}
