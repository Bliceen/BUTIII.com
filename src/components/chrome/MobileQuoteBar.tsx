"use client";

import { useTranslations } from "next-intl";
import { useJourney } from "@/motion/store";
import { FEATURED } from "@/content/products";
import { ScrollLink } from "./ScrollLink";

/** Sticky quote CTA on small screens; steps aside once the buyer is at the form. */
export function MobileQuoteBar() {
  const t = useTranslations("header");
  const active = useJourney((s) => s.active);
  const atQuote = FEATURED.chapters[active]?.kind === "quote";
  return (
    <div className={`mobile-cta fixed inset-x-0 bottom-0 z-50 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 sm:hidden ${atQuote ? "translate-y-full" : ""}`}>
      <ScrollLink to="quote" className="btn-gold w-full justify-center">
        {t("requestQuote")}
      </ScrollLink>
    </div>
  );
}
