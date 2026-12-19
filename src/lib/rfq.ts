/**
 * What the buyer asked about before reaching the quote form ("Request A+", "Order sample"...).
 * Kept in sessionStorage so it survives a reload, and announced with an event so the form
 * (Phase 9) and the summary chip can pre-select it. Without JS the links are plain #quote anchors.
 */
export const INTENTS = ["aPlus", "a", "sample", "packing", "documents"] as const;
export type Intent = (typeof INTENTS)[number];

const KEY = "butiii.rfq.intent";
export const INTENT_EVENT = "butiii:rfq-intent";

export function readIntent(): Intent | null {
  try {
    const v = sessionStorage.getItem(KEY);
    return (INTENTS as readonly string[]).includes(v ?? "") ? (v as Intent) : null;
  } catch {
    return null;
  }
}

export function setIntent(intent: Intent | null) {
  try {
    if (intent) sessionStorage.setItem(KEY, intent);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* private mode: the event below still reaches the form */
  }
  window.dispatchEvent(new CustomEvent<Intent | null>(INTENT_EVENT, { detail: intent }));
}
