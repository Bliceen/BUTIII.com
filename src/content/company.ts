/**
 * The company behind BUTIII: contact routes and trade terms, as given by the owner (Phase 9).
 * One source for the quote form, the contact panel, the phone bar, structured data and the
 * server's lead delivery. Words around these values live in messages (translated).
 */
export const COMPANY = {
  brand: "BUTIII",
  legalName: "Sharad Agro Industries Pvt. Ltd.",
  /** ISO 3166 region; its name is localised with Intl.DisplayNames. */
  country: "NP",
  email: "butiii.sharadagro@gmail.com",
  /** As shown to people. */
  phone: "+977 9860463662",
  /** Digits only, country code first: wa.me links and tel: URIs. */
  phoneDigits: "9779860463662",
  /** The owner uses the same number on WeChat. [CONFIRM WITH OWNER] that it is findable by phone. */
  wechat: "+977 9860463662",
  website: "butiii.com",
} as const;

/** Trade terms stated on the site. Each is an owner-given fact, not a default. */
export const TERMS = {
  /** Minimum order: a paid sample. */
  moqGrams: 5,
  /** Lead time from order confirmation. */
  leadDays: 7,
  /** Payment in advance, percent. */
  advancePct: 100,
  /** Written quotation within this many business days (owner agreed in Phase 9). */
  replyDays: 2,
} as const;

export const telHref = `tel:+${COMPANY.phoneDigits}`;

/** WhatsApp click-to-chat, optionally with a prefilled message. */
export function whatsappHref(text?: string) {
  return `https://wa.me/${COMPANY.phoneDigits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** A mail link that opens a filled-in message. */
export function mailHref(subject?: string, body?: string) {
  const q = new URLSearchParams();
  if (subject) q.set("subject", subject);
  if (body) q.set("body", body);
  // URLSearchParams writes spaces as "+", which mail clients show literally.
  const query = q.toString().replace(/\+/g, "%20");
  return `mailto:${COMPANY.email}${query ? `?${query}` : ""}`;
}
