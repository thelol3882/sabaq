import type { BlockPlugin, SourceRef } from "../types";
import { BlockTitle } from "../_shared";
import { RichText } from "@/shared/ui/RichText";
import { cn } from "@/shared/lib/cn";

/** Compact must-know table. Exam-relevant rows only. */
export interface TableBlock {
  kind: "table";
  title: string;
  columns: string[];
  rows: string[][];
  ref?: SourceRef;
}

export const table: BlockPlugin<TableBlock> = {
  kind: "table",
  Render: ({ block }) => (
    <div>
      <BlockTitle title={block.title} refText={block.ref} label="Must know" />
      <div className="mt-3 overflow-hidden rounded-xl border border-line">
        <table className="w-full border-collapse text-left text-[14.5px]">
          <thead className="bg-subtle text-ink-soft">
            <tr>
              {block.columns.map((c) => (
                <th key={c} className="px-4 py-2.5 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, i) => (
              <tr key={i} className="border-t border-line bg-surface align-top">
                {row.map((cell, j) => (
                  <td key={j} className={cn("px-4 py-2.5 leading-snug", j === 0 ? "font-medium text-ink" : "text-ink-soft")}>
                    <RichText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ),
  validate: (b) => ({
    errors: b.rows.some((r) => r.length !== b.columns.length)
      ? [`table "${b.title}" has a row with the wrong number of cells`]
      : [],
  }),
};
