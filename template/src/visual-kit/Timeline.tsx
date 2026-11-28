/**
 * Data-driven lane timeline (one row per item). Use inside a `visual` block:
 *
 *   const Fig = () => <Timeline scale="linear" from={2500} to={0} unit="years ago" ticks={[2500,2000,1500,1000,500,0]}
 *                         items={[{ label: "Roman Empire (West)", start: 2050, end: 1550, note: "27 BC → AD 476" }]} />;
 *
 * Time runs left (old) → right (young). Values are "years ago" in the given unit.
 */
import { fill, stroke, type Tone } from "./tokens";

export interface TimelineItem {
  label: string;
  start: number;
  /** omit for a point event */
  end?: number;
  note?: string;
  tone?: Tone;
  /** dashed outline = uncertain / mostly DNA etc. */
  uncertain?: boolean;
}

export function Timeline({
  items,
  from,
  to,
  ticks,
  unit,
  scale = "linear",
  labelWidth = 170,
}: {
  items: TimelineItem[];
  from: number;
  to: number;
  ticks: number[];
  unit: string;
  scale?: "linear" | "log";
  labelWidth?: number;
}) {
  const W = 760;
  const rowH = 40;
  const top = 10;
  const x0 = labelWidth;
  const x1 = W - 20;
  const f = (v: number) => (scale === "log" ? Math.log10(v) : v);
  const x = (v: number) => x0 + ((f(from) - f(v)) / (f(from) - f(to))) * (x1 - x0);
  const H = top + items.length * rowH + 40;
  const axisY = top + items.length * rowH + 6;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Timeline" style={{ fontFamily: "inherit" }}>
      {items.map((it, i) => {
        const y = top + i * rowH;
        const tone = it.tone ?? "brand";
        const xa = x(it.start);
        const xb = it.end !== undefined ? x(it.end) : xa;
        return (
          <g key={it.label + i}>
            <text x={12} y={y + 19} fontSize={14} fontWeight={600} fill="var(--fig-ink)" dominantBaseline="middle">
              {it.label}
            </text>
            {it.end !== undefined ? (
              <rect
                x={xa}
                y={y + 5}
                width={Math.max(4, xb - xa)}
                height={28}
                rx={6}
                fill={fill[tone]}
                stroke={stroke[tone]}
                strokeWidth={1}
                strokeDasharray={it.uncertain ? "5 4" : undefined}
              />
            ) : (
              <circle cx={xa} cy={y + 19} r={6} fill={stroke[tone]} />
            )}
            {it.note && (() => {
              // Notes go inside wide bars; otherwise beside the mark, flipping left near the right edge.
              const noteW = it.note.length * 6.8 + 16;
              const inside = it.end !== undefined && xb - xa > noteW;
              const right = Math.max(xa, xb) + 12;
              const fitsRight = right + noteW < W;
              const tx = inside ? (xa + xb) / 2 : fitsRight ? right : Math.min(xa, xb) - 12;
              const anchor = inside ? "middle" : fitsRight ? "start" : "end";
              return (
                <text x={tx} y={y + 19} fontSize={12.5} fill="var(--fig-soft)" textAnchor={anchor} dominantBaseline="middle">
                  {it.note}
                </text>
              );
            })()}
          </g>
        );
      })}
      <line x1={x0} x2={x1} y1={axisY} y2={axisY} stroke="var(--fig-line)" />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={axisY - 4} y2={axisY + 4} stroke="var(--fig-line)" />
          <text x={x(t)} y={axisY + 20} fontSize={12} fill="var(--fig-faint)" textAnchor="middle">
            {t >= 1000 && unit === "ka" ? `${t / 1000} Ma` : `${t} ${unit}`}
          </text>
        </g>
      ))}
    </svg>
  );
}
