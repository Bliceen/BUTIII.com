# Phase 6 — Grades & packaging

## What shipped
- **Grade drum** (`src/components/scenes/GradeCarousel.tsx`): four cards in a pinned 3D drum
  (A+ core, A seasonal, 5 g paid sample, packing). It combines the reference
  rolodex (bank-card ratio 1.586, stacked edge), the arc gallery (curved path) and the
  pinwheel (spring settle). Scroll-scrubbed, holds 50% of each step on a card, numbered
  index links jump to a card, mouse tilt on fine pointers only, paused off screen.
- **Compact comparison table** (crawlable HTML) under the pin: A+ vs A; A values say "On quotation".
  The full spec sheet sits in a `<details>`.
- Packaging copy everywhere: "Agreed on quotation" (status confirmed). No packaging photo:
  a line drawing (pouch inside case) stands in.
- Reduced motion / no JS: a static grid of the same cards plus the table.

## Scroll map (grades, 3.2 screens desktop / 3 phone)
| p | What happens |
|---|---|
| 0–0.08 | Copy reveals, A+ card front |
| 0.08–0.86 | Drum turns A+ → A → Sample → Packing, 50% hold per card |
| 0.86–1 | Rests on Packing, then the table scrolls in |

## Phase 5 feedback fixed in this round
Share image origin (`src/lib/site.ts`); hero jitter (ticker order, monotonic fallback frames,
look-ahead tied to scroll speed); fast-scroll photo warm-up (`PhotoWarmup`); white underbody trimmed and
sharpened (`scripts/clean-underbody.py`, originals in `assets-src/raw/macro-pre-clean/`);
click the body part itself to open the light-box; Dolpa chorten in frame; header fade; taller process photos
on phones; altitude count-up at the map pin.

![sheet](grades-sheet.jpg)
