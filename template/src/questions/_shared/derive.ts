/** Deterministic helpers for questions derived from other questions. */

/** Small seeded RNG from a string, so derived questions look the same every time. */
export function seeded(seed: string) {
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
  return () => ((h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32);
}

/** Pick the correct option plus up to `n - 1` distractors and shuffle them; returns options + answer index. */
export function buildOptions(correct: string, pool: string[], seed: string, n = 4): { options: string[]; answer: number } {
  const rnd = seeded(seed);
  const others = [...new Set(pool.filter((p) => p !== correct))];
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const options = [correct, ...others.slice(0, n - 1)];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { options, answer: options.indexOf(correct) };
}

export const stripEnd = (s: string) => s.trim().replace(/[.:?]+$/, "");
