"""
Film 4, "Same page."  One brand, three faces: a golden logo, a website from 2009, an empty Instagram. The full stop
of each world opens the next one. Then all three land on one page and get one look, one voice, one team.

Voice: Your logo says premium. Your website says two thousand nine. Your Instagram says, nothing. Let's get them
all on the same page. One look. One voice. One team. MTC.
"""
from kit import *

V = Voice("page")
SECONDS = V("mtc") + 2.3
S, Y1 = 129, 590  # the line that stays while the worlds change
Y2 = Y1 + 1.06 * S
T1 = V("your", 1) - 0.32  # out of the golden full stop
T2 = V("your", 2) - 0.36  # through the zero
T3 = V("let's") - 0.36  # everything becomes small
T4 = V("on") - 0.14  # and falls into place
T5 = V("one") - 0.36
WAVE = V("look") - 0.14
T6, T7 = V("voice") - 0.16, V("team") - 0.13
GATHER = V("one", 2) - 0.14
OFF = V("mtc") - 0.52
EMERGE = lambda p: ease(p, 0.55, 0, 0.3, 1)


# ---------- the line that stays: Your ... says

NOUN = [words(s) for s in ("Your logo", "Your website", "Your Instagram")]
SAYS = words("says")
AT = [l.at(MX, S) for l in NOUN]


def says(c, t, color, pale):
    x = keys(t, (T1, AT[0]), (T1 + 0.42, AT[1]), (T2, AT[1]), (T2 + 0.42, AT[2]))
    left = lambda k: x + NOUN[k].left * S
    gone = leave(t, T3 - 0.04, S)
    first = both(spoken(t, NOUN[0], [V("your"), V("logo")], S, pale=pale, color=color), gone)
    put(c, NOUN[0], left(0), Y1, S, color, "l", fn=first, skip=range(4, NOUN[0].n))
    for k, (said, go_, end) in enumerate(((V("logo"), None, T1 - 0.02), (V("website"), T1, T2 - 0.02), (V("instagram"), T2, None))):
        f = spoken(t, NOUN[k], [0, said], S, pale=pale, color=color)
        put(c, NOUN[k], left(k), Y1, S, color, "l", fn=both(f, leave(t, end, S)) if end else both(f, gone), skip=range(5))
    put(c, SAYS, MX, Y2, S, color, fn=both(spoken(t, SAYS, [V("says")], S, pale=pale, color=color), gone))


# ---------- world 1: premium

PREMIUM = words("PREMIUM", "cinzel.woff2")
NIGHT = 0xFF0B0907
AURUM = (0xFFFFF6D6, 0xFFEBC46C, 0xFF9C6A1B, 0xFFF6DA8C, 0xFFB47F28)


def spread(size, extra, r, x=MX):
    """PREMIUM with air between the letters and the ball behind it: left end of the word, middle of the ball."""
    w = PREMIUM.width + extra * (PREMIUM.n - 1)
    left = x - (w + 0.13 + 2 * r) * size / 2
    return left, left + (w + 0.13 + r) * size


def premium(c, t, y, size, extra, open_, sheen, x=MX, a=1.0):
    """Golden letters. open_ 0 to 1: they come out of the middle."""
    left, _ = spread(size, extra, 0.16, x)
    shade = down(AURUM, y - 0.72 * size, y + 0.01 * size, (0, 0.28, 0.52, 0.66, 1))
    band = skia.GradientShader.MakeLinear([(sheen - 90, y - 60), (sheen + 90, y + 30)], [0x00FFFFFF, 0xF2FFFFFF, 0x00FFFFFF])
    for i, g in enumerate(PREMIUM.g):
        far = abs(i - 3) / 3
        p = clamp(open_ * 1.55 - far * 0.55)
        if p <= 0:
            continue
        q = out(p)
        gx = left + (g.x - PREMIUM.left + i * extra) * size
        gx = mix(x - g.cx * size + (i - 3) * 30, gx, q)
        path, m = skia.Path(), skia.Matrix()
        m.setScaleTranslate(size, size, gx, y)
        g.path.transform(m, path)
        c.drawPath(path, fill(WHITE, clamp(p * 2.2) * a, (1 - q) * 10, shade))
        c.drawPath(path, fill(WHITE, clamp(p * 2.2) * a, 0, band))


def ornament(c, y, p, x=MX, half=330, a=1.0):
    """A fine golden line with a small diamond in the middle."""
    if p <= 0:
        return
    for s in (-1, 1):
        sh = skia.GradientShader.MakeLinear([(x + s * 26, y), (x + s * (26 + half), y)], [0xFFE9C877, 0x00C9952E])
        q = fill(WHITE, a, shader=sh)
        c.drawRect(skia.Rect.MakeLTRB(*(sorted((x + s * 26, x + s * (26 + half * p)))[:1]), y - 1.3, sorted((x + s * 26, x + s * (26 + half * p)))[1], y + 1.3), q)
    c.save()
    c.translate(x, y)
    c.rotate(45 + 90 * (1 - p))
    k = 9 * clamp(p * 2)
    c.drawRect(skia.Rect.MakeLTRB(-k, -k, k, k), fill(0xFFEBC46C, a))
    c.restore()


def glint(c, x, y, r, a=1.0, rot=0.0):
    """A four-pointed star of light."""
    if r < 1 or a <= 0:
        return
    p = skia.Path()
    for i in range(8):
        w, d = math.radians(rot + 45 * i - 90), r if i % 2 == 0 else r * 0.10
        (p.lineTo if i else p.moveTo)(x + math.cos(w) * d, y + math.sin(w) * d)
    p.close()
    disc(c, x, y, r * 0.42, 0xFFFFE9B0, 0.35 * a, r * 0.28)
    c.drawPath(p, fill(0xFFFFFBEF, a))


PY, PS = 1085, 133
ROLL = V("premium") - 0.20  # the ball goes to its place and the letters come


def gold_ball(t):
    p = go(t, ROLL, ROLL + 0.46)
    _, x = spread(PS, 0.06 + 0.012 * max(0, t - ROLL), 0.16)
    return mix(MX, x, p), mix(1045, PY - 0.16 * PS, p), mix(118, 0.16 * PS, p), p


def luxury(c, t):
    ground(c, NIGHT)
    c.drawPaint(fill(WHITE, shader=skia.GradientShader.MakeRadial((MX, 1045), 820, [0x40B9842E, 0x14805A1E, 0x00000000], [0, 0.45, 1])))
    x, y, r, p = gold_ball(t)
    o = go(t, ROLL + 0.10, ROLL + 0.72)
    ornament(c, PY - 0.35 * PS - 128, o)
    ornament(c, PY - 0.35 * PS + 128, o)
    premium(c, t, PY, PS, 0.06 + 0.012 * max(0, t - ROLL), seg(t, ROLL + 0.04, ROLL + 0.56), mix(-50, 1200, seg(t, ROLL + 0.34, ROLL + 1.0)))
    if p < 1:
        disc(c, x, y, r * 1.5, 0xFFD9A441, 0.20 * (1 - p), r * 0.5)
    ball(c, x, y, r, turn(16 + 30 * t, 20 + 70 * t - 420 * p), 4.0, gold=1)
    left, _ = spread(PS, 0.06, 0.16)
    for gx, gy, at, big in ((MX - 46, 962, 0.05, 74), (MX + 62, 1010, 0.62, 46), (left + 84, PY - 92, ROLL + 0.52, 54), (left + 640, PY - 84, ROLL + 0.70, 66)):
        u = seg(t, at - 0.1 if at < 0.1 else at, at + 0.46)
        glint(c, gx, gy, big * math.sin(math.pi * u), rot=40 * u)


# ---------- world 2: a website from 2009

DIGIT = [words(str(i), "web.woff2").g[0] for i in range(10)]
NINE = V("nine") + 0.10
SKYS = (0xFFA9DCF8, 0xFF5DB2E8, 0xFF1C79C4, 0xFF48AEEF)


def gloss(c, r, rad, colors, edge=None, a=1.0):
    """The shiny button of its time: a hard line in the middle, the upper half in the light."""
    sh = down((colors[0], colors[1], colors[2], colors[3]), r.top(), r.bottom(), (0, 0.5, 0.505, 1))
    c.drawRRect(skia.RRect.MakeRectXY(r, rad, rad), fill(WHITE, a, shader=sh))
    if edge:
        c.drawRRect(skia.RRect.MakeRectXY(r, rad, rad), line(edge, 3, a, cap=False))


def orb(c, x, y, r):
    """A glass ball, as buttons and bullets had to look."""
    disc(c, x, y + r * 0.5, r * 0.96, 0xFF2C6B00, 0.35, r * 0.35)
    disc(c, x, y, r, 0xFF3F8F06)
    c.drawCircle(x, y, r * 0.94, fill(WHITE, shader=skia.GradientShader.MakeRadial((x, y + r * 0.62), r * 1.5, [0xFFD9FF6B, 0xFF7ED321, 0xFF3E9A05], [0, 0.45, 1])))
    top = skia.Rect.MakeLTRB(x - r * 0.72, y - r * 0.90, x + r * 0.72, y + r * 0.06)
    c.drawOval(top, fill(WHITE, shader=down((0xF2FFFFFF, 0x30FFFFFF), top.top(), top.bottom())))


def tiles(c, t, x, y, k, back=1.0):
    """A hit counter that counts the years: back from 2027 to 2009."""
    w, h, gap = 160 * k, 244 * k, 12 * k
    p = ease(seg(t, V("two") - 0.10, NINE), 0.45, 0.0, 0.25, 1.0)
    year = 18 * p
    turns = (0, 0, year / 9 if year < 18 else 2, year)
    wide = 4 * w + 3 * gap + 20 * k + 68 * k
    left = x - wide / 2
    for i in range(4):
        r = skia.Rect.MakeXYWH(left + i * (w + gap), y - h / 2, w, h)
        gloss(c, r, 20 * k, (0xFF5B6270, 0xFF343A46, 0xFF0B0D12, 0xFF262B36))
        c.save()
        c.clipRRect(skia.RRect.MakeRectXY(r.makeInset(4, 4), 17 * k, 17 * k), True)
        q = turns[i]
        for n in range(math.floor(q) - 1, math.floor(q) + 3):
            val = (2, 0, (2 - n) % 10, (7 - n) % 10)[i]
            if i < 2 and n:
                continue
            g, size = DIGIT[val], 212 * k
            letter(c, g, r.centerX() - g.cx * size, y - g.cy * size + (q - n) * h * 0.94, size, WHITE)
        c.drawRect(skia.Rect.MakeLTRB(r.left(), r.top(), r.right(), r.centerY()), fill(WHITE, 0.10))
        c.drawRect(skia.Rect.MakeXYWH(r.left(), y - 1.5 * k, w, 3 * k), fill(0xFF000000, 0.65 * (1 - go(t, T2 - 0.06, T2 + 0.14, soft))))
        c.restore()
    return left, left + wide - 34 * k, y + h / 2 - 34 * k, 34 * k


def burst(c, x, y, r, rot, text="NEW!"):
    p = skia.Path()
    for i in range(36):
        w, d = math.radians(rot + 10 * i), r if i % 2 == 0 else r * 0.80
        (p.lineTo if i else p.moveTo)(x + math.cos(w) * d, y + math.sin(w) * d)
    p.close()
    c.drawPath(p.makeOffset(0, 8) if hasattr(p, "makeOffset") else p, fill(0xFF6B0000, 0.25, 8))
    c.drawPath(p, fill(WHITE, shader=down((0xFFFFB347, 0xFFFF4D1F, 0xFFD81E05), y - r, y + r)))
    c.drawPath(p, line(0xFFFFF27A, 5, cap=False))
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    put(c, words(text, "comic.woff2"), 0, r * 0.24, r * 0.66, WHITE)
    c.restore()


def sticker(c, l, x, y, size, color, edge, wide, align="c"):
    """Letters with a thick rim, the pride of every home page."""
    for g in l.g:
        if g.ch != " ":
            gx = l.at(x, size, align) + g.x * size
            letter(c, g, gx, y, size, paint=line(edge, wide / size))
    put(c, l, x, y, size, color, align)


TABS = ("Home", "About", "Guestbook", "Links")


def old_site(c, t, k):
    """k 0: the whole picture, 1: as tall as the card on the page."""
    ground(c, WHITE)
    low = mix(1920, 1426, k)
    c.drawRect(skia.Rect.MakeWH(W, low), fill(WHITE, shader=down((0xFFD8F0FF, 0xFFFFFFFF), 420, mix(900, 700, k))))
    gloss(c, skia.Rect.MakeWH(W, 330), 0, SKYS)
    for i in range(-2, 30):  # the fine slanted lines of the time
        c.drawLine(i * 44, 330, i * 44 + 180, 0, line(WHITE, 9, 0.07, cap=False))
    sticker(c, words("Your Brand", "lobster.woff2"), 64, 236, 132, 0xFFFFF27A, 0xFF0B4F8A, 16, "l")
    for i, name in enumerate(TABS):
        r = skia.Rect.MakeXYWH(24 + i * 260, 312, 252, 104)
        gloss(c, r, 20, (0xFFFFE2B8, 0xFFFFB347, 0xFFF58A07, 0xFFFFC04D) if not i else (0xFFFFFFFF, 0xFFE3E9F0, 0xFFC4CEDA, 0xFFEDF2F7), 0xFF7E93A8)
        put(c, words(name, "web.woff2", track=-0.05), r.centerX(), 378, 36, 0xFF12395C)
    x, y, s = MX, mix(1010, 712, k), mix(1, 1.22, k)
    _, ox, oy, orr = tiles(c, t, x, y, s)
    orb(c, ox, oy, orr)
    h = 244 * s
    c.saveLayer(skia.Rect.MakeXYWH(0, y + h / 2 + 8, W, 120 * s))  # the mirror below everything that wanted to be modern
    c.save()
    c.translate(0, 2 * (y + h / 2) + 12)
    c.scale(1, -1)
    tiles(c, t, x, y, s)
    orb(c, ox, oy, orr)
    c.restore()
    c.drawRect(skia.Rect.MakeXYWH(0, y + h / 2 + 8, W, 120 * s), skia.Paint(Shader=down((0x59000000, 0x00000000), y + h / 2 + 8, y + h / 2 + 8 + 110 * s), BlendMode=skia.BlendMode.kDstIn))
    c.restore()
    m = words("*** Welcome to our website ***", "comic.woff2")
    step = (m.width + 1.0) * 62
    for i in range(3):
        put(c, m, 60 - (t * 300) % step + i * step, mix(1356, 1070, k), 62, 0xFFE0119D, "l")
    burst(c, mix(905, 925, k), mix(1310, 1046, k), 104, -14 + 9 * math.sin(t * 7), "NEW!")
    yy = mix(1452, 1142, k)
    c.save()
    c.clipRect(skia.Rect.MakeXYWH(0, yy, W, 128))
    c.drawRect(skia.Rect.MakeXYWH(0, yy, W, 128), fill(0xFFFFD400))
    for i in range(-3, 18):
        p = skia.Path()
        a = i * 84 + (t * 60) % 84
        for j, (px, py) in enumerate(((a, yy + 128), (a + 42, yy + 128), (a + 142, yy), (a + 100, yy))):
            (p.lineTo if j else p.moveTo)(px, py)
        p.close()
        c.drawPath(p, fill(0xFF15130C))
    c.restore()
    c.drawRect(box(MX, yy + 64, 740, 74), fill(0xFF15130C))
    put(c, words("UNDER CONSTRUCTION", "pixel.woff2"), MX, yy + 64 + 22, 37, 0xFFFFD400)
    put(c, words("Best viewed in 1024 x 768", "web.woff2"), MX, mix(1668, 1356, k), 38, 0xFF6C7F92)


# ---------- world 3: nothing

NOTHING = words("nothing")
NB, NS = 1120, 205
HUSH, LINES = 0xFFB3BAC8, 0xFFDDE1E9
ROLLING = V("instagram") + 0.34
HERE_ = V("nothing") + 0.16


def lonely(t):
    """The ball rolls through the silence and stops where the word ends."""
    _, x = beside(NOTHING, NS)
    p = ease(seg(t, ROLLING, HERE_), 0.30, 0.16, 0.45, 1.0)
    px = mix(-60, x, p)
    hop = abs(math.sin(math.pi * clamp(p / 0.86) * 3)) * 58 * (1 - p) ** 0.8  # like a tumbleweed
    return px, NB - DOT * NS - hop, DOT * NS, (px - x) / (DOT * NS)


def profile(c, t, word=True):
    ground(c, WHITE)
    ring(c, 212, 322, 92, 5, LINES)
    with hole(c, 212, 322, 80):
        disc(c, 212, 302, 30, LINES)
        c.drawOval(box(212, 392, 124, 110), fill(LINES))
    for x, name in ((468, "posts"), (690, "followers"), (908, "following")):
        put(c, words("0", wght=640), x, 316, 62, INK)
        put(c, words(name, track=-0.02), x, 366, 37, 0xFF8A93A6)
    for y in (1290, 1650):
        c.drawLine(0, y, W, y, line(LINES, 3, cap=False))
    for x in (360, 720):
        c.drawLine(x, 1290, x, H, line(LINES, 3, cap=False))
    r = box(MX, 1474, 112, 84)  # a camera that nobody uses
    c.drawRRect(skia.RRect.MakeRectXY(r, 22, 22), line(0xFFC3CAD6, 6))
    ring(c, MX, 1476, 22, 6, 0xFFC3CAD6)
    c.drawLine(MX - 20, 1422, MX + 20, 1422, line(0xFFC3CAD6, 6))
    if word:
        bx, by, br, rot = lonely(t)
        left, _ = beside(NOTHING, NS)

        def after(i, g, x):  # a letter is there once the ball has passed
            p = clamp((bx - x) / 210)
            return {"a": clamp(p * 1.6), "blur": (1 - p) * 9, "dy": (1 - out(p)) * 16}

        put(c, NOTHING, left, NB, NS, HUSH, "l", fn=after)
        ball(c, bx, by, br, turn(20, 30, math.degrees(rot)), 2.0, grey=1)


# ---------- three cards: before

def taken(w, h, draw_, k=1.0):
    s = skia.Surface(round(w * k), round(h * k))
    c = s.getCanvas()
    c.scale(k, k)
    draw_(c)
    return s.makeImageSnapshot()


def card_logo(c):
    ground(c, NIGHT)
    c.drawPaint(fill(WHITE, shader=skia.GradientShader.MakeRadial((MX, 165), 620, [0x52B9842E, 0x14805A1E, 0x00000000], [0, 0.5, 1])))
    premium(c, 9, 210, 142, 0.08, 1, 590)
    ball(c, spread(142, 0.08, 0.16)[1], 210 - 0.16 * 142, 0.16 * 142, turn(40, 60), 4.0, gold=1)
    ornament(c, 62, 1)
    ornament(c, 270, 1)


# ---------- three cards: after

BRAND = words("yourbrand", wght=600)
SKIN = turn(22, 40)
LOOKA, LOOKB = (-32, 142, 4.0), (-20, 88, 2.0)  # which part of the silk


def silk(c, x, y, r, rot=SKIN, seed=2.0):
    ball(c, x, y, r, rot, seed)


def new_logo(c):
    ground(c, BLUE)
    silk(c, 540, 700, 1120, turn(*LOOKA[:2]), LOOKA[2])
    l, x = beside(BRAND, 150)
    put(c, BRAND, l, 206, 150, WHITE, "l")
    disc(c, x, 206 - DOT * 150, DOT * 150, WHITE)


def new_site(c):
    ground(c, WHITE)
    silk(c, 92, 104, 27)
    put(c, BRAND, 134, 121, 52, INK, "l")
    for y in (94, 114):
        c.drawLine(936, y, 996, y, line(INK, 6))
    silk(c, MX, 1470, 560, turn(30, 12), 2.0)
    card(c, box(MX, 720, 400, 118), 59, BLUE, shader=down((0xFF2E86FF, 0xFF1D4BFF), 660, 780), shadow=0.6, tint=0xFF1D4BFF)
    put(c, words("Say hello", track=-0.02), MX, 738, 56, WHITE)


def new_feed(c):
    ground(c, WHITE)
    silk(c, 128, 160, 62)
    ring(c, 128, 160, 76, 5, BLUE)
    put(c, BRAND, 236, 180, 62, INK, "l")
    for x in (924, 956, 988):
        disc(c, x, 160, 7, INK)
    c.save()
    c.clipRect(skia.Rect.MakeXYWH(0, 290, W, 1150))
    silk(c, 540, 1000, 1210, turn(*LOOKB[:2]), LOOKB[2])
    c.restore()
    p = skia.Path()  # a heart
    x, y, k = 104, 1526, 46
    p.moveTo(x, y + k)
    p.cubicTo(x - k * 1.5, y, x - k * 1.15, y - k * 0.95, x - k * 0.5, y - k * 0.8)
    p.cubicTo(x - k * 0.2, y - k * 0.75, x, y - k * 0.5, x, y - k * 0.36)
    p.cubicTo(x, y - k * 0.5, x + k * 0.2, y - k * 0.75, x + k * 0.5, y - k * 0.8)
    p.cubicTo(x + k * 1.15, y - k * 0.95, x + k * 1.5, y, x, y + k)
    p.close()
    c.drawPath(p, fill(BLUE))
    ring(c, 236, 1528, 40, 8, INK)
    c.drawLine(208, 1562, 200, 1578, line(INK, 8))


HELLO, NICE = words("Hello."), words("Nice to meet you.")


def hello(c, t, k):
    """The same words in all three, at the same moment."""
    t0 = V("voice") - 0.06
    if k == 0:
        put(c, words("says hello."), MX, 284, 58, WHITE, fn=rise(t, t0, 58 * 2, span=0.16, dur=0.36, pale=0xFF9CC0FF, color=WHITE))
    elif k == 1:
        put(c, HELLO, MX, 420, 300, fn=rise(t, t0, 300, span=0.16, dur=0.40))
        put(c, NICE, MX, 560, 92, 0xFF5B6478, fn=rise(t, t0 + 0.10, 160, span=0.2, dur=0.40, color=0xFF5B6478))
    else:
        put(c, HELLO, MX, 920, 330, WHITE, fn=rise(t, t0, 330, span=0.16, dur=0.40, pale=0xFF9CC0FF, color=WHITE))
        put(c, NICE, 66, 1700, 84, INK, "l", fn=rise(t, t0 + 0.10, 150, span=0.2, dur=0.40))


@lru_cache(maxsize=None)
def face(k, new):
    """Each card once, finished, in the size it needs."""
    w, h, before, after, q = ((1080, 330, card_logo, new_logo, 1.0), (1080, 1426, lambda c: old_site(c, 4.1, 1), new_site, 0.66),
                              (1080, 1920, lambda c: profile(c, 9), new_feed, 1.0))[k]
    return taken(w, h, after if new else before, q if not (k == 2 and new) else 0.5)


# ---------- on the same page

SHEET = (MX, 1112, 850, 905)
GRID = ((MX, 816.5, 770, 235), (368, 1243.5, 426, 562), (767, 1243.5, 316, 562))  # middle, width, height
MESS = ((398, 742, 690, -9.0), (300, 1236, 440, 7.5), (742, 1206, 372, -5.5))  # middle, width, turned by
FROM = ((-420, 300, 640, -26), (-320, 1750, 520, 24), (MX, 960, 1080, 0))


def place(t, k):
    """Where card k is: middle, width, height, turned by, how far it is gone into the ball."""
    d = (0.06, 0.0, 0.0)[k]
    p = go(t, T3 + d, T3 + 0.50 + d, EMERGE)
    q = go(t, T4 + 0.05 * k, T4 + 0.46 + 0.05 * k)
    x, y, w, h = GRID[k]
    u = max(0, t - T3 - 0.5)
    drift = ((14, -5), (-10, 9), (12, 7))[k]
    a, b = FROM[k], MESS[k]
    fx, fy = mix(a[0], b[0], p) + drift[0] * u, mix(a[1], b[1], p) + drift[1] * u
    return mix(fx, x, q), mix(fy, y, q), mix(mix(a[2], b[2], p), w, q), mix(mix(a[3], b[3], p) + 1.2 * u * (-1, 1, 1)[k], 0, q), h / w


def gather(t, k):
    """How far thing k is on its way into the ball."""
    return go(t, GATHER + 0.055 * k, GATHER + 0.42 + 0.055 * k, lambda p: ease(p, 0.60, 0, 0.36, 1))


def swallow(x, y, w, h, r, goal, s):
    """A sheet on its way: smaller, rounder, and in the end as big as the ball itself."""
    if s <= 0:
        return x, y, w, h, r
    m, d = clamp(s * 1.25), 2 * goal[2]
    w, h = math.exp(mix(math.log(w), math.log(d), s)), math.exp(mix(math.log(h), math.log(d), s))
    return mix(x, goal[0], s), mix(y, goal[1], s), w, h, mix(r, min(w, h) / 2, m)


def silken(c, rect, r, a):
    """The silk of the ball comes through whatever the sheet was."""
    if a > 0:
        c.save()
        c.clipRRect(skia.RRect.MakeRectXY(rect, r, r), True)
        ball(c, rect.centerX(), rect.centerY(), math.hypot(rect.width(), rect.height()) / 2, turn(20, 30), 2.0, a=a)
        c.restore()


def paper_card(c, t, k, new, goal):
    x, y, w, rot, ratio = place(t, k)
    h = w * ratio
    s = gather(t, k)
    if s >= 1:
        return
    full = clamp((w - 380) / 700) if k == 2 else 0  # the third one comes out of the whole picture: no corners, no shadow
    r = mix(30, 0, full)
    if s > 0:
        x, y, w, h, r = swallow(x, y, w, h, r, goal, s)
    c.save()
    c.translate(x, y)
    if rot:
        c.rotate(rot)
    rect = box(0, 0, w, h)
    card(c, rect, r, WHITE, shadow=0.9 * (1 - full) * (1 - s))
    image(c, face(k, new), rect, r, cover=False)
    if new and s < 0.6:
        c.save()
        c.clipRRect(skia.RRect.MakeRectXY(rect, r, r), True)
        c.scale(w / 1080, h / (1080 * ratio))
        c.translate(-540, -540 * ratio)
        hello(c, t, k)
        c.restore()
    silken(c, rect, r, clamp((s - 0.22) / 0.34))
    c.restore()


ALL_, PAGE = words("Let's get them all"), words("on the same page")
AS = 102
AY1, AY2 = 420, 420 + AS * 1.1
ONES = [words(s) for s in ("One look", "One voice", "One team")]
OS, OY = 190, 520


def full_stop(t):
    """The blue ball is the full stop of every line from here on."""
    _, x0 = beside(PAGE, AS)
    p = go(t, T5 + 0.02, T5 + 0.42)
    xs = [beside(l, OS)[1] for l in ONES]
    a, b = go(t, T6 + 0.10, T6 + 0.52), go(t, T7 + 0.08, T7 + 0.50)
    grow = sum(go(t, GATHER + 0.34 + 0.055 * k, GATHER + 0.50 + 0.055 * k, out) for k in range(4)) / 4
    x = mix(x0, mix(mix(xs[0], xs[1], a), xs[2], b), p)
    r = mix(DOT * AS * go(t, V("page") + 0.06, V("page") + 0.34, out), DOT * OS, p)
    return x, mix(AY2 - DOT * AS, OY - DOT * OS, p), r * (1 + 0.42 * grow), p + a + b


def lines(c, t):
    put(c, ALL_, MX, AY1, AS, fn=both(spoken(t, ALL_, [V("let's"), V("get"), V("them"), V("all")], AS * 1.3), leave(t, T5 - 0.04, AS * 1.4)))
    put(c, PAGE, beside(PAGE, AS)[0], AY2, AS, align="l",
        fn=both(spoken(t, PAGE, [V("on"), V("the"), V("same"), V("page")], AS * 1.3), leave(t, T5, AS * 1.4)))
    if t < T5:
        return
    come, gone = spoken(t, ONES[0], [V("one"), V("look")], OS), leave(t, OFF, OS)
    lefts = [beside(l, OS)[0] - l.left * OS for l in ONES]
    for i in range(9):
        a = go(t, T6 + 0.032 * max(i - 4, 0), T6 + 0.42 + 0.032 * max(i - 4, 0))
        b = go(t, T7 + 0.032 * max(i - 4, 0), T7 + 0.42 + 0.032 * max(i - 4, 0))
        cells, xs = [], []
        for l, left in zip(ONES, lefts):
            g = l.g[i] if i < l.n else None
            cells.append(g)
            xs.append(left + ((g.x + g.cx) if g else l.right + 0.2) * OS)
        x = mix(mix(xs[0], xs[1], a), xs[2], b)
        d = both(come, gone)(min(i, ONES[0].n - 1), ONES[0].g[min(i, ONES[0].n - 1)], x)
        q = a + b
        if i < 3 or q in (0, 1, 2) or (q < 1 and cells[0] and cells[1] and cells[0].ch == cells[1].ch):
            g = cells[round(q)]
            if g is not None and g.ch != " ":
                letter(c, g, x - g.cx * OS, OY + d["dy"], OS, d["color"], d["a"], blur=d["blur"])
        elif i > 3:
            drum(c, cells, x, OY, OS, q, INK, a=d["a"])


def together(c, t):
    ground(c, PAPER)
    bx, by, br, rot = full_stop(t)
    p = go(t, T4 - 0.06, T4 + 0.44)
    s = gather(t, 3)
    if p > 0 and s < 1:
        x, y, w, h = SHEET
        x, y, w, h, r = swallow(x, y + (1 - p) * 1300, w, h, 44, (bx, by, br), s)
        card(c, box(x, y, w, h), r, WHITE, shadow=1.0 * (1 - s))
        silken(c, box(x, y, w, h), r, clamp((s - 0.30) / 0.34))
    order = (0, 1, 2) if t > T4 else (1, 0, 2)
    v = go(t, WAVE, WAVE + 0.62, lambda q: ease(q, 0.45, 0, 0.45, 1))
    if v < 1:
        for k in order:
            paper_card(c, t, k, False, (bx, by, br))
    if v > 0:
        rad = mix(0, 1420, v)
        with hole(c, bx, by, rad) if v < 1 else layer(c):
            if v < 1:
                x, y, w, h = SHEET
                card(c, box(x, y, w, h), 44, WHITE)
            for k in order:
                paper_card(c, t, k, True, (bx, by, br))
        if v < 1:
            ring(c, bx, by, rad, 46, SKY, 0.20 * (1 - v) * clamp(v * 9), 16)
            ring(c, bx, by, rad, 6, BLUE, 0.9 * (1 - v) ** 0.5)
    lines(c, t)
    if t < OFF:
        ball(c, bx, by, br, turn(20, 30 + 300 * rot), 2.0)
    else:
        sign(c, t, OFF, V("mtc"), bx, by, br, rot=(20, 30 + 300 * rot))


# ---------- the whole film

def zoom(t):
    return flow(t, (0, 1.0), (ROLL, 1.045), (ROLL + 0.4, 1.0), (T1, 1.05), (T1 + 0.45, 1.0), (T2, 1.06), (T2 + 0.5, 1.0), (T3, 1.055), (T3 + 0.5, 1.0),
                (T4, 1.025), (T4 + 0.46, 1.0), (T5, 1.04), (T5 + 0.45, 1.0), (GATHER, 1.05), (OFF, 1.03), (OFF + 0.5, 1.0), (SECONDS, 1.03))


ZERO = DIGIT[0]


def zero(t):
    """The hole in the second zero, on the picture: its middle and half its width and height."""
    w = 172
    left = MX - (4 * 160 + 3 * 12 + 88) / 2
    return left + 2 * w + 80, 1010


def draw(c, t):
    z = zoom(t)
    to = lambda x, y: (MX + (x - MX) * z, MY + (y - MY) * z)
    if t < T1 + 0.5:
        with cam(c, z, MX, MY):
            luxury(c, t)
            says(c, t, WHITE, 0xFF8A7A5C)
    if T1 <= t < T2 + 0.6:
        gx, gy, *_ = gold_ball(t)
        with hole(c, *to(gx, gy), mix(0, 1750, go(t, T1, T1 + 0.46, EMERGE))) if t < T1 + 0.5 else layer(c):
            zx, zy = zero(t)
            d = go(t, T2, T2 + 0.50, lambda p: ease(p, 0.66, 0, 0.5, 1))
            dive = math.exp(math.log(34) * d)
            with cam(c, z, MX, MY):
                with cam(c, dive, zx, zy, mix(zx, MX, d), mix(zy, MY, d)):
                    old_site(c, t, 0)
                if t < T2 + 0.3:
                    says(c, t, INK, GREY)
    if t >= T2 and t < T3:
        zx, zy = zero(t)
        d = go(t, T2, T2 + 0.50, lambda p: ease(p, 0.66, 0, 0.5, 1))
        if d < 1:  # what is behind the zero: an empty page
            dive = math.exp(math.log(34) * d) * z
            sx, sy = to(mix(zx, MX, d), mix(zy, MY, d))
            size = 212
            path, m = skia.Path(), skia.Matrix()
            EYE0.transform(skia.Matrix.Translate(-ZERO.cx, -ZERO.cy), path)
            m.setScaleTranslate(size * dive, size * dive, sx, sy)
            path.transform(m)
            c.save()
            c.clipPath(path, skia.ClipOp.kIntersect, True)
            with layer(c, go(t, T2, T2 + 0.10, soft)):
                with cam(c, z, MX, MY):
                    profile(c, t)
                    says(c, t, INK, GREY)
            c.restore()
        else:
            with cam(c, z, MX, MY):
                profile(c, t)
                says(c, t, INK, GREY)
    if t >= T3:
        with cam(c, z, MX, MY):
            together(c, t)
            if t < T3 + 0.4:
                says(c, t, INK, GREY)


def _inner(path):
    """The hole of the zero as an outline of its own."""
    parts, now = [], None
    for verb, pts in path:
        if verb == skia.Path.kMove_Verb:
            now = skia.Path()
            parts.append(now)
            now.moveTo(pts[0])
        elif verb == skia.Path.kLine_Verb:
            now.lineTo(pts[1])
        elif verb == skia.Path.kQuad_Verb:
            now.quadTo(pts[1], pts[2])
        elif verb == skia.Path.kCubic_Verb:
            now.cubicTo(pts[1], pts[2], pts[3])
        elif verb == skia.Path.kClose_Verb:
            now.close()
    return min(parts, key=lambda p: p.getBounds().width())


EYE0 = _inner(ZERO.path)
