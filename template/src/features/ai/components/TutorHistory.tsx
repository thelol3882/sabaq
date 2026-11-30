"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { modules } from "@/content/registry";
import { useHydrated } from "@/features/progress/hooks";
import { cn } from "@/shared/lib/cn";
import { tutorHistory, useTutorHistory, type TutorThread } from "../lib/history";
import { Markdown } from "./Markdown";

const when = (t: number) => {
  const d = new Date(t);
  const days = Math.floor((Date.now() - t) / 86_400_000);
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return days === 0 ? `today ${time}` : days === 1 ? `yesterday ${time}` : d.toLocaleDateString([], { day: "numeric", month: "short" });
};

/** All saved tutor threads for this course, grouped by module, newest first. */
export function TutorHistory() {
  const store = useTutorHistory();
  const hydrated = useHydrated();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const threads = Object.values(store)
      .filter((t) => !needle || [t.title, ...t.shown, ...t.messages.slice(1).map((m) => m.content)].join(" ").toLowerCase().includes(needle))
      .sort((a, b) => b.updatedAt - a.updatedAt);
    return modules
      .map((m) => ({ m, threads: threads.filter((t) => t.anchor.moduleId === m.id) }))
      .filter((g) => g.threads.length > 0);
  }, [store, q]);

  const total = Object.keys(store).length;
  if (!hydrated) return null;

  return (
    <div className="mx-auto max-w-[820px]">
      <h1 className="text-[30px] font-semibold tracking-tight text-ink">Tutor history</h1>
      <p className="mt-1 text-[16px] text-ink-soft">
        Everything you asked the ✦ tutor, saved in this browser. The parts you needed explained are your weak spots: reread them before the exam.
      </p>

      {total === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-surface px-8 py-10 text-center">
          <p className="text-[17px] font-semibold text-ink">No conversations yet</p>
          <p className="mt-1 text-ink-soft">Hover any lesson block and press ✦, or press “Why was I wrong?” after a quiz answer.</p>
        </div>
      ) : (
        <>
          <div className="mt-6 flex items-center gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${total} conversation${total === 1 ? "" : "s"}…`}
              className="flex-1 rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-[15px] text-ink placeholder:text-ink-faint"
            />
            <button
              type="button"
              onClick={() => confirm("Delete all tutor conversations for this course?") && tutorHistory.clearAll()}
              className="rounded-lg px-3 py-2 text-[14px] text-ink-faint hover:bg-subtle hover:text-bad"
            >
              Delete all
            </button>
          </div>

          <div className="mt-8 space-y-10">
            {groups.map(({ m, threads }) => (
              <section key={m.id}>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-faint">
                  Module {m.order} · {m.title}
                </p>
                <ul className="space-y-2.5">
                  {threads.map((t) => (
                    <ThreadCard key={t.id} t={t} open={open === t.id} onToggle={() => setOpen((o) => (o === t.id ? null : t.id))} />
                  ))}
                </ul>
              </section>
            ))}
            {groups.length === 0 && <p className="text-ink-soft">Nothing matches “{q}”.</p>}
          </div>
        </>
      )}
    </div>
  );
}

function ThreadCard({ t, open, onToggle }: { t: TutorThread; open: boolean; onToggle: () => void }) {
  const last = [...t.messages].reverse().find((m) => m.role === "assistant")?.content ?? "";
  const isQuestion = !!t.anchor.questionId;
  const href = `/modules/${t.anchor.moduleId}/${t.anchor.targetId ? `#${t.anchor.targetId}` : ""}`;
  return (
    <li className={cn("rounded-xl border bg-surface transition-colors", open ? "border-brand/40" : "border-line hover:border-line-strong")}>
      <button type="button" onClick={onToggle} className="flex w-full items-start gap-4 px-5 py-4 text-left">
        <span className="mt-0.5 text-brand">✦</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="rounded bg-subtle px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-ink-faint">{isQuestion ? "quiz" : "lesson"}</span>
            <span className="truncate text-[15.5px] font-medium text-ink">{t.title}</span>
          </span>
          {!open && (
            <span className="mt-1 block truncate text-[14px] text-ink-soft">
              {t.shown[0]} → {last.replace(/[*`#]/g, "").slice(0, 140)}
            </span>
          )}
        </span>
        <span className="shrink-0 pt-0.5 text-xs text-ink-faint">
          {when(t.updatedAt)} · {t.shown.length} {t.shown.length === 1 ? "ask" : "asks"}
        </span>
      </button>
      {open && (
        <div className="border-t border-line px-5 pb-5 pt-4">
          <div className="space-y-4">
            {t.messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[80%] rounded-xl rounded-br-sm bg-brand-soft px-3.5 py-2 text-[14.5px] text-ink">{t.shown[Math.floor(i / 2)]}</p>
                </div>
              ) : (
                <Markdown key={i} text={m.content} />
              ),
            )}
          </div>
          <div className="mt-5 flex items-center gap-2">
            <Link href={href} className="rounded-lg bg-brand px-3.5 py-2 text-[14px] font-medium text-white hover:bg-brand-strong">
              {isQuestion ? "Open the lesson" : "Continue in the lesson →"}
            </Link>
            <button type="button" onClick={() => tutorHistory.remove(t.id)} className="rounded-lg px-3 py-2 text-[14px] text-ink-faint hover:bg-subtle hover:text-bad">
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
