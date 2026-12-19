"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import type { Scene } from "@/content/types";
import { PHOTOS } from "@/content/photos.generated";
import { Photo } from "./Photo";
import { MorphLightbox, type LightboxHandle, type LightboxItem } from "@/components/ui/MorphLightbox";
import { ease, onSectionProgress, ramp, reducedMotion } from "@/motion/sectionProgress";
import { frame } from "@/motion/store";
import type { Rect } from "@/motion/morph";

type AnatomySpec = Extract<Scene, { type: "anatomy" }>;
export type PartText = { term: string; note: string; alt: string };

/** CSS px kept clear for the fixed header (numbered points never go under it). */
const HEADER_CLEAR = 104;

/** User-perceived characters, so a label lights up letter by letter in any script. */
function graphemes(s: string) {
  const seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  return seg ? [...seg.segment(s)].map((g) => g.segment) : [...s];
}

/**
 * Anatomy: the split piece holds still on the stage while a guide line draws from each
 * part and its name lights up letter by letter in the visitor's language (the Phase 2
 * "ignition", now on the labels). Every label opens that part as a close-up that grows
 * out of the piece itself (MorphLightbox) and returns into it.
 *
 * Phones: numbered points on the piece plus the numbered list in the copy.
 * Reduced motion: the same diagram, drawn complete and still; the light-box opens without
 * the morph. Without JS: the close-ups are a captioned grid of links (crawlable).
 */
export function AnatomyScene({
  scene,
  index,
  parts,
  ui,
}: {
  scene: AnatomySpec;
  /** This chapter's position in the product's chapter list (the stage reports it). */
  index: number;
  /** Text for every part and extra, by id. */
  parts: Record<string, PartText>;
  ui: { close: string; prev: string; next: string; of: string; open: string; hint: string; zoom: string };
}) {
  const root = useRef<HTMLDivElement>(null);
  const lightbox = useRef<LightboxHandle>(null);
  const live = useRef(false);

  // Everything the light-box steps through: the five parts, then the extra plates.
  const plates = useMemo(() => [...scene.parts, ...(scene.extras ?? [])], [scene]);
  const items = useMemo<LightboxItem[]>(
    () =>
      plates.map((p) => {
        const ph = PHOTOS[p.photo];
        const w = ph.widths.filter((x) => x <= 1280).at(-1) ?? ph.widths[0];
        return {
          src: `/photos/${p.photo}-${w}.webp`,
          srcLarge: `/photos/${p.photo}-${ph.widths.at(-1)}.webp`,
          width: ph.width,
          height: ph.height,
          alt: parts[p.id].alt,
          title: parts[p.id].term,
          caption: parts[p.id].note,
        };
      }),
    [plates, parts],
  );

  /** Where part i is on screen now: its box on the stage (live) or its tile (static). */
  const origin = (i: number): Rect | null => {
    const el = root.current;
    if (!el) return null;
    if (live.current && frame.chapter === index && frame.opacity > 0.5) {
      const [u0, v0, u1, v1] = plates[i].box;
      const x0 = frame.cx - frame.w / 2;
      const y0 = frame.cy - frame.h / 2;
      return { x: x0 + u0 * frame.w, y: y0 + v0 * frame.h, w: (u1 - u0) * frame.w, h: (v1 - v0) * frame.h };
    }
    const tile = el.querySelector<HTMLElement>(`[data-tile="${plates[i].id}"] picture`);
    const r = tile?.getBoundingClientRect();
    return r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
  };

  // Any [data-closeup] trigger on the page (labels, tiles, the list in the copy) opens its part.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-closeup]");
      if (!t) return;
      const i = plates.findIndex((p) => p.id === t.dataset.closeup);
      if (i < 0) return;
      e.preventDefault();
      lightbox.current?.show(i, t);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [plates]);

  // Live labels on the stage.
  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section) return;
    // Reduced motion: the same labelled diagram, drawn complete and still.
    const still = reducedMotion();
    el.dataset.live = "";
    live.current = true;
    const labels = [...el.querySelectorAll<HTMLElement>(".anat-label")];
    const dots = [...el.querySelectorAll<HTMLElement>(".anat-dot")];
    const lines = [...el.querySelectorAll<SVGLineElement>(".anat-line")];
    const ends = [...el.querySelectorAll<SVGCircleElement>(".anat-end")];
    const hits = [...el.querySelectorAll<HTMLElement>(".anat-hit")];
    // Pointing at a piece lights its label, as if the label itself were hovered.
    const hot = (e: Event) => {
      const id = (e.currentTarget as HTMLElement).dataset.closeup;
      const on = e.type === "pointerenter";
      for (const l of labels) if (l.dataset.closeup === id) l.toggleAttribute("data-hot", on);
    };
    for (const h of hits) {
      h.addEventListener("pointerenter", hot);
      h.addEventListener("pointerleave", hot);
    }
    const [w0, w1] = scene.window;
    let mobile = matchMedia("(max-width: 767px)").matches;
    let last = Number.NaN;
    let raf = 0;
    let tries = 0;

    const apply = (p: number) => {
      const vis = still ? (frame.chapter === index ? 1 : 0) : ease(p, w0 - 0.03, w0) * (1 - ease(p, w1 - 0.05, w1));
      el.style.display = p > -0.3 && p < 1.3 ? "" : "none";
      el.style.opacity = vis.toFixed(3);
      el.style.visibility = vis > 0.001 ? "visible" : "hidden";
      el.toggleAttribute("data-active", vis > 0.6);
      if (vis <= 0.001) return;
      // The stage writes its frame after us; until it has reached this chapter (or after a
      // resize), look again on the next frames. Positions settle within a frame or two.
      if (frame.chapter !== index) {
        if (tries++ < 90) raf = requestAnimationFrame(() => apply(last));
        return;
      }
      tries = 0;
      const x0 = frame.cx - frame.w / 2;
      const y0 = frame.cy - frame.h / 2;
      const X = (u: number) => x0 + u * frame.w;
      const Y = (v: number) => y0 + v * frame.h;
      scene.parts.forEach((part, i) => {
        const s = w0 + 0.01 + i * 0.03;
        const draw = still ? 1 : ease(p, s, s + 0.05);
        const lit = still ? 1 : ramp(p, s + 0.045, s + 0.1); // letters start as the line arrives
        const [ax, ay] = [X(part.at[0]), Y(part.at[1])];
        const [lx, ly] = [X(part.label[0]), Y(part.label[1])];
        const line = lines[i];
        line.setAttribute("x1", ax.toFixed(1));
        line.setAttribute("y1", ay.toFixed(1));
        line.setAttribute("x2", (ax + (lx - ax) * draw).toFixed(1));
        line.setAttribute("y2", (ay + (ly - ay) * draw).toFixed(1));
        line.style.opacity = mobile ? "0" : String(Math.min(1, draw * 3));
        ends[i].setAttribute("cx", ax.toFixed(1));
        ends[i].setAttribute("cy", ay.toFixed(1));
        ends[i].style.opacity = mobile ? "0" : String(Math.min(1, draw * 4));
        labels[i].style.transform = `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0)`;
        labels[i].style.setProperty("--k", lit.toFixed(3));
        // Phones: a point near the top edge would sit under the header's buttons.
        dots[i].style.transform = `translate3d(${ax.toFixed(1)}px,${Math.max(ay, HEADER_CLEAR).toFixed(1)}px,0)`;
        dots[i].style.opacity = String(still ? 1 : ease(p, s, s + 0.04));
        // The piece itself is a target too: its box on the held frame.
        const [u0, v0, u1, v1] = part.box;
        const hit = hits[i];
        hit.style.transform = `translate3d(${X(u0).toFixed(1)}px,${Y(v0).toFixed(1)}px,0)`;
        hit.style.width = `${((u1 - u0) * frame.w).toFixed(1)}px`;
        hit.style.height = `${((v1 - v0) * frame.h).toFixed(1)}px`;
        hit.style.visibility = lit > 0.5 ? "visible" : "hidden";
      });
    };
    const settle = () => {
      cancelAnimationFrame(raf);
      tries = 0;
      raf = requestAnimationFrame(() => requestAnimationFrame(() => apply(last)));
    };
    const off = onSectionProgress(section, (p) => {
      last = p;
      cancelAnimationFrame(raf);
      apply(p);
      // Still screens get no further callbacks: take one more look once the stage has drawn.
      if (still) settle();
    });
    const onResize = () => {
      mobile = matchMedia("(max-width: 767px)").matches;
      settle();
    };
    window.addEventListener("resize", onResize);

    return () => {
      off();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      for (const h of hits) {
        h.removeEventListener("pointerenter", hot);
        h.removeEventListener("pointerleave", hot);
      }
      live.current = false;
      delete el.dataset.live;
      el.removeAttribute("style");
    };
  }, [scene, index]);

  return (
    <div ref={root} className="scene scene-anatomy" data-scene="anatomy">
      {/* Static: the close-ups as a captioned grid. Each tile opens the light-box when JS runs. */}
      <ul className="closeups">
        {plates.map((p, i) => (
          <li key={p.id} id={`closeup-${p.id}`} data-tile={p.id}>
            <a href={`#closeup-${p.id}`} data-closeup={p.id} aria-label={ui.open.replace("{part}", parts[p.id].term)}>
              <Photo id={p.photo} alt={parts[p.id].alt} sizes="(max-width: 767px) 70vw, 18vw" />
            </a>
            <p>
              <span className="plate-no">{String(i + 1).padStart(2, "0")}</span> {parts[p.id].term}
            </p>
          </li>
        ))}
      </ul>

      {/* Live: guide lines and labels pinned to the held pieces. */}
      <svg className="anat-lines" aria-hidden>
        {scene.parts.map((p) => (
          <g key={p.id}>
            <line className="anat-line" />
            <circle className="anat-end" r="2.5" />
          </g>
        ))}
      </svg>
      <div className="anat-labels">
        {/* The pieces themselves, clickable (labels and dots carry the keyboard and screen readers). */}
        {scene.parts.map((p) => (
          <span key={`hit-${p.id}`} className="anat-hit" data-closeup={p.id} aria-hidden />
        ))}
        {scene.parts.map((p) => {
          const g = graphemes(parts[p.id].term);
          return (
            <button
              key={p.id}
              type="button"
              className="anat-label"
              data-place={p.place}
              data-closeup={p.id}
              aria-label={ui.open.replace("{part}", parts[p.id].term)}
              style={{ "--n": g.length } as CSSProperties}
            >
              <span className="anat-term" aria-hidden>
                {g.map((c, j) => (
                  <span key={j} style={{ "--i": j } as CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
              <span className="anat-note" aria-hidden>
                {parts[p.id].note}
              </span>
            </button>
          );
        })}
        {scene.parts.map((p, i) => (
          <button
            key={`dot-${p.id}`}
            type="button"
            className="anat-dot"
            data-closeup={p.id}
            aria-label={ui.open.replace("{part}", parts[p.id].term)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <MorphLightbox ref={lightbox} items={items} origin={origin} labels={ui} />
    </div>
  );
}
