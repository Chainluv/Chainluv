#!/usr/bin/env python3
"""
Prepare derived assets for the lyric video from the (untouched) cover artwork.

Outputs (all in public/generated/):
  ocean-mask.png   Feathered alpha mask of the visible ocean, in cover-pixel space.
                   Used to isolate the water so it can be animated on its own.
  stars.json       Positions/brightness of real stars detected in the artwork, so the
                   twinkles sit exactly on the painted stars.

Usage:  python3 scripts/prepare_assets.py [path/to/cover.png]

The ocean polygon and sky zones are specific to this artwork; for a different cover
edit OCEAN_POLYGON / SKY_ZONES / EXCLUDE_CIRCLES below (coordinates are cover pixels),
or delete the generated files and set `ocean.enabled=false` in src/config.ts.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
COVER = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "public" / "cover.png"
OUT = ROOT / "public" / "generated"
OUT.mkdir(parents=True, exist_ok=True)

# ---- Artwork-specific geometry (cover pixel coordinates, 1254 x 1254) -------------
# Visible sea to the right of Sarah's forearm, from the horizon down to the title area.
OCEAN_POLYGON = [
    (866, 689), (1254, 689), (1254, 905), (1012, 905),
    (990, 862), (962, 818), (930, 778), (898, 738), (874, 706),
]
# Rectangles of open sky where stars may be detected (x0, y0, x1, y1).
SKY_ZONES = [
    (0, 0, 215, 420),      # left of the hair
    (0, 0, 300, 140),      # top-left corner
    (760, 390, 1254, 640),  # right sky between hair and the cloud bank
    (1000, 0, 1254, 400),  # around the moon
    (900, 0, 1000, 70),
]
# Regions never treated as stars: (cx, cy, r)
EXCLUDE_CIRCLES = [
    (1062, 176, 118),  # moon
]
# -------------------------------------------------------------------------------


def make_ocean_mask(size):
    w, h = size
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).polygon(OCEAN_POLYGON, fill=255)
    # feather the edges so the animated layer melts into the still artwork
    m = m.filter(ImageFilter.GaussianBlur(7))
    # soften the horizon a bit more: water motion should fade in below the horizon
    a = np.asarray(m).astype(np.float32)
    ys = np.arange(h, dtype=np.float32)[:, None]
    horizon_ramp = np.clip((ys - 692) / 22.0, 0, 1)
    bottom_ramp = np.clip((905 - ys) / 30.0, 0, 1)
    a = a * horizon_ramp * bottom_ramp
    Image.fromarray(a.astype(np.uint8)).save(OUT / "ocean-mask.png")


def detect_stars(img):
    g = np.asarray(img.convert("L")).astype(np.float32)
    h, w = g.shape
    blur = np.asarray(img.convert("L").filter(ImageFilter.GaussianBlur(6))).astype(np.float32)
    hp = g - blur
    local_max = np.asarray(img.convert("L").filter(ImageFilter.MaxFilter(9))).astype(np.float32)

    zone = np.zeros_like(g, dtype=bool)
    for x0, y0, x1, y1 in SKY_ZONES:
        zone[y0:y1, x0:x1] = True
    yy, xx = np.mgrid[0:h, 0:w]
    for cx, cy, r in EXCLUDE_CIRCLES:
        zone &= (xx - cx) ** 2 + (yy - cy) ** 2 > r * r

    cand = zone & (g >= local_max) & (g > 120) & (hp > 70) & (blur < 40)
    ys, xs = np.nonzero(cand)
    stars = []
    taken = []
    order = np.argsort(-g[ys, xs])
    for i in order:
        x, y = int(xs[i]), int(ys[i])
        if any((x - a) ** 2 + (y - b) ** 2 < 14 ** 2 for a, b in taken):
            continue
        taken.append((x, y))
        # crude size estimate: count bright pixels in a small window
        win = g[max(0, y - 6): y + 7, max(0, x - 6): x + 7]
        size = float(np.sqrt((win > 0.55 * g[y, x]).sum()))
        stars.append({"x": x, "y": y, "b": round(float(g[y, x]) / 255, 3), "s": round(size, 2)})
    return stars


def main():
    img = Image.open(COVER).convert("RGB")
    make_ocean_mask(img.size)
    stars = detect_stars(img)
    data = {"width": img.size[0], "height": img.size[1], "stars": stars}
    (OUT / "stars.json").write_text(json.dumps(data, indent=1))
    print(f"ocean mask written; {len(stars)} stars detected")

    # debug overlay for visual QA (not used by the video)
    dbg = img.copy()
    d = ImageDraw.Draw(dbg)
    for s in stars:
        r = 6 + s["s"]
        d.ellipse([s["x"] - r, s["y"] - r, s["x"] + r, s["y"] + r], outline=(255, 60, 60), width=2)
    mask = Image.open(OUT / "ocean-mask.png")
    tint = Image.new("RGB", img.size, (40, 120, 255))
    dbg = Image.composite(Image.blend(dbg, tint, 0.45), dbg, mask)
    dbg.save(ROOT / "out" / "debug-assets.png")


if __name__ == "__main__":
    main()
