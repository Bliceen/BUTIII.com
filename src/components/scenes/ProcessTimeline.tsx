"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { PhotoId } from "@/content/photos.generated";
import { Photo } from "./Photo";
import { onSectionProgress, ramp, reducedMotion } from "@/motion/sectionProgress";

export type ProcessStep = { id: string; photo: PhotoId; title: string; chip: string; text: string; alt: string };

/**
 * The process, from the owner's scroll-timeline reference: a line that draws itself as
 * the reader scrolls, measured at the middle of the screen, and each step lighting as the
 * line reaches its dot. Changed for BUTIII:
 *  - scrubbed by the scroll (no timed transitions), on the shared ticker, transforms only;
 *  - each step pairs its text with a photo on the other side of the line (alternating);
 *    phones keep the line on the left with the photo above the text;
 *  - gold on the stage colour; numbered steps; the chip carries the step's one fact;
 *  - semantic ordered list, fully visible without JS and with reduced motion.
 */
export function ProcessTimeline({ steps, label }: { steps: ProcessStep[]; label: string }) {
  const root = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    el.dataset.live = "";
    const fill = el.querySelector<HTMLElement>(".tl-fill");
    const items = [...el.querySelectorAll<HTMLElement>(".tl-step")];
    let marks: number[] = [];
    let height = 1;
    let lastP = Number.NaN;
    const update = (p: number) => {
      lastP = p;
      if (!marks.length) return;
      // Progress of the screen's middle through the list (the reference's trigger point).
      const prog = Math.min(1, Math.max(0, p + window.innerHeight / 2 / height));
      if (fill) fill.style.transform = `scaleY(${prog.toFixed(4)})`;
      items.forEach((li, i) => li.style.setProperty("--k", ramp(prog, marks[i] - 0.05, marks[i] + 0.015).toFixed(3)));
    };
    // Measured by the observer (it runs right after layout, so the reads are free), never at
    // mount, where they would force a layout in the middle of hydration.
    const measure = () => {
      height = Math.max(1, el.offsetHeight);
      // Each step lights when the line reaches its dot (the top of its text).
      marks = items.map((li) => (li.offsetTop + (li.querySelector<HTMLElement>(".tl-dot")?.offsetTop ?? 0)) / height);
      if (!Number.isNaN(lastP)) update(lastP);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    const off = onSectionProgress(el, update, 0.5);
    return () => {
      off();
      ro.disconnect();
      delete el.dataset.live;
      fill?.removeAttribute("style");
      for (const li of items) li.style.removeProperty("--k");
    };
  }, []);

  return (
    <ol ref={root} className="tl" aria-label={label}>
      <li className="tl-line" aria-hidden>
        <i className="tl-fill" />
      </li>
      {steps.map((s, i) => (
        <li key={s.id} className="tl-step" data-side={i % 2 ? "right" : "left"} style={{ "--i": i } as CSSProperties}>
          <span className="tl-dot" aria-hidden />
          <figure className="tl-photo">
            <Photo id={s.photo} alt={s.alt} sizes="(max-width: 767px) 86vw, 34vw" />
          </figure>
          <div className="tl-text">
            <p className="tl-chip">{s.chip}</p>
            <h3 className="display tl-title">
              <span className="tl-no" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              {s.title}
            </h3>
            <p className="tl-body">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
