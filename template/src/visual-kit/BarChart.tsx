import { fill, ink, stroke, type Tone } from "./tokens";

export interface Bar {
  label: string;
  value: number;
  tone?: Tone;
  /** small text after the value, e.g. "← fastest" */
  note?: string;
}

/**
 * Horizontal bar chart for comparing a handful of quantities.
 *   <BarChart unit="ms" bars={[{ label: "HTTP/1.1", value: 420 }, { label: "HTTP/2", value: 180, tone: "brand" }]} />
 * Use REAL numbers from the sources; never illustrative ones.
 */
export function BarChart({
  bars,
  unit = "",
  max,
  labelWidth = 150,
  decimals = 0,
}: {
  bars: Bar[];
  unit?: string;
  max?: number;
  labelWidth?: number;
  decimals?: number;
}) {
  const W = 680;
  const rowH = 38;
  const H = bars.length * rowH + 8;
  const top = max ?? Math.max(...bars.map((b) => b.value)) * 1.08;
  const plotW = W - labelWidth - 150;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Bar chart" style={{ fontFamily: "inherit" }}>
      {bars.map((b, i) => {
        const y = i * rowH + 4;
        const w = Math.max(2, (b.value / top) * plotW);
        const t = b.tone ?? "neutral";
        return (
          <g key={b.label}>
            <text x={labelWidth - 12} y={y + rowH / 2 - 2} fontSize={14} fill={ink.main} textAnchor="end" dominantBaseline="middle">
              {b.label}
            </text>
            <rect x={labelWidth} y={y + 6} width={w} height={rowH - 16} rx={5} fill={fill[t]} stroke={stroke[t]} />
            <text x={labelWidth + w + 8} y={y + rowH / 2 - 2} fontSize={13} fill={ink.soft} dominantBaseline="middle">
              <tspan fontWeight={600} fill={ink.main}>
                {b.value.toFixed(decimals)}
                {unit && ` ${unit}`}
              </tspan>
              {b.note && <tspan dx={8}>{b.note}</tspan>}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
