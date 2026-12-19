"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { viewport } from "@/motion/viewport";
import { ease, onSectionProgress, ramp, reducedMotion } from "@/motion/sectionProgress";
import { scrollToY } from "@/motion/store";

export type Doc = { id: string; name: string; issuer: string; group: string };

/** Scroll share of the pin over which the stack is dealt into a fan. */
const DEAL: readonly [number, number] = [0.03, 0.3];
/** Scroll share over which each sheet in turn lifts out of the fan. */
const READ: readonly [number, number] = [0.34, 0.92];
/** Share of each step spent holding on a sheet. */
const HOLD = 0.45;

function stepped(s: number) {
  const i = Math.floor(s);
  const a = (1 - HOLD) / 2;
  return i + ease(s - i, a, 1 - a);
}

/**
 * The document set as a hand of papers (the owner's pinwheel and rolodex references, made
 * quiet): a squared stack is dealt into a fan about a pivot below it, then each sheet in turn
 * lifts, straightens and comes forward while its name lights in the list beside it.
 *
 * The sheets are a picture (aria-hidden): the named list in the copy is the content, crawlable
 * and readable without JS. Phones: a narrower fan; the lifted paper's own title names it.
 * Without JS or with reduced motion: the fan is drawn open and still.
 */
export function DocFan({ docs, listId, label }: { docs: Doc[]; listId: string; label: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const track = el?.closest<HTMLElement>("[data-track]");
    if (!el || !track || reducedMotion()) return;
    el.dataset.live = "";
    track.dataset.live = "";
    const sheets = [...el.querySelectorAll<HTMLElement>(".df-sheet")];
    const list = [...document.querySelectorAll<HTMLElement>(`#${listId} [data-doc]`)];
    const n = sheets.length;
    let mobile = false;
    let spread = 7;
    const measure = () => {
      mobile = viewport().mobile;
      spread = mobile ? 6 : 6.5;
    };
    measure();

    let current = -2;
    // The ticker hands over the track's box it already read; resize falls back to a fresh read.
    const apply = (_p?: number, _hold?: number, rect?: DOMRect) => {
      const r = rect ?? track.getBoundingClientRect();
      const p = -r.top / Math.max(1, r.height - window.innerHeight);
      const deal = ease(p, DEAL[0], DEAL[1]);
      const reading = p >= READ[0] - 0.02 && p <= READ[1] + 0.06;
      const q = stepped(ramp(p, READ[0], READ[1]) * (n - 1));
      // The lift fades in as reading starts and out at the end of the pin.
      const liftOn = ease(p, READ[0] - 0.04, READ[0] + 0.02) * (1 - ease(p, READ[1] + 0.02, READ[1] + 0.08));
      sheets.forEach((s, i) => {
        const c = i - (n - 1) / 2;
        const lift = Math.max(0, 1 - Math.abs(i - q)) * liftOn;
        const L = lift * lift * (3 - 2 * lift);
        // Dealt: rotate about the pivot below; stacked: a squared pile with a hair of offset.
        const angle = c * spread * deal * (1 - 0.85 * L);
        const pileX = (1 - deal) * c * 1.2;
        const pileY = (1 - deal) * Math.abs(c) * -1.4;
        s.style.transform =
          `translate3d(${pileX.toFixed(2)}px, ${(pileY - L * (mobile ? 9 : 13)).toFixed(2)}%, 0) ` +
          `rotate(${angle.toFixed(3)}deg) scale(${(1 + 0.07 * L).toFixed(4)})`;
        s.style.zIndex = String(L > 0.02 ? 50 + Math.round(L * 10) : i);
        s.style.setProperty("--lift", L.toFixed(3));
        // Stamped once it comes fully forward; the seal stays on the paper after that.
        if (L > 0.85 && !s.hasAttribute("data-stamped")) s.setAttribute("data-stamped", "");
      });
      const now = reading ? Math.round(q) : -1;
      if (now !== current) {
        current = now;
        list.forEach((li, i) => (i === now ? li.setAttribute("aria-current", "true") : li.removeAttribute("aria-current")));
      }
    };
    const off = onSectionProgress(track, apply, 0.5);
    const onResize = () => {
      measure();
      apply();
    };
    window.addEventListener("resize", onResize);

    // The list: click a document to scroll to where its sheet lifts.
    const go = (e: Event) => {
      e.preventDefault();
      const i = Number((e.currentTarget as HTMLElement).dataset.doc);
      const r = track.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = READ[0] + (n > 1 ? i / (n - 1) : 0) * (READ[1] - READ[0]);
      scrollToY(window.scrollY + r.top + p * span);
    };
    const links = list.map((li) => li.querySelector<HTMLElement>("button") ?? li);
    links.forEach((a, i) => {
      a.dataset.doc = String(i);
      a.addEventListener("click", go);
    });

    return () => {
      off();
      window.removeEventListener("resize", onResize);
      links.forEach((a) => a.removeEventListener("click", go));
      delete el.dataset.live;
      delete track.dataset.live;
      for (const s of sheets) {
        s.removeAttribute("style");
        s.removeAttribute("data-stamped");
      }
      list.forEach((li) => li.removeAttribute("aria-current"));
    };
  }, [listId]);

  const n = docs.length;
  return (
    <div ref={root} className="df" role="img" aria-label={label}>
      <div className="df-hand">
        {docs.map((d, i) => (
          <div
            key={d.id}
            className="df-sheet"
            data-group={d.group}
            style={{ "--c": i - (n - 1) / 2 } as CSSProperties}
            aria-hidden
          >
            <div className="df-paper">
              <p className="df-issuer">{d.issuer}</p>
              <p className="df-name">{d.name}</p>
              <span className="df-lines" />
              <span className="df-stamp">
                <img src="/brand/seal-gold.webp" alt="" width={56} height={56} className="df-seal" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
