"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/shared/lib/cn";
import { RichText } from "@/shared/ui/RichText";
import { html5Engine, youtubeEngine, type VideoEngine } from "./engines";
import { fmt } from "./time";

export interface Chapter {
  at: number;
  label: string;
  /** what to notice in this part (shown when the chapter is active) */
  note?: string;
}

export type VideoSource = { kind: "youtube"; id: string } | { kind: "file"; src: string; poster?: string };

const RATES = [1, 1.25, 1.5, 1.75, 2];

/**
 * Study video player: plays only the useful clip [start, end], shows chapters on the scrubber
 * and as a clickable list with notes, speed control, ±10 s, and "replay chapter".
 * The same controls drive a local <video> file or a YouTube embed (engines.ts).
 */
export function VideoPlayer({
  source,
  start = 0,
  end,
  chapters = [],
}: {
  source: VideoSource;
  start?: number;
  end?: number;
  chapters?: Chapter[];
}) {
  const engine = useRef<VideoEngine | null>(null);
  const videoEl = useRef<HTMLVideoElement>(null);
  const ytHost = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [t, setT] = useState(start);
  const [dur, setDur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [started, setStarted] = useState(false);

  const clipEnd = end ?? dur;
  const clipLen = Math.max(1, clipEnd - start);

  // Identity of the video. The effect depends on this string, not on the `source` object,
  // because parents create a new object on every render; depending on the object would
  // destroy and re-create the YouTube player each time the lesson page re-renders.
  const sourceKey = source.kind === "youtube" ? `yt:${source.id}` : `file:${source.src}`;

  // mount the engine (once per video)
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setStarted(false);
    if (source.kind === "file" && videoEl.current) {
      engine.current = html5Engine(videoEl.current);
      const v = videoEl.current;
      const onMeta = () => {
        if (start) v.currentTime = start;
        setDur(v.duration);
        setReady(true);
      };
      if (v.readyState >= 1) onMeta();
      else v.addEventListener("loadedmetadata", onMeta, { once: true });
    }
    const container = ytHost.current;
    if (source.kind === "youtube" && container) {
      // exactly one player element in the frame: the API replaces `host` with its iframe
      container.replaceChildren();
      const host = document.createElement("div");
      container.appendChild(host);
      youtubeEngine(host, source.id, start).then((e) => {
        if (cancelled) {
          e.destroy();
          return;
        }
        engine.current = e;
        setDur(e.duration());
        setReady(true);
      });
    }
    return () => {
      cancelled = true;
      engine.current?.destroy();
      engine.current = null;
      container?.replaceChildren();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sourceKey stands in for `source`
  }, [sourceKey, start]);

  // poll time (works for both engines), stop at clip end
  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const e = engine.current;
      if (!e) return;
      const now = e.time();
      setT(now);
      setPlaying(e.playing());
      if (!dur) setDur(e.duration());
      if (end !== undefined && now >= end && e.playing()) {
        e.pause();
        e.seek(end);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [ready, end, dur]);

  const seek = useCallback(
    (s: number) => {
      const target = Math.min(Math.max(s, start), clipEnd || s);
      engine.current?.seek(target);
      setT(target);
    },
    [start, clipEnd],
  );

  const toggle = useCallback(() => {
    const e = engine.current;
    if (!e) return;
    setStarted(true);
    if (e.playing()) e.pause();
    else {
      if (end !== undefined && e.time() >= end - 0.3) e.seek(start);
      e.play();
    }
  }, [end, start]);

  const changeRate = () => {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    engine.current?.setRate(next);
    setRate(next);
  };

  const sorted = [...chapters].sort((a, b) => a.at - b.at);
  const activeIdx = sorted.reduce((acc, c, i) => (t >= c.at - 0.25 ? i : acc), -1);
  const active = activeIdx >= 0 ? sorted[activeIdx] : undefined;
  const chapterEnd = (i: number) => sorted[i + 1]?.at ?? clipEnd;
  const pct = (s: number) => `${(((s - start) / clipLen) * 100).toFixed(2)}%`;

  // keyboard, only while the player has focus (so it never fights the quiz keys)
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      toggle();
    } else if (e.key === "ArrowLeft" || e.key === "j") seek(t - (e.key === "j" ? 10 : 5));
    else if (e.key === "ArrowRight" || e.key === "l") seek(t + (e.key === "l" ? 10 : 5));
  };

  return (
    <div
      ref={frame}
      tabIndex={0}
      onKeyDown={onKey}
      className="overflow-hidden rounded-xl border border-line bg-surface outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="relative aspect-video bg-[#1d2321]">
        {source.kind === "file" ? (
          <video ref={videoEl} src={source.src} poster={source.poster} preload="metadata" playsInline className="h-full w-full" onClick={toggle} />
        ) : (
          <div ref={ytHost} className="absolute inset-0 [&>*]:absolute [&>*]:inset-0 [&>*]:h-full [&>*]:w-full" />
        )}
        {/* click layer for YouTube so clicks go to our controls, not the iframe */}
        {source.kind === "youtube" && started && <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className="absolute inset-0" />}
        {!started && (
          <button
            type="button"
            onClick={toggle}
            disabled={!ready}
            className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/15"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-2xl text-brand shadow-sm">
              {ready ? "▶" : "…"}
            </span>
          </button>
        )}
      </div>

      {/* controls */}
      <div className="px-4 pb-3 pt-2.5">
        <div
          className="group relative h-5 cursor-pointer"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            seek(start + ((e.clientX - r.left) / r.width) * clipLen);
          }}
        >
          <div className="absolute inset-x-0 top-2 h-1 rounded-full bg-line" />
          <div className="absolute left-0 top-2 h-1 rounded-full bg-brand" style={{ width: pct(Math.min(t, clipEnd)) }} />
          {sorted.map((c, i) => (
            <span
              key={i}
              title={c.label}
              className="absolute top-1 h-3 w-[3px] -translate-x-1/2 rounded-full bg-surface ring-1 ring-ink-faint"
              style={{ left: pct(c.at) }}
            />
          ))}
          <span
            className="absolute top-0.5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-brand bg-surface opacity-0 transition-opacity group-hover:opacity-100"
            style={{ left: pct(Math.min(t, clipEnd)) }}
          />
        </div>
        <div className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-soft">
          <CtrlButton onClick={toggle} disabled={!ready} wide>
            {playing ? "❚❚ Pause" : "▶ Play"}
          </CtrlButton>
          <CtrlButton onClick={() => seek(t - 10)} disabled={!ready}>
            −10s
          </CtrlButton>
          <CtrlButton onClick={() => seek(t + 10)} disabled={!ready}>
            +10s
          </CtrlButton>
          <span className="ml-1 font-mono text-[13px] tabular-nums">
            {fmt(Math.max(0, t - start))} / {fmt(clipLen)}
          </span>
          <span className="flex-1" />
          {active && (
            <CtrlButton onClick={() => seek(active.at)} disabled={!ready}>
              ↺ Chapter
            </CtrlButton>
          )}
          <CtrlButton onClick={changeRate} disabled={!ready}>
            {rate}×
          </CtrlButton>
          <CtrlButton onClick={() => frame.current?.requestFullscreen?.()}>⛶</CtrlButton>
        </div>
      </div>

      {sorted.length > 0 && (
        <ol className="border-t border-line">
          {sorted.map((c, i) => {
            const on = i === activeIdx && (started || t > start);
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    seek(c.at);
                    if (!engine.current?.playing()) toggle();
                  }}
                  className={cn("flex w-full items-start gap-4 px-4 py-2.5 text-left transition-colors hover:bg-subtle", on && "bg-brand-soft hover:bg-brand-soft")}
                >
                  <span className="w-12 shrink-0 pt-0.5 font-mono text-[13px] text-ink-faint">{fmt(c.at - start)}</span>
                  <span className="flex-1">
                    <span className={cn("text-[15px] text-ink", on && "font-semibold")}>{c.label}</span>
                    {c.note && (on || !started) && (
                      <span className="mt-0.5 block text-[14px] leading-snug text-ink-soft">
                        <RichText text={c.note} />
                      </span>
                    )}
                  </span>
                  <span className="pt-0.5 text-[12.5px] text-ink-faint">{fmt(chapterEnd(i) - c.at)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function CtrlButton({ children, onClick, disabled, wide }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; wide?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn("rounded-md px-2 py-1 text-[13px] text-ink-soft hover:bg-subtle hover:text-ink disabled:opacity-40", wide && "min-w-[78px] font-medium text-ink")}
    >
      {children}
    </button>
  );
}
