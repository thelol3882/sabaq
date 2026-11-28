import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

export type OptionState = "idle" | "right" | "wrong" | "missed";

/** A selectable answer row used by choice-style question types. */
export function Option({
  index,
  selected,
  state,
  disabled,
  onClick,
  kind,
  children,
}: {
  index: number;
  selected: boolean;
  state: OptionState;
  disabled: boolean;
  onClick: () => void;
  kind: "radio" | "checkbox";
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-[15.5px] leading-snug transition-colors",
        state === "idle" &&
          (selected ? "border-brand bg-brand-soft text-ink" : "border-line bg-surface text-ink hover:border-line-strong"),
        state === "right" && "border-good/50 bg-good-soft text-ink",
        state === "wrong" && "border-bad/50 bg-bad-soft text-ink",
        state === "missed" && "border-dashed border-good/50 bg-surface text-ink",
        disabled && "cursor-default",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-[11px] font-semibold",
          kind === "radio" ? "rounded-full" : "rounded",
          selected ? "border-brand bg-brand text-white" : "border-line-strong text-ink-faint",
        )}
      >
        {selected ? "✓" : index + 1}
      </span>
      <span className="flex-1">{children}</span>
      {state === "right" && <span className="text-sm font-medium text-good">Correct</span>}
      {state === "wrong" && <span className="text-sm font-medium text-bad">Your pick</span>}
      {state === "missed" && <span className="text-sm font-medium text-good">Missed</span>}
    </button>
  );
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
