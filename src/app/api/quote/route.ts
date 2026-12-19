import { deliverLead, limited } from "@/lib/leads";
import { parseQuote } from "@/lib/quote";
import { LOCALE_CODES, DEFAULT_LOCALE } from "@/i18n/locales";

/**
 * Quote request. Accepts the plain HTML form (no JS: a 303 back to the page, to an anchor that
 * shows the outcome) or a fetch with `Accept: application/json` ({ result, ref, invalid }).
 * Delivered like the launch sign-ups (src/lib/leads.ts): sheet row and/or email to the owner.
 */
type Result = "ok" | "invalid" | "failed" | "unavailable";

export async function POST(request: Request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return answer(400, { result: "invalid" }, DEFAULT_LOCALE, wantsJson, request);
  }
  const loc = String(data.get("locale") ?? "");
  const locale = (LOCALE_CODES as readonly string[]).includes(loc) ? loc : DEFAULT_LOCALE;

  // Honeypot: people never see this field; bots fill it. Pretend success, deliver nothing.
  if (String(data.get("website") ?? "").trim()) return answer(200, { result: "ok", ref: "BQ" }, locale, wantsJson, request);

  const parsed = parseQuote(data);
  if (!parsed.ok) return answer(422, { result: "invalid", invalid: parsed.invalid }, locale, wantsJson, request);

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(`q:${ip}`, 6)) return answer(429, { result: "failed" }, locale, wantsJson, request);

  const { ref } = parsed.fields;
  const sent = await deliverLead({ kind: "quote", locale, fields: parsed.fields });
  if (sent.ok) return answer(200, { result: "ok", ref }, locale, wantsJson, request);
  // Not delivered: the buyer still gets the reference and the direct routes, so nothing is lost.
  return answer(sent.reason === "unavailable" ? 503 : 502, { result: sent.reason, ref }, locale, wantsJson, request);
}

function answer(status: number, body: { result: Result; ref?: string; invalid?: string[] }, locale: string, json: boolean, request: Request) {
  if (json) return Response.json(body, { status });
  // No JS: back to the page, at the anchor that shows the outcome (CSS :target).
  const anchor = body.result === "ok" ? "quote-ok" : body.result === "invalid" ? "quote-invalid" : "quote-direct";
  return Response.redirect(new URL(`/${locale}#${anchor}`, request.url), 303);
}
