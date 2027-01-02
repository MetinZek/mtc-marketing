"""
"Don't read this": a text that plays with the one who reads it. The words themselves are the wave.

The rhythm is measured on a film Musab loves: a sentence rests for about 0.6 s, a change takes 1 to 1.5 s, sets off
softly, has most of its speed in the middle and runs out for a long time; the next one begins before the last has
come to rest, in the same direction. So it is never fast and never stands still.

Everything hangs on the words of the voice (T[i] = when word i is said).
"""
import math

import numpy as np
import skia

from cloth import Cloth, Front, Pair, flood, hang, knock, plus, sea
from kit import H, MX, MY, W, Voice, box, cam, clamp, ease, fade, fill, flow, go, icon, mix, seg, soft, tone

PAGE, TEXT, PALE, HOT, PURE = 0xFFF6F5F2, 0xFF17181B, 0xFFCDCBC6, 0xFFFF5A36, 0xFFFFFFFF
V = Voice("play")
T = [w[1] for w in V.said]
LAST = V.said[-1][2]
SECONDS = math.ceil((LAST + 4.05) * 30) / 30
LEAST, MOST = 8, 20
LEAD = 0.24
Y = 612


def glide(p):
    """Sets off softly, much speed in the middle, lands for a long time."""
    return ease(p, 0.52, 0.0, 0.24, 1.0)


def roll(p):
    """For a wave that runs through a line: nearly even, so the eye can follow it."""
    return ease(p, 0.40, 0.08, 0.46, 0.94)


def away(p):
    return p * p * (0.35 + 0.65 * p)


# ---------- the sentences

A = Cloth("Hey, don't read this.", 184)
B = Cloth("I said don't!", 286)
C = Cloth("And you're still here.", 176)
D = Cloth("Okay, fine.", 250)
E1, E2 = Cloth("But don't look", 196), Cloth("at this word.", 196)
F = Cloth("You looked!", 318)
G1, G2 = Cloth("See, I never told you", 158), Cloth("what this is about.", 158)
H1 = Cloth("No offer.", 288)
I1 = Cloth("No big promise.", 232)
J = Cloth("And you still stayed, just to see how it ends.", 206)
K1, K2 = Cloth("That's what", 196), Cloth("a good brand does.", 196)
L = Cloth("It makes people want", 176)
M = Cloth("one more second.", 212)
MANY = Cloth("one more second one more second one more second", 212)
N_ = Cloth("Now, imagine", 250)
O1, O2 = Cloth("they felt that", 190), Cloth("about yours.", 262)
P = Cloth("mtcmarketing.co", 60, 520, -0.02)


def swell(u):
    return math.exp(-4.1 * u) * math.cos(5.4 * u)


def come(l, t, k, gone=None, way=1.0, out_=1.0, color=TEXT, pale=PALE, side=0.0, far=78.0, hue=None, more=None):
    """Every letter with its word (word 0 of the line is word k of the voice): up from below, pale first, and a long rest.
    gone: when the line leaves, faster than it came. way, out_ = -1: from above, to below. side: comes from the right."""
    def each(j, cx):
        u = t - (T[k + l.word[j]] - LEAD + 0.040 * l.nth(j))
        if u <= 0:
            return None
        s = swell(u)
        e = dict(dy=far * s * way, rot=-6.5 * s * way, a=soft(clamp(u / 0.30)), color=tone(pale, hue(j) if hue else color, soft(clamp((u - 0.04) / 0.50))))
        if side:
            e.update(dy=far * 0.25 * s, dx=side * math.exp(-4.6 * u), rot=0)
        if gone is not None:
            v = t - gone - 0.011 * j
            if v > 0:
                q = away(clamp(v / 0.46))
                e["dy"] -= 235 * q * out_
                e["rot"] += 7 * q * out_
                e["a"] *= 1 - soft(clamp((v - 0.10) / 0.30))
        if more:
            for name, value in more(j, cx).items():
                e[name] = e.get(name, 1 if name[0] == "s" else 0) + (value - (1 if name[0] == "s" else 0))
        return e
    return each


def spoken(l, k, much=15.0):
    """Every word knocks on the ground when it is said."""
    return [(T[k + w] + 0.02, sum(l.spot(w)) / 2, much) for w in range(max(l.word) + 1)]


SLOW = round(0.50 * SECONDS) / SECONDS  # whole waves from the first picture to the last


def calm(t, high=11.0, long=1150.0, phase=0.0):
    return sea(t, high, long, SLOW, phase)


# ---------- the scenes, one after the other

def one(c, t):
    """Hey, don't read this. > I said don't!"""
    f = Front(t, T[4] - 0.62, T[6] + 0.46, MX - 900, MX + 940, roll, y=Y + (A.mid + B.mid) / 2, wide=165, fat=19, high=36)
    ya, yb = Y, Y + (A.mid - B.mid) / 2
    ya, yb = f.y - A.mid, f.y - B.mid
    ground = plus(calm(t, 15), knock(t, spoken(A, 0, 17)))
    if t < T[4] + 1.2:
        with f.right(c):
            A.draw(c, MX, mix(Y, ya, go(t, 0.2, T[4] - 0.3, soft)), bend=ground, squash=f.squash(MX) if f.on else None)
    if f.p > 0:
        v = t - T[6] + 0.06  # the head that shakes: no, no, no
        lo, hi = B.spot(2)

        def each(j, cx):
            e = {}
            if B.word[j] == 2 and v > 0:
                u = v - 0.028 * B.nth(j)
                if u > 0:
                    s = math.exp(-2.0 * u) * (1 - math.exp(-u / 0.10))
                    e = dict(dx=34 * s * math.sin(2 * math.pi * 1.9 * u), rot=9 * s * math.sin(2 * math.pi * 1.9 * u - 0.7))
            z = t - (T[7] - 0.50) - 0.012 * j
            if z > 0:
                q = away(clamp(z / 0.48))
                e["dy"], e["a"], e["rot"] = -250 * q, 1 - soft(clamp((z - 0.12) / 0.30)), e.get("rot", 0) + 6 * q
            return e
        with f.left(c):
            B.draw(c, MX, yb, bend=plus(calm(t, 9), knock(t, [(T[6], (lo + hi) / 2, 20)])), squash=f.squash(MX) if f.on else None, each=each)
    f.band(c)


def two(c, t):
    """And you're still here. Okay, fine. (a sigh: the rope hangs)"""
    if T[7] - 0.4 < t < T[11] + 0.6:
        q = go(t, T[11] - 0.62, T[11] + 0.1, away)
        C.draw(c, MX, Y, bend=plus(calm(t, 13, 1000), knock(t, spoken(C, 7, 9)), hang(150 * q, 900)), each=come(C, t, 7, T[11] - 0.44, out_=-1.0))
    if T[11] - 0.4 < t < T[13] + 0.6:
        u = max(0.0, t - T[11] + 0.1)
        sag = 92 * math.exp(-1.9 * u) * math.cos(4.0 * u) * soft(clamp(u / 0.22 + 0.4)) + 12
        D.draw(c, MX, Y - 6, bend=plus(calm(t, 7), hang(sag, 620)), each=come(D, t, 11, T[13] - 0.46, way=-1.0))


def three(c, t):
    """But don't look at this word. One word is warm, and waves, and waves."""
    if not T[13] - 0.4 < t < T[19] + 0.7:
        return
    tease = go(t, T[18] - 0.05, T[19] + 0.05, soft)
    shy = go(t, T[18] + 0.16, T[18] + 0.80, soft)
    grow = 1 + 0.34 * tease
    lo, hi = E2.spot(2)
    mid = (lo + hi) / 2
    dim = tone(TEXT, PALE, 0.88 * shy)

    def more(j, cx):
        if E2.word[j] != 2 or E2.ch[j] == ".":
            return {"dx": ((hi - mid) * 0.34 + 64) * tease} if E2.ch[j] == "." else {"dx": -34 * tease}
        return dict(s=grow, dx=(cx - mid) * (grow - 1) + 48 * tease, dy=-10 * tease)
    E1.draw(c, MX, Y - 118, bend=plus(calm(t, 9, 1100), knock(t, spoken(E1, 13, 8))), each=come(E1, t, 13, color=dim))

    def ground(x):
        y, k = calm(t, 9, 1100, 0.2)(x)
        on = 1 / (1 + np.exp(-(x - lo + 30) / 24.0))
        a = 2 * np.pi * (x / 430.0 - (t - T[18]) * 1.25)
        h = (5 + 27 * tease) * soft(clamp((t - T[18] + 0.2) / 0.5))
        return y + on * h * np.sin(a), k + on * h * np.cos(a) * 2 * np.pi / 430.0
    E2.draw(c, MX, Y + 112, bend=ground, each=come(E2, t, 16, hue=lambda j: HOT if E2.word[j] == 2 and E2.ch[j] != "." else dim, more=more))


def four(c, t):
    """You looked! The colour of the word floods the picture, and the word looks back."""
    a, b = T[19] - 0.56, T[21] - 0.62
    if t <= a or t >= b + 1.25:
        return
    edge = mix(H + 130, -170, glide(seg(t, a, a + 0.98)))
    flood(c, HOT, edge, t, 52)
    u = t - T[20]
    blink = max(math.sin(math.pi * seg(t, T[20] + 0.62, T[20] + 0.86)), math.sin(math.pi * seg(t, T[20] - 0.10, T[20] + 0.14))) ** 1.5
    look = flow(t, (T[20] - 0.2, -1.0), (T[20] + 0.34, -0.9), (T[20] + 0.74, 0.55), (T[20] + 1.2, 0.35), (T[20] + 2.0, 0.9))
    ground = plus(calm(t, 12, 1000), knock(t, spoken(F, 19, 16)))

    def more(j, cx):
        return dict(sy=1 - 0.86 * blink) if j in (4, 5) else {}
    each = come(F, t, 19, color=PURE, pale=0xFFFFB9A6, more=more, far=96)
    near = 1 + 0.030 * max(0.0, t - T[19])
    F.draw(c, MX, Y + 32, bend=ground, each=each, near=near)
    for j in (4, 5):
        e = each(j, F.cx[j])
        if not e:
            continue
        h, k = ground(np.array([F.cx[j]]))
        r = 0.072 * F.size * near
        x, y = MX + (F.cx[j] + look * 15 + e["dx"] if "dx" in e else F.cx[j] + look * 15) * near, Y + 32 + (F.cy[j] + float(h[0]) + e["dy"] + 5) * near
        c.save()
        c.translate(x, y)
        c.scale(1, max(0.06, 1 - 0.94 * blink))
        c.drawRoundRect(skia.Rect.MakeLTRB(-r, -r * 1.12, r, r * 1.12), r * 0.92, r * 0.92, fill(PURE, e["a"]))
        c.restore()
    if t > b:
        flood(c, PAGE, mix(H + 130, -170, glide(seg(t, b, b + 1.05))), t + 0.3, 52)


def five(c, t):
    """See, I never told you what this is about. > No offer. > No big promise."""
    if T[21] - 0.4 < t < T[30] + 0.6:
        out_ = T[30] - 0.50
        G1.draw(c, MX, Y - 96, bend=plus(calm(t, 10, 1200), knock(t, spoken(G1, 21, 7))), each=come(G1, t, 21, out_))
        G2.draw(c, MX, Y + 92, bend=plus(calm(t, 10, 1200, 0.15), knock(t, spoken(G2, 26, 7))), each=come(G2, t, 26, out_ + 0.06))
    f = Front(t, T[32] - 0.66, T[34] + 0.36, MX - 860, MX + 900, roll, y=Y + H1.mid, wide=165, fat=19, high=36)
    if T[30] - 0.4 < t < T[34] + 0.9:
        with f.right(c):
            H1.draw(c, MX, Y, bend=plus(calm(t, 11, 1000), knock(t, spoken(H1, 30, 13))), each=come(H1, t, 30, far=92), squash=f.squash(MX) if f.on else None)
    if f.p > 0 and t < T[35] + 0.6:
        lo, hi = I1.spot(1)
        mid = (lo + hi) / 2
        big = math.sin(math.pi * seg(t, T[33] - 0.16, T[33] + 1.02)) ** 1.6

        def each(j, cx):
            s = big * 0.42
            e = dict(s=1 + s, dx=(cx - mid) * s, dy=14 * big) if I1.word[j] == 1 else dict(dx=(-1 if cx < mid else 1) * (hi - lo) / 2 * s)
            v = t - (T[35] - 0.52) - 0.012 * j
            if v > 0:
                q = away(clamp(v / 0.48))
                e["dy"], e["a"], e["rot"] = e.get("dy", 0) - 240 * q, 1 - soft(clamp((v - 0.12) / 0.30)), 6 * q
            return e
        with f.left(c):
            I1.draw(c, MX, f.y - I1.mid, bend=plus(calm(t, 11, 1100), knock(t, [(T[33], mid, 12)])), each=each, squash=f.squash(MX) if f.on else None)
    f.band(c)


_J = [(T[k] + 0.10, sum(J.spot(k - 35)) / 2) for k in (35, 38, 41, 44)]
GO = T[45] - 0.60  # the long wave runs out of the picture, and the next words come after it


def six(c, t):
    """And you still stayed, just to see how it ends. One long wave, the eye rides along."""
    if not T[35] - 0.4 < t < GO + 1.1:
        return
    x = flow(t, (T[35] - 0.5, _J[0][1] + 470), (_J[0][0] + 0.15, _J[0][1] + 590), _J[1], _J[2], (_J[3][0] + 0.05, _J[3][1] - 260), (GO + 0.1, _J[3][1] - 90))
    x += 2300 * away(seg(t, GO - 0.05, GO + 0.85))
    grow = soft(clamp((t - T[35] + 0.5) / 0.9))
    J.draw(c, MX - x, Y, bend=plus(sea(t, 88 * (0.35 + 0.65 * grow), 1750, 0.30, 0.0, 0.10)), each=come(J, t, 35, far=96))


def seven(c, t):
    """That's what a good brand does. It makes people want > one more second."""
    if T[45] - 0.4 < t < T[51] + 0.6:
        out_ = T[51] - 0.50
        K1.draw(c, MX, Y - 112, bend=plus(calm(t, 10, 1100), knock(t, spoken(K1, 45, 7))), each=come(K1, t, 45, out_, side=620))
        K2.draw(c, MX, Y + 112, bend=plus(calm(t, 10, 1100, 0.15), knock(t, spoken(K2, 47, 7))), each=come(K2, t, 47, out_ + 0.06, side=620))
    f = Front(t, T[55] - 0.44, T[57] + 0.46, MX - 920, MX + 920, roll, y=Y + L.mid, wide=165, fat=18, high=34)
    if T[51] - 0.4 < t < T[57] + 0.9:
        with f.right(c):
            L.draw(c, MX, Y, bend=plus(calm(t, 12, 1100), knock(t, spoken(L, 51, 8))), each=come(L, t, 51), squash=f.squash(MX) if f.on else None)
    # The second that one wants again and again: it multiplies until the whole picture is a sea of it.
    g = Front(t, T[58] - 0.58, T[59] + 0.42, MX - 900, MX + 920, roll, y=f.y, wide=165, fat=19, high=36)
    if f.p > 0 and t < T[59] + 0.9:
        y = f.y - M.mid
        for r in (3, -3, 2, -2, 1, -1):
            k = abs(r) - 1
            on = glide(seg(t, T[57] - 0.10 + 0.09 * k, T[57] + 0.92 + 0.09 * k)) * (1 - glide(seg(t, T[58] - 0.66 - 0.05 * k, T[58] + 0.16 - 0.05 * k)))
            if on <= 0.002:
                continue
            row = sea(t, 24 * on + 6, 1250, 0.55, 0.13 * r, 0.25)
            h = 0.12 + 0.88 * on
            MANY.draw(c, MX + (230 if r % 2 else -60) * (1 if r > 0 else -1) - 60 * (t - T[57]), y + 196 * r * on,
                      bend=row, squash=lambda x, h=h: (h, 0.0), color=tone(PAGE, (0, 0xFFBDBBB6, 0xFFD3D1CC, 0xFFE4E2DD)[abs(r)], soft(clamp(on * 1.6))))
        swing = plus(calm(t, 12, 1100), knock(t, [(T[57], sum(M.spot(2)) / 2, 13)]), sea(t, 15 * go(t, T[57], T[57] + 0.8, soft) * (1 - go(t, T[58] - 0.6, T[58], soft)), 1250, 0.55, 0.0, 0.25))
        with f.left(c), g.right(c):
            M.draw(c, MX, y, bend=swing, squash=(g if g.on else f).squash(MX) if f.on or g.on else None)
    f.band(c)
    if g.p > 0 and t < T[63] + 0.6:
        def each(j, cx):
            v = t - (T[63] - 0.46) - 0.010 * j
            q = away(clamp(v / 0.48)) if v > 0 else 0
            return dict(dy=-210 * q, a=1 - soft(clamp((v - 0.10) / 0.30)), rot=5 * q)
        up = glide(seg(t, T[60] - 0.50, T[60] + 0.55))
        with g.left(c):
            N_.draw(c, MX, g.y - N_.mid - 142 * up, bend=plus(calm(t, 12, 1100), knock(t, spoken(N_, 58, 12))), each=each, squash=g.squash(MX) if g.on else None)
    g.band(c)


SIDE, HIGH = 268, 498  # the icon and its middle
LENS = 2 * 160 * 1.12  # how long the short wave is when its two halves have met
SHUT = (LAST - 0.04, LAST + 0.78)  # the last words are drawn together
OPEN = (SECONDS - 1.10, SECONDS - 0.03)


def eight(c, t):
    """They felt that about yours. The words are drawn together into one short wave, and that is us."""
    if T[60] - 0.4 < t < SHUT[1]:
        up = go(t, LAST - 0.34, LAST + 0.50, glide)
        O1.draw(c, MX, Y + 116 - 246 * glide(seg(t, T[63] - 0.50, T[63] + 0.55)) - 30 * up, bend=plus(calm(t, 10, 1100), knock(t, spoken(O1, 60, 8))), each=come(O1, t, 60, LAST - 0.32))
        y = mix(Y + 122, HIGH - O2.mid, up)
        p = Pair(t, *SHUT, O2.width / 2 + 210, 0, lambda p: ease(p, 0.50, 0.0, 0.62, 0.90), MX, y + O2.mid, wide=160, fat=19, fade=(0.0, 0.0))
        with p.inside(c):
            O2.draw(c, MX, y, bend=plus(calm(t, 11 * (1 - p.p), 1100, 0.1), knock(t, spoken(O2, 63, 13))), each=come(O2, t, 63, far=92), squash=p.squash(MX) if p.on else None)
        if p.on:
            p.band(c)
    if SHUT[1] <= t <= OPEN[0]:
        sign(c, t)
    if t > OPEN[0]:
        p = Pair(t, *OPEN, 0, A.width / 2 + 230, lambda p: ease(p, 0.26, 0.20, 0.30, 1.0), MX, mix(HIGH, Y + A.mid, go(t, OPEN[0], OPEN[0] + 0.7, soft)), wide=160, fat=19, grow=(0.0, 0.0), fade=(0.0, 0.16))
        with p.inside(c):
            A.draw(c, MX, p.y - A.mid, bend=calm(t, 15), squash=p.squash(MX))
        p.band(c)


def sign(c, t):
    """The short wave opens into the MTC icon, and closes into a wave again."""
    a = ease(seg(t, SHUT[1], SHUT[1] + 0.95), 0.22, 0.24, 0.16, 1.0)
    z = ease(seg(t, OPEN[0] - 0.62, OPEN[0]), 0.55, 0.0, 0.80, 0.72)
    k = a * (1 - z)
    u = t - SHUT[1]
    bounce = 1 + 0.045 * math.exp(-4.0 * max(0, u - 0.25)) * math.sin(8.0 * max(0, u - 0.25)) + 0.028 * max(0.0, u)
    w, h = mix(LENS, SIDE * bounce, k), mix(38, SIDE * bounce, k ** 1.15)
    r = min(h / 2, mix(15, 0.27 * SIDE, k))
    rect = box(MX, HIGH, w, h)
    ink = 1 - soft(clamp((k - 0.17) / 0.34))
    if k > 0.17:
        icon(c, MX, HIGH, SIDE * bounce, t, rect=rect, r=r, mark=soft(clamp((k - 0.40) / 0.45)), shadow=0.5 * k)
    if ink > 0.001:
        # From the pointed shape of the wave to the round corners of the icon.
        u_ = np.linspace(-1, 1, 161)
        d = np.maximum(np.abs(u_) * w / 2 - (w / 2 - r), 0) / max(r, 1e-6)
        full = h / 2 - r + np.sqrt(np.maximum(1 - d * d, 0)) * r
        q = soft(clamp(k / 0.16))
        f = h / 2 * np.maximum(1 - u_**2, 0) ** 0.85 * (1 - q) + full * q
        path = skia.Path()
        path.addPoly([skia.Point(MX + a_ * w / 2, HIGH + b_) for a_, b_ in zip(u_.tolist(), (-f).tolist())] +
                     [skia.Point(MX + a_ * w / 2, HIGH + b_) for a_, b_ in zip(u_[::-1].tolist(), f[::-1].tolist())], True)
        c.drawPath(path, fill(TEXT, ink))

    def each(j, cx):
        v = t - (SHUT[1] + 0.30 + 0.030 * j)
        if v <= 0:
            return None
        o = t - (OPEN[0] - 0.56) - 0.012 * j
        q = away(clamp(o / 0.42)) if o > 0 else 0
        return dict(dy=46 * swell(v) - 70 * q, a=soft(clamp(v / 0.3)) * (1 - soft(clamp((o - 0.05) / 0.28))), rot=-5 * swell(v))
    P.draw(c, MX, HIGH + 272 + 5 * max(0, u), bend=sea(t, 5.5, 520, SLOW * 1.0, 0.0), each=each)


def draw(c, t):
    c.clear(PAGE)
    # The camera never rests: it comes nearer, goes back a little, and is where it began when the film begins again.
    near = flow(t, (0, 1.0), (T[4], 1.035), (T[7] + 0.3, 1.0), (T[10], 1.05), (T[12], 1.02), (T[18], 1.05), (T[19] + 0.4, 1.0), (T[24], 1.02), (T[29], 1.06),
                (T[31], 1.0), (T[34], 1.045), (T[35] + 0.2, 1.0), (T[44], 1.02), (T[46], 1.0), (T[50], 1.05), (T[53], 1.01), (T[56], 1.05), (T[57] + 0.5, 1.02), (T[59], 1.0), (T[62], 1.03),
                (T[64], 1.045), (LAST + 1.0, 1.0), (SECONDS, 1.0))
    with cam(c, near, MX, MY):
        one(c, t) if t < T[7] + 0.6 else None
        two(c, t)
        three(c, t)
        six(c, t)
        if t > T[45] - 0.5:
            seven(c, t)
        eight(c, t)
        if t < T[30] + 0.6 and t > T[19] - 0.7:
            four(c, t)
        if T[21] - 0.5 < t < T[35] + 0.6:
            five(c, t)
