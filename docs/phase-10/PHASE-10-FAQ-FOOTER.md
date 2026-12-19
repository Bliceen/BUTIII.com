# Phase 10: FAQ, footer, legal pages (and the quote sheet, refined)

![Phase 10 sheet](faq-footer-sheet.jpg)

## Owner decisions applied
- **7 days = dispatch** from Nepal, by air, within 7 days of order confirmation (terms row, needed-by
  hint, receipt, FAQ, terms page).
- **Air shipments for now**: the delivery terms are the Incoterms® 2020 rules for any mode
  (EXW, FCA, CPT, CIP, DAP) plus "please advise"; DDP removed (server falls back to "advise").
- **WeChat QR**: left out until the owner sends it.
- **Footer**: Sharad Agro Industries Pvt. Ltd., head office Ghattekulo, Kathmandu, Nepal; email,
  phone/WhatsApp, WeChat; social icons shown as "coming soon" until links arrive; registration
  number left out until given.
- **Privacy notice and terms**: drafted (lawyer review before launch).

## What changed
- **Quote sheet**: the destination list is now a paper picker on desktop (search in the page
  language, in English or by ISO code; arrows, Enter, Escape; main markets first). Phones keep
  their own wheel/sheet, now light on paper (`color-scheme: light` fixes the black list in the
  screenshot, also for the date picker). Delivery terms as cards with an "Air freight" note. Ink
  line drawn under the field in focus; a tick by each label once filled in correctly. "Needed
  by" starts 7 days out. Privacy link under the send button.
- **FAQ chapter** (after the quote): 12 questions in 3 topics, chips, search, exclusive accordion
  (`<details name>`: works without JS), smooth unfold, deep links (`#faq-shipping`), copy link,
  action per answer (order a sample, compare grades...). FAQPage structured data.
- **Footer**: brand + about + socials, Explore, Contact (+ head office), Company (legal pages,
  language), disclaimer, back to top, rising BUTIII wordmark (CSS scroll timeline).
- **Legal pages** `/{locale}/privacy`, `/{locale}/terms`: translated summary, English full text,
  contents, print styles; canonical + hreflang; in the sitemap (36 URLs).
- **Fix**: copy below the quote now reveals on arrival (ScrollTrigger re-measures when the page
  height changes after hydration).
- `docs/OWNER-UPDATES.md`: every pending owner item in one list.

## Scroll map (end of page)
… Next from BUTIII → **Request a quote** (object bows out at 82–100%) → **FAQ** (stage quiet,
sticky heading + ask card on desktop) → **Footer** (wordmark rises).

## Test checklist
- `npm test` 45/45 · `tsc` · `lint` · `i18n:check` 12 × 513 keys · build OK.
- Browser: desktop picker (error, open, search "viet", Enter), draft survives reload, FAQ chip /
  search / no-match, deep link `/de#faq-shipping`, legal en + zh-CN, iPhone (ja) native select +
  FAQ + footer + privacy, no-JS (vi) FAQ opens and quote posts to `#quote-ok`, reduced motion (fr).
  No console errors.
