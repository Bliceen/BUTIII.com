"use client";

import { useTranslations } from "next-intl";
import { useJourney } from "@/motion/store";
import { FEATURED } from "@/content/products";
import { whatsappHref } from "@/content/company";
import { ScrollLink } from "./ScrollLink";

/**
 * Sticky quote CTA on small screens, with WhatsApp one tap away (the channel most of the
 * main markets' buyers live in). Steps aside once the buyer is at the form.
 */
export function MobileQuoteBar() {
  const t = useTranslations("header");
  const active = useJourney((s) => s.active);
  const atQuote = FEATURED.chapters[active]?.kind === "quote";
  return (
    <aside
      aria-label={t("requestQuote")}
      className={`mobile-cta fixed inset-x-0 bottom-0 z-50 flex gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 sm:hidden ${atQuote ? "translate-y-full" : ""}`}
      inert={atQuote || undefined}
    >
      <ScrollLink to="quote" className="btn-gold min-w-0 flex-1 justify-center">
        {t("requestQuote")}
      </ScrollLink>
      <a className="mq-wa" href={whatsappHref()} target="_blank" rel="noopener noreferrer" aria-label={t("whatsapp")} title={t("whatsapp")}>
        <svg viewBox="0 0 24 24" aria-hidden focusable="false">
          <path d="M4.2 19.8 5.3 16A8 8 0 1 1 8 18.7Z" />
          <path d="M9.2 8.6c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.5 2.4.2.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.2 1.1-.6 1.4-.5.4-1.3.7-2.2.5-2.5-.6-4.6-2.6-5.4-5-.2-.8 0-1.6.4-2.2Z" />
        </svg>
      </a>
    </aside>
  );
}
