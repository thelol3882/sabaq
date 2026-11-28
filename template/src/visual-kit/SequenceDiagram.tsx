import { fill, ink, stroke, textWidth, type Tone } from "./tokens";

export interface SeqActor {
  id: string;
  label: string;
  tone?: Tone;
}
export type SeqStep =
  /** a message arrow between two actors (from === to draws a self-step) */
  | { from: string; to: string; label: string; sub?: string; dashed?: boolean; tone?: Tone; bad?: boolean }
  /** a note box spanning one or more actors */
  | { note: string; over: string[]; tone?: Tone };

/**
 * Message sequence chart: TLS handshake, Kerberos, Diffie–Hellman, challenge–response, attacks (MITM).
 *   <SequenceDiagram actors={[{id:"c",label:"Client"},{id:"s",label:"Server"}]}
 *     steps={[{from:"c",to:"s",label:"ClientHello",sub:"cipher suites, random"},{note:"Server picks suite",over:["s"]}]} />
 * `dashed` = response / optional; `bad: true` = attacker or failing message (red).
 */
export function SequenceDiagram({ actors, steps, numbered = true }: { actors: SeqActor[]; steps: SeqStep[]; numbered?: boolean }) {
  const W = 680;
  const top = 54;
  const rowH = 52;
  const colW = W / actors.length;
  const x = (id: string) => (actors.findIndex((a) => a.id === id) + 0.5) * colW;
  const H = top + steps.length * rowH + 20;
  let n = 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Sequence diagram" style={{ fontFamily: "inherit" }}>
      <defs>
        {(["neutral", "bad", "brand", "info", "warn", "good"] as Tone[]).map((t) => (
          <marker key={t} id={`seq-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={t === "neutral" ? ink.soft : stroke[t]} />
          </marker>
        ))}
      </defs>
      {actors.map((a) => {
        const t = a.tone ?? "neutral";
        const w = Math.min(colW - 16, textWidth(a.label, 14) + 28);
        return (
          <g key={a.id}>
            <line x1={x(a.id)} y1={top - 8} x2={x(a.id)} y2={H - 8} stroke={ink.line} strokeDasharray="3 4" />
            <rect x={x(a.id) - w / 2} y={6} width={w} height={34} rx={8} fill={fill[t]} stroke={stroke[t]} />
            <text x={x(a.id)} y={24} fontSize={14} fontWeight={600} fill={ink.main} textAnchor="middle" dominantBaseline="middle">
              {a.label}
            </text>
          </g>
        );
      })}
      {steps.map((s, i) => {
        const y = top + i * rowH + rowH / 2 + 6;
        if ("note" in s) {
          const xs = s.over.map(x);
          const l = Math.min(...xs) - colW * 0.42;
          const r = Math.max(...xs) + colW * 0.42;
          const t = s.tone ?? "warn";
          return (
            <g key={i}>
              <rect x={l} y={y - 17} width={r - l} height={30} rx={6} fill={fill[t]} stroke={stroke[t]} strokeOpacity={0.6} />
              <text x={(l + r) / 2} y={y - 1} fontSize={12.5} fill={ink.main} textAnchor="middle" dominantBaseline="middle">
                {s.note}
              </text>
            </g>
          );
        }
        n++;
        const t: Tone = s.bad ? "bad" : (s.tone ?? "neutral");
        const col = t === "neutral" ? ink.soft : stroke[t];
        const x1 = x(s.from);
        const x2 = x(s.to);
        const self = s.from === s.to;
        const leftward = self && x1 > W / 2;
        const mid = self ? (leftward ? x1 - 46 : x1 + 46) : (x1 + x2) / 2;
        const anchor = self ? (leftward ? "end" : "start") : "middle";
        return (
          <g key={i}>
            {self ? (
              <path d={leftward ? `M${x1},${y - 6} h-36 v14 h34` : `M${x1},${y - 6} h36 v14 h-34`} fill="none" stroke={col} strokeWidth={1.6} markerEnd={`url(#seq-${t})`} />
            ) : (
              <line x1={x1} y1={y} x2={x2 + (x2 > x1 ? -3 : 3)} y2={y} stroke={col} strokeWidth={1.6} strokeDasharray={s.dashed ? "6 4" : undefined} markerEnd={`url(#seq-${t})`} />
            )}
            <text x={mid} y={y - (s.sub ? 20 : 8)} fontSize={13.5} fontWeight={600} fill={s.bad ? stroke.bad : ink.main} textAnchor={anchor}>
              {numbered ? `${n}. ` : ""}
              {s.label}
            </text>
            {s.sub && (
              <text x={mid} y={y - 7} fontSize={12} fill={ink.soft} textAnchor={anchor}>
                {s.sub}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
