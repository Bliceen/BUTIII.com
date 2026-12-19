/**
 * Groups a headline's word segments into the pieces that rise one by one, so punctuation never
 * starts or ends a line alone:
 * - closing punctuation and symbols join the word before ("trade." "A+." "冬虫夏草，");
 * - spaced punctuation keeps its space as a no-break space (Russian "основе —", French
 *   "actuelle :"), so the space survives inside the word's span;
 * - opening marks join the word after ("(test)" "« oui »" "「冬虫夏草」").
 * Whitespace segments are returned as they are, between the pieces.
 */
export function glueWords(parts: readonly string[]): string[] {
  const merged: string[] = [];
  const punct = /^[\p{P}\p{S}\u3000-\u303F\uFF00-\uFF65]+$/u;
  const opening = /^[\p{Ps}\p{Pi}]+$/u;
  const space = /^\s+$/;
  let glueNext = false;
  for (const p of parts) {
    const last = merged.length - 1;
    if (glueNext) {
      merged[last] += space.test(p) ? "\u00a0" : p;
      glueNext = space.test(p);
    } else if (opening.test(p)) {
      merged.push(p);
      glueNext = true;
    } else if (last >= 1 && punct.test(p) && space.test(merged[last]) && !space.test(merged[last - 1])) {
      merged.pop();
      merged[last - 1] += "\u00a0" + p;
    } else if (last >= 0 && punct.test(p) && !space.test(merged[last])) merged[last] += p;
    else merged.push(p);
  }
  return merged;
}
