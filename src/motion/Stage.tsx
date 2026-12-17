"use client";

import { useEffect, useRef } from "react";
import type { Chapter, StageKey } from "@/content/types";
import { SEQUENCES, type SequenceId } from "@/content/sequences.generated";
import { FrameSequence, type Tier } from "./FrameSequence";
import { clamp, hexToRgb, keyed, lerp, mixRgb, monotone } from "./spline";
import { journey } from "./store";

const THEME_RGB = { dark: hexToRgb("#1E2123"), light: hexToRgb("#E8E8E6") } as const;
const VEIL_RGB = hexToRgb("#121415");
/** Share of a chapter's scroll used to cross-fade the stage colour into a new theme. */
const THEME_EDGE = 0.07;

const mixKey = (a: StageKey, b: StageKey, t: number): StageKey => ({
  at: lerp(a.at, b.at, t),
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  scale: lerp(a.scale, b.scale, t),
  opacity: lerp(a.opacity ?? 1, b.opacity ?? 1, t),
  feather: lerp(a.feather ?? 0, b.feather ?? 0, t),
});

type Track = {
  chapter: Chapter;
  top: number;
  height: number;
  travel?: (p: number) => number;
};

function pickTier(): { tier: Tier; dpr: number; cache: number } {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const small = matchMedia("(max-width: 767px)").matches;
  const lowEnd = nav.connection?.saveData === true || (nav.deviceMemory ?? 8) <= 4;
  const tier: Tier = small || lowEnd ? "m" : "d";
  return {
    tier,
    // Frames are 1280 px (desktop) / 768 px (mobile); rendering above ~1.75x DPR buys nothing.
    dpr: Math.min(window.devicePixelRatio || 1, tier === "m" ? 2 : 1.75),
    cache: tier === "m" ? 36 : 48,
  };
}

/**
 * The fixed product stage. One canvas for the whole page: every chapter only
 * describes where the object is (StageKey) and which frame shows (travel), so
 * the piece never jumps between "sections": it is one continuous shot.
 */
export function Stage({ chapters, reducedMotionOverride }: { chapters: readonly Chapter[]; reducedMotionOverride?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduced = reducedMotionOverride ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { tier, dpr, cache } = pickTier();
    let dirty = true;
    const seqs = new Map<SequenceId, FrameSequence>();
    const seq = (id: SequenceId) => {
      let s = seqs.get(id);
      if (!s) {
        s = new FrameSequence({ id, frames: SEQUENCES[id].frames, tier, cache, onFrame: () => (dirty = true) });
        seqs.set(id, s);
      }
      return s;
    };

    // The first two films are needed immediately; later ones load one chapter ahead.
    const firstUse = new Map<SequenceId, number>();
    chapters.forEach((c, i) => c.layer && !firstUse.has(c.layer.sequence) && firstUse.set(c.layer.sequence, i));
    const ensureLoaded = (active: number) => {
      for (const [id, idx] of firstUse) if (idx <= active + 1 || idx <= 1) seq(id).load(0);
    };

    let tracks: Track[] = [];
    let W = 0;
    let H = 0;
    let mobile = false;
    const measure = () => {
      mobile = matchMedia("(max-width: 767px)").matches;
      W = Math.round(canvas.clientWidth * dpr);
      H = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      tracks = chapters.map((chapter) => {
        const el = document.getElementById(chapter.id);
        const r = el?.getBoundingClientRect();
        return {
          chapter,
          top: (r?.top ?? 0) + window.scrollY,
          height: Math.max(1, r?.height ?? 1),
          travel: chapter.layer ? monotone(chapter.layer.travel) : undefined,
        };
      });
      dirty = true;
    };

    let lastY = -1;
    let lastFrame = 0;
    let lastActive = -1;

    const draw = () => {
      const y = window.scrollY;
      if (!dirty && y === lastY) return;
      dirty = false;
      lastY = y;
      if (!tracks.length) return;

      // Stage chapter: the one whose scroll range contains the viewport top.
      let i = 0;
      while (i < tracks.length - 1 && tracks[i + 1].top <= y) i++;
      const t = tracks[i];
      let p = clamp((y - t.top) / t.height);
      if (reduced) p = 0.5;

      // Nav chapter: the one under the middle of the viewport.
      const mid = y + window.innerHeight * 0.5;
      let active = 0;
      while (active < tracks.length - 1 && tracks[active + 1].top <= mid) active++;
      if (active !== lastActive) {
        lastActive = active;
        ensureLoaded(active);
        const theme = tracks[active].chapter.theme;
        document.documentElement.dataset.theme = theme;
        journey.set({ active, theme });
      }

      // Stage colour, cross-faded at theme boundaries (the light-box glow).
      const cur = THEME_RGB[t.chapter.theme];
      let bg: readonly number[] = cur;
      const prev = tracks[i - 1]?.chapter.theme;
      const next = tracks[i + 1]?.chapter.theme;
      if (!reduced && prev && prev !== t.chapter.theme && p < THEME_EDGE) bg = mixRgb(THEME_RGB[prev], cur, p / THEME_EDGE);
      if (!reduced && next && next !== t.chapter.theme && p > 1 - THEME_EDGE)
        bg = mixRgb(cur, THEME_RGB[next], (p - (1 - THEME_EDGE)) / THEME_EDGE);
      const bgCss = `rgb(${bg.map(Math.round).join(",")})`;

      ctx.globalAlpha = 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = bgCss;
      ctx.fillRect(0, 0, W, H);

      const layer = t.chapter.layer;
      if (!layer || !t.travel) return;
      const keys = mobile ? layer.mobile : layer.desktop;
      const k = keyed(keys, p, mixKey);
      const opacity = k.opacity ?? 1;
      if (opacity <= 0.002) return;

      const frame = t.travel(p);
      const s = seq(layer.sequence);
      const bmp = s.nearest(frame, frame >= lastFrame ? 1 : -1);
      lastFrame = frame;
      if (!bmp) {
        dirty = true; // try again next tick
        return;
      }

      const iw = bmp.width;
      const ih = bmp.height;
      const fit = layer.fit === "cover" ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih);
      const w = iw * fit * k.scale;
      const h = ih * fit * k.scale;
      const cx = W / 2 + k.x * W;
      const cy = H / 2 + k.y * H;

      ctx.globalAlpha = opacity;
      ctx.drawImage(bmp, cx - w / 2, cy - h / 2, w, h);

      // Feather: an elliptical fade from transparent to the stage colour, so the
      // rectangular frame dissolves into the stage instead of showing an edge.
      const f = k.feather ?? 0;
      if (f > 0.01) {
        ctx.globalAlpha = 1;
        ctx.setTransform(w / 2, 0, 0, h / 2, cx, cy);
        const g = ctx.createRadialGradient(0, 0, lerp(0.92, 0.35, f), 0, 0, 1);
        g.addColorStop(0, `rgba(${bg.map(Math.round).join(",")},0)`);
        g.addColorStop(1, bgCss);
        ctx.fillStyle = g;
        ctx.fillRect(-1.02, -1.02, 2.04, 2.04);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }

      if (layer.veil) {
        const v = monotone(layer.veil)(p);
        if (v > 0.005) {
          ctx.globalAlpha = clamp(v);
          ctx.fillStyle = `rgb(${VEIL_RGB.join(",")})`;
          ctx.fillRect(0, 0, W, H);
        }
      }
      ctx.globalAlpha = 1;
      if (!journey.get().ready) journey.set({ ready: true });
    };

    let raf = 0;
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };

    measure();
    ensureLoaded(0);
    raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      seqs.forEach((s) => s.dispose());
    };
  }, [chapters, reducedMotionOverride]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-lvh w-full" />;
}
