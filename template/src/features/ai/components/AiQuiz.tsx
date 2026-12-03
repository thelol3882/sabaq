"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getModule } from "@/content/registry";
import { questionKey, type Question } from "@/content/schema";
import { useHydrated, useProgress } from "@/features/progress/hooks";
import { QuizRunner } from "@/features/quiz/components/QuizRunner";
import { Button } from "@/shared/ui/Button";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { cn } from "@/shared/lib/cn";
import { course } from "@/course.config";
import { MODELS } from "../lib/config";
import { useAiSettings } from "../lib/settings";
import { generateQuestions } from "../lib/generate";
import { generatedStore, useGeneratedSets, type GeneratedSet } from "../lib/generated";
import { useTutorHistory } from "../lib/history";
import { AiSettingsForm } from "./AiSettingsForm";

const COUNTS = [5, 8, 12];

/** Generate a fresh quiz for one module from its lesson, then run it in the normal quiz runner. */
export function AiQuiz({ moduleId }: { moduleId: string }) {
  const m = getModule(moduleId)!;
  const hydrated = useHydrated();
  const settings = useAiSettings();
  const progress = useProgress();
  const sets = useGeneratedSets().filter((s) => s.moduleId === m.id);
  const history = useTutorHistory();

  const [count, setCount] = useState(8);
  const [phase, setPhase] = useState<"setup" | "generating" | "run">("setup");
  const [written, setWritten] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [running, setRunning] = useState<GeneratedSet | null>(null);
  const abort = useRef<AbortController | null>(null);

  // questions in this module the learner keeps missing (course + AI ones)
  const weak = useMemo(() => {
    const all: Question[] = [...m.quiz, ...sets.flatMap((s) => s.questions)];
    return all.filter((q) => {
      const st = progress.questions[questionKey(m.id, q.id)];
      return st && st.attempts > st.correct && st.streak < course.learnedStreak;
    });
  }, [m, sets, progress]);
  const askedAbout = useMemo(
    () => Object.values(history).filter((t) => t.anchor.moduleId === m.id).map((t) => t.title),
    [history, m.id],
  );
  const [focusWeak, setFocusWeak] = useState(true);
  const [mcOnly, setMcOnly] = useState(false);

  if (!hydrated) return null;

  const generate = async () => {
    const useWeak = focusWeak && weak.length + askedAbout.length > 0;
    setError(null);
    setNotice(null);
    setWritten(0);
    setPhase("generating");
    abort.current = new AbortController();
    const setId = Date.now().toString(36);
    try {
      const { questions, dropped } = await generateQuestions(
        {
          apiKey: settings.apiKey,
          model: settings.model,
          module: m,
          count,
          weak: useWeak ? weak.slice(0, 8) : [],
          askedAbout: useWeak ? askedAbout.slice(0, 8) : [],
          avoid: [...m.quiz, ...sets.flatMap((s) => s.questions)].map((q) => q.prompt.replace(/\*\*/g, "")),
          signal: abort.current.signal,
          onProgress: setWritten,
          onlyTypes: mcOnly ? ["mc"] : undefined,
        },
        setId,
      );
      if (!questions.length) {
        setError("The tutor's questions didn't pass the checks. Try again, or switch to a stronger model in AI settings.");
        setPhase("setup");
        return;
      }
      const set: GeneratedSet = { id: setId, moduleId: m.id, createdAt: Date.now(), model: settings.model, focusWeak: useWeak, questions };
      generatedStore.add(set);
      if (dropped) setNotice(`${dropped} question${dropped === 1 ? "" : "s"} failed the checks and ${dropped === 1 ? "was" : "were"} dropped.`);
      setRunning(set);
      setPhase("run");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
      setPhase("setup");
    }
  };

  if (phase === "run" && running) {
    // re-read the set so flagged questions disappear from a retake
    const live = generatedStore.all().find((s) => s.id === running.id) ?? running;
    return (
      <div>
        {notice && <p className="mx-auto mb-4 max-w-[760px] rounded-lg bg-warn-soft px-4 py-2 text-[14px] text-warn">{notice}</p>}
        <QuizRunner
          key={running.id + live.questions.length}
          items={live.questions.map((question) => ({ moduleId: m.id, question }))}
          title={`✦ AI quiz · ${m.title}`}
          backHref={`/modules/${m.id}/`}
          onExit={() => {
            setRunning(null);
            setPhase("setup");
          }}
        />
      </div>
    );
  }

  const modelLabel = MODELS.find((x) => x.id === settings.model)?.label ?? settings.model;

  return (
    <div className="mx-auto max-w-[760px]">
      <Link href={`/modules/${m.id}/`} className="text-sm text-ink-faint hover:text-ink-soft">
        ← {m.title}
      </Link>
      <h1 className="mt-2 text-[30px] font-semibold tracking-tight text-ink">
        <span className="mr-2 text-brand">✦</span>New AI quiz
      </h1>
      <p className="mt-1 text-[16px] leading-relaxed text-ink-soft">
        The tutor writes fresh questions from this module&apos;s lesson, in the exam formats, without repeating the ones you&apos;ve seen. Misses go
        to Review like any other question.
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface px-7 py-6">
        {!settings.apiKey ? (
          <AiSettingsForm />
        ) : phase === "generating" ? (
          <div>
            <p className="text-[16px] font-medium text-ink">
              Writing question {Math.min(written + 1, count)} of {count}…
            </p>
            <ProgressBar value={written / count} className="mt-3" />
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-ink-faint">{modelLabel}</p>
              <Button variant="ghost" onClick={() => abort.current?.abort()}>
                Stop
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-[14px] font-medium text-ink">How many questions?</p>
            <div className="mt-2 flex gap-2">
              {COUNTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCount(c)}
                  className={cn(
                    "rounded-lg border px-4 py-2 text-[15px]",
                    count === c ? "border-brand bg-brand-soft font-medium text-brand-strong" : "border-line-strong text-ink-soft hover:border-brand",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="mt-5 text-[14px] font-medium text-ink">Question style</p>
            <div className="mt-2 flex gap-2">
              {[
                { v: false, label: "Exam mix" },
                { v: true, label: "Multiple choice only" },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => setMcOnly(o.v)}
                  className={cn(
                    "rounded-lg border px-4 py-2 text-[15px]",
                    mcOnly === o.v ? "border-brand bg-brand-soft font-medium text-brand-strong" : "border-line-strong text-ink-soft hover:border-brand",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <label className={cn("mt-5 flex items-start gap-3 text-[15px]", weak.length + askedAbout.length === 0 && "opacity-50")}>
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-[var(--color-brand)]"
                checked={focusWeak && weak.length + askedAbout.length > 0}
                disabled={weak.length + askedAbout.length === 0}
                onChange={(e) => setFocusWeak(e.target.checked)}
              />
              <span>
                <span className="font-medium text-ink">Focus on my weak spots</span>
                <span className="block text-[14px] text-ink-soft">
                  {weak.length + askedAbout.length > 0
                    ? `${weak.length} missed question${weak.length === 1 ? "" : "s"} and ${askedAbout.length} tutor conversation${askedAbout.length === 1 ? "" : "s"} in this module, asked from new angles.`
                    : "Nothing missed in this module yet: questions will cover the whole lesson."}
                </span>
              </span>
            </label>
            {error && <p className="mt-4 rounded-lg bg-bad-soft px-3 py-2 text-[14px] text-bad">{error}</p>}
            <div className="mt-6 flex items-center justify-between">
              <p className="text-xs text-ink-faint">
                {modelLabel}. AI questions can be wrong: use “Flag as wrong” if one is.
              </p>
              <Button onClick={generate}>Generate {count} questions</Button>
            </div>
          </>
        )}
      </div>

      {sets.length > 0 && phase === "setup" && (
        <div className="mt-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-faint">Earlier AI quizzes</p>
          <ul className="space-y-2">
            {[...sets].reverse().map((s) => {
              const answered = s.questions.filter((q) => progress.questions[questionKey(m.id, q.id)]).length;
              const right = s.questions.filter((q) => (progress.questions[questionKey(m.id, q.id)]?.streak ?? 0) > 0).length;
              return (
                <li key={s.id} className="flex items-center gap-4 rounded-xl border border-line bg-surface px-5 py-3">
                  <span className="text-brand">✦</span>
                  <span className="flex-1 text-[15px] text-ink">
                    {s.questions.length} questions
                    {s.focusWeak && <span className="ml-2 rounded bg-warn-soft px-1.5 py-0.5 text-[11.5px] text-warn">weak spots</span>}
                    <span className="ml-3 text-[13px] text-ink-faint">
                      {new Date(s.createdAt).toLocaleDateString([], { day: "numeric", month: "short" })} ·{" "}
                      {answered ? `${right}/${s.questions.length} right last time` : "not taken"}
                    </span>
                  </span>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setRunning(s);
                      setNotice(null);
                      setPhase("run");
                    }}
                  >
                    {answered ? "Retake" : "Take"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => confirm("Delete this AI quiz?") && generatedStore.removeSet(s.id)}
                    className="rounded-md px-2 py-1 text-[13px] text-ink-faint hover:bg-subtle hover:text-bad"
                  >
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
