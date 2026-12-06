import { Fragment } from "react";

/**
 * Renders a content string with two kinds of inline markup and nothing else:
 *   **bold**   → key term
 *   *italic*   → species names, titles, foreign terms (*E. coli*)
 *   `code`     → inline code / identifiers / commands
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*?\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
          <strong key={i} className="font-semibold text-ink">
            {p.slice(2, -2)}
          </strong>
        ) : p.length > 2 && p.startsWith("*") && p.endsWith("*") && !p.startsWith("**") ? (
          <em key={i}>{p.slice(1, -1)}</em>
        ) : p.startsWith("`") && p.endsWith("`") && p.length > 2 ? (
          <code key={i} className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[0.88em] text-ink">
            {p.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}
