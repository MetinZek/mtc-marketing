#!/usr/bin/env python3
"""
Prepares what the 3D BalkanBee film is made of, from the pictures of our case study:

    python3 -B scripts/bee3d.py

  out/bee3d/             the app's home screen straightened out of its photo, and its pictures:
                         the banner, the round stories, the categories (for bee3d-screens.mjs)
  public/bee3d/watch.png the wrist with the watch, lifted off its grey ground, and
  public/bee3d/deep.png  how far each of its points stands out, so that it can turn in space
  src/bee3d/name.ts      the name "balkan bee" from the logo sheet, as an outline

Needs numpy, scipy, Pillow and potrace.
"""
from pathlib import Path

import re
import subprocess

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = Path(__file__).resolve().parent.parent
PICTURES = HERE.parent / "public/media/work/balkanbee"
OUT = HERE / "public/bee3d"
WORK = HERE / "out/bee3d"

# From points of the 393 x 852 screen to pixels of 09-app-smartphone. Fitted to the edges of the
# screen, to the lines that must be level, and to the stories, which must be round.
HOME = np.array([
    [1.6390221, 0.60136621, 731.81625],
    [-0.47252793, 1.5734733, 379.63181],
    [7.8890852e-05, -4.6564913e-05, 1.0],
])


def straight(picture, matrix, box, scale):
    """The part `box` of a screen (left, top, right, bottom in points), seen straight on."""
    l, t, r, b = box
    m = matrix @ np.array([[1 / scale, 0, l], [0, 1 / scale, t], [0, 0, 1]])
    m /= m[2, 2]
    return picture.transform((round((r - l) * scale), round((b - t) * scale)), Image.PERSPECTIVE, tuple(m.ravel()[:8]), Image.BICUBIC)


def home():
    picture = Image.open(PICTURES / "09-app-smartphone.webp").convert("RGB")
    for name, box in {"banner": (11, 215, 380, 318), "stories": (10, 346, 393, 430), "categories": (10, 538, 393, 602)}.items():
        part = straight(picture, HOME, box, 4)
        part.filter(ImageFilter.UnsharpMask(radius=4, percent=90, threshold=2)).save(WORK / f"{name}.png")


def watch():
    """The wrist without its ground, and a grey picture of its shape: white is nearest."""
    picture = np.asarray(Image.open(PICTURES / "10-apple-watch.webp").convert("RGB")).astype(np.float32)
    high, wide = picture.shape[:2]
    ground = np.abs(picture - picture[5, 100]).max(axis=2) <= 3
    label, _ = ndimage.label(ground)
    ground = np.isin(label, np.unique(np.concatenate([label[0], label[-1]]))[1:])
    shape = ndimage.binary_fill_holes(~ground)
    shape = ndimage.binary_opening(shape, iterations=2)
    # A cut is never quite straight: along the arm it is smoothed a lot, around the watch only a little.
    solid = np.pad(shape, 40, mode="edge").astype(np.float32)
    fine, coarse = (ndimage.gaussian_filter(solid, s)[40:-40, 40:-40] for s in (2.2, 9))
    ys, xs = np.mgrid[0:high, 0:wide]
    skin = (np.abs(xs - 1204) > 440) | ((ys > 1060) & ((xs < 998) | (xs > 1376))) | ((ys < 262) & (xs > 1480))
    far = ndimage.gaussian_filter(skin.astype(np.float32), 5)
    alpha = np.clip(((1 - far) * (fine - 0.62) * 2.2 + far * (coarse - 0.58) * 9) / 0.8 + 0.5, 0, 1)
    # The edge carries some of the grey: take its colour from a little further in.
    inner = np.where(far > 0.1, coarse > 0.88, ndimage.binary_erosion(shape, iterations=3, border_value=1))
    y, x = ndimage.distance_transform_edt(~inner, return_distances=False, return_indices=True)
    colour = picture[y, x]
    Image.fromarray(np.dstack([colour, alpha * 255]).round().astype(np.uint8), "RGBA").save(OUT / "watch.png")

    # The arm is round. Its two edges are known left and right of the watch, and go on behind it.
    xs = np.arange(wide)
    free = (xs < 960) | (xs > 1470)
    top = np.array([np.argmax(shape[:, i]) for i in xs], float)
    low = np.array([high - 1 - np.argmax(shape[::-1, i]) for i in xs], float)
    top = ndimage.gaussian_filter1d(np.interp(xs, xs[free], top[free]), 25)
    low = ndimage.gaussian_filter1d(np.interp(xs, xs[free], low[free]), 25)
    yy, xx = np.mgrid[0:high, 0:wide].astype(np.float32)
    mid, half = (top + low) / 2, (low - top) / 2
    arm = 0.62 * half * np.sqrt(np.clip(1 - ((yy - mid) / half) ** 2, 0, 1))
    # The case stands on it: a rounded block, with a soft wall so that nothing tears.
    cx, cy, rx, ry = 1204, 645, 300, 372
    n = 4.2
    r = (np.abs((xx - cx) / rx) ** n + np.abs((yy - cy) / ry) ** n) ** (1 / n)
    case = np.clip((1.06 - r) / 0.12, 0, 1)
    case = case * case * (3 - 2 * case)
    level = arm[cy, cx]
    strap = np.clip((205 - np.abs(xx - cx)) / 20, 0, 1) * np.clip((np.abs(yy - cy) - 330) / 60, 0, 1)
    round_strap = level * np.sqrt(np.clip(1 - ((yy - cy) / 610) ** 2, 0, 1)) + 14
    deep = np.maximum(arm, strap * round_strap)
    deep = deep * (1 - case) + (level + 92) * case
    deep = ndimage.gaussian_filter(deep, 5)
    print("watch: stands out up to", round(float(deep.max())))
    Image.fromarray((deep / 400 * 255).round().astype(np.uint8)).resize((600, round(600 * high / wide)), Image.LANCZOS).save(OUT / "deep.png")


def name():
    """"balkan bee" as on the brand's logo sheet, traced: the font itself is licensed to the brand."""
    sheet = Image.open(PICTURES / "01-logo-variations.webp").convert("RGB")
    part = sheet.crop((760, 720, 1640, 880))
    grey = np.asarray(part.resize((part.width * 6, part.height * 6), Image.BICUBIC)).astype(np.float32)
    blue = ndimage.gaussian_filter(grey[..., 2], 2.0)
    ink = blue < 134  # yellow has no blue, the paper is all blue
    label, count = ndimage.label(ink)
    sizes = ndimage.sum(ink, label, range(1, count + 1))
    ink = np.isin(label, 1 + np.flatnonzero(sizes > 400))
    Image.fromarray((~ink).astype(np.uint8) * 255).convert("1").save(WORK / "name.pbm")
    svg = subprocess.run(["potrace", "-b", "svg", "-a", "1.15", "-O", "0.6", "-u", "10", "-o", "-", str(WORK / "name.pbm")], check=True, capture_output=True, text=True).stdout
    rows, cols = np.nonzero(ink)
    left, right, top, bottom = cols.min(), cols.max() + 1, rows.min(), rows.max() + 1
    tall = ink.shape[0]
    k = 1 / (right - left)
    # potrace counts in tenths, from the bottom up, in relative steps: here one name is 1 wide, y down, all absolute.
    out = []
    for d in re.findall(r'<path d="([^"]+)"', svg):
        pen = start = (0.0, 0.0)
        for op, body in re.findall(r"([MmLlCcZz])([^MmLlCcZz]*)", d):
            v = [float(q) for q in re.findall(r"-?\d+\.?\d*", body)]
            pts = list(zip(v[::2], v[1::2]))
            step = {"m": 1, "l": 1, "c": 3}.get(op.lower(), 1)
            if op in "Zz":
                out.append("Z")
                pen = start
                continue
            for i in range(0, len(pts), step):
                group = [(p[0] + (pen[0] if op.islower() else 0), p[1] + (pen[1] if op.islower() else 0)) for p in pts[i : i + step]]
                pen = group[-1]
                if op in "Mm" and i == 0:
                    start = pen
                xy = " ".join(f"{(p[0] / 10 - left) * k:.5f} {(tall - p[1] / 10 - top) * k:.5f}" for p in group)
                out.append(("M" if op in "Mm" and i == 0 else "L" if step == 1 else "C") + xy)
    (HERE / "src/bee3d/name.ts").write_text(
        f"// Written by scripts/bee3d.py: the name as on the brand's logo sheet, 1 wide, y down.\nexport const NAME_H = {(bottom - top) * k:.5f};\nexport const NAME =\n  \"{''.join(out)}\";\n"
    )
    print("name:", len(out), "pieces,", round((bottom - top) * k, 3), "high")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)
    home()
    watch()
    name()
