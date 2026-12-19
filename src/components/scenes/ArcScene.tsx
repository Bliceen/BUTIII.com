"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { viewport } from "@/motion/viewport";
import type { Scene } from "@/content/types";
import { Photo } from "./Photo";
import { ease, onSectionProgress, ramp, reducedMotion } from "@/motion/sectionProgress";
import { NEPAL_MAP, type HubId } from "@/content/map.generated";

type ArcSpec = Extract<Scene, { type: "arc" }>;

/** The far west (Karnali + Sudurpashchim), as in the flight's inset. */
const VIEW = [2, 2, 450, 326] as const;
/** Chapter progress over which the arc turns from the first card to the last. */
const TURN: readonly [number, number] = [0.14, 0.8];
/** Share of each step spent holding still on a card (the rest is the turn between). */
const HOLD = 0.46;
/** Collection altitude, metres (fact: 4,000–6,000 m). Rounded to tens while it counts. */
const ALT: readonly [number, number] = [4000, 6000];

/** Eased step position: holds on each whole card, turns smoothly between them. */
function stepped(s: number) {
  const i = Math.floor(s);
  const f = s - i;
  const a = (1 - HOLD) / 2;
  return i + ease(f, a, 1 - a);
}

/**
 * Sourcing: the four collection hubs as photo cards on a slow wheel. As each card comes
 * to the top it holds, its district lights on the map and a fine gold thread pins the
 * card to it. One calm motion, driven only by the scroll.
 *
 * Phones: the wheel and captions, no map or thread (the copy names the hubs).
 * Without JS or with reduced motion: a captioned 2 × 2 grid and the map with every hub lit.
 */
export function ArcScene({
  scene,
  names,
  provinces,
  alts,
  label,
  locale,
  altitude,
}: {
  scene: ArcSpec;
  names: Record<HubId, string>;
  /** Province name for each hub. */
  provinces: Record<HubId, string>;
  /** Descriptive alt text per hub photo. */
  alts: Partial<Record<HubId, string>>;
  label: string;
  locale: string;
  /** Readout beside the pin: an eyebrow and a "{low}–{high} m" template. */
  altitude: { label: string; value: string };
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section || reducedMotion()) return;
    el.dataset.live = "";
    const cards = [...el.querySelectorAll<HTMLElement>(".arc-card")];
    const map = el.querySelector<SVGSVGElement>(".arc-map svg");
    const hubs = new Map([...el.querySelectorAll<SVGPathElement>(".arc-map [data-hub]")].map((h) => [h.dataset.hub as HubId, h]));
    const thread = el.querySelector<SVGPathElement>(".arc-thread");
    const pin = el.querySelector<SVGCircleElement>(".arc-pin");
    const readout = el.querySelector<HTMLElement>(".arc-alt");
    const readoutValue = readout?.querySelector<HTMLElement>(".arc-alt-value");
    const cardValues = cards.map((c) => c.querySelector<HTMLElement>(".arc-alt-in"));
    const num = new Intl.NumberFormat(locale);
    // Counts up from zero as a card settles: the climb to the meadows, in one beat.
    const altText = (k: number) => {
      const c = 1 - (1 - k) ** 3;
      const f = (m: number) => num.format(Math.round((m * c) / 10) * 10);
      return altitude.value.replace("{low}", f(ALT[0])).replace("{high}", f(ALT[1]));
    };
    let lastAlt = "";
    const n = cards.length;

    let W = 0;
    let H = 0;
    let mobile = false;
    let cardW = 0;
    let cardH = 0;
    let R = 0;
    let cx = 0;
    let cy = 0;
    let step = 0;
    const measure = () => {
      ({ w: W, h: H } = viewport());
      mobile = W < 768;
      // Phones: the active card must end above the copy (BandMeter measures where it starts).
      // Inline style read (BandMeter writes it there): no style recalculation.
      const band = parseFloat(el.closest<HTMLElement>("section")?.style.getPropertyValue("--band") ?? "") || H * 0.45;
      const top = Math.max(76, H * 0.09);
      cardW = mobile ? Math.max(96, Math.min(W * 0.38, 190, (band - top - 10) / 1.25)) : Math.min(Math.max(W * 0.17, 200), 300);
      cardH = cardW * 1.25;
      R = mobile ? W * 1.05 : Math.max(H * 1.15, W * 0.55);
      // The top of the wheel: where the active card stands.
      const topX = mobile ? W * 0.5 : W * 0.27;
      const topY = mobile ? top + cardH / 2 : H * 0.42;
      cx = topX;
      cy = topY + R;
      // Angle between neighbouring cards, so they sit a little apart along the rim.
      step = 2 * Math.asin(Math.min(0.95, (cardW * 1.18) / (2 * R)));
      el.style.setProperty("--arc-w", `${cardW.toFixed(1)}px`);
    };
    measure();
    let last = 0;
    const onResize = () => {
      measure();
      apply(last);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("bandchange", onResize);

    const apply = (p: number) => {
      last = p;
      // Comes in as the film piece leaves (it is gone by 0.06), so the two never overlap.
      const vis = ease(p, 0.02, 0.12) * (1 - ease(p, 0.9, 1));
      el.style.display = p > -0.3 && p < 1.3 ? "" : "none";
      el.style.opacity = vis.toFixed(3);
      el.style.visibility = vis > 0.001 ? "visible" : "hidden";
      if (vis <= 0.001) return;

      const s = stepped(ramp(p, TURN[0], TURN[1]) * (n - 1));
      const nearest = Math.round(s);
      // How settled the wheel is on a card: 1 while holding, 0 halfway between two.
      const settle = 1 - Math.min(1, Math.abs(s - nearest) * 2.2);

      cards.forEach((card, i) => {
        const d = i - s;
        const th = d * step;
        const x = cx + R * Math.sin(th);
        const y = cy - R * Math.cos(th);
        const near = Math.min(1, Math.abs(d));
        const k = 1 - near * 0.14;
        card.style.transform = `translate3d(${(x - cardW / 2).toFixed(1)}px,${(y - cardH / 2).toFixed(1)}px,0) rotate(${th.toFixed(4)}rad) scale(${k.toFixed(3)})`;
        // Cards still to come fade harder on desktop, so none sits bright under the copy;
        // on phones both neighbours stay faint, so the cut-off edges never read as shards.
        const fade = mobile ? 0.8 : d > 0 ? 0.72 : 0.42;
        card.style.opacity = Math.max(0, 1 - Math.abs(d) * fade).toFixed(3);
        card.style.setProperty("--on", (i === nearest ? settle : 0).toFixed(3));
      });

      // The map lights the hub of the card at the top; the thread pins the card to it.
      const active = scene.hubs[nearest]?.hub;
      for (const [id, path] of hubs) path.style.setProperty("--on", id === active ? settle.toFixed(3) : "0");
      // The altitude readout: beside the pin on desktop, in the active card on phones.
      const count = ease(settle, 0.2, 1);
      const text = altText(count);
      if (text !== lastAlt) {
        lastAlt = text;
        if (readoutValue) readoutValue.textContent = text;
        const inCard = cardValues[nearest];
        if (inCard) inCard.textContent = text;
      }
      if (!map || !thread || !pin || !readout || mobile || !active) {
        thread?.style.setProperty("opacity", "0");
        pin?.style.setProperty("opacity", "0");
        readout?.style.setProperty("opacity", "0");
        return;
      }
      const box = map.getBoundingClientRect();
      const sc = Math.min(box.width / VIEW[2], box.height / VIEW[3]);
      const ox = box.left + (box.width - VIEW[2] * sc) / 2;
      const oy = box.top + (box.height - VIEW[3] * sc) / 2;
      const [hx, hy] = NEPAL_MAP.hubs[active].c;
      const tx = ox + (hx - VIEW[0]) * sc;
      const ty = oy + (hy - VIEW[1]) * sc;
      // From the foot of the card at the top, a soft curve down to the district.
      const fx = cx;
      const fy = cy - R + cardH / 2 + 30;
      const mx = (fx + tx) / 2;
      thread.setAttribute("d", `M${fx.toFixed(1)} ${fy.toFixed(1)} C${fx.toFixed(1)} ${(fy + 80).toFixed(1)} ${mx.toFixed(1)} ${ty.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`);
      const draw = ease(settle, 0.15, 1);
      thread.style.strokeDashoffset = (1 - draw).toFixed(3);
      thread.style.opacity = Math.min(1, settle * 1.6).toFixed(3);
      pin.setAttribute("cx", tx.toFixed(1));
      pin.setAttribute("cy", ty.toFixed(1));
      pin.style.opacity = ease(settle, 0.7, 1).toFixed(3);
      readout.style.transform = `translate3d(${(tx + 16).toFixed(1)}px,${(ty - 14).toFixed(1)}px,0)`;
      readout.style.opacity = ease(settle, 0.45, 0.95).toFixed(3);
    };
    const off = onSectionProgress(section, apply);

    return () => {
      off();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("bandchange", onResize);
      delete el.dataset.live;
      el.removeAttribute("style");
      for (const c of cards) c.removeAttribute("style");
    };
  }, [scene, locale, altitude.value]);

  const num = new Intl.NumberFormat(locale);
  const staticAlt = altitude.value.replace("{low}", num.format(ALT[0])).replace("{high}", num.format(ALT[1]));

  return (
    <div ref={root} className="scene scene-arc" data-scene="arc">
      <ul className="arc-cards">
        {scene.hubs.map(({ hub, photo, focus }) => (
          <li key={hub} className="arc-card" data-hub={hub}>
            <figure>
              <Photo id={photo} alt={alts[hub] ?? ""} sizes="(max-width: 767px) 50vw, 18vw" focus={focus} />
              <figcaption>
                <span className="display arc-name">{names[hub]}</span>
                <span className="eyebrow arc-province">{provinces[hub]}</span>
                <span className="arc-alt-in" aria-hidden>
                  {staticAlt}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="arc-map" role="img" aria-label={label}>
        <svg viewBox={VIEW.join(" ")} preserveAspectRatio="xMidYMid meet" aria-hidden>
          <path className="arc-land" d={NEPAL_MAP.inset.provinces.karnali} />
          <path className="arc-land" d={NEPAL_MAP.inset.provinces.sudurpashchim} />
          <path className="arc-lines" d={NEPAL_MAP.inset.westDistricts} />
          {scene.hubs.map(({ hub }) => (
            <path key={hub} data-hub={hub} d={NEPAL_MAP.inset.hubs[hub]} style={{ "--on": 1 } as CSSProperties} />
          ))}
        </svg>
      </div>
      <svg className="arc-overlay" aria-hidden>
        <path className="arc-thread" pathLength={1} />
        <circle className="arc-pin" r="3.5" />
      </svg>
      <p className="arc-alt" aria-hidden>
        <span className="eyebrow arc-alt-label">{altitude.label}</span>
        <span className="display arc-alt-value">{staticAlt}</span>
      </p>
    </div>
  );
}
