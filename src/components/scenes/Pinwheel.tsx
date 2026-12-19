"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { reducedMotion } from "@/motion/sectionProgress";
import { scrollToId } from "@/motion/store";

export type WheelCard = {
  id: string;
  /** "01", "02"... */
  no: string;
  name: string;
  /** "Available now", "Locked", "Upcoming". */
  tag: string;
  kind: "live" | "hint" | "mystery";
  /** Live products: their picture. */
  art?: ReactNode;
  /** Hint cards: unlock once on arrival (owner's launch switch). */
  unveil?: boolean;
};

/** Degrees per second the wheel drifts at rest. */
const IDLE = 9;
/** Degrees per second when the section first arrives: a single, soft turn-in. */
const ARRIVE = 220;
/** Seconds for the speed to fall most of the way back to the drift. */
const SETTLE = 1.6;

/** Speed after dt seconds: relaxes toward the drift, keeping its direction. */
function relax(vel: number, dt: number) {
  const idle = vel < 0 ? -IDLE : IDLE;
  return idle + (vel - idle) * Math.exp(-dt / (SETTLE / 2.3));
}

/** Camera as the section arrives (0: still below, 1: in place): from above, then nearer level. */
function camera(p: number) {
  const k = Math.min(1, Math.max(0, p));
  const e = k * k * (3 - 2 * k);
  return { tilt: -54 + e * 22, scale: 0.88 + e * 0.12, lift: (1 - e) * 4 };
}

/**
 * "Next from BUTIII" as a pinwheel (the owner's Product_sliding_v2 reference, made calm): the
 * products hang as vanes from a tilted axis that drifts slowly; it turns in once as the section
 * arrives, can be dragged, and the camera rises as you scroll to it. Left out on purpose: the
 * entry spin burst at full speed, motion-blur ghosts and bowing strips.
 *
 * The wheel is a picture (aria-hidden): the product list and the form beside it carry the
 * content. Clicking a locked vane pre-selects it in the notify form; the live one goes to its
 * story. Without JS: the same wheel, drawn still. Reduced motion: still until dragged.
 */
export function Pinwheel({ cards, live, unveiled }: { cards: WheelCard[]; live: string; unveiled: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section) return;
    const still = reducedMotion();
    const cam = el.querySelector<HTMLElement>(".pw-cam")!;
    const wheel = el.querySelector<HTMLElement>(".pw-wheel")!;
    el.dataset.live = "";

    const st = { angle: -30, vel: 0, drag: false, lastX: 0, lastT: 0, moved: 0, zoom: still ? 1 : 0, arrived: false };
    let zoomTarget = 0;
    const readScroll = () => {
      const r = section.getBoundingClientRect();
      zoomTarget = 1 - r.top / window.innerHeight;
    };

    let raf = 0;
    let last = performance.now();
    let visible = false;
    let unveilTimer = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      readScroll();
      if (!st.drag) st.vel = still ? st.vel * Math.exp(-dt * 3) : relax(st.vel, dt);
      st.angle += st.vel * dt;
      st.zoom += (Math.min(1, Math.max(0, zoomTarget)) - st.zoom) * (still ? 1 : Math.min(1, dt * 5));
      const z = camera(st.zoom);
      cam.style.transform = `translateY(${-z.lift}vh) scale(${z.scale.toFixed(4)}) rotateX(${z.tilt.toFixed(2)}deg) rotateZ(-14deg)`;
      wheel.style.transform = `rotateY(${st.angle.toFixed(2)}deg)`;
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      // The faces' shimmer is a CSS loop: pause it off screen so it costs nothing there.
      el.toggleAttribute("data-awake", visible);
      if (visible && !st.arrived) {
        st.arrived = true;
        if (!still) st.vel = ARRIVE;
        // The unlock plays once the turn-in has settled (at once with reduced motion).
        const preview = location.hash === "#unveil";
        const vanes = [...el.querySelectorAll<HTMLElement>('.pw-vane[data-vane="hint"]')].filter((v) => preview || v.dataset.unveil !== undefined);
        if (vanes.length) unveilTimer = window.setTimeout(() => vanes.forEach((v) => v.setAttribute("data-open", "")), still ? 0 : 1500);
      }
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);

    // Drag to turn (horizontal); vertical swipes still scroll the page (touch-action: pan-y).
    const stage = el.querySelector<HTMLElement>(".pw-stage")!;
    const down = (e: PointerEvent) => {
      st.drag = true;
      st.moved = 0;
      st.lastX = e.clientX;
      st.lastT = performance.now();
      st.vel = 0;
    };
    const move = (e: PointerEvent) => {
      if (!st.drag) return;
      const now = performance.now();
      const dx = e.clientX - st.lastX;
      st.moved += Math.abs(dx);
      st.angle += dx * 0.35;
      const dtm = Math.max(1, now - st.lastT) / 1000;
      st.vel = Math.max(-600, Math.min(600, (dx * 0.35) / dtm));
      st.lastX = e.clientX;
      st.lastT = now;
      if (st.moved > 6) stage.setPointerCapture?.(e.pointerId);
    };
    const up = (e: PointerEvent) => {
      if (!st.drag) return;
      st.drag = false;
      if (performance.now() - st.lastT > 80) st.vel = 0;
      // A tap, not a drag: act on the vane under the pointer.
      if (st.moved <= 6) {
        const hit = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-vane]");
        const kind = hit?.dataset.vane;
        if (kind === "live") scrollToId(live);
        else if (kind === "hint" || kind === "mystery") {
          window.dispatchEvent(new CustomEvent("butiii:notify", { detail: kind === "hint" ? "buzz" : "all" }));
          document.getElementById("notify")?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
        }
      }
    };
    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(unveilTimer);
      io.disconnect();
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      delete el.dataset.live;
      cam.removeAttribute("style");
      wheel.removeAttribute("style");
    };
  }, [live]);

  const n = cards.length;
  return (
    <div ref={root} className="pw" aria-hidden>
      <div className="pw-stage">
        <div className="pw-cam">
          <div className="pw-wheel">
            {cards.map((c, k) => (
              <div
                key={c.id}
                className="pw-vane"
                data-vane={c.kind}
                data-unveil={c.unveil ? "" : undefined}
                style={{ "--a": `${(360 / n) * k}deg` } as CSSProperties}
              >
                <div className="pw-face" data-kind={c.kind}>
                  <div className="pw-art">
                    {c.kind === "live" ? (
                      c.art
                    ) : c.kind === "hint" ? (
                      <>
                        <BudOutline />
                        <BudColour />
                      </>
                    ) : (
                      <Unknown no={c.no} />
                    )}
                  </div>
                  <div className="pw-top">
                    <span className="pw-no">{c.no}</span>
                    <span className="pw-tag">
                      {c.kind !== "live" && <Lock />}
                      <span className="pw-tag-text">{c.tag}</span>
                      {c.kind === "hint" && <span className="pw-tag-open">{unveiled}</span>}
                    </span>
                  </div>
                  <p className="pw-name display">{c.name}</p>
                </div>
                <div className="pw-face pw-back">
                  <img src="/brand/seal-gold.webp" alt="" width={56} height={56} className="pw-seal" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Lock() {
  return (
    <svg className="pw-lock" viewBox="0 0 12 15" fill="none" aria-hidden>
      <rect x="1" y="7" width="10" height="7" rx="1.2" stroke="currentColor" />
      {/* The shackle lifts and swings open when the card unlocks. */}
      <path className="pw-shackle" d="M3.5 7V5.2a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" />
    </svg>
  );
}

/** "Buzz Button": a veiled outline of a cone-shaped flower head on a stalk, nothing more. */
function BudOutline() {
  return (
    <svg className="pw-bud" viewBox="0 0 120 170" fill="none" aria-hidden>
      <defs>
        <radialGradient id="pw-veil" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="pw-veil-mask">
          <rect width="120" height="170" fill="url(#pw-veil)" />
        </mask>
      </defs>
      <g mask="url(#pw-veil-mask)" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" vectorEffect="non-scaling-stroke">
        {/* Cone-shaped head, its florets as rows of tiny arcs */}
        <path d="M60 28 C78 30 86 52 82 70 C79 84 70 92 60 92 C50 92 41 84 38 70 C34 52 42 30 60 28 Z" />
        {[40, 50, 60, 70, 80].map((y, i) => (
          <path key={y} d={`M${44 + i * 0.4} ${y} Q60 ${y + 5} ${76 - i * 0.4} ${y}`} opacity={0.55} strokeDasharray="1.5 3" />
        ))}
        {/* Stalk and a pair of leaves */}
        <path d="M60 92 C59 112 61 132 58 160" />
        <path d="M59 122 C46 114 34 116 26 124 C38 130 50 129 59 122 Z" opacity={0.7} />
        <path d="M60 136 C72 128 86 130 94 138 C82 144 70 143 60 136 Z" opacity={0.7} />
      </g>
    </svg>
  );
}

/**
 * The same bud, in colour, behind a circular reveal: a golden cone of florets with a darker
 * tip, a green stalk and leaves. Hidden until the card unlocks.
 */
function BudColour() {
  return (
    <svg className="pw-bud pw-bud-colour" viewBox="0 0 120 170" aria-hidden>
      <defs>
        <linearGradient id="pw-head" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e9b93f" />
          <stop offset="0.62" stopColor="#d99a2b" />
          <stop offset="1" stopColor="#8e3a1f" />
        </linearGradient>
      </defs>
      <g strokeLinecap="round" vectorEffect="non-scaling-stroke">
        <path d="M60 92 C59 112 61 132 58 160" stroke="#6f8a4a" strokeWidth="1.6" fill="none" />
        <path d="M59 122 C46 114 34 116 26 124 C38 130 50 129 59 122 Z" fill="#4c6a35" opacity="0.85" />
        <path d="M60 136 C72 128 86 130 94 138 C82 144 70 143 60 136 Z" fill="#4c6a35" opacity="0.85" />
        <path d="M60 28 C78 30 86 52 82 70 C79 84 70 92 60 92 C50 92 41 84 38 70 C34 52 42 30 60 28 Z" fill="url(#pw-head)" stroke="#f3d27a" strokeWidth="0.8" />
        {[40, 50, 60, 70, 80].map((y, i) => (
          <path key={y} d={`M${44 + i * 0.4} ${y} Q60 ${y + 5} ${76 - i * 0.4} ${y}`} stroke="#fff3c4" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="1.5 3" fill="none" />
        ))}
      </g>
    </svg>
  );
}

/** A mystery: its number in hairline, behind a slow veil. */
function Unknown({ no }: { no: string }) {
  return (
    <span className="pw-unknown" aria-hidden>
      {no}
    </span>
  );
}
