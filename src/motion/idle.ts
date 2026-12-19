/**
 * Run setup work in small slices while the main thread is idle, so a phone never sits in one
 * long task after hydration (input stays responsive, the opening film keeps its frame rate).
 * Each task runs whole; slices stop at `budget` ms. Returns a cancel function.
 */
export function idleQueue(tasks: (() => void)[], onDone?: () => void, budget = 8): () => void {
  let i = 0;
  let handle = 0;
  let cancelled = false;
  const ric: (cb: () => void) => number =
    typeof window.requestIdleCallback === "function"
      ? (cb) => window.requestIdleCallback(cb, { timeout: 400 })
      : (cb) => window.setTimeout(cb, 16);
  const cancel = typeof window.cancelIdleCallback === "function" ? window.cancelIdleCallback : window.clearTimeout;
  const run = () => {
    if (cancelled) return;
    const t0 = performance.now();
    while (i < tasks.length && performance.now() - t0 < budget) tasks[i++]();
    if (i < tasks.length) handle = ric(run);
    else onDone?.();
  };
  handle = ric(run);
  return () => {
    cancelled = true;
    cancel(handle);
  };
}

/** True when the element's box overlaps the viewport (or comes within `margin` px of it). */
export function nearViewport(el: Element, margin = 0) {
  const r = el.getBoundingClientRect();
  return r.bottom > -margin && r.top < window.innerHeight + margin;
}
