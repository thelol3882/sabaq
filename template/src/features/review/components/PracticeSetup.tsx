"use client";

import { useEffect, useMemo, useState } from "react";
import { modules, allQuestions } from "@/content/registry";
import type { QuestionRef } from "@/content/schema";
import { useHydrated } from "@/features/progress/hooks";
import { QuizRunner } from "@/features/quiz/components/QuizRunner";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/lib/cn";
import { shuffle } from "@/shared/lib/shuffle";
import { isExamType } from "@/shared/lib/exam-types";
import { mcPool } from "@/shared/lib/mc-pool";
import { course } from "@/course.config";

type Format = "exam" | "mc";
interface Choice {
  format: Format;
  /** empty = all ready modules */
  modules: string[];
  count: number;
}

const KEY = `${course.storageKey}.practice`;
const COUNTS = [10, 20, 40];
const FORMATS: { id: Format; label: string; hint: string }[] = [
  { id: "exam", label: "Exam mix", hint: "every format the exam uses" },
  { id: "mc", label: "Multiple choice only", hint: "includes matching rows and ordering turned into multiple choice" },
];

function loadChoice(): Choice {
  const base: Choice = { format: "exam", modules: [], count: course.practiceSize };
  try {
    Object.assign(base, JSON.parse(localStorage.getItem(KEY) ?? "{}"));
  } catch {}
  // links like /practice/?format=mc&module=homo-erectus override the saved choice
  const q = new URLSearchParams(window.location.search);
  if (q.get("format") === "mc" || q.get("format") === "exam") base.format = q.get("format") as Format;
  if (q.get("module")) base.modules = [q.get("module")!];
  return base;
}

function pool(format: Format, picked: string[]): QuestionRef[] {
  const refs = allQuestions().filter((r) => picked.length === 0 || picked.includes(r.moduleId));
  return format === "mc" ? mcPool(refs) : refs.filter((r) => isExamType(r.question.type));
}

/** Choose format, modules and length, then run a shuffled session. */
export function PracticeSetup() {
  const hydrated = useHydrated();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [session, setSession] = useState<{ items: QuestionRef[]; key: number } | null>(null);

  useEffect(() => {
    if (hydrated && !choice) setChoice(loadChoice());
  }, [hydrated, choice]);
  useEffect(() => {
    if (!choice) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(choice));
    } catch {}
  }, [choice]);

  const ready = useMemo(() => modules.filter((m) => m.status === "ready"), []);
  const available = useMemo(() => (choice ? pool(choice.format, choice.modules) : []), [choice]);

  if (!hydrated || !choice) return null;

  if (session) {
    const title = choice.format === "mc" ? "Multiple-choice drill" : "Mixed exam practice";
    return <QuizRunner key={session.key} items={session.items} title={title} backHref="/practice/" showModule onExit={() => setSession(null)} />;
  }

  const set = (patch: Partial<Choice>) => setChoice({ ...choice, ...patch });
  const toggleModule = (id: string) =>
    set({ modules: choice.modules.includes(id) ? choice.modules.filter((m) => m !== id) : [...choice.modules, id] });
  const n = Math.min(choice.count, available.length);

  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="text-[30px] font-semibold tracking-tight text-ink">Practice</h1>
      <p className="mt-1 text-[16px] text-ink-soft">Shuffled questions across modules. Misses go to Review.</p>

      <div className="mt-6 space-y-7 rounded-2xl border border-line bg-surface px-7 py-6">
        <section>
          <p className="text-[14px] font-medium text-ink">Format</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => set({ format: f.id })}
                className={cn(
                  "rounded-xl border px-4 py-3 text-left transition-colors",
                  choice.format === f.id ? "border-brand bg-brand-soft" : "border-line-strong hover:border-brand",
                )}
              >
                <span className={cn("block text-[15.5px] font-medium", choice.format === f.id ? "text-brand-strong" : "text-ink")}>{f.label}</span>
                <span className="mt-0.5 block text-[13px] text-ink-soft">
                  {pool(f.id, choice.modules).length} questions · {f.hint}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-medium text-ink">Modules</p>
            <button type="button" onClick={() => set({ modules: [] })} className="text-[13px] text-ink-faint hover:text-ink-soft">
              {choice.modules.length ? "Select all" : "All selected"}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {ready.map((m) => {
              const on = choice.modules.length === 0 || choice.modules.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  title={m.title}
                  onClick={() => (choice.modules.length === 0 ? set({ modules: [m.id] }) : toggleModule(m.id))}
                  className={cn(
                    "max-w-[230px] truncate rounded-full border px-3 py-1.5 text-[13.5px] transition-colors",
                    on ? "border-brand bg-brand-soft text-brand-strong" : "border-line-strong text-ink-soft hover:border-brand",
                  )}
                >
                  {m.order}. {m.title}
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <p className="text-[14px] font-medium text-ink">Length</p>
          <div className="mt-2 flex gap-2">
            {COUNTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set({ count: c })}
                className={cn(
                  "rounded-lg border px-4 py-2 text-[15px]",
                  choice.count === c ? "border-brand bg-brand-soft font-medium text-brand-strong" : "border-line-strong text-ink-soft hover:border-brand",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        <div className="flex items-center justify-between border-t border-line pt-5">
          <p className="text-[14px] text-ink-soft">{available.length ? `${n} of ${available.length} available questions` : "No questions in this selection"}</p>
          <Button disabled={!available.length} onClick={() => setSession({ items: shuffle(available).slice(0, choice.count), key: Date.now() })}>
            Start {n} questions →
          </Button>
        </div>
      </div>
    </div>
  );
}
