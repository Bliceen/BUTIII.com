"use client";

import type { ReactNode } from "react";
import { setIntent, type Intent } from "@/lib/rfq";
import { scrollToId } from "@/motion/store";

/** A "Request this grade" link: a plain #quote anchor that also remembers what was asked for. */
export function IntentLink({ intent, className, children }: { intent: Intent; className?: string; children: ReactNode }) {
  return (
    <a
      href="#quote"
      data-intent={intent}
      className={className}
      onClick={(e) => {
        setIntent(intent);
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        scrollToId("quote");
      }}
    >
      {children}
    </a>
  );
}
