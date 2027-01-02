"""
"Don't read this": a text that plays with the one who reads it.

Once, at the beginning, letters change places ("read" becomes "dare"); after that the words only come and go, simply,
each sentence in its own way, and they lie straight when they rest. The rhythm is measured on a film Musab loves: a rest
of about 0.6 s with a slow drift, a change of 1 to 1.5 s that sets off softly and runs out for a long time.

Everything hangs on the words of the voice (T[i] = when word i is said). media/eye.jpg is an eye in the middle of a wide
picture: it is in some letters, and the camera falls into it. Our blue square comes out of the pupil, still without its
M, plays with every sentence, and only at the end one sees what it was all about.
"""
import math

import numpy as np
import skia

from cloth import Cloth, knock, plus, sea
from kit import H, HERE, MX, MY, W, Voice, box, cam, clamp, ease, fade, fill, flow, go, icon, mix, seg, soft, tone

PAGE, TEXT, PALE, PURE = 0xFFF6F5F2, 0xFF17181B, 0xFFCDCBC6, 0xFFFFFFFF
EYE = HERE / "media/eye.jpg"
EYE = skia.Image.open(str(EYE)) if EYE.exists() else None
IRIS = (0.5017, 0.4582, 0.230)  # where the iris is in the photo (of its width and height) and how wide its radius is (of its width)
HOT = 0xFFE2701C if EYE else 0xFFFF5A36
V = Voice("play")
T = [w[1] for w in V.said]
LAST = V.said[-1][2]
SECONDS = math.ceil((LAST + 3.2) * 30) / 30
LEAST, MOST = 8, 20
LEAD = 0.24
Y = 612


def glide(p):
    """Sets off softly, much speed in the middle, lands for a long time."""
    return ease(p, 0.52, 0.0, 0.24, 1.0)


def away(p):
    return p * p * (0.35 + 0.65 * p)


def swell(u):
    return math.exp(-4.1 * u) * math.cos(5.4 * u)


def waves(t, *hits, much=20.0, long=1250.0):
    """The line rocks when something has come into it, and lies straight again a second later."""
    a = 0.0
    for t0 in hits:
        u = t - t0
        if u > 0:
            a += (1 - math.exp(-u / 0.16)) * math.exp(-2.3 * u)
    return sea(t, much * min(a, 1.0), long, 0.85) if a > 0.004 else None


# ---------- the photo

def photo(x, y, s, light=1.0):
    """The photo as a shader: the iris at x, y; s = 1 means the photo fills the picture."""
    k = s * max(W / EYE.width(), H / EYE.height()) * 1.04
    m = skia.Matrix().setScale(k, k).postTranslate(x - IRIS[0] * EYE.width() * k, y - IRIS[1] * EYE.height() * k)
    sh = EYE.makeShader(skia.TileMode.kClamp, skia.TileMode.kClamp, skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear), m)
    return sh if light == 1 else sh.makeWithColorFilter(skia.ColorFilters.Matrix([light, 0, 0, 0, 0, 0, light, 0, 0, 0, 0, 0, light, 0, 0, 0, 0, 0, 1, 0]))


def _night():
    """The same photo, out of focus and dark: the ground for one quiet sentence. The iris in the middle."""
    k = 1 / 3
    s = skia.Surface(round(W * k), round(H * k))
    c = s.getCanvas()
    c.scale(k, k)
    c.drawPaint(skia.Paint(Shader=photo(MX, MY, 1.16), ImageFilter=skia.ImageFilters.Blur(20, 20, skia.TileMode.kClamp)))
    c.drawPaint(fill(0xFF140B06, 0.52))
    return s.makeImageSnapshot()


NIGHT = _night() if EYE else None


def ink(x, y, t):
    """What is seen through the two letters that change places: a piece of the eye."""
    if EYE:
        return photo(x, y - 186, 0.74, 1.6)
    return skia.GradientShader.MakeLinear([(x - 260, y - 200), (x + 260, y + 120)], [0xFFFF8A3C, HOT, 0xFFE93A5C], [0, 0.5, 1])


def blue(x0, x1, y, t):
    """Our blue, alive, for letters."""
    w = (x1 - x0) * 0.5
    d = 0.35 * w * math.sin(1.9 * t)
    return skia.GradientShader.MakeLinear([(x0 - w * 0.3 + d, y - 260), (x1 + w * 0.3 + d, y + 120)], [0xFF0B36E8, 0xFF0A5CFF, 0xFF55B4FF, 0xFF0A4BFF], [0, 0.38, 0.66, 1])


# ---------- the sentences

A = Cloth("Hey, don't read this.", 184)
B = Cloth("Don't you dare!", 236)
C = Cloth("And you're still here.", 176)
D = Cloth("Okay, fine.", 250)
E1, E2 = Cloth("But don't look", 196), Cloth("at this word.", 196, step=0.006)
F = Cloth("You looked!", 318)
F2 = Cloth("You looked!", 196)
G1, G2, G3 = Cloth("See, I never told you", 158), Cloth("what", 158), Cloth("is about.", 158)
H1, I1 = Cloth("No offer.", 232), Cloth("No big promise.", 232)
J1, J2 = Cloth("And you still stayed,", 168), Cloth("just to see how it ends.", 168)
K1, K2 = Cloth("That's what", 196), Cloth("a good brand does.", 196)
L = Cloth("It makes people want", 176)
M = Cloth("one more second.", 186)
N_ = Cloth("Now, imagine", 236)
O1, O2 = Cloth("they felt that", 190), Cloth("about yours.", 262)
P = Cloth("mtcmarketing.co", 60, 520, -0.02)


def come(l, t, k, gone=None, way=1.0, out_=1.0, color=TEXT, pale=PALE, far=70.0, hue=None, more=None, step=0.040, turn=5.0, lead=LEAD):
    """Every letter with its word (word 0 of the line is word k of the voice): up from below, pale first, and a long rest.
    gone: when the line leaves, faster than it came. way, out_ = -1: from above, to below."""
    def each(j, cx):
        u = t - (T[k + l.word[j]] - lead + step * l.nth(j))
        if u <= 0:
            return None
        s = swell(u)
        e = dict(dy=far * s * way, rot=-turn * s * way, a=soft(clamp(u / 0.30)), color=tone(pale, hue(j) if hue else color, soft(clamp((u - 0.04) / 0.50))))
        if gone is not None:
            v = t - gone
            if v > 0:
                e["dy"] -= 190 * away(clamp(v / 0.46)) * out_
                e["a"] *= 1 - soft(clamp((v - 0.06) / 0.30))
        if more:
            e.update(more(j, cx, e) or {})
        return e
    return each


# ---------- the scenes, one after the other

SWAP = T[4] - 0.92  # read > dare


def one(c, t):
    """Hey, don't read this. > Don't you dare! The d and the a jump over their neighbours."""
    gone = T[7] - 0.44
    if t > gone + 0.5:
        return
    bend = plus(waves(t, SWAP + 0.35, SWAP + 1.05, much=17), knock(t, [(T[k], sum(A.spot(k)) / 2, 17) for k in range(4)]))  # every word rocks the line when it is said
    if t < SWAP:
        A.draw(c, MX, Y, bend=bend)
        return
    # What is not needed any more leaves upwards, one letter after the other.

    def old(j, cx):
        w = A.word[j]
        if w == 2 or (w == 1 and A.nth(j) > 0):
            return None
        v = t - SWAP - (0.0 if w < 2 else 0.10) - 0.022 * A.nth(j)
        q = clamp(v / 0.52)
        return dict(dy=-120 * away(q), a=1 - soft(clamp((v - 0.05) / 0.36)), rot=5 * away(q), dx=(-60 if w == 0 else 40 if w == 3 else -30) * soft(q))
    A.draw(c, MX, Y, bend=bend, each=old)
    from_ = {1: (1, 1), 2: (1, 2), 3: (1, 3), 4: (1, 4)}
    bd = [j for j in range(B.n) if B.word[j] == 2]
    ad = [j for j in range(A.n) if A.word[j] == 2]
    ak = [j for j in range(A.n) if A.word[j] == 1]
    small = A.size / B.size
    way = {bd[0]: (ad[3], 0.0, 1.30, 330), bd[1]: (ad[2], 0.20, 1.30, 150), bd[2]: (ad[0], 0.40, 1.02, -40), bd[3]: (ad[1], 0.32, 1.02, -36)}
    for m, (_, n) in from_.items():
        way[m] = (ak[n], 0.0, 1.15, 0)

    def new(j, cx):
        e = dict(s=1.0)
        if j in way:
            a, t0, dur, high = way[j]
            p = clamp((t - SWAP - t0) / dur)
            g = glide(p)
            # Up first, then across: so they never touch the letters they jump over.
            x = (glide(clamp((p - 0.02) / 0.66)) if high > 200 else glide(clamp((p - 0.16) / 0.80))) if high > 50 else g
            e = dict(s=mix(small, 1, g), dx=(A.cx[a] - cx) * (1 - x), dy=(A.cy[a] - B.cy[j]) * (1 - g))
            up = math.sin(math.pi * ease(p, 0.34, 0.0, 0.36, 1.0)) if high > 50 else math.sin(math.pi * g)
            e["dy"] -= high * up ** 1.15
            if high > 50:
                e["dx"] += (-150 if high > 200 else 46) * math.sin(math.pi * ease(p, 0.30, 0.0, 0.46, 1.0))  # the d swings out to the left, over the a
                v = math.sin(2 * math.pi * g)
                e.update(rot=-13 * v - 8 * up, sx=1 + 0.20 * up, sy=1 - 0.24 * up, melt=(0.085 * up, 6.0 * g),
                         light=soft(clamp((t - SWAP - t0 + 0.05) / 0.40)),
                         shader=ink(MX + cx + e["dx"] + 34 * math.cos(5 * g), Y + B.cy[j] + e["dy"], t))
        elif j == 0:
            v = t - SWAP - 0.16
            if v <= 0:
                return None
            g = glide(clamp(v / 1.0))
            e = dict(s=mix(small, 1, g), dx=(A.cx[ak[0]] - cx) * (1 - glide(clamp((t - SWAP) / 1.15))), dy=72 * swell(v), a=soft(clamp(v / 0.3)), color=tone(PALE, TEXT, soft(clamp(v / 0.45))))
        else:
            k = 5 if B.word[j] == 1 else 6
            v = t - (T[k] - 0.22 + (0.16 + 0.055 * B.nth(j) if k == 5 else 0.34))
            if v <= 0:
                return None
            e.update(dy=84 * swell(v), rot=-7 * swell(v), a=soft(clamp(v / 0.3)), color=tone(PALE, TEXT, soft(clamp(v / 0.45))))
        v = t - gone
        if v > 0:
            e["dy"] = e.get("dy", 0) - 190 * away(clamp(v / 0.46))
            e["a"] = e.get("a", 1) * (1 - soft(clamp((v - 0.06) / 0.30)))
        return e
    order = [j for j in range(B.n) if j not in (bd[0], bd[1])]
    y = Y + 14 * go(t, SWAP, SWAP + 1.1, soft)
    B.draw(c, MX, y, bend=bend, each=new, only=order)
    B.draw(c, MX, y, bend=bend, each=new, only=(bd[1], bd[0]))


def two(c, t):
    """And you're still here. It goes up and turns pale, and Okay, fine. comes from under it."""
    if T[7] - 0.4 < t < T[11] + 1.0:
        q = glide(seg(t, T[11] - 0.52, T[11] + 0.42))
        pale = soft(clamp((t - T[11] + 0.45) / 0.5))
        off = soft(clamp((t - T[11] - 0.10) / 0.45))

        def more(j, cx, e):
            e["color"] = tone(e["color"], PALE, pale)
            e["a"] *= 1 - off
        C.draw(c, MX, Y - 190 * q, bend=waves(t, T[7], much=15), each=come(C, t, 7, more=more))
    if T[11] - 0.4 < t < T[13] + 0.6:
        D.draw(c, MX, Y + 6, bend=waves(t, T[11], much=20), each=come(D, t, 11, T[13] - 0.46, far=110))


# The o of "word": the camera goes through it.
O_ = next(j for j in range(E2.n) if E2.word[j] == 2 and E2.ch[j] == "o")
RING = min((E2.pts[O_][a:b] for a, b in zip(E2.cuts[O_], E2.cuts[O_][1:])), key=lambda p: np.ptp(p[:, 0]))
OX, OY = MX + (RING[:, 0].min() + RING[:, 0].max()) / 2, Y + 112 + (RING[:, 1].min() + RING[:, 1].max()) / 2
DIVE = (T[19] - 1.08, T[19] + 0.04)
OPENS = T[18] + 0.10  # the o opens its eye
TURN = T[21] - 0.50  # the picture turns into the letters of the next line


def three(c, t):
    """But don't look at this word. All of it turns pale but the one word, and we fall into its o."""
    if not T[13] - 0.4 < t < DIVE[1] + 0.02:
        return
    g = ease(seg(t, *DIVE), 0.62, 0.0, 0.50, 0.96)
    shy = go(t, T[18] + 0.02, T[18] + 0.60, soft)
    dim = tone(TEXT, PALE, 0.9 * shy)
    z = math.exp(math.log(52) * g)
    sx, sy = mix(OX, MX, soft(clamp(g * 1.5))), mix(OY, MY, soft(clamp(g * 1.5)))
    with cam(c, z, OX, OY, sx, sy):
        E1.draw(c, MX, Y - 118, bend=waves(t, T[13], much=13), each=come(E1, t, 13, color=dim))
        warm = lambda j, cx, e: dict(shader=photo(OX + 40, OY - 330, 1.15, 1.75), light=soft(clamp((t - T[18] + 0.05) / 0.4))) if EYE and E2.word[j] == 2 and E2.ch[j] != "." else None
        E2.draw(c, MX, Y + 112, bend=waves(t, T[16], much=13), each=come(E2, t, 16, hue=lambda j: HOT if E2.word[j] == 2 and E2.ch[j] != "." else dim, more=warm))
    wake = soft(clamp((t - OPENS) / 0.42))
    if wake <= 0:
        return
    hole = skia.Path()
    hole.addPoly([skia.Point(sx + (a + MX - OX) * z, sy + (b + Y + 112 - OY) * z) for a, b in RING.tolist()], True)
    c.save()
    c.clipPath(hole, True)
    w, h = np.ptp(RING[:, 0]) * z, np.ptp(RING[:, 1]) * z
    lid = skia.Path()
    lid.addOval(box(sx, sy, w * 2.2, h * 2.2 * wake))
    c.clipPath(lid, True)
    c.drawPaint(ground(sx, sy, mix_log(h * 0.60 / (IRIS[2] * W * 1.04), 1.0, g)))
    c.restore()


def mix_log(a, b, p):
    return math.exp(mix(math.log(a), math.log(b), p))


def ground(x, y, s):
    return skia.Paint(Shader=photo(x, y, s)) if EYE else fill(HOT)


def four(c, t):
    """You looked!"""
    if not T[19] - 0.4 < t < TURN + 1.3:
        return
    near = 1 + 0.045 * (t - DIVE[1])
    c.save()
    turn = soft(clamp((t - TURN) / 0.62))
    if t < DIVE[1]:
        pass  # the o is still opening under the first letters
    elif EYE:
        c.drawPaint(ground(MX, MY - 40 * go(t, DIVE[1], DIVE[1] + 1.2, soft), near))
        shade = skia.GradientShader.MakeLinear([(0, 640), (0, H)], [0x00100804, 0xD0100804])
        c.drawPaint(fill(0xFFFFFFFF, soft(clamp((t - DIVE[1]) / 0.5)), shader=shade))
    else:
        c.drawPaint(fill(HOT))
    f, y = (F2, 978) if EYE else (F, Y + 32)
    u = t - T[20]
    blink = 0 if EYE else max(math.sin(math.pi * seg(t, T[20] + 0.62, T[20] + 0.86)), math.sin(math.pi * seg(t, T[20] - 0.10, T[20] + 0.14))) ** 1.5
    look = flow(t, (T[20] - 0.2, -1.0), (T[20] + 0.34, -0.9), (T[20] + 0.74, 0.55), (T[20] + 1.2, 0.35), (T[20] + 2.0, 0.9))
    each = come(f, t, 19, TURN - 0.06, color=PURE, pale=0xFFFFD9C8, far=96, more=lambda j, cx, e: dict(sy=1 - 0.86 * blink) if j in (4, 5) else None)
    f.draw(c, MX, y, bend=waves(t, T[19], much=16), each=each, near=1 + 0.02 * max(0, t - T[19]))
    if not EYE:
        for j in (4, 5):
            e = each(j, F.cx[j])
            if e:
                k = 1 + 0.02 * max(0, t - T[19])
                r = 0.072 * F.size * k
                h, _ = (waves(t, T[19], much=16) or (lambda x: (np.zeros(1), 0)))(np.array([F.cx[j]]))
                c.save()
                c.translate(MX + (F.cx[j] + look * 15) * k, y + (F.cy[j] + float(h[0]) + e["dy"] + 5) * k)
                c.scale(1, max(0.06, 1 - 0.94 * blink))
                c.drawRoundRect(skia.Rect.MakeLTRB(-r, -r * 1.12, r, r * 1.12), r * 0.92, r * 0.92, fill(PURE, e["a"]))
                c.restore()
    if turn > 0:
        c.drawPaint(fill(PAGE, turn))
    c.restore()


S_, GAP = 128, 46  # the square as a word
ROW = (G2.width, GAP, S_, GAP, G3.width)
X2, XS, X3 = (MX - sum(ROW) / 2 + v for v in (ROW[0] / 2, ROW[0] + GAP + S_ / 2, ROW[0] + 2 * GAP + S_ + ROW[4] / 2))
Y5 = 760  # the line under the square


def five(c, t):
    """See, I never told you what [the square] is about. The picture is still in the letters, and dries to ink. No offer. >
    No big promise.: the No stays where it is."""
    if T[21] - 0.4 < t < T[30] + 0.6:
        gone = T[30] - 0.42

        def still(k):
            def more(j, cx, e):
                v = t - T[k] - 0.0010 * (cx + 800) - 0.10
                e["shader"], e["light"] = (photo(MX - 300, MY - 150, 1.06, 1.45) if EYE else ink(MX, Y, t)), 1 - soft(clamp(v / 0.7))
            return more
        G1.draw(c, MX, Y - 96, bend=waves(t, T[21], much=12), each=come(G1, t, 21, gone, more=still(21)))
        G2.draw(c, X2, Y + 100, bend=waves(t, T[26], much=12), each=come(G2, t, 26, gone + 0.04))
        G3.draw(c, X3, Y + 100, bend=waves(t, T[28], much=12), each=come(G3, t, 28, gone + 0.04))
    if T[30] - 0.4 < t < T[35] + 0.6:
        a = T[33] - 0.56
        q = glide(seg(t, a, a + 0.86))
        gone = T[35] - 0.44
        step = H1.cx[0] - I1.cx[0]
        bend = waves(t, T[30], T[33] - 0.1, much=15)

        def old(j, cx):
            e = come(H1, t, 30, far=90)(j, cx)
            if e is None:
                return None
            e["dx"] = -step * q
            if H1.word[j] == 1:
                v = t - a - 0.016 * H1.nth(j)
                if v > 0:
                    e["dy"] -= -150 * away(clamp(v / 0.42))
                    e["a"] *= 1 - soft(clamp((v - 0.04) / 0.28))
            elif t > gone:
                e["a"] *= 1 - soft(clamp((t - gone) / 0.30))
            return e
        lo, hi = I1.spot(1)
        big = math.sin(math.pi * seg(t, T[33] - 0.10, T[33] + 0.95)) ** 1.4

        def more(j, cx, e):
            d = dict(dx=step * (1 - q) + (0 if I1.word[j] == 1 else 0.13 * (hi - lo) * big))
            if I1.word[j] == 1:
                d.update(s=1 + 0.20 * big, dx=d["dx"] + (cx - lo) * 0.20 * big)
                if EYE:
                    d.update(shader=photo(MX + lo + 190, Y5 - 330, 0.9, 1.7), light=0.0 + soft(clamp((t - T[33] + 0.1) / 0.3)))
            return d
        H1.draw(c, MX, Y5, bend=bend, each=old)

        def new(j, cx):
            if I1.word[j] == 0:
                return None
            e = come(I1, t, 32, None, far=90, more=more)(j, cx)
            if e and t > gone:
                e["a"] *= 1 - soft(clamp((t - gone) / 0.30))
            return e
        I1.draw(c, MX, Y5, bend=bend, each=new)


WIN = (T[35] - 0.52, T[45] - 0.58)  # the square opens as a window, and closes again


def six(c, t):
    """And you still stayed, just to see how it ends. The square is a window now, and behind it is the eye, dark and quiet."""
    a, b = WIN
    if not a < t < b + 0.75:
        return
    g = ease(seg(t, a, a + 0.80), 0.50, 0.0, 0.30, 1.0) * (1 - ease(seg(t, b, b + 0.72), 0.50, 0.0, 0.26, 1.0))
    x, y, s0, _ = square_at(a if t < (a + b) / 2 else b + 0.74)
    n = near(t)  # the camera stands where it stood for the square
    x, y, s0 = MX + (x - MX) * n, MY + (y - MY) * n, s0 * n * big(t)
    w, h = mix(s0, W * 1.12, g), mix(s0, H * 1.14, g)
    rect = box(mix(x, MX, soft(clamp(g * 1.6))), mix(y, MY, soft(clamp(g * 1.6))), w, h)
    if g < 0.12:  # its shadow goes softly as it opens
        icon(c, x, y, s0 * 0.99, t, mark=0, shadow=0.5 * (1 - g / 0.12))
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(rect, 0.27 * s0 + 40 * g, 0.27 * s0 + 40 * g), True)
    icon(c, rect.centerX(), rect.centerY(), s0, t, mark=0, shadow=0, rect=rect, r=1)
    on = soft(clamp((g - 0.01) / 0.13))
    if NIGHT:
        k = 1.01 * max(w / W, h / H) / (1 + 0.12 * g) * (1 + 0.018 * (t - a))  # the picture always fills the window
        k = max(k, 1.004 * max(w / W, h / H)) if g < 0.9 else max(k, 1.01)
        c.drawImageRect(NIGHT, skia.Rect.MakeXYWH(rect.centerX() - MX * k, rect.centerY() - MY * k, W * k, H * k), skia.SamplingOptions(skia.CubicResampler.Mitchell()), fill(0xFFFFFFFF, on))
    else:
        c.drawPaint(fill(TEXT, on))
    with cam(c, 1 + 0.024 * (t - a), MX, MY):
        for l, k, yy in ((J1, 35, Y - 104), (J2, 39, Y + 100)):
            l.draw(c, MX, yy, each=come(l, t, k, b - 0.10, color=PURE, pale=0xFF8A7466, far=34, step=0.020, turn=0))
    c.restore()


def seven(c, t):
    """That's what a good brand does. Wide apart at first, and they draw together."""
    if not T[45] - 0.5 < t < T[51] + 0.6:
        return
    gone = T[51] - 0.40
    for l, k, y in ((K1, 45, 660), (K2, 47, 872)):
        u = t - T[k] + 0.34
        wide = 0.22 * math.exp(-2.6 * max(0.0, u))

        def each(j, cx):
            v = t - (T[k + l.word[j]] - 0.28 + 0.016 * l.nth(j))
            if v <= 0:
                return None
            e = dict(dx=cx * wide, a=soft(clamp(v / 0.40)), color=tone(PALE, TEXT, soft(clamp((v - 0.05) / 0.50))))
            if l is K2 and l.word[j] == 2:
                lo, hi = l.spot(2)
                e.update(shader=blue(MX + lo, MX + hi, y, t), light=soft(clamp(v / 0.5)))
            if t > gone:
                e["dy"], e["a"] = -190 * away(clamp((t - gone) / 0.42)), e["a"] * (1 - soft(clamp((t - gone - 0.04) / 0.28)))
            return e
        l.draw(c, MX, y, each=each)


YM, SM = 690, 104  # one more second, and the square behind it
UNIT = M.width + 2 * 62 + SM
XM = MX - (62 + SM) / 2


def eight(c, t):
    """It makes people want one more second. And one more. And one more: our square is the full stop of all of them."""
    if T[51] - 0.4 < t < T[55] + 1.0:
        q = glide(seg(t, T[55] - 0.30, T[55] + 0.50))
        pale, off = soft(clamp((t - T[55] + 0.16) / 0.40)), soft(clamp((t - T[55] - 0.26) / 0.40))

        def more(j, cx, e):
            e["color"] = tone(e["color"], PALE, pale)
            e["a"] *= 1 - off
        L.draw(c, MX, YM - 200 * q, bend=waves(t, T[51], much=13), each=come(L, t, 51, more=more))
    gone = T[58] - 0.44
    if T[55] - 0.4 < t < T[58] + 0.7:
        for r in (3, -3, 2, -2, 1, -1):
            k = abs(r) - 1
            on = glide(seg(t, T[57] - 0.14 + 0.08 * k, T[57] + 0.74 + 0.08 * k))
            a = on * (1 - soft(clamp((t - gone + 0.05 + 0.03 * k) / 0.32)))
            if a <= 0.004:
                continue
            side = 1 if r % 2 else -1
            y = YM + 190 * r * on - 190 * away(seg(t, gone, gone + 0.42))
            x0 = XM + side * (0.5 * UNIT - 150 * (t - T[57] + 0.14)) * (1 if r % 2 else 0.9)
            deep, a = (0, 0xFFC2C0BB, 0xFFD6D4CF, 0xFFE6E4DF)[abs(r)], soft(clamp(a * 1.5))
            for m in (-2, -1, 0, 1, 2):
                x = x0 + m * UNIT
                if -UNIT < x < W + UNIT:
                    M.draw(c, x, y, color=deep, a=a)
                    rect = box(x + M.width / 2 + 62 + SM / 2, y - 62, SM * 0.8, SM * 0.8)
                    c.drawRRect(skia.RRect.MakeRectXY(rect, 0.27 * SM * 0.8, 0.27 * SM * 0.8), fill(tone(0xFF0A5CFF, PAGE, (0, 0.55, 0.72, 0.84)[abs(r)]), a))
        M.draw(c, XM, YM, bend=waves(t, T[55], much=14), each=come(M, t, 55, gone, far=100, lead=0.10))


SIDE, HIGH = 280, 498  # the icon and its middle
OUT = LAST + 0.26  # the last words leave, and the square becomes what it is
BACK = SECONDS - 1.10  # and the first sentence comes again


def nine(c, t):
    """Now, imagine they felt that about yours. Line after line climbs up."""
    if not T[58] - 0.4 < t < OUT + 0.8:
        return
    a = glide(seg(t, T[60] - 0.46, T[60] + 0.42))
    b = glide(seg(t, T[63] - 0.46, T[63] + 0.46))
    y0 = 742
    pale = lambda p: (lambda j, cx, e: e.update(color=tone(e["color"], PALE, p)))

    def last(j, cx, e):
        if O2.word[j] == 1:
            lo, hi = O2.spot(1)
            e.update(shader=blue(MX + lo, MX + hi, y0 + 100, t), light=soft(clamp((t - T[64] + 0.1) / 0.4)))
    N_.draw(c, MX, y0 - 120 * a - 120 * b, bend=waves(t, T[58], much=18), each=come(N_, t, 58, T[63] - 0.36, far=90, more=pale(b)))
    O1.draw(c, MX, y0 + 92 - 180 * b, bend=waves(t, T[60], much=13), each=come(O1, t, 60, OUT, out_=-1, more=pale(0.75 * b)))
    O2.draw(c, MX, y0 + 126, bend=waves(t, T[63], much=16), each=come(O2, t, 63, OUT, out_=-1, far=90, more=last))


def ten(c, t):
    """Where to find us. Then the first sentence again."""
    u, v = t - OUT - 0.34, t - BACK
    if u > 0 and v < 0.7:
        def each(j, cx):
            w = u - 0.020 * j
            if w <= 0:
                return None
            return dict(dy=44 * swell(w) - 200 * (away(clamp((v - 0.03) / 0.5)) if v > 0.03 else 0), a=soft(clamp(w / 0.3)) * (1 - soft(clamp((v - 0.06) / 0.32))))
        P.draw(c, MX, HIGH + 276 + 5 * u, each=each)
    if v > 0.05:
        def each(j, cx):
            w = v - 0.10 - 0.014 * j
            if w <= 0:
                return None
            still = 1 - soft(clamp((v - 0.70) / 0.38))  # exactly the first picture at the very end
            return dict(dy=90 * swell(w) * still, rot=-5 * swell(w) * still, a=soft(clamp(w / 0.3)), color=tone(PALE, TEXT, soft(clamp((w - 0.04) / 0.45))))
        A.draw(c, MX, Y, each=each)


# ---------- our square

BORN = T[20] + 0.50  # it looks out of the pupil
PATH = [(T[21] - 0.46, 0.92, XS, Y + 100 - 46, S_), (T[30] - 0.52, 0.80, MX, 404, 158), (T[45] - 0.40, 0.60, MX, 372, 158), (T[55] - 0.34, 0.76, XM + M.width / 2 + 62 + SM / 2, YM - 62, SM),
        (T[58] - 0.46, 0.84, MX, 330, 150), (OUT - 0.06, 0.95, MX, HIGH, SIDE)]


def square_at(t):
    x, y, s = MX, MY - 40, 112
    for t0, dur, x1, y1, s1 in PATH:
        g = glide(seg(t, t0, t0 + dur))
        x, y, s = mix(x, x1, g), mix(y, y1, g), mix(s, s1, g)
    return x, y, s, 0.0


def big(t):
    """It grows at "big", and out of that it opens as a window."""
    return 1 + 0.55 * glide(seg(t, T[33] - 0.16, WIN[0] + 0.05)) if t < WIN[0] + 1.5 else 1.0


def near(t):
    """The camera never rests: it comes nearer while a sentence is read and is a little further away for the next one."""
    return flow(t, (0, 1.0), (SWAP, 1.030), (T[6], 1.055), (T[7] + 0.3, 1.0), (T[11] - 0.4, 1.045), (T[12] + 0.5, 1.07), (T[13] + 0.2, 1.0), (T[18] + 0.3, 1.045), (DIVE[0] + 0.3, 1.05), (DIVE[1], 1.0),
                (T[21], 1.0), (T[29] + 0.3, 1.06), (T[30] + 0.3, 1.01), (T[34], 1.065), (T[35] + 0.2, 1.0), (T[45] - 0.2, 1.0), (T[50] + 0.2, 1.05), (T[51] + 0.3, 1.0), (T[55], 1.03), (T[57] + 0.9, 1.065), (T[58] + 0.3, 1.0),
                (T[62], 1.035), (LAST + 0.2, 1.06), (OUT + 0.6, 1.0), (BACK, 1.035), (SECONDS, 1.0))


def square(c, t):
    """It comes out of the eye, and everything said about it is said with a wink: it hops at "what this is about", says no
    with its head, grows at "big", turns at "brand"."""
    u = t - BORN
    if u <= 0 or WIN[0] < t < WIN[1] + 0.72 or t > BACK + 0.6:
        return
    x, y, s, rot = square_at(t)
    s *= 1 - math.exp(-5.5 * u) * math.cos(7.0 * u)
    dx = (square_at(t + 0.03)[0] - square_at(t - 0.03)[0]) / 0.06
    free = soft(clamp((WIN[0] - t) / 0.30)) if t < WIN[0] else soft(clamp((t - WIN[1] - 0.72) / 0.40))  # still where it is a window
    rot += free * (max(-16, min(16, dx * 0.012)) + 1.8 * math.sin(1.6 * t))
    y += 5 * free * math.sin(1.9 * t)
    for at, much in ((T[27], 54), (T[54], 40), (T[64], 46)):  # hops: this, want, yours
        h = seg(t, at - 0.10, at + 0.42)
        y -= much * 4 * h * (1 - h)
        s *= 1 + 0.10 * math.sin(math.pi * h)
    for at in (T[30], T[32]):  # no, no
        v = t - at + 0.02
        if 0 < v < 1.6:
            e = (1 - math.exp(-v / 0.07)) * math.exp(-3.4 * v) * math.sin(2 * math.pi * 2.3 * v)
            rot, x = rot + 30 * e, x + 40 * e
    s *= big(t)
    rot += 90 * glide(seg(t, T[49] - 0.24, T[49] + 0.60)) - 90 * glide(seg(t, T[57] - 0.16, T[57] + 0.60))
    a = 1.0
    mark = soft(clamp((t - OUT - 0.22) / 0.42))
    if t > OUT - 0.06:
        rot = mix(rot, 0, soft(clamp((t - OUT + 0.06) / 0.5)))
        s *= 1 + 0.05 * math.exp(-4 * max(0, t - OUT - 0.5)) * math.sin(8 * max(0, t - OUT - 0.5)) + 0.016 * max(0, t - OUT - 0.8)
    v = t - BACK
    if v > 0:
        y, a = y - 200 * away(clamp(v / 0.5)), 1 - soft(clamp((v - 0.06) / 0.32))
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    icon(c, 0, 0, s, t, a=a, mark=mark, shadow=0.5 * a * soft(clamp((t - TURN) / 0.5)))
    c.restore()


def draw(c, t):
    c.clear(PAGE)
    with cam(c, near(t), MX, MY):
        one(c, t)
        two(c, t)
        if t < DIVE[0] + 0.3:
            three(c, t)
    if t >= DIVE[0] + 0.3:
        with cam(c, near(t), MX, MY):
            three(c, t)
    four(c, t)
    with cam(c, near(t), MX, MY):
        five(c, t)
        seven(c, t)
        eight(c, t)
        nine(c, t)
        ten(c, t)
        square(c, t)
    six(c, t)
