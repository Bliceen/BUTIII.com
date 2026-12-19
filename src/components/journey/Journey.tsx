import { Fragment, type CSSProperties, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { Chapter, LiveProduct } from "@/content/types";
import { LOCKED_PRODUCTS } from "@/content/products";
import { ScrollLink } from "@/components/chrome/ScrollLink";
import { IntentLink } from "@/components/chrome/IntentLink";
import { QuoteIntent } from "@/components/chrome/QuoteIntent";
import { MapScene } from "@/components/scenes/MapScene";
import { FlyScene } from "@/components/scenes/FlyScene";
import { AnatomyScene } from "@/components/scenes/AnatomyScene";
import { ArcScene } from "@/components/scenes/ArcScene";
import { ProcessTimeline } from "@/components/scenes/ProcessTimeline";
import { GradeCarousel, type GradeCard } from "@/components/scenes/GradeCarousel";
import { Photo } from "@/components/scenes/Photo";
import { DocFan, type Doc } from "@/components/scenes/DocFan";
import { CountUp } from "@/components/scenes/CountUp";
import { Pinwheel, type WheelCard } from "@/components/scenes/Pinwheel";
import { NotifyForm } from "@/components/chrome/NotifyForm";
import { QuoteForm, type RfqText, type GradeOption } from "@/components/chrome/QuoteForm";
import { ContactRoutes } from "@/components/chrome/ContactRoutes";
import { FaqList, type FaqItem } from "@/components/chrome/FaqList";
import { FAQ, FAQ_CATS } from "@/content/faq";
import { COMPANY, TERMS, whatsappHref } from "@/content/company";
import { regionOptions } from "@/content/regions";
import { qrSvg } from "@/lib/qr";
import type { HubId } from "@/content/map.generated";
import { NameRoll, type RollName } from "@/components/scenes/NameRoll";
import { SeasonCalendar } from "@/components/scenes/SeasonCalendar";
import NAMES from "@/content/names.json";

type T = Awaited<ReturnType<typeof getTranslations>>;
type Ctx = { t: T; root: T; product: LiveProduct; locale: string };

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
  const locale = await getLocale();
  const ctx: Ctx = { t, root, product, locale };

  return product.chapters.map((c, i) =>
    c.kind === "timeline" ? (
      <TimelineChapter key={c.id} chapter={c} ctx={ctx} />
    ) : c.kind === "specs" ? (
      <GradesChapter key={c.id} chapter={c} ctx={ctx} />
    ) : c.kind === "trust" ? (
      <TrustChapter key={c.id} chapter={c} ctx={ctx} />
    ) : c.kind === "registry" ? (
      <NextChapter key={c.id} chapter={c} ctx={ctx} />
    ) : c.kind === "quote" ? (
      <QuoteChapter key={c.id} chapter={c} ctx={ctx} />
    ) : c.kind === "faq" ? (
      <FaqChapter key={c.id} chapter={c} ctx={ctx} />
    ) : (
    <section
      key={c.id}
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-side={c.side}
      data-reveal={c.kind === "hero" ? "late" : c.scene ? "scene" : undefined}
      aria-labelledby={`${c.id}-title`}
      className="chapter relative"
      style={{ "--len": c.length, "--len-m": c.mobileLength ?? +(c.length * 0.75).toFixed(2) } as CSSProperties}
    >
      {c.scene && <SceneFor chapter={c} index={i} ctx={ctx} />}
      <div className="chapter-pin sticky top-0 flex min-h-svh w-full items-end px-[max(1.25rem,4vw)] pb-28 pt-28 md:items-center md:pb-16">
        <div className={`flex w-full ${SIDE[c.side]}`}>
          <div data-copy className={`chapter-copy ${c.side === "center" ? "md:mx-auto md:items-center" : ""}`}>
            <div className="scrim" aria-hidden />
            <Copy chapter={c} index={i} ctx={ctx} />
          </div>
        </div>
      </div>
    </section>
    ),
  );
}

/**
 * Grades and terms: a pinned stretch where the cards turn on their drum beside the copy, then
 * the compact comparison table and the full specification, in normal flow (crawlable,
 * printable, readable without JS).
 */
function GradesChapter({ chapter: c, ctx: { t, product } }: { chapter: Chapter; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  const spec = (key: string) => t(`specs.${key}.value`);
  const fact = (key: string) => ({ label: t(k(`cards.facts.${key}`)), value: spec(key) });
  const cta = (intent: "aPlus" | "a" | "sample" | "packing") => ({ label: t(k(`cards.cta.${intent}`)), intent });
  const onQuote = t(k("table.onQuote"));
  const cards: GradeCard[] = [
    {
      id: "aPlus",
      name: t("grades.aPlus.name"),
      tag: t("grades.aPlus.availability"),
      text: t("grades.aPlus.summary"),
      facts: [fact("piecesPerKg"), fact("length"), fact("broken"), fact("moisture")],
      flag: t("specs.draft"),
      artKind: "piece",
      cta: cta("aPlus"),
      // The whole piece, with a hairline ruler along the host body that draws in while the
      // card holds; clicking the piece opens it in the close-up light-box.
      art: (
        <a href="#closeup-whole" data-closeup="whole" className="gc-piece" aria-label={`${t(k("cards.ruler"))} · ${spec("length")}`} title={t(k("cards.ruler"))}>
          <Photo id="macro-whole" alt="" sizes="(max-width: 767px) 60vw, 22vw" />
          <span className="gc-ruler" aria-hidden>
            <i />
            <b>{spec("length")}</b>
          </span>
        </a>
      ),
    },
    {
      id: "a",
      name: t("grades.a.name"),
      tag: t("grades.a.availability"),
      text: t("grades.a.summary"),
      // Our core is A+: A is specified lot by lot, so the card says so rather than guess figures.
      facts: [{ label: t(k("cards.facts.spec")), value: onQuote }, fact("moq")],
      artKind: "mark",
      cta: cta("a"),
      art: <span className="gc-mark">A</span>,
    },
    {
      id: "sample",
      name: "5 g",
      tag: t(k("cards.sample.tag")),
      text: t(k("cards.sample.text")),
      facts: [fact("moq")],
      artKind: "photo",
      cta: cta("sample"),
      art: <Photo id="dried-closeup" alt={t("chapters.process.steps.dry.alt")} sizes="(max-width: 767px) 50vw, 18vw" />,
    },
    {
      id: "packing",
      name: t(k("cards.packing.name")),
      tag: t(k("cards.packing.tag")),
      text: t(k("cards.packing.text")),
      facts: [fact("packaging"), { label: t(k("cards.facts.documents")), value: t(k("cards.packing.docs")) }],
      artKind: "mark",
      cta: cta("packing"),
      art: <PackDrawing />,
    },
  ];
  const index = [t("grades.aPlus.name"), t("grades.a.name"), t(k("cards.index.sample")), t(k("cards.index.packing"))];
  const measured = ["piecesPerKg", "length", "broken", "moisture"] as const;
  const general = ["scientificName", "origin", "altitude", "season", "form", "grade", "colour"] as const;
  const draft = new Set<string>(product.specs.filter((s) => s.status === "draft").map((s) => s.key));
  return (
    <section
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-side={c.side}
      aria-labelledby={`${c.id}-title`}
      className="chapter chapter-flow grades relative"
    >
      <div className="gr-track" data-track style={{ "--len": c.length, "--len-m": c.mobileLength ?? c.length } as CSSProperties}>
        <div className="gr-pin">
          <div data-copy className="chapter-copy gr-copy">
            <div className="scrim" aria-hidden />
            <Head c={c} t={t} />
            <Body>{t(k("body"))}</Body>
            <ol id="grade-index" className="gr-index" aria-label={t(k("cards.label"))}>
              {index.map((name, i) => (
                <li key={cards[i].id}>
                  <a href={`#grade-${cards[i].id}`} data-card={i}>
                    <span className="gr-index-no" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {name}
                  </a>
                </li>
              ))}
            </ol>
          </div>
          <GradeCarousel cards={cards} label={t(k("cards.label"))} turn={t.raw(k("cards.turn")) as string} indexId="grade-index" />
        </div>
      </div>

      <div className="gr-specs px-[max(1.25rem,4vw)] pb-24">
        <table className="gr-table">
          <caption className="eyebrow text-gold-soft">{t(k("table.caption"))}</caption>
          <thead>
            <tr>
              <th scope="col">{t(k("table.grade"))}</th>
              <th scope="col">{t("grades.aPlus.name")}</th>
              <th scope="col">{t("grades.a.name")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t(k("table.availability"))}</th>
              <td>{t("grades.aPlus.availability")}</td>
              <td>{t("grades.a.availability")}</td>
            </tr>
            {measured.map((key, n) => (
              <tr key={key}>
                <th scope="row">{t(k(`cards.facts.${key}`))}</th>
                <td>
                  {spec(key)}
                  <span className="draft-tag">{t("specs.draft")}</span>
                </td>
                {/* A is specified lot by lot: one note across the measured rows, not four guesses. */}
                {n === 0 && (
                  <td rowSpan={measured.length} className="is-quote">
                    <strong>{onQuote}</strong>
                    <span>{t(k("table.aNote"))}</span>
                  </td>
                )}
              </tr>
            ))}
            {(["packaging", "moq"] as const).map((key) => (
              <tr key={key}>
                <th scope="row">{t(k(`cards.facts.${key}`))}</th>
                <td>{spec(key)}</td>
                <td>{spec(key)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td />
              <td>
                <IntentLink intent="aPlus" className="gr-cta">
                  {t(k("cards.cta.aPlus"))} <span aria-hidden>→</span>
                </IntentLink>
              </td>
              <td>
                <IntentLink intent="a" className="gr-cta">
                  {t(k("cards.cta.a"))} <span aria-hidden>→</span>
                </IntentLink>
              </td>
            </tr>
          </tfoot>
        </table>
        <details className="gr-full">
          <summary>{t(k("table.full"))}</summary>
          <table className="spec-table">
            <tbody>
              {general.map((key) => (
                <tr key={key} data-status={draft.has(key) ? "draft" : "confirmed"}>
                  <th scope="row">{t(`specs.${key}.label`)}</th>
                  <td>
                    {spec(key)}
                    {draft.has(key) && <span className="draft-tag">{t("specs.draft")}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <p className="gr-note">
          {t(k("note"))}{" "}
          <IntentLink intent="sample" className="gr-note-link">
            {t(k("cards.cta.sample"))}
          </IntentLink>
        </p>
      </div>
    </section>
  );
}

/**
 * Packing, drawn: a sealed inner pack rising from a rigid case, a lot tag on a string and a
 * wax-style seal. Gold hairlines that draw themselves in as the card comes to the front (no
 * packaging photos yet; this stands for "one grade per lot", not for a specific pack).
 */
function PackDrawing() {
  const line = { pathLength: 1 } as const;
  return (
    <svg className="gc-draw" viewBox="0 0 220 170" fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="gc-draw-lines">
        {/* Case: lid edge, front, side */}
        <path {...line} d="M36 74 L118 54 L192 70 L110 92 Z" />
        <path {...line} d="M36 74 L36 132 L110 154 L110 92" />
        <path {...line} d="M110 154 L192 132 L192 70" />
        {/* Inner pack, rising from the case, with its seal strip */}
        <path {...line} d="M82 67 C80 44 84 26 93 17 L147 25 C153 35 156 51 152 74" />
        <path {...line} d="M93 17 L147 25" strokeWidth="2.2" />
        {/* Seal on the case front */}
        <circle {...line} cx="73" cy="113" r="11" />
        <circle {...line} cx="73" cy="113" r="6.5" opacity="0.6" />
        {/* Lot tag on a string from the case corner */}
        <path {...line} d="M192 96 C202 102 205 110 200 118" opacity="0.7" />
        <path {...line} d="M188 118 L212 118 L212 150 L188 150 Z" />
        <circle {...line} cx="200" cy="124" r="2" />
      </g>
      <g className="gc-draw-text" fill="currentColor" fontSize="6.5" letterSpacing="1.2" textAnchor="middle">
        <text x="200" y="137">LOT</text>
        <text x="200" y="145" fontSize="7.5">A+</text>
      </g>
    </svg>
  );
}

/**
 * Trust: a pinned stretch with the copy, the years-trading figures and the named document list
 * beside a fan of papers that lifts each document in turn; then the working principles and a
 * link to ask for the set that suits the buyer's market, in normal flow.
 */
function TrustChapter({ chapter: c, ctx: { t, locale } }: { chapter: Chapter; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  const docs: Doc[] = (c.documents ?? []).flatMap(({ group, docs }) =>
    docs.map((id) => ({ id, group, name: t(k(`docs.${id}.name`)), issuer: t(k(`docs.${id}.issuer`)) })),
  );
  const listId = `${c.id}-docs`;
  let n = 0;
  return (
    <section
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-side={c.side}
      aria-labelledby={`${c.id}-title`}
      className="chapter chapter-flow trust-ch relative"
    >
      <div className="tr-track" data-track style={{ "--len": c.length, "--len-m": c.mobileLength ?? c.length } as CSSProperties}>
        <div className="tr-pin">
          <div data-copy className="chapter-copy tr-copy">
            <div className="scrim" aria-hidden />
            <Head c={c} t={t} />
            <Body>{t(k("body"))}</Body>
            <dl className="tr-stats">
              {(c.stats ?? []).map((s) => (
                <div key={s.id}>
                  <dt>{t(k(`stats.${s.id}`))}</dt>
                  <dd className="display">
                    <CountUp value={s.value} suffix={s.suffix} locale={locale} />
                  </dd>
                </div>
              ))}
            </dl>
            <div id={listId} className="tr-docs">
              <p className="eyebrow text-gold-soft">{t(k("listLabel"))}</p>
              {(c.documents ?? []).map(({ group, docs: ids }) => (
                <div key={group} className="tr-group">
                  <p className="tr-group-name">{t(k(`groups.${group}`))}</p>
                  <ul>
                    {ids.map((id) => {
                      const i = n++;
                      return (
                        <li key={id} data-doc={i}>
                          <button type="button" className="tr-doc">
                            <span>{t(k(`docs.${id}.name`))}</span>
                            <small>{t(k(`docs.${id}.issuer`))}</small>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <DocFan docs={docs} listId={listId} label={t(k("fan"))} />
        </div>
      </div>

      <div className="tr-after px-[max(1.25rem,4vw)] pb-24">
        <p className="tr-note">{t(k("note"))}</p>
        <ol className="tr-principles">
          {(["declared", "lot", "sample"] as const).map((id, i) => (
            <li key={id}>
              <span className="tr-principle-no" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="display">{t(k(`principles.${id}.title`))}</h3>
              <p>{t(k(`principles.${id}.text`))}</p>
            </li>
          ))}
        </ol>
        <IntentLink intent="documents" className="btn-ghost tr-cta">
          {t(k("cta"))}
        </IntentLink>
      </div>
    </section>
  );
}

/**
 * Request a quote: terms at a glance, the stepped request sheet (QuoteForm), and the direct
 * lines to the desk beside it. Not pinned: as tall as its content, so the form never sits
 * under a sticky frame; the turning piece keeps orbiting on the stage behind the sheet.
 */
function QuoteChapter({ chapter: c, ctx: { t, root, locale } }: { chapter: Chapter; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  const text = root.raw("rfq") as RfqText;
  const grades: GradeOption[] = [
    { id: "aPlus", name: t("grades.aPlus.name"), note: t("grades.aPlus.availability") },
    { id: "a", name: t("grades.a.name"), note: `${t("grades.a.availability")} · ${t("chapters.grades.table.onQuote")}` },
    { id: "sample", name: `${TERMS.moqGrams} g`, note: root("rfq.sampleNote") },
  ];
  const country = new Intl.DisplayNames([locale], { type: "region" }).of(COMPANY.country) ?? COMPANY.country;
  const terms = [
    ["moq", root("rfq.terms.moqValue", { g: TERMS.moqGrams })],
    ["payment", root("rfq.terms.paymentValue", { pct: TERMS.advancePct })],
    ["lead", root("rfq.terms.leadValue", { days: TERMS.leadDays })],
    ["reply", root("rfq.terms.replyValue", { days: TERMS.replyDays })],
  ] as const;
  return (
    <section
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-side={c.side}
      data-reveal="flow"
      aria-labelledby={`${c.id}-title`}
      className="chapter chapter-flow qt relative"
    >
      <div className="qt-inner px-[max(1.25rem,4vw)]">
        <div data-copy className="chapter-copy qt-copy">
          <div className="scrim" aria-hidden />
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          <dl className="qt-terms">
            {terms.map(([id, value]) => (
              <div key={id}>
                <dt>{root(`rfq.terms.${id}`)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div id="rfq" className="qt-sheet">
          <QuoteIntent
            label={t(k("intent.label"))}
            clear={t(k("intent.clear"))}
            names={{
              aPlus: t(k("intent.aPlus")),
              a: t(k("intent.a")),
              sample: t(k("intent.sample")),
              packing: t(k("intent.packing")),
              documents: t(k("intent.documents")),
            }}
          />
          <QuoteForm locale={locale} text={text} grades={grades} regions={regionOptions(locale)} />
        </div>
        <aside className="qt-direct" aria-labelledby="qt-direct-title">
          <h3 id="qt-direct-title" className="eyebrow text-gold-soft">
            {root("rfq.contact.title")}
          </h3>
          <p className="qt-direct-body">{root("rfq.contact.body")}</p>
          <ContactRoutes text={text.contact} qr={qrSvg(whatsappHref(), root("rfq.contact.scan"))} />
          <p className="qt-company">{root("rfq.contact.company", { company: COMPANY.legalName, country })}</p>
        </aside>
      </div>
    </section>
  );
}

/**
 * Questions buyers ask: the heading and a "still have a question?" card on one side, the
 * questions on the other (topic chips, search, exclusive accordion). Every answer is in the HTML
 * and is published as FAQPage data for search engines.
 */
function FaqChapter({ chapter: c, ctx: { t, root } }: { chapter: Chapter; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  const vars = { g: TERMS.moqGrams, days: TERMS.replyDays, lead: TERMS.leadDays, pct: TERMS.advancePct, phone: COMPANY.phone };
  const items: FaqItem[] = FAQ.map((f) => {
    const label = f.action ? root(`faq.items.${f.id}.action`) : "";
    return {
      id: f.id,
      cat: f.cat,
      q: root(`faq.items.${f.id}.q`),
      a: root(`faq.items.${f.id}.a`, vars),
      action:
        f.action?.type === "intent" ? (
          <IntentLink intent={f.action.intent} className="fq-go">
            {label}
          </IntentLink>
        ) : f.action?.type === "scroll" ? (
          <ScrollLink to={f.action.to} className="fq-go">
            {label}
          </ScrollLink>
        ) : undefined,
    };
  });
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
  const contact = (root.raw("rfq") as RfqText).contact;
  return (
    <section
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-side={c.side}
      data-reveal="flow"
      aria-labelledby={`${c.id}-title`}
      className="chapter chapter-flow fq relative"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className="fq-inner px-[max(1.25rem,4vw)]">
        <div className="fq-side">
          <div data-copy className="chapter-copy fq-copy">
            <div className="scrim" aria-hidden />
            <Head c={c} t={t} />
            <Body>{t(k("body"))}</Body>
          </div>
          <aside className="fq-ask" aria-labelledby="fq-ask-title">
            <h3 id="fq-ask-title" className="display fq-ask-title">
              {root("faq.askTitle")}
            </h3>
            <p className="fq-ask-body">{root("faq.askBody", { days: TERMS.replyDays })}</p>
            <ContactRoutes text={contact} />
            <ScrollLink to="quote" className="btn-gold fq-ask-cta">
              {root("faq.items.quote.action")}
            </ScrollLink>
          </aside>
        </div>
        <FaqList
          cats={[{ id: "all", label: root("faq.cats.all") }, ...FAQ_CATS.map((id) => ({ id, label: root(`faq.cats.${id}`) }))]}
          items={items}
          text={{
            filter: root("faq.filter"),
            search: root("faq.search"),
            count: root.raw("faq.count") as string,
            noMatch: root("faq.noMatch", { days: TERMS.replyDays }),
            clear: root("faq.clear"),
            copyLink: root("faq.copyLink"),
            copied: root("faq.copied"),
          }}
        />
      </div>
    </section>
  );
}

/**
 * Next from BUTIII: the products to come as vanes on a slow pinwheel, beside the list (the
 * crawlable content) and an optional "notify me" form. Yarsa Ghumba is the one live vane; No. 02
 * shows only its code name; the rest are numbered mysteries.
 */
function NextChapter({ chapter: c, ctx: { t, root, product, locale } }: { chapter: Chapter; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  const r = (key: string) => root(`registry.${key}`);
  const no = (n: number) => String(n).padStart(2, "0");
  const cards: WheelCard[] = [
    {
      id: product.id,
      no: no(product.order),
      // The vane is narrow: the name without its parenthetical ("冬虫夏草（ヤルサグンバ）" → "冬虫夏草").
      name: t("name").replace(/\s*[（(][^）)]*[）)]\s*$/, ""),
      tag: r("live"),
      kind: "live",
      art: <Photo id="macro-whole" alt="" sizes="(max-width: 767px) 40vw, 16vw" />,
    },
    ...LOCKED_PRODUCTS.map(
      (p): WheelCard => ({
        id: p.id,
        no: no(p.order),
        name: p.reveal === "hint" ? root(`${p.messages}.name`) : r("upcoming"),
        tag: r("locked"),
        kind: p.reveal,
        unveil: p.unveil,
      }),
    ),
  ];
  const story = product.chapters.find((x) => x.kind === "hero")?.id ?? "hero";
  return (
    <section
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-side={c.side}
      data-reveal="flow"
      aria-labelledby={`${c.id}-title`}
      className="chapter chapter-flow nx relative"
    >
      <Pinwheel cards={cards} live={story} unveiled={r("unveiled")} />
      <div className="nx-inner px-[max(1.25rem,4vw)]">
        <div data-copy className="chapter-copy nx-copy">
          <div className="scrim" aria-hidden />
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          <ol className="nx-list">
            {cards.map((card) => (
              <li key={card.id} data-kind={card.kind}>
                <span className="nx-no" aria-hidden>
                  {card.no}
                </span>
                {card.kind === "live" ? (
                  <ScrollLink to={story} className="nx-name">
                    {t("name")}
                  </ScrollLink>
                ) : (
                  <span className="nx-name">{card.kind === "hint" ? card.name : `${r("number").replace("{n}", card.no)}`}</span>
                )}
                <span className="nx-tag">
                  {card.kind === "hint" ? (card.unveil ? r("unveiled") : r("codeName")) : card.kind === "mystery" ? r("upcoming") : card.tag}
                </span>
              </li>
            ))}
          </ol>
          <div id="notify" className="nx-notify">
            <NotifyForm
              locale={locale}
              text={{
                title: r("notifyTitle"),
                email: r("email"),
                placeholder: r("placeholder"),
                interest: r("interest"),
                buzz: root("products.next02.name"),
                all: r("all"),
                submit: r("notify"),
                sending: r("sending"),
                note: r("notifyNote"),
                ok: r("ok"),
                invalid: r("invalid"),
                failed: r("failed"),
                unavailable: r("unavailable"),
              }}
            />
          </div>
          <p className="nx-drag" aria-hidden>
            {r("drag")}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Province of each collection hub (fact: Nepal's administrative map). */
const PROVINCE: Record<HubId, "karnali" | "sudurpashchim"> = {
  dolpa: "karnali",
  jumla: "karnali",
  bajhang: "sudurpashchim",
  darchula: "sudurpashchim",
};

/**
 * A chapter that is not pinned: its heading, then a scroll-drawn line through its steps.
 * The section is as tall as its content; the stage stays quiet behind it.
 */
function TimelineChapter({ chapter: c, ctx: { t } }: { chapter: Chapter; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  return (
    <section
      id={c.id}
      data-chapter={c.id}
      data-kind={c.kind}
      data-theme={c.theme}
      data-wipe={c.wipeIn}
      data-side={c.side}
      aria-labelledby={`${c.id}-title`}
      className="chapter chapter-flow relative"
    >
      <div className="px-[max(1.25rem,4vw)] pt-32 pb-24 md:pt-40">
        <div data-copy className="chapter-copy md:mx-auto md:items-center md:text-center">
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
        </div>
        <ProcessTimeline
          label={t(k("title"))}
          steps={(c.steps ?? []).map((s) => ({
            id: s.id,
            photo: s.photo,
            title: t(k(`steps.${s.id}.title`)),
            chip: t(k(`steps.${s.id}.chip`)),
            text: t(k(`steps.${s.id}.text`)),
            alt: t(k(`steps.${s.id}.alt`)),
          }))}
        />
      </div>
    </section>
  );
}

/**
 * Chinese and Japanese headings: break lines only between words. Words come from
 * Intl.Segmenter on the server, joined by <wbr> under `word-break: keep-all`, so a balanced
 * title never splits a word ("ロッ / ト") with JS off or motion reduced. (With JS, the headline
 * reveal wraps each word in its own box anyway.)
 */
const CJK = /^(ja|zh)/;
function Phrased({ text, locale }: { text: string; locale: string }) {
  if (!CJK.test(locale) || typeof Intl.Segmenter !== "function") return text;
  const words: string[] = [];
  for (const { segment } of new Intl.Segmenter(locale, { granularity: "word" }).segment(text)) {
    // Punctuation stays with the word before it.
    if (words.length && /^[\p{P}\u3000-\u303F\uFF00-\uFF65\s]+$/u.test(segment)) words[words.length - 1] += segment;
    else words.push(segment);
  }
  return (
    <span className="phrased">
      {words.map((w, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {w}
        </Fragment>
      ))}
    </span>
  );
}

function Head({ c, t, as = "h2", size = "chapter" }: { c: Chapter; t: T; as?: "h1" | "h2"; size?: "chapter" | "hero" }) {
  const H = as;
  return (
    <>
      <p className="eyebrow text-gold-soft">{t(`chapters.${c.id}.label`)}</p>
      <H id={`${c.id}-title`} data-split className={`display ${size === "hero" ? "text-(length:--text-hero)" : "text-(length:--text-chapter)"}`}>
        <Phrased text={t(`chapters.${c.id}.title`)} locale={useLocale()} />
      </H>
    </>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <p className="measure text-(length:--text-lead) leading-relaxed opacity-85">{children}</p>;
}

/** Full-viewport scene behind a chapter's copy (map, photo flight). */
function SceneFor({ chapter: c, index, ctx: { t, locale, product } }: { chapter: Chapter; index: number; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  const scene = c.scene!;
  if (scene.type === "anatomy") {
    return (
      <AnatomyScene
        scene={scene}
        index={index}
        parts={Object.fromEntries([
          ...scene.parts.map((p) => [p.id, { term: t(k(`hotspots.${p.id}`)), note: t(k(`hotspots.${p.id}Note`)), alt: t(k(`closeups.${p.id}`)) }]),
          ...(scene.extras ?? []).map((x) => [
            x.id,
            { term: t(k(`extras.${x.id}.term`)), note: t(k(`extras.${x.id}.note`)), alt: t(k(`extras.${x.id}.alt`)) },
          ]),
        ])}
        ui={{
          close: t(k("ui.close")),
          prev: t(k("ui.prev")),
          next: t(k("ui.next")),
          of: t.raw(k("ui.of")) as string,
          open: t.raw(k("ui.open")) as string,
          hint: t(k("hint")),
          zoom: t(k("ui.zoom")),
        }}
      />
    );
  }
  if (scene.type === "arc") {
    // Alt text: the same descriptive caption the photo carries in the high-pastures flight.
    const flight = product.chapters.find((x) => x.scene?.type === "flythrough");
    const plates = flight?.scene?.type === "flythrough" ? flight.scene.plates : [];
    const alt = (photo: string) => {
      const plate = plates.find((pl) => pl.photo === photo);
      return plate && flight ? t(`chapters.${flight.id}.plates.${plate.caption}`) : "";
    };
    return (
      <ArcScene
        scene={scene}
        label={t(k("map"))}
        locale={locale}
        altitude={{ label: t(k("altitude.label")), value: t.raw(k("altitude.value")) as string }}
        names={Object.fromEntries(scene.hubs.map(({ hub }) => [hub, t(`chapters.hubs.places.${hub}`)])) as Record<HubId, string>}
        provinces={Object.fromEntries(scene.hubs.map(({ hub }) => [hub, t(`chapters.hubs.provinces.${PROVINCE[hub]}`)])) as Record<HubId, string>}
        alts={Object.fromEntries(scene.hubs.map(({ hub, photo }) => [hub, alt(photo)]))}
      />
    );
  }
  if (scene.type === "map") {
    const region = new Intl.DisplayNames([locale], { type: "region" });
    return (
      <MapScene
        scene={scene}
        labels={{
          map: t(k("map")),
          country: region.of("NP") ?? "Nepal",
          kathmandu: t(k("kathmandu")),
          hubs: Object.fromEntries(scene.hubs.map((h) => [h, t(k(`places.${h}`))])) as Record<(typeof scene.hubs)[number], string>,
          provinces: { karnali: t(k("provinces.karnali")), sudurpashchim: t(k("provinces.sudurpashchim")) },
        }}
      />
    );
  }
  const hubs = [...new Set(scene.plates.flatMap((p) => (p.hub ? [p.hub] : [])))];
  return (
    <FlyScene
      scene={scene}
      captions={Object.fromEntries(scene.plates.map((p) => [p.caption, t(k(`plates.${p.caption}`))]))}
      hubNames={Object.fromEntries(hubs.map((h) => [h, t(`chapters.hubs.places.${h}`)]))}
    />
  );
}

function Features({ chapter: c, ctx: { t, product, locale } }: { chapter: Chapter; ctx: Ctx }) {
  const k = (key: string) => `chapters.${c.id}.${key}`;
  if (c.feature === "names") {
    const list = (NAMES as Record<string, unknown>)[product.id] as Omit<RollName, "language">[] | undefined;
    const lang = new Intl.DisplayNames([locale], { type: "language" });
    return (
      <>
        {list && <NameRoll label={t(k("roll"))} names={list.map((n) => ({ ...n, language: lang.of(n.lang) ?? n.lang }))} />}
        <ol className="timeline max-md:hidden">
          {(["tibetan", "chinese", "today"] as const).map((e) => (
            <li key={e}>
              <span className="eyebrow text-gold-soft">{t(k(`timeline.${e}.when`))}</span>
              <span>{t(k(`timeline.${e}.what`))}</span>
            </li>
          ))}
        </ol>
      </>
    );
  }
  if (c.feature === "calendar") {
    const months = monthLabels(locale);
    return (
      <SeasonCalendar months={months} peak={product.season.peak} label={t(k("calendar"))} peakLabel={t(k("peak"))} varies={t(k("varies"))} />
    );
  }
  return null;
}

function Copy({ chapter: c, index, ctx }: { chapter: Chapter; index: number; ctx: Ctx }) {
  const { t, root, product } = ctx;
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
            <Phrased text={t(k("title"))} locale={ctx.locale} />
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
          {/* On phones this row scrolls sideways: focusable so a keyboard can scroll it too. */}
          <ul className="trust mt-6" tabIndex={0}>
            {["hubs", "wild", "sample", "grade"].map((key) => (
              <li key={key}>{t(k(`trust.${key}`))}</li>
            ))}
          </ul>
        </>
      );

    case "lightbox": {
      const ids = c.scene?.type === "anatomy" ? c.scene.parts.map((p) => p.id) : [];
      const extras = c.scene?.type === "anatomy" ? (c.scene.extras ?? []).map((x) => x.id) : [];
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          <p className="eyebrow anat-hint mt-1 text-gold-soft">{t(k("hint"))}</p>
          {/* Phones: the numbered parts (the stage shows matching numbers). Each opens its close-up. */}
          <ol className="parts mt-1 md:hidden">
            {ids.map((h, n) => (
              <li key={h}>
                <a href={`#closeup-${h}`} data-closeup={h}>
                  <span className="parts-no" aria-hidden>
                    {n + 1}
                  </span>
                  <span>
                    <strong>{t(k(`hotspots.${h}`))}</strong>
                    <span className="parts-note">{t(k(`hotspots.${h}Note`))}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
          {extras.length > 0 && (
            <p className="anat-views">
              <span className="eyebrow">{t(k("views"))}</span>
              {extras.map((x) => (
                <a key={x} href={`#closeup-${x}`} data-closeup={x} className="anat-view">
                  {t(k(`extras.${x}.term`))}
                </a>
              ))}
            </p>
          )}
        </>
      );
    }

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
              <p className="altitude mt-2">
                <span className="altitude-bar" aria-hidden>
                  <i />
                </span>
                <span className="eyebrow text-gold-soft">{t(k("altitude"))}</span>
              </p>
            </>
          )}
          {c.scene?.type === "arc" && (
            <ul className="places mt-4">
              {c.scene.hubs.map(({ hub }) => (
                <li key={hub}>
                  {t(`chapters.hubs.places.${hub}`)}
                  <span className="places-sub">{t(`chapters.hubs.provinces.${PROVINCE[hub]}`)}</span>
                </li>
              ))}
            </ul>
          )}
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

    case "story":
    default:
      return (
        <>
          <Head c={c} t={t} />
          <Body>{t(k("body"))}</Body>
          <Features chapter={c} ctx={ctx} />
        </>
      );
  }
}

/**
 * Month names for a twelve-cell strip: a compact label that fits a narrow cell in every
 * script, and the full name for the legend, tooltips and screen readers. Vietnamese has no
 * short month form in CLDR ("Tháng 1"), so it uses the "T1" shorthand Vietnamese calendars print.
 */
function monthLabels(locale: string) {
  const short = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const long = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(2026, i, 15));
    return { short: locale === "vi" ? `T${i + 1}` : short.format(d), long: long.format(d) };
  });
}
