"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Scene } from "@/content/types";
import { Photo } from "./Photo";
import { ease, onSectionProgress, reducedMotion } from "@/motion/sectionProgress";
import { clamp } from "@/motion/spline";

type FlySpec = Extract<Scene, { type: "flythrough" }>;

/** Distance between plates along the camera axis, CSS px at perspective 1000px. */
const GAP = 1300;
/** First plate's depth when the chapter starts, last plate's depth when the flight ends. */
const START = -700;
const END = -260;
/** The flight ends here; the rest of the chapter holds the last plate, then cross-fades out. */
const FLIGHT = 0.9;

/**
 * The high pastures: a camera flight through the owner's photographs, each a
 * plate at its own depth with mist between them. Each photo stays whole and
 * captioned (no composites: buyers judge authenticity from these).
 *
 * Without JS or with reduced motion the plates are a plain captioned gallery.
 */
export function FlyScene({ scene, captions }: { scene: FlySpec; captions: Record<string, string> }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section || reducedMotion()) return;
    const plates = [...el.querySelectorAll<HTMLElement>(".plate")];
    const mists = [...el.querySelectorAll<HTMLElement>(".fly-mist")];
    el.dataset.live = "";

    let W = 0, H = 0, mobile = false, lastP = -1;
    const n = plates.length;
    const span = (n - 1) * GAP + (END - START);

    const render = (p: number) => {
      lastP = p;
      const vis = ease(p, -0.14, 0.03) * (1 - ease(p, 0.88, 1));
      el.style.display = p > -0.6 && p < 1.6 ? "" : "none";
      el.style.opacity = vis.toFixed(3);
      el.style.visibility = vis > 0.001 ? "visible" : "hidden";
      if (vis <= 0.001) return;

      const cam = clamp(p / FLIGHT) * span;
      const side = mobile ? "mobile" : "desktop";
      plates.forEach((pl, i) => {
        const z = START - i * GAP + cam;
        // Fade in out of the haze, fade out just before the plate passes the camera.
        const o = clamp((z + 3600) / 1300) * clamp((-z - 40) / 300);
        if (o <= 0.001) {
          pl.style.visibility = "hidden";
          return;
        }
        const [dx, dy] = scene.plates[i][side];
        pl.style.visibility = "visible";
        pl.style.opacity = o.toFixed(3);
        // Plates drift outwards a little as they approach: the parallax that sells the depth.
        const drift = 1 + clamp((z + 1800) / 1800) * 0.35;
        pl.style.transform = `translate3d(${(dx * W * drift).toFixed(1)}px,${(dy * H).toFixed(1)}px,${z.toFixed(1)}px)`;
        pl.style.setProperty("--near", clamp((z + 1400) / 1100).toFixed(3));
      });
      mists.forEach((m, i) => {
        const z = START - (i + 0.5) * GAP + cam;
        const o = clamp((z + 3800) / 1400) * clamp((-z - 40) / 600);
        m.style.opacity = (o * 0.55).toFixed(3);
        m.style.transform = `translate3d(-50%,-50%,${z.toFixed(1)}px)`;
      });
    };
    const measure = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      mobile = matchMedia("(max-width: 767px)").matches;
      render(lastP);
    };

    measure();
    const off = onSectionProgress(section, render);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      off();
      ro.disconnect();
      delete el.dataset.live;
      el.removeAttribute("style");
      for (const pl of plates) pl.removeAttribute("style");
    };
  }, [scene]);

  return (
    <div ref={root} className="scene scene-fly" data-scene="flythrough">
      <div className="fly-space">
        {scene.plates.slice(0, -1).map((pl) => (
          <div key={`mist-${pl.photo}`} className="fly-mist" aria-hidden />
        ))}
        {scene.plates.map((pl, i) => (
          <figure key={pl.photo} className="plate" style={{ "--i": i } as CSSProperties}>
            <Photo id={pl.photo} alt={captions[pl.caption]} sizes="(max-width: 767px) 86vw, 52vw" />
            <figcaption>
              <span className="plate-no">{String(i + 1).padStart(2, "0")}</span>
              {captions[pl.caption]}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
