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
