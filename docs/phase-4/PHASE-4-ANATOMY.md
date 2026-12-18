# Phase 4: anatomy, close-ups and the calm pass

Chapter 8 of the journey (`anatomy`). It also covers the swap to the upscaled films and the site-wide calm-motion pass.

## Assets

| Asset | Source | Treatment |
|---|---|---|
| Films `picking`, `hero-rotate`, `hero-anatomy` | Owner's 2K upscales (121 / 121 / 241 frames, 1920×1080) | The last frame of each film was a stray shot, so it is replaced with the frame before it. `npm run frames` now writes three tiers: **h** 1920 (desktop at ≥ 1900 device px), **d** 1280 and **m** 960. |
| `hero-anatomy` backdrop | Studio white with guide lines baked in | Matted onto the stage colour with `scripts/matte-backdrop.py`: a border flood-fill of neutral pixels, a closing step that swallows the guide lines, a 2 px choke and edge decontamination. The site keeps one dark background, and our own lines replace the baked ones. |
| Close-ups 16, 17, 18, 19, 21 | Owner (rights confirmed) | Captions cropped off, then matted the same way. The cross-section (19) uses `--warm=52`, which also removes its warm cast shadow. Outputs: `macro-junction`, `macro-segments`, `macro-apex`, `macro-section`, `macro-ventral`. |
| Close-ups 15 and 20 | Owner | **Not used.** 15 is a composite sheet and 20 has measurement labels baked in, which would bring back the text overlays we are removing. They can return as a spec plate in Phase 6 if wanted. |
| Light-box | Owner's MorphGallery reference (light_box_visuals.pdf) | Re-implemented in `src/motion/morph.ts` and `src/components/ui/MorphLightbox.tsx`. |

## Content changes

- **"Natural, rounded tip"** replaces "Natural, unbroken tip" in all 12 languages, because the apex close-up shows a crack. Check this with the owner and keep any grade wording about broken pieces consistent with it.
- New keys under `chapters.anatomy`:
  - `hint`;
  - `closeups.*` (alt text, purely descriptive);
  - `ui.close`, `ui.prev`, `ui.next`;
  - `ui.of` and `ui.open` (read raw, with `{n}`, `{total}` and `{part}` placeholders).
- Which part of the piece each label points to was measured on the held frames, on a 0..1 grid (`yarsa-ghumba.ts`, `scene.parts`).

## Scroll timeline (anatomy, desktop 3.2 viewports / mobile 2.6)

| p | Stage (film `hero-anatomy`) | Scene |
|---|---|---|
| 0 → 0.08 | The piece fades in on the stage colour, right of the copy. | – |
| 0.08 → 0.26 | The whole piece; the film splits it into host, cross-section and stroma (frames 0→90). | – |
| 0.26 → 0.74 | The three pieces hold still (frames 90→160). | 0.29–0.46: five guide lines draw one after another from each part. Each name then lights letter by letter as its line arrives, followed by its note. Labels and dots are clickable while the scene is fully shown. |
| ~0.69 | The copy lets go. | 0.69 → 0.74: the labels fade. |
| 0.74 → 1 | The pieces drift back together (frames 160→240) and fade out over 0.92 → 1. | – |

**Phones:**
- The piece rides the top of the screen and the copy starts just below it.
- Numbered points sit on the piece, and the copy has numbered chips to match. The chips are hidden on short screens (under 700 px tall).
- No lines are drawn.

**Light-box:**
- **Opening:** the photo grows out of the part on the stage, or out of the tile when the scene is static. Its corners arrive on different beats. The highlights carry a light gold wash that drains to full colour as it lands.
- **Moving through the parts:** arrows, ← →, or a swipe move to the next part. The current photo leaves sideways as the next one enters.
- **Closing:** Esc or a click on the backdrop closes it, and the photo flies back into the piece.
- **Edges:** shadows keep the page colour, and the edges feather out (18 px). There is never a light sheet or a visible rectangle.

**Reduced motion:** the same labelled diagram is drawn complete and still, and the light-box opens without the morph. **No JavaScript:** a captioned grid of the five close-ups. Every state is crawlable HTML (labels, notes, alt text).

## Calm pass (site-wide)

Removed:
- bloom (find→hero and hero);
- light rays and shafts;
- the white-glow and dark wipes;
- the twinkle and streak particles;
- the grain jitter;
- the map pulse ring;
- the light anatomy theme.

What changed instead:
- **Theme:** the whole journey stays on one dark stage.
- **Find → hero dive:** it used to pass through a bright sky, which flashed. It now dims steadily into the stage colour.
- **Chapter hand-offs:** a single faint gold hairline.
