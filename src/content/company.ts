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
  /** Head office (owner, Phase 10). Shown localised via footer.address. */
  office: { locality: "Ghattekulo", city: "Kathmandu" },
  /**
   * Company registration number. [OWNER UPDATE] Not given yet: the footer and structured data
   * show it automatically once filled in here.
   */
  registrationNo: null as string | null,
} as const;

/**
 * Social accounts. [OWNER UPDATE] The links are not given yet: each icon shows as "coming soon"
 * until its href is filled in, then becomes a real link (footer, structured data sameAs).
 */
export const SOCIAL: readonly { id: "facebook" | "instagram" | "linkedin" | "youtube" | "tiktok"; name: string; href: string | null }[] = [
  { id: "facebook", name: "Facebook", href: null },
  { id: "instagram", name: "Instagram", href: null },
  { id: "linkedin", name: "LinkedIn", href: null },
  { id: "youtube", name: "YouTube", href: null },
  { id: "tiktok", name: "TikTok", href: null },
];

/** Trade terms stated on the site. Each is an owner-given fact, not a default. */
export const TERMS = {
  /** Minimum order: a paid sample. */
  moqGrams: 5,
  /** Dispatch from Nepal, by air, within this many days of order confirmation (owner, Phase 10). */
  leadDays: 7,
  /** Payment in advance, percent. */
  advancePct: 100,
  /** Written quotation within this many business days (owner agreed in Phase 9). */
  replyDays: 2,
  /** Shipping mode for now (owner, Phase 10): air freight only. */
  mode: "air",
} as const;

/** The date the privacy notice and terms were last changed (shown on both pages). */
export const LEGAL_UPDATED = "2026-12-19";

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
