"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { journey } from "./store";
import { idleQueue } from "./idle";

/**
 * Word-by-word rise for display headlines ([data-split]).
 *
 * Words come from Intl.Segmenter in the page's language, so Japanese, Chinese
 * and Thai (no spaces) split at real word boundaries instead of per character
 * or not at all. Each word rises out of its own clipping box. The server HTML
 * stays one plain heading; splitting happens after hydration, and only text
 * nodes are touched (screen-reader-only spans are left intact).
 *
 * The first headline plays when the preloader hands over; the rest play once
 * as their chapter arrives.
 */
function split(el: HTMLElement, lang: string) {
  if (el.dataset.splitDone) return [] as HTMLElement[];
  el.dataset.splitDone = "1";
  const seg = "Segmenter" in Intl ? new Intl.Segmenter(lang, { granularity: "word" }) : null;
  const inner: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? "";
        const parts = seg ? [...seg.segment(text)].map((s) => s.segment) : text.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        // Keep punctuation glued to the previous word so it never starts a line alone.
        const merged: string[] = [];
        for (const p of parts) {
          if (merged.length && /^[\p{P}\u3000-\u303F\uFF00-\uFF65]+$/u.test(p)) merged[merged.length - 1] += p;
          else merged.push(p);
        }
        for (const p of merged) {
          if (/^\s+$/.test(p)) {
            frag.append(p);
            continue;
          }
          const w = document.createElement("span");
          w.className = "sw";
          const i = document.createElement("span");
          i.className = "sw-i";
          i.textContent = p;
          w.append(i);
          frag.append(w);
          inner.push(i);
        }
        child.replaceWith(frag);
      } else if (child instanceof HTMLElement && !child.classList.contains("sr-only")) {
        walk(child);
      }
    }
  };
  walk(el);
  return inner;
}

export function Headlines() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lang = document.documentElement.lang;
    const heads = [...document.querySelectorAll<HTMLElement>("[data-split]")];
    const triggers: ScrollTrigger[] = [];

    const play = (words: HTMLElement[], delay = 0) =>
      gsap.fromTo(
        words,
        // y: 0 both ways: the hidden state was written as a plain translate, which GSAP would
        // otherwise read back as a pixel offset on top of the percentage.
        { yPercent: 115, y: 0, rotate: 4, opacity: 0 },
        { yPercent: 0, y: 0, rotate: 0, opacity: 1, duration: 1.15, ease: "expo.out", stagger: { each: 0.055 }, delay },
      );

    const prepare = (el: HTMLElement, n: number) => {
      const words = split(el, lang);
      if (!words.length) return;
      // Hidden by plain style writes (no gsap.set: it reads each word's computed transform,
      // and hundreds of reads interleaved with writes stall a phone right after load).
      for (const w of words) {
        w.style.transform = "translateY(115%)";
        w.style.opacity = "0";
      }
      if (n === 0) {
        // Opening headline: wait for the preloader hand-over.
        const go = () => play(words, 0.25);
        if (journey.get().intro !== "loading") go();
        else {
          const off = journey.subscribe(() => {
            if (journey.get().intro !== "loading") {
              off();
              go();
            }
          });
        }
        return;
      }
      const section = el.closest<HTMLElement>("[data-chapter]") ?? el;
      triggers.push(ScrollTrigger.create({ trigger: section, start: section.dataset.reveal === "late" ? "top 0%" : "top 35%", end: "+=100000", once: true, onEnter: () => play(words) }));
    };
    // The opening headline now; the others split in idle slices (they are far below the fold).
    if (heads[0]) prepare(heads[0], 0);
    const cancel = idleQueue(heads.slice(1).map((el, i) => () => prepare(el, i + 1)));
    return () => {
      cancel();
      triggers.forEach((t) => t.kill());
    };
  }, []);
  return null;
}
