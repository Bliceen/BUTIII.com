# Owner updates: what BUTIII still needs from you

One list of everything the site is waiting for. Each item says **where it goes** (usually one line
in `src/content/company.ts`) and **what changes on the site** once it is filled in. Nothing here
is shown as a placeholder on the live site: until you send it, the site simply leaves it out or
says "coming soon".

_Last updated: Phase 13 (launch). The launch steps themselves are in `docs/setup/LAUNCH-CHECKLIST.md`._

## Needed before launch

| # | What | Where it goes | What happens once filled in |
|---|------|---------------|-----------------------------|
| 1 | **Company registration number** (OCR Nepal) | `COMPANY.registrationNo` | Shown under the company name in the footer, and added to the search-engine company data. |
| 2 | **Lawyer review of the privacy notice and terms** | `src/content/legal.ts` | Both pages are drafts written from your facts. A lawyer should check them against Nepal's Privacy Act 2075 and the rules of your main markets (China PIPL, Vietnam Decree 13/2023, and EU/UK GDPR if you sell there). Proposals to confirm: governing law (Nepal, Kathmandu courts), liability limited to the order price, claims reported "promptly" (or a fixed number of days). |
| 3 | **Resend for butiii.com** (or the Google Sheet) | Vercel environment variables | Quote and launch requests are emailed straight to your inbox as a readable table, with Reply going to the buyer. Step by step, including the DNS records: `docs/setup/RESEND-SETUP.md`. |
| 4 | **Documents you can provide for every lot** | `products.yarsa.chapters.trust.docs` | Confirm each document on the Trust chapter list (you said "equipped with most"); anything you cannot provide every time is removed. |
| 5 | **Draft specification values** | `products.yarsa.specs` | Pieces/kg, length, colour, broken %, moisture are shown as "approximate, confirmed per lot" until you confirm them. |

## Can follow after launch

| # | What | Where it goes | What happens once filled in |
|---|------|---------------|-----------------------------|
| 6 | **Social media links** (Facebook, Instagram, LinkedIn, YouTube, TikTok; tell us if you use others, such as Xiaohongshu or Douyin) | `SOCIAL[].href` | Each dashed "coming soon" icon in the footer becomes a real link, and the accounts are added to search-engine data (`sameAs`). Platforms you do not use are removed. |
| 7 | **WeChat QR code** (image from your WeChat app: Me, then QR Code) | send the image | A scan-to-add QR appears beside the WeChat route in the quote chapter, the receipt and the footer. |
| 8 | **WeChat findable by phone number?** | `COMPANY.wechat` | If buyers cannot find you by +977 9860463662, we show your WeChat ID instead. |
| 9 | **Incoterms you actually quote** (air: EXW, FCA, CPT, CIP, DAP) and the **Nepal handover place** for EXW/FCA | `INCOTERM_CHOICES` in the quote form | Any term you do not offer is removed from the form; the handover place (for example Kathmandu airport) is named. |
| 10 | **Destinations you cannot ship to** | `src/content/regions.ts` | Removed from the destination picker; the FAQ answer stays accurate. |
| 11 | **Lot photographs on request?** | FAQ "How can I be sure a lot matches the quotation?" | If not, the answer drops that line. |
| 12 | **A claims period** (for example "within 7 days of delivery") | `src/content/legal.ts`, Terms section 6 | Replaces "promptly". |
| 13 | **Native-speaker review of the 11 translations** | `messages/*.json` (`messages/_review.json` lists priorities) | Phase 11. The legal pages' full text is translated after the lawyer review. |

## Already confirmed (no action)

- Head office: Ghattekulo, Kathmandu, Nepal.
- Contact: butiii.sharadagro@gmail.com, +977 9860463662 (phone, WhatsApp, WeChat).
- Terms: 5 g paid sample minimum, 100% advance payment, dispatch by air from Nepal within 7 days
  of order confirmation, written quotation within 2 business days.
