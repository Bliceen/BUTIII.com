import type { CSSProperties, ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import type { Chapter, LiveProduct } from "@/content/types";
import { LOCKED_PRODUCTS } from "@/content/products";
import { ScrollLink } from "@/components/chrome/ScrollLink";

type T = Awaited<ReturnType<typeof getTranslations>>;

const SIDE: Record<Chapter["side"], string> = {
  left: "md:justify-start",
  right: "md:justify-end",
  center: "md:justify-center md:text-center",
};

/**
 * The journey: one <section> per chapter, all text server-rendered (crawlable,
 * readable with JS off). Each section is `length` viewports tall; its copy is
 * sticky, while the fixed <Stage> canvas tells the visual story underneath.
 */
export async function Journey({ product }: { product: LiveProduct }) {
  const t = await getTranslations(product.messages);
  const root = await getTranslations();

  return product.chapters.map((c, i) => (
    <section
      key={c.id}
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-reveal={(c.layer?.bloom?.[0]?.[1] ?? 0) > 0 ? "late" : undefined}
      aria-labelledby={`${c.id}-title`}
      className="chapter relative"
      style={{ "--len": c.length, "--len-m": c.mobileLength ?? +(c.length * 0.75).toFixed(2) } as CSSProperties}
    >
      <div className="chapter-pin sticky top-0 flex min-h-svh w-full items-end px-[max(1.25rem,4vw)] pb-28 pt-28 md:items-center md:pb-16">
        <div className={`flex w-full ${SIDE[c.side]}`}>
          <div data-copy className={`chapter-copy ${c.side === "center" ? "md:mx-auto md:items-center" : ""}`}>
            <div className="scrim" aria-hidden />
            <Copy chapter={c} index={i} t={t} root={root} product={product} />
          </div>
        </div>
      </div>
    </section>
  ));
}

function Head({ c, t, as = "h2", size = "chapter" }: { c: Chapter; t: T; as?: "h1" | "h2"; size?: "chapter" | "hero" }) {
  const H = as;
  return (
    <>
      <p className="eyebrow text-gold-soft">{t(`chapters.${c.id}.label`)}</p>
      <H id={`${c.id}-title`} data-split className={`display ${size === "hero" ? "text-(length:--text-hero)" : "text-(length:--text-chapter)"}`}>
        {t(`chapters.${c.id}.title`)}
      </H>
    </>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <p className="measure text-(length:--text-lead) leading-relaxed opacity-85">{children}</p>;
}

function Copy({ chapter: c, index, t, root, product }: { chapter: Chapter; index: number; t: T; root: T; product: LiveProduct }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  switch (c.kind) {
    case "film":
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          {t.has(k("line2")) && <p className="display text-2xl text-gold-soft">{t(k("line2"))}</p>}
          {index === 0 && (
            <>
              <ScrollLink to={product.chapters[index + 1]?.id ?? "hero"} className="btn-ghost mt-4 self-start">
                {root("nav.skipIntro")}
              </ScrollLink>
              <p className="scroll-cue" aria-hidden>
                <span>{root("nav.scroll")}</span>
                <i />
              </p>
            </>
          )}
        </>
      );

    case "hero":
      return (
        <>
          <p className="eyebrow text-gold-soft">{t(k("label"))}</p>
          <h1 id={`${c.id}-title`} data-split className="display text-(length:--text-hero)">
            <span className="sr-only">{t("name")}: </span>
            {t(k("title"))}
          </h1>
          <Body>{t(k("body"))}</Body>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <ScrollLink to="quote" className="btn-gold">
              {t(k("cta"))}
            </ScrollLink>
            <ScrollLink to="grades" className="btn-ghost max-md:hidden">
              {t(k("secondary"))}
            </ScrollLink>
          </div>
          <ul className="trust mt-6">
            {["hubs", "wild", "sample", "grade"].map((key) => (
              <li key={key}>{t(k(`trust.${key}`))}</li>
            ))}
          </ul>
        </>
      );

    case "lightbox":
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          {/* Phase 4 pins each term to its leader line on the film; here they are a readable list. */}
          <dl className="hotspots mt-4 max-md:hidden">
            {["host", "section", "junction", "stroma", "apex"].map((h) => (
              <div key={h}>
                <dt>{t(k(`hotspots.${h}`))}</dt>
                <dd>{t(k(`hotspots.${h}Note`))}</dd>
              </div>
            ))}
          </dl>
        </>
      );

    case "parallax":
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          {c.id === "hubs" && (
            <>
              <ul className="places mt-4">
                {["dolpa", "jumla", "bajhang", "darchula"].map((p) => (
                  <li key={p}>{t(k(`places.${p}`))}</li>
                ))}
              </ul>
              <p className="eyebrow mt-2 text-gold-soft">{t(k("altitude"))}</p>
            </>
          )}
          {c.id === "sourcing" && (
            <ol className="steps mt-4">
              {["harvest", "clean", "dry", "grade", "pack", "dispatch"].map((s) => (
                <li key={s}>{t(k(`steps.${s}`))}</li>
              ))}
            </ol>
          )}
        </>
      );

    case "specs":
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {product.grades.map((g) => (
              <article key={g.id} className={`grade-card ${g.availability === "core" ? "is-core" : ""}`}>
                <p className="display text-4xl">{t(`grades.${g.id}.name`)}</p>
                <p className="eyebrow text-gold-soft">{t(`grades.${g.id}.availability`)}</p>
                <p className="text-sm opacity-80">{t(`grades.${g.id}.summary`)}</p>
              </article>
            ))}
          </div>
          <table className="spec-table mt-5">
            <tbody>
              {product.specs.map((s) => (
                <tr key={s.key} data-status={s.status}>
                  <th scope="row">{t(`specs.${s.key}.label`)}</th>
                  <td>
                    {t(`specs.${s.key}.value`)}
                    {s.status === "draft" && <span className="draft-tag">{t("specs.draft")}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs opacity-60">{t(k("note"))}</p>
        </>
      );

    case "panel":
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          <ul className="points mt-4">
            {["sample", "lots", "terms"].map((p) => (
              <li key={p}>{t(k(`points.${p}`))}</li>
            ))}
          </ul>
        </>
      );

    case "registry":
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          <ul className="registry mt-6">
            <li className="is-live">
              <span className="eyebrow text-gold-soft">{root("registry.live")}</span>
              <span className="display text-3xl">{t("name")}</span>
              <span className="text-xs opacity-60">{t("number")}</span>
            </li>
            {LOCKED_PRODUCTS.map((p) => (
              <li key={p.id} className="is-locked" style={{ "--accent": p.accent.primary } as CSSProperties}>
                <span className="eyebrow">{root("registry.locked")}</span>
                <span className="display text-3xl">{root(`${p.messages}.name`)}</span>
                <span className="text-xs opacity-60">{root(`${p.messages}.teaser`)}</span>
              </li>
            ))}
          </ul>
        </>
      );

    case "quote":
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          {/* The multi-step RFQ (Phase 9) mounts here; it must work with JS and motion off. */}
          <div id="rfq" className="rfq-slot mt-4" />
        </>
      );

    case "story":
    default:
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          {t.has(k("history")) && <p className="measure text-sm opacity-70">{t(k("history"))}</p>}
        </>
      );
  }
}
