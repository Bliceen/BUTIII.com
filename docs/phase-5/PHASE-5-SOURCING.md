# Phase 5: Sourcing, process, and light-box extras

## What changed

### Sourcing: four hubs on a wheel, pinned to the map (`ArcScene.tsx`)
- The four hub photos sit on a slow wheel that turns with the scroll and holds on each card.
- As a card holds:
  - its district lights up on a map of the far west;
  - a fine gold thread draws from the card down to that district.
- Hub photos:

  | Hub | Photo | Status |
  |---|---|---|
  | Dolpa | `chorten-valley` (the temple photo) | Owner's instruction |
  | Jumla | `high-camp` | Illustrative [CONFIRM WITH OWNER] |
  | Bajhang | `harvest-camp` | Illustrative [CONFIRM WITH OWNER] |
  | Darchula | `prayer-flags-pass` | Illustrative [CONFIRM WITH OWNER] |
- Phones: smaller cards at the top and no map; the copy names each hub with its province.
- No JS or reduced motion: a row of four captioned cards, with the map below and every hub lit.

### Process: a timeline drawn by the scroll (`ProcessTimeline.tsx`)
- Built from the owner's scroll-timeline reference.
- A gold line draws through six steps as the middle of the screen reaches each one: harvest, cleaning, drying, grading, packing, dispatch.
- Each step pairs a photo with one fact chip, using only facts already established:
  - May–June, 4,000–6,000 m;
  - ≤10% moisture (indicative);
  - ≈1,800–2,200 pcs/kg (A+);
  - one grade per lot;
  - from a 5 g sample.
- The section is not pinned, so it is as tall as its content.
- On phones the line moves to the left, with each photo above its text.
- Without JS it is a plain ordered list.

### Anatomy and light-box
- Two new plates from the owner's close-ups, with labels, shadows and the measurement marks removed:
  - **The whole piece** (image 20);
  - **Four sides** (image 15).
- Both appear as "More views" links in the copy and in the static grid, which now has 7 tiles.
- **Press and hold to zoom:**
  - holding for 220 ms magnifies up to 2.6× around the pointer;
  - the caption and buttons fade while you hold;
  - the box stays open when you let go;
  - a drag of more than 12 px still counts as a swipe.

### Language and polish
- All new strings are in 12 locales (236/236 keys). `_review.json` lists the new high-priority strings and the items to confirm with the owner.
- Chinese, Japanese and Korean text uses strict line breaking; Korean breaks only between words.

### Getting ready for Vercel
- Frame URLs now carry `?v=<bytes>`, so a re-encoded film can never be served stale from the long-term cache on `/sequences`.
- The share image is now `public/brand/og.jpg`, declared in the metadata. Every locale gets an absolute `og:image` and `twitter:image`, and the build gives no metadataBase warning.
- A new test, `tests/content.test.ts`, checks that every hub, process step and extra plate has a photo and its strings.

## Scroll-timeline map

**Sourcing chapter** (2.6 screens on desktop, 2.3 on phones):

| Scroll progress | What happens |
|---|---|
| 0 – 0.10 | The film piece from the previous chapter fades out. |
| 0.03 – 0.14 | The wheel fades in. |
| 0.14 – 0.80 | The wheel turns through Dolpa → Jumla → Bajhang → Darchula. It holds 46% of each step, and the district and thread light while it holds. |
| 0.90 – 1.00 | The wheel fades out. |

**Process chapter** (as tall as its content): the line fills to the middle of the screen. Each step lights over a short window just before and after the line reaches its dot.

## Screenshots
- `sourcing-desktop.jpg`
- `sourcing-mobile-zh-CN.jpg`
- `process-desktop.jpg`
- `mobile-zh-CN-vi.jpg`
- `lightbox-reduced-nojs.jpg`
