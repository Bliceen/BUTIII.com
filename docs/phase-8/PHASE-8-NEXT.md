# Phase 8: Next from BUTIII (plus the Phase 7 stamp)

## The pinwheel (`src/components/scenes/Pinwheel.tsx`)
The owner's Product_sliding_v2 reference, made calm. Six vanes hang from a tilted axis:

| Vane | Shows |
|---|---|
| 01 Yarsa Ghumba | Gold-edged and lit; links to its story |
| 02 "Buzz Button" | Code name only, a veiled hairline outline of a bud, lock |
| 03–06 | Black, a hairline numeral behind a veil, lock, "Upcoming" |

- **Motion:** drifts at 9°/s. One soft turn-in (220°/s, settling over 1.6 s) when the section arrives. The camera rises from above to nearly level as you scroll in. Drag to turn; vertical swipes still scroll. Paused off screen.
- **Taps:** a locked vane selects it in the notify form; the live vane goes to its story.
- **Left out:** the reference's full-speed burst, motion-blur ghosts and bowing strips.
- **Fallbacks:** no JS draws the same wheel, still. Reduced motion keeps it still until dragged. The wheel is aria-hidden; the list beside it is the content.
- **Species:** No. 02's species is not in any message or markup (a test guards this).

## Notify me (`NotifyForm`, `/api/notify`, `src/lib/leads.ts`)
- **Fields:** work email, plus "Buzz Button" or "Everything new". A hidden honeypot catches bots. Limited to 5 posts per IP per 10 minutes.
- **Without JS:** the form posts, then the server redirects to `#notify-ok` / `#notify-error`, shown with CSS `:target`.
- **With JS:** it posts in place, with a polite status in the buyer's language.
- **Delivery:** set `LEADS_WEBHOOK_URL` (any webhook: Zapier, Make, Apps Script, Lark/DingTalk/WeCom, a CRM) or
  `RESEND_API_KEY` + `LEADS_EMAIL_TO` in Vercel. With neither, production says "sign-ups open shortly", never a false
  "thank you". Phase 9's quote form uses the same delivery.

## Phase 7 wow: the seal stamp
Each Trust paper gets the BUTIII seal pressed in bronze ink as it comes forward, and keeps it afterwards.

![sheet](next-sheet.jpg)
