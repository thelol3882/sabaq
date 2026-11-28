import { fill, ink, stroke, textWidth, type Tone } from "./tokens";

export interface Layer {
  label: string;
  sub?: string;
  tone?: Tone;
}
export interface LayerArrow {
  /** layer indexes (0 = top) */
  from: number;
  to: number;
  label: string;
  /** red cross = forbidden flow */
  denied?: boolean;
}

/**
 * Stacked horizontal bands, top → bottom, with optional arrows between them.
 * Security levels (Bell–LaPadula: no read up / no write down; Biba), protection rings,
 * OSI / TCP-IP stack, defence in depth.
 */
export function Layers({ layers, arrows = [], arrowsTitle }: { layers: Layer[]; arrows?: LayerArrow[]; arrowsTitle?: string }) {
  const W = 680;
  const bandW = arrows.length ? 300 : W;
  const h = 46;
  const gap = 8;
  const H = layers.length * (h + gap) + 8;
  const cy = (i: number) => 4 + i * (h + gap) + h / 2;
  // each arrow lane is as wide as its label, so labels never run into the next arrow
  const laneStart: number[] = [];
  arrows.reduce((x, a) => {
    laneStart.push(x);
    return x + Math.max(56, textWidth(a.label, 11.5) + 28);
  }, bandW + 30);
  const laneX = (k: number) => laneStart[k];
  return (
    <svg viewBox={`0 0 ${W} ${H + (arrowsTitle ? 0 : 0)}`} width="100%" role="img" aria-label="Layers" style={{ fontFamily: "inherit" }}>
      <defs>
        <marker id="lay-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill={stroke.good} />
        </marker>
        <marker id="lay-no" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill={stroke.bad} />
        </marker>
      </defs>
      {layers.map((l, i) => {
        const t = l.tone ?? "neutral";
        return (
          <g key={i}>
            <rect x={1} y={cy(i) - h / 2} width={bandW - 2} height={h} rx={8} fill={fill[t]} stroke={stroke[t]} />
            <text x={18} y={cy(i) + (l.sub ? -7 : 1)} fontSize={14.5} fontWeight={600} fill={ink.main} dominantBaseline="middle">
              {l.label}
            </text>
            {l.sub && (
              <text x={18} y={cy(i) + 11} fontSize={12} fill={ink.soft} dominantBaseline="middle">
                {l.sub}
              </text>
            )}
          </g>
        );
      })}
      {arrows.map((a, k) => {
        const lx = laneX(k);
        const y1 = cy(a.from);
        const y2 = cy(a.to) + (a.to > a.from ? -10 : 10);
        const col = a.denied ? stroke.bad : stroke.good;
        return (
          <g key={k}>
            <circle cx={lx} cy={y1} r={4} fill={col} />
            <line x1={lx} y1={y1} x2={lx} y2={y2} stroke={col} strokeWidth={2} strokeDasharray={a.denied ? "5 4" : undefined} markerEnd={`url(#${a.denied ? "lay-no" : "lay-ok"})`} />
            {a.denied && (
              <text x={lx} y={(y1 + y2) / 2 + 1} fontSize={16} fontWeight={700} fill={stroke.bad} textAnchor="middle" dominantBaseline="middle" stroke="white" strokeWidth={4} paintOrder="stroke">
                ✕
              </text>
            )}
            <text x={lx + 10} y={(y1 + y2) / 2} fontSize={11.5} fill={a.denied ? stroke.bad : ink.soft} dominantBaseline="middle">
              {a.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
