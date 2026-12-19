"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { COMPANY, mailHref, whatsappHref } from "@/content/company";

const FACTS = ["species", "hubs", "altitude", "season", "grade", "moq"] as const;

/** "Info": quick facts for a buyer who does not want to scroll the story. */
export function InfoDrawer() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = trigger.current;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <button ref={trigger} type="button" className="chrome-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
        </svg>
        <span className="max-sm:sr-only">{t("header.info")}</span>
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-0 z-[70] bg-ink-950/50 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="info-title"
              className="info-drawer fixed inset-y-0 end-0 z-[71] flex w-[min(26rem,100vw)] flex-col gap-6 overflow-y-auto p-8"
              data-lenis-prevent
              initial={reduce ? { opacity: 0 } : { x: "100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between">
                <h2 id="info-title" className="display text-4xl">
                  {t("info.title")}
                </h2>
                <button ref={close} type="button" className="chrome-btn" onClick={() => setOpen(false)}>
                  {t("info.close")}
                </button>
              </div>
              <dl className="facts">
                {FACTS.map((f) => (
                  <div key={f}>
                    <dt className="eyebrow text-gold-soft">{t(`info.facts.${f}`)}</dt>
                    <dd>{t(`info.facts.${f}Value`)}</dd>
                  </div>
                ))}
              </dl>
              <section className="info-contact" aria-labelledby="info-contact">
                <h3 id="info-contact" className="eyebrow text-gold-soft">
                  {t("info.contact.title")}
                </h3>
                <ul>
                  <li>
                    <span>{t("info.contact.email")}</span>
                    <a href={mailHref()}>{COMPANY.email}</a>
                  </li>
                  <li>
                    <span>{t("info.contact.whatsapp")}</span>
                    <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" dir="ltr">
                      {COMPANY.phone}
                    </a>
                  </li>
                  <li>
                    <span>{t("info.contact.wechat")}</span>
                    <span dir="ltr">{COMPANY.wechat}</span>
                  </li>
                </ul>
              </section>
              <p className="mt-auto text-xs leading-relaxed opacity-60">{t("info.disclaimer")}</p>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
