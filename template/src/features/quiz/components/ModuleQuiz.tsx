"use client";

import { getModule } from "@/content/registry";
import { useHydrated } from "@/features/progress/hooks";
import { QuizRunner } from "./QuizRunner";

export function ModuleQuiz({ moduleId }: { moduleId: string }) {
  // Questions are shuffled per session, so render only on the client (no server/client mismatch).
  const hydrated = useHydrated();
  const m = getModule(moduleId);
  if (!m || !hydrated) return null;
  return (
    <QuizRunner
      items={m.quiz.map((question) => ({ moduleId: m.id, question }))}
      scoreModuleId={m.id}
      title={m.title}
      backHref={`/modules/${m.id}/`}
      moreHref={`/modules/${m.id}/ai/`}
    />
  );
}
