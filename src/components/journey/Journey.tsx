import type { CSSProperties, ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import type { Chapter, LiveProduct } from "@/content/types";
import { LOCKED_PRODUCTS } from "@/content/products";
import { ScrollLink } from "@/components/chrome/ScrollLink";
import { MapScene } from "@/components/scenes/MapScene";
import { FlyScene } from "@/components/scenes/FlyScene";
import { AnatomyScene } from "@/components/scenes/AnatomyScene";
import { ArcScene } from "@/components/scenes/ArcScene";
import { ProcessTimeline } from "@/components/scenes/ProcessTimeline";
import { GradeCarousel, type GradeCard } from "@/components/scenes/GradeCarousel";
import { Photo } from "@/components/scenes/Photo";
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
  const cards: GradeCard[] = [
    {
      id: "aPlus",
      name: t("grades.aPlus.name"),
      tag: t("grades.aPlus.availability"),
      text: t("grades.aPlus.summary"),
      facts: [fact("piecesPerKg"), fact("length"), fact("broken"), fact("moisture")],
      flag: t("specs.draft"),
      artKind: "piece",
      art: <Photo id="macro-whole" alt={t("chapters.anatomy.extras.whole.alt")} sizes="(max-width: 767px) 60vw, 22vw" />,
    },
    {
      id: "a",
      name: t("grades.a.name"),
      tag: t("grades.a.availability"),
      text: t("grades.a.summary"),
      facts: [{ label: t(k("table.grade")), value: t(k("cards.aSpec")) }],
      artKind: "mark",
      art: <span className="gc-mark">A</span>,
    },
    {
      id: "sample",
      name: "5 g",
      tag: t(k("cards.sample.tag")),
      text: t(k("cards.sample.text")),
      facts: [fact("moq")],
      artKind: "photo",
      art: <Photo id="dried-closeup" alt={t("chapters.process.steps.dry.alt")} sizes="(max-width: 767px) 50vw, 18vw" />,
    },
    {
      id: "packing",
      name: t(k("cards.packing.name")),
      tag: t(k("cards.packing.tag")),
      text: t(k("cards.packing.text")),
      facts: [fact("packaging")],
      artKind: "mark",
      art: <PackDrawing />,
    },
  ];
  const index = [t("grades.aPlus.name"), t("grades.a.name"), t(k("cards.index.sample")), t(k("cards.index.packing"))];
  const rows: { key: string; label: string; aPlus: string; a: string; draft?: boolean }[] = [
    { key: "availability", label: t(k("table.availability")), aPlus: t("grades.aPlus.availability"), a: t("grades.a.availability") },
    ...(["piecesPerKg", "length", "broken", "moisture"] as const).map((key) => ({
      key,
      label: t(k(`cards.facts.${key}`)),
      aPlus: spec(key),
      a: t(k("table.onQuote")),
      draft: true,
    })),
    { key: "packaging", label: t(k("cards.facts.packaging")), aPlus: spec("packaging"), a: spec("packaging") },
    { key: "moq", label: t(k("cards.facts.moq")), aPlus: spec("moq"), a: spec("moq") },
  ];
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
            {rows.map((r) => (
              <tr key={r.key}>
                <th scope="row">{r.label}</th>
                <td>
                  {r.aPlus}
                  {r.draft && <span className="draft-tag">{t("specs.draft")}</span>}
                </td>
                <td className={r.a === t(k("table.onQuote")) ? "is-quote" : undefined}>{r.a}</td>
              </tr>
            ))}
          </tbody>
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
        <p className="gr-note">{t(k("note"))}</p>
      </div>
    </section>
  );
}

/** Packing, drawn: a sealed inner pack in a rigid case, in gold hairlines (no packaging photos yet). */
function PackDrawing() {
  return (
    <svg className="gc-draw" viewBox="0 0 220 160" fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth="1" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        {/* Case */}
        <path d="M40 70 L120 50 L190 66 L110 88 Z" />
        <path d="M40 70 L40 128 L110 148 L110 88" />
        <path d="M110 148 L190 126 L190 66" />
        <path d="M75 61 L150 79" opacity="0.5" />
        {/* Inner pack, rising from the case */}
        <path d="M86 62 C84 40 88 22 96 14 L146 22 C152 32 154 48 150 70" />
        <path d="M96 14 L146 22" strokeWidth="2.2" />
        <path d="M99 20 L143 27" opacity="0.55" strokeDasharray="2 3" />
      </g>
    </svg>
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
