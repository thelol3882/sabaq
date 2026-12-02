/**
 * Diagram kit: data-driven SVG figures that match the app palette.
 * Use inside a `visual` block: `Component: () => <Timeline ... />`.
 * To add a figure type: create src/visual-kit/<Name>.tsx using ./tokens, export it here,
 * and add an example to a gallery module (00-how-to-study or an example course).
 * One-off figures that don't generalise belong in the module's own visuals/ folder.
 */
export { Timeline, type TimelineItem } from "./Timeline";
export { BarChart, type Bar } from "./BarChart";
export { Flow, type FlowStep } from "./Flow";
export { Tree, type TreeNode } from "./Tree";
export { SequenceDiagram, type SeqActor, type SeqStep } from "./SequenceDiagram";
export { Layers, type Layer, type LayerArrow } from "./Layers";
export { RiskMatrix, type RiskItem } from "./RiskMatrix";
export { Diagram, type DNode, type DEdge } from "./Diagram";
export { Cladogram, type CladeNode } from "./Cladogram";
export { fill, stroke, ink, textWidth, type Tone } from "./tokens";
