"""
"Almost": for everybody who leaves it for tomorrow. Clean and white, one real thing at a time next to plain words.

While nothing gets finished, the lines are small letters without a full stop, and the word "almost" stays in the
picture from scene to scene. Then a small blue full stop comes and ends it: from there on every sentence is
finished, and the full stop is what stays. At the end it turns out to be the MTC icon.

The things (key, paper plane, telephone, level, calendar, leaves) are see-through picture sequences made in
Blender (blender/seq.py); SEQ is the folder they are in.
"""
import json
import math
import os
from pathlib import Path

from kit import *

HERE = Path(__file__).resolve().parent.parent
SEQ = Path(os.environ.get("SEQ", HERE / "out/seq-4"))
V = Voice("almost")
LEAST = 4

PAGE, TEXT, GREY = 0xFFF6F5F2, 0xFF17181B, 0xFFB9B8B4
WGT = 600


def w(s, wght=WGT):
    return words(s, wght, -0.045)


# ---------- when: everything hangs on the words of the voice

class T:
    almost = [V("almost", k) for k in range(8)]
    posted, sent, called = V("posted"), V("sent"), V("called")
    itwas, ready, perfect, monday = V("it", 2) if V("it", 2) > V("called") else V("it", 2), V("ready"), V("perfect"), V("monday")
    ugh, whole, year = V("ugh"), V("whole"), V("year")
    okay, enough = V("okay"), V("enough")
    posted2, sent2, called2 = V("posted", 1), V("sent", 1), V("called", 1)
    that, good, no = V("that"), V("good"), V("no")
    last = V("almost", 7)


SECONDS = round((T.last + 3.7) * 60) / 60


# ---------- picture sequences

@lru_cache(maxsize=70)
def shot(name, i):
    from PIL import Image
    a = np.asarray(Image.open(SEQ / name / f"{i:03d}.png").convert("RGBA")).astype(np.float32)
    if name != "storm":  # the shadow ends before the picture does
        h, wd = a.shape[:2]
        f = np.minimum(np.minimum(np.arange(wd), np.arange(wd)[::-1])[None] / (0.16 * wd), np.minimum(np.arange(h), np.arange(h)[::-1])[:, None] / (0.16 * h)).clip(0, 1)
        f = f * f * (3 - 2 * f)
        a = a.copy()
        al = a[..., 3] / 255
        thing_ = np.clip((al - 0.80) / 0.15, 0, 1)  # the thing itself stays as it is, only its shadow is trimmed
        a[..., 3] *= thing_ + (1 - thing_) * f * np.clip((al - 0.11) / (0.89 * np.maximum(al, 1e-3)), 0, 1)
    p = a.copy()
    p[..., :3] *= p[..., 3:] / 255
    return skia.Image.fromarray(p.round().astype(np.uint8).copy(), skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType)


@lru_cache(maxsize=None)
def count(name):
    return len(list((SEQ / name).glob("*.png")))


def thing(c, name, at, x, y, width, rot=0.0, a=1.0, about=(0.5, 0.5), sx=1.0):
    """Picture `at` of a sequence (0 to 1, between two pictures both are mixed), its point `about` at x, y."""
    n = count(name)
    if n < 2:  # not rendered yet
        return
    q = clamp(at) * (n - 1)
    i = min(int(q), n - 2)
    p = q - i
    im = shot(name, i if p < 0.999 else i + 1)
    k = width / im.width()
    c.save()
    c.translate(x, y)
    if rot:
        c.rotate(rot)
    c.scale(k * sx, k)
    c.translate(-im.width() * about[0], -im.height() * about[1])
    paint = skia.Paint(AntiAlias=True)
    paint.setAlphaf(clamp(a))
    if 0.02 < p < 0.98:
        both = a < 0.999
        c.saveLayer(None, paint if both else None)
        one = skia.Paint(AntiAlias=True)
        one.setAlphaf(1 - p)
        c.drawImage(im, 0, 0, QUICK, one)
        two = skia.Paint(AntiAlias=True, BlendMode=skia.BlendMode.kPlus)
        two.setAlphaf(p)
        c.drawImage(shot(name, i + 1), 0, 0, QUICK, two)
        c.restore()
    else:
        c.drawImage(im, 0, 0, QUICK, paint)
    c.restore()


# ---------- words

def say(c, t, line_, x, y, size, t0, gone=None, color=TEXT, align="l", rise=0.16, step=0.020, dur=0.34, lead=0.10, up=-1, dy=None, a=1.0):
    """The plain way a word comes: letter by letter out of light grey, a little from below. And how it goes: up."""
    n = max(1, len(line_.g))

    def one(i, g, gx):
        p = out(seg(t, t0 - lead + i * step, t0 - lead + i * step + dur))
        q = into(seg(t, gone + i * 0.008, gone + i * 0.008 + 0.20)) if gone is not None else 0.0
        d = {"dy": (1 - p) * rise * size + up * q * 0.55 * size, "a": min(1.0, p * 1.6) * (1 - q), "color": tone(GREY, color, clamp(p * 1.5 - 0.5))}
        if dy:
            d["dy"] += dy(i, gx)
        return d

    if t < t0 - lead or (gone is not None and t > gone + n * 0.008 + 0.22):
        return
    put(c, line_, x, y, size, color, align, one, a=a)


def stop_(c, x, y, size, a=1.0, sx=1.0, sy=1.0, rot=0.0, mark=0.0):
    """Our full stop: the MTC icon, so small that it is a dot. x is its left, y the baseline."""
    s = size * 0.168
    c.save()
    c.translate(x + s / 2, y - s / 2 * sy)
    if rot:
        c.rotate(rot)
    c.scale(sx, sy)
    c.drawRRect(skia.RRect.MakeRectXY(box(0, 0, s, s), s * CORNER, s * CORNER), fill(BLUE, a))
    c.restore()
    return s


def places(whole, *pieces):
    """Where pieces of a line begin, in em from the ink of its first letter."""
    l, at, made = w(whole), 0, []
    for p in pieces:
        at = whole.index(p, at)
        g = l.g[at]
        made.append(g.x + g.box[0] - l.left)
        at += len(p)
    return made


def shade(c, blur, dx, dy, a):
    """with shade(...): what is drawn inside throws a soft shadow on the page."""
    p = skia.Paint()
    p.setImageFilter(skia.ImageFilters.DropShadow(dx, dy, blur, blur, fade(0xFF2A2620, a)))
    c.saveLayer(None, p)


# ---------- the word that will not go away: where "almost" is from scene to scene (left, baseline, size)

A1, A2, A3, A4, A5, A6, A7 = T.almost[:7]
S1, S4, S5 = 190, 196, 250
L1, L4, L5 = w("I almost posted it"), w("it was almost ready"), w("almost perfect")
X1, X4, X5 = MX - L1.width * S1 / 2, MX - L4.width * S4 / 2, MX - L5.width * S5 / 2
I1, AL1, PO1 = places("I almost posted it", "I", "almost", "posted it")
IT4, AL4, RE4 = places("it was almost ready", "it was", "almost", "ready")
AL5, PE5 = places("almost perfect", "almost", "perfect")
TOP5 = 596  # the upper edge of the level, where the words stand

GO2, GO3, GO4, GO5, GO6 = A2 - 0.20, A3 - 0.16, V("it", 2) - 0.20, A5 - 0.26, A6 - 0.34


def sticky(t):
    k = [(T.almost[0] - 1, (X1 + AL1 * S1, 330, S1)), (GO2, (X1 + AL1 * S1, 330, S1)), (GO2 + 0.40, (236, 880, 190)), (GO3, (236, 880, 190)),
         (GO3 + 0.42, (214, 520, 226)), (GO4, (214, 520, 226)), (GO4 + 0.44, (X4 + AL4 * S4, 606, S4)), (GO5, (X4 + AL4 * S4, 606, S4)),
         (GO5 + 0.40, (X5 + AL5 * S5, TOP5, S5)), (GO6, (X5 + AL5 * S5, TOP5, S5)), (GO6 + 0.44, (214, 640, 226)), (99, (214, 640, 226))]
    return tuple(keys(t, *[(a, v[j]) for a, v in k]) for j in range(3))


# ---------- 1  I almost posted it

def press1(t):
    p = T.posted
    return keys(t, (p - 0.06, 0), (p + 0.13, 0.46, out), (p + 0.24, 0.40, soft), (p + 0.36, 0.50, soft), (p + 0.47, 0.50), (p + 0.66, 0.0, out))


def scene1(c, t):
    if t > GO2 + 0.5:
        return
    away = go(t, GO2 - 0.02, GO2 + 0.40, into) * 1150
    z = 1 + 0.030 * t
    with cam(c, z, MX, 560):
        d = press1(t)
        thing(c, "key", d, MX, 716 + away, 1010, about=(0.424, 0.505))
        say(c, t, w("I"), X1 + I1 * S1, 330 + away * 0.9, S1, V("I"))
        say(c, t, w("posted it"), X1 + PO1 * S1, 330 + 40 * hop(t, T.posted + 0.02, 1.0) + away * 0.9, S1, T.posted)


# ---------- 2  almost sent it

def scene2(c, t):
    if not GO2 - 0.05 < t < GO3 + 0.6:
        return
    s = T.sent
    come = go(t, GO2, GO2 + 0.42, out)
    f = go(t, GO2 + 0.20, s + 0.16, soft)  # from a sheet to a plane
    back = go(t, s + 0.02, s + 0.20, soft) - go(t, s + 0.20, s + 0.34, into)  # takes a run
    fly = go(t, s + 0.20, s + 0.48, out)  # and off
    u = max(0.0, t - (s + 0.44))  # the nerve goes
    drop = go(t, s + 0.42, s + 0.78, soft)
    x = 1240 - 60 * back + 250 * fly + 150 * u
    y = mix(-700, 400, come) + 34 * back - 120 * fly + 2050 * u * u + 30 * (t - GO2)
    say(c, t, w("sent it"), 236 + places("almost sent it", "sent it")[0] * 190 + 14 * fly - 14 * go(t, s + 0.45, s + 0.75, soft), 880, 190, s, gone=GO3 - 0.02)
    shade(c, 26, -16 + 20 * f, 46, 0.26)
    thing(c, "fold" if f < 1 else "bank", f if f < 1 else 0.5 + 0.28 * math.sin(9 * (t - s)) * clamp((t - s - 0.16) * 4), x, y, 1120, rot=4 * back - 5 * fly + 96 * drop)
    c.restore()


# ---------- 3  almost called

def lift3(t):
    p = T.called
    return keys(t, (p - 0.05, 0), (p + 0.24, 0.36, out), (p + 0.40, 0.31, soft), (p + 0.54, 0.35, soft), (p + 0.60, 0.35), (p + 0.78, 0.0, into), (p + 0.84, 0.022, out), (p + 0.91, 0.0, into))


def scene3(c, t):
    if not GO3 - 0.05 < t < GO4 + 0.6:
        return
    come, away = go(t, GO3 - 0.04, GO3 + 0.42, out), go(t, GO4 - 0.03, GO4 + 0.36, into)
    x, y = 1350 - 1900 * away, 575 + 900 * (1 - come)
    with cam(c, 1 + 0.035 * (t - GO3), MX, MY):
        thing(c, "phone", lift3(t), x, y, 1080, about=(0.5, 0.58))
    say(c, t, w("called"), 214 - 1500 * go(t, GO4 - 0.14, GO4 + 0.16, into), 520 + 226 * 0.98, 226, T.called)


# ---------- 4  it was almost ready

def scene4(c, t):
    if not GO4 - 0.05 < t < GO5 + 0.5:
        return
    r = T.ready
    y = 606
    say(c, t, w("it was"), X4 + IT4 * S4, y, S4, V("it", 2) + 0.08, gone=GO5 - 0.03, step=0.04)
    l = w("ready")
    x0 = X4 + RE4 * S4
    # The ink runs through the word like a bar that loads, and stays stuck in the last letter.
    edge = keys(t, (r - 0.04, -0.02), (r + 0.34, 0.70, soft), (r + 0.52, 0.80), (r + 0.80, 0.845, soft), (r + 1.3, 0.87))
    late = lambda i, gx: 0.0
    c.save()
    say(c, t, l, x0, y, S4, r, gone=GO5 - 0.03, color=0xFFCFCEC9, step=0.012, dy=late)
    xe = x0 + l.width * S4 * edge
    c.clipRect(skia.Rect.MakeLTRB(0, 0, xe, H), skia.ClipOp.kIntersect, True)
    say(c, t, l, x0, y, S4, r, gone=GO5 - 0.03, step=0.012, dy=late)
    c.restore()


# ---------- 5  almost perfect

def lean(t):
    """The turn of the level in degrees: right down is more than 0."""
    p = T.perfect
    return keys(t, (GO5, -5.0), (GO5 + 0.42, 2.6, out), (p + 0.10, -1.5, soft), (p + 0.44, 0.9, soft), (p + 0.66, 0.45, soft), (GO6 - 0.06, 1.1, soft), (GO6 + 0.40, 17, into))


def scene5(c, t):
    if not GO5 - 0.05 < t < GO6 + 0.6:
        return
    come, away = go(t, GO5 - 0.04, GO5 + 0.40, out), go(t, GO6 + 0.02, GO6 + 0.46, into)
    a = lean(t)
    slide = max(0.0, t - (GO6 - 0.30))  # not quite level: the word begins to slip
    c.save()
    c.translate(MX, TOP5 + 120 + 620 * (1 - come) + 900 * away)
    c.rotate(a)
    thing(c, "bubble", clamp(0.5 - 0.17 * a, 0.03, 0.97), 0, 0, 1800)
    say(c, t, w("perfect"), X5 + PE5 * S5 - MX + 900 * slide * slide, -120, S5, T.perfect, lead=0.12)
    c.restore()


# ---------- 6  almost Monday, almost a whole year

CAL = (1330, 590)


def peel(t):
    m = T.monday
    return keys(t, (A6 - 0.05, 0), (A6 + 0.26, 0.36, out), (m - 0.20, 0.22, soft), (m + 0.30, 1.0, soft))


U = T.ugh - 0.10
LAND = T.whole - 0.02


def scene6(c, t):
    if not GO6 - 0.05 < t < LAND + 0.2:
        return
    come = go(t, GO6, GO6 + 0.46, out)
    z = 1 + 0.045 * (t - GO6)
    with cam(c, z, *CAL):
        thing(c, "page", peel(t), CAL[0] + 1000 * (1 - come), CAL[1], 923, about=(0.4856, 0.5265))


SUCK = T.enough - 0.06
SZ7 = 290
XE = MX - (w("Enough").width + 0.06 + 0.168) * SZ7 / 2
DOT7 = (XE + (w("Enough").width + 0.06) * SZ7 + 0.084 * SZ7, 655 - 0.084 * SZ7)


def scene7(c, t):
    """The leaves of a year, and our full stop that takes them all in."""
    if not U - 0.02 < t < SUCK + 0.60:
        return
    if t < SUCK:
        q, z, x, y, ox, oy = seg(t, U, LAND), 1 + 0.030 * max(0, t - LAND + 0.05), MX, MY, 0, 0
    else:
        p, k0 = seg(t, SUCK, SUCK + 0.40), 1 + 0.030 * (SUCK - LAND + 0.05)
        q, z, ox, oy = 1 - 0.80 * p ** 1.4, k0 * (1 - into(p)) + 1e-4, (CAL[0] - MX) * p, (CAL[1] - MY) * p
        x, y = MX + (DOT7[0] - MX) * p, MY + (DOT7[1] - MY) * p
    c.save()
    c.translate(x, y)
    c.scale(z, z)
    c.translate(-ox, -oy)
    thing(c, "storm", q, 0, 0, W)
    if t > SUCK:  # as the picture gets smaller its edges must not show
        e = min(1.0, 5 * (t - SUCK) / 0.4)
        x0, y0, x1, y1, b = -W / 2 - 4, -H / 2 - 4, W / 2 + 4, H / 2 + 4, 230
        for rect, a_, b_ in (((x0, y0, x0 + b, y1), (x0 + 6, 0), (x0 + b, 0)), ((x1 - b, y0, x1, y1), (x1 - 6, 0), (x1 - b, 0)), ((x0, y0, x1, y0 + b), (0, y0 + 6), (0, y0 + b)), ((x0, y1 - b, x1, y1), (0, y1 - 6), (0, y1 - b))):
            c.drawRect(skia.Rect.MakeLTRB(*rect), skia.Paint(Shader=skia.GradientShader.MakeLinear([a_, b_], [fade(PAGE, e), fade(PAGE, 0)])))
    c.restore()
    if t < SUCK + 0.15:
        c.save()
        c.translate(MX, MY)
        k = z * (1 - 0.85 * into(seg(t, SUCK, SUCK + 0.13)))
        c.scale(k, k)
        c.rotate(1.9)
        o = T.okay - 0.34
        say(c, t, w("almost"), -w("a whole year").width * 85, -22, 170, LAND + 0.06, gone=o, step=0.01)
        say(c, t, w("a whole year"), -w("a whole year").width * 85, 158, 170, T.whole + 0.10, gone=o, step=0.026)
        say(c, t, w("Okay"), -w("Okay").width * 130 - 20, 80, 260, T.okay, gone=None, step=0.02, a=1 - seg(t, SUCK, SUCK + 0.1))
        c.restore()


# ---------- the full stop: from "Okay." on it stays in the picture

P2, N2, C2 = T.posted2, T.sent2, T.called2
SZ8, XL, YL = 226, 130, 610
GP, GN, GC, GT, GL = P2 - 0.24, N2 - 0.24, C2 - 0.24, V("oh") + 0.06, T.no - 0.22
SZ9, SZ10 = 236, 214
X9 = MX - (w("That felt good").width + 0.23) * SZ9 / 2
X10 = MX - (w("No more almost").width + 0.23) * SZ10 / 2
EAT = T.last + 0.62
MORE = X10 + (w("No more").width + 0.06) * SZ10
ZOOM = EAT + 0.52


def behind(text, x, size):
    return x + (w(text).width + 0.06) * size


def dot(t):
    """Left, baseline and type size of the full stop."""
    ok = (MX + (w("Okay").width / 2 + 0.03) * 260 - 6, MY + 72, 260)
    e, p = (DOT7[0] - 0.084 * SZ7, 655, SZ7), (behind("Posted it", XL, SZ8), YL, SZ8)
    s, k = (behind("Sent it", XL, SZ8), YL, SZ8), (behind("Called", XL, SZ8), YL, SZ8)
    g, n = (behind("That felt good", X9, SZ9), 610, SZ9), (behind("No more almost", X10, SZ10), 606, SZ10)
    th, fe = ((behind(a, X9, SZ9), 610, SZ9) for a in ("That", "That felt"))
    no, mo = ((behind(a, X10, SZ10), 606, SZ10) for a in ("No", "No more"))
    k_ = [(T.okay, ok), (SUCK - 0.10, ok), (SUCK + 0.26, e), (GP, e), (GP + 0.30, p), (GN, p), (GN + 0.26, s), (GC, s), (GC + 0.26, k), (GT, k), (T.that - 0.17, (X9 - 70, 610, SZ9)), (T.that + 0.14, th, soft), (V("felt") - 0.10, th), (V("felt") + 0.16, fe, soft), (T.good - 0.10, fe), (T.good + 0.24, g), (GL, g), (T.no - 0.06, (X10 - 60, 606, SZ10)), (V("more") + 0.14, mo, soft), (T.last - 0.10, mo), (T.last + 0.26, n),
          (EAT, n), (EAT + 0.40, (MORE, 606, SZ10)), (99, (MORE, 606, SZ10))]
    return tuple(keys(t, *[(a[0], a[1][j], *a[2:]) for a in k_]) for j in range(3))


@lru_cache(maxsize=None)
def wake(text, x, size, t0, t1):
    """The full stop writes the line: when it has passed each letter."""
    l, n = w(text), 0
    made = []
    for g in l.g:
        edge = x + (g.x + g.cx - l.left) * size
        while t0 + n / 240 < t1 and dot(t0 + n / 240)[0] < edge:
            n += 1
        made.append(t0 + n / 240)
    return made


def write(c, t, text, x, y, size, t0, t1, gone=None, a=1.0, dx=None):
    times = wake(text, x, size, t0, t1)

    def one(i, g, gx):
        p = out(seg(t, times[i], times[i] + 0.26))
        q = into(seg(t, gone + i * 0.006, gone + 0.18 + i * 0.006)) if gone else 0.0
        return {"dx": dx(i) if dx else 0, "dy": (1 - p) * 0.10 * size - q * 0.5 * size, "a": min(1, p * 1.8) * (1 - q), "color": tone(GREY, TEXT, clamp(p * 1.6 - 0.5))}

    put(c, w(text), x, y, size, TEXT, "l", one, a=a)


def hop(t, t0, much=1.0, dur=0.34):
    """One small, damped jump in size: the full stop has felt it."""
    u = t - t0
    return 0.0 if u < 0 or u > 1.2 else much * math.exp(-7 * u) * math.sin(15 * u)


def full_stop(c, t):
    if t < T.okay + 0.10 or t > ZOOM:
        return
    x, y, s = dot(t)
    fall = go(t, T.okay + 0.10, T.okay + 0.32, into)
    a = clamp((t - T.okay - 0.10) * 20)
    k = 1 + 0.9 * hop(t, SUCK + 0.30) + 0.35 * hop(t, P2 + 0.12) + 0.30 * hop(t, N2 + 0.16) + 0.35 * hop(t, C2 + 0.12) + 0.25 * hop(t, T.good)
    sq = 0.34 * hop(t, T.okay + 0.32)
    side = s * 0.168
    stop_(c, x + side / 2 * (1 - 1), y - 760 * (1 - fall), s * k, a, 1 + sq, 1 - sq)


# ---------- 7  Enough. Posted it. Sent it. Called.

def scene8(c, t):
    if t > SUCK and t < GP + 0.4:
        say(c, t, w("Enough"), XE, 655, SZ7, T.enough + 0.12, gone=GP - 0.10, step=0.012, dur=0.26)
    # the key goes all the way down
    if GP - 0.05 < t < GN + 0.5:
        come, away = go(t, GP, GP + 0.34, out), go(t, GN - 0.02, GN + 0.30, into)
        d = keys(t, (P2 + 0.02, 0), (P2 + 0.11, 1.0, into), (P2 + 0.30, 1.0), (P2 + 0.52, 0.0, out))
        thing(c, "key", d, 1490, 600 + 900 * (1 - come) - 1250 * away, 1330 * (1 + 0.05 * (t - GP)), about=(0.424, 0.505))
        say(c, t, w("Posted it"), XL, YL + 10 * d, SZ8, P2, gone=GN - 0.06, step=0.012, dur=0.26)
    # the plane is off
    if GN - 0.05 < t < GC + 0.5:
        u = t - (N2 - 0.10)
        p = seg(t, N2 - 0.10, N2 + 0.52)
        q = ease(p, 0.30, 0.55, 0.62, 0.42)
        x, y = mix(200, 2700, q), mix(1500, -560, q)
        say(c, t, w("Sent it"), XL, YL, SZ8, N2, gone=GC - 0.06, step=0.012, dur=0.26)
        if 0 < p < 1:
            shade(c, 30, -30, 90, 0.20)
            thing(c, "bank", 0.5 + 0.45 * math.sin(7 * u), x, y, mix(1500, 1150, q), rot=-4)
            c.restore()
    # the receiver is off the hook
    if GC - 0.05 < t < GT + 0.6:
        come, away = go(t, GC, GC + 0.34, out), go(t, GT - 0.02, GT + 0.40, into)
        d = keys(t, (C2 - 0.02, 0), (C2 + 0.36, 0.95, lambda p: ease(p, 0.30, 0.10, 0.20, 1.0)), (C2 + 0.62, 0.74, soft), (C2 + 0.88, 0.93, soft), (C2 + 1.14, 0.78, soft), (GT + 0.1, 0.90, soft))
        thing(c, "phone", d, 1340, 660 + 900 * (1 - come) - 1350 * away, 1030 * (1 + 0.03 * (t - GC)), about=(0.5, 0.58))
        say(c, t, w("Called"), XL, YL, SZ8, C2, gone=GT - 0.02, step=0.012, dur=0.26)


# ---------- 8  That felt good. No more almost.

def scene9(c, t):
    if GT < t < GL + 0.5:
        n = len("That felt good")
        breath = math.sin(math.pi * seg(t, T.good + 0.20, GL + 0.1)) * 0.016  # the line breathes out
        write(c, t, "That felt good", X9, 610, SZ9, T.that - 0.17, GL, GL - 0.02, dx=lambda i: (i - n) * breath * SZ9)
    if t > GL:
        z, zx, zy = zoom(t)
        x = dot(min(t, EAT + 0.40))[0]
        c.save()
        c.translate(MX, MY)
        c.scale(z, z)
        c.translate(-zx, -zy)
        if z < 30:
            write(c, t, "No more", X10, 606, SZ10, T.no - 0.06, T.last, dx=lambda i: -190 * go(t, EAT + 0.34, EAT + 1.02, into))
            if t < EAT + 0.45:
                c.save()
                if t > EAT:
                    c.clipRect(skia.Rect.MakeLTRB(-4000, 0, x + 4, H), skia.ClipOp.kIntersect, True)
                write(c, t, "almost", X10 + places("No more almost", "almost")[0] * SZ10, 606, SZ10, T.last - 0.10, EAT)
                c.restore()
        c.restore()


ICON = 300


def zoom(t):
    """Into the full stop, until one sees what it is."""
    s = SZ10 * 0.168
    cx, cy = MORE + s / 2, 606 - s / 2
    p = go(t, EAT + 0.34, EAT + 1.02, ease)
    k = (ICON / s) ** p
    # the full stop goes from where it is to the middle while everything grows
    f = (k - 1) / (ICON / s - 1)
    sx, sy = mix(cx, MX, p), mix(cy, MY - 50, p)
    return k, cx + (MX - sx) / k, cy + (MY - sy) / k


END = SECONDS - 0.50


def scene10(c, t):
    if t < ZOOM:
        return
    s = SZ10 * 0.168
    z, zx, zy = zoom(t)
    x, y = MX + (dot(t)[0] + s / 2 - zx) * z, MY + (606 - s / 2 - zy) * z
    away = go(t, END, END + 0.46, into)
    y -= 900 * away
    side = s * z * (1 + 0.012 * max(0, t - EAT - 1.0))
    icon(c, x, y, side, t, shadow=0.35 * seg(side, 60, 300), mark=1.0, speed=0.8)
    l = words("mtcmarketing.co", 520, -0.02)
    say(c, t, l, MX, MY + 232 - 900 * away, 66, EAT + 1.06, align="c", step=0.012)
    # and the key is back: the film begins again
    if t > END:
        thing(c, "key", 0, MX, 716 + 1100 * (1 - go(t, END + 0.02, SECONDS, out)), 1010, about=(0.424, 0.505))


def draw(c, t):
    c.clear(PAGE)
    scene1(c, t)
    scene2(c, t)
    scene3(c, t)
    scene4(c, t)
    scene5(c, t)
    scene6(c, t)
    if T.almost[0] - 0.3 < t < LAND:
        x, y, s = sticky(t)
        a5 = lean(t) * clamp(1 - seg(t, GO6 - 0.1, GO6 + 0.2)) * go(t, GO5 + 0.2, GO5 + 0.42, soft) if GO5 < t < GO6 + 0.3 else 0.0
        c.save()
        if a5:
            c.translate(MX, TOP5 + 120)
            c.rotate(a5)
            c.translate(-MX, -TOP5 - 120)
        with cam(c, mix(1 + 0.030 * min(t, GO2), 1, go(t, GO2, GO2 + 0.40)), MX, 560):
            say(c, t, w("almost"), x, y, s, T.almost[0])
        c.restore()
    # From the good feeling on the camera keeps coming nearer, and is back where it began for the first picture.
    near = mix(1 + 0.030 * max(0.0, min(t, END) - GT), 1, go(t, END, SECONDS, soft))
    with cam(c, near, MX, MY):
        scene7(c, t)
        scene8(c, t)
        scene9(c, t)
        full_stop(c, t)
        scene10(c, t)
