"use client";

import { cn } from "@/shared/lib/cn";

/** Small "✦ Ask" trigger. `reveal` hides it until the parent `.group` is hovered/focused. */
export function AskButton({
  onClick,
  label = "Ask",
  reveal,
  active,
  iconOnly,
  marked,
}: {
  onClick: () => void;
  label?: string;
  reveal?: boolean;
  active?: boolean;
  /** round ✦ only, for the left margin of blocks */
  iconOnly?: boolean;
  /** a saved conversation exists: keep the button visible */
  marked?: boolean;
}) {
  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        aria-label={marked ? "Open your saved conversation about this" : "Ask the tutor about this"}
        title={marked ? "You asked about this before" : "Ask the tutor about this"}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full border text-[14px] transition-all",
          active || marked ? "border-brand bg-brand-soft text-brand" : "border-line-strong bg-surface text-brand hover:border-brand hover:bg-brand-soft",
          reveal && !active && !marked && "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100",
        )}
      >
        ✦
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px] font-medium transition-all",
        active ? "border-brand bg-brand-soft text-brand-strong" : "border-line-strong bg-surface text-ink-soft hover:border-brand hover:text-brand-strong",
        reveal && !active && "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100",
      )}
    >
      <span className="text-brand">✦</span>
      {label}
    </button>
  );
}
