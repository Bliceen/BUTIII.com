"use client";

import { useEffect, useRef, useState } from "react";
import { COMPANY, mailHref, whatsappHref } from "@/content/company";

export type ContactText = {
  email: string;
  whatsapp: string;
  wechat: string;
  wechatId: string;
  copyId: string;
  wechatHow: string;
  copy: string;
  copied: string;
  copyRequest: string;
  openWechat: string;
  scan: string;
};

/** Copy to the clipboard, with the old selection fallback for browsers without the API. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/** A copy button that says "Copied" for a moment, and says so to screen readers. */
export function CopyButton({ value, label, done, className = "" }: { value: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={`cr-copy ${className}`}
      data-copied={copied || undefined}
      onClick={async () => {
        if (await copyText(value)) {
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setCopied(false), 1800);
        }
      }}
    >
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}

const Icon = {
  email: (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false">
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false">
      <path d="M4.2 19.8 5.3 16A8 8 0 1 1 8 18.7Z" />
      <path d="M9.2 8.6c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.5 2.4.2.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.2 1.1-.6 1.4-.5.4-1.3.7-2.2.5-2.5-.6-4.6-2.6-5.4-5-.2-.8 0-1.6.4-2.2Z" />
    </svg>
  ),
  wechat: (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false">
      <path d="M9.5 4.5C5.9 4.5 3 6.9 3 9.9c0 1.7.9 3.2 2.4 4.2L4.9 16l2.2-1.1c.7.2 1.5.3 2.3.3" />
      <path d="M15 9.5c3.3 0 6 2.2 6 4.9 0 1.4-.7 2.6-1.9 3.5l.4 1.6-1.9-.9c-.8.3-1.7.4-2.6.4-3.3 0-6-2.2-6-4.9s2.7-4.6 6-4.6Z" />
      <circle cx="7.2" cy="8.6" r=".6" />
      <circle cx="11.6" cy="8.6" r=".6" />
      <circle cx="13.2" cy="13.6" r=".5" />
      <circle cx="16.8" cy="13.6" r=".5" />
    </svg>
  ),
};

/**
 * The three direct lines to the BUTIII desk: email, WhatsApp, WeChat. Beside the form they
 * open a blank conversation; after a request they carry it (`subject`/`body` prefilled), so the
 * buyer can send the same request on the channel they live in. Plain links: they work with JS
 * off; WeChat (which has no web link to a person) opens in place with the ID to copy.
 */
export function ContactRoutes({
  text,
  subject,
  body,
  qr,
  variant = "aside",
}: {
  text: ContactText;
  subject?: string;
  body?: string;
  /** Server-made SVG of the WhatsApp QR, for desktops (scan with the phone). */
  qr?: string;
  variant?: "aside" | "receipt";
}) {
  return (
    <ul className="cr" data-variant={variant}>
      <li>
        <a className="cr-route" href={mailHref(subject, body)}>
          <span className="cr-icon">{Icon.email}</span>
          <span className="cr-text">
            <span className="cr-name">{text.email}</span>
            <span className="cr-value">
              {/* Long address: let it break after the @, never mid-word. */}
              {COMPANY.email.split("@")[0]}@<wbr />
              {COMPANY.email.split("@")[1]}
            </span>
          </span>
        </a>
      </li>
      <li className="cr-wa">
        <a className="cr-route" href={whatsappHref(body)} target="_blank" rel="noopener noreferrer">
          <span className="cr-icon">{Icon.whatsapp}</span>
          <span className="cr-text">
            <span className="cr-name">{text.whatsapp}</span>
            <span className="cr-value" dir="ltr">
              {COMPANY.phone}
            </span>
          </span>
        </a>
        {qr && (
          <figure className="cr-qr">
            <span dangerouslySetInnerHTML={{ __html: qr }} />
            <figcaption>{text.scan}</figcaption>
          </figure>
        )}
      </li>
      <li>
        <details className="cr-wechat">
          <summary className="cr-route">
            <span className="cr-icon">{Icon.wechat}</span>
            <span className="cr-text">
              <span className="cr-name">{text.wechat}</span>
              <span className="cr-value" dir="ltr">
                {COMPANY.wechat}
              </span>
            </span>
            <span className="cr-chev" aria-hidden />
          </summary>
          <div className="cr-wechat-body">
            <p>{text.wechatHow}</p>
            <p className="cr-actions">
              <CopyButton value={COMPANY.wechat.replace(/\s/g, "")} label={text.copyId} done={text.copied} />
              {body && <CopyButton value={body} label={text.copyRequest} done={text.copied} />}
              <a className="cr-copy cr-open" href="weixin://">
                {text.openWechat}
              </a>
            </p>
          </div>
        </details>
      </li>
    </ul>
  );
}
