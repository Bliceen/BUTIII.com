"use client";

import type { ReactNode } from "react";
import { scrollToId } from "@/motion/store";

/** A real #anchor (works with JS off) that glides through Lenis when JS is on. */
export function ScrollLink({ to, className, children, ...rest }: { to: string; className?: string; children: ReactNode; "aria-label"?: string; "aria-current"?: "step" | undefined }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        scrollToId(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
