#!/usr/bin/env python3
"""
Prepares what the BalkanBee film is made of, from the pictures of our case study:

    python3 -B scripts/balkanbee.py

  public/balkanbee/    the photos cut to the film's card, the login phone without its
                       yellow ground, and the name "balkan bee" from the logo sheet
  src/balkanbee/type.ts  every word on screen as an outline, so that text moves as
                       smoothly as a shape and the film needs no font file

Needs numpy, scipy, Pillow, fonttools, uharfbuzz and TeX Gyre Adventor, the free
look-alike of the brand's ITC Avant Garde (Debian: fonts-texgyre).
"""
import json
import re
from pathlib import Path

import numpy as np
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent.parent
PICTURES = HERE.parent / "public/media/work/balkanbee"
OUT = HERE / "public/balkanbee"
FONTS = Path("/usr/share/texmf/fonts/opentype/public/tex-gyre")

CARD = 780, 900  # what the film shows a photo in

# Every photo, cut to the card's shape: left, top and height of the cut, and how wide it is kept.
CUTS = {
    "home": ("09-app-smartphone", 566, 75, 1500, 1000),
    "display": ("11-digital-display", 412, 0, 1800, 1000),
    "bus": ("13-bus-stop", 594, 0, 1680, 1000),
    # The app's icon on the watch sits exactly in the middle: the film opens it.
    "watch": ("10-apple-watch", 739.5, 104, 1080, 936),
}

# (name, weight, tracking in em, text). A full stop at the end is drawn by the film, as a cell in yellow.
LINES = [
    ("market1", "regular", -0.035, "A marketplace for"),
    ("market2", "bold", -0.035, "the whole Balkans"),
    ("package", "regular", 0, "package"),
    ("honeycomb", "regular", 0, "honeycomb"),
    ("bee", "regular", 0, "bee"),
    ("head", "regular", 0, "head"),
    ("leftWing", "regular", 0, "left wing"),
    ("rightWing", "regular", 0, "right wing"),
    ("chat", "regular", 0, "chat"),
    ("ideas", "regular", -0.035, "Four ideas."),
    ("logo", "bold", -0.035, "One logo"),
    ("yellow", "bold", -0.02, "#FDBF0F"),
    ("dark", "bold", -0.02, "#231F20"),
    ("font", "bold", -0.02, "Aa"),
    ("app1", "regular", -0.035, "Then we designed"),
    ("app2", "bold", -0.035, "the app"),
    ("trade1", "regular", -0.035, "Built"),
    ("trade2", "bold", -0.035, "for trade"),
    ("brandBy", "regular", -0.02, "Brand by"),
    ("mtc", "bold", -0.02, "MTC"),
    ("site", "regular", 0, "mtcmarketing.co"),
]


def photos():
    for name, (source, left, top, height, width) in CUTS.items():
        picture = Image.open(PICTURES / f"{source}.webp").convert("RGB")
        w = height * CARD[0] / CARD[1]
        box = left, top, left + w, top + height
        assert box[2] <= picture.width and box[3] <= picture.height, name
        size = width, round(width * CARD[1] / CARD[0])
        picture.resize(size, Image.LANCZOS, box=box).save(OUT / f"{name}.jpg", quality=95, subsampling=0)


def phone():
    """The login phone, lifted off its flat yellow. The tilt and the screen stay as they are."""
    picture = np.asarray(Image.open(PICTURES / "08-app-login.webp").convert("RGB")).astype(np.float32)
    shape = np.abs(picture - picture[40, 40]).max(axis=2) > 14
    label, n = ndimage.label(ndimage.binary_closing(shape, iterations=3))
    size = ndimage.sum(shape, label, range(1, n + 1))
    shape = ndimage.binary_fill_holes(label == 1 + int(np.argmax(size)))
    # The rim takes the phone's own colour, or it would keep a yellow edge.
    inside = ndimage.binary_erosion(shape, iterations=3)
    y, x = ndimage.distance_transform_edt(~inside, return_distances=False, return_indices=True)
    colour = np.where(inside[..., None], picture, picture[y, x])
    alpha = ndimage.gaussian_filter(ndimage.binary_erosion(shape).astype(np.float32), 1.0) * 255
    whole = Image.fromarray(np.dstack([colour, alpha]).clip(0, 255).astype(np.uint8), "RGBA")
    whole.crop(whole.getbbox()).save(OUT / "login.png")


def name():
    """The brand's own lettering, yellow on white on the logo sheet: how yellow a pixel is, is how much of it is there."""
    sheet = Image.open(PICTURES / "01-logo-variations.webp").convert("RGB").getchannel("B").crop((740, 715, 1660, 885))
    alpha = (255 - np.asarray(sheet.resize((sheet.width * 2, sheet.height * 2), Image.BICUBIC)).astype(np.float32)) / (255 - 15)
    # The picture was compressed, which left its edges a little woolly.
    alpha = ((alpha - 0.3) / 0.4).clip(0, 1)
    word = np.zeros((*alpha.shape, 4), np.uint8)
    word[..., :3] = 0xFD, 0xBF, 0x0F
    word[..., 3] = (alpha * 255).round()
    word = Image.fromarray(word, "RGBA")
    word.crop(word.getbbox()).save(OUT / "name.png")


def outlines():
    fonts = {}
    for weight in ("regular", "bold"):
        path = FONTS / f"texgyreadventor-{weight}.otf"
        fonts[weight] = TTFont(path), hb.Font(hb.Face(hb.Blob.from_file_path(str(path))))

    def line(weight, tracking, text):
        """Each word's outline from its own left end, and where it stands on the line, in em."""
        font, shaper = fonts[weight]
        em = font["head"].unitsPerEm
        glyphs = font.getGlyphSet()
        names = font.getGlyphOrder()
        buffer = hb.Buffer()
        buffer.add_str(text)
        buffer.guess_segment_properties()
        hb.shape(shaper, buffer, {"kern": True, "liga": False})
        x, words, pen, start = 0.0, [], None, 0.0
        for info, pos in zip(buffer.glyph_infos, buffer.glyph_positions):
            if text[info.cluster] == " ":
                words.append((start, pen))
                pen = None
            else:
                if pen is None:
                    pen, start = SVGPathPen(glyphs, ntos=lambda v: f"{v:.4f}".rstrip("0").rstrip(".")), x
                glyphs[names[info.codepoint]].draw(TransformPen(pen, (1 / em, 0, 0, -1 / em, x - start + pos.x_offset / em, 0)))
            x += pos.x_advance / em + tracking
        words.append((start, pen))
        return {"w": round(x - tracking, 4), "words": [{"x": round(s, 4), "d": p.getCommands()} for s, p in words]}

    out = {key: line(weight, tracking, text) for key, weight, tracking, text in LINES}
    body = re.sub(r'"(\w+)":', r"\1:", json.dumps(out, indent=1))
    (HERE / "src/balkanbee/type.ts").write_text(
        "// Written by scripts/balkanbee.py: the words of the film as outlines (TeX Gyre Adventor), in em, baseline at 0.\n"
        "export type Line = { w: number; words: { x: number; d: string }[] };\n"
        f"export const TYPE = {body} satisfies Record<string, Line>;\n"
    )
    for key, _, _, text in LINES:
        print(f"{key:10} {out[key]['w']:.3f} em  {text}")


OUT.mkdir(parents=True, exist_ok=True)
photos()
phone()
name()
outlines()
for file in sorted(OUT.iterdir()):
    print(file.name, Image.open(file).size, f"{file.stat().st_size // 1024} KB")
