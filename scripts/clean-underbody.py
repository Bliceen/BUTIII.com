#!/usr/bin/env python3
"""
Remove what a backdrop matte leaves under a piece: the pale contact shadow and the bright
floor caught between the legs. Then sharpen the piece a little.

Usage: clean-underbody.py SRC [DST] [--sharpen=PCT] [--sharpen-only]

Rule, per column: below the lowest golden pixel of the piece (2 px margin), light colourless
pixels are floor or shadow; they and their soft edge go back to the stage colour.
  - the cream interior of a cut face sits above its golden rim, so it is kept;
  - legs, stroma and the head's drip are darker or saturated, so they are kept;
  - columns with no gold (a stroma rising on its own) are left alone.
Sharpening is an unsharp mask on the piece only (the stage stays flat).
"""
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import binary_dilation, gaussian_filter, maximum_filter1d

STAGE = np.array([30, 33, 35], dtype=np.float32)


def clean(img: Image.Image, sharpen: int = 70, floor_pass: bool = True) -> Image.Image:
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    mx = a.max(axis=2)
    mn = a.min(axis=2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1) * 255, 0)
    lum = a @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    # Warm hue: red above blue by a margin (gold, amber, brown).
    warm = (a[..., 0] - a[..., 2]) > 28
    gold = (sat > 60) & (lum > 55) & warm
    h, w = gold.shape
    rows = np.arange(h)[:, None]
    # Lowest gold row per column, widened a little so narrow gaps between legs are judged
    # against the legs either side, not against the body above.
    has = gold.any(axis=0)
    lowest = maximum_filter1d(np.where(has, h - 1 - np.argmax(gold[::-1], axis=0), -1), size=5)
    # Columns with no gold at all (stroma only, or bare stage) are left alone.
    lowest = np.where(lowest >= 0, lowest, h)
    below = rows > (lowest[None, :] + 2)
    # Floor and shadow are light and nearly colourless; legs, stroma and the head's drip are
    # darker or saturated, so they never qualify.
    floor = below & (lum > 105) & (sat < 80)
    # Their soft edge: a few pixels into the mid-tones around them.
    halo = binary_dilation(floor, iterations=3) & below & (lum > 60) & (sat < 100)
    k = np.where(halo, np.clip((lum - 55) / 45, 0, 1), 0)
    k = gaussian_filter(k, 0.7) if floor_pass else np.zeros_like(lum)
    out = a * (1 - k[..., None]) + STAGE * k[..., None]

    res = Image.fromarray(out.clip(0, 255).astype(np.uint8))
    if sharpen:
        sharp = np.asarray(res.filter(ImageFilter.UnsharpMask(radius=1.6, percent=sharpen, threshold=2))).astype(np.float32)
        # Only on the piece: pixels clearly off the stage colour.
        dist = np.abs(out - STAGE).sum(axis=2)
        m = gaussian_filter(np.clip((dist - 30) / 60, 0, 1), 1.0)[..., None]
        res = Image.fromarray((out * (1 - m) + sharp * m).clip(0, 255).astype(np.uint8))
    return res


def main():
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    opts = dict(x[2:].split("=", 1) for x in sys.argv[1:] if x.startswith("--") and "=" in x)
    src = args[0]
    dst = args[1] if len(args) > 1 else src
    img = Image.open(src)
    clean(img, int(opts.get("sharpen", 70)), "--sharpen-only" not in sys.argv).save(dst, quality=94)


if __name__ == "__main__":
    main()
