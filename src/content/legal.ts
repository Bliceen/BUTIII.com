import { COMPANY, TERMS } from "./company";

/**
 * Privacy notice and terms (Phase 10): DRAFTS written from the owner's facts, to be reviewed by
 * a lawyer before launch (see docs/OWNER-UPDATES.md). English is the text that applies; each
 * page also shows a translated summary (messages `legal.privacy.p*`, `legal.terms.p*`).
 *
 * Kept plain on purpose: what is collected, why, who handles it, for how long, and the buyer's
 * rights; then how quotations, orders, payment, dispatch and product information work. No
 * certificate, permit, volume or price is stated or implied.
 */
export type LegalSection = { id: string; title: string; body: readonly string[]; list?: readonly string[]; after?: readonly string[] };

const office = `${COMPANY.office.locality}, ${COMPANY.office.city}, Nepal`;

export const PRIVACY: readonly LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: [
      `This website (${COMPANY.website}) is run by ${COMPANY.legalName}, a company in Nepal with its head office in ${office}. BUTIII is our brand. In this notice, “we” and “us” refer to ${COMPANY.legalName} and its BUTIII brand.`,
      `We decide how the details you send through this website are used, and we are responsible for them. You can reach us about anything in this notice at ${COMPANY.email}.`,
    ],
  },
  {
    id: "collect",
    title: "What we collect",
    body: ["We collect only what you choose to send us, and a small amount of technical information needed to run the site:"],
    list: [
      "Quote requests: the grade and quantity you ask about, destination country and city, preferred delivery terms and date, your name, company, email address, phone number (if you give one), preferred reply channel, company website (if you give one) and any message you write.",
      "Launch sign-ups: your email address, the product you are interested in and the language of the page.",
      "Messages you send us directly by email, WhatsApp or WeChat, which those services deliver to us.",
      "Technical information: your IP address and basic request details (such as browser type and the time of the request) are processed by our hosting provider to deliver the site and protect it from abuse. We use the IP address for a short time to limit repeated form submissions; we do not use it to identify you.",
    ],
  },
  {
    id: "use",
    title: "How we use it",
    body: ["We use your details to:"],
    list: [
      "answer your request and send you a quotation;",
      "prepare, ship and support an order you confirm, and keep the business records that go with it;",
      "tell you when a product you signed up for becomes available (launch sign-ups only); and",
      "keep the site secure and working.",
    ],
    after: [
      "We do this because you asked us to, to take steps towards and perform a contract with you or your company, and because we have a legitimate interest in running and protecting our business. We do not sell your details, use them for advertising, or make automated decisions about you.",
    ],
  },
  {
    id: "share",
    title: "Who handles your details",
    body: [
      "We share your details only with the service providers who help us run the site and answer you, and only as far as they need them:",
    ],
    list: [
      "website hosting (Vercel Inc.), which serves the site and processes the technical information above;",
      "email delivery and our business email inbox, which carry your request to us and our reply to you;",
      "a spreadsheet we may use to keep track of requests;",
      "WhatsApp or WeChat, if you choose to write to us there (their own privacy terms apply); and",
      "shipping, customs and payment providers, when you place an order, so that it can be delivered and paid for.",
    ],
    after: [
      "We may also disclose details where the law requires it. Some of these providers are located outside Nepal and outside your country, so your details may be processed in other countries. Where the law requires it, we take steps to protect them when they are transferred.",
    ],
  },
  {
    id: "browser",
    title: "Cookies and your browser",
    body: [
      "This site does not use advertising or tracking cookies and does not run analytics that follow you across sites.",
      "If you choose a language, we store that choice in a small cookie so the site opens in your language next time. If you switch the ambient sound on or off, your browser remembers that choice. While you fill in the quote form, a draft is kept in your browser for that visit only, so nothing is lost if you reload the page; it is deleted when you send the request or close the tab. None of this is sent to us.",
    ],
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: [
      "We keep quote requests and related messages for as long as we need them to answer you and to handle any order that follows, and then for as long as the law requires us to keep business records, such as for tax and accounting. Launch sign-ups are kept until the product launches or until you ask us to remove you, whichever comes first.",
    ],
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: [
      `Depending on where you live, you may have the right to ask for a copy of your details, to have them corrected or deleted, to object to or limit how we use them, or to withdraw your consent. To do any of this, write to ${COMPANY.email}. We will answer within a reasonable time and may need to confirm who you are first.`,
      "If you are not satisfied with our answer, you may also complain to the data protection authority where you live.",
    ],
  },
  {
    id: "security",
    title: "Security",
    body: [
      "The site is served over an encrypted connection (HTTPS), and we limit access to your details to the people who need them to answer you. No method of sending or storing information is completely secure, but we take reasonable care to protect what you send us.",
    ],
  },
  {
    id: "minors",
    title: "Business use only",
    body: ["This website is meant for businesses and adults buying for trade. It is not intended for children, and we do not knowingly collect their details."],
  },
  {
    id: "changes",
    title: "Changes to this notice",
    body: ["We may update this notice from time to time. The date at the top shows when it last changed. If a change is significant, we will say so on this page."],
  },
];

export const TERMS_DOC: readonly LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: [
      `These terms apply to your use of ${COMPANY.website} and to quotations and orders for BUTIII products. The website and the products are offered by ${COMPANY.legalName}, ${office} (“we”, “us”). By using the site or ordering from us, you accept these terms. If a written quotation that you confirm says something different, the quotation applies.`,
    ],
  },
  {
    id: "trade",
    title: "For trade buyers",
    body: [
      "The site and our products are meant for businesses buying for trade, such as importers, wholesalers and manufacturers. By sending a request you confirm that you are acting for a business and are entitled to bind it.",
    ],
  },
  {
    id: "info",
    title: "Product information",
    body: [
      "Our products are raw botanical materials. Information on this site describes their origin, traditional use and physical specification only. It is not a health claim, and nothing on this site is medical advice.",
      "Figures such as pieces per kilogram, length, broken pieces and moisture are given for guidance. The specification that applies to your order is the one stated in your quotation, confirmed for the lot supplied. Photographs show typical material; natural products vary.",
    ],
  },
  {
    id: "quotes",
    title: "Quotations",
    body: [
      `The site is not an offer to sell. Prices, availability, packing, delivery terms and documents are set only in a written quotation, which we aim to send within ${TERMS.replyDays} business days of your request. A quotation is valid for the period it states, or, if it states none, until we withdraw it or the goods quoted are no longer available.`,
    ],
  },
  {
    id: "orders",
    title: "Orders and payment",
    body: [
      `An order becomes binding when you confirm a quotation in writing and we receive payment. Payment is ${TERMS.advancePct}% in advance, by the method and in the currency stated in the quotation. Bank charges on your side are yours.`,
      `The minimum order is a paid sample of ${TERMS.moqGrams} g. Samples are sold on the same terms as any other order.`,
    ],
  },
  {
    id: "delivery",
    title: "Dispatch and delivery",
    body: [
      `We ship by air from Nepal and aim to dispatch within ${TERMS.leadDays} days of order confirmation. Delivery is made on the Incoterms® 2020 rule stated in the quotation, which also sets when risk passes to you. Arrival dates given in a quotation are estimates: flights, customs clearance and other events outside our control can cause delays.`,
      // [OWNER UPDATE] a fixed claims window (for example 7 days) can replace "promptly" once agreed.
      "Please check the goods as soon as they arrive and tell us in writing promptly if anything does not match the quotation, with photographs. We will review each case fairly and, where the goods do not match, agree a replacement, credit or refund with you.",
    ],
  },
  {
    id: "import",
    title: "Import rules in your country",
    body: [
      "You are responsible for knowing and following the rules that apply in your country to importing, labelling, marketing and selling the product, including any permits, registrations, duties and taxes. We will provide the export documents stated in the quotation and help where we reasonably can, but we cannot give legal advice about your market.",
    ],
  },
  {
    id: "use",
    title: "Using this website",
    body: [
      "Please use the site lawfully. Do not try to interfere with it, send automated or false requests, or copy large parts of it. The text, photographs, film, design and the BUTIII name and logo belong to us or our licensors; you may not reuse them without our written permission, except to share a link to the site.",
      "We try to keep the site accurate and available, but it is provided as it is, and we may change or withdraw any part of it.",
    ],
  },
  {
    id: "liability",
    title: "Liability",
    body: [
      "To the extent the law allows, we are not liable for indirect or consequential loss, such as loss of profit or business, and our total liability for an order is limited to the price paid for that order. Nothing in these terms limits liability that cannot be limited by law.",
    ],
  },
  {
    id: "law",
    title: "Governing law",
    body: [
      "These terms and any order are governed by the laws of Nepal. We will always try to settle a disagreement by talking first; if that fails, the courts of Kathmandu, Nepal, will have jurisdiction, unless a quotation you confirmed says otherwise.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    body: ["We may update these terms. The version on this page on the day you confirm a quotation applies to that order."],
  },
];
