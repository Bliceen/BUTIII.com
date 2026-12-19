import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { COMPANY, SOCIAL, mailHref, telHref, whatsappHref } from "@/content/company";
import { FEATURED } from "@/content/products";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ScrollLink } from "./ScrollLink";
import { CopyButton } from "./ContactRoutes";

/** Cached so prerendering stays deterministic; refreshed on each build. */
async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

/** Chapters worth a footer link, in reading order. */
const EXPLORE = ["hubs", "anatomy", "grades", "sourcing", "trust", "faq", "quote"] as const;

/** Simple marks for the social row (drawn here, no third-party scripts or fonts). */
const ICONS: Record<(typeof SOCIAL)[number]["id"], ReactNode> = {
  facebook: <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.3" cy="6.7" r="1.1" />
    </>
  ),
  linkedin: (
    <path d="M6.9 8.8H3.8V20h3.1zM5.3 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6M20.2 13.6c0-3-1.6-5-4.3-5-1.4 0-2.4.8-2.8 1.5V8.8H10V20h3.1v-5.6c0-1.5.3-2.9 2.1-2.9s1.9 1.6 1.9 3V20h3.1z" />
  ),
  youtube: (
    <path d="M21.2 7.6a2.6 2.6 0 0 0-1.8-1.8C17.8 5.4 12 5.4 12 5.4s-5.8 0-7.4.4a2.6 2.6 0 0 0-1.8 1.8C2.4 9.2 2.4 12 2.4 12s0 2.8.4 4.4a2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.4.4 7.4.4s5.8 0 7.4-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.4.4-4.4s0-2.8-.4-4.4M10.1 15V9l5 3z" />
  ),
  tiktok: (
    <path d="M16.6 3.5h-3v11.3a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.2a5.7 5.7 0 1 0 4.8 5.6V9.1a7 7 0 0 0 4 1.3V7.3a4 4 0 0 1-4-3.8" />
  ),
};

/**
 * The close of every page: the brand and a short line, the chapters, the contact routes and
 * head office, the company and legal pages, the language switcher, then the trade disclaimer.
 * A large BUTIII wordmark rises letter by letter as the footer comes into view (CSS scroll
 * timeline; static where unsupported or with reduced motion).
 *
 * On the journey page the chapter links glide (ScrollLink); on the legal pages they lead home.
 */
export async function Footer({ home = true }: { home?: boolean }) {
  const t = await getTranslations();
  const p = await getTranslations(FEATURED.messages);
  const locale = await getLocale();
  const year = await copyrightYear();
  const chapter = (id: string, label: ReactNode, className?: string) =>
    home ? (
      <ScrollLink to={id} className={className}>
        {label}
      </ScrollLink>
    ) : (
      <a href={`/${locale}#${id}`} className={className}>
        {label}
      </a>
    );

  return (
    <footer className="ft relative z-10" aria-labelledby="ft-title">
      <h2 id="ft-title" className="sr-only">
        BUTIII
      </h2>
      <div className="ft-inner px-[max(1.25rem,4vw)]">
        <div className="ft-brand">
          <a href={`/${locale}`} className="ft-lockup" aria-label={t("header.home")}>
            <img src="/brand/lockup-gold.webp" alt="BUTIII" width={900} height={772} loading="lazy" />
          </a>
          <p className="display ft-tagline">{t("footer.tagline")}</p>
          <p className="ft-about">{t("footer.about")}</p>
          <div className="ft-social">
            <p className="ft-h">{t("footer.social")}</p>
            <ul>
              {SOCIAL.map((s) => (
                <li key={s.id}>
                  {s.href ? (
                    <a href={s.href} target="_blank" rel="noopener me" aria-label={s.name} className="ft-icon">
                      <svg viewBox="0 0 24 24" aria-hidden>
                        {ICONS[s.id]}
                      </svg>
                    </a>
                  ) : (
                    <span className="ft-icon" data-soon role="img" aria-label={t("footer.soon", { name: s.name })} title={t("footer.soon", { name: s.name })}>
                      <svg viewBox="0 0 24 24" aria-hidden>
                        {ICONS[s.id]}
                      </svg>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <nav className="ft-col ft-explore" aria-labelledby="ft-explore">
          <h3 id="ft-explore" className="ft-h">
            {t("footer.explore")}
          </h3>
          <ul>
            {EXPLORE.map((id) => (
              <li key={id}>{chapter(id, p(`chapters.${id}.nav`), "ft-link")}</li>
            ))}
          </ul>
        </nav>

        <div className="ft-col">
          <h3 className="ft-h">{t("footer.contact")}</h3>
          <dl className="ft-contact">
            <div>
              <dt>{t("rfq.contact.email")}</dt>
              <dd>
                <a href={mailHref()} className="ft-link" dir="ltr">
                  {COMPANY.email.replace("@", "@\u200b")}
                </a>
              </dd>
            </div>
            <div>
              <dt>{t("footer.phone")}</dt>
              <dd className="ft-phone">
                <a href={telHref} className="ft-link" dir="ltr">
                  {COMPANY.phone}
                </a>
                <a href={whatsappHref()} target="_blank" rel="noopener" className="ft-wa" aria-label={t("rfq.contact.whatsapp")}>
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2m0 1.6a7.2 7.2 0 1 1-3.7 13.4l-.3-.2-2.6.7.7-2.5-.2-.3A7.2 7.2 0 0 1 12 4.8m-2.6 3.3c-.2 0-.5 0-.7.3-.3.3-1 .9-1 2.2s1 2.6 1.1 2.8c.1.2 2 3.1 4.9 4.2 2.4 1 2.9.8 3.4.7.5 0 1.7-.7 1.9-1.4s.2-1.2.2-1.4l-.5-.3-1.8-.9c-.3-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1-.3-.2-1.1-.4-2.1-1.3a8 8 0 0 1-1.5-1.8c-.1-.3 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-2c-.2-.5-.4-.4-.6-.4z" />
                  </svg>
                </a>
              </dd>
            </div>
            <div>
              <dt>{t("rfq.contact.wechat")}</dt>
              <dd className="ft-phone">
                <span dir="ltr">{COMPANY.wechat}</span>
                <CopyButton value={COMPANY.wechat} label={t("rfq.contact.copy")} done={t("rfq.contact.copied")} className="ft-copy" />
              </dd>
            </div>
            <div>
              <dt>{t("footer.headOffice")}</dt>
              <dd>
                <address>{t("footer.address")}</address>
              </dd>
            </div>
          </dl>
        </div>

        <div className="ft-col">
          <h3 className="ft-h">{t("footer.company")}</h3>
          <p className="ft-legal-name">
            {COMPANY.legalName}
            {COMPANY.registrationNo && <span className="ft-reg">{COMPANY.registrationNo}</span>}
          </p>
          <ul>
            <li>
              <a href={`/${locale}/privacy`} className="ft-link">
                {t("footer.privacy")}
              </a>
            </li>
            <li>
              <a href={`/${locale}/terms`} className="ft-link">
                {t("footer.terms")}
              </a>
            </li>
          </ul>
          <div className="ft-lang">
            <p className="ft-h">{t("footer.language")}</p>
            <LanguageSwitcher placement="footer" />
          </div>
        </div>
      </div>

      <div className="ft-base px-[max(1.25rem,4vw)]">
        <p className="ft-disclaimer">{t("footer.disclaimer")}</p>
        <div className="ft-row">
          <p>{t("footer.rights", { year })}</p>
          {home ? (
            <ScrollLink to="content" className="ft-top">
              {t("footer.top")}
              <span aria-hidden>↑</span>
            </ScrollLink>
          ) : (
            <a href="#top" className="ft-top">
              {t("footer.top")}
              <span aria-hidden>↑</span>
            </a>
          )}
        </div>
      </div>

      <div className="ft-mark" aria-hidden>
        {"BUTIII".split("").map((ch, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            {ch}
          </span>
        ))}
      </div>
    </footer>
  );
}
