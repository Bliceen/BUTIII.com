"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { viewport } from "@/motion/viewport";
import { ease, ramp, reducedMotion } from "@/motion/sectionProgress";
import { scrollToY } from "@/motion/store";
import { IntentLink } from "@/components/chrome/IntentLink";
import type { Intent } from "@/lib/rfq";

export type GradeCard = {
  id: string;
  /** Large mark: "A+", "A", "5 g", "Lot". */
  name: string;
  /** Eyebrow, e.g. "Core supply". */
  tag: string;
  text: string;
  /** Label/value facts on the card face. */
  facts: readonly { label: string; value: string }[];
  /** A small "Indicative" flag beside the facts. */
  flag?: string;
  /** Picture on the face, or a drawing when there is no photo to show. */
  art: ReactNode;
  /** "photo" fills the right of the face; "piece" sits a matted piece on the card colour. */
  artKind: "photo" | "piece" | "mark";
  /** "Request this grade": a #quote link that pre-selects the card on the form. */
  cta?: { label: string; intent: Intent };
};

/** Scroll share of the pin over which the drum turns from the first card to the last. */
const TURN: readonly [number, number] = [0.08, 0.86];
/** Share of each step spent holding still on a card. */
const HOLD = 0.5;
/** Angle between neighbouring cards on the drum, degrees. */
const STEP = 34;
/** Thickness: layers behind the face, px apart. */
const EDGE = [-1.2, -2.4, -3.6] as const;

function stepped(s: number) {
  const i = Math.floor(s);
  const a = (1 - HOLD) / 2;
  return i + ease(s - i, a, 1 - a);
}

/**
 * Grades and terms as thick cards on a slow drum (the owner's 3D card carousel references,
 * made calm for B2B):
 *  - from the rolodex reference: cards stacked on a horizontal axis, the active one facing
 *    you, its neighbours tilting away above and below; card thickness; a subtle pointer tilt;
 *  - from the arc gallery: the scroll is followed through a soft, near-critically damped
 *    spring (it glides, never bounces), and the card at the front swells a touch;
 *  - from the pinwheel: paused while off screen; a still layout for reduced motion.
 * Left out on purpose: colour split, motion streaks and spin bursts.
 *
 * Driven by the page scroll only (no wheel hijacking): the index under the copy jumps to a
 * card by scrolling to it. Without JS or with reduced motion: a plain grid of the cards.
 */
export function GradeCarousel({ cards, label, turn, indexId }: { cards: GradeCard[]; label: string; turn: string; indexId: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const track = el?.closest<HTMLElement>("[data-track]");
    if (!el || !track || reducedMotion()) return;
    el.dataset.live = "";
    track.dataset.live = "";
    const items = [...el.querySelectorAll<HTMLElement>(".gc-card")];
    const index = [...document.querySelectorAll<HTMLElement>(`#${indexId} [data-card]`)];
    const n = items.length;

    let W = 0;
    let cardW = 0;
    let cardH = 0;
    let R = 0;
    let fine = false;
    let mobile = false;
    const measure = () => {
      W = viewport().w;
      mobile = W < 768;
      fine = viewport().fine;
      if (mobile) {
        // Phones: the lit card must fit the band above the copy (BandMeter); the perspective
        // draws it ~1.25x, and the header takes the top 7rem.
        // Read from the section's inline style: no style recalculation, unlike getComputedStyle.
        const band = parseFloat(track.closest<HTMLElement>("section")?.style.getPropertyValue("--band") ?? "") || viewport().h * 0.45;
        // A taller card than on desktop (5:4, not a bank card): the name, two lines of text,
        // the facts and the flag stack under the header without riding up into it.
        cardW = Math.max(200, Math.min(W * 0.78, 310, band - 112));
        cardH = cardW / 1.25;
        // Very short screens (360×640, 320×568): even the smallest card would sit half behind
        // the copy. Show none; the grade table just below carries the same facts.
        el.toggleAttribute("data-tight", band < 220);
      } else {
        cardW = Math.min(Math.max(W * 0.31, 340), 540);
        cardH = cardW / 1.586;
        el.removeAttribute("data-tight");
      }
      R = cardH * 1.75;
      el.style.setProperty("--gc-w", `${cardW.toFixed(1)}px`);
      el.style.setProperty("--gc-h", `${cardH.toFixed(1)}px`);
    };
    measure();

    // Scroll target → spring → drawn position (all in card units).
    const pos = { x: 0, v: 0 };
    let goal = 0;
    let started = false;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let current = -1;

    const readGoal = () => {
      const r = track.getBoundingClientRect();
      const p = -r.top / Math.max(1, r.height - window.innerHeight);
      goal = stepped(ramp(p, TURN[0], TURN[1]) * (n - 1));
      if (!started) {
        pos.x = goal;
        started = true;
      }
    };

    const draw = () => {
      items.forEach((card, i) => {
        const d = i - pos.x;
        const a = Math.abs(d);
        if (a > 2.6) {
          card.style.visibility = "hidden";
          return;
        }
        card.style.visibility = "visible";
        const th = (d * STEP * Math.PI) / 180;
        const y = R * Math.sin(th);
        const z = R * (Math.cos(th) - 1);
        const front = Math.max(0, 1 - a);
        const swell = 1 + 0.035 * front;
        const tiltX = -mouse.y * 6 * front;
        const tiltY = mouse.x * 8 * front;
        card.style.transform =
          `translate3d(0,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${(-d * STEP + tiltX).toFixed(2)}deg) ` +
          `rotateY(${tiltY.toFixed(2)}deg) scale(${swell.toFixed(4)})`;
        card.style.zIndex = String(100 - Math.round(a * 10));
        card.style.setProperty("--shade", Math.min(0.75, a * 0.42).toFixed(3));
        card.style.setProperty("--front", front.toFixed(3));
        // Phones: the cards still to come sit behind the copy, so they stay faint.
        const fade = mobile && d > 0 ? Math.max(0, 1 - a * 0.75) : Math.max(0, 1 - Math.max(0, a - 1.2) * 0.8);
        card.style.opacity = fade.toFixed(3);
        // Only the card facing you takes clicks and focus (its link, its piece).
        const back = a > 0.5;
        if (card.inert !== back) card.inert = back;
      });
      const near = Math.max(0, Math.min(n - 1, Math.round(pos.x)));
      if (near !== current) {
        current = near;
        index.forEach((b, i) => (i === near ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
        el.setAttribute("aria-label", `${label} · ${turn.replace("{n}", String(near + 1)).replace("{total}", String(n))}`);
      }
    };

    let raf = 0;
    let drawn = false;
    let then = performance.now();
    let visible = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      readGoal();
      // Soft, nearly critically damped: glides after the scroll and lands without a bounce.
      const K = 90;
      const sub = Math.max(1, Math.ceil(dt / 0.008));
      for (let q = 0; q < sub; q++) {
        const h = dt / sub;
        pos.v += (K * (goal - pos.x) - 2 * Math.sqrt(K) * 0.98 * pos.v) * h;
        pos.x += pos.v * h;
      }
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 5);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 5);
      // Settled (no scroll, no pointer drift): the cards already sit where draw() would put them.
      const still =
        Math.abs(goal - pos.x) < 1e-4 && Math.abs(pos.v) < 1e-4 && Math.abs(mouse.tx - mouse.x) < 1e-3 && Math.abs(mouse.ty - mouse.y) < 1e-3;
      if (!still || !drawn) draw();
      drawn = still;
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (!raf && visible) {
        then = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    io.observe(track);

    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      mouse.tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      mouse.ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
    };
    const onLeave = () => {
      mouse.tx = 0;
      mouse.ty = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    const onResize = () => {
      measure();
      draw();
      drawn = false;
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("bandchange", onResize);

    // The index: scroll to where card i holds.
    const go = (e: Event) => {
      e.preventDefault();
      const i = Number((e.currentTarget as HTMLElement).dataset.card);
      const r = track.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = TURN[0] + (n > 1 ? i / (n - 1) : 0) * (TURN[1] - TURN[0]);
      scrollToY(window.scrollY + r.top + p * span);
    };
    index.forEach((b) => b.addEventListener("click", go));

    // No draw at mount: the observer wakes the loop as the track nears the screen (reading the
    // track's box here would force a layout in the middle of every other effect).
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("bandchange", onResize);
      index.forEach((b) => b.removeEventListener("click", go));
      delete el.dataset.live;
      delete track.dataset.live;
      el.removeAttribute("data-tight");
      el.removeAttribute("style");
      for (const c of items) {
        c.removeAttribute("style");
        c.inert = false;
      }
    };
  }, [indexId, label, turn]);

  return (
    <div ref={root} className="gc" role="group" aria-roledescription="carousel" aria-label={label}>
      <ol className="gc-drum">
        {cards.map((c, i) => (
          <li key={c.id} id={`grade-${c.id}`} className="gc-card" data-art={c.artKind} style={{ "--i": i } as CSSProperties}>
            {EDGE.map((z) => (
              <span key={z} className="gc-edge" aria-hidden style={{ transform: `translateZ(${z}px)` }} />
            ))}
            <article className="gc-face">
              <div className="gc-art" aria-hidden={c.artKind === "mark" || undefined}>
                {c.art}
              </div>
              <header className="gc-top">
                <img src="/brand/seal-gold.webp" alt="" width={56} height={56} className="gc-seal" />
                <p className="eyebrow gc-tag">{c.tag}</p>
              </header>
              <div className="gc-body">
                <h3 className="display gc-name">{c.name}</h3>
                <p className="gc-text">{c.text}</p>
                {c.facts.length > 0 && (
                  <dl className="gc-facts">
                    {c.facts.map((f) => (
                      <div key={f.label}>
                        <dt>{f.label}</dt>
                        <dd>{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {c.flag && <p className="gc-flag">{c.flag}</p>}
              </div>
              {c.cta && (
                <IntentLink intent={c.cta.intent} className="gc-cta">
                  {c.cta.label}
                  <span aria-hidden>→</span>
                </IntentLink>
              )}
              <i className="gc-sheen" aria-hidden />
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
