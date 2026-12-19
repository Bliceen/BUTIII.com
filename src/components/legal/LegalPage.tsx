import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { COMPANY, LEGAL_UPDATED, TERMS } from "@/content/company";
import { PRIVACY, TERMS_DOC, type LegalSection } from "@/content/legal";
import { LOCALES } from "@/i18n/locales";
import { Footer } from "@/components/chrome/Footer";
import { LanguageSwitcher } from "@/components/chrome/LanguageSwitcher";
import { WORDMARK } from "@/content/brand.generated";

export type LegalKind = "privacy" | "terms";

const DOCS: Record<LegalKind, readonly LegalSection[]> = { privacy: PRIVACY, terms: TERMS_DOC };

/** Title, description, canonical and every language version of a legal page. */
export async function legalMetadata(kind: LegalKind): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations(`legal.${kind}`);
  const path = `/${locale}/${kind}`;
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l.hreflang, `/${l.code}/${kind}`]));
  languages["x-default"] = `/en/${kind}`;
  return {
    title: `${t("title")} · BUTIII`,
    description: t("description"),
    alternates: { canonical: path, languages },
    openGraph: {
      type: "article",
      siteName: "BUTIII",
      title: `${t("title")} · BUTIII`,
      description: t("description"),
      url: path,
      images: [{ url: "/brand/og.jpg", width: 1200, height: 630 }],
    },
  };
}

/**
 * Privacy notice or terms: a quiet reading page in the site's colours. The summary is in the
 * page language; the full text is English (the version that applies) until it has been
 * reviewed and translated. Server-rendered, no motion, prints cleanly.
 */
export async function LegalPage({ kind }: { kind: LegalKind }) {
  const locale = await getLocale();
  const t = await getTranslations("legal");
  const root = await getTranslations();
  const doc = DOCS[kind];
  const updated = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${LEGAL_UPDATED}T00:00:00Z`));
  const vars = { email: COMPANY.email, pct: TERMS.advancePct, lead: TERMS.leadDays };
  const other: LegalKind = kind === "privacy" ? "terms" : "privacy";

  return (
    <>
      <a href="#legal-main" className="skip-link">
        {root("a11y.skipToContent")}
      </a>
      <header id="top" className="lg-head px-[max(1rem,3vw)]">
        <a href={`/${locale}`} aria-label={root("header.home")} className="lg-home">
          <img src="/brand/wordmark-gold.webp" alt="BUTIII" width={880} height={337} style={{ aspectRatio: WORDMARK.aspect }} />
        </a>
        <nav className="lg-nav" aria-label="BUTIII">
          <a href={`/${locale}`} className="lg-back">
            <span aria-hidden>←</span> {t("back")}
          </a>
          <LanguageSwitcher placement="header" />
          <a href={`/${locale}#quote`} className="btn-gold btn-sm hidden sm:inline-flex">
            {t("quote")}
          </a>
        </nav>
      </header>

      <main id="legal-main" className="lg px-[max(1.25rem,4vw)]">
        <div className="lg-inner">
          <div className="lg-intro">
            <p className="eyebrow text-gold-soft">
              BUTIII · {COMPANY.legalName}
            </p>
            <h1 className="display lg-title">{t(`${kind}.title`)}</h1>
            <p className="lg-updated">
              {t("updated", { date: updated })} ·{" "}
              <a href={`/${locale}/${other}`} className="lg-switch">
                {t(`${other}.title`)}
              </a>
            </p>
          </div>

          <section className="lg-summary" aria-labelledby="lg-summary-title">
            <h2 id="lg-summary-title" className="lg-summary-title">
              {t("summary")}
            </h2>
            <ol>
              {[1, 2, 3, 4, 5].map((n) => (
                <li key={n}>{t(`${kind}.p${n}`, vars)}</li>
              ))}
            </ol>
          </section>

          {locale !== "en" && (
            <p className="lg-english" role="note">
              {t("english")}
            </p>
          )}

          <div className="lg-body">
            <nav className="lg-toc" aria-labelledby="lg-toc-title">
              <h2 id="lg-toc-title" className="lg-toc-title">
                {t("contents")}
              </h2>
              <ol lang="en">
                {doc.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.title}</a>
                  </li>
                ))}
              </ol>
            </nav>
            <article className="lg-text" lang="en" dir="ltr">
              {doc.map((s, i) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                  <h2 id={`${s.id}-h`}>
                    <span aria-hidden>{String(i + 1).padStart(2, "0")}</span> {s.title}
                  </h2>
                  {s.body.map((para, j) => (
                    <p key={j}>{para}</p>
                  ))}
                  {s.list && (
                    <ul>
                      {s.list.map((item, j) => (
                        <li key={j}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {s.after?.map((para, j) => (
                    <p key={`a${j}`}>{para}</p>
                  ))}
                </section>
              ))}
              <p className="lg-contact">
                {COMPANY.legalName} · {COMPANY.office.locality}, {COMPANY.office.city}, Nepal ·{" "}
                <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </p>
            </article>
          </div>

          <p className="lg-questions">{t("questions", { email: COMPANY.email })}</p>
        </div>
      </main>
      <Footer home={false} />
    </>
  );
}
