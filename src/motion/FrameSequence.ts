/**
 * Progressive frame-sequence loader with a decoded-bitmap LRU.
 *
 * - Compressed WebP blobs are kept for every frame (≈ 12 MB desktop for all
 *   three films); decoded bitmaps are capped, because 241 decoded 720p frames
 *   would cost ≈ 900 MB of memory.
 * - Loading order is a stride pass: every 8th frame, then 4th, 2nd, 1st. A
 *   coarse version of the whole film is scrubbable within the first ~15% of
 *   bytes, and gaps fill in afterwards.
 * - nearest(i) always returns something drawable: the closest decoded frame,
 *   while the exact frame decodes in the background.
 */
import { SEQUENCES } from "@/content/sequences.generated";

export type Tier = "h" | "d" | "m";

/**
 * Cache-busting token for a film's frames. /sequences is served immutable, so a
 * re-encoded film must change its URLs: the tier's total bytes change with any re-encode.
 */
export function sequenceVersion(id: string, tier: Tier = "h") {
  const bytes = (SEQUENCES as Record<string, { bytes: Record<Tier, number> }>)[id]?.bytes[tier];
  return bytes ? bytes.toString(36) : "0";
}

type Options = {
  id: string;
  frames: number;
  tier: Tier;
  /** Decoded bitmaps to keep. */
  cache: number;
  onFrame?: () => void;
};

const CONCURRENCY = 6;

export class FrameSequence {
  readonly id: string;
  readonly frames: number;
  private tier: Tier;
  private blobs: (Blob | undefined)[];
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private queue: number[] = [];
  private inflight = 0;
  private started = false;
  private aborted = false;
  private cache: number;
  private version: string;
  private onFrame?: () => void;
  loaded = 0;
  /** Last frame handed out: fallbacks never step back past it (no backwards flicker). */
  private shown = -1;
  /** Where the fetch queue was last centred. */
  private queuedFrom = 0;
  /** Frames of the first stride pass (every 8th) that have arrived. */
  private coarseLoaded = 0;
  static readonly COARSE = 8;

  constructor(o: Options) {
    this.id = o.id;
    this.frames = o.frames;
    this.tier = o.tier;
    this.cache = o.cache;
    this.onFrame = o.onFrame;
    this.blobs = new Array(o.frames);
    this.version = sequenceVersion(o.id, o.tier);
  }

  url(i: number) {
    return `/sequences/${this.id}/${this.tier}/${String(i + 1).padStart(4, "0")}.webp?v=${this.version}`;
  }

  get progress() {
    return this.loaded / this.frames;
  }

  /** 0..1: share of the coarse pass loaded, i.e. the whole film is scrubbable at low frame density. */
  get coarse() {
    return this.coarseLoaded / Math.ceil(this.frames / FrameSequence.COARSE);
  }

  hasBitmap(i: number) {
    return this.bitmaps.has(i);
  }

  /** Start (or re-prioritise) loading. `from` puts nearby frames first. */
  load(from = 0) {
    if (this.aborted) return;
    this.queuedFrom = from;
    const seen = new Set<number>();
    const order: number[] = [];
    const push = (i: number) => {
      if (i >= 0 && i < this.frames && !seen.has(i) && !this.blobs[i]) {
        seen.add(i);
        order.push(i);
      }
    };
    // The frames around the playhead first (a little behind too, for scrubbing back).
    for (let k = 0; k < 12; k++) push(from + k);
    for (let k = 1; k < 4; k++) push(from - k);
    for (const stride of [8, 4, 2, 1]) for (let i = 0; i < this.frames; i += stride) push(i);
    push(this.frames - 1);
    this.queue = order;
    this.started = true;
    for (let k = this.inflight; k < CONCURRENCY; k++) this.pump();
  }

  private pump(): void {
    if (this.aborted) return;
    const i = this.queue.shift();
    if (i === undefined) return;
    if (this.blobs[i]) return this.pump();
    this.inflight++;
    fetch(this.url(i))
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        this.blobs[i] = b;
        this.loaded++;
        if (i % FrameSequence.COARSE === 0) this.coarseLoaded++;
        // Decode the coarse keyframes eagerly so the first scrub is never blank.
        if (this.bitmaps.size < Math.min(this.cache, 12)) void this.decode(i);
      })
      .catch(() => {
        /* a missing frame is skipped: nearest() covers the gap */
      })
      .finally(() => {
        this.inflight--;
        this.pump();
      });
  }

  private async decode(i: number) {
    const blob = this.blobs[i];
    if (!blob || this.bitmaps.has(i) || this.decoding.has(i)) return;
    this.decoding.add(i);
    try {
      const bmp = await createImageBitmap(blob);
      if (this.aborted) return bmp.close();
      this.bitmaps.set(i, bmp);
      this.evict(i);
      this.onFrame?.();
    } catch {
      /* corrupt frame: ignore */
    } finally {
      this.decoding.delete(i);
    }
  }

  /** Keep the bitmaps closest to the playhead. */
  private evict(near: number) {
    if (this.bitmaps.size <= this.cache) return;
    const far = [...this.bitmaps.keys()].sort((a, b) => Math.abs(b - near) - Math.abs(a - near));
    for (const k of far.slice(0, this.bitmaps.size - this.cache)) {
      this.bitmaps.get(k)?.close();
      this.bitmaps.delete(k);
    }
  }

  /**
   * Best drawable frame for index `i`, and queue decodes around it: `ahead` frames in the
   * direction of travel (the Stage widens this with scroll speed).
   *
   * While the exact frame is still decoding, the fallback is the closest decoded frame on
   * the path from the last frame shown to `i`, never one behind it, so a fast scroll only
   * ever moves forward, never flickers back.
   */
  nearest(i: number, dir = 1, ahead = 3): ImageBitmap | null {
    if (!this.started) this.load(i);
    const idx = Math.max(0, Math.min(this.frames - 1, Math.round(i)));
    // A far jump before the film has fully arrived: fetch around the new playhead first.
    if (!this.blobs[idx] && this.loaded < this.frames && Math.abs(idx - this.queuedFrom) > 10) this.load(Math.max(0, idx - 2));
    for (let k = 0; k <= ahead; k++) {
      const j = idx + k * dir;
      if (j >= 0 && j < this.frames && !this.bitmaps.has(j)) void this.decode(j);
    }
    if (idx - dir >= 0 && idx - dir < this.frames && !this.bitmaps.has(idx - dir)) void this.decode(idx - dir);

    const exact = this.bitmaps.get(idx);
    if (exact) {
      this.shown = idx;
      return exact;
    }
    const from = this.shown < 0 ? idx : this.shown;
    const lo = Math.min(from, idx);
    const hi = Math.max(from, idx);
    let best = -1;
    // On the path: closest to the target.
    for (const k of this.bitmaps.keys()) if (k >= lo && k <= hi && (best < 0 || Math.abs(k - idx) < Math.abs(best - idx))) best = k;
    // Nothing on the path (a jump, or the cache moved on): closest anywhere.
    if (best < 0) for (const k of this.bitmaps.keys()) if (best < 0 || Math.abs(k - idx) < Math.abs(best - idx)) best = k;
    if (best < 0) return null;
    this.shown = best;
    return this.bitmaps.get(best) ?? null;
  }

  dispose() {
    this.aborted = true;
    this.queue = [];
    for (const b of this.bitmaps.values()) b.close();
    this.bitmaps.clear();
  }
}
