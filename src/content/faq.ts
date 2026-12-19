/**
 * Questions buyers ask (Phase 10). Text under messages `faq.items.<id>` (q, a, action), filled
 * with the owner-given terms in src/content/company.ts. Answers state only owner-given facts;
 * anything still to confirm is listed in docs/OWNER-UPDATES.md.
 */
export const FAQ_CATS = ["order", "product", "shipping"] as const;

export type FaqAction = { type: "intent"; intent: "sample" | "packing" | "documents" } | { type: "scroll"; to: string };

export const FAQ: readonly { id: string; cat: (typeof FAQ_CATS)[number]; action?: FaqAction }[] = [
  { id: "sample", cat: "order", action: { type: "intent", intent: "sample" } },
  { id: "quote", cat: "order", action: { type: "scroll", to: "quote" } },
  { id: "payment", cat: "order" },
  { id: "reply", cat: "order" },
  { id: "grades", cat: "product", action: { type: "scroll", to: "grades" } },
  { id: "origin", cat: "product", action: { type: "scroll", to: "hubs" } },
  // [CONFIRM WITH OWNER] that lot photographs can be sent on request.
  { id: "lot", cat: "product" },
  { id: "claims", cat: "product" },
  { id: "shipping", cat: "shipping" },
  // [CONFIRM WITH OWNER] destinations BUTIII cannot ship to.
  { id: "countries", cat: "shipping" },
  { id: "packing", cat: "shipping", action: { type: "intent", intent: "packing" } },
  { id: "documents", cat: "shipping", action: { type: "intent", intent: "documents" } },
];
