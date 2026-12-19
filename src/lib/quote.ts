import { TERMS } from "@/content/company";
import { isEmail } from "@/lib/leads";
import { REGIONS } from "@/content/regions";

/**
 * The quote request: the field names the form posts and the rules the server holds them to.
 * Shared by /api/quote and the tests, so the form and the server can never disagree.
 */
export const GRADES = ["aPlus", "a", "sample"] as const;
export const UNITS = ["g", "kg"] as const;
export const EXTRAS = ["packing", "documents"] as const;
/** Incoterms 2020 rules for any mode of transport (Nepal is landlocked; FOB/CIF are sea-only). */
export const INCOTERMS = ["advise", "EXW", "FCA", "CPT", "CIP", "DAP", "DDP"] as const;
export const CHANNELS = ["email", "whatsapp", "wechat"] as const;

export type Grade = (typeof GRADES)[number];
export type Channel = (typeof CHANNELS)[number];

/** Upper bound on one request: 1,000 kg. Larger asks are real, but go through a conversation. */
const MAX_GRAMS = 1_000_000;

export type QuoteFields = {
  ref: string;
  grade: Grade;
  quantity: string;
  grams: string;
  extras: string;
  country: string;
  city: string;
  incoterm: string;
  needBy: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  channel: Channel;
  website: string;
  message: string;
  intent: string;
};

export type Parsed = { ok: true; fields: QuoteFields } | { ok: false; invalid: string[] };

const one = <T extends string>(list: readonly T[], v: string, fallback: T): T => ((list as readonly string[]).includes(v) ? (v as T) : fallback);

/** BQ-261219-K7QD: date, then four characters that cannot be misread (no 0/O, 1/I/L). */
export function newRef(now = new Date()) {
  const abc = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const tail = Array.from(bytes, (b) => abc[b % abc.length]).join("");
  const d = now.toISOString().slice(2, 10).replace(/-/g, "");
  return `BQ-${d}-${tail}`;
}

export function parseQuote(data: FormData): Parsed {
  const get = (k: string, max = 200) => String(data.get(k) ?? "").trim().slice(0, max);
  const invalid: string[] = [];

  const grade = one(GRADES, get("grade"), "aPlus");
  const unit = one(UNITS, get("unit"), "g");
  const amount = Number(get("quantity", 20).replace(",", "."));
  const grams = unit === "kg" ? amount * 1000 : amount;
  if (!Number.isFinite(amount) || grams < TERMS.moqGrams || grams > MAX_GRAMS) invalid.push("quantity");

  const country = get("country", 2).toUpperCase();
  if (!REGIONS.includes(country)) invalid.push("country");

  const name = get("name", 120);
  if (!name) invalid.push("name");
  const company = get("company", 160);
  if (!company) invalid.push("company");
  const email = get("email", 254).toLowerCase();
  if (!isEmail(email)) invalid.push("email");

  const channel = one(CHANNELS, get("channel"), "email");
  const phone = get("phone", 60);
  // Asked to be answered on WhatsApp or WeChat: we need the number or ID to write to.
  if (channel !== "email" && phone.length < 4) invalid.push("phone");

  const needBy = get("needBy", 10);
  if (needBy && !/^\d{4}-\d{2}-\d{2}$/.test(needBy)) invalid.push("needBy");

  if (invalid.length) return { ok: false, invalid };

  const extras = data
    .getAll("extras")
    .map(String)
    .filter((x) => (EXTRAS as readonly string[]).includes(x));
  const qty = `${+amount.toFixed(3)} ${unit}`;
  return {
    ok: true,
    fields: {
      ref: newRef(),
      grade,
      quantity: qty,
      grams: String(Math.round(grams * 1000) / 1000),
      extras: [...new Set(extras)].join(", "),
      country,
      city: get("city", 120),
      incoterm: one(INCOTERMS, get("incoterm"), "advise"),
      needBy,
      name,
      company,
      email,
      phone,
      channel,
      website: get("web", 200),
      message: get("message", 2000),
      intent: get("intent", 20),
    },
  };
}
