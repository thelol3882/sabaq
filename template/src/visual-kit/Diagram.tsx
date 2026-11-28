import { fill, ink, stroke, textWidth, type Tone } from "./tokens";

export interface DNode {
  id: string;
  label: string;
  sub?: string;
  /** grid position: column and row, 0-based; fractions allowed (e.g. col 1.5) */
  col: number;
  row: number;
  /** box (default), round (actor/endpoint), xor (⊕), key, db (cylinder), doc (certificate/message) */
  shape?: "box" | "round" | "xor" | "key" | "db" | "doc";
  tone?: Tone;
  dashed?: boolean;
}
export interface DEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  tone?: Tone;
  /** route: straight (default), or elbow going horizontal-first ("hv") / vertical-first ("vh") */
  route?: "straight" | "hv" | "vh";
}

/**
 * General box-and-arrow diagram on a grid. You place nodes by (col,row); edges are drawn
 * between node borders. Covers block-cipher modes (CBC with ⊕), PKI chains of trust,
 * signature sign/verify, Kerberos architecture, database / OS components.
 *   <Diagram cols={4} rows={3} nodes={[...]} edges={[...]} />
 */
export function Diagram({ nodes, edges, cols, rows, cellH = 92 }: { nodes: DNode[]; edges: DEdge[]; cols: number; rows: number; cellH?: number }) {
  const W = 680;
  const cellW = W / cols;
  const H = rows * cellH;
  const size = (n: DNode) => {
    if (n.shape === "xor") return { w: 30, h: 30 };
    if (n.shape === "key") return { w: Math.max(70, textWidth(n.label, 12.5) + 34), h: 30 };
    const w = Math.min(cellW - 14, Math.max(textWidth(n.label, 13.5), textWidth(n.sub ?? "", 11.5)) + 26);
    return { w, h: n.sub ? 48 : 38 };
  };
  // place nodes on the grid, then nudge any that would stick out of the canvas
  const pos = new Map(
    nodes.map((n) => {
      const { w } = size(n);
      const x = Math.min(Math.max((n.col + 0.5) * cellW, w / 2 + 2), W - w / 2 - 2);
      return [n.id, { x, y: (n.row + 0.5) * cellH, n }];
    }),
  );
  /** point on the node border towards (tx,ty) */
  const border = (id: string, tx: number, ty: number) => {
    const p = pos.get(id)!;
    const { w, h } = size(p.n);
    const dx = tx - p.x;
    const dy = ty - p.y;
    if (p.n.shape === "xor") {
      const d = Math.hypot(dx, dy) || 1;
      return { x: p.x + (dx / d) * 15, y: p.y + (dy / d) * 15 };
    }
    const s = Math.min(w / 2 / Math.abs(dx || 1e-6), h / 2 / Math.abs(dy || 1e-6));
    return { x: p.x + dx * s, y: p.y + dy * s };
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Diagram" style={{ fontFamily: "inherit" }}>
      <defs>
        {(["neutral", "bad", "brand", "info", "warn", "good"] as Tone[]).map((t) => (
          <marker key={t} id={`dg-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={t === "neutral" ? ink.soft : stroke[t]} />
          </marker>
        ))}
      </defs>
      {edges.map((e, i) => {
        const a = pos.get(e.from);
        const b = pos.get(e.to);
        if (!a || !b) return null;
        const t = e.tone ?? "neutral";
        const col = t === "neutral" ? ink.soft : stroke[t];
        let d: string;
        let lx: number;
        let ly: number;
        // label offset: perpendicular to the edge, on its upper side, so it never sits on the line
        const ex = b.x - a.x;
        const ey = b.y - a.y;
        const len = Math.hypot(ex, ey) || 1;
        let nx = -ey / len;
        let ny = ex / len;
        if (ny > 0 || (ny === 0 && nx > 0)) {
          nx = -nx;
          ny = -ny;
        }
        const horizontal = Math.abs(ey) < 4;
        if (e.route === "hv" || e.route === "vh") {
          const corner = e.route === "hv" ? { x: b.x, y: a.y } : { x: a.x, y: b.y };
          const s = border(e.from, corner.x, corner.y);
          const f = border(e.to, corner.x, corner.y);
          d = `M${s.x},${s.y} L${corner.x},${corner.y} L${f.x},${f.y}`;
          lx = corner.x;
          ly = corner.y;
        } else {
          const s = border(e.from, b.x, b.y);
          const f = border(e.to, a.x, a.y);
          d = `M${s.x},${s.y} L${f.x},${f.y}`;
          lx = (s.x + f.x) / 2;
          ly = (s.y + f.y) / 2;
        }
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={col} strokeWidth={1.6} strokeDasharray={e.dashed ? "6 4" : undefined} markerEnd={`url(#dg-${t})`} />
            {e.label && (
              <text
                x={e.route || horizontal ? lx : lx + nx * 9}
                y={e.route || horizontal ? ly - 6 : ly + ny * 9 + 4}
                fontSize={12}
                fill={ink.soft}
                textAnchor={e.route || horizontal ? "middle" : nx < 0 ? "end" : "start"}
                stroke="var(--color-surface, white)"
                strokeWidth={4}
                paintOrder="stroke"
              >
                {e.label}
              </text>
            )}
          </g>
        );
      })}
      {nodes.map((n) => {
        const p = pos.get(n.id)!;
        const { w, h } = size(n);
        const t = n.tone ?? "neutral";
        const dash = n.dashed ? "5 4" : undefined;
        if (n.shape === "xor") {
          return (
            <g key={n.id}>
              <circle cx={p.x} cy={p.y} r={15} fill="white" stroke={ink.main} strokeWidth={1.6} />
              <path d={`M${p.x - 15},${p.y} H${p.x + 15} M${p.x},${p.y - 15} V${p.y + 15}`} stroke={ink.main} strokeWidth={1.6} />
            </g>
          );
        }
        const shapeEl =
          n.shape === "round" ? (
            <rect x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} rx={h / 2} fill={fill[t]} stroke={stroke[t]} strokeDasharray={dash} />
          ) : n.shape === "db" ? (
            <g>
              <path
                d={`M${p.x - w / 2},${p.y - h / 2 + 6} v${h - 12} a${w / 2},6 0 0 0 ${w},0 v-${h - 12}`}
                fill={fill[t]}
                stroke={stroke[t]}
                strokeDasharray={dash}
              />
              <ellipse cx={p.x} cy={p.y - h / 2 + 6} rx={w / 2} ry={6} fill={fill[t]} stroke={stroke[t]} />
            </g>
          ) : n.shape === "doc" ? (
            <path
              d={`M${p.x - w / 2},${p.y - h / 2} h${w - 12} l12,12 v${h - 12} h-${w} z`}
              fill={fill[t]}
              stroke={stroke[t]}
              strokeDasharray={dash}
            />
          ) : n.shape === "key" ? (
            <g>
              <circle cx={p.x - w / 2 + 12} cy={p.y} r={9} fill={fill[t === "neutral" ? "warn" : t]} stroke={stroke[t === "neutral" ? "warn" : t]} strokeWidth={1.6} />
              <circle cx={p.x - w / 2 + 12} cy={p.y} r={3} fill="white" />
            </g>
          ) : (
            <rect x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} rx={8} fill={fill[t]} stroke={stroke[t]} strokeDasharray={dash} />
          );
        const tx = n.shape === "key" ? p.x - w / 2 + 28 : p.x;
        return (
          <g key={n.id}>
            {shapeEl}
            <text
              x={tx}
              y={p.y + (n.sub ? -7 : 1) + (n.shape === "db" ? 3 : 0)}
              fontSize={n.shape === "key" ? 12.5 : 13.5}
              fontWeight={600}
              fill={ink.main}
              textAnchor={n.shape === "key" ? "start" : "middle"}
              dominantBaseline="middle"
            >
              {n.label}
            </text>
            {n.sub && (
              <text x={tx} y={p.y + 11 + (n.shape === "db" ? 3 : 0)} fontSize={11.5} fill={ink.soft} textAnchor="middle" dominantBaseline="middle">
                {n.sub}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
