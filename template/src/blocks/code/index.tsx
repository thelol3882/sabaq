import type { BlockPlugin, SourceRef } from "../types";
import { BlockTitle } from "../_shared";
import { CodeView, type LineTone } from "@/shared/ui/CodeView";
import { RichText } from "@/shared/ui/RichText";

/**
 * A code listing with marked lines: vulnerable code, the fix, a config, a command.
 * Put a vulnerable and a fixed version side by side with `variants`.
 */
export interface CodeBlock {
  kind: "code";
  title: string;
  /** one listing, or two (e.g. "Vulnerable" / "Fixed") shown side by side */
  variants: {
    label?: string;
    lang?: string;
    code: string;
    /** 1-based line numbers to mark */
    marks?: { line: number; tone: LineTone; note?: string }[];
  }[];
  /** one or two sentences under the code */
  takeaway?: string;
  ref?: SourceRef;
}

export const code: BlockPlugin<CodeBlock> = {
  kind: "code",
  Render: ({ block }) => {
    // side by side only when every line fits half the width; otherwise stack
    const longest = Math.max(...block.variants.flatMap((v) => v.code.split("\n").map((l) => l.length + (v.marks?.some((m) => m.note) ? 18 : 0))));
    const sideBySide = block.variants.length > 1 && longest <= 46;
    return (
    <div>
      <BlockTitle title={block.title} refText={block.ref} label="Code" />
      <div className={sideBySide ? "mt-3 grid grid-cols-2 gap-4" : "mt-3 space-y-3"}>
        {block.variants.map((v, i) => (
          <div key={i} className="min-w-0">
            {v.label && <p className="mb-1.5 text-[13.5px] font-semibold text-ink-soft">{v.label}</p>}
            <CodeView
              code={v.code}
              lang={v.lang}
              tones={Object.fromEntries((v.marks ?? []).map((m) => [m.line, m.tone]))}
              notes={Object.fromEntries((v.marks ?? []).filter((m) => m.note).map((m) => [m.line, m.note!]))}
            />
          </div>
        ))}
      </div>
      {block.takeaway && (
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink">
          <RichText text={block.takeaway} />
        </p>
      )}
    </div>
    );
  },
  validate: (b) => {
    const errors: string[] = [];
    if (!b.variants.length || b.variants.length > 2) errors.push(`code "${b.title}" needs 1–2 variants`);
    b.variants.forEach((v) => {
      const n = v.code.replace(/\n$/, "").split("\n").length;
      v.marks?.forEach((m) => m.line >= 1 && m.line <= n || errors.push(`code "${b.title}": mark on line ${m.line} out of range`));
      if (n > 30) errors.push(`code "${b.title}" is ${n} lines; keep listings ≤30 lines`);
    });
    return { errors };
  },
};
