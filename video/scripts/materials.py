"""Put the film's materials together in one folder, ready to design with: the
photos without text, every element, card and title as a transparent PNG, the
logo, the fonts and a still of every scene, with one sheet to see it all on.

Every transparent PNG is checked on the way: nothing may touch the edge of the
canvas it was drawn on, or it was cut off. What is left over around it goes,
but for a small margin.

Run: node scripts/materials.mjs                      # draws the pieces and the stills
     python3 scripts/materials.py <folder> --photos=<original photos> [--extra=<folder>]
--extra: more pictures to add, in the same subfolders (elementet/…, fontet/…).
Needs Pillow and NumPy.
"""

import shutil
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import chairs

HERE = Path(__file__).resolve().parent.parent
DRAWN = HERE / "out" / "materials"
BRAND = HERE.parent / "public" / "brand"
FONTS = HERE / "public" / "fonts"
MARGIN = 12

# Name in the folder: name of the client's photo.
PHOTOS = {"tavolina": "desk", "livadhi": "meadow", "telefoni": "phone", "laptopi": "laptop", "rete": "clouds", "toka": "earth"}
LOGOS = {
    "mtc-logo-me-ngjyra.png": BRAND / "mtc-logo.png",
    "mtc-logo-e-bardhe.png": HERE / "public" / "mtc-logo-white.png",
    "mtc-ikona.png": BRAND / "mtc-icon.png",
}
GROUPS = [
    ("fotot", "Fotot, pa tekst"),
    ("elementet", "Elementet, me sfond transparent"),
    ("kartat", "Kartat, me sfond transparent"),
    ("tekstet", "Titujt, me sfond transparent"),
    ("logo", "Logoja"),
    ("pamjet/16x9", "Pamjet e skenave, 16:9"),
    ("pamjet/9x16", "Pamjet e skenave, 9:16"),
]


def rim(alpha: np.ndarray) -> int:
    """The strongest alpha on the outermost pixels."""
    return int(max(alpha[0].max(), alpha[-1].max(), alpha[:, 0].max(), alpha[:, -1].max()))


def cut(src: Path, out: Path) -> str | None:
    """Trim a transparent picture. Says what is wrong with it, if anything."""
    im = Image.open(src).convert("RGBA")
    a = np.asarray(im)[..., 3]
    if a.min() > 0:
        return "not transparent"
    if rim(a) > 0:
        return f"runs into the edge of its canvas (alpha {rim(a)})"
    x0, y0, x1, y1 = im.getchannel("A").getbbox()
    piece = im.crop((x0 - MARGIN, y0 - MARGIN, x1 + MARGIN, y1 + MARGIN))
    out.parent.mkdir(parents=True, exist_ok=True)
    piece.save(out)
    return None


def upright(flower: Image.Image, left: int = 806, right: int = 1572, above: float = 0.54) -> Image.Image:
    """The flower exists lying down only. Upright it keeps its whole rock, and the dark
    around it goes on above and below, fading the way it already does in the photo."""
    im = np.asarray(flower.crop((left, 0, right, flower.height))).astype(np.float64)
    h, w = im.shape[:2]
    more = round(w * 16 / 9) - h

    def on(edge: np.ndarray, n: int) -> np.ndarray:
        """`n` more rows after `edge`: its light fades on, and its grain goes back and forth until it is gone."""
        k = len(edge)
        soft = chairs.blur1(chairs.blur1(edge.transpose(1, 0, 2), 40), 40).transpose(1, 0, 2)
        soft = chairs.blur1(chairs.blur1(soft, 8), 8)
        fade = np.clip(soft[-1].mean() / soft[0].mean(), 0.6, 1) ** (1 / k)
        far = np.arange(1, n + 1)
        there = (far - 1) % (2 * k)
        back = np.where(there < k, k - 1 - there, there - k)
        grain = (edge - soft)[back] * (0.3 + 0.7 * np.exp(-far / 90))[:, None, None]
        return (soft[-1] + grain) * (fade**far)[:, None, None]

    top = round(more * above)
    full = np.vstack([on(im[:80][::-1], top)[::-1], im, on(im[-52:], more - top)])
    full += np.random.default_rng(7).uniform(-0.5, 0.5, full.shape)
    return Image.fromarray(np.clip(full, 0, 255).round().astype(np.uint8))


def photos(folder: Path, src: Path) -> None:
    to = folder / "fotot"
    to.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        chairs.OUT = Path(tmp)
        for fmt, (photo, room) in chairs.main(str(src)).items():
            photo.save(to / f"karriget-{fmt}.png")
            room.save(to / f"dhoma-bosh-{fmt}.png")
    for name, theirs in PHOTOS.items():
        for fmt in ("16x9", "9x16"):
            shutil.copyfile(src / f"{theirs}-{fmt}.png", to / f"{name}-{fmt}.png")
    for fmt in ("16x9", "9x16"):
        shutil.copyfile(HERE / "public" / "story" / f"desk-{fmt}-soft.jpg", to / f"tavolina-e-zbutur-{fmt}.jpg")
    flower = Image.open(src / "poppy.png").convert("RGB")
    flower.save(to / "lulja-16x9.png")
    upright(flower).save(to / "lulja-9x16.png")


def sheet(folder: Path) -> None:
    """Everything on one sheet, by folder and with its name."""
    W, PAD, GAP = 2400, 60, 20
    font = lambda weight, size: ImageFont.truetype(str(next((folder / "fontet").glob(f"Inter-{weight}-*.ttf"))), size)
    head, small = font(800, 44), font(500, 19)
    rows: list[tuple[str, object, int]] = []
    for sub, title in GROUPS:
        files = sorted(p for p in (folder / sub).iterdir() if p.suffix in (".png", ".jpg"))
        rows.append(("head", title, 96))
        tall = [p for p in files if "9x16" in p.name] if sub == "fotot" else []
        for part, cols, ratio in ((tall, 9, 16 / 9), ([p for p in files if p not in tall], 11 if sub.endswith("9x16") else 6, 16 / 9 if sub.endswith("9x16") else 9 / 16 if sub in ("fotot", "pamjet/16x9") else 0.8)):
            w = (W - 2 * PAD - (cols - 1) * GAP) // cols
            for i in range(0, len(part), cols):
                rows.append(("cells", (part[i : i + cols], w, round(w * ratio)), round(w * ratio) + 52))
    out = Image.new("RGB", (W, sum(r[2] for r in rows) + 2 * PAD), "#f5f5f7")
    d = ImageDraw.Draw(out)
    y = PAD
    for kind, what, h in rows:
        if kind == "head":
            d.text((PAD, y + 22), what, font=head, fill="#1d1d1f")
        else:
            files, w, ch = what
            yy, xx = np.mgrid[0:ch, 0:w]
            board = Image.fromarray(np.where((((xx // 12) + (yy // 12)) % 2)[..., None], (188, 192, 202), (176, 180, 191)).astype(np.uint8))
            for i, p in enumerate(files):
                x = PAD + i * (w + GAP)
                im = Image.open(p)
                clear = im.mode == "RGBA"
                im = im.convert("RGBA" if clear else "RGB")
                room = 0.88 if clear else 1
                im.thumbnail((round(w * room), round(ch * room)), Image.LANCZOS)
                out.paste(board, (x, y))
                out.paste(im, (x + (w - im.width) // 2, y + (ch - im.height) // 2), im if clear else None)
                name = p.stem
                while small.getlength(name) > w:
                    name = name[:-2] + "…"
                d.text((x, y + ch + 7), name, font=small, fill="#6e6e73")
        y += h
    out.save(folder / "pamje-e-pergjithshme.jpg", quality=90, subsampling=0)


def main() -> None:
    args = dict(a[2:].split("=", 1) for a in sys.argv[2:])
    folder = Path(sys.argv[1])
    wrong = []
    for sub in ("elementet", "kartat", "tekstet"):
        drawn = list((DRAWN / sub).glob("*.png"))
        if "extra" in args:
            drawn += (Path(args["extra"]) / sub).glob("*.png")
        for p in sorted(drawn):
            if why := cut(p, folder / sub / p.name):
                wrong.append(f"{sub}/{p.name}: {why}")
    photos(folder, Path(args["photos"]))
    for p in (DRAWN / "fotot").glob("*.png"):
        shutil.copyfile(p, folder / "fotot" / p.name)
    shutil.copytree(DRAWN / "pamjet", folder / "pamjet", dirs_exist_ok=True)
    shutil.copyfile(HERE / "public" / "emoji" / "LICENSE.txt", folder / "elementet" / "LICENCA-emoji-Fluent-MIT.txt")
    (folder / "logo").mkdir(exist_ok=True)
    for name, p in LOGOS.items():
        shutil.copyfile(p, folder / "logo" / name)
    # The font files the film itself loads. Whole font families, to install, come with --extra.
    web = folder / "fontet" / "web"
    web.mkdir(parents=True, exist_ok=True)
    for p in [*FONTS.glob("inter-latin-*.woff2"), *FONTS.glob("playfair-*.woff2")]:
        shutil.copyfile(p, web / p.name)
    if "extra" in args and (Path(args["extra"]) / "fontet").exists():
        shutil.copytree(Path(args["extra"]) / "fontet", folder / "fontet", dirs_exist_ok=True)
        sheet(folder)
    print("\n".join(wrong) if wrong else "every transparent picture is whole")
    sys.exit(1 if wrong else 0)


if __name__ == "__main__":
    main()
