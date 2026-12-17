"use client";

import { useEffect, useRef } from "react";
import type { Chapter } from "@/content/types";
import { clamp, lerp, smooth } from "./spline";
import { frame } from "./store";

type Mote = { x: number; y: number; z: number; r: number; phase: number; drift: number };

/**
 * Gold dust and light shafts above the stage, at 1x DPR (soft by nature, so
 * cheap). Intensity comes from each chapter's `atmosphere` and is blended into
 * the next chapter over the last 25% of scroll, so nothing pops. Dust gathers
 * light near the piece; a fast scroll streaks it. Sleeps when nothing is
 * visible or the tab is hidden. Not rendered at all for reduced motion.
 */
export function Atmosphere({ chapters }: { chapters: readonly Chapter[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const small = matchMedia("(max-width: 767px)").matches;
    const COUNT = small ? 42 : 96;
    let W = 0;
    let H = 0;
    const resize = () => {
      W = cv.width = cv.clientWidth;
      H = cv.height = cv.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // One pre-rendered glow sprite, scaled per mote.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const sg = sprite.getContext("2d")!;
    const grad = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,236,200,1)");
    grad.addColorStop(0.35, "rgba(228,189,132,0.55)");
    grad.addColorStop(1, "rgba(184,132,70,0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 32, 32);

    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const motes: Mote[] = Array.from({ length: COUNT }, () => ({
      x: rnd(),
      y: rnd(),
      z: 0.25 + rnd() * 0.75,
      r: 0.6 + rnd() * 1.8,
      phase: rnd() * Math.PI * 2,
      drift: 0.4 + rnd() * 0.6,
    }));

    const level = (key: "dust" | "rays") => {
      const c = chapters[frame.chapter];
      const n = chapters[frame.chapter + 1];
      const a = c?.atmosphere?.[key] ?? 0;
      const b = n?.atmosphere?.[key] ?? 0;
      return lerp(a, b, smooth(clamp((frame.p - 0.75) / 0.25)));
    };

    let raf = 0;
    let last = performance.now();
    let idle = false;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dust = level("dust");
      const rays = level("rays") * frame.opacity;
      if (dust < 0.01 && rays < 0.01) {
        if (!idle) ctx.clearRect(0, 0, W, H);
        idle = true;
        return;
      }
      idle = false;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const t = now / 1000;

      // Light shafts from above-left of the piece, slowly breathing.
      if (rays > 0.01) {
        const sx = frame.cx - frame.w * 0.28;
        const sy = -H * 0.15;
        for (let k = 0; k < 6; k++) {
          const ang = 1.05 + k * 0.07 + Math.sin(t * 0.13 + k * 1.7) * 0.025;
          const len = H * 1.5;
          const spread = 0.018 + (k % 3) * 0.008;
          const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
          const a = rays * (0.05 + 0.03 * Math.sin(t * 0.4 + k));
          g.addColorStop(0, `rgba(255,232,190,${a})`);
          g.addColorStop(0.55, `rgba(228,189,132,${a * 0.45})`);
          g.addColorStop(1, "rgba(184,132,70,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(ang - spread) * len, sy + Math.sin(ang - spread) * len);
          ctx.lineTo(sx + Math.cos(ang + spread) * len, sy + Math.sin(ang + spread) * len);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Dust: rises slowly, sways, streaks with scroll, brightens near the piece.
      if (dust > 0.01) {
        const v = clamp(frame.velocity, -60, 60);
        const reach = Math.max(frame.w, frame.h) * 0.6 || 1;
        for (const m of motes) {
          m.y -= (dt * m.drift * m.z * 0.012) + (v * m.z * 0.35) / H;
          m.x += Math.sin(t * 0.3 + m.phase) * dt * 0.004 * m.z;
          if (m.y < -0.05) m.y += 1.1;
          if (m.y > 1.05) m.y -= 1.1;
          if (m.x < -0.05) m.x += 1.1;
          if (m.x > 1.05) m.x -= 1.1;
          const px = m.x * W;
          const py = m.y * H;
          const d = Math.hypot(px - frame.cx, py - frame.cy) / reach;
          const near = frame.opacity * Math.max(0, 1 - d) * 0.9;
          const twinkle = 0.55 + 0.45 * Math.sin(t * (0.8 + m.drift) + m.phase);
          const a = dust * m.z * twinkle * (0.32 + near);
          if (a < 0.01) continue;
          const size = m.r * (2.5 + 5 * m.z);
          const streak = Math.min(4, Math.abs(v) * 0.08 * m.z);
          ctx.globalAlpha = Math.min(1, a);
          ctx.drawImage(sprite, px - size / 2, py - size / 2 - streak * size * 0.5, size, size * (1 + streak));
        }
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = "source-over";
    };
    raf = requestAnimationFrame(tick);

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [chapters]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[1] h-lvh w-full" />;
}
