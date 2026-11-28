import type { ComponentType } from "react";
import type { BlockPlugin } from "../types";
import { RichText } from "@/shared/ui/RichText";

/** A figure: a pure presentational component (usually inline SVG built with src/visual-kit). */
export interface VisualBlock {
  kind: "visual";
  title: string;
  caption?: string;
  Component: ComponentType;
}

export const visual: BlockPlugin<VisualBlock> = {
  kind: "visual",
  Render: ({ block }) => {
    const { Component } = block;
    return (
      <figure className="figure rounded-xl border border-line bg-surface p-5">
        <p className="mb-3 text-[15px] font-semibold text-ink">{block.title}</p>
        <Component />
        {block.caption && (
          <figcaption className="mt-3 text-[14px] leading-snug text-ink-faint">
            <RichText text={block.caption} />
          </figcaption>
        )}
      </figure>
    );
  },
};
