"use client";

import { useEffect } from "react";

/**
 * Phones: each pinned chapter shows its visual in the band above the copy. The copy's height
 * depends on the language and the screen, so measure where it starts and hand that to CSS
 * (and the scenes) as `--band` on the chapter: the visual then fits above the words instead
 * of running under them. Also flags the footer on <html> so the side rail can step aside.
 */
export function BandMeter() {
  useEffect(() => {
    const mq = matchMedia("(max-width: 767px)");
    const copies = [...document.querySelectorAll<HTMLElement>("section.chapter [data-copy]")];
    const measure = () => {
      // All reads first, then all writes: one layout, not one per chapter.
      const sections = copies.map((c) => c.closest<HTMLElement>("section.chapter"));
      if (!mq.matches) {
        sections.forEach((s) => s?.style.removeProperty("--band"));
        return;
      }
      const tops = copies.map((copy) => {
        // offsetTop ignores the reveal's transforms: the resting position, not the animated one.
        let top = 0;
        let el: HTMLElement | null = copy;
        const pin = copy.offsetParent;
        while (el && el !== pin) {
          top += el.offsetTop;
          el = el.offsetParent as HTMLElement | null;
        }
        return top;
      });
      // The eyebrow sits a touch below the box's edge; keep a small gap above the words.
      sections.forEach((s, i) => s?.style.setProperty("--band", `${Math.max(0, Math.round(tops[i] - 8))}px`));
      window.dispatchEvent(new Event("bandchange"));
    };
    let raf = 0;
    const queue = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    // After the other effects have written their styles: one layout before the first paint.
    queue();
    const ro = new ResizeObserver(queue);
    copies.forEach((c) => ro.observe(c));
    window.addEventListener("resize", queue);
    mq.addEventListener("change", queue);
    // Webfonts change line breaks once they land.
    document.fonts?.ready.then(queue);

    const footer = document.querySelector("footer");
    const io = footer
      ? new IntersectionObserver(([e]) => document.documentElement.toggleAttribute("data-footer", e.isIntersecting), {
          rootMargin: "0px 0px -35% 0px",
        })
      : null;
    if (footer) io?.observe(footer);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", queue);
      mq.removeEventListener("change", queue);
    };
  }, []);
  return null;
}
