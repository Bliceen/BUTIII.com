"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import type { Chapter, StageKey } from "@/content/types";
import { SEQUENCES, type SequenceId } from "@/content/sequences.generated";
import { FrameSequence, type Tier } from "./FrameSequence";
import { clamp, hexToRgb, keyed, lerp, mixRgb, monotone } from "./spline";
import { frame as shared, journey } from "./store";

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

type Curve = (p: number) => number;
type Track = {
  chapter: Chapter;
  top: number;
  height: number;
  travel?: Curve;
  veil?: Curve;
  halo?: Curve;
};

function pickTier(): { tier: Tier; dpr: number; cache: number } {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const small = matchMedia("(max-width: 767px)").matches;
  const lowEnd = nav.connection?.saveData === true || (nav.deviceMemory ?? 8) <= 4;
  const ratio = window.devicePixelRatio || 1;
  // Frames come in 1920 (h), 1280 (d) and 960 px (m). Large or high-DPR desktops get the
  // full 2K frames; drawing above 2x DPR buys nothing visible.
  const tier: Tier = small || lowEnd ? "m" : window.innerWidth * ratio >= 1900 ? "h" : "d";
  return {
    tier,
    dpr: Math.min(ratio, 2),
    cache: tier === "m" ? 40 : tier === "h" ? 32 : 48,
  };
}

/**
 * The fixed product stage. One canvas for the whole page: every chapter only
 * describes where the object is (StageKey) and which frame shows (travel), so
 * the piece never jumps between "sections": it is one continuous shot.
 *
 * Draw order: stage colour → halo (behind) → frame → feather → veil. No flares: the
 * background stays one calm colour from the first chapter to the last.
 */
export function Stage({ chapters }: { chapters: readonly Chapter[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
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

    // The opening films load at once; later ones one chapter ahead of need.
    const firstUse = new Map<SequenceId, number>();
    chapters.forEach((c, i) => c.layer && !firstUse.has(c.layer.sequence) && firstUse.set(c.layer.sequence, i));
    const opening = [...firstUse.entries()].filter(([, i]) => i <= 1).map(([id]) => id);
    const ensureLoaded = (active: number) => {
      for (const [id, idx] of firstUse) if (idx <= active + 1 || idx <= 1) seq(id).load(0);
    };

    // Preloader progress: fonts 15%, opening films' coarse pass 85% (first film weighted most).
    let fontsReady = false;
    void document.fonts?.ready.then(() => (fontsReady = true));
    const reportProgress = () => {
      if (journey.get().progress >= 1) return;
      const weights = opening.map((_, i) => (i === 0 ? 0.6 : 0.25 / Math.max(1, opening.length - 1)));
      let p = fontsReady ? 0.15 : 0;
      opening.forEach((id, i) => {
        const s = seq(id);
        const first = i === 0 ? (s.hasBitmap(0) ? 1 : 0.9) : 1;
        p += weights[i] * Math.min(1, s.coarse) * first;
      });
      journey.set({ progress: Math.min(1, Math.round(p * 100) / 100) });
    };

    let tracks: Track[] = [];
    let W = 0;
    let H = 0;
    let mobile = false;
    const curve = (pts?: readonly (readonly [number, number])[]) => (pts ? monotone(pts) : undefined);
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
          travel: curve(chapter.layer?.travel),
          veil: curve(chapter.layer?.veil),
          halo: curve(chapter.layer?.halo),
        };
      });
      dirty = true;
    };

    let lastY = -1;
    let lastFrame = 0;
    let lastActive = -1;
    let velocity = 0;

    const radial = (x: number, y: number, r: number, rgb: readonly number[], a: number, mode: GlobalCompositeOperation) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb.join(",")},${a})`);
      g.addColorStop(0.45, `rgba(${rgb.join(",")},${a * 0.35})`);
      g.addColorStop(1, `rgba(${rgb.join(",")},0)`);
      ctx.globalCompositeOperation = mode;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    };

    const draw = () => {
      const y = window.scrollY;
      velocity = lerp(velocity, lastY < 0 ? 0 : y - lastY, 0.2);
      shared.velocity = velocity;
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
      shared.chapter = i;
      shared.p = p;

      // Nav chapter: the one under the middle of the viewport.
      const mid = y + window.innerHeight * 0.5;
      let active = 0;
      while (active < tracks.length - 1 && tracks[active + 1].top <= mid) active++;
      if (active !== lastActive) {
        lastActive = active;
        ensureLoaded(active);
        const theme = tracks[active].chapter.theme;
        document.documentElement.dataset.theme = theme;
        // CSS keys a few chrome details off the chapter (e.g. a lighter header veil on the film).
        document.documentElement.dataset.chapter = tracks[active].chapter.id;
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
      const bgRgb = bg.map(Math.round);
      const bgCss = `rgb(${bgRgb.join(",")})`;

      ctx.globalAlpha = 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = bgCss;
      ctx.fillRect(0, 0, W, H);

      shared.opacity = 0;
      const layer = t.chapter.layer;
      if (layer && t.travel) {
        const keys = mobile ? layer.mobile : layer.desktop;
        const k = keyed(keys, p, mixKey);
        const opacity = k.opacity ?? 1;
        const fw = layer.fit === "cover" ? Math.max(W / 1280, H / 720) : Math.min(W / 1280, H / 720);
        const w = 1280 * fw * k.scale;
        const h = 720 * fw * k.scale;
        const cx = W / 2 + k.x * W;
        const cy = H / 2 + k.y * H;
        Object.assign(shared, { cx: cx / dpr, cy: cy / dpr, w: w / dpr, h: h / dpr, opacity });

        // Back-light behind the object.
        const halo = t.halo?.(p) ?? 0;
        if (halo > 0.01 && opacity > 0.01) radial(cx, cy - h * 0.05, Math.max(w, h) * 0.55, [184, 132, 70], 0.34 * halo, "lighter");

        if (opacity > 0.002) {
          const frameIdx = t.travel(p);
          // Decode further ahead the faster the film is moving (≈ 4 ticks of travel).
          const ahead = Math.round(clamp(Math.abs(frameIdx - lastFrame) * 4, 3, 12));
          const bmp = seq(layer.sequence).nearest(frameIdx, frameIdx >= lastFrame ? 1 : -1, ahead);
          lastFrame = frameIdx;
          if (!bmp) {
            dirty = true; // retry next tick
          } else {
            ctx.globalAlpha = opacity;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(bmp, cx - w / 2, cy - h / 2, w, h);
            ctx.globalAlpha = 1;

            // Feather: elliptical fade into the stage colour, so the frame has no edge.
            const f = k.feather ?? 0;
            if (f > 0.01) {
              ctx.setTransform(w / 2, 0, 0, h / 2, cx, cy);
              const g = ctx.createRadialGradient(0, 0, lerp(0.92, 0.35, f), 0, 0, 1);
              g.addColorStop(0, `rgba(${bgRgb.join(",")},0)`);
              g.addColorStop(1, bgCss);
              ctx.fillStyle = g;
              ctx.fillRect(-1.02, -1.02, 2.04, 2.04);
              ctx.setTransform(1, 0, 0, 1, 0, 0);
            }
            if (!journey.get().ready) journey.set({ ready: true });
          }
        }

        const v = t.veil?.(p) ?? 0;
        if (v > 0.005) {
          ctx.globalAlpha = clamp(v);
          ctx.fillStyle = `rgb(${VEIL_RGB.join(",")})`;
          ctx.fillRect(0, 0, W, H);
          ctx.globalAlpha = 1;
        }
      }
    };

    // On GSAP's ticker, right after Lenis moves the page (SmoothScroll adds its tick first) and
    // before the scenes read the frame store: the film, its labels and the copy all use the
    // same scroll position on the same frame, so nothing trails by a frame.
    const loop = () => {
      draw();
      reportProgress();
    };

    measure();
    ensureLoaded(0);
    gsap.ticker.add(loop);

    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);

    return () => {
      gsap.ticker.remove(loop);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      seqs.forEach((s) => s.dispose());
    };
  }, [chapters]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-lvh w-full" />;
}
