"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { RichText } from "@/shared/ui/RichText";
import { useBlockAsk } from "../ask-context";
import type { ImageBlock, ImageItem } from "./types";
import { PinLayer, PinLegend, TestToggle } from "./Pins";
import { Viewer } from "./Viewer";

/** Shared reveal state for pins, per image index. */
export function usePinState() {
  const [testMode, setTestMode] = useState(false);
  const [revealed, setRevealed] = useState<Record<number, Set<number>>>({});
  const reveal = (img: number, pin: number) =>
    setRevealed((r) => {
      const s = new Set(r[img] ?? []);
      if (s.has(pin)) s.delete(pin);
      else s.add(pin);
      return { ...r, [img]: s };
    });
  const setMode = (v: boolean) => {
    setTestMode(v);
    setRevealed({});
  };
  return { testMode, setMode, revealed: (img: number) => revealed[img] ?? new Set<number>(), reveal };
}

function Tile({
  img,
  index,
  pins,
  onOpen,
  tall,
}: {
  img: ImageItem;
  index: number;
  pins: ReturnType<typeof usePinState>;
  onOpen: (i: number) => void;
  tall?: boolean;
}) {
  const [hot, setHot] = useState<number | null>(null);
  return (
    <div className="flex min-w-0 flex-col">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(index)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(index))}
        className="group/tile relative flex cursor-zoom-in items-center justify-center overflow-hidden rounded-lg border border-line bg-white outline-offset-2 transition-shadow hover:shadow-[0_6px_24px_-8px_rgba(0,0,0,0.25)]"
        aria-label={`Open full screen: ${img.alt}`}
      >
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img.src}
            alt={img.alt}
            loading="lazy"
            className={cn("block w-auto max-w-full object-contain", tall ? "max-h-[520px]" : "max-h-[400px]")}
          />
          {img.pins && (
            <PinLayer
              pins={img.pins}
              testMode={pins.testMode}
              revealed={pins.revealed(index)}
              onReveal={(p) => pins.reveal(index, p)}
              active={hot}
              onHover={setHot}
            />
          )}
        </div>
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex h-7 items-center gap-1.5 rounded-full bg-ink/65 px-2 text-[12px] font-medium text-white backdrop-blur transition-all group-hover/tile:bg-ink/80 group-hover/tile:px-2.5">
          <span aria-hidden>⤢</span>
          <span className="hidden group-hover/tile:inline group-focus-visible/tile:inline">Full screen</span>
        </span>
      </div>
      {img.label && <p className="mt-2 text-center text-[14px] font-semibold text-ink">{img.label}</p>}
      {img.pins && img.pins.length > 0 && (
        <div className="mt-2">
          <PinLegend pins={img.pins} testMode={pins.testMode} revealed={pins.revealed(index)} onReveal={(p) => pins.reveal(index, p)} active={hot} onHover={setHot} />
        </div>
      )}
    </div>
  );
}

function LookFor({ items }: { items: string[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Look for</p>
      <ul className="mt-1.5 space-y-1.5">
        {items.map((l, i) => (
          <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-ink">
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
            <span>
              <RichText text={l} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ImageView({ block }: { block: ImageBlock }) {
  const [open, setOpen] = useState<number | null>(null);
  const pins = usePinState();
  const ask = useBlockAsk();
  const hasPins = block.images.some((i) => i.pins?.length);
  const side = block.layout === "side" && block.images.length === 1;
  const cols = Math.min(block.images.length, 3);

  return (
    <figure className="figure overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-baseline justify-between gap-4 px-5 pt-4">
        <h3 className="text-[17px] font-semibold text-ink">
          <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">
            {block.images.length > 1 ? `Compare ${block.images.length}` : "Image"}
          </span>
          {block.title}
        </h3>
        <div className="flex shrink-0 items-center gap-3">
          {hasPins && <TestToggle on={pins.testMode} onChange={pins.setMode} />}
          {block.ref && <span className="text-xs text-ink-faint">{block.ref}</span>}
        </div>
      </div>

      {side ? (
        <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-5 px-5 pb-4 pt-3">
          <Tile img={block.images[0]} index={0} pins={pins} onOpen={setOpen} tall />
          <div className="space-y-4">
            {block.lookFor && <LookFor items={block.lookFor} />}
            {block.caption && (
              <p className="text-[14.5px] leading-relaxed text-ink-soft">
                <RichText text={block.caption} />
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="px-5 pb-4 pt-3">
          {block.lookFor && (
            <p className="mb-3 text-[15.5px] leading-relaxed text-ink">
              <span className="font-semibold">Look for: </span>
              {block.lookFor.map((l, i) => (
                <span key={i}>
                  {i > 0 && <span className="text-ink-faint"> · </span>}
                  <RichText text={l} />
                </span>
              ))}
            </p>
          )}
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {block.images.map((img, i) => (
              <Tile key={img.src} img={img} index={i} pins={pins} onOpen={setOpen} />
            ))}
          </div>
          {block.caption && (
            <p className="mt-3 text-[14px] leading-snug text-ink-faint">
              <RichText text={block.caption} />
            </p>
          )}
        </div>
      )}

      {block.credit && (
        <p className="border-t border-line bg-canvas/60 px-5 py-2 text-xs text-ink-faint">
          Source:{" "}
          {block.credit.url ? (
            <a href={block.credit.url} target="_blank" rel="noreferrer" className="underline hover:text-ink">
              {block.credit.by}
            </a>
          ) : (
            block.credit.by
          )}
        </p>
      )}

      {open !== null && <Viewer block={block} start={open} pins={pins} ask={ask} onClose={() => setOpen(null)} />}
    </figure>
  );
}
