/** Small helpers shared by block renderers. */
export function BlockTitle({ title, label, refText }: { title: string; label: string; refText?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h3 className="text-[17px] font-semibold text-ink">
        <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">{label}</span>
        {title}
      </h3>
      {refText && <span className="shrink-0 text-xs text-ink-faint">{refText}</span>}
    </div>
  );
}

export function Dot({ className = "bg-ink-faint" }: { className?: string }) {
  return <span className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${className}`} />;
}
