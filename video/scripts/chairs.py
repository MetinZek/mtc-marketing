"""Split the chairs photo into an empty room and four loose chairs, so each
chair can drop in on its own word.

The room behind the chairs is rebuilt from the client's own photos: the wall is
its colour just above the chairs, carried down with the falloff measured in a
clean column at the side; the floor is a clean stretch of the same planks (from
the wider photo for 16:9, from nearer the camera for 9:16). Each chair is keyed
by hue against that room, which leaves its shadow out, and the shadow becomes a
layer of its own.

Run: python3 scripts/chairs.py <folder with the original photos>
Writes public/story/chairs-<fmt>.jpg (as photographed), chairs-<fmt>-room.jpg,
chair-<fmt>-<n>.png and chair-<fmt>-<n>-shadow.png.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "story"

# Photo pixels. boxes: each chair with its shadow (they overlap by one feather).
# wall: a clean column to measure the falloff in. skirt / floor: first row of each.
SETUP = {
    "16x9": {
        "boxes": [(108, 508, 530, 912), (482, 508, 868, 912), (810, 508, 1195, 912), (1145, 508, 1650, 912)],
        "wall": (1610, 1668),
        "skirt": 812,
        "floor": 837,
        "edge": 94,
        "soft": 44,
    },
    "9x16": {
        "boxes": [(6, 1004, 280, 1300), (244, 1004, 489, 1300), (453, 1004, 697, 1300), (661, 1004, 941, 1300)],
        "wall": (905, 938),
        "skirt": 1228,
        "floor": 1250,
        "edge": 54,
        "soft": 34,
    },
}


def smooth(x: np.ndarray, a: float, b: float) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur1(a: np.ndarray, r: int) -> np.ndarray:
    """Box blur along the first axis, edges held."""
    p = np.pad(a, [(r, r)] + [(0, 0)] * (a.ndim - 1), mode="edge")
    c = np.cumsum(np.vstack([np.zeros_like(p[:1]), p]), 0)
    return (c[2 * r + 1 :] - c[: -2 * r - 1]) / (2 * r + 1)


def heal(ratio: np.ndarray, known: np.ndarray) -> np.ndarray:
    """Fill the unknown part of a smooth field from its surroundings (pull-push)."""
    num = [ratio * known[..., None]]
    den = [known[..., None].astype(np.float64)]
    while min(num[-1].shape[:2]) > 2:
        n, d = num[-1], den[-1]
        h, w = n.shape[0] // 2 * 2, n.shape[1] // 2 * 2
        q = lambda a: (a[0:h:2, 0:w:2] + a[1:h:2, 0:w:2] + a[0:h:2, 1:w:2] + a[1:h:2, 1:w:2]) / 4
        num.append(q(n))
        den.append(q(d))
    out = num[-1] / np.maximum(den[-1], 1e-6)
    for n, d in zip(num[-2::-1], den[-2::-1]):
        h, w = n.shape[:2]
        up = np.stack([np.asarray(Image.fromarray(out[..., c].astype(np.float32)).resize((w, h), Image.BILINEAR)) for c in range(3)], -1)
        own = np.clip(d * 2, 0, 1)
        out = up * (1 - own) + n / np.maximum(d, 1e-6) * own
    return out


def across(im: np.ndarray, hole: np.ndarray, reach: int = 4) -> np.ndarray:
    """Fill each gap row by row from the pixels on either side of it."""
    out = im.copy()
    for y in range(im.shape[0]):
        edge = np.flatnonzero(np.diff(np.concatenate([[0], hole[y].astype(int), [0]])))
        for p, q in zip(edge[::2], edge[1::2]):
            left = im[y, max(0, p - reach) : p].mean(0) if p > 0 else im[y, q : q + reach].mean(0)
            right = im[y, q : q + reach].mean(0) if q < im.shape[1] else left
            t = ((np.arange(p, q) + 0.5 - p) / (q - p))[:, None]
            out[y, p:q] = left * (1 - t) + right * t
    return out


def lift(im: Image.Image, cut: int = 148, floor: int = 1445) -> Image.Image:
    """9:16: less empty wall and a deeper floor, so the chairs clear Instagram's caption."""
    w, h = im.size
    out = Image.new("RGB", (w, h))
    out.paste(im.crop((0, cut, w, floor)), (0, 0))
    out.paste(im.crop((0, floor, w, h)).resize((w, h - (floor - cut)), Image.LANCZOS), (0, floor - cut))
    return out


def planks_wide(wide: Image.Image, w: int, h: int) -> np.ndarray:
    """A clean floor, w × h, from the wider photo: its left and right thirds, joined."""
    k = 1.7
    y = 862
    left = wide.crop((0, y, 468, y + int(h / k) + 1)).resize((int(468 * k), h), Image.LANCZOS)
    right = wide.crop((1302, y, 1672, y + int(h / k) + 1)).resize((int(370 * k), h), Image.LANCZOS)
    L = np.asarray(left).astype(np.float64)
    R = np.asarray(right).astype(np.float64)
    M = R[:, ::-1]  # mirrored, to bridge the middle
    out = np.zeros((h, w, 3))
    acc = np.zeros((h, w, 1))
    for tile, x in ((L, 0), (M, L.shape[1] - 120), (R, w - R.shape[1])):
        n = tile.shape[1]
        ramp = smooth(np.minimum(np.arange(n) + 1, np.arange(n)[::-1] + 1), 0, 110)
        if x == 0:
            ramp[: n // 2] = 1
        if x == w - n:
            ramp[n // 2 :] = 1
        x1 = min(w, x + n)
        out[:, x:x1] += (tile * ramp[None, :, None])[:, : x1 - x]
        acc[:, x:x1] += ramp[None, : x1 - x, None]
    return out / np.maximum(acc, 1e-6)


def build(photo: Image.Image, fmt: str, floor: np.ndarray) -> Image.Image:
    """Writes the room and the chairs, and gives the room back as it was before it became a JPEG."""
    im = np.asarray(photo).astype(np.float64)
    s = SETUP[fmt]
    boxes = s["boxes"]
    x0, y0, x1, y1 = boxes[0][0], boxes[0][1], boxes[-1][2], boxes[0][3]
    H = y1 - y0
    k = s["skirt"] - y0
    kf = s["floor"] - y0

    # The wall's colour right above the chairs, along x (smoothed: light, not grain).
    top = blur1(blur1(im[y0 - 16 : y0, x0:x1].mean(0), 30), 30)
    # How it changes on the way down, as a ratio of its value at the top.
    a, b = s["wall"]
    wall = im[y0 - 16 : y1, a:b].mean(1)
    fall = wall[16:] / wall[:16].mean(0)
    fall[:k] = blur1(blur1(fall[:k], 18), 18)
    fill = top[None] * fall[:, None]
    fill += np.random.default_rng(3).normal(0, 1.0, fill.shape[:2])[..., None]
    # The floor, matched to the photo's own floor just below the chairs.
    f = floor[: H - kf, x0:x1]
    want = im[y1 : y1 + 14, x0:x1].mean((0, 1))
    have = f[-14:].mean((0, 1))
    fill[kf:] = f * (want / have)

    w = np.ones((H, x1 - x0))
    e = s["edge"]
    w[:, :e] *= smooth(np.arange(e), 0, e)[None]
    if x1 < im.shape[1]:
        w[:, -20:] *= smooth(np.arange(20), 0, 20)[::-1][None]
    w[:24] *= smooth(np.arange(24), 0, 24)[:, None]
    w[-10:] *= smooth(np.arange(10), 0, 10)[::-1][:, None]
    room = im.copy()
    room[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - w[..., None]) + fill * w[..., None]
    room = np.clip(room, 0, 255)
    photo.save(OUT / f"chairs-{fmt}.jpg", quality=95, subsampling=0)
    empty = Image.fromarray(room.astype(np.uint8))
    empty.save(OUT / f"chairs-{fmt}-room.jpg", quality=95, subsampling=0)

    for i, (a, b, c, d) in enumerate(boxes):
        crop = im[b:d, a:c]
        back = room[b:d, a:c]
        # A shadow keeps the room's hue, a chair does not: key on hue alone.
        tint = crop / (crop.sum(2, keepdims=True) + 1)
        hue = np.abs(tint - back / (back.sum(2, keepdims=True) + 1)).sum(2)
        alpha = smooth(hue, 0.06, 0.13)
        # On the planks (which vary in hue) it must also be nearer the chair's own colour.
        own = np.median(tint[alpha > 0.98], axis=0)
        near = hue / (hue + np.abs(tint - own).sum(2) + 1e-6)
        alpha[kf - 3 :] *= smooth(near, 0.4, 0.62)[kf - 3 :]
        alpha = np.maximum(alpha, smooth(70 - crop.max(2), 0, 26))  # the black feet
        # Only the chair itself: whatever the seat connects to, no loose specks.
        solid = Image.fromarray(((alpha > 0.16) * 255).astype(np.uint8)).copy()  # writable
        ImageDraw.floodfill(solid, (int(np.argmax(alpha[110] > 0.9)) + 40, 110), 128)
        body = np.asarray(solid.point(lambda v: 255 * (v == 128)).filter(ImageFilter.MaxFilter(3))) / 255
        if body.mean() < 0.1:
            raise SystemExit(f"chair {i} of {fmt}: the cut-out came out empty")
        A = Image.fromarray((alpha * body * 255).astype(np.uint8))
        rgb = Image.fromarray(crop.astype(np.uint8))
        chair = rgb.copy()
        chair.putalpha(A.filter(ImageFilter.GaussianBlur(0.5)))
        chair.save(OUT / f"chair-{fmt}-{i}.png")

        # The shadow layer: the photo itself, with the chair painted out of it.
        hh, ww = alpha.shape
        m = s["soft"]
        yy = np.minimum(np.arange(hh), np.arange(hh)[::-1])
        xx = np.minimum(np.arange(ww), np.arange(ww)[::-1]) if c < im.shape[1] else np.arange(ww)
        feather = smooth(yy, 0, 14)[:, None] * smooth(xx, 0, m)[None]
        # The hole is the chair and its black feet, a few pixels wider than what is painted, so no rim leaks in.
        feet = np.zeros_like(alpha)
        feet[kf:] = (crop[kf:].max(2) < 100) * (blur1(blur1(alpha, 9).T, 9).T[kf:] > 0.02)
        gone = Image.fromarray((np.maximum(alpha * body, feet) * 255).astype(np.uint8))
        wide_hole = np.asarray(gone.filter(ImageFilter.MaxFilter(15))).astype(np.float64) / 255
        shade = heal(crop / np.maximum(back, 1), wide_hole < 0.02)
        hole = np.asarray(gone.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.8))).astype(np.float64)[..., None] / 255
        # Skirting and planks run sideways, so below the wall they are carried across the legs instead.
        down = smooth(np.arange(hh), k - 6, k)[:, None, None]
        patch = back * shade * (1 - down) + across(crop, wide_hole >= 0.02) * down
        bare = np.clip(crop * (1 - hole) + patch * hole, 0, 255)
        sh = Image.fromarray(bare.astype(np.uint8))
        sh.putalpha(Image.fromarray((feather * 255).astype(np.uint8)))
        sh.save(OUT / f"chair-{fmt}-{i}-shadow.png")
    return empty


def main(src: str) -> dict[str, tuple[Image.Image, Image.Image]]:
    """For each format: the photo as the film shows it, and the empty room."""
    d = Path(src)
    wide = Image.open(d / "chairs-16x9.png").convert("RGB")
    close = Image.open(d / "chairs-close-16x9.png").convert("RGB")
    room = build(close, "16x9", planks_wide(wide, close.width, 110))
    tall = lift(Image.open(d / "chairs-9x16.png").convert("RGB"))
    t = np.asarray(tall).astype(np.float64)
    near = np.zeros((60, tall.width, 3))
    near[:] = np.asarray(tall.crop((0, 1318, tall.width, 1398)).resize((tall.width, 60), Image.LANCZOS))
    return {"16x9": (close, room), "9x16": (tall, build(tall, "9x16", near))}


if __name__ == "__main__":
    main(sys.argv[1])
