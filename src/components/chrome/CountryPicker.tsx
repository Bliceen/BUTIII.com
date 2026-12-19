"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import type { Region } from "@/content/regions";

export type PickerText = {
  choose: string;
  mainMarkets: string;
  allRegions: string;
  search: string;
  noMatch: string;
  pick: string;
};

const FINE = "(pointer: fine)";
const subscribeFine = (cb: () => void) => {
  const mq = matchMedia(FINE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const fold = (s: string) =>
  s
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");

/**
 * Destination picker on the paper sheet.
 *
 * The server renders a plain <select> (works without JS, and phones keep their own wheel or
 * sheet, which suits touch best). On a mouse or trackpad it becomes a paper list that opens
 * under the field: type to search (in the page language, in English or by ISO code), arrows to
 * move, Enter to choose. The <select> stays in the form as the value, so posting, drafts and
 * validation work the same either way.
 */
export function CountryPicker({
  id,
  name,
  regions,
  text,
}: {
  id: string;
  name: string;
  regions: { top: Region[]; rest: Region[] };
  text: PickerText;
}) {
  const select = useRef<HTMLSelectElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const uid = useId();
  // Only on a fine pointer: touch keeps the system picker. The server renders the plain select.
  const enhanced = useSyncExternalStore(subscribeFine, () => matchMedia(FINE).matches, () => false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [value, setValue] = useState("");
  const [active, setActive] = useState(0);
  const [invalid, setInvalid] = useState(false);

  const all = useMemo(() => [...regions.top, ...regions.rest], [regions]);
  const english = useMemo(() => {
    try {
      const dn = new Intl.DisplayNames(["en"], { type: "region" });
      return Object.fromEntries(all.map((r) => [r.code, dn.of(r.code) ?? r.code]));
    } catch {
      return {} as Record<string, string>;
    }
  }, [all]);

  /** What the list shows: the two groups, or one flat list of matches while searching. */
  const groups = useMemo(() => {
    const q = fold(query.trim());
    if (!q) {
      return [
        { label: text.mainMarkets, items: regions.top },
        { label: text.allRegions, items: regions.rest },
      ];
    }
    const hits = all
      .map((r) => {
        const names = [fold(r.name), fold(english[r.code] ?? "")];
        const rank = r.code.toLowerCase() === q ? 0 : names.some((n) => n.startsWith(q)) ? 1 : names.some((n) => n.includes(q)) ? 2 : 9;
        return { r, rank };
      })
      .filter((x) => x.rank < 9)
      .sort((a, b) => a.rank - b.rank)
      .map((x) => x.r);
    return [{ label: "", items: hits }];
  }, [query, all, english, regions, text]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  // Mirror the select's value (draft restore, form reset) and its validity.
  useEffect(() => {
    const el = select.current;
    if (!el) return;
    const sync = () => setValue(el.value);
    const onInvalid = () => setInvalid(true);
    const onReset = () => requestAnimationFrame(sync);
    sync();
    el.addEventListener("change", sync);
    el.addEventListener("invalid", onInvalid);
    el.form?.addEventListener("reset", onReset);
    return () => {
      el.removeEventListener("change", sync);
      el.removeEventListener("invalid", onInvalid);
      el.form?.removeEventListener("reset", onReset);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted row in view.
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openList = useCallback(
    (initial = "") => {
      setQuery(initial);
      const i = initial ? 0 : Math.max(0, [...regions.top, ...regions.rest].findIndex((r) => r.code === value));
      setActive(i);
      setOpen(true);
    },
    [regions, value],
  );

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) requestAnimationFrame(() => trigger.current?.focus());
  };

  const choose = (code: string) => {
    const el = select.current;
    if (el) {
      el.value = code;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setValue(code);
    setInvalid(false);
    close();
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openList();
    } else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      openList(e.key);
    }
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = flat.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (n ? (a + 1) % n : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (n ? (a - 1 + n) % n : 0));
    } else if (e.key === "Home" && !query) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End" && !query) {
      e.preventDefault();
      setActive(n - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (flat[active]) choose(flat[active].code);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  const current = all.find((r) => r.code === value);
  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-o${i}`;
  let i = -1;

  return (
    <div ref={box} className="cp" data-enhanced={enhanced || undefined} data-open={open || undefined}>
      <select
        ref={select}
        id={enhanced ? `${id}-native` : id}
        name={name}
        required
        defaultValue=""
        autoComplete="country"
        data-proxy={enhanced ? id : undefined}
        tabIndex={enhanced ? -1 : undefined}
        aria-hidden={enhanced || undefined}
        onChange={() => setInvalid(false)}
      >
        <option value="" disabled>
          {text.choose}
        </option>
        <optgroup label={text.mainMarkets}>
          {regions.top.map((r) => (
            <option key={r.code} value={r.code}>
              {r.name}
            </option>
          ))}
        </optgroup>
        <optgroup label={text.allRegions}>
          {regions.rest.map((r) => (
            <option key={r.code} value={r.code}>
              {r.name}
            </option>
          ))}
        </optgroup>
      </select>

      {enhanced && (
        <>
          <button
            ref={trigger}
            id={id}
            type="button"
            className="cp-trigger"
            aria-haspopup="listbox"
            aria-expanded={open}
            data-invalid={invalid || undefined}
            aria-describedby={invalid ? `${uid}-err` : undefined}
            data-empty={!current || undefined}
            onClick={() => (open ? close() : openList())}
            onKeyDown={onTriggerKey}
          >
            {current ? (
              <>
                <span className="cp-code" aria-hidden>
                  {current.code}
                </span>
                <span className="cp-name">{current.name}</span>
              </>
            ) : (
              <span className="cp-name">{text.choose}</span>
            )}
          </button>
          {invalid && (
            <p id={`${uid}-err`} className="cp-err">
              {text.pick}
            </p>
          )}
          {open && (
            <div className="cp-pop">
              <div className="cp-search">
                <svg viewBox="0 0 16 16" aria-hidden>
                  <circle cx="7" cy="7" r="4.6" />
                  <path d="m10.4 10.4 3.4 3.4" />
                </svg>
                <input
                  ref={search}
                  type="text"
                  role="combobox"
                  aria-label={text.search}
                  placeholder={text.search}
                  aria-expanded
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={flat[active] ? optId(active) : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onSearchKey}
                />
              </div>
              <ul ref={list} id={listId} role="listbox" aria-label={text.choose} className="cp-list">
                {groups.map((g) =>
                  g.items.length ? (
                    <li key={g.label || "hits"} role="presentation">
                      {g.label && (
                        <p className="cp-group" aria-hidden>
                          {g.label}
                        </p>
                      )}
                      <ul role="group" aria-label={g.label || undefined}>
                        {g.items.map((r) => {
                          i += 1;
                          const n = i;
                          return (
                            <li
                              key={`${g.label}-${r.code}`}
                              id={optId(n)}
                              data-i={n}
                              role="option"
                              aria-selected={r.code === value}
                              data-active={n === active || undefined}
                              className="cp-opt"
                              onPointerMove={() => n !== active && setActive(n)}
                              onClick={() => choose(r.code)}
                            >
                              <span className="cp-code" aria-hidden>
                                {r.code}
                              </span>
                              <span className="cp-name">{r.name}</span>
                              {english[r.code] && english[r.code] !== r.name && (
                                <span className="cp-en" lang="en">
                                  {english[r.code]}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ) : null,
                )}
                {!flat.length && (
                  <li role="presentation" className="cp-none">
                    {text.noMatch}
                  </li>
                )}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
