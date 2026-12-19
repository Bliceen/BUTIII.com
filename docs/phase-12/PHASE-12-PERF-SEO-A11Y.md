# Phase 12: performance, search, accessibility

## Accessibility (axe-core 4, WCAG 2 A/AA rules)

| Page / state | Before | After |
|---|---|---|
| /en desktop | 24 contrast, no visible h1 | clean |
| /en phone | 18 contrast, no visible h1, CTA bar outside landmarks | clean |
| /ja desktop | button names mismatched | clean |
| /ru, /de, /zh-CN, legal pages | (not run) | clean |
| Reduced motion | contrast, name mismatch | clean |
| Language menu, info drawer, close-up viewer, quote step 2, FAQ open (phone + desktop) | drawer role, loader nesting, contrast | clean |

The only remaining axe note is a headline caught mid-animation (it reads at full contrast once in).

**The big one: copy was invisible to screen readers and keyboards until scrolled to.** The scroll
reveals used GSAP `autoAlpha`, which sets `visibility: hidden`; every chapter not yet on screen
(and every one already read) dropped out of the accessibility tree, and Tab skipped its links
(the hero quote button, anatomy views, supply, the notify form...). Reveals now animate opacity
only; faded-out copy stops taking clicks, and focusing into it brings it back.

Also:
- The quote form's "Quantity ✓" showed while the field was empty (the g/kg picker counted).
- Chapter dots over the footer: hidden, but still focusable invisibly; they come back on focus.
- Process steps ahead of the reader dimmed less (readable at rest); half-opacity labels lifted
  (table head, FAQ count, document notes, upcoming products, drag hint).
- Phone quote bar is a labelled `<aside>`; the hero chip row (scrolls sideways on phones) is
  keyboard-scrollable; preloader is a labelled region whose progress bar no longer wraps the
  skip button; info drawer is a `div role="dialog"`.
- Sound / language buttons in ja, ko, zh-CN, zh-HK, zh-TW and de now include their visible word
  in their spoken name (WCAG 2.5.3).

## Search
Checked and already in place: per-locale title, description, canonical, 13 hreflang links
(+ x-default), `og:` / Twitter cards with a 1200x630 image, robots, sitemap (36 URLs with
alternates), one h1 per page, `lang` per locale, all images with alt, FAQPage data.
Added: a `WebSite` node (in the page language, published by the Organization) in one JSON-LD
graph with the Organization.

## Languages
German and Russian toured on iPhone 13 and iPhone SE, German on a 1280 laptop:
- Headlines lost the space before a spaced dash or colon ("В основе— A+."): the word splitter
  glued "—" onto the bare space. New `glueWords` keeps it with the previous word over a
  no-break space (also French « », : ; and Japanese 「」), with unit tests.
- Russian «рассортированная» overflowed a 320px screen: the hero steps down below 360px only.
- The full specification table fits 320px in every language.

## Performance
- The `motion` animation library is gone: the preloader's flight uses the browser's Web
  Animations API and the info drawer a CSS transition (same curves). JS loaded on the page:
  971 KB -> 849 KB raw.
- Desktop LCP ~0.24-0.35 s, CLS 0. Phone (4x CPU, slow 4G) LCP ~0.9-1.25 s, CLS 0; TBT stays
  in the noisy 1.1-1.4 s band of headless software rendering.

## Checked
Tests 49/49 (4 new), tsc, lint, i18n (12 locales, 513 keys), build; reduced motion and no-JS on
phone and desktop; keyboard order through the whole page with a visible ring at every stop.
