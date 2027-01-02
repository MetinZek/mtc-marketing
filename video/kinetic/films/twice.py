"""
"Look twice": a text that talks to the one who reads it, and hides something from the first picture on.

The full stop of every sentence is our blue square, as small as a full stop. Nobody sees it. Then the text says so: "you
missed something. Look again." All sentences run back, and the dot stands still in the middle of them. One tiny detail: we
go close, it is alive, and at the end it is the MTC icon.

Once, at the beginning, letters change places ("read" becomes "dare"); after that the words only come and go, every
sentence in its own simple way. The rhythm is measured on a film Musab loves: a rest of about 0.6 s with a slow drift, a
change of 1 to 1.5 s that sets off softly and runs out for a long time. Everything hangs on the words of the voice (T[i] =
when word i is said). media/silk.jpg (films/silk.py makes it) is in some letters.
"""
import math

import numpy as np
import skia

from cloth import Cloth, knock, plus, sea
from kit import H, HERE, MX, MY, W, Voice, box, cam, clamp, ease, fill, flow, go, icon, mix, seg, soft, tone

PAGE, TEXT, PALE, BLUE = 0xFFF6F5F2, 0xFF17181B, 0xFFCDCBC6, 0xFF0A5CFF
SILK = skia.Image.open(str(HERE / "media/silk.jpg"))
V = Voice("twice")
T = [w[1] for w in V.said]
END = [w[2] for w in V.said]
LAST = END[-1]
SECONDS = math.ceil((LAST + 3.3) * 30) / 30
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


def silk(x, y, t, s=0.62):
    """Soft folds in warm colours that wander slowly: what is seen through some letters."""
    m = skia.Matrix().setScale(s, s).postTranslate(x - 960 * s - 46 * t, y - 540 * s + 26 * math.sin(0.9 * t))
    return SILK.makeShader(skia.TileMode.kMirror, skia.TileMode.kMirror, skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear), m)


def blue(x0, x1, y, t):
    """Our blue, alive, for letters."""
    w = (x1 - x0) * 0.5
    d = 0.35 * w * math.sin(1.9 * t)
    return skia.GradientShader.MakeLinear([(x0 - w * 0.3 + d, y - 260), (x1 + w * 0.3 + d, y + 120)], [0xFF0B36E8, 0xFF0A5CFF, 0xFF55B4FF, 0xFF0A4BFF], [0, 0.38, 0.66, 1])


# ---------- the sentences

HEY = Cloth("Hey.", 400)
A = Cloth("Don't read this.", 230)
B = Cloth("Don't you dare.", 236)
C = Cloth("And you're still here.", 172)
D = Cloth("Okay.", 330)
E1, E2 = Cloth("But you missed", 200), Cloth("something.", 276)
G = Cloth("Look again.", 276)
J1, J2 = Cloth("It was here", 206), Cloth("the whole time.", 206)
Z = Cloth("One tiny detail.", 222)
K1, K2 = Cloth("That's what", 188), Cloth("a good brand does.", 188)
L1, L2 = Cloth("It makes people", 184), Cloth("look twice.", 296)
N = Cloth("Now, imagine.", 226)
O1, O2 = Cloth("they did that.", 190), Cloth("with yours.", 276)
P = Cloth("mtcmarketing.co", 60, 520, -0.02)


def size(l):
    """How large the square is as the full stop of a line."""
    return 1.14 * np.ptp(l.pts[-1][:, 0])


def spot(l, x, y):
    """Where the full stop of a line lies."""
    return x + l.cx[-1], y + l.cy[-1]


def found(l, x, y):
    """The same, once the dot has been found and is a little larger: still on the line, and not nearer to the letters."""
    s = size(l) * (DOT - 1) / 2
    return x + l.cx[-1] + 1.5 * s, y + l.cy[-1] - s, size(l) * DOT


def dot(c, x, y, s, t, rot=0.0, a=1.0, mark=0.0, shadow=0.0):
    """Our square: a plain blue full stop while it is small, alive when it is large enough to see it."""
    if a <= 0.004 or s < 1:
        return
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    big = soft(clamp((s - 44) / 70))
    if big < 1:
        c.drawRRect(skia.RRect.MakeRectXY(box(0, 0, s, s), 0.27 * s, 0.27 * s), fill(BLUE, a))
    if big > 0:
        icon(c, 0, 0, s, t, a=a * big, mark=mark, shadow=shadow * big)
    c.restore()


def stop(l, x, y, bend=None, each=None):
    """The full stop of a line that moves: middle, size, turn, how much of it is there."""
    j = l.n - 1
    e = each(j, l.cx[j]) if each else {}
    if e is None:
        return None
    px, py = l.cx[j] + e.get("dx", 0), l.cy[j] + e.get("dy", 0)
    rot = e.get("rot", 0)
    if bend is not None:
        h, k = bend(np.array([px]))
        th = math.atan(float(np.ravel(k)[0]))
        px, py, rot = px - py * math.sin(th), float(np.ravel(h)[0]) + py * math.cos(th), rot + math.degrees(th)
    return x + px, y + py, size(l) * e.get("s", 1), rot, e.get("a", 1)


def say(c, l, x, y, t, bend=None, each=None, only=None):
    """A line with our square as its full stop."""
    l.draw(c, x, y, bend=bend, each=each, only=[k for k in (only or range(l.n)) if k != l.n - 1])
    p = stop(l, x, y, bend, each)
    if p:
        dot(c, *p[:3], t, *p[3:])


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

SWAP = T[4] - 0.90  # read > dare


def zero(c, t):
    """Hey. At first there is only the dot."""
    gone = T[1] - 0.46
    if t > gone + 0.6:
        return

    def each(j, cx):
        if j == HEY.n - 1:
            e = dict(a=1.0, dy=0.0)
        else:
            u = t - 0.06 - 0.075 * j
            if u <= 0:
                return None
            e = dict(dy=150 * swell(u), rot=-7 * swell(u), a=soft(clamp(u / 0.26)), color=tone(PALE, TEXT, soft(clamp((u - 0.03) / 0.42))))
        v = t - gone
        if v > 0:
            e["dy"] -= 260 * away(clamp(v / 0.50))
            e["a"] *= 1 - soft(clamp((v - 0.06) / 0.32))
        return e
    say(c, HEY, MX, Y + 62, t, bend=waves(t, 0.16, much=16), each=each)


def one(c, t):
    """Don't read this. > Don't you dare. The d and the a jump over their neighbours."""
    gone = T[7] - 0.44
    if not T[1] - 0.4 < t < gone + 0.5:
        return
    bend = plus(waves(t, T[1], SWAP + 0.35, SWAP + 1.05, much=16), knock(t, [(T[1 + k], sum(A.spot(k)) / 2, 17) for k in range(3)]))
    if t < SWAP:
        say(c, A, MX, Y, t, bend=bend, each=come(A, t, 1, far=90))
        return

    came = come(A, t, 1, far=90)

    def old(j, cx):  # what is not needed any more leaves upwards, one letter after the other
        if A.word[j] < 2:
            return None
        v = t - SWAP - 0.04 - 0.022 * A.nth(j)
        q = clamp(v / 0.52)
        e = came(j, cx)  # it may still swing a little from its arrival
        return dict(e, dy=e["dy"] - 120 * away(q), a=e["a"] * (1 - soft(clamp((v - 0.05) / 0.36))), rot=e["rot"] + 5 * away(q), dx=40 * soft(q))
    say(c, A, MX, Y, t, bend=bend, each=old)
    bd = [j for j in range(B.n) if B.word[j] == 2]
    ad = [j for j in range(A.n) if A.word[j] == 1]
    small = A.size / B.size
    way = {bd[0]: (ad[3], 0.0, 1.40, 330), bd[1]: (ad[2], 0.13, 1.25, 175), bd[2]: (ad[0], 0.22, 0.94, -44), bd[3]: (ad[1], 0.16, 0.94, -38)}
    for m in range(sum(1 for w in B.word if w == 0)):
        way[m] = (m, 0.0, 1.15, 0)

    def new(j, cx):
        e = dict(s=1.0)
        if j in way:
            a, t0, dur, high = way[j]
            p = clamp((t - SWAP - t0) / dur)
            g = glide(p)
            # Up first, then across: so they never touch the letters they jump over.
            x = (glide(clamp((p - 0.20) / 0.80)) if high > 200 else glide(clamp((p - 0.10) / 0.72))) if high > 50 else g
            e = dict(s=mix(small, 1, g), dx=(A.cx[a] - cx) * (1 - x), dy=(A.cy[a] - B.cy[j]) * (1 - g))
            e["rot"] = came(a, A.cx[a])["rot"]
            up = math.sin(math.pi * ease(p, 0.34, 0.0, 0.36, 1.0)) if high > 50 else math.sin(math.pi * g)
            e["dy"] += came(a, A.cx[a])["dy"] - (high * up ** 1.15 if high else 0)
            if high > 50:
                e["dx"] += (-170 if high > 200 else 60) * math.sin(math.pi * ease(p, 0.30, 0.0, 0.46, 1.0))  # the d swings out to the left, over the a
                v = math.sin(2 * math.pi * g)
                e.update(rot=came(a, A.cx[a])["rot"] - 13 * v - 8 * up, sx=1 + 0.20 * up, sy=1 - 0.24 * up, melt=(0.085 * up, 6.0 * g), light=soft(clamp((t - SWAP - t0 + 0.05) / 0.40)), shader=silk(MX + 300, Y, t))
        else:
            v = t - (T[5] - 0.22 + 0.16 + 0.055 * B.nth(j) if B.word[j] == 1 else T[6] + 0.12)
            if v <= 0:
                return None
            e.update(dy=84 * swell(v), rot=-7 * swell(v), a=soft(clamp(v / 0.3)), color=tone(PALE, TEXT, soft(clamp(v / 0.45))))
        v = t - gone
        if v > 0:
            e["dy"] = e.get("dy", 0) - 190 * away(clamp(v / 0.46))
            e["a"] = e.get("a", 1) * (1 - soft(clamp((v - 0.06) / 0.30)))
        return e
    y = Y + 8 * go(t, SWAP, SWAP + 1.1, soft)
    say(c, B, MX, y, t, bend=bend, each=new, only=[j for j in range(B.n) if j not in (bd[0], bd[1])])
    B.draw(c, MX, y, bend=bend, each=new, only=(bd[1], bd[0]))


def two(c, t):
    """And you're still here. It goes up and turns pale, and Okay. comes from under it."""
    if T[7] - 0.4 < t < T[11] + 1.0:
        q = glide(seg(t, T[11] - 0.52, T[11] + 0.42))
        pale = soft(clamp((t - T[11] + 0.45) / 0.5))
        off = soft(clamp((t - T[11] - 0.06) / 0.40))

        def more(j, cx, e):
            e["color"] = tone(e["color"], PALE, pale)
            e["a"] *= 1 - off
        say(c, C, MX, Y - 230 * q, t, bend=waves(t, T[7], much=15), each=come(C, t, 7, more=more))
    if T[11] - 0.4 < t < T[12] + 0.6:
        say(c, D, MX, Y + 46, t, bend=waves(t, T[11], much=20), each=come(D, t, 11, T[12] - 0.40, far=130))


def three(c, t):
    """But you missed something."""
    if not T[12] - 0.4 < t < T[16] + 0.6:
        return
    gone = T[16] - 0.44
    shy = tone(TEXT, PALE, 0.72 * go(t, T[15] + 0.1, T[15] + 0.7, soft))
    E1.draw(c, MX, Y - 136, bend=waves(t, T[12], much=13), each=come(E1, t, 12, gone, color=shy))
    full = lambda j, cx, e: dict(shader=silk(MX, Y + 60, t, 0.9), light=soft(clamp((t - T[15] + 0.05) / 0.4)))
    say(c, E2, MX, Y + 136, t, bend=waves(t, T[15], much=18), each=come(E2, t, 15, gone + 0.03, far=110, step=0.030, more=full))


# ---------- and back again: the dot stands still, and everything that was said runs through it

XR, YR, ROW, SMALL = 1560, MY + 40, 190, 126
R0 = T[17] + 0.72
R1 = T[18] - 0.30
REEL = [Cloth(s, SMALL) for s in ("Look again.", "But you missed something.", "Okay.", "And you're still here.", "Don't you dare.", "Don't read this.", "Hey.")]


def reel(c, t):
    """Look again. > all of it backwards, down to Hey."""
    if not T[16] - 0.4 < t < R1 + 0.6:
        return
    bend, each = waves(t, T[16], much=18), come(G, t, 16, far=120)
    if t < R0:
        say(c, G, MX, Y + 30, t, bend=bend, each=each)
        return
    k = glide(seg(t, R0, R0 + 0.62))
    x, y, _, _ = square_at(t)
    near = mix(1.0, SMALL / G.size, k)
    run = (len(REEL) - 1) * ease(seg(t, R0 + 0.16, R1 + 0.10), 0.50, 0.0, 0.30, 1.0)
    gone = soft(clamp((t - R1 - 0.02) / 0.34))
    for i, l in enumerate(REEL):
        d = i - run  # 0: it is in the line of the dot
        a = soft(clamp((3.1 - abs(d)) / 1.1)) * (1 - gone)
        if i:
            a *= soft(clamp((t - R0 - 0.10) / 0.30))
        if a <= 0.004:
            continue
        m, kk = (G, near) if i == 0 else (l, 1.0)
        yy = y - d * ROW - (60 * away(gone) if abs(d) < 0.5 else 0)
        col = tone(TEXT, PALE, soft(clamp(abs(d) / 0.8)))
        a *= 1 - 0.35 * soft(clamp(abs(d) / 2.5))
        if i:
            m.draw(c, x - m.cx[-1], yy - m.cy[-1], color=col, a=a, only=range(m.n - 1))
        else:  # it still swings a little when it sets off
            dx, dy = (FIRST[q] - spot(G, MX, Y + 30)[q] for q in (0, 1))
            m.draw(c, x - dx * (1 - k) - m.cx[-1] * kk, yy - dy * (1 - k) - m.cy[-1] * kk, bend=bend, each=lambda j, cx: (lambda e: e and dict(e, color=tone(e["color"], col, soft(clamp(abs(d) / 0.3)))))(each(j, cx)), a=a, only=range(m.n - 1), near=kk)


def four(c, t):
    """It was here the whole time."""
    if not T[18] - 0.4 < t < T[24] + 0.5:
        return
    gone = T[24] - 0.42
    J1.draw(c, MX, Y4 - 226, bend=waves(t, T[18], much=13), each=come(J1, t, 18, gone))
    J2.draw(c, MX, Y4, bend=waves(t, T[21], much=13), each=come(J2, t, 21, gone + 0.03), only=range(J2.n - 1))


Y4 = Y + 112
TINY = 0.40
DIVE = (max(T[26] + 0.34, END[26] - 0.24), max(T[26] + 0.34, END[26] - 0.24) + 1.05)
BIG = 330


def _small(t):
    """How far the word "tiny" has shrunk."""
    return glide(seg(t, T[25] + 0.02, T[25] + 0.66))


def _detail(t):
    """The line closes up around the small word: how far its ends move in."""
    lo, hi = Z.spot(1)
    return (hi - lo) * (1 - TINY) / 2 * _small(t)


def five(c, t):
    """One tiny detail. The word itself becomes tiny; then we go close to the dot."""
    if not T[24] - 0.4 < t < DIVE[1]:
        return
    lo, hi = Z.spot(1)
    k, d = mix(1, TINY, _small(t)), _detail(t)

    def more(j, cx, e):
        w = Z.word[j]
        if w == 1:
            return dict(s=k, dx=((lo + hi) / 2 - cx) * (1 - k), dy=e["dy"] - Z.cy[j] * (1 - k))
        return dict(dx=d if w == 0 else -d)
    z, x0, y0, x1, y1 = dive(t)
    off = seg(t, DIVE[0] + 0.42, DIVE[1] - 0.03)
    c.save()
    c.translate(-1150 * away(off), 0)  # the letters go out to the left, only the dot stays
    with cam(c, z, x0, y0, x1, y1):
        Z.draw(c, MX, YZ, bend=waves(t, T[24], much=14), each=come(Z, t, 24, more=more), only=range(Z.n - 1), a=1 - soft(clamp((off - 0.55) / 0.45)))
    c.restore()


YZ = Y + 20
DOT = 1.5  # since it has been found, the dot is a little larger than a full stop


def dive(t):
    """How near we are, and what of the line is where in the picture."""
    g = ease(seg(t, *DIVE), 0.56, 0.0, 0.30, 1.0)
    x0, y0, s = found(Z, MX, YZ)
    x0 -= _detail(t)
    z = math.exp(math.log(BIG / s) * g)
    q = soft(clamp(g * 1.25))
    return z, x0, y0, mix(x0, MX, q), mix(y0, 400, q)


def six(c, t):
    """That's what a good brand does. Wide apart at first, and they draw together."""
    if not T[27] - 0.5 < t < T[33] + 0.6:
        return
    gone = T[33] - 0.44
    if t > T[31] - 0.1:  # the square sends its shape through the picture
        x, y, s, _ = square_at(T[31])
        for i in range(3):
            u = (t - T[31] + 0.04 - 0.17 * i) / 1.15
            if 0 < u < 1:
                r = s * (1 + 5.2 * (1 - (1 - u) ** 2.2))
                p = fill(BLUE, 0.34 * (1 - u) ** 1.6 * soft(clamp(u / 0.08)))
                p.setStyle(skia.Paint.kStroke_Style)
                p.setStrokeWidth(mix(7, 1.5, u))
                c.drawRRect(skia.RRect.MakeRectXY(box(x, y, r, r), 0.27 * r, 0.27 * r), p)
    for l, k, y in ((K1, 27, 696), (K2, 29, 906)):
        u = t - T[k] + 0.34
        wide = 0.20 * math.exp(-2.6 * max(0.0, u))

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
        l.draw(c, MX, y, each=each, only=range(l.n - (l is K2)))


YL = Y + 150


def seven(c, t):
    """It makes people look twice. One sees it double, and then sharp."""
    if not T[33] - 0.4 < t < T[38] + 0.6:
        return
    gone = T[38] - 0.44
    shy = tone(TEXT, PALE, 0.72 * go(t, T[36], T[36] + 0.6, soft))
    L1.draw(c, MX, YL - 290, bend=waves(t, T[33], much=13), each=come(L1, t, 33, gone, color=shy))
    f = double(t)
    bend, each = waves(t, T[36], much=15), come(L2, t, 36, gone + 0.03, far=110)
    x, y, s, _ = square_at(t)
    if f:
        for side, col in ((-1, 0xFFFFA06B), (1, 0xFF8DBBFF)):
            a = 0.55 * soft(clamp(f / 0.25))
            L2.draw(c, MX + side * 92 * f, YL + side * 26 * f, bend=bend, each=lambda j, cx: (lambda e: e and dict(e, color=col, shader=None))(each(j, cx)), a=a, only=range(L2.n - 1))
            dot(c, x + side * 92 * f, y + side * 26 * f, s, t, a=a * 0.8)
    lo, hi = L2.spot(1)
    L2.draw(c, MX, YL, bend=bend, each=each, only=range(L2.n - 1))


def double(t):
    """Two pictures beside each other that find together again."""
    u = t - T[37] + 0.06
    return max(0.0, math.sin(math.pi * clamp(u / 1.05) ** 0.62)) if 0 < u < 1.05 else 0.0


SIDE, HIGH = 280, 498  # the icon and its middle
OUT = LAST + 0.24  # the last words leave, and the dot becomes what it is
Y0 = 742


def eight(c, t):
    """Now, imagine they did that with yours. Line after line climbs up, and the dot is always at its end."""
    if not T[38] - 0.4 < t < OUT + 0.8:
        return
    a = glide(seg(t, T[40] - 0.46, T[40] + 0.42))
    b = glide(seg(t, T[43] - 0.46, T[43] + 0.46))
    pale = lambda p: (lambda j, cx, e: e.update(color=tone(e["color"], PALE, p)))

    def last(j, cx, e):
        if O2.word[j] == 1:
            lo, hi = O2.spot(1)
            e.update(shader=blue(MX + lo, MX + hi, Y0 + 100, t), light=soft(clamp((t - T[44] + 0.1) / 0.4)))
    N.draw(c, MX, Y0 - 120 * a - 120 * b, bend=waves(t, T[38], much=18), each=come(N, t, 38, T[43] - 0.36, far=90, more=pale(b)), only=range(N.n - 1))
    O1.draw(c, MX, Y0 + 92 - 180 * b, bend=waves(t, T[40], much=13), each=come(O1, t, 40, OUT, out_=-1, more=pale(0.75 * b)), only=range(O1.n - 1))
    O2.draw(c, MX, Y0 + 130, bend=waves(t, T[43], much=16), each=come(O2, t, 43, OUT, out_=-1, far=90, more=last), only=range(O2.n - 1))


def nine(c, t):
    """Where to find us."""
    u = t - OUT - 0.40
    if u > 0:
        def each(j, cx):
            w = u - 0.020 * j
            return None if w <= 0 else dict(dy=44 * swell(w), a=soft(clamp(w / 0.3)))
        P.draw(c, MX, HIGH + 276 + 5 * u, each=each)


# ---------- the dot, since it has been found

def _path():
    at = lambda l, y: found(l, MX, y)
    return [(R0, 0.62, XR, YR, 34),  # into the middle of the line that runs back
            (T[18] - 0.34, 0.80, *at(J2, Y4)),
            (T[24] - 0.40, 0.74, *at(Z, YZ)),
            (DIVE[1], 0.86, MX, 322, 236),
            (T[33] - 0.40, 0.90, *at(L2, YL)),
            (T[38] - 0.44, 0.84, *at(N, Y0)),
            (T[40] - 0.46, 0.80, *at(O1, Y0 + 92)),
            (T[43] - 0.46, 0.80, *at(O2, Y0 + 130)),
            (OUT - 0.04, 1.00, MX, HIGH, SIDE)]


PATH = _path()
FIRST = stop(G, MX, Y + 30, waves(R0, T[16], much=18), come(G, R0, 16, far=120))


def square_at(t):
    """Middle, size and turn of the dot."""
    x, y, s, rot, _ = FIRST
    rot *= 1 - soft(clamp((t - R0) / 0.3))
    if DIVE[0] <= t < DIVE[1]:
        z, _, _, x1, y1 = dive(t)
        return x1, y1, size(Z) * DOT * z, rot
    for t0, dur, x1, y1, s1 in PATH:
        if t <= t0:
            break
        if 0 <= t0 - DIVE[1] < 0.03:
            x, y, s = MX, 400, BIG
        g = glide(seg(t, t0, t0 + dur))
        x, y, s = mix(x, x1, g), mix(y, y1, g), mix(s, s1, g)
    if t < DIVE[0]:
        x -= _detail(t)
    return x, y, s, rot


def square(c, t):
    if t < R0:
        return
    x, y, s, rot = square_at(t)
    for at, much in ((R1 + 0.02, 0.5), (T[20], 0.35), (T[26], 0.35), (T[37], 0.25), (T[39], 0.2), (T[44], 0.3)):  # it answers
        u = t - at
        if 0 < u < 1.6:
            s *= 1 + much * (1 - math.exp(-u / 0.05)) * math.exp(-4.2 * u) * math.cos(8.5 * u)
    u = t - R0  # seen for the first time: its shape runs out from it
    for i in range(3):
        v = (u - 0.30 - 0.30 * i) / 0.95
        if 0 < v < 1:
            r = 34 * (1 + 4.6 * (1 - (1 - v) ** 2))
            p = fill(BLUE, 0.42 * (1 - v) ** 1.4 * soft(clamp(v / 0.1)))
            p.setStyle(skia.Paint.kStroke_Style)
            p.setStrokeWidth(3)
            c.drawRRect(skia.RRect.MakeRectXY(box(x, y, r, r), 0.27 * r, 0.27 * r), p)
    rot += 90 * glide(seg(t, T[31] - 0.24, T[31] + 0.62)) - 90 * glide(seg(t, T[33] - 0.36, T[33] + 0.50))
    large = soft(clamp((s - 120) / 100))
    rot += 2.2 * large * math.sin(1.5 * t) * (1 - soft(clamp((t - OUT) / 0.5)))
    y += 5 * large * math.sin(1.9 * t) * (1 - soft(clamp((t - OUT) / 0.5)))
    if t > OUT:
        v = max(0, t - OUT - 0.55)
        s *= 1 + 0.05 * math.exp(-4 * v) * math.sin(8 * v) + 0.016 * v
    dot(c, x, y, s, t, rot, mark=soft(clamp((t - OUT - 0.30) / 0.42)), shadow=0.5)


def near(t):
    """The camera never rests: it comes nearer while a sentence is read and is a little further away for the next one."""
    return flow(t, (0, 1.0), (T[1] - 0.3, 1.045), (T[1] + 0.3, 1.0), (SWAP, 1.030), (T[7] - 0.2, 1.055), (T[7] + 0.4, 1.0), (T[11] - 0.3, 1.04), (T[11] + 0.3, 1.0), (T[12] - 0.2, 1.03), (T[12] + 0.3, 1.0),
                (T[16] - 0.3, 1.045), (T[16] + 0.2, 1.0), (R0 + 0.1, 1.035), (T[18] + 0.1, 1.0), (T[24] - 0.3, 1.045), (T[24] + 0.3, 1.0), (DIVE[0], 1.03), (DIVE[1], 1.0),
                (T[27] + 0.2, 1.0), (T[33] - 0.3, 1.045), (T[33] + 0.3, 1.0), (T[38] - 0.3, 1.045), (T[38] + 0.3, 1.0), (LAST + 0.2, 1.05), (OUT + 0.7, 1.0), (SECONDS, 1.03))


def draw(c, t):
    c.clear(PAGE)
    with cam(c, near(t), MX, MY):
        for scene in (zero, one, two, three, reel, four, five, six, seven, eight, nine, square):
            scene(c, t)
