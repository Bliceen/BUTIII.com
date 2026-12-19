"use client";

import { useSyncExternalStore } from "react";
import { INTENT_EVENT, readIntent, setIntent, type Intent } from "@/lib/rfq";

/**
 * At the quote form: "You are asking about: A+ grade ×". Shows what the buyer picked on a grade
 * card, so they land on the form with their choice already made. Hidden until there is one.
 */
const subscribe = (cb: () => void) => {
  window.addEventListener(INTENT_EVENT, cb);
  return () => window.removeEventListener(INTENT_EVENT, cb);
};

export function QuoteIntent({ label, names, clear }: { label: string; names: Record<Intent, string>; clear: string }) {
  const intent = useSyncExternalStore(subscribe, readIntent, () => null);
  if (!intent) return null;
  return (
    <p className="rfq-intent" role="status">
      <span className="eyebrow">{label}</span>
      <strong>{names[intent]}</strong>
      <button type="button" onClick={() => setIntent(null)} aria-label={clear}>
        ×
      </button>
    </p>
  );
}
