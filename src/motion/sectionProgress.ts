"use client";

import { gsap } from "gsap";
import { viewport } from "@/motion/viewport";

/**
 * Chapter progress exactly as the Stage measures it: p = 0 when the section's
 * top meets the viewport top, 1 when its bottom does. Values outside 0..1 mean
 * the section is approaching (< 0) or has passed (> 1), so scenes can cross-fade
 * across chapter edges.
 *
 * One shared gsap ticker for every subscriber; a callback only runs while its
 * section is within `margin` viewports of the screen, and only when p changes.
 */
/** `hold` is where the sticky copy lets go (1 - viewport / section height): features finish before it. */
type Cb = (p: number, hold: number, rect: DOMRect) => void;
type Sub = { el: HTMLElement; cb: Cb; last: number; margin: number };
const subs = new Set<Sub>();
let running = false;

function tick() {
  const vh = window.innerHeight;
  // Read every box first, then run the callbacks (which write styles): one layout per frame,
  // not one per scene.
  const boxes = [...subs].map((s) => [s, s.el.getBoundingClientRect()] as const);
  for (const [s, r] of boxes) {
    if (!subs.has(s)) continue;
    if (r.bottom < -vh * s.margin || r.top > vh * (1 + s.margin)) {
      // Off screen: settle once at the nearest end, then sleep.
      const settled = r.top > 0 ? -1 : 2;
      if (s.last !== settled) {
        s.last = settled;
        s.cb(settled, 1 - vh / Math.max(1, r.height), r);
      }
      continue;
    }
    const p = -r.top / Math.max(1, r.height);
    if (Math.abs(p - s.last) < 1e-4) continue;
    s.last = p;
    s.cb(p, Math.max(0.1, 1 - vh / Math.max(1, r.height)), r);
  }
}

export function onSectionProgress(el: HTMLElement, cb: Cb, margin = 1) {
  const sub: Sub = { el, cb, last: Number.NaN, margin };
  subs.add(sub);
  if (!running) {
    running = true;
    gsap.ticker.add(tick);
  }
  // No synchronous tick: scenes subscribe while hydrating, and reading every box right then
  // would force a layout per scene. The shared ticker settles them on the next frame.
  return () => {
    subs.delete(sub);
    if (!subs.size && running) {
      running = false;
      gsap.ticker.remove(tick);
    }
  };
}

/** 0..1 ramp of p between a and b (a > b gives a falling ramp). */
export const ramp = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/** Smoothstep-eased ramp. */
export const ease = (p: number, a: number, b: number) => {
  const t = ramp(p, a, b);
  return t * t * (3 - 2 * t);
};

export const reducedMotion = () => viewport().reduced;
