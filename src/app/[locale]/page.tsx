import { getLocale, getTranslations } from "next-intl/server";
import { FEATURED } from "@/content/products";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { ChapterDots } from "@/components/chrome/ChapterDots";
import { MobileQuoteBar } from "@/components/chrome/MobileQuoteBar";
import { Journey } from "@/components/journey/Journey";
import { Stage } from "@/motion/Stage";
import { sequenceVersion } from "@/motion/FrameSequence";
import { SmoothScroll } from "@/motion/SmoothScroll";
import { CopyReveal } from "@/motion/CopyReveal";
import { BandMeter } from "@/motion/BandMeter";
import { Atmosphere } from "@/motion/Atmosphere";
import { Headlines } from "@/motion/Headlines";
import { PhotoWarmup } from "@/motion/PhotoWarmup";
import { Preloader } from "@/components/loader/Preloader";
import { COMPANY, SOCIAL } from "@/content/company";
import { SITE } from "@/lib/site";

export default async function Home() {
  const product = FEATURED;
  const t = await getTranslations(product.messages);
  const root = await getTranslations();
  const poster = product.sequences.intro ?? product.sequences.hero;
  const nav = product.chapters
    .filter((c) => !c.hideInNav)
    .map((c) => ({ id: c.id, label: t(`chapters.${c.id}.nav`) }));

  // Who stands behind the site, and how to reach the sales desk (schema.org, for search engines).
  const org = {
    "@type": "Organization",
    "@id": `${SITE}/#org`,
    name: COMPANY.brand,
    legalName: COMPANY.legalName,
    url: SITE,
    logo: `${SITE}/brand/lockup-gold.webp`,
    email: COMPANY.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.office.locality,
      addressLocality: COMPANY.office.city,
      addressCountry: COMPANY.country,
    },
    ...(COMPANY.registrationNo ? { identifier: COMPANY.registrationNo } : {}),
    ...(SOCIAL.some((s) => s.href) ? { sameAs: SOCIAL.flatMap((s) => (s.href ? [s.href] : [])) } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: COMPANY.email,
        telephone: `+${COMPANY.phoneDigits}`,
      },
    ],
  };
  // The site itself, in this page's language, published by the organisation above.
  const locale = await getLocale();
  const site = {
    "@type": "WebSite",
    "@id": `${SITE}/#site`,
    name: COMPANY.brand,
    url: SITE,
    inLanguage: locale,
    publisher: { "@id": `${SITE}/#org` },
  };
  const graph = { "@context": "https://schema.org", "@graph": [org, site] };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
      <SmoothScroll />
      {/* LCP: the first frame of the film as a real <img>, painted before any JS. */}
      <img
        src={`/sequences/${poster}/poster.webp?v=${sequenceVersion(poster)}`}
        alt=""
        aria-hidden
        fetchPriority="high"
        decoding="async"
        className="lcp-poster pointer-events-none fixed inset-0 -z-10 h-lvh w-full object-cover"
      />
      <Stage chapters={product.chapters} />
      <Atmosphere chapters={product.chapters} />
      <div className="grain" aria-hidden />
      <Header />
      <ChapterDots items={nav} />
      <main id="content">
        <Journey product={product} />
      </main>
      <Footer />
      <MobileQuoteBar />
      <CopyReveal />
      <BandMeter />
      <Headlines />
      <PhotoWarmup />
      <Preloader label={root("loader.label")} skip={root("loader.skip")} tagline={root("footer.tagline")} />
    </>
  );
}
