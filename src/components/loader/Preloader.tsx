"use client";

import { useEffect, useRef, useState } from "react";
import { I_MASKS, WORDMARK } from "@/content/brand.generated";
import { journey, lockScroll } from "@/motion/store";

/**
 * The "three i's" preloader.
 *
 * Built on the pixel-loader idea (seeded pixels popping in with an
 * ease-out-back), but driven by REAL progress instead of a timer: each "i" of
 * the BUTiii mark (yarsa piece, mountain, prayer flag) assembles from pixels
 * sampled from the artwork itself, bottom-up, as its third of the opening films
 * arrives. A finished "i" resolves into the crisp artwork with a glow; when all
 * three are lit, B-U-T warms to gold, the tagline appears, and the wordmark
 * flies into the header, so the loader hands over instead of just vanishing.
 *
 * Never blocks a buyer: max 7 s, skippable (click, Esc, Enter), 1.6 s minimum so
 * a fast connection still sees the mark, and half that on repeat visits.
 * With JS off the overlay never renders (it is shown by the `.js` class only).
 */

const PARTS = ["i1", "i2", "i3"] as const;
const POP_MS = 300;
const RESOLVE_MS = 520;
const MAX_WAIT_MS = 7000;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}
const easeOutBack = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

type Px = { part: number; x: number; y: number; size: number; rgb: [number, number, number]; at: number; born: number };

export function Preloader({ label, skip, tagline }: { label: string; skip: string; tagline: string }) {
  const root = useRef<HTMLElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [lit, setLit] = useState(0);
  const [phase, setPhase] = useState<"build" | "warm" | "leave" | "gone">("build");
  const [pct, setPct] = useState(0);
  const skipRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const box = mark.current;
    if (!el || !cv || !box) return;
    const ctx = cv.getContext("2d");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const repeat = sessionStorage.getItem("butiii-intro") === "1";
    const minMs = repeat ? 800 : 1600;
    lockScroll(true);

    // Pixels, laid out in canvas space on resize.
    let pixels: Px[] = [];
    let dpr = 1;
    const layout = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      const rng = mulberry32(20260517);
      pixels = [];
      PARTS.forEach((name, part) => {
        const m = I_MASKS[name];
        const L = WORDMARK.layers[name];
        const cell = (L.w * cv.width) / m.cols;
        const ox = L.x * cv.width;
        const oy = L.y * cv.height;
        for (const [cx, cy, hex] of m.cells) {
          // Bottom-up with jitter: the piece grows, the mountain rises, the flag is raised.
          const key = (1 - cy / m.rows) * 0.72 + rng() * 0.28;
          pixels.push({
            part,
            x: ox + cx * cell,
            y: oy + cy * cell,
            size: cell,
            rgb: [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255],
            at: (part + key) / 3,
            born: -1,
          });
        }
      });
      pixels.sort((a, b) => a.at - b.at);
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(box);

    const start = performance.now();
    let shown = 0; // displayed progress, eased toward the real one
    let resolvedAt = [-1, -1, -1];
    let litCount = 0;
    let raf = 0;
    let last = start;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      sessionStorage.setItem("butiii-intro", "1");
      setLit(3);
      setPhase("warm");
      const warm = reduced ? 150 : 650;
      window.setTimeout(() => leave(), warm);
    };

    const leave = () => {
      setPhase("leave");
      journey.set({ intro: "leaving" });
      document.documentElement.dataset.intro = "leaving";
      const target = document.querySelector<HTMLElement>("[data-wordmark]");
      const from = box.getBoundingClientRect();
      const to = target?.getBoundingClientRect();
      const end = () => {
        lockScroll(false);
        journey.set({ intro: "done" });
        document.documentElement.dataset.intro = "done";
        setPhase("gone");
      };
      if (reduced || !to || !to.width) {
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" }).finished.then(end, end);
        return;
      }
      // FLIP the loader wordmark into the header wordmark.
      const s = to.width / from.width;
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      // Web Animations (native, no library): the same curves as before.
      box.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }], {
        duration: 1050,
        easing: "cubic-bezier(0.7, 0, 0.2, 1)",
        fill: "forwards",
      });
      const veil = el.querySelector<HTMLElement>(".loader-veil")!;
      // Header wordmark takes over on the same frame the loader one disappears.
      veil
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 350, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" })
        .finished.then(end, end);
    };
    skipRef.current = () => {
      shown = 1;
      finish();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = now - start;
      const real = elapsed > MAX_WAIT_MS ? 1 : journey.get().progress;
      // Never faster than the minimum duration, never jumpy.
      const maxStep = dt / (minMs / 1000);
      shown = Math.min(real, shown + Math.min(maxStep, Math.max(0, real - shown) * dt * 6 + maxStep * 0.35));
      if (real >= 1 && elapsed > minMs) shown = Math.max(shown, Math.min(1, shown + maxStep));
      const pctNow = Math.round(shown * 100);
      setPct((p) => (p === pctNow ? p : pctNow));

      if (ctx && !reduced) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (const px of pixels) {
          if (px.at > shown) break;
          if (px.born < 0) px.born = now;
          const res = resolvedAt[px.part];
          const fade = res < 0 ? 1 : Math.max(0, 1 - (now - res) / RESOLVE_MS);
          if (fade <= 0) continue;
          const t = Math.min(1, (now - px.born) / POP_MS);
          const s = Math.max(1, px.size * easeOutBack(t));
          const o = (px.size - s) / 2;
          // Ignition: a pixel flashes hot-white, then cools to the artwork colour.
          const heat = 1 - t;
          const r = px.rgb[0] + (255 - px.rgb[0]) * heat * 0.8;
          const g = px.rgb[1] + (241 - px.rgb[1]) * heat * 0.8;
          const b = px.rgb[2] + (214 - px.rgb[2]) * heat * 0.8;
          ctx.globalAlpha = fade;
          ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
          ctx.fillRect(px.x + o, px.y + o, s + 0.6, s + 0.6);
        }
        ctx.globalAlpha = 1;
      }

      // An "i" resolves once its third of progress is complete and its pixels have landed.
      for (let k = litCount; k < 3; k++) {
        if (shown >= (k + 1) / 3 - 1e-6 && resolvedAt[k] < 0) {
          resolvedAt = resolvedAt.map((v, j) => (j === k ? now + POP_MS : v));
          litCount = k + 1;
          setLit(litCount);
        }
      }
      if (shown >= 1 && litCount === 3 && now - resolvedAt[2] > RESOLVE_MS * 0.6) return finish();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && skipRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    // A labelled region (the skip button lives inside it); the progress bar is the mark alone,
    // since a progressbar may not contain a focusable control.
    <section
      ref={root}
      className="loader"
      data-phase={phase}
      aria-label={label}
      onClick={() => phase === "build" && skipRef.current()}
    >
      <div className="loader-veil" />
      <div className="loader-center">
        <div
          ref={mark}
          className="loader-mark"
          style={{ aspectRatio: WORDMARK.aspect }}
          data-lit={lit}
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct / 10) * 10}
        >
          <img src="/brand/wordmark-gold.webp" alt="" className="loader-ghost" />
          <img src="/brand/loader/but.webp" alt="" className="loader-but" style={boxStyle("but")} />
          {PARTS.map((p, i) => (
            <img key={p} src={`/brand/loader/${p}.webp`} alt="" className={`loader-i ${lit > i ? "is-lit" : ""}`} style={boxStyle(p)} />
          ))}
          <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
        </div>
        <p className="loader-tagline eyebrow">{tagline}</p>
      </div>
      <div className="loader-foot">
        <span className="loader-pct tabular-nums" aria-hidden>
          {String(pct).padStart(2, "0")}
        </span>
        <button type="button" className="loader-skip" onClick={(e) => (e.stopPropagation(), skipRef.current())}>
          {skip}
        </button>
      </div>
    </section>
  );
}

function boxStyle(name: keyof typeof WORDMARK.layers) {
  const L = WORDMARK.layers[name];
  return { left: `${L.x * 100}%`, top: `${L.y * 100}%`, width: `${L.w * 100}%`, height: `${L.h * 100}%` };
}
