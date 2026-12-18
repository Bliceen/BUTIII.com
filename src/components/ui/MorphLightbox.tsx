"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, type PointerEvent, type Ref } from "react";
import { createPortal } from "react-dom";
import { createMorph, loadImage, type Morph, type Rect } from "@/motion/morph";
import { lockScroll } from "@/motion/store";

/**
 * A light-box whose photos grow out of a place on the page and go back into it.
 *
 * Built on the owner's MorphGallery reference: the same WebGL morph (corners arriving on
 * different beats, duotone draining to full colour as the plane lands), the same
 * open / slide / close state machine kept outside React so a move never waits on a render,
 * and the same keyboard and swipe handling. Changed for BUTIII:
 *  - the "slots" are whatever the caller says (`origin(i)`): a part of the piece on the
 *    stage, or a thumbnail in the static grid;
 *  - dark stage backdrop with no blur (the background never changes colour or focus);
 *  - translated labels, focus trap, focus returned to the opener, scroll lock that
 *    pauses Lenis and keeps the scrollbar's room so nothing shifts;
 *  - reduced motion: every move is instant; no WebGL2: a plain image fades in;
 *  - press and hold on the photo to look closer: it magnifies around the finger or
 *    pointer (up to the photo's own resolution, never upscaled) and follows it; letting
 *    go settles it back. The caption steps aside meanwhile.
 */

export type LightboxItem = { src: string; srcLarge: string; width: number; height: number; alt: string; title: string; caption: string };
export type LightboxHandle = { show: (index: number, opener?: HTMLElement | null) => void };
type Labels = { close: string; prev: string; next: string; of: string; zoom?: string };

type Mode = "closed" | "opening" | "open" | "sliding" | "closing";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** The corner nearest the middle of the screen leads the way out (and the one nearest home, back). */
const noop = () => () => {};
const leadFor = (r: Rect): [number, number] => [r.x + r.w / 2 < window.innerWidth / 2 ? 1 : -1, r.y + r.h / 2 < window.innerHeight / 2 ? 1 : -1];

const DURATION = 1.05;
const SPREAD = 0.55;
const TINT = "#b88446";
/** Soft edge, CSS px: close-ups that run to their border fade into the page. */
const FEATHER = 18;
/** Press this long (ms) before the photo starts to magnify. */
const HOLD = 220;

export function MorphLightbox({
  items,
  origin,
  labels,
  ref,
}: {
  items: LightboxItem[];
  /** Where photo i lives on the page right now (it grows out of, and returns to, this rect). */
  origin: (i: number) => Rect | null;
  labels: Labels;
  ref?: Ref<LightboxHandle>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const morph = useRef<Morph | null>(null);
  const pictures = useRef(new Map<number, HTMLImageElement>());
  const largest = useRef(new Map<number, HTMLImageElement>());
  // Hold-to-zoom: target 0/1, eased amount z, and the pointer it magnifies around.
  const zoom = useRef({ target: 0, z: 0, x: 0, y: 0, fx: 0.5, fy: 0.5, timer: 0, on: false });
  const opener = useRef<HTMLElement | null>(null);
  const view = useRef({ mode: "closed" as Mode, index: 0, next: 0, dir: 1, queued: 0, p: 0, from: 0, target: 0, start: -1 });
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(false);
  const [gl, setGl] = useState(true);
  // The portal needs document.body: true on the client, false while rendering on the server.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const originRef = useRef(origin);
  useEffect(() => {
    originRef.current = origin;
  });

  const picture = useCallback(
    (i: number) => {
      let img = pictures.current.get(i);
      if (!img) {
        const large = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1500;
        img = loadImage(large ? items[i].srcLarge : items[i].src);
        pictures.current.set(i, img);
      }
      return img;
    },
    [items],
  );

  /** The sharpest copy for looking closer: the large file once it has arrived, else the shown one. */
  const sharpest = useCallback(
    (i: number) => {
      let img = largest.current.get(i);
      if (!img) {
        img = loadImage(items[i].srcLarge);
        largest.current.set(i, img);
      }
      return img.complete && img.naturalWidth ? img : picture(i);
    },
    [items, picture],
  );

  // Where photo i sits when open: as big as fits the screen with room for the caption, keeping its shape.
  const fit = useCallback(
    (i: number): Rect => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const aspect = items[i].width / items[i].height;
      const small = vw < 768;
      const w = Math.min(vw - Math.max(24, vw * (small ? 0.06 : 0.12)), (vh - Math.max(small ? 190 : 150, vh * 0.24)) * aspect);
      const h = w / aspect;
      return { x: (vw - w) / 2, y: (vh - h) / 2 - vh * (small ? 0.06 : 0.035), w, h };
    },
    [items],
  );
  const home = useCallback((i: number) => originRef.current(i) ?? (() => {
    // Nowhere to go back to: shrink into the middle of where it was shown.
    const r = fit(i);
    return { x: r.x + r.w * 0.4, y: r.y + r.h * 0.4, w: r.w * 0.2, h: r.h * 0.2 };
  })(), [fit]);

  const show = useCallback(
    (i: number, from?: HTMLElement | null) => {
      const v = view.current;
      if (v.mode !== "closed") return;
      opener.current = from ?? (document.activeElement as HTMLElement | null);
      picture(i);
      // WebGL is set up on first use; without it the photo is shown as a plain image.
      if (!morph.current && canvas.current) morph.current = createMorph(canvas.current);
      setGl(!!morph.current);
      Object.assign(v, { mode: "opening", index: i, queued: 0, from: 0, target: 1, start: -1 });
      setIndex(i);
      setSettled(false);
      setOpen(true);
    },
    [picture],
  );
  useImperativeHandle(ref, () => ({ show }), [show]);

  // Next (1) or previous (-1), round the ends. A press mid-move is kept and played when it lands.
  const step = useCallback(
    (dir: number) => {
      const v = view.current;
      if (v.mode === "sliding" || v.mode === "opening") v.queued = dir;
      if (v.mode !== "open") return;
      Object.assign(zoom.current, { target: 0, z: 0, on: false });
      dialog.current?.style.setProperty("--zoom", "0");
      const next = (v.index + dir + items.length) % items.length;
      picture(next);
      Object.assign(v, { mode: "sliding", next, dir, start: -1 });
      setIndex(next);
    },
    [items.length, picture],
  );

  const hide = useCallback(() => {
    const v = view.current;
    if (v.mode === "sliding") v.index = v.next;
    else if (v.mode !== "open" && v.mode !== "opening") return;
    window.clearTimeout(zoom.current.timer);
    Object.assign(zoom.current, { target: 0, z: 0, on: false });
    dialog.current?.style.setProperty("--zoom", "0");
    Object.assign(v, { mode: "closing", queued: 0, from: v.p, target: 0, start: -1 });
    setSettled(false);
  }, []);

  // One canvas over the whole screen, used only while a photo is out.
  useEffect(() => {
    if (!open || !canvas.current) return;
    const m = morph.current;
    const resize = () => m?.resize(window.innerWidth, window.innerHeight);
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [open]);
  useEffect(
    () => () => {
      morph.current?.dispose();
      morph.current = null;
    },
    [],
  );

  // The frame loop, for as long as a photo is out.
  useEffect(() => {
    if (!open) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const v = view.current;
    // Lock the page under the photo, keeping the room its scrollbar took so nothing shifts.
    const root = document.documentElement;
    const bar = window.innerWidth - root.clientWidth;
    lockScroll(true);
    root.style.paddingRight = bar > 0 ? `${bar}px` : "";
    const unlock = () => {
      lockScroll(false);
      root.style.paddingRight = "";
    };
    let frame = 0;
    let still = "";
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const s = morph.current;
      if (v.start < 0) v.start = now;

      if (v.mode === "opening" || v.mode === "closing") {
        const t = reduced ? 1 : clamp01((now - v.start) / (DURATION * 1000));
        v.p = v.from + (v.target - v.from) * t;
        const from = home(v.index);
        if (backdrop.current) backdrop.current.style.opacity = String(easeInOut(clamp01(v.p / 0.8)));
        if (dialog.current) dialog.current.style.setProperty("--fade", String(easeInOut(clamp01(v.p))));
        s?.clear();
        s?.draw(picture(v.index), from, fit(v.index), v.p, { tint: TINT, lead: leadFor(from), spread: SPREAD, radius: 4, feather: FEATHER, tintAtStart: 0.7, tintAtEnd: 0 });
        still = "";
        if (t < 1) return;
        if (v.mode === "opening") {
          v.mode = "open";
          setSettled(true);
          const q = v.queued;
          v.queued = 0;
          if (q) step(q);
          return;
        }
        s?.clear();
        unlock();
        v.mode = "closed";
        cancelAnimationFrame(frame);
        setOpen(false);
        opener.current?.focus({ preventScroll: true });
        return;
      }

      // From one photo to the next: each travels a screen sideways, leading edge first.
      if (v.mode === "sliding") {
        const t = reduced ? 1 : clamp01((now - v.start) / (DURATION * 750));
        const vw = window.innerWidth;
        const away = (r: Rect, side: number): Rect => ({ ...r, x: side > 0 ? vw + 24 : -r.w - 24 });
        const out = fit(v.index);
        const inn = fit(v.next);
        const style = { tint: TINT, lead: [-v.dir, 0] as [number, number], spread: SPREAD * 0.4, radius: 4, feather: FEATHER };
        s?.clear();
        s?.draw(picture(v.index), out, away(out, -v.dir), t, { ...style, tintAtStart: 0, tintAtEnd: 0.7 });
        s?.draw(picture(v.next), away(inn, v.dir), inn, t, { ...style, tintAtStart: 0.7, tintAtEnd: 0 });
        still = "";
        if (t < 1) return;
        v.index = v.next;
        v.mode = "open";
        const q = v.queued;
        v.queued = 0;
        if (q) step(q);
        return;
      }

      // Open: drawn again only when something changes (the photo loads, a hold magnifies it).
      const zm = zoom.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      zm.z += (zm.target - zm.z) * (reduced ? 1 : 1 - Math.exp(-dt / 0.14));
      if (Math.abs(zm.target - zm.z) < 0.001) zm.z = zm.target;
      const img = zm.z > 0 ? sharpest(v.index) : picture(v.index);
      const key = `${v.index}|${window.innerWidth}x${window.innerHeight}|${img.complete}|${img.src}|${zm.z.toFixed(4)}|${zm.x}|${zm.y}`;
      if (s && key !== still) {
        const r = fit(v.index);
        let at = r;
        if (zm.z > 0) {
          // Magnify around the pointer: the point under it stays under it.
          const max = Math.min(2.6, Math.max(1.5, items[v.index].width / r.w));
          const k = 1 + (max - 1) * easeInOut(zm.z);
          const w = r.w * k;
          const h = r.h * k;
          at = { x: zm.x - zm.fx * w, y: zm.y - zm.fy * h, w, h };
        }
        s.clear();
        s.draw(img, at, at, 1, { tint: TINT, radius: 4, feather: FEATHER, tintAtStart: 0, tintAtEnd: 0 });
        dialog.current?.style.setProperty("--zoom", zm.z.toFixed(3));
        still = key;
      }
      last = now;
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      unlock();
    };
  }, [open, fit, home, picture, sharpest, step, items]);

  // Keys: Escape closes, arrows move, Tab stays inside the dialog.
  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab" && dialog.current) {
        const f = [...dialog.current.querySelectorAll<HTMLElement>("button:not([tabindex='-1'])")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hide, step]);

  // A sideways swipe moves through the set, and doesn't count as the click that closes.
  const swipe = useRef({ x: 0, y: 0, used: false });
  const aim = (e: PointerEvent) => {
    const zm = zoom.current;
    const r = fit(view.current.index);
    zm.x = e.clientX;
    zm.y = e.clientY;
    zm.fx = clamp01((e.clientX - r.x) / r.w);
    zm.fy = clamp01((e.clientY - r.y) / r.h);
  };
  const down = (e: PointerEvent) => {
    Object.assign(swipe.current, { x: e.clientX, y: e.clientY, used: false });
    const zm = zoom.current;
    const r = fit(view.current.index);
    const inside = e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h;
    if (!inside || view.current.mode !== "open" || !morph.current) return;
    aim(e);
    sharpest(view.current.index);
    window.clearTimeout(zm.timer);
    zm.timer = window.setTimeout(() => {
      zm.on = true;
      zm.target = 1;
    }, HOLD);
  };
  const move = (e: PointerEvent) => {
    const zm = zoom.current;
    if (zm.on) aim(e);
    // A real drag before the hold kicks in is a swipe, not a look.
    else if (Math.hypot(e.clientX - swipe.current.x, e.clientY - swipe.current.y) > 12) window.clearTimeout(zm.timer);
  };
  const release = () => {
    const zm = zoom.current;
    window.clearTimeout(zm.timer);
    if (!zm.on) return false;
    zm.on = false;
    zm.target = 0;
    swipe.current.used = true; // letting go after a look is not the click that closes
    return true;
  };
  const up = (e: PointerEvent) => {
    if (release()) return;
    const dx = e.clientX - swipe.current.x;
    const dy = e.clientY - swipe.current.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      swipe.current.used = true;
      step(dx < 0 ? 1 : -1);
    }
  };
  const dismiss = () => {
    if (swipe.current.used) swipe.current.used = false;
    else hide();
  };

  if (!mounted) return null;
  const current = items[index];
  const box = gl ? null : fit(index);
  return createPortal(
    <>
      <canvas ref={canvas} aria-hidden className={`lb-canvas ${open ? "" : "invisible"}`} />
      {open && (
        <div ref={dialog} role="dialog" aria-modal="true" aria-label={current.title} className="lb" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={release} onContextMenu={(e) => e.preventDefault()}>
          <button ref={backdrop} type="button" aria-label={labels.close} tabIndex={-1} onClick={dismiss} className="lb-backdrop" style={{ opacity: 0 }} />
          {!gl && (
            <img key={index} src={current.src} alt={current.alt} className="lb-fallback" style={box ? { left: box.x, top: box.y, width: box.w, height: box.h } : undefined} />
          )}
          {gl && <p className="sr-only">{current.alt}</p>}
          <div className="lb-bar" data-settled={settled || undefined}>
            <div key={index} className="lb-caption">
              <p className="lb-title display">{current.title}</p>
              <p className="lb-note">{current.caption}</p>
              {gl && labels.zoom && <p className="lb-hint">{labels.zoom}</p>}
            </div>
            {items.length > 1 && (
              <div className="lb-nav">
                <p aria-live="polite" className="lb-count">
                  {labels.of.replace("{n}", String(index + 1)).replace("{total}", String(items.length))}
                </p>
                <button type="button" onClick={() => step(-1)} aria-label={labels.prev} className="lb-btn">
                  <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M11 6l-6 6 6 6" />
                  </svg>
                </button>
                <button type="button" onClick={() => step(1)} aria-label={labels.next} className="lb-btn">
                  <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            )}
          </div>
          <button ref={closeBtn} type="button" onClick={hide} className="lb-close" data-settled={settled || undefined}>
            {labels.close}
          </button>
        </div>
      )}
    </>,
    document.body,
  );
}
