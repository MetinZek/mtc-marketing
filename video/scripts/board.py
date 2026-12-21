"""Storyboard sheets for the client: every beat of the film, with its time and
what moves, in both formats, plus a PDF of the frames at full size.

Run after `node scripts/stills.mjs 0,1,2,3,4,5,6,7,8,9 --clean --ids=Story-16x9,Story-9x16 --scale=1`.
Writes out/design/storyboard-16x9.jpg, out/design/storyboard-9x16.jpg and
out/design/MTC-storyboard.pdf.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STILLS = ROOT / "out" / "stills"
OUT = ROOT / "out" / "design"
FONTS = ROOT / "node_modules" / "@fontsource" / "inter" / "files"

INK = (29, 29, 31)
MUTED = (110, 110, 115)
MIST = (245, 245, 247)
BLUE = (11, 69, 255)

# (time, beat, what moves), in Albanian for the client.
BEATS = [
    ("0–3 s", "Pyetja", "Fjalia shfaqet dhe 4 stikerat kërcejnë një nga një"),
    ("3–6 s", "Problemi", "Foto e tavolinës, kartat grumbullohen mbi të"),
    ("6–9 s", "MTC", "Qielli hapet, stikerat bashkohen në kartën e MTC"),
    ("9–10.8 s", "01 Discover", "Thirrja e parë, shënimet mbushen një nga një"),
    ("10.8–12.5 s", "02 Define", "Plani plotësohet, dora shënon hapin e fundit"),
    ("12.5–14.3 s", "03 Create", "Brendi, faqja, postimi dhe videoja dalin me radhë"),
    ("14.3–16 s", "04 Launch", "Faqja del në laptop, raketa niset nga ekrani"),
    ("16–17 s", "Në dorë", "Postimi në telefon, vjen mesazhi i parë"),
    ("17–18 s", "Rezultati", "Të 4 punët gati, nga një ekip i vetëm"),
    ("18–20 s", "Fundi", "Logoja e MTC dhe butoni Start a project"),
]


def font(weight: int, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / f"inter-latin-{weight}-normal.woff"), size)


def rounded(im: Image.Image, r: int) -> Image.Image:
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], r, fill=255)
    out = Image.new("RGBA", im.size)
    out.paste(im.convert("RGBA"), (0, 0), mask)
    return out


def shadow(size: tuple[int, int], r: int, blur: int, alpha: int) -> Image.Image:
    pad = blur * 3
    sh = Image.new("RGBA", (size[0] + pad * 2, size[1] + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([pad, pad + blur // 2, pad + size[0], pad + size[1] + blur // 2], r, fill=(16, 24, 40, alpha))
    return sh.filter(ImageFilter.GaussianBlur(blur))


def wrap(d: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, maxw: float) -> list[str]:
    lines, cur = [], ""
    for w in text.split():
        nxt = f"{cur} {w}".strip()
        if d.textlength(nxt, font=f) > maxw and cur:
            lines.append(cur)
            cur = w
        else:
            cur = nxt
    return lines + [cur]


def board(fmt: str, cols: int, tw: int, th: int, title: str, cap: int, note: str) -> Image.Image:
    frames = [Image.open(STILLS / f"Story-{fmt}-{i:04d}.jpg").convert("RGB") for i in range(len(BEATS))]
    margin, gap = 90, 44
    rows = (len(frames) + cols - 1) // cols
    head = 230
    W = margin * 2 + cols * tw + (cols - 1) * gap
    H = head + rows * (th + cap) + (rows - 1) * gap + margin
    sheet = Image.new("RGBA", (W, H), MIST + (255,))
    d = ImageDraw.Draw(sheet)

    d.text((margin, 70), "MTC · Storyboard", font=font(800, 66), fill=INK)
    tw_title = d.textlength("MTC · Storyboard", font=font(800, 66))
    d.rounded_rectangle([margin + tw_title + 28, 84, margin + tw_title + 28 + d.textlength(title, font=font(700, 30)) + 40, 134], 25, fill=BLUE)
    d.text((margin + tw_title + 48, 89), title, font=font(700, 30), fill=(255, 255, 255))
    d.text(
        (margin, 160),
        note,
        font=font(500, 30),
        fill=MUTED,
    )

    for i, im in enumerate(frames):
        cx = margin + (i % cols) * (tw + gap)
        cy = head + (i // cols) * (th + cap + gap)
        thumb = rounded(im.resize((tw, th), Image.LANCZOS), 22)
        sh = shadow((tw, th), 22, 18, 46)
        sheet.alpha_composite(sh, (cx - 54, cy - 54))
        sheet.alpha_composite(thumb, (cx, cy))
        t, beat, what = BEATS[i]
        y = cy + th + 26
        d.ellipse([cx, y, cx + 44, y + 44], fill=INK)
        n = str(i + 1)
        d.text((cx + 22 - d.textlength(n, font=font(800, 24)) / 2, y + 7), n, font=font(800, 24), fill=(255, 255, 255))
        d.text((cx + 60, y + 4), t, font=font(700, 30), fill=BLUE)
        d.text((cx + 60 + d.textlength(t, font=font(700, 30)) + 16, y + 4), beat, font=font(800, 30), fill=INK)
        for k, line in enumerate(wrap(d, what, font(500, 25), tw - 60)):
            d.text((cx + 60, y + 52 + k * 34), line, font=font(500, 25), fill=MUTED)
    return sheet.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    board("16x9", 2, 1000, 563, "16:9", 124, "Stili A + foto reale · Fotot dhe skenat e bardha ndërrohen, që të mos bëhet monotone").save(
        OUT / "storyboard-16x9.jpg", quality=92
    )
    board("9x16", 5, 430, 764, "9:16", 162, "Stili A · Pjesa e poshtme mbetet e lirë, se aty Instagrami vendos tekstin dhe butonat").save(
        OUT / "storyboard-9x16.jpg", quality=92
    )
    pages = [Image.open(STILLS / f"Story-{fmt}-{i:04d}.jpg").convert("RGB") for fmt in ("16x9", "9x16") for i in range(len(BEATS))]
    pages[0].save(OUT / "MTC-storyboard.pdf", save_all=True, append_images=pages[1:], resolution=144, quality=90)
    print("ok")


if __name__ == "__main__":
    main()
