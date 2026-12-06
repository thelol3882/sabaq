"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/lib/cn";
import { RichText } from "@/shared/ui/RichText";
import type { BlockAsk } from "../ask-context";
import type { ImageBlock } from "./types";
import { PinLayer, PinLegend, TestToggle } from "./Pins";
import type { usePinState } from "./ImageView";

const MIN = 1;
const MAX = 6;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Full-screen image viewer: wheel / buttons / double-click to zoom, drag to pan, ← → between
 * images, labels on/off, "test yourself", native full screen, and the tutor in a side drawer.
 * Keys: Esc close · ← → images (pan when zoomed) · + − 0 zoom · F full screen · L test mode · A ask.
 * Follows the WAI-ARIA modal dialog pattern: focus moves in, Tab stays inside, focus returns to the opener.
 */
export function Viewer({
  block,
  start,
  pins,
  ask,
  onClose,
}: {
  block: ImageBlock;
  start: number;
  pins: ReturnType<typeof usePinState>;
  ask: BlockAsk | null;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(start);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [asking, setAsking] = useState(false);
  const [chips, setChips] = useState(true);
  const [hot, setHot] = useState<number | null>(null);
  const [isFs, setIsFs] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const reduceMotion = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);

  const img = block.images[idx];
  const many = block.images.length > 1;

  const reset = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);
  const go = useCallback(
    (d: number) => {
      setIdx((i) => (i + d + block.images.length) % block.images.length);
      reset();
      setHot(null);
      setStatus("loading");
    },
    [block.images.length, reset],
  );

  /** zoom to `next`, keeping the point under (cx, cy) — relative to the stage centre — still */
  const zoomTo = useCallback(
    (next: number, cx = 0, cy = 0) => {
      setZoom((z) => {
        const nz = clamp(next, MIN, MAX);
        setPan((p) => (nz === 1 ? { x: 0, y: 0 } : { x: cx - ((cx - p.x) * nz) / z, y: cy - ((cy - p.y) * nz) / z }));
        return nz;
      });
    },
    [],
  );
  const fromCentre = (clientX: number, clientY: number) => {
    const r = stage.current!.getBoundingClientRect();
    return { cx: clientX - r.left - r.width / 2, cy: clientY - r.top - r.height / 2 };
  };

  const toggleFs = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else root.current?.requestFullscreen?.().catch(() => {});
  }, []);

  // open: lock the page, move focus inside; close: hand focus back to whatever opened the viewer
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    reduceMotion.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const onFs = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      document.body.style.overflow = prev;
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      opener?.focus?.();
    };
  }, []);

  // preload the neighbours so ← → never shows a half-loaded picture
  useEffect(() => {
    if (!many) return;
    for (const d of [1, -1]) {
      const n = block.images[(idx + d + block.images.length) % block.images.length];
      const pre = new Image();
      pre.src = n.src;
    }
  }, [idx, many, block.images]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const inPanel = (e.target as HTMLElement | null)?.closest?.("[data-ai-panel]");
      if (e.key === "Escape") {
        e.preventDefault();
        if (asking) setAsking(false);
        else onClose();
        return;
      }
      if (e.key === "Tab") {
        // keep Tab inside the viewer (WAI-ARIA dialog pattern)
        const f = root.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [href], textarea, input, select, [tabindex]:not([tabindex="-1"])');
        if (!f?.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (inPanel || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const step = 80;
      if (zoom > 1 && k.startsWith("arrow")) {
        const dx = k === "arrowleft" ? step : k === "arrowright" ? -step : 0;
        const dy = k === "arrowup" ? step : k === "arrowdown" ? -step : 0;
        setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
      } else if (k === "arrowright" && many) go(1);
      else if (k === "arrowleft" && many) go(-1);
      else if (k === "+" || k === "=") zoomTo(zoom * 1.4);
      else if (k === "-") zoomTo(zoom / 1.4);
      else if (k === "0") reset();
      else if (k === "f") toggleFs();
      else if (k === "l" && img.pins?.length) pins.setMode(!pins.testMode);
      else if (k === "a" && ask) setAsking((a) => !a);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [asking, ask, go, img.pins, many, onClose, pins, reset, toggleFs, zoom, zoomTo]);

  // wheel zoom needs a non-passive listener to stop the page from scrolling
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { cx, cy } = fromCentre(e.clientX, e.clientY);
      setZoom((z) => {
        const nz = clamp(z * Math.exp(-e.deltaY * 0.0018), MIN, MAX);
        setPan((p) => (nz === 1 ? { x: 0, y: 0 } : { x: cx - ((cx - p.x) * nz) / z, y: cy - ((cy - p.y) * nz) / z }));
        return nz;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const iconBtn = "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-[15px] text-white/85 transition-colors hover:bg-white/12 hover:text-white disabled:opacity-35";

  const ui = (
    <div ref={root} role="dialog" aria-modal="true" aria-label={block.title} className="fixed inset-0 z-[100] flex bg-[#101615] text-white">
      <div className="flex min-w-0 flex-1 flex-col">
        {/* top bar */}
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 px-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold">{block.title}</p>
            <p className="truncate text-[12.5px] text-white/55">
              {many && `${idx + 1} / ${block.images.length} · `}
              {img.label ?? img.alt}
              {block.ref && ` · ${block.ref}`}
            </p>
          </div>
          {img.pins?.length ? (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setChips((c) => !c)} className={cn(iconBtn, "text-[12.5px]")} aria-pressed={chips}>
                {chips ? "Labels on" : "Labels off"}
              </button>
              <TestToggle on={pins.testMode} onChange={pins.setMode} dark />
            </div>
          ) : null}
          <div className="mx-1 flex items-center rounded-lg bg-white/6">
            <button type="button" className={iconBtn} onClick={() => zoomTo(zoom / 1.4)} disabled={zoom <= MIN} aria-label="Zoom out">−</button>
            <button type="button" className={cn(iconBtn, "w-14 text-[12.5px] tabular-nums")} onClick={reset} title="Fit (0)">
              {Math.round(zoom * 100)}%
            </button>
            <button type="button" className={iconBtn} onClick={() => zoomTo(zoom * 1.4)} disabled={zoom >= MAX} aria-label="Zoom in">+</button>
          </div>
          <button type="button" className={iconBtn} onClick={toggleFs} title="Full screen (F)" aria-label="Toggle full screen">
            {isFs ? "⤡" : "⤢"}
          </button>
          {ask && (
            <button
              type="button"
              onClick={() => setAsking((a) => !a)}
              aria-pressed={asking}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors",
                asking ? "border-brand bg-brand text-white" : "border-white/25 text-white/90 hover:border-white/50 hover:bg-white/10",
              )}
              title="Ask the tutor about this picture (A)"
            >
              <span>✦</span> Ask about this
            </button>
          )}
          <button ref={closeBtn} type="button" className={iconBtn} onClick={onClose} aria-label="Close (Esc)" title="Close (Esc)">
            ✕
          </button>
        </div>

        {/* stage */}
        <div
          ref={stage}
          className={cn("relative min-h-0 flex-1 select-none overflow-hidden", zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const dx = e.clientX - d.x;
            const dy = e.clientY - d.y;
            if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
            if (zoom > 1) setPan({ x: d.px + dx, y: d.py + dy });
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            drag.current = null;
            // a plain click on the dark area around the picture closes the viewer
            if (d && !d.moved && zoom === 1 && (e.target === backdrop.current || e.target === stage.current)) onClose();
          }}
          onDoubleClick={(e) => {
            const { cx, cy } = fromCentre(e.clientX, e.clientY);
            if (zoom > 1) reset();
            else zoomTo(2.5, cx, cy);
          }}
        >
          <div ref={backdrop} className="absolute inset-0 flex items-center justify-center p-6">
            <div
              className="relative max-h-full max-w-full"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transition: drag.current || reduceMotion.current ? "none" : "transform 120ms ease-out" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={img.src}
                src={img.src}
                alt={img.alt}
                draggable={false}
                onLoad={() => setStatus("ready")}
                onError={() => setStatus("error")}
                className="block max-h-[calc(100vh-56px-48px-var(--strip,0px))] max-w-full rounded-md bg-white object-contain shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
                style={{ ["--strip" as string]: many || block.lookFor || block.caption ? "96px" : "0px" }}
              />
              {img.pins && (
                <PinLayer
                  pins={img.pins}
                  testMode={pins.testMode}
                  revealed={pins.revealed(idx)}
                  onReveal={(p) => pins.reveal(idx, p)}
                  chips={chips}
                  counterScale={1 / zoom}
                  active={hot}
                  onHover={setHot}
                />
              )}
            </div>
          </div>

          {status !== "ready" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {status === "loading" ? (
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80 motion-reduce:animate-none" aria-label="Loading image" />
              ) : (
                <p className="rounded-lg bg-black/60 px-4 py-3 text-[14px] text-white/85">Couldn’t load this image ({img.src}).</p>
              )}
            </div>
          )}

          {many && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous image (←)" className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-xl text-white backdrop-blur hover:bg-black/65">
                ‹
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next image (→)" className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-xl text-white backdrop-blur hover:bg-black/65">
                ›
              </button>
            </>
          )}

          {img.pins?.length ? (
            <div className="absolute bottom-4 left-4 max-h-[45%] w-60 overflow-y-auto rounded-xl border border-white/10 bg-black/55 p-2 backdrop-blur" onPointerDown={(e) => e.stopPropagation()}>
              <PinLegend pins={img.pins} testMode={pins.testMode} revealed={pins.revealed(idx)} onReveal={(p) => pins.reveal(idx, p)} active={hot} onHover={setHot} dark />
            </div>
          ) : null}

          {zoom === 1 && (
            <p className="pointer-events-none absolute bottom-3 right-4 text-[12px] text-white/40">Scroll or double-click to zoom · drag to move · click outside to close</p>
          )}
        </div>

        {/* bottom strip: thumbnails + what to look for */}
        {(many || block.lookFor || block.caption) && (
          <div className="flex h-24 shrink-0 items-center gap-5 border-t border-white/10 px-4">
            {many && (
              <div className="flex shrink-0 gap-2">
                {block.images.map((im, i) => (
                  <button
                    key={im.src}
                    type="button"
                    onClick={() => {
                      if (i !== idx) setStatus("loading");
                      setIdx(i);
                      reset();
                    }}
                    className={cn("relative h-16 w-24 overflow-hidden rounded-md border-2 bg-white transition-opacity", i === idx ? "border-brand opacity-100" : "border-transparent opacity-55 hover:opacity-90")}
                    aria-label={im.label ?? im.alt}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={im.src} alt="" className="h-full w-full object-contain" />
                    {im.label && <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1 text-[10.5px] text-white">{im.label}</span>}
                  </button>
                ))}
              </div>
            )}
            <div className="min-w-0 flex-1 overflow-y-auto py-2 text-[14px] leading-snug text-white/80 [&_code]:bg-white/10 [&_code]:text-white [&_strong]:text-white">
              {block.lookFor && (
                <p>
                  <span className="mr-2 text-[11.5px] font-semibold uppercase tracking-wider text-[#e6b860]">Look for</span>
                  {block.lookFor.map((l, i) => (
                    <span key={i}>
                      {i > 0 && <span className="text-white/35"> · </span>}
                      <RichText text={l} />
                    </span>
                  ))}
                </p>
              )}
              {block.caption && (
                <p className="mt-1 text-white/55">
                  <RichText text={block.caption} />
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* tutor drawer */}
      {asking && ask && (
        <aside className="flex w-[440px] shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-canvas p-3 text-ink">
          {ask.renderPanel({ onClose: () => setAsking(false), className: "shadow-none" })}
        </aside>
      )}
    </div>
  );

  return createPortal(ui, document.body);
}
