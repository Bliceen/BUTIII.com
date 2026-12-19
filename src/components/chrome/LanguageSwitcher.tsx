"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LOCALES, type Locale } from "@/i18n/locales";
import { rememberLocale } from "@/i18n/remember";
import { usePathname } from "@/i18n/navigation";

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");

/**
 * Searchable language switcher (header + footer).
 * Links are real <a hreflang> URLs, so it works without JavaScript and is
 * crawlable; with JS, choosing also stores the cookie, which then outranks
 * country / Accept-Language detection on every later visit.
 */
export function LanguageSwitcher({ placement }: { placement: "header" | "footer" }) {
  const t = useTranslations("locale");
  const current = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const currentDef = LOCALES.find((l) => l.code === current)!;

  const list = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return LOCALES;
    return LOCALES.filter((l) => [l.native, l.english, l.code, ...l.keywords].some((w) => fold(w).includes(q)));
  }, [query]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  /** Manual choice: persisted for a year, outranks every kind of detection. */
  const choose = (e: React.MouseEvent<HTMLAnchorElement>, code: string) => {
    rememberLocale(code);
    // Keep the chapter the buyer was reading.
    if (location.hash) e.currentTarget.href += location.hash;
  };

  const rest = pathname === "/" ? "" : pathname;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      root.current?.querySelector<HTMLButtonElement>("button")?.focus();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const links = [...(root.current?.querySelectorAll<HTMLAnchorElement>("[data-lang]") ?? [])];
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    const next = e.key === "ArrowDown" ? (i + 1) % links.length : i <= 0 ? -1 : i - 1;
    (next < 0 ? input.current : links[next])?.focus();
  };

  return (
    <div ref={root} className="relative" onKeyDown={onKey}>
      <button
        type="button"
        className="chrome-btn"
        aria-expanded={open}
        aria-controls={id}
        aria-label={t("change", { name: currentDef.native })}
        onClick={() => setOpen((o) => !o)}
      >
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21M12 3C9.5 5.7 8.2 8.7 8.2 12s1.3 6.3 3.8 9" />
        </svg>
        <span className={placement === "header" ? "hidden md:inline" : ""}>{currentDef.native}</span>
      </button>
      {open && (
        <div
          id={id}
          role="dialog"
          aria-label={t("label")}
          className={`lang-pop ${placement === "footer" ? "bottom-full mb-2 start-0" : "top-full mt-2 end-0"} absolute z-60`}
        >
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
            className="lang-search"
          />
          <ul aria-label={t("listLabel")} className="max-h-[min(60vh,22rem)] overflow-y-auto overscroll-contain py-1" data-lenis-prevent>
            {list.map((l) => (
              <li key={l.code}>
                <a
                  data-lang
                  href={`/${l.code}${rest}`}
                  hrefLang={l.hreflang}
                  lang={l.hreflang}
                  aria-current={l.code === current ? "true" : undefined}
                  onClick={(e) => choose(e, l.code)}
                  className="lang-item"
                >
                  <span>{l.native}</span>
                  <span className="text-xs opacity-55" lang="en">
                    {l.english}
                  </span>
                </a>
              </li>
            ))}
            {!list.length && <li className="px-4 py-3 text-sm opacity-70">{t("noResults", { query })}</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
