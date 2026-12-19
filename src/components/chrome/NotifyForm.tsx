"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

export type NotifyText = {
  title: string;
  email: string;
  placeholder: string;
  interest: string;
  buzz: string;
  all: string;
  submit: string;
  sending: string;
  note: string;
  ok: string;
  invalid: string;
  failed: string;
  unavailable: string;
};

type State = "idle" | "sending" | "ok" | "invalid" | "failed" | "unavailable";

/**
 * "Notify me": email plus what to hear about. A real <form> that posts to /api/notify, so it
 * works with JS off (the server answers with a redirect to #notify-ok / #notify-error, shown by
 * CSS :target). With JS it posts in place and says how it went, politely, in the buyer's language.
 * A locked card on the wheel can pre-select "Buzz Button" (the `butiii:notify` event).
 */
export function NotifyForm({ locale, text }: { locale: string; text: NotifyText }) {
  const [state, setState] = useState<State>("idle");
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  // Keep the outcome on screen (clear of the phone's sticky quote bar).
  useEffect(() => {
    if (state !== "idle" && state !== "sending") status.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state]);

  useEffect(() => {
    const pick = (e: Event) => {
      const f = form.current;
      if (!f) return;
      const value = (e as CustomEvent<string>).detail;
      const radio = f.querySelector<HTMLInputElement>(`input[name="interest"][value="${value}"]`);
      if (radio) radio.checked = true;
      f.querySelector<HTMLInputElement>('input[name="email"]')?.focus({ preventScroll: true });
    };
    window.addEventListener("butiii:notify", pick);
    return () => window.removeEventListener("butiii:notify", pick);
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    setState("sending");
    try {
      const r = await fetch(f.action, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } });
      const { result } = (await r.json()) as { result: State };
      setState(result === "ok" || result === "invalid" || result === "unavailable" ? result : "failed");
      if (result === "ok") f.reset();
    } catch {
      setState("failed");
    }
  };

  const message = state === "idle" || state === "sending" ? "" : text[state];
  return (
    <form ref={form} className="nf" action="/api/notify" method="post" onSubmit={submit} data-state={state}>
      <p className="eyebrow text-gold-soft nf-title">{text.title}</p>
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot: hidden from people and screen readers; bots fill it. */}
      <div className="nf-hp" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <fieldset className="nf-interest">
        <legend className="sr-only">{text.interest}</legend>
        <label>
          <input type="radio" name="interest" value="buzz" defaultChecked />
          <span>{text.buzz}</span>
        </label>
        <label>
          <input type="radio" name="interest" value="all" />
          <span>{text.all}</span>
        </label>
      </fieldset>
      <div className="nf-row">
        <label className="sr-only" htmlFor="nf-email">
          {text.email}
        </label>
        <input
          id="nf-email"
          className="nf-email"
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="email"
          inputMode="email"
          placeholder={text.placeholder}
          aria-describedby="nf-note"
        />
        <button type="submit" className="btn-gold nf-submit" disabled={state === "sending"}>
          {state === "sending" ? text.sending : text.submit}
        </button>
      </div>
      <p id="nf-note" className="nf-note">
        {text.note}
      </p>
      <p ref={status} className="nf-status" role="status" aria-live="polite" data-tone={state === "ok" ? "ok" : "warn"}>
        {message}
      </p>
      {/* No JS: the server sends the browser back here; :target shows the matching line. */}
      <p id="notify-ok" className="nf-target" data-tone="ok">
        {text.ok}
      </p>
      <p id="notify-error" className="nf-target" data-tone="warn">
        {text.failed}
      </p>
    </form>
  );
}
