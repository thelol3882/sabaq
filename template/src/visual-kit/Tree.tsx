import { fill, ink, stroke, textWidth, type Tone } from "./tokens";

export interface TreeNode {
  label: string;
  tone?: Tone;
  /** dashed = uncertain / hypothetical */
  uncertain?: boolean;
  /** attack trees: how children combine — all needed (AND) or any one (OR) */
  gate?: "and" | "or";
  /** small text under the box, e.g. a cost or probability */
  sub?: string;
  children?: TreeNode[];
}

/**
 * Top-down tree (family tree, classification, cladogram, attack tree, PKI hierarchy).
 * Attack trees: set `gate: "and" | "or"` on a parent; AND draws an arc across its child links.
 *   <Tree root={{ label: "Primates", children: [{ label: "Strepsirrhines" }, { label: "Haplorhines", children: [...] }] }} />
 * Leaves are spaced evenly; parents sit above the middle of their children.
 */
export function Tree({ root, levelGap = 86 }: { root: TreeNode; levelGap?: number }) {
  type P = { node: TreeNode; x: number; y: number; depth: number; parent?: P };
  const placed: P[] = [];
  let leaf = 0;
  let maxDepth = 0;
  const walk = (node: TreeNode, depth: number, parent?: P): P => {
    maxDepth = Math.max(maxDepth, depth);
    const me: P = { node, x: 0, y: depth, depth, parent };
    placed.push(me);
    const kids = (node.children ?? []).map((c) => walk(c, depth + 1, me));
    me.x = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : leaf++;
    return me;
  };
  walk(root, 0);
  const W = 680;
  const slot = W / Math.max(leaf, 1);
  const H = maxDepth * levelGap + 60;
  const px = (p: P) => p.x * slot + slot / 2;
  const py = (p: P) => p.depth * levelGap + 28;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Tree" style={{ fontFamily: "inherit" }}>
      {placed
        .filter((p) => p.parent)
        .map((p, i) => {
          const a = p.parent!;
          const midY = (py(a) + py(p)) / 2;
          return (
            <path
              key={i}
              d={`M${px(a)},${py(a) + 16} V${midY} H${px(p)} V${py(p) - 16}`}
              fill="none"
              stroke={ink.line}
              strokeWidth={1.4}
              strokeDasharray={p.node.uncertain ? "4 4" : undefined}
            />
          );
        })}
      {placed.map((p, i) => {
        const t = p.node.tone ?? "neutral";
        const w = Math.min(slot - 8, textWidth(p.node.label, 13) + 22);
        return (
          <g key={i}>
            <rect
              x={px(p) - w / 2}
              y={py(p) - 16}
              width={w}
              height={32}
              rx={8}
              fill={fill[t]}
              stroke={stroke[t]}
              strokeDasharray={p.node.uncertain ? "4 3" : undefined}
            />
            <text x={px(p)} y={py(p) + 1} fontSize={13} fontWeight={600} fill={ink.main} textAnchor="middle" dominantBaseline="middle">
              {p.node.label}
            </text>
            {p.node.sub && (
              <text x={px(p)} y={py(p) + 30} fontSize={11.5} fill={ink.soft} textAnchor="middle">
                {p.node.sub}
              </text>
            )}
            {p.node.gate && (
              <g>
                {p.node.gate === "and" && (
                  <path
                    d={`M${px(p) - 22},${py(p) + 26} Q${px(p)},${py(p) + 40} ${px(p) + 22},${py(p) + 26}`}
                    fill="none"
                    stroke={ink.main}
                    strokeWidth={1.6}
                  />
                )}
                <text x={px(p) + w / 2 + 6} y={py(p) + 1} fontSize={10.5} fontWeight={700} fill={p.node.gate === "and" ? stroke.bad : stroke.info} dominantBaseline="middle">
                  {p.node.gate.toUpperCase()}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
