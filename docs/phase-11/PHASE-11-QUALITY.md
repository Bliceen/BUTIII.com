# Phase 11: quality and smoothness, desktop and phone

![Phone, sections 1-7](phone-sheet-1.jpg)
![Phone, sections 7-11](phone-sheet-2.jpg)
![Phone, sections 11-16 + footer](phone-sheet-3.jpg)
![Desktop, 1-8](desktop-sheet-1.jpg)
![Desktop, 8-16 + footer](desktop-sheet-2.jpg)

## Measured (production build, headless Chromium)

| | Before | After |
|---|---|---|
| Desktop LCP / CLS / TBT | 408 ms / 0 / 54 ms | 240 ms / 0 / ~77 ms |
| Phone LCP (4x CPU, slow 4G) | ~1.0 s | ~0.85-1.1 s |
| Phone CLS | 0 | 0-0.004 |
| Phone mount effects (our code) | ~1.1 s | ~0.2 s |
| Phone idle CPU at rest (4x CPU) | ~85% busy | ~45-50% busy |
| HTML | 361 KB (90 KB gz) | 316 KB |
| Sourcing/fly map inset paths | 27.5 KB | 8.6 KB |

Phone TBT stays noisy in headless software rendering (600-1500 ms, run to run); most of what is
left is native style/layout of the 2,400-node page (243 of them the country `<option>`s the
no-JS form needs). Frame timings are relative only (software raster).

## Smoothness
- **No layout thrash at hydration.** Scenes read the viewport from one cached `viewport()`
  (`src/motion/viewport.ts`) instead of `innerWidth`/`matchMedia` per component; section
  progress reads every rect first, then runs the callbacks; scenes measure once (ResizeObserver)
  instead of at mount and again on observe.
- **Setup off the critical path.** CopyReveal and Headlines prepare the sections on screen at
  once and the rest in idle slices (`src/motion/idle.ts`); ScrollTrigger refreshes once at the end.
- **Dust at rest**: 24 fps (phone) / 30 fps (desktop) while the page is still, every frame while
  it moves: same look, half the compositing.
- **Paused when unseen**: the Pinwheel shimmer (an infinite CSS loop) pauses off screen; it was
  forcing a style flush on every frame anywhere on the page.
- **Sound equaliser** animates `transform` instead of `height` (no header re-layout per frame).
- **No backdrop blur on scrolling chrome** (header buttons, carousel CTA, WhatsApp chip, quote
  direct links, FAQ ask card): solid tinted fills instead, the same look without a blur pass per
  frame on phones.
- **Hydration**: an experiment with one Suspense boundary per chapter was reverted: page-level
  effects touched chapters that had not hydrated yet and React rebuilt them (error #418).
  Production now loads with no console errors (checked on phone and desktop, JS, reduced motion
  and no-JS).

## Per-section polish
- **Header**: one definitive fade veil under the header (an old unlayered rule had been
  silently overriding the Phase 6 fade); lighter on the opening film.
- **Chapter dots**: the label shows on arrival for ~3 s, then only on hover/focus; dots fade out
  over the footer.
- **Phone band**: `BandMeter` measures the free space above each chapter's copy (`--band`); the
  grade cards, the sourcing cards and the document fan size themselves to fit it, so nothing
  sits under the copy or the header on short phones.
- **Phone copy**: stronger scrim behind text over the film; lead text 1.04rem.
- **Hero → tradition on phone**: the specimen keys re-placed so it sits above the copy in every
  chapter and never crosses the text.
- **Season → tradition on desktop**: the specimen fades out on the right and back in on the left
  instead of sliding behind the copy.
- **Grades**: desktop carousel fades at top and bottom (mask); phone cards sized to the band.
- **Trust**: the three figures on one row on phones.
- **Sourcing / hubs map on phone**: secondary labels hidden; map labels get a halo for contrast.
- **Fly-through**: the inset map uses a coarse path set (8.6 KB); hidden on phones while the
  plates run; on a 1280px laptop the headline now wraps clear of the photo plate.
- **Grades table at 320px**: fixed columns and breakable words: fits the screen.

## Checked
Desktop 1440x900, laptop 1280x720, iPhone 13, iPhone SE (320), reduced motion (desktop + phone),
no JS (desktop + phone): no horizontal scroll, no page errors. Tests 45/45, tsc, lint, i18n
(12 locales, 513 keys), build.
