"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { questionKey, type QuestionRef } from "@/content/schema";
import { getModule } from "@/content/registry";
import { getQuestionPlugin } from "@/questions";
import { progressStore } from "@/features/progress/lib/progress-store";
import { shuffle } from "@/shared/lib/shuffle";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { Badge } from "@/shared/ui/Badge";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { RichText } from "@/shared/ui/RichText";
import { cn } from "@/shared/lib/cn";
import { AskButton, AskPanel, questionContext, questionPrompts, questionThreadId } from "@/features/ai";
import { generatedStore } from "@/features/ai/lib/generated";

type Phase = "answer" | "selfcheck" | "feedback" | "done";

interface Item extends QuestionRef {
  retry: boolean;
}

interface Props {
  items: QuestionRef[];
  /** When set, the session's score is saved as this module's quiz result. */
  scoreModuleId?: string;
  title: string;
  backHref: string;
  /** Show which module each question comes from (review / mixed practice). */
  showModule?: boolean;
  /** When set, Exit / Back call this instead of navigating to backHref. */
  onExit?: () => void;
  /** Adds a "✦ More questions (AI)" action to the summary. */
  moreHref?: string;
}

const fresh = (items: QuestionRef[]): Item[] => shuffle(items).map((i) => ({ ...i, retry: false }));
const plugin = (item: Item) => getQuestionPlugin(item.question.type);

/**
 * Generic session runner. Knows nothing about specific question types — every
 * type-specific behaviour comes from its plug-in in src/questions/<type>/.
 *
 * Flow: one question at a time → (optional self-check) → immediate feedback with
 * explanation + trap → missed questions come back once at the end ("second chance").
 * Score counts first attempts only.
 */
export function QuizRunner({ items, scoreModuleId, title, backHref, showModule, onExit, moreHref }: Props) {
  const [queue, setQueue] = useState<Item[]>(() => fresh(items));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>(items.length ? "answer" : "done");
  const [response, setResponse] = useState<unknown>(() =>
    queue.length ? plugin(queue[0]).emptyResponse(queue[0].question) : null,
  );
  const [lastCorrect, setLastCorrect] = useState(false);
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [asking, setAsking] = useState(false);
  const [flagged, setFlagged] = useState<Record<string, true>>({});

  const current = queue[idx];
  const total = items.length;
  const answeredCount = Object.keys(firstTry).length;
  const score = total ? Object.values(firstTry).filter(Boolean).length / total : 0;

  const start = useCallback((list: QuestionRef[]) => {
    const q = fresh(list);
    setQueue(q);
    setIdx(0);
    setFirstTry({});
    setResponse(q.length ? plugin(q[0]).emptyResponse(q[0].question) : null);
    setPhase(q.length ? "answer" : "done");
  }, []);

  const submit = useCallback(() => {
    if (!current) return;
    const p = plugin(current);
    if (!p.isAnswerable(response)) return;
    if (p.SelfCheck && phase === "answer") {
      setPhase("selfcheck");
      return;
    }
    const ok = p.grade(current.question, response);
    const key = questionKey(current.moduleId, current.question.id);
    progressStore.recordAnswer(key, ok);
    setLastCorrect(ok);
    if (!current.retry) {
      setFirstTry((f) => ({ ...f, [key]: ok }));
      if (!ok) setQueue((q) => [...q, { ...current, retry: true }]);
    }
    setPhase("feedback");
  }, [current, response, phase]);

  const next = useCallback(() => {
    const n = idx + 1;
    if (n >= queue.length) {
      setPhase("done");
      if (scoreModuleId && total) {
        progressStore.recordQuizResult(scoreModuleId, Object.values(firstTry).filter(Boolean).length / total);
      }
      return;
    }
    setIdx(n);
    setResponse(plugin(queue[n]).emptyResponse(queue[n].question));
    setPhase("answer");
    setAsking(false);
  }, [idx, queue, firstTry, scoreModuleId, total]);

  // Keyboard: Enter = submit / continue (Shift+Enter = newline); number keys go to the plug-in.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "done" || !current) return;
      if ((e.target as HTMLElement)?.closest?.("[data-ai-panel]")) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "Enter" && !e.shiftKey) {
        if (tag === "SELECT") return;
        e.preventDefault();
        if (phase === "feedback") next();
        else submit();
        return;
      }
      if (tag === "TEXTAREA" || tag === "INPUT" || phase !== "answer") return;
      const n = Number(e.key);
      const p = plugin(current);
      if (!Number.isInteger(n) || n < 1 || !p.onNumberKey) return;
      const r = p.onNumberKey(current.question, response, n);
      if (r !== null) {
        // the key picked an answer: don't let it also type into an input that opens now
        e.preventDefault();
        setResponse(r);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, current, response, submit, next]);

  const missed = useMemo(
    () => items.filter((i) => firstTry[questionKey(i.moduleId, i.question.id)] === false),
    [items, firstTry],
  );

  if (phase === "done") {
    return (
      <Summary
        title={title}
        total={total}
        score={score}
        missed={missed}
        backHref={backHref}
        onExit={onExit}
        moreHref={moreHref}
        onRestart={() => start(items.filter((i) => !flagged[i.question.id]))}
        onRetryMissed={missed.length ? () => start(missed) : undefined}
      />
    );
  }
  if (!current) return null;

  const p = plugin(current);
  const q = current.question;
  const moduleTitle = showModule ? getModule(current.moduleId)?.title : undefined;
  const { Input, SelfCheck, FeedbackExtra } = p;

  return (
    <div className="mx-auto max-w-[760px]">
      <div className="mb-6 flex items-center justify-between gap-6">
        <div className="flex-1">
          <p className="text-sm text-ink-faint">
            {title} · {Math.min(answeredCount + (phase === "feedback" || current.retry ? 0 : 1), total)} of {total}
          </p>
          <ProgressBar value={total ? answeredCount / total : 0} className="mt-2" />
        </div>
        {onExit ? (
          <Button variant="ghost" onClick={onExit}>
            Exit
          </Button>
        ) : (
          <ButtonLink href={backHref} variant="ghost">
            Exit
          </ButtonLink>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-surface px-8 py-7">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{p.label}</Badge>
          {current.retry && <Badge tone="warn">Second chance</Badge>}
          {q.tags?.includes("weak-spot") && <Badge tone="bad">Your weak spot</Badge>}
          {q.tags?.includes("ai") && <Badge tone="brand">✦ AI-generated</Badge>}
          {moduleTitle && <Badge tone="info">{moduleTitle}</Badge>}
        </div>
        <h2 className="mb-6 text-[20px] font-semibold leading-snug text-ink">
          <RichText text={q.prompt} />
        </h2>

        <Input question={q} response={response} onChange={setResponse} revealed={phase !== "answer"} />

        {phase === "selfcheck" && SelfCheck && (
          <SelfCheck question={q} response={response} onChange={setResponse} revealed />
        )}

        {phase === "feedback" && (
          <div className={cn("mt-6 rounded-xl px-6 py-5", lastCorrect ? "bg-good-soft" : "bg-bad-soft")} aria-live="polite">
            <p className={cn("text-[16px] font-semibold", lastCorrect ? "text-good" : "text-bad")}>
              {lastCorrect
                ? "Correct"
                : current.retry
                  ? "Not yet. It will show up in Review"
                  : "Not quite. You'll see this again at the end"}
            </p>
            <p className="mt-2 text-[15.5px] leading-relaxed text-ink">
              <RichText text={q.explanation} />
            </p>
            {FeedbackExtra && <FeedbackExtra question={q} />}
            {q.trap && (
              <p className="mt-3 text-[14.5px] leading-relaxed text-warn">
                <span className="font-semibold">Trap: </span>
                <RichText text={q.trap} />
              </p>
            )}
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="flex-1 text-xs text-ink-faint">Source: {q.ref}</p>
              {q.tags?.includes("ai") &&
                (flagged[q.id] ? (
                  <span className="text-xs text-ink-faint">Removed. Thanks</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      generatedStore.flag(q.id);
                      setFlagged((f) => ({ ...f, [q.id]: true }));
                      setQueue((qq) => qq.filter((it, k) => k <= idx || it.question.id !== q.id));
                    }}
                    title="This AI question is wrong or unclear: remove it from your sets and Review"
                    className="rounded-full px-2.5 py-1 text-[12.5px] text-ink-faint hover:bg-surface hover:text-bad"
                  >
                    Flag as wrong
                  </button>
                ))}
              <AskButton label={lastCorrect ? "Ask why" : "Why was I wrong?"} active={asking} onClick={() => setAsking((a) => !a)} />
            </div>
          </div>
        )}
        {phase === "feedback" && asking && (
          <AskPanel
            className="mt-4"
            title="Ask about this question"
            context={questionContext(getModule(current.moduleId)?.title ?? current.moduleId, q, response, lastCorrect)}
            prompts={questionPrompts(lastCorrect)}
            onClose={() => setAsking(false)}
            threadId={questionThreadId(current.moduleId, q.id)}
            threadTitle={q.prompt.replace(/\*\*/g, "")}
            anchor={{ moduleId: current.moduleId, questionId: q.id }}
          />
        )}

        <div className="mt-7 flex items-center justify-between">
          <p className="text-xs text-ink-faint">{phase === "answer" ? (p.keyHint ?? "Enter submits") : "Enter to continue"}</p>
          {phase === "feedback" ? (
            <Button onClick={next}>Continue →</Button>
          ) : (
            <Button onClick={submit} disabled={!p.isAnswerable(response)}>
              {phase === "selfcheck" ? "Save my grade" : SelfCheck ? "Show model answer" : "Check answer"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Summary({
  title,
  total,
  score,
  missed,
  backHref,
  onExit,
  moreHref,
  onRestart,
  onRetryMissed,
}: {
  title: string;
  total: number;
  score: number;
  missed: QuestionRef[];
  backHref: string;
  onExit?: () => void;
  moreHref?: string;
  onRestart: () => void;
  onRetryMissed?: () => void;
}) {
  const back = onExit ? (
    <Button variant="ghost" onClick={onExit}>
      Back
    </Button>
  ) : (
    <ButtonLink href={backHref} variant="ghost">
      Back
    </ButtonLink>
  );
  if (!total) {
    return (
      <div className="mx-auto max-w-[760px] rounded-2xl border border-line bg-surface px-8 py-10 text-center">
        <h2 className="text-[22px] font-semibold text-ink">Nothing to review right now</h2>
        <p className="mt-2 text-ink-soft">Questions you miss in module quizzes will collect here.</p>
        <ButtonLink href={backHref} className="mt-6">
          Back
        </ButtonLink>
      </div>
    );
  }
  const pct = Math.round(score * 100);
  return (
    <div className="mx-auto max-w-[760px]">
      <div className="rounded-2xl border border-line bg-surface px-8 py-8">
        <p className="text-sm text-ink-faint">{title} · finished</p>
        <p className="mt-2 text-[44px] font-semibold tracking-tight text-ink">{pct}%</p>
        <p className="text-ink-soft">
          {Math.round(score * total)} of {total} right on the first try.{" "}
          {pct >= 80 ? "Solid. Come back tomorrow to lock it in." : "Missed ones are saved to Review."}
        </p>
        <div className="mt-6 flex gap-3">
          {onRetryMissed && <Button onClick={onRetryMissed}>Retry the {missed.length} missed</Button>}
          <Button variant="secondary" onClick={onRestart}>
            Take again
          </Button>
          {moreHref && (
            <ButtonLink href={moreHref} variant="secondary">
              ✦ More questions (AI)
            </ButtonLink>
          )}
          {back}
        </div>
      </div>

      {missed.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-surface px-8 py-7">
          <h3 className="text-[17px] font-semibold text-ink">What to look at again</h3>
          <ul className="mt-4 space-y-4">
            {missed.map(({ moduleId, question: q }) => (
              <li key={`${moduleId}/${q.id}`} className="border-t border-line pt-4 first:border-0 first:pt-0">
                <p className="text-[15.5px] font-medium text-ink">
                  <RichText text={q.prompt} />
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                  <RichText text={q.explanation} />
                </p>
                <p className="mt-1 text-xs text-ink-faint">{q.ref}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
