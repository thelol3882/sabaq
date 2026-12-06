"use client";

import { useState } from "react";
import { getModule } from "@/content/registry";
import { BlockRenderer } from "./BlockRenderer";
import { BlockAskContext } from "@/blocks/ask-context";
import { progressStore } from "@/features/progress/lib/progress-store";
import { useModuleProgress, useHydrated } from "@/features/progress/hooks";
import { Button, ButtonLink } from "@/shared/ui/Button";
import { Badge } from "@/shared/ui/Badge";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { cn } from "@/shared/lib/cn";
import {
  AskButton,
  AskPanel,
  blockContext,
  blockPrompts,
  imagePrompts,
  blockThreadId,
  blockTitle,
  sectionContext,
  sectionThreadId,
  useTutorHistory,
} from "@/features/ai";

/**
 * Client component. Receives only the module id (a string): modules contain React
 * components (visual blocks), which cannot cross the server → client boundary as props.
 */
export function LessonView({ moduleId }: { moduleId: string }) {
  const m = getModule(moduleId)!;
  const progress = useModuleProgress(m.id);
  const hydrated = useHydrated();
  const read = new Set(hydrated ? progress.sectionsRead : []);
  const readCount = m.sections.filter((s) => read.has(s.id)).length;
  // which tutor panel is open: "sectionId:blockIndex" or "sectionId:section"
  const [asking, setAsking] = useState<string | null>(null);
  const history = useTutorHistory();
  const toggle = (key: string) => setAsking((a) => (a === key ? null : key));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_240px] gap-12">
      <article className="min-w-0">
        <header className="mb-10">
          <p className="text-sm font-medium text-brand-strong">Module {m.order}</p>
          <h1 className="mt-1 text-[34px] font-semibold leading-tight tracking-tight text-ink">{m.title}</h1>
          <p className="mt-2 text-[17px] text-ink-soft">{m.subtitle}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="brand">Exam topic</Badge>
            <span className="text-[14px] italic text-ink-soft">“{m.examTopic}”</span>
          </div>
        </header>

        <div className="space-y-12">
          {m.sections.map((s, i) => {
            const done = read.has(s.id);
            return (
              <section key={s.id} id={s.id} className="scroll-mt-8">
                <div className="mb-5 flex items-center gap-3">
                  <span className="text-sm font-semibold text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="text-[24px] font-semibold tracking-tight text-ink">{s.title}</h2>
                </div>
                <div className="space-y-6">
                  {s.blocks.map((b, j) => {
                    const key = `${s.id}:${j}`;
                    const tid = blockThreadId(m.id, s.id, j);
                    const domId = `${s.id}--b${j}`;
                    const imgs = b.kind === "image" ? b.images.map((im) => im.src) : undefined;
                    const panel = ({ onClose, className }: { onClose: () => void; className?: string }) => (
                      <AskPanel
                        className={className}
                        title={imgs ? "Ask about this picture" : "Ask about this"}
                        context={blockContext(m, s, b)}
                        prompts={imgs ? imagePrompts() : blockPrompts()}
                        onClose={onClose}
                        threadId={tid}
                        threadTitle={blockTitle(b)}
                        anchor={{ moduleId: m.id, sectionId: s.id, targetId: domId }}
                        images={imgs}
                      />
                    );
                    return (
                      <div key={j} id={domId} className="group relative scroll-mt-8">
                        <div className="absolute -left-12 top-0 z-10">
                          <AskButton iconOnly reveal marked={hydrated && !!history[tid]} active={asking === key} onClick={() => toggle(key)} />
                        </div>
                        <BlockAskContext.Provider value={{ renderPanel: panel }}>
                          <BlockRenderer block={b} />
                        </BlockAskContext.Provider>
                        {asking === key && panel({ onClose: () => setAsking(null), className: "mt-3" })}
                      </div>
                    );
                  })}
                </div>
                {asking === `${s.id}:section` && (
                  <AskPanel
                    className="mt-6"
                    title={`Ask about “${s.title}”`}
                    context={sectionContext(m, s)}
                    prompts={blockPrompts()}
                    onClose={() => setAsking(null)}
                    threadId={sectionThreadId(m.id, s.id)}
                    threadTitle={`Section: ${s.title}`}
                    anchor={{ moduleId: m.id, sectionId: s.id, targetId: s.id }}
                  />
                )}
                <div className="mt-6 flex items-center justify-end gap-3">
                  <AskButton
                    label={hydrated && history[sectionThreadId(m.id, s.id)] ? "Your questions here" : "Not clear? Ask"}
                    active={asking === `${s.id}:section`} onClick={() => toggle(`${s.id}:section`)} />
                  <Button
                    variant={done ? "ghost" : "secondary"}
                    onClick={() => progressStore.markSectionRead(m.id, s.id, !done)}
                  >
                    {done ? "✓ Understood — undo" : "I understood this section"}
                  </Button>
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-16 rounded-2xl border border-line bg-surface px-8 py-7">
          <h2 className="text-[20px] font-semibold text-ink">Now recall it</h2>
          <p className="mt-1 text-[15.5px] text-ink-soft">
            {m.quiz.length} questions in the exam formats. Each answer comes with an explanation and the trap to avoid.
          </p>
          <div className="mt-4 flex gap-3">
            <ButtonLink href={`/modules/${m.id}/quiz/`}>Start the quiz →</ButtonLink>
            <ButtonLink href={`/practice/?format=mc&module=${m.id}`} variant="secondary">
              Multiple-choice drill
            </ButtonLink>
            <ButtonLink href={`/modules/${m.id}/ai/`} variant="secondary">
              ✦ New AI quiz
            </ButtonLink>
          </div>
        </div>
      </article>

      <aside className="sticky top-8 h-fit">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">On this page</p>
        <ProgressBar value={m.sections.length ? readCount / m.sections.length : 0} className="mt-3" />
        <p className="mt-1.5 text-xs text-ink-faint">
          {readCount} of {m.sections.length} understood
        </p>
        <nav className="mt-4 space-y-1">
          {m.sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={cn(
                "flex items-start gap-2 rounded-md px-2 py-1.5 text-[14px] leading-snug hover:bg-subtle",
                read.has(s.id) ? "text-ink-faint" : "text-ink-soft",
              )}
            >
              <span className={cn("mt-0.5 text-xs", read.has(s.id) ? "text-good" : "text-line-strong")}>
                {read.has(s.id) ? "✓" : "○"}
              </span>
              {s.title}
            </a>
          ))}
        </nav>
        <ButtonLink href={`/modules/${m.id}/quiz/`} variant="secondary" className="mt-6 w-full">
          Go to quiz
        </ButtonLink>
      </aside>
    </div>
  );
}
