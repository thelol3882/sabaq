"use client";

import { useSyncExternalStore } from "react";
import { progressStore, type ProgressState, type ModuleProgress } from "./lib/progress-store";
import { questionKey, type QuestionRef, type StudyModule } from "@/content/schema";
import { course } from "@/course.config";

export function useProgress(): ProgressState {
  return useSyncExternalStore(
    progressStore.subscribe,
    progressStore.getSnapshot,
    progressStore.getServerSnapshot,
  );
}

/** True after the first client render — use to avoid flashing "0%" before storage loads. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function useModuleProgress(moduleId: string): ModuleProgress {
  const p = useProgress();
  return p.modules[moduleId] ?? { sectionsRead: [], quizzesTaken: 0 };
}

/**
 * A question is "weak" when it is not yet learned (streak < course.learnedStreak) AND either
 * it was answered wrong at least once, or it is tagged "weak-spot".
 */
export function isWeak(state: ProgressState, ref: QuestionRef): boolean {
  const stat = state.questions[questionKey(ref.moduleId, ref.question.id)];
  const seeded = ref.question.tags?.includes("weak-spot") ?? false;
  if (stat && stat.streak >= course.learnedStreak) return false;
  if (stat && stat.correct < stat.attempts) return true;
  return seeded;
}

export function weakQuestions(state: ProgressState, refs: QuestionRef[]): QuestionRef[] {
  return refs.filter((r) => isWeak(state, r));
}

export function moduleCompletion(state: ProgressState, m: StudyModule) {
  const mp = state.modules[m.id];
  const read = mp?.sectionsRead.filter((s) => m.sections.some((x) => x.id === s)).length ?? 0;
  return {
    sectionsRead: read,
    sectionsTotal: m.sections.length,
    bestScore: mp?.bestScore,
    quizzesTaken: mp?.quizzesTaken ?? 0,
  };
}
