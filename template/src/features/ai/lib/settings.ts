"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_MODEL } from "./config";

/**
 * The Claude API key and model, stored ONLY in this browser's localStorage (shared by all
 * courses on this origin). Never put a key in course files or the repo.
 */
const KEY = "sabaq.ai.v1";
export interface AiSettings {
  apiKey: string;
  model: string;
}
const EMPTY: AiSettings = { apiKey: "", model: DEFAULT_MODEL };

let cache: AiSettings | null = null;
const listeners = new Set<() => void>();

function read(): AiSettings {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

export function saveAiSettings(next: Partial<AiSettings>) {
  cache = { ...read(), ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* memory only */
  }
  listeners.forEach((l) => l());
}

export function clearAiSettings() {
  cache = EMPTY;
  try {
    localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

export function useAiSettings(): AiSettings {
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
