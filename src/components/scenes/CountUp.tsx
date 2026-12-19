"use client";

import { useEffect, useRef } from "react";
import { reducedMotion } from "@/motion/sectionProgress";

/**
 * A figure that counts up once when it comes into view. The final value is server-rendered
 * (crawlable, correct without JS); the count only replaces it while it runs.
 */
export function CountUp({ value, suffix = "", locale }: { value: number; suffix?: string; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const fmt = new Intl.NumberFormat(locale);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 900 + value * 40;
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / dur);
          const v = Math.round(value * (1 - Math.pow(1 - k, 3)));
          el.textContent = fmt.format(v) + suffix;
          if (k < 1) raf = requestAnimationFrame(step);
        };
        el.textContent = fmt.format(0) + suffix;
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = new Intl.NumberFormat(locale).format(value) + suffix;
    };
  }, [value, suffix, locale]);
  return (
    <span ref={ref} className="tabular-nums">
      {new Intl.NumberFormat(locale).format(value) + suffix}
    </span>
  );
}
