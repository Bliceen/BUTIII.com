"use client";

import { useDeferredValue, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { scrollToId } from "@/motion/store";
import { CopyButton } from "./ContactRoutes";

export type FaqItem = { id: string; cat: string; q: string; a: string; action?: ReactNode };
export type FaqText = { filter: string; search: string; count: string; noMatch: string; clear: string; copyLink: string; copied: string };

const fold = (s: string) =>
  s
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");

/**
 * The questions as an exclusive accordion (<details name>, so it opens and closes with JS off,
 * and every answer is in the HTML for search engines). With JS: topic chips, a search that
 * filters as you type, a link to each question (#faq-sample opens it), and a smooth unfold
 * where the browser supports it.
 */
const noop = () => () => {};

export function FaqList({ cats, items, text }: { cats: { id: string; label: string }[]; items: FaqItem[]; text: FaqText }) {
  // Hydrated: show the chips and search (the server renders the plain list).
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [cat, setCat] = useState("all");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query);

  const visible = useMemo(() => {
    const f = fold(q.trim());
    return new Set(items.filter((it) => (cat === "all" || it.cat === cat) && (!f || fold(`${it.q} ${it.a}`).includes(f))).map((it) => it.id));
  }, [items, cat, q]);
  /** Running numbers for the questions on show (01, 02...), so a filtered list still counts up. */
  const numbers = useMemo(() => {
    const out = new Map<string, number>();
    for (const it of items) if (!ready || visible.has(it.id)) out.set(it.id, out.size + 1);
    return out;
  }, [items, visible, ready]);

  // Open the question named in the address (#faq-shipping), now and whenever it changes.
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id.startsWith("faq-")) return;
      const el = document.getElementById(id);
      if (!(el instanceof HTMLDetailsElement)) return;
      setCat("all");
      setQuery("");
      el.open = true;
      requestAnimationFrame(() => scrollToId(id));
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  const shown = visible.size;

  return (
    <div className="fq-list-wrap" data-ready={ready || undefined}>
      {ready && (
        <div className="fq-tools">
          <div className="fq-chips" role="group" aria-label={text.filter}>
            {cats.map((c) => (
              <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
          <label className="fq-search">
            <svg viewBox="0 0 16 16" aria-hidden>
              <circle cx="7" cy="7" r="4.6" />
              <path d="m10.4 10.4 3.4 3.4" />
            </svg>
            <span className="sr-only">{text.search}</span>
            <input type="search" value={query} placeholder={text.search} onChange={(e) => setQuery(e.target.value)} enterKeyHint="search" />
            {query && (
              <button type="button" className="fq-clear" onClick={() => setQuery("")} aria-label={text.clear}>
                <svg viewBox="0 0 12 12" aria-hidden>
                  <path d="m2.5 2.5 7 7m0-7-7 7" />
                </svg>
              </button>
            )}
          </label>
          <p className="fq-count" aria-live="polite">
            {text.count.replace("{n}", String(shown)).replace("{total}", String(items.length))}
          </p>
        </div>
      )}

      <div className="fq-list">
        {items.map((it) => {
          const on = !ready || visible.has(it.id);
          return (
            <details key={it.id} id={`faq-${it.id}`} name="faq" className="fq-item" data-cat={it.cat} hidden={!on}>
              <summary>
                <span className="fq-no" aria-hidden>
                  {String(numbers.get(it.id) ?? 0).padStart(2, "0")}
                </span>
                <span className="fq-q">{it.q}</span>
                <span className="fq-icon" aria-hidden />
              </summary>
              <div className="fq-a">
                <p>{it.a}</p>
                <div className="fq-actions">
                  {it.action}
                  {ready && (
                    <CopyButton
                      className="fq-link"
                      value={`${location.origin}${location.pathname}#faq-${it.id}`}
                      label={text.copyLink}
                      done={text.copied}
                    />
                  )}
                </div>
              </div>
            </details>
          );
        })}
        {ready && shown === 0 && <p className="fq-none">{text.noMatch}</p>}
      </div>
    </div>
  );
}
