"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny scroll-state store shared by the stage, chapter dots and header.
 * Updated at most once per frame by the journey driver; React subscribers only
 * re-render when the active chapter or theme actually changes.
 */
export type JourneyState = {
  active: number;
  theme: "dark" | "light";
  ready: boolean;
};

let state: JourneyState = { active: 0, theme: "dark", ready: false };
const listeners = new Set<() => void>();

export const journey = {
  get: () => state,
  set(next: Partial<JourneyState>) {
    let changed = false;
    for (const k of Object.keys(next) as (keyof JourneyState)[]) {
      if (state[k] !== next[k]) changed = true;
    }
    if (!changed) return;
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

const server: JourneyState = { active: 0, theme: "dark", ready: false };

export function useJourney<T>(select: (s: JourneyState) => T): T {
  return useSyncExternalStore(
    journey.subscribe,
    () => select(journey.get()),
    () => select(server),
  );
}

/** Lenis instance, when smooth scrolling is on. */
type Scroller = { scrollTo: (target: HTMLElement | number, opts?: { immediate?: boolean; duration?: number; offset?: number }) => void };
let scroller: Scroller | null = null;
export const setScroller = (s: Scroller | null) => {
  scroller = s;
};

/** Scroll to a chapter: smooth through Lenis, instant when motion is reduced. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  history.replaceState(null, "", `#${id}`);
  if (scroller) scroller.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: "auto" });
}
