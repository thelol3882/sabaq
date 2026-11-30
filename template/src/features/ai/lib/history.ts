"use client";

import { useSyncExternalStore } from "react";
import { course } from "@/course.config";
import type { ChatMessage } from "./claude";

/**
 * Tutor conversations, saved per course in localStorage. One thread per anchor
 * (a block, a section or a quiz question); asking again continues that thread.
 */
export interface ThreadAnchor {
  moduleId: string;
  /** section id, for block and section threads */
  sectionId?: string;
  /** DOM id to scroll to in the lesson (block wrapper or section) */
  targetId?: string;
  /** quiz question id, for question threads */
  questionId?: string;
}

export interface TutorThread {
  id: string;
  anchor: ThreadAnchor;
  /** what the thread is about: block title / question prompt */
  title: string;
  /** messages sent to the API (the first one includes the lesson context) */
  messages: ChatMessage[];
  /** what the learner sees as their messages (quick-prompt labels or typed text) */
  shown: string[];
  model: string;
  createdAt: number;
  updatedAt: number;
}

type Store = Record<string, TutorThread>;

const KEY = `${course.storageKey}.tutor`;
const MAX_THREADS = 300;
const EMPTY: Store = {};
let cache: Store | null = null;
const listeners = new Set<() => void>();

function read(): Store {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Store) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: Store) {
  // keep the newest threads if we grow past the cap
  const ids = Object.keys(next);
  if (ids.length > MAX_THREADS) {
    ids
      .sort((a, b) => next[a].updatedAt - next[b].updatedAt)
      .slice(0, ids.length - MAX_THREADS)
      .forEach((id) => delete next[id]);
  }
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // quota exceeded: drop the oldest quarter and try once more
    const old = Object.keys(next)
      .sort((a, b) => next[a].updatedAt - next[b].updatedAt)
      .slice(0, Math.ceil(Object.keys(next).length / 4));
    old.forEach((id) => delete next[id]);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }
  listeners.forEach((l) => l());
}

export const tutorHistory = {
  get: (id: string): TutorThread | undefined => read()[id],
  save(thread: TutorThread) {
    write({ ...read(), [thread.id]: thread });
  },
  remove(id: string) {
    const next = { ...read() };
    delete next[id];
    write(next);
  },
  clearAll() {
    write({});
  },
};

export function useTutorHistory(): Store {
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

/* Stable thread ids */
export const blockThreadId = (moduleId: string, sectionId: string, index: number) => `${moduleId}/${sectionId}/b${index}`;
export const sectionThreadId = (moduleId: string, sectionId: string) => `${moduleId}/${sectionId}/section`;
export const questionThreadId = (moduleId: string, questionId: string) => `${moduleId}/q/${questionId}`;
