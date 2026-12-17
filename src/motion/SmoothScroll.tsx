"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setScroller } from "./store";

/**
 * Lenis smooth scrolling driven by GSAP's ticker, so ScrollTrigger scrubs and
 * the canvas stage read the same scroll position on the same frame.
 * Off for reduced motion and for touch devices (native momentum is better there).
 */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) {
      setScroller(null);
      return;
    }
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: false });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setScroller(lenis);

    // Deep links (#grades) land after layout settles.
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) requestAnimationFrame(() => lenis.scrollTo(el, { immediate: true }));
    }
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setScroller(null);
    };
  }, []);
  return null;
}
