"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { modules } from "@/content/registry";
import { useProgress, useHydrated, weakQuestions, moduleCompletion } from "@/features/progress/hooks";
import { setSidebarOpen, useSidebarOpen } from "../lib/sidebar-state";
import { useTutorHistory } from "@/features/ai";
import { useAllQuestionRefs } from "@/features/ai/lib/generated";
import { cn } from "@/shared/lib/cn";
import { course } from "@/course.config";

/* Small stroke icons for the collapsed rail (and the expanded nav). */
const icons = {
  overview: <path d="M3 10.5 10 4l7 6.5M5 9v7h4v-4h2v4h4V9" />,
  review: <path d="M15.5 7A6 6 0 1 0 16 12M16 3.5V7h-3.5" />,
  practice: <path d="M3 6h3l7 8h4M3 14h3l2-2.3M13 6h4M15 4l2 2-2 2M15 12l2 2-2 2" />,
  tutor: <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5zM8 8.5h4" />,
  collapse: <path d="M12 5 7 10l5 5M4 4v12" />,
  expand: <path d="M8 5l5 5-5 5M16 4v12" />,
};
const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {icons[name]}
  </svg>
);

export function Sidebar() {
  const path = usePathname();
  const state = useProgress();
  const hydrated = useHydrated();
  const open = useSidebarOpen();
  const refs = useAllQuestionRefs();
  const weak = hydrated ? weakQuestions(state, refs).length : 0;
  const tutorStore = useTutorHistory();
  const tutorCount = hydrated ? Object.keys(tutorStore).length : 0;

  // "[" toggles the sidebar, unless the user is typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key !== "[" || e.metaKey || e.ctrlKey || e.altKey || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      setSidebarOpen(!open);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  const navItem = (href: string, label: string, icon: keyof typeof icons, badge?: number, tone: "bad" | "neutral" = "bad") => {
    const active = isActive(href);
    return (
      <Link
        href={href}
        title={open ? undefined : label}
        aria-label={label}
        className={cn(
          "relative flex items-center rounded-lg text-[14.5px] transition-colors",
          open ? "gap-3 px-3 py-2" : "h-10 w-10 justify-center",
          active ? "bg-brand-soft font-medium text-brand-strong" : "text-ink-soft hover:bg-subtle hover:text-ink",
        )}
      >
        <Icon name={icon} />
        {open && <span className="flex-1">{label}</span>}
        {!!badge &&
          (open ? (
            <span className={cn("rounded-md px-1.5 text-xs font-medium", tone === "bad" ? "bg-bad-soft text-bad" : "bg-subtle text-ink-faint")}>{badge}</span>
          ) : (
            <span className={cn("absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full px-1 text-center text-[10.5px] font-semibold leading-[18px]", tone === "bad" ? "bg-bad text-white" : "bg-line-strong text-ink")}>
              {badge}
            </span>
          ))}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 ease-out",
        open ? "w-[272px]" : "w-[68px]",
      )}
    >
      <div className={cn("flex items-start pb-4 pt-6", open ? "justify-between pl-6 pr-3" : "justify-center")}>
        {open && (
          <div className="min-w-0 pt-1">
            <p className="text-[13px] font-semibold uppercase tracking-wider text-brand-strong">{course.code}</p>
            <p className="mt-0.5 text-[18px] font-semibold text-ink">{course.title}</p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setSidebarOpen(!open)}
          title={`${open ? "Collapse" : "Expand"} sidebar  [`}
          aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={open}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-subtle hover:text-ink"
        >
          <Icon name={open ? "collapse" : "expand"} />
        </button>
      </div>

      <nav className={cn("space-y-0.5", open ? "px-3" : "flex flex-col items-center px-0")}>
        {navItem("/", "Overview", "overview")}
        {navItem("/review/", "Review weak spots", "review", weak)}
        {navItem("/practice/", "Mixed exam practice", "practice")}
        {navItem("/tutor/", "Tutor history", "tutor", tutorCount, "neutral")}
      </nav>

      {open ? (
        <p className="mt-6 px-6 text-xs font-semibold uppercase tracking-wider text-ink-faint">Modules</p>
      ) : (
        <div className="mx-auto mt-5 h-px w-8 bg-line" />
      )}

      <nav className={cn("mt-2 flex-1 space-y-0.5 overflow-y-auto pb-6", open ? "px-3" : "flex flex-col items-center px-0")}>
        {modules.map((m) => {
          const c = moduleCompletion(state, m);
          const href = `/modules/${m.id}/`;
          const active = path.startsWith(href);
          const done = hydrated && c.sectionsTotal > 0 && c.sectionsRead === c.sectionsTotal;
          const dot = (
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold",
                done ? "bg-good text-white" : active ? "bg-brand text-white" : "bg-subtle text-ink-faint",
              )}
            >
              {done ? "✓" : m.order}
            </span>
          );
          if (!open) {
            return (
              <Link
                key={m.id}
                href={href}
                title={m.title}
                aria-label={m.title}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                  active ? "bg-brand-soft" : "hover:bg-subtle",
                  m.status === "stub" && "opacity-60",
                )}
              >
                {dot}
              </Link>
            );
          }
          return (
            <Link
              key={m.id}
              href={href}
              className={cn(
                "flex items-start gap-3 rounded-lg px-3 py-2 text-[14px] leading-snug transition-colors",
                active ? "bg-brand-soft text-brand-strong" : "text-ink-soft hover:bg-subtle hover:text-ink",
                m.status === "stub" && "opacity-60",
              )}
            >
              {dot}
              <span className="flex-1 pt-0.5">{m.title}</span>
              {hydrated && c.bestScore !== undefined && <span className="pt-0.5 text-xs text-ink-faint">{Math.round(c.bestScore * 100)}%</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
