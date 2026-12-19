"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scrubbed in/out for every chapter's copy block ([data-copy]).
 * The HTML is fully visible without JavaScript; this only adds motion.
 */
export function CopyReveal() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const sections = gsap.utils.toArray<HTMLElement>("[data-chapter]");
      sections.forEach((section, idx) => {
        const items = section.querySelectorAll<HTMLElement>("[data-copy] > *");
        if (!items.length) return;
        // Tall chapters in flow (next, quote): the copy rises in on arrival and then stays put;
        // spread over the whole section it would still be half-faded when the buyer arrives.
        if (section.dataset.reveal === "flow") {
          gsap.fromTo(
            items,
            { autoAlpha: 0, y: 36 },
            { autoAlpha: 1, y: 0, stagger: 0.05, ease: "power2.out", scrollTrigger: { trigger: section, start: "top 85%", end: "top 30%", scrub: 0.6 } },
          );
          return;
        }
        const tl = gsap.timeline({
          // Chapters born from a flare reveal their copy only once pinned, never over the light.
          // Scene chapters hand their last stretch to the scene alone: the copy leaves as it unpins.
          scrollTrigger: {
            trigger: section,
            start: section.dataset.reveal === "late" ? "top 2%" : "top 45%",
            end: section.dataset.reveal === "scene" ? "bottom 82%" : "bottom 25%",
            scrub: 0.6,
          },
        });
        // The first chapter is already on screen at load: start it visible.
        if (idx > 0) tl.fromTo(items, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.18, ease: "power2.out" });
        else tl.set(items, { autoAlpha: 1 });
        tl.to(items, { autoAlpha: 1, duration: 0.64 });
        tl.to(items, { autoAlpha: 0, y: -28, stagger: 0.03, duration: 0.18, ease: "power2.in" });
      });
      ScrollTrigger.refresh();
    });
    // The page changes height after hydration (the quote sheet folds into steps, the FAQ gains its
    // tools, a receipt replaces the sheet): re-measure so the copy below still reveals on arrival.
    let last = document.body.scrollHeight;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - last) < 2) return;
      last = h;
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      clearTimeout(timer);
      mm.revert();
    };
  }, []);
  return null;
}
