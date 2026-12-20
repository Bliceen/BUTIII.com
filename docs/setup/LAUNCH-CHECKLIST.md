# Launch checklist: butiii.com

Work top to bottom. Each step says where to click and how to know it worked.
Nothing here needs code changes; secrets go only into Vercel, never into chat or the repository.

## A. Before switching the domain on

- [ ] **Merge to main.** The production deployment builds from `main`.
- [ ] **Owner items 1–5** in [OWNER-UPDATES.md](../OWNER-UPDATES.md) answered, or consciously deferred.
      Item 2 (lawyer review of privacy notice and terms) is the one not to skip.
- [ ] **Leads delivery set** (one or both): [Google Sheet](LEADS-SETUP.md) and/or [Resend](RESEND-SETUP.md).
      Without either, the live form tells buyers to email or WhatsApp instead; nothing is lost,
      but nothing arrives automatically either.

## B. Connect butiii.com in Vercel

Done already: `butiii.com` added in Vercel → **Domains** with "Redirect apex domains to www" ticked,
so the site lives at **www.butiii.com** and butiii.com forwards to it.

1. **Registrar** (once their support has fixed the Nameservers page) → **Nameservers** →
   "Use custom nameservers" → Nameserver 1 `ns1.vercel-dns.com`, Nameserver 2 `ns2.vercel-dns.com`
   (use the exact values Vercel's Domains page shows), clear the others → **Save**.
2. Vercel → **Domains**: wait until both rows show **Valid Configuration** (minutes to a few hours,
   rarely 48). Vercel issues HTTPS itself. From now on every DNS record (including Resend's) is
   added in Vercel: team **Domains → butiii.com → DNS Records**.
3. Vercel → **Environment Variables → Add** (Production only):
   `NEXT_PUBLIC_SITE_URL` = `https://www.butiii.com`.
4. **Deployments** → top one → **⋯ → Redeploy**. Every canonical link, hreflang, sitemap entry and
   share image now points at www.butiii.com.

## C. Check the live site (10 minutes)

| Check | How | Expected |
|---|---|---|
| Redirects | open `http://butiii.com`, `https://butiii.com` | both end at `https://www.butiii.com/<language>` |
| Indexable | browser DevTools → Network → the page → Response headers | **no** `X-Robots-Tag` on www.butiii.com |
| Previews hidden | the same on `butiiicom.vercel.app` | `X-Robots-Tag: noindex, nofollow` |
| Security headers | securityheaders.com → www.butiii.com | HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy present |
| Sitemap | `https://www.butiii.com/sitemap.xml` | 36 URLs, all starting `https://www.butiii.com/` |
| robots | `https://www.butiii.com/robots.txt` | `Sitemap: https://www.butiii.com/sitemap.xml` |
| Share card | paste `https://www.butiii.com/en` into WhatsApp (to yourself) | the BUTIII image and title appear |
| Quote form | send one with company "TEST" | reference shown; email/sheet row arrives |
| Quote form, no JavaScript | see RESEND-SETUP step 5 | still arrives |
| Notify form | your own email | row/email arrives |
| Languages | footer language menu: open 3–4, including 中文 and 日本語 | page is in that language, nothing in English that should not be |
| Phone | open on an iPhone and an Android phone | sticky "Request a quote" bar; grades cards clean |
| Speed | pagespeed.web.dev → www.butiii.com/en | LCP under 2.5 s on mobile, CLS ~0 |
| Structured data | search.google.com/test/rich-results → www.butiii.com/en | Organization, WebSite and FAQPage found, no errors |

## D. Tell search engines

1. **Google Search Console** (search.google.com/search-console) → **Add property → Domain** → `butiii.com`.
   It gives a TXT record; add it at the DNS host (Vercel Domains or your registrar) → **Verify**.
   Then **Sitemaps** → submit `https://www.butiii.com/sitemap.xml`. Use **URL inspection** on
   `https://www.butiii.com/en` → **Request indexing**.
2. **Bing Webmaster Tools** (bing.com/webmasters) → **Import from Google Search Console**. One click; it
   also feeds DuckDuckGo and Yahoo.
3. Optional, for the markets in the language list:
   - **Yandex Webmaster** (Russian buyers), **Naver Search Advisor** (Korea): add the site, verify with a
     DNS TXT or meta method they offer, submit the same sitemap.
   - **Baidu** (mainland China) usually requires a Chinese phone number for the account; skip unless
     a partner in China can register it.

The first pages usually appear in Google within days; ranking for "Yarsagumba supplier" style searches
takes weeks to months and depends on links from elsewhere (trade directories, your social profiles).

## E. First week

- [ ] Search Console → **Pages**: the 12 home pages and 24 legal pages move to "Indexed". "Alternate page
      with proper canonical tag" for some is normal.
- [ ] Answer every quote within the promised 2 business days.
- [ ] Send a few existing contacts the link and ask whether the form and email worked for them.
- [ ] Owner items 6–13 as they become available.

## What is already done in code

- `X-Robots-Tag: noindex, nofollow` on every host except butiii.com / www.butiii.com, so preview and
  `*.vercel.app` copies never compete with the real site in search.
- HSTS (2 years, subdomains; not preloaded), `X-Frame-Options: DENY` and `frame-ancestors 'none'`,
  `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a Permissions-Policy that turns off
  camera, microphone, location, payment and USB, and `form-action 'self'`.
  **Note:** HSTS with subdomains means every `*.butiii.com` address must serve HTTPS. Vercel and
  Resend do; keep it in mind if a subdomain is ever pointed somewhere else.
- A web manifest (name, colour, icon) for "Add to Home Screen".
- An error page in all 12 languages with "try again", "back to BUTIII" and the company email, should
  anything ever fail to render.
- Lead emails as a readable table with a plain-text copy; failures are logged by status only.
