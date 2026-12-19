import type { CSSProperties } from "react";
import { PHOTOS, type PhotoId } from "@/content/photos.generated";

/**
 * Responsive photo from scripts/build-photos.mjs (AVIF + WebP, 640/1280/1920).
 * Lazy by default, with the average colour behind it while it decodes.
 */
export function Photo({
  id,
  alt,
  sizes,
  className,
  eager = false,
  focus,
}: {
  id: PhotoId;
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
  /** object-position for cropped frames, e.g. "78% 50%" to keep a subject in view. */
  focus?: string;
}) {
  const p = PHOTOS[id];
  const set = (ext: string) => p.widths.map((w) => `/photos/${id}-${w}.${ext} ${w}w`).join(", ");
  const largest = p.widths.at(-1);
  return (
    <picture className={className} style={{ "--photo-bg": p.color, "--photo-aspect": p.aspect } as CSSProperties}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={`/photos/${id}-${largest}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
        width={p.width}
        height={p.height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        style={focus ? { objectPosition: focus } : undefined}
      />
    </picture>
  );
}

/**
 * The whole piece cut out of its backdrop (transparent; scripts/key-stage.py), for cards whose
 * face is not the stage colour. Blending the regular photo in with mix-blend-mode fails inside
 * 3D-transformed cards on iOS Safari, which left a dark box around the piece.
 */
export function CutPiece({ sizes }: { sizes: string }) {
  const set = (ext: string) => [640, 1024].map((w) => `/photos/macro-whole-cut-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src="/photos/macro-whole-cut-1024.webp"
        srcSet={set("webp")}
        sizes={sizes}
        width={1024}
        height={651}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}
