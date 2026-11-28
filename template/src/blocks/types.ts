import type { ComponentType } from "react";

/** Source reference, e.g. "L20 S4–S10", "Textbook p. 228". */
export type SourceRef = string;

/**
 * A lesson block plug-in. One folder per block kind under src/blocks/<kind>/.
 * To add a block kind: create the folder (type + plugin), then register it in src/blocks/index.ts.
 */
export interface BlockPlugin<B extends { kind: string }> {
  kind: B["kind"];
  /** Pure presentational renderer. */
  Render: ComponentType<{ block: B }>;
  /** Structural checks run by `npm run validate`. Return human-readable problems. */
  validate?: (block: B) => { errors?: string[]; warnings?: string[] };
}
