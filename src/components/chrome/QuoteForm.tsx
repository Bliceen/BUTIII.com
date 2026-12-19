"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { INTENT_EVENT, readIntent, setIntent, type Intent } from "@/lib/rfq";
import { TERMS } from "@/content/company";
import type { Region } from "@/content/regions";
import { DepotButton, type DepotPhase } from "@/components/ui/DepotButton";
import { ContactRoutes, CopyButton, type ContactText } from "./ContactRoutes";
import { CountryPicker } from "./CountryPicker";

export type RfqText = {
  sheet: string;
  optional: string;
  stepOf: string;
  steps: { product: string; delivery: string; contact: string; review: string };
  grade: string;
  quantity: string;
  unit: string;
  qtyHint: string;
  qtyMin: string;
  quick: string;
  extras: string;
  extraNames: { packing: string; documents: string };
  country: string;
  choose: string;
  mainMarkets: string;
  allRegions: string;
  searchCountry: string;
  noMatch: string;
  pickCountry: string;
  city: string;
  air: string;
  airNote: string;
  incoterm: string;
  advise: string;
  incotermHint: string;
  incoterms: Record<(typeof INCOTERM_CHOICES)[number], string>;
  needBy: string;
  needByHint: string;
  name: string;
  company: string;
  email: string;
  emailPlaceholder: string;
  phone: string;
  phoneNeeded: string;
  channel: string;
  channels: { email: string; whatsapp: string; wechat: string };
  web: string;
  message: string;
  messagePlaceholder: string;
  back: string;
  next: string;
  submit: string;
  sending: string;
  sent: string;
  reviewTitle: string;
  edit: string;
  privacy: string;
  privacyLink: string;
  invalid: string;
  ok: {
    title: string;
    body: string;
    bodyChat: string;
    ref: string;
    next: string;
    steps: { check: string; quote: string; ship: string };
    faster: string;
    again: string;
  };
  direct: { title: string; body: string };
  failed: { title: string; body: string; retry: string };
  noJs: { ok: string; invalid: string; direct: string };
  msg: { hello: string; subject: string };
  contact: ContactText;
};

export type GradeOption = { id: "aPlus" | "a" | "sample"; name: string; note: string };

type Outcome = { kind: "ok" | "direct" | "failed"; ref: string; email: string; channel: string; rows: [string, string][] };

const STEPS = ["product", "delivery", "contact", "review"] as const;
/** Air-freight terms (Incoterms® 2020 rules for any mode); "advise" lets BUTIII suggest one. */
const INCOTERM_CHOICES = ["advise", "EXW", "FCA", "CPT", "CIP", "DAP"] as const;
const DRAFT = "butiii.rfq.draft";
/** Which step holds each field, to send the buyer back to the one the server questioned. */
const FIELD_STEP: Record<string, number> = { quantity: 0, country: 1, needBy: 1, name: 2, company: 2, email: 2, phone: 2 };
const QUICK = [
  [5, "g"],
  [25, "g"],
  [100, "g"],
  [500, "g"],
  [1, "kg"],
] as const;

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

/**
 * The request for quotation: a paper "sheet" in four steps (product, delivery, contact,
 * review) that ends with the owner's delivery-van send button.
 *
 * Progressive: the server renders one complete <form> posting to /api/quote, every field
 * visible and labelled, so it works with JS off (the answer comes back as #quote-ok,
 * #quote-invalid or #quote-direct). With JS it becomes the stepped sheet, keeps a draft in
 * sessionStorage, takes the buyer's pick from the grade cards, and, once sent, turns into the
 * receipt: reference number, what happens next, and the same request ready for WhatsApp,
 * WeChat or email. If the server cannot pass the request on, the buyer is told plainly and the
 * receipt offers those direct routes instead, so no request is ever lost.
 */
export function QuoteForm({
  locale,
  text,
  grades,
  regions,
}: {
  locale: string;
  text: RfqText;
  grades: GradeOption[];
  regions: { top: Region[]; rest: Region[] };
}) {
  const form = useRef<HTMLFormElement>(null);
  const heads = useRef<(HTMLElement | null)[]>([]);
  const receipt = useRef<HTMLHeadingElement>(null);
  const driven = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [unit, setUnit] = useState<"g" | "kg">("g");
  const [channel, setChannel] = useState<"email" | "whatsapp" | "wechat">("email");
  const [phase, setPhase] = useState<DepotPhase>("idle");
  const [rows, setRows] = useState<[string, string][]>([]);
  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [today, setToday] = useState<string>();

  const field = useCallback(<E extends Element = HTMLInputElement>(name: string) => form.current?.querySelector<E>(`[name="${name}"]`) ?? null, []);

  /** The request as label/value rows, for the review step, the receipt and the chat messages. */
  const summarise = useCallback((): [string, string][] => {
    const f = form.current;
    if (!f) return [];
    const d = new FormData(f);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const countryName = [...regions.top, ...regions.rest].find((r) => r.code === v("country"))?.name ?? v("country");
    const grade = grades.find((g) => g.id === v("grade"));
    const extras = d.getAll("extras").map((x) => text.extraNames[x as "packing" | "documents"]);
    const ch = v("channel") as keyof typeof text.channels;
    const list: [string, string][] = [
      [text.grade, grade ? `${grade.name} · ${grade.note}` : ""],
      [text.quantity, v("quantity") ? `${v("quantity")} ${v("unit")}` : ""],
      [text.extras, extras.join(", ")],
      [text.country, [countryName, v("city")].filter(Boolean).join(", ")],
      [text.incoterm, v("incoterm") === "advise" ? text.advise : v("incoterm") ? `${v("incoterm")} · ${text.incoterms[v("incoterm") as "EXW"] ?? ""}` : ""],
      [text.needBy, v("needBy")],
      [text.company, v("company")],
      [text.name, v("name")],
      [text.email, v("email")],
      [text.phone, v("phone")],
      [text.channel, text.channels[ch] ?? ""],
      [text.web, v("web")],
      [text.message, v("message")],
    ];
    return list.filter(([, value]) => value);
  }, [grades, regions, text]);

  // Apply what the buyer picked on a grade card ("Request A+", "Order a sample"...).
  const applyIntent = useCallback(
    (intent: Intent | null) => {
      if (!intent) return;
      if (intent === "packing" || intent === "documents") {
        const box = form.current?.querySelector<HTMLInputElement>(`input[name="extras"][value="${intent}"]`);
        if (box) box.checked = true;
      } else {
        const radio = form.current?.querySelector<HTMLInputElement>(`input[name="grade"][value="${intent}"]`);
        if (radio) radio.checked = true;
        const qty = field("quantity");
        if (intent === "sample" && qty && !qty.value) {
          qty.value = String(TERMS.moqGrams);
          setUnit("g");
          const g = form.current?.querySelector<HTMLInputElement>('input[name="unit"][value="g"]');
          if (g) g.checked = true;
        }
      }
      const hidden = field("intent");
      if (hidden) hidden.value = intent;
    },
    [field],
  );

  // Hydrated: become the stepped sheet, restore a draft, take the buyer's pick.
  useEffect(() => {
    const f = form.current;
    if (!f) return;
    let draft: [string, string][] = [];
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "[]");
    } catch {
      /* none */
    }
    if (draft.length) {
      for (const el of f.querySelectorAll<HTMLInputElement>("input[type=checkbox][name]")) el.checked = false;
      for (const [k, v] of draft) {
        const els = f.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${k}"]`);
        for (const el of els) {
          if (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox")) {
            if (el.value === v) el.checked = true;
          } else el.value = v;
        }
      }
      // Let enhanced controls (the destination picker) show what the draft restored.
      for (const el of f.querySelectorAll("select")) el.dispatchEvent(new Event("change"));
    } else applyIntent(readIntent());
    const pickedUnit = f.querySelector<HTMLInputElement>('input[name="unit"]:checked')?.value;
    const pickedChannel = f.querySelector<HTMLInputElement>('input[name="channel"]:checked')?.value;
    const d = new Date();
    // Synchronising with the browser after hydration: draft, local date, then the stepped mode.
    if (pickedUnit === "kg") setUnit("kg");
    if (pickedChannel === "whatsapp" || pickedChannel === "wechat") setChannel(pickedChannel);
    // Earliest sensible "needed by": dispatch is within the lead time of confirmation.
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60_000 + TERMS.leadDays * 86_400_000).toISOString().slice(0, 10));
    setReady(true);

    const onIntent = (e: Event) => {
      applyIntent((e as CustomEvent<Intent | null>).detail);
      setStep(0);
    };
    window.addEventListener(INTENT_EVENT, onIntent);
    return () => window.removeEventListener(INTENT_EVENT, onIntent);
  }, [applyIntent]);

  // The quantity's floor follows the unit, and says it in the buyer's language.
  useEffect(() => {
    const qty = field("quantity");
    if (!qty) return;
    const check = () => {
      const n = Number(qty.value);
      const grams = unit === "kg" ? n * 1000 : n;
      qty.setCustomValidity(qty.value && grams < TERMS.moqGrams ? text.qtyMin : "");
    };
    check();
    qty.addEventListener("input", check);
    return () => qty.removeEventListener("input", check);
  }, [unit, field, text.qtyMin]);

  const saveDraft = () => {
    const f = form.current;
    if (!f || outcome) return;
    const entries = [...new FormData(f).entries()].filter(([k]) => k !== "website" && k !== "locale").map(([k, v]) => [k, String(v)]);
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify(entries));
    } catch {
      /* private mode */
    }
  };

  const focusStep = (i: number) => requestAnimationFrame(() => heads.current[i]?.focus({ preventScroll: true }));

  /** Every control in a step valid? If not, point at the first one that is not. */
  const validStep = (i: number) => {
    const set = form.current?.querySelector(`[data-step="${i}"]`);
    if (!set) return true;
    for (const el of set.querySelectorAll<HTMLInputElement>("input, select, textarea")) {
      if (!el.checkValidity()) {
        // A select dressed as the paper picker: the picker shows the message and takes focus.
        const proxy = el.dataset.proxy ? document.getElementById(el.dataset.proxy) : null;
        if (proxy) proxy.focus();
        else {
          el.reportValidity();
          el.focus();
        }
        return false;
      }
    }
    return true;
  };

  const go = (i: number) => {
    if (i > step) {
      for (let s = step; s < i; s++) if (!validStep(s)) return setStep(s);
    }
    if (i === 3) setRows(summarise());
    setError("");
    setStep(i);
    focusStep(i);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase === "running") return;
    const f = e.currentTarget;
    for (let s = 0; s < 3; s++) {
      if (!validStep(s)) {
        setStep(s);
        return;
      }
    }
    const summary = summarise();
    const data = new FormData(f);
    setError("");
    setPhase("running");
    const vanGone = new Promise<void>((resolve) => (driven.current = resolve));
    let answer: { result?: string; ref?: string; invalid?: string[] } = {};
    try {
      const r = await fetch(f.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      answer = await r.json();
    } catch {
      answer = { result: "failed" };
    }
    const base = { email: String(data.get("email") ?? ""), channel: String(data.get("channel") ?? "email"), rows: summary };
    if (answer.result === "ok") {
      await vanGone;
      setPhase("done");
      try {
        sessionStorage.removeItem(DRAFT);
      } catch {
        /* fine */
      }
      setIntent(null); // the "You are asking about" chip has done its job
      window.setTimeout(() => {
        setOutcome({ kind: "ok", ref: answer.ref ?? "", ...base });
        requestAnimationFrame(() => receipt.current?.focus());
      }, 1100);
      return;
    }
    setPhase("idle");
    if (answer.result === "invalid") {
      const back = Math.min(...(answer.invalid ?? []).map((k) => FIELD_STEP[k] ?? 0), 2);
      setError(text.invalid);
      setStep(back);
      focusStep(back);
      return;
    }
    // Not passed on (inbox not configured, or the network failed): the direct routes, prefilled.
    setOutcome({ kind: answer.result === "unavailable" ? "direct" : "failed", ref: answer.ref ?? "", ...base });
    requestAnimationFrame(() => receipt.current?.focus());
  };

  const restart = () => {
    form.current?.reset();
    setUnit("g");
    setChannel("email");
    setOutcome(null);
    setPhase("idle");
    setStep(0);
    focusStep(0);
  };

  const retry = () => {
    setOutcome(null);
    setStep(3);
    focusStep(3);
  };

  const chat = outcome
    ? [text.msg.hello, ...(outcome.ref ? [`${text.ok.ref}: ${outcome.ref}`] : []), "", ...outcome.rows.map(([k, v]) => `${k}: ${v}`)].join("\n")
    : "";
  const company = outcome?.rows.find(([k]) => k === text.company)?.[1] ?? "";
  const mailSubject = outcome ? [text.msg.subject, outcome.ref, company].filter(Boolean).join(" · ") : undefined;
  const channelName = outcome ? text.channels[outcome.channel as keyof typeof text.channels] : "";
  const total = STEPS.length;

  return (
    <div className="qf-wrap" data-outcome={outcome?.kind}>
      <form
        ref={form}
        className="qf"
        action="/api/quote"
        method="post"
        onSubmit={submit}
        onInput={saveDraft}
        onChange={saveDraft}
        data-ready={ready || undefined}
        data-step={step}
        hidden={!!outcome}
        aria-labelledby="qf-sheet"
      >
        <header className="qf-head">
          <p id="qf-sheet" className="qf-sheet">
            {text.sheet}
          </p>
          <p className="qf-count" aria-live="polite">
            {ready ? fill(text.stepOf, { n: step + 1, total }) : ""}
          </p>
        </header>

        {/* The step rail: done steps can be revisited; later ones open via Continue. */}
        <ol className="qf-rail">
          {STEPS.map((s, i) => (
            <li key={s} data-state={i < step ? "done" : i === step ? "on" : "todo"}>
              <button type="button" onClick={() => i < step && go(i)} disabled={i > step} aria-current={i === step ? "step" : undefined}>
                <span className="qf-dot" aria-hidden>
                  {i + 1}
                </span>
                <span className="qf-rail-name">{text.steps[s]}</span>
              </button>
            </li>
          ))}
        </ol>

        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="intent" defaultValue="" />
        {/* Honeypot: hidden from people and screen readers; bots fill it. */}
        <div className="nf-hp" aria-hidden>
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {error && (
          <p className="qf-error" role="alert">
            {error}
          </p>
        )}

        {/* 1. Product */}
        <fieldset className="qf-step" data-step={0} data-on={step === 0 || undefined}>
          <legend ref={(el) => void (heads.current[0] = el)} tabIndex={-1} className="qf-legend">
            <span aria-hidden>01</span> {text.steps.product}
          </legend>
          <div className="qf-field" role="radiogroup" aria-label={text.grade}>
            <span className="qf-label">{text.grade}</span>
            <div className="qf-grades">
              {grades.map((g, i) => (
                <label key={g.id} className="qf-grade">
                  <input type="radio" name="grade" value={g.id} defaultChecked={i === 0} />
                  <span className="qf-grade-name">{g.name}</span>
                  <span className="qf-grade-note">{g.note}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="qf-field">
            <label className="qf-label" htmlFor="qf-qty">
              {text.quantity}
            </label>
            <div className="qf-qty">
              <input
                id="qf-qty"
                name="quantity"
                type="number"
                inputMode="decimal"
                required
                min={unit === "kg" ? TERMS.moqGrams / 1000 : TERMS.moqGrams}
                max={unit === "kg" ? 1000 : 1_000_000}
                step="any"
                aria-describedby="qf-qty-hint"
              />
              <fieldset className="qf-units">
                <legend className="sr-only">{text.unit}</legend>
                {(["g", "kg"] as const).map((u) => (
                  <label key={u}>
                    <input type="radio" name="unit" value={u} defaultChecked={u === "g"} onChange={() => setUnit(u)} />
                    <span>{u}</span>
                  </label>
                ))}
              </fieldset>
            </div>
            <p className="qf-quick">
              <span className="sr-only">{text.quick}</span>
              {QUICK.map(([n, u]) => (
                <button
                  key={`${n}${u}`}
                  type="button"
                  onClick={() => {
                    const qty = field("quantity");
                    const radio = form.current?.querySelector<HTMLInputElement>(`input[name="unit"][value="${u}"]`);
                    if (qty) qty.value = String(n);
                    if (radio) radio.checked = true;
                    setUnit(u);
                    saveDraft();
                  }}
                >
                  {n} {u}
                </button>
              ))}
            </p>
            <p id="qf-qty-hint" className="qf-hint">
              {text.qtyHint}
            </p>
          </div>
          <fieldset className="qf-field qf-extras">
            <legend className="qf-label">
              {text.extras} <em>{text.optional}</em>
            </legend>
            {(["packing", "documents"] as const).map((x) => (
              <label key={x} className="qf-check">
                <input type="checkbox" name="extras" value={x} />
                <span>{text.extraNames[x]}</span>
              </label>
            ))}
          </fieldset>
          <div className="qf-nav">
            <button type="button" className="btn-gold" onClick={() => go(1)}>
              {text.next}
            </button>
          </div>
        </fieldset>

        {/* 2. Delivery */}
        <fieldset className="qf-step" data-step={1} data-on={step === 1 || undefined}>
          <legend ref={(el) => void (heads.current[1] = el)} tabIndex={-1} className="qf-legend">
            <span aria-hidden>02</span> {text.steps.delivery}
          </legend>
          <div className="qf-grid">
            <div className="qf-field">
              <label className="qf-label" htmlFor="qf-country">
                {text.country}
              </label>
              <CountryPicker
                id="qf-country"
                name="country"
                regions={regions}
                text={{
                  choose: text.choose,
                  mainMarkets: text.mainMarkets,
                  allRegions: text.allRegions,
                  search: text.searchCountry,
                  noMatch: text.noMatch,
                  pick: text.pickCountry,
                }}
              />
            </div>
            <div className="qf-field">
              <label className="qf-label" htmlFor="qf-city">
                {text.city} <em>{text.optional}</em>
              </label>
              <input id="qf-city" name="city" type="text" placeholder=" " maxLength={120} autoComplete="address-level2" />
            </div>
            <div className="qf-field">
              <label className="qf-label" htmlFor="qf-date">
                {text.needBy} <em>{text.optional}</em>
              </label>
              <input id="qf-date" name="needBy" type="date" min={today} aria-describedby="qf-date-hint" />
              <p id="qf-date-hint" className="qf-hint">
                {fill(text.needByHint, { days: TERMS.leadDays })}
              </p>
            </div>
          </div>
          <fieldset className="qf-field qf-inco" aria-describedby="qf-inco-hint">
            <legend className="qf-label">
              {text.incoterm} <em>{text.optional}</em>
            </legend>
            <p className="qf-air">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M21 15.5v-1.6l-8-5V3.6a1.6 1.6 0 0 0-3.2 0v5.3l-8 5v1.6l8-2.4v4.6l-2.2 1.6v1.3L11.4 20l3.8 1.1v-1.3L13 18.2v-4.6z" />
              </svg>
              <span>
                <strong>{text.air}</strong> {text.airNote}
              </span>
            </p>
            <div className="qf-incos">
              {INCOTERM_CHOICES.map((x) => (
                <label key={x} className="qf-inco-opt" data-wide={x === "advise" || undefined}>
                  <input type="radio" name="incoterm" value={x} defaultChecked={x === "advise"} />
                  <span className="qf-inco-code">{x === "advise" ? text.advise : x}</span>
                  <span className="qf-inco-desc">{text.incoterms[x]}</span>
                </label>
              ))}
            </div>
            <p id="qf-inco-hint" className="qf-hint">
              {text.incotermHint}
            </p>
          </fieldset>
          <div className="qf-nav">
            <button type="button" className="qf-back" onClick={() => go(0)}>
              {text.back}
            </button>
            <button type="button" className="btn-gold" onClick={() => go(2)}>
              {text.next}
            </button>
          </div>
        </fieldset>

        {/* 3. Contact */}
        <fieldset className="qf-step" data-step={2} data-on={step === 2 || undefined}>
          <legend ref={(el) => void (heads.current[2] = el)} tabIndex={-1} className="qf-legend">
            <span aria-hidden>03</span> {text.steps.contact}
          </legend>
          <div className="qf-grid">
            <div className="qf-field">
              <label className="qf-label" htmlFor="qf-name">
                {text.name}
              </label>
              <input id="qf-name" name="name" type="text" placeholder=" " required maxLength={120} autoComplete="name" />
            </div>
            <div className="qf-field">
              <label className="qf-label" htmlFor="qf-company">
                {text.company}
              </label>
              <input id="qf-company" name="company" type="text" placeholder=" " required maxLength={160} autoComplete="organization" />
            </div>
            <div className="qf-field">
              <label className="qf-label" htmlFor="qf-email">
                {text.email}
              </label>
              <input
                id="qf-email"
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                inputMode="email"
                placeholder={text.emailPlaceholder}
              />
            </div>
            <div className="qf-field">
              <label className="qf-label" htmlFor="qf-web">
                {text.web} <em>{text.optional}</em>
              </label>
              <input id="qf-web" name="web" type="text" placeholder=" " maxLength={200} autoComplete="url" inputMode="url" />
            </div>
          </div>
          <fieldset className="qf-field qf-channel">
            <legend className="qf-label">{text.channel}</legend>
            <div className="qf-seg">
              {(["email", "whatsapp", "wechat"] as const).map((c) => (
                <label key={c}>
                  <input type="radio" name="channel" value={c} defaultChecked={c === "email"} onChange={() => setChannel(c)} />
                  <span>{text.channels[c]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="qf-field">
            <label className="qf-label" htmlFor="qf-phone">
              {text.phone} {channel === "email" && <em>{text.optional}</em>}
            </label>
            <input
              id="qf-phone"
              name="phone"
              placeholder=" "
              type="text"
              maxLength={60}
              autoComplete="tel"
              required={channel !== "email"}
              minLength={channel !== "email" ? 4 : undefined}
              aria-describedby={channel !== "email" ? "qf-phone-hint" : undefined}
            />
            {channel !== "email" && (
              <p id="qf-phone-hint" className="qf-hint">
                {fill(text.phoneNeeded, { channel: text.channels[channel] })}
              </p>
            )}
          </div>
          <div className="qf-field">
            <label className="qf-label" htmlFor="qf-msg">
              {text.message} <em>{text.optional}</em>
            </label>
            <textarea id="qf-msg" name="message" rows={3} maxLength={2000} placeholder={text.messagePlaceholder} />
          </div>
          <div className="qf-nav">
            <button type="button" className="qf-back" onClick={() => go(1)}>
              {text.back}
            </button>
            <button type="button" className="btn-gold" onClick={() => go(3)}>
              {text.next}
            </button>
          </div>
        </fieldset>

        {/* 4. Review (needs JS to read the form back; without JS the send row follows step 3). */}
        <section className="qf-step qf-review" data-step={3} data-on={step === 3 || undefined} aria-labelledby="qf-review-title">
          <h3 id="qf-review-title" ref={(el) => void (heads.current[3] = el)} tabIndex={-1} className="qf-legend">
            <span aria-hidden>04</span> {text.reviewTitle}
          </h3>
          <dl className="qf-summary">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="qf-back" onClick={() => go(0)}>
            {text.edit}
          </button>
        </section>

        <div className="qf-send">
          <p className="qf-privacy">
            {text.privacy}{" "}
            <a href={`/${locale}/privacy`} target="_blank" rel="noopener">
              {text.privacyLink}
            </a>
          </p>
          <DepotButton phase={phase} label={text.submit} busyLabel={text.sending} doneLabel={text.sent} onDriven={() => driven.current()} />
          <p className="sr-only" role="status" aria-live="polite">
            {phase === "running" ? text.sending : phase === "done" ? text.sent : ""}
          </p>
        </div>

        {/* No JS: the server sends the browser back here; :target shows the matching line. */}
        <p id="quote-ok" className="qf-target" data-tone="ok">
          {text.noJs.ok}
        </p>
        <p id="quote-invalid" className="qf-target" data-tone="warn">
          {text.noJs.invalid}
        </p>
        <p id="quote-direct" className="qf-target" data-tone="warn">
          {text.noJs.direct}
        </p>
      </form>

      {outcome && (
        <section className="qr" data-kind={outcome.kind} aria-labelledby="qr-title">
          <span className="qr-seal" aria-hidden>
            <svg viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="21" pathLength={1} />
              {outcome.kind === "ok" ? <path d="M14.5 24.8 21 31l12.5-13" pathLength={1} /> : <path d="M24 13v14M24 33.5v.5" pathLength={1} />}
            </svg>
          </span>
          <h3 id="qr-title" ref={receipt} tabIndex={-1} className="qr-title display">
            {outcome.kind === "ok" ? text.ok.title : outcome.kind === "direct" ? text.direct.title : text.failed.title}
          </h3>
          <p className="qr-body">
            {outcome.kind === "ok"
              ? outcome.channel === "email"
                ? fill(text.ok.body, { email: outcome.email, days: TERMS.replyDays })
                : fill(text.ok.bodyChat, { channel: channelName, days: TERMS.replyDays })
              : outcome.kind === "direct"
                ? text.direct.body
                : text.failed.body}
          </p>
          {outcome.ref && (
            <p className="qr-ref">
              <span className="eyebrow">{text.ok.ref}</span>
              <strong dir="ltr">{outcome.ref}</strong>
              <CopyButton value={outcome.ref} label={text.contact.copy} done={text.contact.copied} />
            </p>
          )}
          {outcome.kind === "ok" && (
            <>
              <p className="eyebrow qr-next">{text.ok.next}</p>
              <ol className="qr-steps">
                <li>{text.ok.steps.check}</li>
                <li>{fill(text.ok.steps.quote, { days: TERMS.replyDays })}</li>
                <li>{fill(text.ok.steps.ship, { pct: TERMS.advancePct, days: TERMS.leadDays })}</li>
              </ol>
            </>
          )}
          {outcome.kind === "ok" && <p className="eyebrow qr-faster">{text.ok.faster}</p>}
          <ContactRoutes text={text.contact} subject={mailSubject} body={chat} variant="receipt" />
          <p className="qr-again">
            {outcome.kind === "failed" && (
              <button type="button" className="btn-gold" onClick={retry}>
                {text.failed.retry}
              </button>
            )}
            <button type="button" className="qf-back" onClick={restart}>
              {text.ok.again}
            </button>
          </p>
        </section>
      )}
    </div>
  );
}
