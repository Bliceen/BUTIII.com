import { deliverLead, isEmail, limited } from "@/lib/leads";
import { LOCALE_CODES, DEFAULT_LOCALE } from "@/i18n/locales";

/**
 * "Notify me when it launches." Accepts the plain HTML form (no JS: answers with a 303 back to
 * the page, to an anchor that shows the result) or a fetch with `Accept: application/json`.
 */
const INTERESTS = ["buzz", "all"] as const;

export async function POST(request: Request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return answer(400, "invalid", DEFAULT_LOCALE, wantsJson, request);
  }
  const get = (k: string) => String(data.get(k) ?? "").trim();
  const locale = (LOCALE_CODES as readonly string[]).includes(get("locale")) ? get("locale") : DEFAULT_LOCALE;

  // Honeypot: people never see this field; bots fill it. Pretend success, deliver nothing.
  if (get("website")) return answer(200, "ok", locale, wantsJson, request);

  const email = get("email").toLowerCase();
  const interest = (INTERESTS as readonly string[]).includes(get("interest")) ? get("interest") : "all";
  if (!isEmail(email)) return answer(422, "invalid", locale, wantsJson, request);

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return answer(429, "failed", locale, wantsJson, request);

  const sent = await deliverLead({ kind: "notify", locale, fields: { email, interest } });
  if (sent.ok) return answer(200, "ok", locale, wantsJson, request);
  return answer(sent.reason === "unavailable" ? 503 : 502, sent.reason, locale, wantsJson, request);
}

function answer(status: number, result: "ok" | "invalid" | "failed" | "unavailable", locale: string, json: boolean, request: Request) {
  if (json) return Response.json({ result }, { status });
  // No JS: back to the page, at the anchor that shows the outcome (CSS :target).
  const url = new URL(`/${locale}#notify-${result === "ok" ? "ok" : "error"}`, request.url);
  return Response.redirect(url, 303);
}
