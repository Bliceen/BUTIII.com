"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { viewport } from "@/motion/viewport";
import type { Scene } from "@/content/types";
import { NEPAL_MAP, type HubId } from "@/content/map.generated";
import { Photo } from "./Photo";
import { ease, onSectionProgress, reducedMotion } from "@/motion/sectionProgress";
import { lerp } from "@/motion/spline";

type MapSpec = Extract<Scene, { type: "map" }>;
export type MapLabels = {
  map: string;
  country: string;
  kathmandu: string;
  hubs: Record<HubId, string>;
  provinces: { karnali: string; sudurpashchim: string };
};

const [VW, VH] = NEPAL_MAP.viewBox;
const at = ([x, y]: readonly [number, number]) => ({ "--x": `${(x / VW) * 100}%`, "--y": `${(y / VH) * 100}%` }) as CSSProperties;
/** Where each label sits relative to its pin (keeps the tight western pair readable). */
const PLACE: Record<HubId, "n" | "s" | "e" | "w"> = { darchula: "n", bajhang: "s", jumla: "s", dolpa: "e" };
/** Province labels: hand-placed inside each province, clear of the hub labels. */
const PROVINCE_AT = { karnali: [318, 252], sudurpashchim: [84, 226] } as const;

/**
 * Origin map. Server-rendered as a complete, static map (all hubs lit) so it
 * reads without JS; with motion it becomes a fixed scene: the outline draws,
 * the camera zooms into the far west around the point where the stage object
 * vanished, and the hubs ignite one after another.
 */
export function MapScene({ scene, labels }: { scene: MapSpec; labels: MapLabels }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section || reducedMotion()) return;
    const frame = el.querySelector<HTMLElement>(".map-frame")!;
    const backdrop = el.querySelector<HTMLElement>(".scene-backdrop");
    const lines = [...el.querySelectorAll<SVGPathElement>("[data-draw]")];
    const hubs = scene.hubs.map((h) => [...el.querySelectorAll<HTMLElement | SVGElement>(`[data-hub="${h}"]`)]);
    const late = [...el.querySelectorAll<HTMLElement>("[data-late]")];
    const pulse = el.querySelector<HTMLElement>(".map-pulse");
    el.dataset.live = "";

    let W = 0, H = 0, mobile = false, lastP = 0;
    const measure = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      mobile = viewport().mobile;
      render(lastP);
    };

    const render = (p: number) => {
      lastP = p;
      const vis = ease(p, 0.03, 0.16) * (1 - ease(p, 0.86, 1));
      el.style.display = p > -0.6 && p < 1.6 ? "" : "none";
      el.style.opacity = vis.toFixed(3);
      el.style.visibility = vis > 0.001 ? "visible" : "hidden";
      if (vis <= 0.001) return;

      const side = mobile ? "mobile" : "desktop";
      const [ax, ay] = scene.anchor[side];
      const mw = W * scene.width[side];
      const s0 = mw / VW;
      const z = lerp(1, scene.zoom[side], ease(p, 0.2, 0.56));
      const [cx, cy] = NEPAL_MAP.cluster;
      const tx = W / 2 + ax * W - cx * s0 * z;
      const ty = H / 2 + ay * H - cy * s0 * z;
      frame.style.width = `${mw}px`;
      frame.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${z.toFixed(4)})`;
      frame.style.setProperty("--z", z.toFixed(4));

      const draw = ease(p, 0.02, 0.32);
      for (const l of lines) l.style.strokeDashoffset = (1 - draw).toFixed(4);
      const lateOn = ease(p, 0.22, 0.32);
      for (const l of late) l.style.opacity = lateOn.toFixed(3);

      hubs.forEach((els, i) => {
        const t = 0.3 + i * 0.085;
        const on = ease(p, t, t + 0.08);
        for (const h of els) h.style.setProperty("--on", on.toFixed(3));
      });
      if (pulse) {
        const flash = ease(p, 0.15, 0.21) * (1 - ease(p, 0.23, 0.36));
        pulse.style.opacity = flash.toFixed(3);
        pulse.style.setProperty("--grow", (0.6 + ease(p, 0.15, 0.36) * 1.6).toFixed(3));
      }
      if (backdrop) backdrop.style.transform = `translate3d(0,${((0.5 - p) * 7).toFixed(2)}vh,0) scale(${(1.16 - p * 0.08).toFixed(4)})`;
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
      frame.removeAttribute("style");
    };
  }, [scene]);

  const hubSet = new Set<string>(scene.hubs);
  return (
    <div ref={root} className="scene scene-map" data-scene="map">
      {scene.backdrop && (
        <div className="scene-backdrop" aria-hidden>
          <Photo id={scene.backdrop} alt="" sizes="100vw" />
        </div>
      )}
      <div className="map-frame" role="img" aria-label={labels.map}>
        <svg viewBox={`0 0 ${VW} ${VH}`} aria-hidden focusable="false">
          <defs>
            <radialGradient id="hub-fill" cx="50%" cy="40%" r="75%">
              <stop offset="0" stopColor="#F3D6A4" />
              <stop offset="0.55" stopColor="#B88446" />
              <stop offset="1" stopColor="#7A5125" />
            </radialGradient>
          </defs>
          <path className="map-line map-land" d={NEPAL_MAP.otherProvinces} pathLength={1} data-draw />
          <path className="map-line map-west" d={NEPAL_MAP.westDistricts} pathLength={1} data-draw />
          <path className="map-line map-province" d={NEPAL_MAP.provinces.karnali.d} pathLength={1} data-draw />
          <path className="map-line map-province" d={NEPAL_MAP.provinces.sudurpashchim.d} pathLength={1} data-draw />
          {(Object.keys(NEPAL_MAP.hubs) as HubId[])
            .filter((h) => hubSet.has(h))
            .map((h) => (
              <path key={h} className="map-hub" data-hub={h} d={NEPAL_MAP.hubs[h].d} />
            ))}
        </svg>
        <div className="map-labels" aria-hidden>
          <span className="map-country" data-late style={at([640, 292])}>
            {labels.country}
          </span>
          {(["karnali", "sudurpashchim"] as const).map((p) => (
            <span key={p} className="map-province-label" data-late style={at(PROVINCE_AT[p])}>
              {labels.provinces[p]}
            </span>
          ))}
          <span className="map-city" data-late style={at(NEPAL_MAP.kathmandu)}>
            <i />
            {labels.kathmandu}
          </span>
          <span className="map-pulse" style={at(NEPAL_MAP.cluster)} />
          {scene.hubs.map((h) => (
            <span key={h} className="map-pin" data-hub={h} data-place={PLACE[h]} style={at(NEPAL_MAP.hubs[h].c)}>
              <i />
              <b>{labels.hubs[h]}</b>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
