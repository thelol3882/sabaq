import type { Block } from "@/content/schema";
import { getBlockPlugin } from "@/blocks";

/** Renders one lesson block by delegating to its plug-in (src/blocks/<kind>/). */
export function BlockRenderer({ block }: { block: Block }) {
  const { Render } = getBlockPlugin(block.kind) as unknown as { Render: React.ComponentType<{ block: Block }> };
  return <Render block={block} />;
}
