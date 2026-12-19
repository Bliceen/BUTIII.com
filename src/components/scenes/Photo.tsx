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
