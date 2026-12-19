"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny scroll-state store shared by the stage, loader, chapter dots and header.
 * React subscribers only re-render when a field they select actually changes.
 */
export type JourneyState = {
  /** Chapter under the middle of the viewport. */
  active: number;
  theme: "dark" | "light";
  /** First stage frame painted. */
  ready: boolean;
  /** 0..1: what the preloader waits for (fonts + coarse pass of the opening films). */
  progress: number;
  /** Preloader lifecycle. */
  intro: "loading" | "leaving" | "done";
};

let state: JourneyState = { active: 0, theme: "dark", ready: false, progress: 0, intro: "loading" };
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

const server: JourneyState = { active: 0, theme: "dark", ready: false, progress: 0, intro: "loading" };

export function useJourney<T>(select: (s: JourneyState) => T): T {
  return useSyncExternalStore(
    journey.subscribe,
    () => select(journey.get()),
    () => select(server),
  );
}

/**
 * Per-frame stage facts, written by the Stage every frame and read by the
 * atmosphere layer in its own loop. Not React state: no re-renders.
 */
export const frame = {
  /** Chapter index at the viewport top and progress inside it. */
  chapter: 0,
  p: 0,
  /** Object rectangle in CSS pixels (centre + size) and its opacity. */
  cx: 0,
  cy: 0,
  w: 0,
  h: 0,
  opacity: 0,
  /** Scroll velocity in CSS px per frame (smoothed). */
  velocity: 0,
};

/** Lenis instance, when smooth scrolling is on. */
type Scroller = {
  scrollTo: (target: HTMLElement | number, opts?: { immediate?: boolean; duration?: number; offset?: number }) => void;
  stop: () => void;
  start: () => void;
};
let scroller: Scroller | null = null;
let locked = false;
export const setScroller = (s: Scroller | null) => {
  scroller = s;
  if (s && locked) s.stop();
};

/** Freeze scrolling (preloader). Works with and without Lenis. */
export function lockScroll(on: boolean) {
  locked = on;
  document.documentElement.style.overflow = on ? "hidden" : "";
  if (on) scroller?.stop();
  else scroller?.start();
}

/** Scroll to a chapter: smooth through Lenis, instant when motion is reduced. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  history.replaceState(null, "", `#${id}`);
  if (scroller) scroller.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: "auto" });
}

/** Scroll to a page offset: smooth through Lenis, instant when motion is reduced or on touch. */
export function scrollToY(y: number) {
  if (scroller) scroller.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: "auto" });
}
