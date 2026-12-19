import { COMPANY } from "@/content/company";

/**
 * Where sign-ups (and, from Phase 9, quote requests) go. Server only.
 *
 * Configure one or both in the deployment's environment variables (docs/setup/LEADS-SETUP.md):
 *  - LEADS_WEBHOOK_URL: every lead is POSTed there as JSON (Zapier, Make, n8n, a Google Apps
 *    Script, Slack/Lark/DingTalk/WeCom incoming webhooks, a CRM's inbound URL...).
 *    Optional LEADS_WEBHOOK_SECRET is sent along so the receiver can reject strangers.
 *  - RESEND_API_KEY (+ optional LEADS_EMAIL_TO, LEADS_EMAIL_FROM): each lead is emailed, by
 *    default to the company inbox in src/content/company.ts, with Reply-To set to the buyer.
 *
 * With neither, production refuses honestly ("unavailable") rather than pretending a lead was
 * saved; development logs it to the server console so forms can be tried locally.
 */
export type Lead = {
  kind: "notify" | "quote";
  locale: string;
  fields: Record<string, string>;
};

export type Delivery = { ok: true } | { ok: false; reason: "unavailable" | "failed" };

export async function deliverLead(lead: Lead): Promise<Delivery> {
  const at = new Date().toISOString();
  const webhook = process.env.LEADS_WEBHOOK_URL;
  const resend = process.env.RESEND_API_KEY;
  const to = process.env.LEADS_EMAIL_TO || COMPANY.email;
  const targets: Promise<boolean>[] = [];

  // Every configured target gets the lead (a sheet row AND an email, if both are set).
  if (webhook) {
    targets.push(
      fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // `secret` lets the receiver (e.g. the Apps Script) ignore posts that are not from us.
        body: JSON.stringify({ source: "butiii.com", secret: process.env.LEADS_WEBHOOK_SECRET ?? "", at, ...lead }),
        signal: AbortSignal.timeout(8000),
      }).then(
        (r) => r.ok,
        () => false,
      ),
    );
  }
  if (resend && to) {
    const lines = Object.entries(lead.fields)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`);
    // One tap to answer where the buyer asked to be answered.
    const digits = (lead.fields.phone ?? "").replace(/\D/g, "");
    if (lead.fields.channel === "whatsapp" && digits.length >= 7) lines.push("", `Reply on WhatsApp: https://wa.me/${digits}`);
    targets.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.LEADS_EMAIL_FROM ?? "BUTIII <onboarding@resend.dev>",
          to: to.split(",").map((s) => s.trim()),
          reply_to: lead.fields.email || undefined,
          subject: subject(lead),
          text: [`${lead.kind} · ${lead.locale} · ${at}`, "", ...lines].join("\n"),
        }),
        signal: AbortSignal.timeout(8000),
      }).then(
        (r) => r.ok,
        () => false,
      ),
    );
  }

  if (targets.length) {
    const results = await Promise.all(targets);
    return results.some(Boolean) ? { ok: true } : { ok: false, reason: "failed" };
  }
  if (process.env.NODE_ENV !== "production") {
    console.info("[leads] (no delivery configured; development only)", JSON.stringify({ at, ...lead }));
    return { ok: true };
  }
  return { ok: false, reason: "unavailable" };
}

/** The subject line the owner scans in the inbox: what, how much, where. */
export function subject({ kind, locale, fields: f }: Lead) {
  if (kind === "notify") return `[BUTIII] Launch sign-up (${locale})`;
  const grade = { aPlus: "A+", a: "A", sample: "Sample" }[f.grade] ?? f.grade;
  return `[BUTIII] Quote ${f.ref} · ${grade} · ${f.quantity} · ${f.country} · ${f.company}`.slice(0, 180);
}

/** A small per-instance limiter: at most `max` posts per IP per window. */
const hits = new Map<string, number[]>();
export function limited(ip: string, max = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

/** Pragmatic address check (the mailbox itself is proven by the launch email). */
export const isEmail = (s: string) => s.length <= 254 && /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/.test(s);
