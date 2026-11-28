/** "1:05", "1:02:03", "65" or 65 → seconds. */
export function toSeconds(t: string | number | undefined): number | undefined {
  if (t === undefined) return undefined;
  if (typeof t === "number") return t;
  const parts = t.trim().split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return undefined;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

export function fmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/** Accepts a bare id or any youtube.com / youtu.be URL. */
export function youtubeId(input: string): string | undefined {
  if (/^[\w-]{11}$/.test(input)) return input;
  const m = input.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m?.[1];
}
