"use client";

import { useSyncExternalStore } from "react";
import { course } from "@/course.config";

/** Sidebar open/collapsed, remembered per course in localStorage. Server render = open. */
const KEY = `${course.storageKey}.sidebar`;
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== "collapsed";
  } catch {
    return true;
  }
}

export function setSidebarOpen(open: boolean) {
  try {
    localStorage.setItem(KEY, open ? "open" : "collapsed");
  } catch {
    /* private mode: keep it in memory only */
  }
  listeners.forEach((l) => l());
}

export function useSidebarOpen(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      const onStorage = (e: StorageEvent) => e.key === KEY && l();
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(l);
        window.removeEventListener("storage", onStorage);
      };
    },
    read,
    () => true,
  );
}
