"use client";

import { useMemo, useSyncExternalStore } from "react";
import { course } from "@/course.config";
import { allQuestions } from "@/content/registry";
import type { Question, QuestionRef } from "@/content/schema";
import { mcPool } from "@/shared/lib/mc-pool";

/** AI-generated quiz sets, saved per course in localStorage. */
export interface GeneratedSet {
  id: string;
  moduleId: string;
  createdAt: number;
  model: string;
  focusWeak: boolean;
  questions: Question[];
}

const KEY = `${course.storageKey}.aiquiz`;
const MAX_SETS = 40;
const EMPTY: GeneratedSet[] = [];
let cache: GeneratedSet[] | null = null;
const listeners = new Set<() => void>();

function read(): GeneratedSet[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as GeneratedSet[]) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: GeneratedSet[]) {
  cache = next.slice(-MAX_SETS);
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    cache = cache.slice(Math.ceil(cache.length / 3));
    try {
      localStorage.setItem(KEY, JSON.stringify(cache));
    } catch {}
  }
  listeners.forEach((l) => l());
}

export const generatedStore = {
  all: read,
  add(set: GeneratedSet) {
    write([...read(), set]);
  },
  removeSet(id: string) {
    write(read().filter((s) => s.id !== id));
  },
  /** "Flag as wrong": drop one question everywhere (sets with nothing left disappear). */
  flag(questionId: string) {
    write(
      read()
        .map((s) => ({ ...s, questions: s.questions.filter((q) => q.id !== questionId) }))
        .filter((s) => s.questions.length > 0),
    );
  },
};

export function useGeneratedSets(): GeneratedSet[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      const onStorage = (e: StorageEvent) => {
        if (e.key === KEY) {
          cache = null;
          l();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(l);
        window.removeEventListener("storage", onStorage);
      };
    },
    read,
    () => EMPTY,
  );
}

/** Course questions + every saved AI question. Use this where misses should reach Review. */
export function useAllQuestionRefs(): QuestionRef[] {
  const sets = useGeneratedSets();
  return useMemo(() => withDerived([...allQuestions(), ...sets.flatMap((s) => s.questions.map((question) => ({ moduleId: s.moduleId, question })))]), [sets]);
}

/** Non-hook version for one-off snapshots (e.g. freezing a Review session). */
export function allQuestionRefsNow(): QuestionRef[] {
  return withDerived([...allQuestions(), ...read().flatMap((s) => s.questions.map((question) => ({ moduleId: s.moduleId, question })))]);
}

/** Add multiple-choice versions derived from matching/ordering (ids contain "~") so their misses reach Review too. */
function withDerived(refs: QuestionRef[]): QuestionRef[] {
  return [...refs, ...mcPool(refs).filter((r) => r.question.id.includes("~"))];
}
