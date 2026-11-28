import { ink } from "./tokens";

export interface RiskItem {
  label: string;
  /** 1..size */
  likelihood: number;
  /** 1..size */
  impact: number;
}

const cellColor = (score: number, max: number) => {
  const r = score / max;
  if (r >= 0.6) return "var(--fig-bad-soft)";
  if (r >= 0.3) return "var(--fig-warn-soft)";
  return "var(--fig-good-soft)";
};

/**
 * Likelihood × impact grid with risks plotted as labelled dots. Risk = likelihood × impact.
 *   <RiskMatrix items={[{ label: "Phishing", likelihood: 4, impact: 3 }]} />
 */
export function RiskMatrix({
  items,
  size = 5,
  xLabel = "Likelihood",
  yLabel = "Impact",
}: {
  items: RiskItem[];
  size?: 3 | 4 | 5;
  xLabel?: string;
  yLabel?: string;
}) {
  const W = 680;
  const left = 70;
  const cell = Math.min(70, (W - left - 290) / size);
  const gridW = cell * size;
  const H = gridW + 50;
  const cx = (l: number) => left + (l - 0.5) * cell;
  const cy = (i: number) => 6 + (size - i + 0.5) * cell;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Risk matrix" style={{ fontFamily: "inherit" }}>
      {Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => {
          const l = c + 1;
          const i = size - r;
          return <rect key={`${r}-${c}`} x={left + c * cell} y={6 + r * cell} width={cell - 2} height={cell - 2} rx={4} fill={cellColor(l * i, size * size)} />;
        }),
      )}
      {Array.from({ length: size }, (_, k) => (
        <g key={k}>
          <text x={cx(k + 1)} y={6 + gridW + 16} fontSize={12} fill={ink.faint} textAnchor="middle">
            {k + 1}
          </text>
          <text x={left - 10} y={cy(k + 1)} fontSize={12} fill={ink.faint} textAnchor="end" dominantBaseline="middle">
            {k + 1}
          </text>
        </g>
      ))}
      <text x={left + gridW / 2} y={H - 4} fontSize={13} fontWeight={600} fill={ink.soft} textAnchor="middle">
        {xLabel} →
      </text>
      <text x={16} y={6 + gridW / 2} fontSize={13} fontWeight={600} fill={ink.soft} textAnchor="middle" transform={`rotate(-90 16 ${6 + gridW / 2})`}>
        {yLabel} →
      </text>
      {items.map((it, k) => {
        // spread dots that share a cell
        const same = items.filter((o) => o.likelihood === it.likelihood && o.impact === it.impact);
        const j = same.indexOf(it);
        const dx = (j - (same.length - 1) / 2) * 14;
        const x = cx(it.likelihood) + dx;
        const y = cy(it.impact);
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={6} fill="var(--fig-ink)" />
            <text x={x} y={y + 1} fontSize={9} fontWeight={700} fill="white" textAnchor="middle" dominantBaseline="middle">
              {k + 1}
            </text>
          </g>
        );
      })}
      {items.map((it, k) => (
        <text key={k} x={left + gridW + 24} y={18 + k * 22} fontSize={13} fill={ink.main} dominantBaseline="middle">
          <tspan fontWeight={700}>{k + 1}</tspan>
          <tspan dx={8}>{it.label}</tspan>
          <tspan dx={8} fill={ink.faint}>
            {it.likelihood}×{it.impact} = {it.likelihood * it.impact}
          </tspan>
        </text>
      ))}
    </svg>
  );
}
