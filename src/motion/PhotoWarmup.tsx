"use client";

import { useEffect } from "react";
import { journey } from "./store";

/** Photos fetched and decoded at once. */
const CONCURRENCY = 3;

/**
 * Fetch and decode every lazy photo in the background once the opening has played, so a
 * fast scroll never meets an empty frame.
 *
 * Lazy loading alone is not enough here: the scenes are fixed layers kept hidden
 * (display: none) until their chapter is near, so the browser only starts their pictures at
 * the last moment. This walks them in reading order, starting just below where the reader
 * is, while the main thread is idle; each picture is decoded too, so it paints without a stall.
 * Save-Data and slow connections are left alone (lazy loading still works for them).
 */
export function PhotoWarmup() {
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
    if (nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "")) return;

    let stopped = false;
    let started = false;
    // Safari has no requestIdleCallback: a short timeout stands in.
    const ric = (window as Window & { requestIdleCallback?: Window["requestIdleCallback"] }).requestIdleCallback?.bind(window);
    const idle = (fn: () => void) => (ric ? ric(fn, { timeout: 1200 }) : setTimeout(fn, 200));

    const start = () => {
      if (started) return;
      started = true;
      const all = [...document.querySelectorAll<HTMLImageElement>('#content img[loading="lazy"]')];
      // Ahead of the reader first, then what is above.
      const y = window.scrollY + window.innerHeight;
      const top = (img: HTMLImageElement) => {
        const sec = img.closest("[data-chapter]") as HTMLElement | null;
        return (sec ?? img).getBoundingClientRect().top + window.scrollY;
      };
      const tops = new Map(all.map((img) => [img, top(img)]));
      const queue = [...all].sort((a, b) => {
        const ta = tops.get(a)!;
        const tb = tops.get(b)!;
        const fa = ta >= y - window.innerHeight ? 0 : 1;
        const fb = tb >= y - window.innerHeight ? 0 : 1;
        return fa - fb || (fa === 0 ? ta - tb : tb - ta);
      });
      const next = () => {
        if (stopped) return;
        const img = queue.shift();
        if (!img) return;
        img.loading = "eager";
        const done = () => idle(next);
        if (img.complete && img.naturalWidth) img.decode().then(done, done);
        else {
          img.addEventListener("load", () => img.decode().then(done, done), { once: true });
          img.addEventListener("error", done, { once: true });
        }
      };
      for (let k = 0; k < CONCURRENCY; k++) idle(next);
    };

    // After the opening film is playable and the preloader has left: never compete with it.
    const check = () => {
      const s = journey.get();
      if (s.intro === "done" || (s.ready && s.progress >= 1)) window.setTimeout(start, 900);
    };
    const unsub = journey.subscribe(check);
    check();
    return () => {
      stopped = true;
      unsub();
    };
  }, []);
  return null;
}
