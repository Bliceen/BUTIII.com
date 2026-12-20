# Phase 13: launch readiness

The site itself was finished in Phases 0–12. This phase makes it safe to put on butiii.com and
gives the owner the exact steps to do so.

## What changed

| Area | Change |
|---|---|
| Search | `X-Robots-Tag: noindex, nofollow` on every host except butiii.com and www.butiii.com (`next.config.ts`). Previews and `butiiicom.vercel.app` can no longer be indexed as a duplicate of the real site. |
| Security | HSTS (2 years, subdomains), `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`, `form-action 'self'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (camera, microphone, location, payment, USB off). No script CSP: Next's streamed inline scripts and the JSON-LD would need nonces, which would make every page dynamic. |
| Lead email | Resend emails now carry an HTML table (escaped) plus the plain-text copy. Webhook and Resend failures are logged as `[leads] … refused <status>` / `unreachable <error name>`, never with the key or the buyer's details. |
| Error page | `src/app/[locale]/error.tsx`: "try again", "back to BUTIII" and the company email, in all 12 languages (`error.*` keys; 516 keys per locale). |
| Manifest | `src/app/manifest.ts` (`/manifest.webmanifest`): name, colours, icons. |
| Docs | `docs/setup/RESEND-SETUP.md` (account, DNS records incl. DMARC, API key, Vercel variables, test, troubleshooting by log line), `docs/setup/LAUNCH-CHECKLIST.md` (domain, env, live checks, Search Console/Bing, first week), `LEADS-SETUP.md` and `OWNER-UPDATES.md` point to them. |
| Tests | `tests/quote.test.ts`: lead email HTML escapes buyer input, keeps line breaks and the WhatsApp link (50 tests). |

## Verified

- `npm test` 50/50, `tsc`, `lint`, `i18n:check` (12 × 516 keys), `next build`.
- Headers with `Host:` butiii.com / www.butiii.com: no `X-Robots-Tag`; butiiicom.vercel.app,
  notbutiii.com, localhost: `noindex, nofollow`. Security headers on all.
- `/en` desktop and phone: no console errors or warnings with the new headers; axe (phone) clean.
- No-JS quote POST still answers `303` to the page (with no delivery target reachable: the
  "send it directly" fallback, as designed). Failure log line contains only the error name.
- `/manifest.webmanifest` served; sitemap has 36 URLs.

## Not done here (needs the owner)

Domain connection, `NEXT_PUBLIC_SITE_URL`, Resend account/DNS/key, Search Console verification:
all are account actions, written step by step in `docs/setup/LAUNCH-CHECKLIST.md`.

## Final smoothness pass

Measured with a per-section trace profiler (main-thread script/style/layout/paint and raster time
while scrolling the whole page; headless Chromium, software rendering, so relative numbers matter).

| Section (desktop) | Raster before | Raster after | Change |
|---|---|---|---|
| Highlands fly-through | 501 ms | ~125 ms | The far-plate "haze" was a dark overlay driven by a CSS variable, repainting every photo each frame. Now the picture's own opacity on its own layer: composited, no repaint. Captions keep full strength. |
| Grades carousel | 957 ms | ~70 ms | Card shade and sheen get their own layers (opacity only); the front-card gold rim rides on the sheen instead of a per-frame box-shadow; the card buttons drop a backdrop blur (re-sampled each frame inside a turning 3D card); the drum stops redrawing once it has settled. |

Phone fixes:
- **Grade cards on short phone screens** (390×664, the iPhone 13 with Safari's bars showing):
  the card shrank to ~200 px and its text overlapped. Cards under 280 px now show tag, grade and
  its link only (the grade table just below has the specs). Under 220 px of space (360×640,
  320×568) the drum is hidden rather than shown half behind the copy.

Verified after: tests 50/50, tsc, lint, i18n; axe clean on /en desktop and phone; no console errors;
desktop LCP 0.22 s, phone LCP 0.96 s, CLS 0; full phone tour and grade cards at 360×640, 375×667,
390×664, 390×844, 414×736 checked by screenshot.
