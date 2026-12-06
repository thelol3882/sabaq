/**
 * Block registry. To add a block kind:
 *   1. create src/blocks/<kind>/index.tsx exporting `<Kind>Block` (type) and `<kind>` (BlockPlugin)
 *   2. add it to the `Block` union and to `blockPlugins` below.
 * Nothing else in the app needs to change.
 */
import type { BlockPlugin } from "./types";
import { bigIdea, type BigIdeaBlock } from "./bigIdea";
import { prose, type ProseBlock } from "./prose";
import { chain, type ChainBlock } from "./chain";
import { analogy, type AnalogyBlock } from "./analogy";
import { hooks, type HooksBlock } from "./hooks";
import { table, type TableBlock } from "./table";
import { compare, type CompareBlock } from "./compare";
import { traps, type TrapsBlock } from "./traps";
import { keyPoints, type KeyPointsBlock } from "./keyPoints";
import { visual, type VisualBlock } from "./visual";
import { code, type CodeBlock } from "./code";
import { formula, type FormulaBlock } from "./formula";
import { worked, type WorkedBlock } from "./worked";
import { video, type VideoBlock } from "./video";
import { image, type ImageBlock } from "./image";

export type Block =
  | BigIdeaBlock
  | ProseBlock
  | ChainBlock
  | AnalogyBlock
  | HooksBlock
  | TableBlock
  | CompareBlock
  | TrapsBlock
  | KeyPointsBlock
  | VisualBlock
  | CodeBlock
  | FormulaBlock
  | WorkedBlock
  | VideoBlock
  | ImageBlock;

export type BlockKind = Block["kind"];

// `satisfies` makes TypeScript fail if a kind in the union has no plug-in (or vice versa).
export const blockPlugins = {
  bigIdea,
  prose,
  chain,
  analogy,
  hooks,
  table,
  compare,
  traps,
  keyPoints,
  visual,
  code,
  formula,
  worked,
  video,
  image,
} satisfies { [K in BlockKind]: BlockPlugin<Extract<Block, { kind: K }>> };

export function getBlockPlugin<K extends BlockKind>(kind: K): BlockPlugin<Extract<Block, { kind: K }>> {
  return blockPlugins[kind] as unknown as BlockPlugin<Extract<Block, { kind: K }>>;
}

export type { BlockPlugin, SourceRef } from "./types";
