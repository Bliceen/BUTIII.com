# Phase 9: Request for quotation

![Quote sheet](quote-sheet.jpg)

## What the buyer sees
1. **Terms at a glance** under the heading:
   - minimum order 5 g, as a paid sample;
   - payment 100% in advance;
   - target delivery 7 days from order confirmation;
   - written quotation within 2 business days.
2. **The request sheet**, a cream "trade form" in four steps: Product → Delivery → Contact → Review.
   - **Product.** Grade cards (A+ core · A seasonal, on quotation · 5 g paid sample), quantity in g or kg
     with quick amounts, and optional extras: packing options and the documents for their market.
   - **Delivery.** Destination country or region (localised names; China, Hong Kong and Vietnam first,
     plus the visitor's own country), city or airport, Incoterm (or "not sure, please advise"), and a
     needed-by date.
   - **Contact.** Name, company, work email, website, preferred reply channel (email, WhatsApp or WeChat)
     and a message. A number becomes required when WhatsApp or WeChat is chosen.
   - **Review.** The whole request read back, then the send button: the owner's "quote placed" van in
     BUTIII colours picks up a sealed lot and drives off. The van waits for the server's answer, so it
     never celebrates a request that did not arrive.
3. **The receipt** replaces the sheet:
   - a reference number (BQ-YYMMDD-XXXX) with a copy button;
   - "we will reply within 2 business days, to {email}" (or "on WhatsApp/WeChat");
   - what happens next, in three steps;
   - the same request, already written, ready to send by email, WhatsApp or WeChat.
4. **Talk to us directly**, beside the form:
   - email, WhatsApp (with a QR code on desktop) and WeChat (the ID with copy buttons, and "Open WeChat"
     on phones);
   - the line "BUTIII is a brand of Sharad Agro Industries Pvt. Ltd., Nepal."
5. **Elsewhere:** a WhatsApp button beside "Request a quote" on the phone bar, a Contact block in the
   Info drawer, and schema.org Organization data (legal name, sales email and phone) for search engines.

## Never losing a request
| Situation | Buyer sees | Owner gets |
| --- | --- | --- |
| Delivery set, all fine | Van, then receipt and reference | Sheet row or email (subject: `[BUTIII] Quote BQ-… · A+ · 100 g · HK · Company`) |
| No delivery set yet (today) | "Your request is ready to send", plus prefilled email/WhatsApp/WeChat | The buyer's own message, with the reference |
| Network drop | "That did not go through" + Try again + the same direct routes | Same as above |
| JavaScript off | One long form; after sending, a line at `#quote-ok`, `#quote-invalid` or `#quote-direct` | As in the first two rows |

The form also:
- keeps a draft through reloads (sessionStorage);
- takes the buyer's pick from any "Request A+ / A / sample / packing / documents" link;
- checks every field again on the server.

## Scroll and motion map (quote chapter, in flow)
| Moment | What happens |
| --- | --- |
| Section top reaches 85% → 30% of the viewport | Copy and terms rise in, once (`data-reveal="flow"`), then stay |
| Throughout | The piece orbits behind the sheet, upper right (desktop) / faint at top (phone) |
| Step change | The new step fades up 10 px; focus moves to its heading |
| Send | Van score ≈ 3.6 s; done tick; the receipt draws its seal |
| Reduced motion | No van or slides; a plain fade to the tick; the seal is drawn already |

## Files
- `src/content/company.ts`: contact routes and terms (one source), plus the WhatsApp and mail link helpers.
- `src/content/regions.ts`: ISO destinations, localised with Intl.DisplayNames.
- `src/lib/quote.ts`: the field rules shared by the server and the tests; the reference number.
- `src/app/api/quote/route.ts`: JSON or 303 answers; honeypot; rate limit; delivery.
- `src/lib/leads.ts`: emails go to the company inbox by default; clear subjects; a WhatsApp reply link.
- `src/lib/qr.ts`: the server-made QR SVG.
- `src/components/chrome/QuoteForm.tsx`, `ContactRoutes.tsx`, `src/components/ui/DepotButton.tsx`.
- `src/components/journey/Journey.tsx`: the `QuoteChapter`.
- `src/components/chrome/MobileQuoteBar.tsx`, `InfoDrawer.tsx`, `src/app/[locale]/page.tsx` (JSON-LD).
- `src/motion/CopyReveal.tsx`: the flow-chapter reveal.
- `messages/*.json`: `rfq.*` (94 keys × 12 locales), `header.whatsapp`, `info.contact`; `_review.json` notes.
- `tests/quote.test.ts`: 11 tests.
- `docs/setup/LEADS-SETUP.md` and `leads-sheet.gs`: the Quotes tab and email subjects.

## Test checklist
- [x] Desktop (en): each step validates before moving on; review → van → receipt; the WeChat panel opens.
- [x] Intents: "Request A" selects A; "Order a sample" selects the sample and fills in 5 g.
- [x] A draft survives a reload; kg minimum (0.001 kg is refused, with the message in the buyer's language).
- [x] Unavailable path (503): a direct-routes receipt with the reference. Restart returns to step 1.
- [x] Phone (zh-CN), reduced motion (ja), no JS (vi → `/vi#quote-ok`): no console errors.
- [x] `npm test` 38/38, `tsc`, `lint`, `i18n:check` 422/422 (+ copyId), build.
