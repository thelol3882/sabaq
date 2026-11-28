import { fill, ink, stroke, type Tone } from "./tokens";

export interface FlowStep {
  label: string;
  /** second line, smaller */
  sub?: string;
  tone?: Tone;
}

/**
 * Left-to-right chain of boxes joined by arrows — the picture version of a `chain` block.
 *   <Flow steps={[{ label: "Hotter climate" }, { label: "Sweat cooling", tone: "brand" }, { label: "Long-distance running" }]} />
 * Keep labels short (≤ 18 chars); 3–5 steps fit one row.
 */
export function Flow({ steps, edgeLabels = [] }: { steps: FlowStep[]; edgeLabels?: string[] }) {
  const W = 680;
  const gap = 34;
  const boxW = (W - gap * (steps.length - 1)) / steps.length;
  const H = 96;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Flow" style={{ fontFamily: "inherit" }}>
      <defs>
        <marker id="flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill={ink.faint} />
        </marker>
      </defs>
      {steps.map((s, i) => {
        const x = i * (boxW + gap);
        const t = s.tone ?? "neutral";
        return (
          <g key={i}>
            <rect x={x + 1} y={18} width={boxW - 2} height={60} rx={10} fill={fill[t]} stroke={stroke[t]} />
            <text x={x + boxW / 2} y={s.sub ? 42 : 49} fontSize={14} fontWeight={600} fill={ink.main} textAnchor="middle" dominantBaseline="middle">
              {s.label}
            </text>
            {s.sub && (
              <text x={x + boxW / 2} y={61} fontSize={12} fill={ink.soft} textAnchor="middle" dominantBaseline="middle">
                {s.sub}
              </text>
            )}
            {i < steps.length - 1 && (
              <>
                <line x1={x + boxW + 3} y1={48} x2={x + boxW + gap - 3} y2={48} stroke={ink.faint} strokeWidth={1.6} markerEnd="url(#flow-arrow)" />
                {edgeLabels[i] && (
                  <text x={x + boxW + gap / 2} y={10} fontSize={11} fill={ink.faint} textAnchor="middle">
                    {edgeLabels[i]}
                  </text>
                )}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
