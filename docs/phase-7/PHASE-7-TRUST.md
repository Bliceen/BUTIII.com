# Phase 7: Trust (plus the Phase 6 self-review)

## Trust chapter (`kind: "trust"`, after Process)
- **Copy:** "Paperwork that travels with the lot." Six years and more trading. Company, harvest and
  shipping documents, matched to the destination.
- **Figures** (count up once, final value in the HTML): 6+ years trading (owner), 4 collection
  districts, 5 g paid sample.
- **Document set** (owner: "equipped with most"; every one is [CONFIRM WITH OWNER] in `messages/_review.json`):

  | Group | Document | Issuer |
  |---|---|---|
  | Company | Company registration | Office of the Company Registrar, Nepal |
  | | PAN / VAT registration | Inland Revenue Department |
  | | EXIM code | Department of Customs |
  | Harvest & export | Collection & transport permits | District Forest Office |
  | | Certificate of origin | Chamber of commerce, per shipment |
  | | Phytosanitary certificate | Plant quarantine authority, per shipment |
  | Each shipment | Commercial invoice & packing list | With every shipment |
  | | Grade declaration | Grade, count and weight, per lot |
  | | Laboratory analysis | Accredited lab, on request (no results stated) |

  No CITES paper is listed: *O. sinensis* is not CITES-listed (verify). A test guards this.
- **Fan of papers** (`DocFan`), from the pinwheel and rolodex references: a squared stack is dealt into a fan
  around a pivot below it, then each paper lifts, straightens and comes forward in turn while its
  name lights in the list. Click a name to jump to its paper. Phones: a narrower fan; the lifted paper
  names itself. Reduced motion or no JS: the fan is drawn open and still, and the list shows each issuer.
- **After the pin:** a note that the set depends on destination rules, three working principles
  (grade in writing, one grade per lot, sample before scale) and "Ask for the documents for your market".
- **Founder's words, team and photos:** a slot is kept for them; nothing is invented.

## Phase 6 perfected
- **Request this grade:** every card has a link (front card only; cards turned away are inert), as do the
  table foot and the note. The choice is remembered (`src/lib/rfq.ts`), and the quote form shows
  "You are asking about: A+ grade ×". Without JS these are plain `#quote` links.
- **A grade:** the card shows "Specification: On quotation". In the table, one merged cell spans the
  measured rows: "On quotation. Specified lot by lot on your quotation. Our core supply is A+."
- **Packing:** the line drawing (case, inner pack, seal, lot tag) draws itself in as the card comes forward.
  Documents fact: "Matched to your market".
- **Wow, the A+ ruler:** a hairline ruler along the host body draws in while the card holds, labelled
  "≈ 4–5 cm" (indicative; drawn to the photo's scale, not a calibrated life-size scale). Click the
  piece to open it in the close-up light-box.
- **Fix:** CJK headings break only between words (server `Intl.Segmenter` + `<wbr>` + `keep-all`).

## Scroll map
| Section | p | What happens |
|---|---|---|
| Trust (2.8 screens, phones 2.6) | 0.03–0.30 | Stack dealt into a fan |
| | 0.34–0.92 | Each of the 9 papers lifts in turn (45% hold) |
| | after | Note, principles, document request |

![sheet](trust-sheet.jpg)
