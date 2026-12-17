"use client";

import { useEffect, useRef } from "react";
import { onSectionProgress, ramp, reducedMotion } from "@/motion/sectionProgress";

/**
 * Twelve months with the harvest months lit. Without JS: a static calendar.
 * With motion: a light sweeps January → December as the chapter scrolls and the
 * harvest months ignite as it passes them.
 */
export function SeasonCalendar({
  months,
  peak,
  label,
  peakLabel,
  varies,
}: {
  months: { short: string; long: string }[];
  peak: readonly number[];
  label: string;
  peakLabel: string;
  varies: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section || reducedMotion()) return;
    const cells = [...el.querySelectorAll<HTMLElement>("li")];
    const sweep = el.querySelector<HTMLElement>(".cal-sweep");
    el.dataset.live = "";
    const off = onSectionProgress(section, (p, hold) => {
      const m = ramp(p, 0.1 * hold, 0.9 * hold) * 12;
      cells.forEach((c, i) => c.toggleAttribute("data-passed", m > i + 0.5));
      if (sweep) {
        sweep.style.left = `${((m / 12) * 100).toFixed(2)}%`;
        sweep.style.opacity = m > 0.02 && m < 11.98 ? "1" : "0";
      }
    });
    return () => {
      off();
      delete el.dataset.live;
    };
  }, []);

  const first = peak[0];
  const last = peak.at(-1)!;
  return (
    <div ref={ref} className="cal" role="group" aria-label={label}>
      <div className="cal-track">
        <ol className="cal-months">
          {months.map((m, i) => (
            <li key={i} title={m.long} data-peak={peak.includes(i + 1) ? "" : undefined}>
              <span aria-hidden>{m.short}</span>
              <span className="sr-only">{m.long}</span>
            </li>
          ))}
        </ol>
        <span className="cal-sweep" aria-hidden />
      </div>
      <p className="cal-legend">
        <span className="cal-key" aria-hidden />
        <span>
          {peakLabel}: {months[first - 1].long} – {months[last - 1].long}
        </span>
        <span className="opacity-60">· {varies}</span>
      </p>
    </div>
  );
}
