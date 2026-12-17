"use client";

import { useEffect, useRef } from "react";
import { clamp } from "@/motion/spline";
import { onSectionProgress, ramp, reducedMotion } from "@/motion/sectionProgress";

export type RollName = { lang: string; script: string; name: string; roman: string; language: string };

/**
 * The product's names, each in its own script. A plain list without JS; with
 * motion, an odometer that rolls through the names as the chapter scrolls.
 */
export function NameRoll({ names, label }: { names: RollName[]; label: string }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = ref.current;
    const section = ol?.closest<HTMLElement>("[data-chapter]");
    if (!ol || !section || reducedMotion()) return;
    const items = [...ol.children] as HTMLElement[];
    const bar = ol.parentElement?.querySelector<HTMLElement>(".name-roll-bar i");
    ol.dataset.live = "";
    const off = onSectionProgress(section, (p, hold) => {
      // Rests on each name, rolls between them (the odometer detent).
      const raw = ramp(p, 0.04 * hold, 0.9 * hold) * (items.length - 1);
      const f = raw - Math.floor(raw);
      const t = clamp((f - 0.3) / 0.4);
      const pos = Math.min(items.length - 1, Math.floor(raw) + t * t * (3 - 2 * t));
      items.forEach((li, i) => {
        const d = i - pos;
        const a = clamp(1 - Math.abs(d) * 1.35);
        li.style.opacity = a.toFixed(3);
        li.style.transform = `translate3d(0,${(d * 62).toFixed(1)}%,0) rotateX(${(-d * 38).toFixed(1)}deg)`;
        li.style.visibility = a > 0.002 ? "visible" : "hidden";
        li.toggleAttribute("data-current", Math.abs(d) < 0.5);
      });
      if (bar) bar.style.transform = `scaleX(${((pos + 1) / items.length).toFixed(3)})`;
    });
    return () => {
      off();
      delete ol.dataset.live;
      for (const li of items) li.removeAttribute("style");
    };
  }, [names]);

  return (
    <div className="name-roll-wrap">
      <ol ref={ref} className="name-roll" aria-label={label}>
        {names.map((n) => (
          <li key={n.lang}>
            <span className="name-native" lang={n.lang} data-script={n.script}>
              {n.name}
            </span>
            <span className="name-meta">
              <b>{n.language}</b> · <span lang={`${n.lang}-Latn`}>{n.roman}</span>
            </span>
          </li>
        ))}
      </ol>
      <span className="name-roll-bar" aria-hidden>
        <i />
      </span>
    </div>
  );
}
