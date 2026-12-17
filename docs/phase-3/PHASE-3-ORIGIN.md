# Phase 3: history and origin

Chapters 3–6 of the journey: **names → hubs (map) → highlands (photo flight) → season (calendar)**.

## Sources and licences

| Asset | Source | Notes |
|---|---|---|
| Nepal province and district outlines | [geoJSON-Nepal](https://github.com/mesaugat/geoJSON-Nepal) by Saugat Acharya, MIT licence | `npm run map` builds `src/content/map.generated.ts` (45 KB, simplified). The raw files sit in `assets-src/geo/`, which git ignores. |
| Photos: high-camp, chorten-valley, prayer-flags-pass, harvest-camp, harvesters-mist | Owner, who confirms they hold the rights ("from my village") | `npm run photos`. Captions are descriptive only. **Which district each photo shows: [CONFIRM WITH OWNER]**. Once confirmed, a plate can carry its hub name and light that hub on the map. |
| Names in native scripts | `src/content/names.json` | These are names, so they are not translated. Language labels come from `Intl.DisplayNames` in the visitor's language. `build-fonts` subsets Noto Serif (Devanagari, Tibetan, SC/TC/JP/KR) to exactly these glyphs, about 37 KB in total. |
| History dates | Phase 0 research | Tibetan texts: 15th century (Zurkhar Nyamnyi Dorje). Chinese materia medica: 17th century (Ben Cao Bei Yao, 1694). **[LEGAL REVIEW]**: historical only, no efficacy implied. |
| Season | Owner | "Depends, but mostly between May and June". The calendar lights May–June and states that timing varies from year to year. |

## Parallax reference code

It did not arrive with the Phase 3 upload. The flight is an original implementation: one CSS perspective space, with plates placed in depth from the chapter's scroll progress. If the reference is re-uploaded, its ideas can be folded in.

## Scroll timeline

Progress p in each chapter runs 0 to 1. The copy is pinned until the "hold" point (1 − viewport / section height).

| Chapter (desktop / mobile length) | p | What happens |
|---|---|---|
| names (1.8 / 2.0) | 0 → hold | The piece turns (frames 24→48) and moves aside. The names roll through 6 scripts like an odometer, settling on each one. The timeline shows 15th c. → 17th c. → today (desktop only). |
| hubs (2.2 / 2.0) | 0 → 0.17 | The piece flies to the hub cluster's screen point and shrinks. The map outline draws. |
|  | 0.15 → 0.3 | The piece dissolves into a gold pulse at the cluster. Province and Kathmandu labels appear. |
|  | 0.2 → 0.56 | The camera zooms into the far west (2.1× on desktop, 1.4× on mobile), anchored on the cluster. |
|  | 0.3 → 0.64 | Dolpa, Jumla, Bajhang and Darchula light up in turn, each with a pinned label. |
|  | hold → 0.86 | The copy leaves. The finished map holds alone. |
|  | 0.86 → 1 | Cross-fade into the highlands. |
| highlands (2.6 / 2.2) | −0.14 → 0.03 | The scene fades in while the map fades out. |
|  | 0 → 0.9 | The camera flies through 5 photo plates with mist between them: pass → chorten → camp → mist → tents. |
|  | 0.88 → 1 | Fade to the stage. The piece returns in season. |
| season (1.6 / 1.8) | 0 → 0.3 | The piece re-enters on the right with a halo. |
|  | 0.1·hold → 0.9·hold | A light sweeps January to December. May and June light up as it passes them. |

With no JavaScript or with reduced motion, the scenes are static. The map shows all hubs lit, the photos form a captioned gallery, the names are a list, and the calendar is lit. The text in every case is server-rendered HTML.
