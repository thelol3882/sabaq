"use client";

import { useState } from "react";
import { allQuestions } from "@/content/registry";
import { allQuestionRefsNow } from "@/features/ai/lib/generated";
import { progressStore } from "@/features/progress/lib/progress-store";
import { useHydrated, weakQuestions } from "@/features/progress/hooks";
import { shuffle } from "@/shared/lib/shuffle";
import { course } from "@/course.config";
import { isExamType } from "@/shared/lib/exam-types";
import { QuizRunner } from "@/features/quiz/components/QuizRunner";
import type { QuestionRef } from "@/content/schema";

/** Weak-spot review: snapshot the weak list once on mount so it doesn't shift mid-session. */
export function ReviewSession() {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return <Frozen pick={() => weakQuestions(progressStore.getSnapshot(), allQuestionRefsNow())} title="Review weak spots" />;
}

/** Mixed practice across all ready modules, like the real exam. */
export function MixedPractice({ count = course.practiceSize }: { count?: number }) {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return <Frozen pick={() => shuffle(allQuestions().filter((r) => isExamType(r.question.type))).slice(0, count)} title="Mixed exam practice" />;
}

function Frozen({ pick, title }: { pick: () => QuestionRef[]; title: string }) {
  const [items] = useState(pick);
  return <QuizRunner items={items} title={title} backHref="/" showModule />;
}
