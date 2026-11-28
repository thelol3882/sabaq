/** Shared figure palette. Colours resolve to the CSS --fig-* variables in globals.css. */
export type Tone = "brand" | "info" | "warn" | "good" | "bad" | "neutral";

export const fill: Record<Tone, string> = {
  brand: "var(--fig-brand-soft)",
  info: "var(--fig-info-soft)",
  warn: "var(--fig-warn-soft)",
  good: "var(--fig-good-soft)",
  bad: "var(--fig-bad-soft)",
  neutral: "#f0f2ee",
};

export const stroke: Record<Tone, string> = {
  brand: "var(--fig-brand)",
  info: "var(--fig-info)",
  warn: "var(--fig-warn)",
  good: "var(--fig-good)",
  bad: "var(--fig-bad)",
  neutral: "var(--fig-faint)",
};

export const ink = { main: "var(--fig-ink)", soft: "var(--fig-soft)", faint: "var(--fig-faint)", line: "var(--fig-line)" };

/** Rough text width for layout (px) at a given font size — good enough for labels. */
export const textWidth = (s: string, size = 14) => s.length * size * 0.56;
