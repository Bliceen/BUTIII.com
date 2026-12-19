"""
Cut a published photo that sits on the flat stage colour out of its background, as a
transparent WebP/AVIF, for places where the photo floats on something that is not the stage
(the A+ grade card: a gradient, inside a 3D carousel where iOS Safari ignores mix-blend-mode).

  alpha = how far a pixel is from the backdrop colour (max channel difference), eased; edge
  pixels are un-mixed from the backdrop so no dark rim survives on a lighter card.

usage:  python3 scripts/key-stage.py public/photos/macro-whole-1563.webp public/photos/macro-whole-cut 640 1024
Needs numpy, pillow (writes WebP; AVIF too when pillow has it).
"""
import sys
import numpy as np
from PIL import Image

src, stem, *widths = sys.argv[1:]
img = Image.open(src).convert("RGB")
I = np.asarray(img).astype(float)
h, w, _ = I.shape
# Backdrop: the median of the border pixels.
border = np.concatenate([I[0], I[-1], I[:, 0], I[:, -1]])
bg = np.median(border, axis=0)
d = np.abs(I - bg).max(axis=2)
lo, hi = 7.0, 34.0
a = np.clip((d - lo) / (hi - lo), 0, 1)
a = a * a * (3 - 2 * a)  # smoothstep
# Un-mix the backdrop from semi-transparent pixels: C = a*F + (1-a)*bg  ->  F = (C - (1-a)*bg) / a
safe = np.maximum(a, 1e-3)[..., None]
F = np.clip((I - (1 - a[..., None]) * bg) / safe, 0, 255)
F = np.where(a[..., None] > 0.02, F, I)
rgba = np.dstack([F, a * 255]).astype(np.uint8)
out = Image.fromarray(rgba, "RGBA")
for ws in widths:
    wd = int(ws)
    r = out.resize((wd, round(h * wd / w)), Image.LANCZOS)
    r.save(f"{stem}-{wd}.webp", quality=82, method=6)
    try:
        r.save(f"{stem}-{wd}.avif", quality=60)
    except Exception:
        pass
print("backdrop", bg.round(1), "->", [f"{stem}-{x}.webp" for x in widths])
