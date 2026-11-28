/**
 * Progress store — a tiny external store persisted to localStorage.
 *
 * Why not useState + useEffect: React's useSyncExternalStore is the supported way to
 * subscribe to an external mutable source; with a stable server snapshot it avoids
 * Next.js hydration mismatches (server renders EMPTY, client re-renders with saved data).
 *
 * The store is framework-agnostic; React bindings live in ../hooks.ts.
 */

import { course } from "@/course.config";

export const STORAGE_KEY = course.storageKey;

export interface QuestionStat {
  attempts: number;
  correct: number;
  /** consecutive correct answers; 2+ means "learned" for review purposes */
  streak: number;
  lastCorrect: boolean;
  lastAt: number;
}

export interface ModuleProgress {
  sectionsRead: string[];
  bestScore?: number; // 0..1
  lastScore?: number; // 0..1
  lastQuizAt?: number;
  quizzesTaken: number;
}

export interface ProgressState {
  version: 1;
  modules: Record<string, ModuleProgress>;
  /** keyed by questionKey(moduleId, questionId) */
  questions: Record<string, QuestionStat>;
}

export const EMPTY_PROGRESS: ProgressState = Object.freeze({
  version: 1,
  modules: {},
  questions: {},
}) as ProgressState;

const emptyModule = (): ModuleProgress => ({ sectionsRead: [], quizzesTaken: 0 });

// ───────────────────────── internal state ─────────────────────────

let state: ProgressState = EMPTY_PROGRESS;
let loaded = false;
const listeners = new Set<() => void>();

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function parse(raw: string | null): ProgressState {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const data = JSON.parse(raw) as Partial<ProgressState>;
    if (data && data.version === 1 && data.modules && data.questions) return data as ProgressState;
  } catch {
    /* corrupted value — fall through to empty */
  }
  return EMPTY_PROGRESS;
}

function ensureLoaded() {
  if (loaded || !isBrowser()) return;
  state = parse(window.localStorage.getItem(STORAGE_KEY));
  loaded = true;
}

function commit(next: ProgressState) {
  state = next;
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* quota / private mode — keep in-memory state */
    }
  }
  listeners.forEach((l) => l());
}

function updateModule(moduleId: string, fn: (m: ModuleProgress) => ModuleProgress) {
  ensureLoaded();
  const current = state.modules[moduleId] ?? emptyModule();
  commit({ ...state, modules: { ...state.modules, [moduleId]: fn(current) } });
}

// ───────────────────────── public API ─────────────────────────

export const progressStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        state = parse(e.newValue);
        listener();
      }
    };
    if (isBrowser()) window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (isBrowser()) window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): ProgressState {
    ensureLoaded();
    return state;
  },
  getServerSnapshot(): ProgressState {
    return EMPTY_PROGRESS;
  },

  markSectionRead(moduleId: string, sectionId: string, read = true) {
    updateModule(moduleId, (m) => {
      const set = new Set(m.sectionsRead);
      if (read) set.add(sectionId);
      else set.delete(sectionId);
      return { ...m, sectionsRead: [...set] };
    });
  },

  recordAnswer(key: string, correct: boolean) {
    ensureLoaded();
    const prev = state.questions[key];
    const stat: QuestionStat = {
      attempts: (prev?.attempts ?? 0) + 1,
      correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
      streak: correct ? (prev?.streak ?? 0) + 1 : 0,
      lastCorrect: correct,
      lastAt: Date.now(),
    };
    commit({ ...state, questions: { ...state.questions, [key]: stat } });
  },

  recordQuizResult(moduleId: string, score: number) {
    updateModule(moduleId, (m) => ({
      ...m,
      lastScore: score,
      bestScore: Math.max(m.bestScore ?? 0, score),
      lastQuizAt: Date.now(),
      quizzesTaken: m.quizzesTaken + 1,
    }));
  },

  resetModule(moduleId: string) {
    ensureLoaded();
    const questions = Object.fromEntries(
      Object.entries(state.questions).filter(([k]) => !k.startsWith(`${moduleId}/`)),
    );
    const modules = { ...state.modules };
    delete modules[moduleId];
    commit({ ...state, modules, questions });
  },

  resetAll() {
    commit({ version: 1, modules: {}, questions: {} });
  },

  exportJson(): string {
    ensureLoaded();
    return JSON.stringify(state, null, 2);
  },

  /** Returns false if the JSON is not a valid progress file. */
  importJson(raw: string): boolean {
    const parsed = parse(raw);
    if (parsed === EMPTY_PROGRESS) return false;
    commit(parsed);
    return true;
  },
};
