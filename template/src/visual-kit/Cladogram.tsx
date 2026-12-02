import { ink, stroke, textWidth } from "./tokens";

export interface CladeNode {
  /** leaf: taxon name. internal: clade name (drawn as a bracket over its leaves); optional */
  label?: string;
  /** leaf only: small second line, e.g. "lemurs, lorises" */
  sub?: string;
  /** shared-derived traits that evolved on the branch leading to this node (root: ancestral traits) */
  traits?: string[];
  children?: CladeNode[];
}

type P = { node: CladeNode; x: number; y: number; lo: number; hi: number; parent?: P; leaf: boolean };

/**
 * Slanted cladogram with traits marked on the branch where they evolved.
 *   <Cladogram root={{ traits: ["nails instead of claws"], children: [
 *     { label: "Strepsirrhines", children: [{ label: "Lemurs" }, { label: "Lorises" }], traits: ["tooth comb"] },
 *     { label: "Haplorhines", traits: ["post-orbital wall"], children: [ ... ] } ] }} />
 * Leaves are spaced evenly; each node sits under the middle of its leaves, so branches are straight lines.
 */
export function Cladogram({ root, slope = 0.85 }: { root: CladeNode; slope?: number }) {
  const W = 680;
  // 1. leaves in order
  const leaves: CladeNode[] = [];
  const collect = (n: CladeNode) => (n.children?.length ? n.children.forEach(collect) : leaves.push(n));
  collect(root);
  // reserve room on the right for trait labels on the right-hand branches
  const hasTraits = (n: CladeNode): boolean => n !== root && !!n.traits?.length || !!n.children?.some(hasTraits);
  const rightPad = hasTraits(root) ? 130 : 0;
  const slot = (W - rightPad) / leaves.length;
  const leafX = (i: number) => (i + 0.5) * slot;

  // 2. clade brackets (named internal nodes). Row = nesting depth from the leaves, so a clade's
  //    bracket always sits above the brackets of the clades inside it (like a textbook cladogram).
  const named: { label: string; lo: number; hi: number; row: number }[] = [];
  let li = 0;
  const span = (n: CladeNode): { lo: number; hi: number; row: number } => {
    if (!n.children?.length) {
      const i = li++;
      return { lo: i, hi: i, row: -1 };
    }
    const kids = n.children.map(span);
    const lo = kids[0].lo;
    const hi = kids[kids.length - 1].hi;
    const inner = Math.max(...kids.map((c) => c.row));
    if (n.label && n !== root) {
      named.push({ label: n.label, lo, hi, row: inner + 1 });
      return { lo, hi, row: inner + 1 };
    }
    return { lo, hi, row: inner };
  };
  span(root);
  const rowCount = named.length ? Math.max(...named.map((c) => c.row)) + 1 : 0;
  const rows = { length: rowCount };
  const rowOf = named.map((c) => c.row);
  const bracketH = 24;
  const top = rows.length * bracketH + 6;
  const leafLabelY = top + 14;
  const leafTipY = top + (leaves.some((l) => l.sub) ? 46 : 30);

  // 3. node positions
  const placed: P[] = [];
  let k = 0;
  const place = (n: CladeNode, parent?: P): P => {
    if (!n.children?.length) {
      const i = k++;
      const p: P = { node: n, x: leafX(i), y: leafTipY, lo: i, hi: i, parent, leaf: true };
      placed.push(p);
      return p;
    }
    const me: P = { node: n, x: 0, y: 0, lo: 0, hi: 0, parent, leaf: false };
    placed.push(me);
    const kids = n.children.map((c) => place(c, me));
    me.lo = kids[0].lo;
    me.hi = kids[kids.length - 1].hi;
    me.x = (leafX(me.lo) + leafX(me.hi)) / 2;
    me.y = leafTipY + ((leafX(me.hi) - leafX(me.lo)) / 2) * slope * 2;
    return me;
  };
  const rootP = place(root);
  const rootTraits = root.traits ?? [];
  const stemEnd = rootP.y + 34;
  const H = stemEnd + Math.max(0, rootTraits.length * 17 - 10) + 14;

  // a trait tick + label at point (x, y), on the outer side of its branch (left-going branch →
  // label on the left), switching sides only if the label would leave the canvas
  const tick = (x: number, y: number, text: string, key: string, goesLeft: boolean) => {
    const w = textWidth(text, 12.5);
    let right = !goesLeft;
    if (right && x + 18 + w > W - 4) right = false;
    if (!right && x - 18 - w < 4) right = true;
    return (
      <g key={key}>
        <line x1={x - 11} y1={y} x2={x + 11} y2={y} stroke={stroke.good} strokeWidth={4} strokeLinecap="round" />
        <text
          x={right ? x + 16 : x - 16}
          y={y + 1}
          fontSize={12.5}
          fill={ink.main}
          textAnchor={right ? "start" : "end"}
          dominantBaseline="middle"
          stroke="white"
          strokeWidth={4}
          paintOrder="stroke"
        >
          {text}
        </text>
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Cladogram" style={{ fontFamily: "inherit" }}>
      {/* clade brackets */}
      {named.map((c, i) => {
        const y = (rows.length - 1 - rowOf[i]) * bracketH + 4;
        const x1 = c.lo * slot + 6;
        const x2 = (c.hi + 1) * slot - 6;
        return (
          <g key={c.label}>
            <rect x={x1} y={y} width={x2 - x1} height={bracketH - 6} rx={4} fill="none" stroke="var(--fig-good)" strokeOpacity={0.55} />
            <text x={(x1 + x2) / 2} y={y + (bracketH - 6) / 2 + 1} fontSize={12.5} fontWeight={600} fill={ink.main} textAnchor="middle" dominantBaseline="middle">
              {c.label}
            </text>
          </g>
        );
      })}
      {/* leaf names */}
      {leaves.map((l, i) => (
        <g key={i}>
          <text x={leafX(i)} y={leafLabelY} fontSize={13} fontWeight={600} fill={ink.main} textAnchor="middle" dominantBaseline="middle">
            {l.label}
          </text>
          {l.sub && (
            <text x={leafX(i)} y={leafLabelY + 16} fontSize={11.5} fill={ink.soft} textAnchor="middle" dominantBaseline="middle">
              {l.sub}
            </text>
          )}
        </g>
      ))}
      {/* branches */}
      {placed
        .filter((p) => p.parent)
        .map((p, i) => (
          <line key={i} x1={p.parent!.x} y1={p.parent!.y} x2={p.x} y2={p.y} stroke={ink.main} strokeWidth={2.2} strokeLinecap="round" />
        ))}
      <line x1={rootP.x} y1={rootP.y} x2={rootP.x} y2={stemEnd} stroke={ink.main} strokeWidth={2.2} strokeLinecap="round" />
      {/* traits on branches: spread along the branch, nearest the parent first */}
      {placed
        .filter((p) => p.parent && p.node.traits?.length)
        .flatMap((p) =>
          p.node.traits!.map((t, j, arr) => {
            const f = (j + 1) / (arr.length + 1);
            const a = p.parent!;
            return tick(a.x + (p.x - a.x) * f * 0.85, a.y + (p.y - a.y) * f * 0.85, t, `${p.x}-${j}`, p.x < a.x);
          }),
        )}
      {/* ancestral traits on the root stem */}
      {rootTraits.length > 0 && (
        <g>
          <line x1={rootP.x - 11} y1={rootP.y + 20} x2={rootP.x + 11} y2={rootP.y + 20} stroke={stroke.good} strokeWidth={4} strokeLinecap="round" />
          {rootTraits.map((t, j) => (
            <text key={j} x={rootP.x + 18} y={rootP.y + 20 + j * 17} fontSize={12.5} fill={ink.main} dominantBaseline="middle">
              {j === 0 ? "Ancestral: " : ""}
              {t}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}
