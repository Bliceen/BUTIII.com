"""
Lift a product shot on a light seamless backdrop onto the dark stage colour, so the
whole site keeps one background (no white light-box flash).

  - backdrop = neutral pixels near the measured backdrop brightness, plus smooth neutral
    shadows; closed and flood-filled from the frame border, so enclosed light areas
    (the cross-section's cream interior) stay part of the object;
  - printed guide lines, dots and the soft floor shadow go with the backdrop;
  - the edge is smoothed, choked a little and decontaminated (edge pixels take the
    colour from just inside the object), so no light rim survives.

usage:
  python3 scripts/matte-backdrop.py SRC DST [CROP_BOTTOM_PX] [--warm=SAT]
    --warm also removes cast shadows tinted by the piece (saturation below SAT) and
    light floor trapped under it; used for the cross-section close-up (--warm=52).
    --warm-box=x0,y0,x1,y1 limits that to one region (the whole piece: under the host only).
  python3 scripts/matte-backdrop.py --dir SRC_DIR DST_DIR      (all jpgs, in parallel)
Needs numpy, scipy, pillow.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

STAGE = np.array([0x1e, 0x21, 0x23], float)

def matte(img, warm_shadow=0, warm_box=None):
    I = np.asarray(img.convert("RGB")).astype(float)
    h, w, _ = I.shape
    s = max(h, w) / 1920
    mx, mn = I.max(2), I.min(2)
    sat, lum = mx - mn, I.mean(2)
    border = np.concatenate([lum[:8].ravel(), lum[-8:].ravel(), lum[:, :8].ravel(), lum[:, -8:].ravel()])
    ref = np.median(border)
    # Backdrop = neutral and close to the measured backdrop brightness (the seamless
    # falls off gently, so allow ~38 levels; pale grey stroma sits well below that).
    cand = (sat < 20) & (lum > ref - 38)
    # Soft shadows: neutral, fairly light and smooth (the piece is textured, even where grey).
    m1 = ndi.uniform_filter(lum, 5)
    sd = np.sqrt(np.maximum(ndi.uniform_filter(lum * lum, 5) - m1 * m1, 0))
    cand |= ((sat < 16) & (lum > ref - 95) & (sd < 2.2)) | ((sat < 14) & (lum > 118)) | ((sat < 19) & (lum > 160))
    if warm_shadow:
        # Cast shadows that picked up the piece's own colour: smooth, mid-light, moderately
        # saturated (the piece itself is either more saturated or textured).
        warm = (sat < warm_shadow) & (lum > 100) & (sd < 4.5)
        if warm_box:
            # Only inside this box (x0, y0, x1, y1): keeps pale parts of the piece elsewhere.
            region = np.zeros_like(warm)
            x0, y0, x1, y1 = warm_box
            region[y0:y1, x0:x1] = True
            warm &= region
        cand |= warm
    k = max(3, int(round(7 * s)))
    closed = ndi.binary_closing(cand, structure=np.ones((k, k)), iterations=1, border_value=1)
    lab, _ = ndi.label(closed)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    obj = ~bg
    if warm_shadow:
        # Light, neutral floor trapped between the piece and its contact shadow.
        trapped = (sat < 24) & (lum > 165) & ~ndi.binary_erosion(obj, iterations=max(4, int(round(14 * s))))
        if warm_box:
            # Inside the box the floor is warmer (bounce light from the piece).
            trapped = ((sat < 38) & (lum > 150) & ~ndi.binary_erosion(obj, iterations=max(4, int(round(14 * s))))) & region
        obj &= ~trapped
    if warm_box:
        # Below the piece inside the box: per column, cut everything under the lowest
        # clearly golden pixel (the shadow is greyer than any part of the body).
        x0, y0, x1, y1 = warm_box
        gold = (sat > 50) & obj
        sub = gold[y0:y1, x0:x1]
        has = sub.any(0)
        low = np.where(has, y1 - 1 - np.argmax(sub[::-1], 0), y0)
        low = ndi.maximum_filter1d(low, 7) + 3
        rows = np.arange(h)[:, None]
        cut = np.zeros_like(obj)
        cut[:, x0:x1] = rows > low[None, :]
        cut[:y0] = False
        cut[y1:, x0:x1] = True
        obj &= ~cut
    # Drop small islands (guide-line dots, specks) that are not part of the object.
    lab2, n2 = ndi.label(obj)
    if n2:
        sizes = ndi.sum(np.ones(obj.shape), lab2, range(1, n2 + 1))
        obj = np.isin(lab2, np.nonzero(sizes >= 4000 * s * s)[0] + 1)
    # Smooth, choked edge: the studio render has a bright rim light we do not want.
    choked = ndi.binary_erosion(obj, iterations=max(1, int(round(2 * s))))
    a = ndi.gaussian_filter(choked.astype(float), 1.1 * s)
    a = np.clip((a - 0.5) * 2.2 + 0.5, 0, 1)
    # Decontaminate: edge pixels take the colour of the object a few pixels inside,
    # so no light rim from the old backdrop survives.
    core = ndi.binary_erosion(obj, iterations=max(3, int(round(6 * s))))
    _, (iy, ix) = ndi.distance_transform_edt(~core, return_indices=True)
    F = I[iy, ix]
    F = np.where(core[..., None], I, F)
    a3 = a[..., None]
    out = F * a3 + STAGE * (1 - a3)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def _one(args):
    src, dst = args
    matte(Image.open(src)).save(dst, quality=93)

if __name__ == "__main__":
    if sys.argv[1] == "--dir":
        import os
        from multiprocessing import Pool
        sdir, ddir = sys.argv[2], sys.argv[3]
        os.makedirs(ddir, exist_ok=True)
        jobs = [(os.path.join(sdir, f), os.path.join(ddir, f)) for f in sorted(os.listdir(sdir)) if f.lower().endswith(".jpg")]
        with Pool() as p:
            p.map(_one, jobs)
        sys.exit(0)
    args = [a for a in sys.argv[1:] if not a.startswith("--warm")]
    warm = next((int(a[7:]) for a in sys.argv[1:] if a.startswith("--warm=")), 0)
    box = next((tuple(int(v) for v in a[11:].split(",")) for a in sys.argv[1:] if a.startswith("--warm-box=")), None)
    src, dst = args[0], args[1]
    im = Image.open(src)
    if len(args) > 2:
        im = im.crop((0, 0, im.width, int(args[2])))
    matte(im, warm, box).save(dst, quality=93)
