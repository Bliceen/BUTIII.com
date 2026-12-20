"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { viewport } from "@/motion/viewport";
import type { Scene } from "@/content/types";
import { Photo } from "./Photo";
import { ease, onSectionProgress, reducedMotion } from "@/motion/sectionProgress";
import { clamp } from "@/motion/spline";
import { NEPAL_MAP, type HubId } from "@/content/map.generated";

/** The far west (Karnali + Sudurpashchim), cropped from the origin map's viewBox. */
const INSET_VIEW = "2 2 450 326";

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
export function FlyScene({
  scene,
  captions,
  hubNames,
}: {
  scene: FlySpec;
  captions: Record<string, string>;
  hubNames: Partial<Record<HubId, string>>;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section || reducedMotion()) return;
    const plates = [...el.querySelectorAll<HTMLElement>(".plate")];
    // (The picture carries its own inline colour variables: only opacity is ours to write.)
    const pics = plates.map((pl) => pl.querySelector<HTMLElement>("picture")!);
    const mists = [...el.querySelectorAll<HTMLElement>(".fly-mist")];
    const inset = el.querySelector<HTMLElement>(".fly-inset");
    const insetHubs = new Map([...el.querySelectorAll<SVGPathElement>("[data-hub]")].map((h) => [h.dataset.hub, h]));
    const insetName = el.querySelector<HTMLElement>(".fly-inset-name");
    let active = -1;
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
        // Far photos sit darker in the haze: the picture's own opacity over the dark stage reads as
        // a veil, and stays composited (no repaint); the caption keeps full strength.
        pics[i].style.opacity = (0.4 + 0.6 * clamp((z + 1400) / 1100)).toFixed(3);
        // Plates drift outwards a little as they approach: the parallax that sells the depth.
        const drift = 1 + clamp((z + 1800) / 1800) * 0.35;
        pl.style.transform = `translate3d(${(dx * W * drift).toFixed(1)}px,${(dy * H).toFixed(1)}px,${z.toFixed(1)}px)`;
      });
      // The plate in view lights its hub on the inset map; it hands over once a plate is
      // half-way through fading past the camera (z = -190).
      const now = Math.min(n - 1, Math.max(0, Math.floor((cam + START + 190) / GAP) + 1));
      if (now !== active && inset) {
        active = now;
        const hub = scene.plates[now].hub;
        insetHubs.forEach((h, id) => h.toggleAttribute("data-on", id === hub));
        inset.toggleAttribute("data-on", !!hub);
        if (insetName) insetName.textContent = hub ? (hubNames[hub] ?? "") : "";
      }
      if (inset) inset.style.opacity = clamp((p - 0.04) / 0.08).toFixed(3);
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
      mobile = viewport().mobile;
      render(lastP);
    };

    // The observer measures once on its own right after observe(): no forced layout at mount.
    const off = onSectionProgress(section, render);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      off();
      ro.disconnect();
      delete el.dataset.live;
      el.removeAttribute("style");
      for (const pl of plates) pl.removeAttribute("style");
      for (const pic of pics) if (pic) pic.style.opacity = "";
    };
  }, [scene, hubNames]);

  const insetHubs = Object.keys(hubNames) as HubId[];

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
      {insetHubs.length > 0 && (
        <div className="fly-inset" aria-hidden>
          <svg viewBox={INSET_VIEW} preserveAspectRatio="xMidYMid meet">
            <path className="fly-inset-land" d={NEPAL_MAP.inset.provinces.karnali} />
            <path className="fly-inset-land" d={NEPAL_MAP.inset.provinces.sudurpashchim} />
            <path className="fly-inset-lines" d={NEPAL_MAP.inset.westDistricts} />
            {(Object.keys(NEPAL_MAP.hubs) as HubId[]).map((h) => (
              <path key={h} data-hub={h} d={NEPAL_MAP.inset.hubs[h]} />
            ))}
          </svg>
          <span className="fly-inset-name" />
        </div>
      )}
    </div>
  );
}
