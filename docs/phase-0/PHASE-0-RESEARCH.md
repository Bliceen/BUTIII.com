# BUTIII: Phase 0, Intake and competitor research

Status: **draft for owner review**. Nothing in this file is website copy yet.
Tags used throughout:

- **[CONFIRM WITH OWNER]**: a fact that only you can supply or approve.
- **[LEGAL REVIEW]**: wording that buyers' countries regulate (health, origin, conservation).
- **[NATIVE REVIEW]**: a translation that a native speaker must check.

---

## 1. Asset intake: what you uploaded and what it means for the build

| Asset | What it is | Verdict | Action needed |
|---|---|---|---|
| **Picking in the wild**, 121 frames, 1280×720 JPG, 32 MB | Hands part alpine grass, find the stroma, pull out a whole piece; ends on a smiling harvester holding it up to the sky. ![pick](sheet-pick.webp) | Strong opening scene. It shows provenance before the product appears, and no competitor has anything like it. | Converted to WebP it drops to about 6.5 MB on desktop and 3.7 MB on mobile. **Is the harvester AI-generated or a real person? If real, we need a signed consent/model release** [CONFIRM WITH OWNER]. |
| **Rotating hero**, 121 frames, 1280×720, 20 MB | A single piece on a dark stage with god-rays and floating dust; a slow orbit and push-in from a side view to a full profile. ![rot](sheet-rot.webp) | The persistent hero object. Its look already matches the dark premium stage. | The background is a gradient, not transparent. To slide the object left and right we'll **feather its edges into the stage colour with a radial mask** inside the canvas. A transparent PNG/WebP export (alpha channel) would be better if you can make one. |
| **Hero labelling**, 241 frames, 1280×720, 34 MB | The piece splits into three parts: host body, cross-section and stroma, with callout lines. ![lab](sheet-lab.webp) | Perfect for the anatomy/cutaway chapter, but there are **two problems**. | **(1) Light grey background (#E6E6E6).** I'll stage it as a deliberate "specimen light-box" chapter: a white glow-bar wipe in and a dark wipe out. **(2) The English labels are baked into the pixels** ("Caterpillar Host", "Fungal Stroma", "Intact Stroma-Caterpillar Junction", "Cross-Section / Material Density", "Fruiting Body Apex"). They can't be translated into the 10+ launch languages. **Please re-export this sequence without labels.** I'll draw the labels as translatable HTML hotspots that follow the parts. |
| **Logo**, 3 PNGs at 2000×2000 (dark, cream, white backgrounds) | Seal (mountains, three pieces, laurel), the "BUTiii" wordmark where the iii are three pieces, and the "HIMALAYAN TREASURES" tagline. | A beautiful mark. The iii doubles as an animation idea (see scene 0). | **Need SVG or transparent PNG.** The current files have solid backgrounds, and the gold is a raster gradient. For the header I need: wordmark only (horizontal), seal only (favicon/loader), single-colour version. |
| **Brand colours** | #232629 (charcoal), #B88446 (gold), #3E271A (deep umber) | Good premium palette, and it matches the hero frames. | Phase 1 extends it into a token system (stage black, gold tints, a parchment text colour, a light-box neutral for the anatomy chapter). |
| **Facts image** "Yarchagumba is a rare and unique herb … 3,500 meters (11,483 feet)" | This sentence is **copied word for word from raithaanespot.com** (verified). | The fact can be used, but **not the sentence**: rewrite to avoid copying a competitor. | See the altitude conflict in section 4. |
| **Taxonomy image** (Ophiocordyceps sinensis, Fungi, Sordariomycetes, Ophiocordycipitaceae) | Standard scientific classification. | Correct, safe to use. | None. |
| **"Cordyceps are used to help treat" image** (cancer, hepatitis B, heart disease, sexual dysfunction, …) | Disease-treatment claims. | **Cannot be used anywhere on the site.** See section 5. | You asked me to "improvise on every health benefit". I can't do that safely; section 5 gives the compliant alternative. |
| **Reference code PDFs** (2) | 3D card carousel; "stone-house" scroll-scrubbed film hero. | Analysed in section 6. Techniques adopted, code rewritten. | Confirm the source/licence (looks like 21st.dev) [CONFIRM WITH OWNER]. |

**Frame budget (all three sequences, WebP):** about 11 MB desktop and 5.5 MB mobile, loaded per scene, down from 87 MB of JPG. The first scene alone needs about 1.2 MB to start (every 4th frame first, then the in-between frames).
**Resolution note:** 1280×720 looks soft on retina/4K screens at full bleed. If your source renders allow it, a **1920×1080** export would be better (desktop tier only; mobile stays at 854 px).

---

## 2. Competitor analysis

Method: fetched live on 2026-12-17. Every figure below was read on the site, not recalled.

| | **yarsa-gumba.com** (Royal Yarsa Pvt. Ltd.) | **dolpoyarsa.com** | **raithaanespot.com** | **arabianorganics.com** | **abherbalindustries.com** |
|---|---|---|---|---|---|
| Type | Specialist D2C shop with a wholesale page | n/a | Nepali general organic grocery (also lists unrelated fashion items) | Dubai wholesale marketplace (dates, seaweed, etc.); listing by Sara Worldwide Business Pvt. Ltd., Nepal | Multi-herb Nepali brand (shilajit, mad honey, morels…) |
| Reachable | ✅ | ❌ **Did not load**: our network proxy got a 502 upstream error and DNS did not resolve. Re-check later or paste page text. | ✅ | ✅ | ✅ |
| History/story | "Buying since 2010"; company registered 3 Apr 2023, Reg. No. 310299/079/080; office in Pepsicola, Kathmandu | | One paragraph | None | Generic "nature is medicine" |
| Origin facts | Dolpa, Jumla, Darchula; "above 4,000 m"; harvest **May–July**; sun-dried, graded in Kathmandu | | "Above 3,500 m"; harvest **May–June**; Karnali "more valuable" | "Country of Origin: Nepal" | "3,000–6,000 m"; Nepal, Bhutan, India, Tibet |
| Grades | **One grade, "A+"**. Defined as 0.30–0.45 g/piece, 25–35 pcs per 10 g, ~1,800–2,200 pcs/kg, ~8% moisture (their claims) | | **"A quality" vs "B quality"**, no definition | None | None |
| Pricing | **Published**: 5 g sample $145 ($29/g); 15 g $390 ($26/g) … 1 kg $21,000 ($21/g). USD. Note their own pages say both "from $21/g" and $29/g for the sample. | | **Per piece**: A = Rs 1,600, B = Rs 800 (out of stock) | USD 20,000 for an unspecified unit ("Pieces" selector) | None. Retail form or wholesale form ("price list on request") |
| MOQ / B2B | 5 g sample; wholesale "1 kg to 25 kg+"; quarterly dispatch, DDP, NDA, private label | | Retail cart | Wholesale marketplace, no terms shown | Wholesale enquiry form |
| Certifications / docs | Certificate of incorporation shown. Claims "provenance certificate" ≥250 g and "cordycepin testing on request" | | None | None | Claims "Certified & Lab-tested" and "certified organic growers", **with no certificate shown** |
| Section order (home) | Hero + price → trust bar → price table → "What you are buying" → 3-step buying → company proof → harvest → buyer resources → FAQ → CTA → footer (12 languages) | | Product page: title → price → description → related | Product: title → price → origin → add to cart | Hero slider → featured products → why us → counters → reviews → blog → footer |
| Health claims | Careful. Includes an FDA disclaimer and "we don't claim it treats any disease". | | **"Himalayan Viagra"**, boosts libido | **Treats cancer, asthma, cures impotence, "increases semen"** | **"Himalayan Viagra"**, dosage and cycle advice, "results in days" |
| Trust signals | Company registration, Trustpilot, real address, published prices | | Phone/email | Marketplace brand | Testimonials with stock-style names, empty counters |
| Languages | 12 (incl. 中文, 繁體, 日本語, 한국어, ไทย, Tiếng Việt, العربية, Русский) | | Nepali/English | English | English |

### Weaknesses we exploit

1. **Nobody has a B2B experience.** Every site uses WhatsApp, a cart or a generic form. None has a structured RFQ (company, volume, grade, packaging, incoterm, timeline).
2. **Grading is vague or self-referential.** Only yarsa-gumba defines a grade, and only one ("A+"). Nobody shows a side-by-side grade comparison with visual examples.
3. **No visual proof of provenance.** At most there are stock photos of meadows. Our picking sequence plus four named hubs is a clear differentiator.
4. **The weak sites carry claim risk.** Three of the four reachable sites make disease or sexual-performance claims that importers in the US, EU, UK, Australia, Japan, Korea and the Gulf would treat as a red flag. **Neutral, specification-led copy is a trust advantage for a B2B buyer.**
5. **Anatomy and authentication are text only.** yarsa-gumba explains eye/snap/scent/weight checks in paragraphs. We show it with the cutaway sequence.
6. **Generic design.** Template WordPress/Shopify sites, no motion language, no premium feel. yarsa-gumba is clean but looks like a retail shop.
7. **No product roadmap.** All are single-product or random-catalogue sites. BUTIII's registry with locked "Next from BUTIII" teasers signals a long-term supplier.

### "What to beat" list (yarsa-gumba.com is the benchmark)

| They have | BUTIII must have |
|---|---|
| Company registration on display | Same or better: registration, export licence, PAN/VAT **[CONFIRM WITH OWNER: which do you hold?]** |
| One published grade with numeric criteria | **Multiple grades**, each with pcs/kg, length, colour, broken-piece % and moisture, plus a visual swap of the hero object per grade |
| Price table | Indicative tiers, or a "request exact quote" flow. Your choice in Phase 6 [CONFIRM WITH OWNER] |
| 12 languages, footer links | Auto-detect + searchable switcher in the header, RTL Arabic, per-locale SEO |
| Authentication guide (text) | Interactive cutaway (labelling sequence) plus an exportable spec sheet PDF |
| Harvest season and region text | Picking film + parallax map of **Dolpa · Jumla · Bajhang · Darchula** |
| WhatsApp-only ordering | Multi-step RFQ + sample request + WhatsApp + email; works without JS animation |
| FDA disclaimer | Disclaimer **plus** zero disease claims site-wide; the claim register is in section 5 |

---

## 3. BUTIII facts register (verified vs. to confirm)

| Fact | Status | Source |
|---|---|---|
| Scientific name *Ophiocordyceps sinensis* (formerly *Cordyceps sinensis*, reclassified 2007); Fungi, Sordariomycetes, Ophiocordycipitaceae | ✅ Verified | Owner upload; consistent with yarsa-gumba.com |
| Names: Yarsagumba (यार्सागुम्बा), Yartsa Gunbu ("summer grass, winter worm"), 冬虫夏草 (zh/ja), 동충하초 (ko) | ✅ Verified | yarsa-gumba.com/origin |
| A fungus that infects a ghost-moth caterpillar underground; the stroma emerges in spring; it cannot be farmed | ✅ Verified (2 competitors agree) | yarsa-gumba.com, abherbal |
| BUTIII hubs: **Dolpa, Bajhang, Darchula, Jumla** (Dolpa & Jumla: Karnali Province; Bajhang & Darchula: Sudurpashchim Province) | ✅ Owner-supplied | Owner |
| Harvest season | ⚠️ Competitors say **May–June** (raithaane) and **May–July** (yarsa-gumba). Proposed copy: "a few weeks between May and July" | [CONFIRM WITH OWNER] |
| Altitude | ⚠️ Competitors give **3,500 m+**, **4,000 m+** and **3,000–6,000 m**. Proposed: "alpine meadows above 3,500 m" unless you know your hubs' range | [CONFIRM WITH OWNER] |
| MOQ **5 g** | ✅ Owner-supplied | ⚠️ For B2B, 5 g reads as a **sample**. Suggest "Samples from 5 g · trade lots from [__] g" [CONFIRM WITH OWNER] |
| Grades | ❌ Not supplied. See the proposed framework below | [CONFIRM WITH OWNER] |
| Moisture, packaging, lead time, payment, incoterms, shipping carrier | ❌ Not supplied | [CONFIRM WITH OWNER] |
| Legal company name, registration no., address, export licence | ❌ Not supplied (needed by Phase 7/10) | [CONFIRM WITH OWNER] |
| Permits, lab tests, export documents | ⏸ Deferred by owner. **Nothing will be shown or implied** until supplied | n/a |

### Proposed grade framework (structure only; you supply the numbers)

The trade grades whole dried pieces by **pieces per kg** (fewer pieces per kg = bigger pieces = higher grade), then by integrity and colour. The only public competitor benchmark is yarsa-gumba's A+ (≈1,800–2,200 pcs/kg, 0.30–0.45 g/piece). **These are their claims; we must not copy them as ours.**

| Field (per grade) | Example field values | Yours |
|---|---|---|
| Grade name | Premium / A / B / Broken | [CONFIRM WITH OWNER] |
| Pieces per kg (range) | e.g. "≤ 2,000" | [CONFIRM WITH OWNER] |
| Avg. body length (cm) | | [CONFIRM WITH OWNER] |
| Colour of body / stroma | golden-yellow to brown / dark brown | [CONFIRM WITH OWNER] |
| Stroma intact? Broken-piece % | | [CONFIRM WITH OWNER] |
| Moisture % | | [CONFIRM WITH OWNER] (only if measured) |
| Cleaning | soil brushed / not brushed | [CONFIRM WITH OWNER] |

---

## 4. Content outline: Yarsa Ghumba (product #1)

All copy goes into message files and is translated in Phase 11. The lines below are English drafts.

1. **Find:** the harvest film. "High above the tree line, one short season a year, a find no farm can make."
2. **Product:** the name, the object, a one-line value proposition, Request a Quote. Headline options to decide in Phase 2:
   - A. *"Wild Yarsagumba, graded for trade."*
   - B. *"From the meadows of Dolpa to your import desk."*
   - C. *"Summer grass, winter worm. Sourced like a rarity, specified like a commodity."*
3. **Names & history:** "summer grass, winter worm"; the five-language name ribbon; Tibetan record c. 15th century; Chinese materia medica (1694 / 1757). **[LEGAL REVIEW]**: keep it historical, no efficacy implied.
4. **Origin:** four hubs, two provinces, the altitude band, why the Karnali/far-west highlands matter (neutral: "prized in the trade").
5. **Rarity:** a short season, hand-found, cannot be cultivated, a shrinking harvest (sourced statement only).
6. **Traditional use:** see section 5 for the compliant wording.
7. **Anatomy:** host body · stroma · junction · cross-section (creamy interior) · apex. Mapped to the labelling sequence.
8. **Grades & specs:** grade table, spec sheet PDF, hero-object swap per grade.
9. **Sourcing & quality:** harvest → sorting → drying → checking → packing → dispatch (only the steps you actually perform [CONFIRM WITH OWNER]).
10. **Supply:** samples from 5 g, trade tiers, packaging, lead time, payment, shipping.
11. **Trust:** company documents (when supplied), why-us points, logistics map.
12. **Next from BUTIII:** locked product teasers driven by the registry.
13. **RFQ:** multi-step quote + sample request.
14. **FAQ, contact, footer:** the hero object returns; loop to top.

---

## 5. Claims policy and register: please read

Selling into the US (FDA/FTC), EU/UK (novel food and health-claims rules), Australia (TGA), Japan (PMD Act), Korea (MFDS), China/HK and the UAE, a **B2B supplier site that lists disease-treatment claims puts both you and your importer at risk.** A shipment can be held, or a listing rejected, because of what the supplier's website says. The best competitor (yarsa-gumba.com) avoids claims for exactly this reason.

| From the uploaded image / competitors | Allowed? | What we will say instead |
|---|---|---|
| Treats cancer, tumours, hepatitis B, heart disease, cholesterol, kidney/liver/bladder disorders, asthma, bronchitis, flu | ❌ Never | Nothing. These are not listed anywhere, in any language. |
| Sexual dysfunction, "Himalayan Viagra", libido, semen | ❌ Never | Nothing. |
| Chronic fatigue, energy, stamina, muscle weakness | ❌ As a claim | **[LEGAL REVIEW]** "Valued for centuries in Tibetan and Chinese traditional practice as a tonic." This is historical and attributive, with no outcome promised. |
| "Studied by scientists" | ⚠️ | **[LEGAL REVIEW]** "The subject of ongoing scientific research." No results quoted. |
| Dosage, "take 3–4 weeks", capsules | ❌ | We sell raw material to trade; no consumption advice. |
| Footer disclaimer | ✅ Required | "BUTIII supplies raw botanical material for trade. Product descriptions reflect traditional use and physical specification only and are not health claims." **[LEGAL REVIEW]** |
| "CITES Appendix II" (seen on yarsa-gumba.com) | ⚠️ Unverified | Do not mention conservation-listing status until verified with a trade lawyer or Nepal's DFRS. **[LEGAL REVIEW]** |

Translation priority: claims, spec and legal strings are tagged `needsNativeReview: "high"` in the message files (Phase 1 schema).

---

## 6. Reference code analysis

### 6.1 `3d-card-carousel.tsx` (PDF 1, bank-card carousel)

**How it works**
- N cards sit in one `preserve-3d` container (perspective 1350px). A single `progress` value (float card index) drives every card.
- Each card's `offset = i − progress` is wrapped into ±N/2 (infinite loop). Three piecewise zones (|offset| 0–1, 1–2, 2–3) interpolate `translateY`, `translateZ` and `rotateX` with smoothstep (`t²(3−2t)`), so cards flip up and over like a rolodex. Beyond 3 they're hidden.
- Input: wheel/touch/arrow keys nudge `targetProgress`; a rAF loop lerps `progress → target` (0.1) and **snaps** to the nearest integer after 180 ms idle. The mouse adds ±12–15° tilt to the centred card only (`centerFactor`).
- "Thickness" is faked with 5 stacked layers at z ±1.47px; the front face has a video plus overlay, the back has a blurred copy of the video.

**Problems if used as-is**
- `wheel` with `preventDefault` **hijacks page scroll**. That breaks Lenis/ScrollTrigger, trackpads, accessibility, and the "one continuous journey" rule.
- Writes `style.transform` for every card every frame, even when idle and off-screen (battery drain).
- Videos are hot-linked from 21st.dev/CloudFront CDNs. The default data is fake card numbers, CVVs and personal names, all unusable.
- No ARIA, no reduced-motion path, no focus management.

**How BUTIII will use the idea (rewritten, not copied)**
- **Grade carousel (Phase 6)** and **"Next from BUTIII" product registry (Phase 8)**: cards become specimen plates. The live product shows its hero frame; locked products show frosted silhouettes.
- Driven by **ScrollTrigger progress inside a pinned section** (no wheel hijack), with optional drag and arrow keys when focused.
- rAF runs only while the section is in view and stops when settled; transforms go through CSS variables.
- `role="region" aria-roledescription="carousel"`, each slide labelled. Reduced motion falls back to a plain horizontal list.
- The tilt is kept (subtle, max 8°) and switched off on touch.

### 6.2 `stone-house-scroll-hero.tsx` (PDF 2, scroll-scrubbed film)

**How it works (very well engineered)**
- **The scroll position is the playhead.** A `TRAVEL` table maps scroll progress to film seconds, interpolated by a **monotone cubic Hermite spline** (Fritsch–Carlson tangents). Flat stretches are "slow zones" where text is read; steep stretches are travel. The speed has no corners and never runs backwards.
- **Text is placed in film coordinates**, not window coordinates. A label set on the ceiling stays on the ceiling when a 16:10 screen crops the 16:9 film. The colour switches ink/white depending on whether the empty area behind it is light or dark.
- **Beats table**: each text element has enter/exit scroll windows. Exits take 1.5× longer than entrances ("let go of rather than pulled away"). Lines rise out of padded masks.
- **Exposure ramps** darken the whole frame gently, and only where text sits, over long ramps to avoid jolts. Separate ramps cover phone and tall-window layouts.
- **Hold the last frame**: it stops a few frames short of `ended` (a browser bug), then only a ≤2.5% push-in. The forest colour fades into the next section's background (a seamless hand-off).
- Seeks are rounded to whole frames, one in flight at a time. Dense stretches are re-timed with interpolated frames.
- Optional ambient Web Audio (loops + filter + one-shots), off until the user opts in. A full reduced-motion path (stills + text).

**Improvements for BUTIII**
1. **Canvas image sequences instead of `<video>` seeking.** No decoder latency and no keyframe-interval tricks; any frame is instant. We keep the **TRAVEL spline** idea and apply it to frame indices. This gives our picking film slow zones on the "find" and the "smile".
2. **Film-coordinate text anchoring**, generalised: each chapter's config lists anchor boxes in frame fractions. RTL locales mirror the anchor side automatically.
3. **Exposure ramps → per-scene "legibility veil"** in config. On mobile, text moves to a bottom sheet over a darker veil (same idea as their `EXPOSURE_NARROW`).
4. **Colour hand-off between scenes**: the last frame's dominant colour (sampled at build time) becomes the next scene's background. This is how picking (daylight) → hero (dark stage) feels continuous.
5. **All strings move to next-intl.** Their copy is hard-coded English.
6. **Audio:** offer an optional "mountain wind" ambience toggle, off by default. [CONFIRM WITH OWNER: do you want sound at all?]
7. A preload priority queue per scene; a reduced-motion path shows key stills + the full crawlable text.

**Licence:** both PDFs look like 21st.dev component prompts. I'll implement these techniques in our own code; no code or CDN assets are copied. Please confirm you're comfortable with that, or share the licence if you want closer reuse.

---

## 7. 12-scene storyboard

Stage: charcoal #232629 with grain and drifting gold dust particles; gold #B88446 accents; umber #3E271A depth layers.
Persistent UI: logo (left), language switcher + **Request a Quote** (right), chapter dots (right edge; left in RTL), "Info" drawer, "Skip intro" (scenes 0–1 only).

| # | Scene | Visual / motion | Frames | Text (side) | Transition out |
|---|---|---|---|---|---|
| 0 | **Preloader** | Seal draws in gold line-art; the three "iii" pieces fill bottom-to-top **as real load progress**; wordmark settles. | n/a | "BUTIII · Himalayan Treasures" | The seal irises open into the meadow |
| 1 | **The Find** | Picking film scrubbed on a TRAVEL spline: slow over grass, a slow zone at the first glimpse, fast through the dig, slow zone on the lift, **hold** on the harvester's smile against the sky. Light parallax on dust motes. | pick 1→121 | Left: "One short season, above the tree line." Then "No farm can make this." (placed in the empty sky/ground areas) | **Gold light-bar wipe** follows the raised piece upward; the frame darkens to the stage colour (colour hand-off) |
| 2 | **Hero reveal** | The same piece "lands" as the rotating hero, centred, god-rays on; headline, value proposition, CTA, trust strip (confirmed facts only: hubs, wild-harvested, samples from 5 g). | rot 1→24 | Centre | Object slides **right**, text exits left |
| 3 | **Names & history** | Object on the right, slow orbit; a ribbon of names drifts behind it: Yarsagumba · 冬虫夏草 · 동충하초 · Yartsa Gunbu; timeline ticks (15th c. → 1694 → 1757 → today). | rot 24→48 | Left | Glow wipe; object shrinks to top-right |
| 4 | **Four hubs** | **Depth/parallax**: 4–5 mountain layers (umber → charcoal); map of west Nepal draws in; pins drop on Dolpa, Jumla, Bajhang, Darchula; altitude counter. | (object small, idle) | Right (object top-left) | Camera "rises" through the cloud layer |
| 5 | **Season & rarity** | A May→July ring fills with scroll; a single stroma silhouette pushes through soil; text on hand-finding. | n/a | Left | Light-bar wipe |
| 6 | **Traditional use** | Object returns large, **left**, slow rotation; serif-italic quote style; legal-safe copy. | rot 48→72 | Right | **White glow wipe** into the light-box |
| 7 | **Anatomy (light-box)** | Labelling sequence on a #E6E6E6 stage; the piece splits; **HTML hotspots** (translated) attach to host, junction, cross-section, apex; macro zoom on the cross-section. | lab 1→241 | Hotspots + side card | **Dark wipe** back to stage |
| 8 | **Grades & specs** | Macro push-in (rot 72→121) behind the spec table; grade cards (adapted 3D carousel) swap the object per grade; "Download spec sheet". | rot 72→121 | Left table / right object | Object exits right |
| 9 | **Sourcing & quality** | Layered parallax timeline: harvest → sorting → drying → checking → packing → dispatch; batch-lookup UI concept (if supported). | (needs process photos) | Alternating | Glow wipe |
| 10 | **Supply terms** | Clean, calm: samples from 5 g, trade tiers, packaging, lead time, payment, shipping, with a "request exact quote" CTA. | n/a | Centre grid | Fade to deep charcoal |
| 11 | **Next from BUTIII** | Registry carousel: Yarsa Ghumba (live) + frosted silhouettes of locked products with a subtle glow; "Notify me" email capture. | n/a | Centre | Cards fold away |
| 12 | **Quote & return** | Hero object **returns centred** (rot frame 1 → full orbit loop), multi-step RFQ, then FAQ, contact, footer (language switcher), "Back to the beginning" loop. | rot loop | Centre / form | Loop to scene 1 |

**Mobile:** a separate layout. Frames are cropped to the centre 9:16 (pre-rendered 480×854 crops), text goes into bottom sheets over a veil, the 3D carousel becomes a swipe list, and parallax is reduced to 2 layers.
**Reduced motion:** a static key frame per scene + all text + forms. Same order, no scrubbing.

---

## 8. Planned scroll-timeline map (whole page)

Percentages of total desktop scroll. These are planning values; they'll be tuned in each phase.

| Scroll % | Event |
|---|---|
| 0 | Preloader done → scene 1 starts; "Skip intro" visible |
| 0–4 | Picking: grass, first glimpse (slow zone) |
| 4–8 | Dig + pull (fast) |
| 8–11 | Lift into the sky (slow zone), line 2 |
| 11–13 | Hold on the smile → gold light-bar wipe, colour hand-off |
| 13–19 | Hero reveal (rot 1→24), headline/CTA/trust strip; sticky CTA activates in the header at 19% |
| 19–27 | Names & history; object right |
| 27–35 | Four hubs parallax + map pins |
| 35–41 | Season ring, rarity |
| 41–47 | Traditional use; object left |
| 47–49 | White glow wipe |
| 49–60 | Anatomy light-box (lab 1→241) + hotspots |
| 60–62 | Dark wipe |
| 62–71 | Macro push-in + specs + grade carousel |
| 71–79 | Sourcing timeline parallax |
| 79–84 | Supply terms |
| 84–89 | Next from BUTIII |
| 89–96 | Hero returns + RFQ |
| 96–100 | FAQ, contact, footer, loop link |

---

## 9. Launch locales (proposed from your answer)

| Market | Locale | Script / direction | Default for countries |
|---|---|---|---|
| China | `zh-CN` | Simplified | CN |
| Hong Kong | `zh-HK` | Traditional | HK, MO |
| Thailand | `th` | Thai (no word spaces, needs line-break handling) | TH |
| Vietnam | `vi` | Latin + diacritics | VN |
| Korea | `ko` | Hangul | KR |
| Japan | `ja` | Japanese | JP |
| United States (global default) | `en` | Latin | US, GB, AU, all unmapped countries |
| Russia | `ru` | Cyrillic | RU (+ BY, KZ?) |
| Germany / Austria | `de` | Latin | DE, AT, CH |
| France | `fr` | Latin | FR, BE, (CH) |
| Italy | `it` | Latin | IT |
| Dubai / UAE | `ar` (RTL) **or** `en` | Arabic RTL | AE, SA … see question below |

Fonts (self-hosted, subset): a display serif-italic (e.g. Cormorant / Fraunces family, chosen in Phase 1), a clean sans (Inter-class), **Noto Serif/Sans SC, TC, JP, KR**, **Noto Sans Thai**, **Noto Naskh/Kufi Arabic**, all loaded per locale only.

---

## 10. Phase 0 test checklist (owner)

- [ ] Every ✅ fact in section 3 is correct for **your** business
- [ ] Altitude and harvest season confirmed
- [ ] Grade framework fields: fill in or tell me your grade names
- [ ] Claims policy (section 5) accepted; legal reviewer identified, if any
- [ ] Locale table (section 9) confirmed, including the Dubai and Taiwan questions
- [ ] Storyboard order (section 7) approved or corrected
- [ ] Harvester image consent status confirmed
- [ ] Re-export of labelling frames **without labels** possible?
- [ ] SVG / transparent logo files available?
- [ ] Reference-code licence confirmed

## 11. Self-review

**Three things that could be better**
1. **dolpoyarsa.com could not be analysed** (the site didn't respond). The comparison has one gap; paste its text or recheck later.
2. Grade definitions are a framework without numbers. Phases 4/6 can't be finished until you fill them in, and that's the most important trust element for a B2B buyer.
3. The frames are 1280×720 with an opaque background. The "object travels left/right" effect will use edge feathering, which works but is less clean than an alpha-channel export.

**One "wow" upgrade idea**
**The seamless hand-off:** the harvester lifts the piece toward the sky in the last picking frame. We track that piece's screen position (a hand-keyed path over ~10 frames) and use it as the origin of the light-bar wipe. The rotating hero then starts at **exactly that position and scale** before gliding to centre, so the wild piece *becomes* the product. One continuous object from meadow to specimen.

**Risks**
- **Claims risk** if the "used to help treat" content ends up anywhere (including translations or image alt text). Mitigated by the claims register and review tags.
- **Weight/performance:** three sequences = 483 frames. Without per-scene lazy loading and the mobile tier, LCP will fail. Phase 1–2 builds the loader with budgets: scene 1 under 1.5 MB before first scrub, LCP < 2.5 s using a poster image.
- **Baked-in English labels** in a 12-language site look unprofessional to CN/JP/KR buyers, the primary markets. Needs a re-export.
- **Image rights:** the harvester's likeness (if a real person) and the reference-code licence.
