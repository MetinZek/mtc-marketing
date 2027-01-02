"""
"Quick test": a film that makes the one who watches it feel clever.

One long studio in the sun, and the camera goes past four small tests that everybody passes: letters in the wrong order,
pieces that are a word from one place, dominoes, and a wall in which one tile is a little off. While the wall turns round,
one tile is blue behind, for a moment: that is the detail to find. At the end it stays, and is our icon.

The world is 3D (blender/quick.py) and is rendered once, with guessed times for the words (voice/quick.story.json).
blender/between.py makes every picture of the film out of it, at the moment the real voice says so. Here the words are
written on top, flat, each at its second (T[i]).
"""
import math

import numpy as np
import skia

from cloth import Cloth
from kit import H, HERE, MX, W, Voice, clamp, ease, seg, soft, tone

INKY, PALE, BLUE = 0xFF2B211A, 0xFF9A8069, 0xFF1478E0
V = Voice("quick")
T = [w[1] for w in V.said]
LAST = V.said[-1][2]
SECONDS = math.ceil((LAST + 3.2) * 30) / 30
LEAST, MOST = 6, 16
NOW = 0.0
SHOTS = HERE / "out/quick3d"
_shot = [None, None]


def room(c):
    k = min(round(NOW * 60), round(SECONDS * 60) - 1)
    if _shot[0] != k:
        _shot[:] = [k, skia.Image.open(str(SHOTS / f"{k:05d}.jpg"))]
    im = _shot[1]
    c.drawImageRect(im, skia.Rect.MakeWH(im.width(), im.height()), skia.Rect.MakeWH(W, H), skia.SamplingOptions(skia.CubicResampler.Mitchell()))


def swell(u):
    return math.exp(-5.2 * u) * math.cos(6.0 * u)


def line(c, l, x, y, t, k, gone, far=46.0, way=1.0, step=0.016, lead=0.14, more=None, color=INKY, off=-1.0, by="letter"):
    """A line whose word 0 is word k of the voice. It comes with a small swing, and leaves faster than it came."""
    if t < T[k] - lead - 0.1 or t > gone + 0.5:
        return

    def each(j, cx):
        u = t - (T[k + l.word[j]] - lead + (step * l.nth(j) if by == "letter" else 0))
        if u <= 0:
            return None
        e = dict(dy=far * swell(u) * way, a=soft(clamp(u / 0.20)), color=tone(PALE, color, soft(clamp(u / 0.34))))
        if more:
            e.update(more(j, cx, e, t) or {})
        v = t - gone - 0.004 * j
        if v > 0:
            p = clamp(v / 0.30)
            e["dy"] = e.get("dy", 0) + off * 70 * p * p
            e["a"] *= 1 - soft(clamp(v / 0.24))
        return e
    l.draw(c, x, y, each=each, color=color)


def left(l, x):
    """Where the middle of a line is that begins at x."""
    return x + l.width / 2


Q = Cloth("Quick test.", 208)
EVEN = Cloth("even with the letters in the worng place.", 68)
MESS = Cloth("Most people see a mess here.", 84)
NOT = Cloth("Not", 124)
K1, K2 = Cloth("You know what", 98), Cloth("happens next.", 98)
FOUND = Cloth("And you’ve already found the one that’s off.", 78)
NOBODY = Cloth("Nobody taught you that.", 84)
GOT = Cloth("You’ve just got the eye.", 84)
LOOK = Cloth("So look at your own brand the same way.", 78)
ALREADY = Cloth("You already know what to change.", 84)
SITE = Cloth("mtcmarketing.co", 62, 520, -0.02)


def of(l, word):
    return [j for j in range(l.n) if l.word[j] == word]


def swap(j, cx, e, t):
    """worng > wrong: two letters change places, once."""
    o, r = of(EVEN, 6)[1:3]
    if j not in (o, r):
        return
    p = ease(seg(t, T[12] + 0.16, T[12] + 0.62), 0.45, 0, 0.35, 1)
    a, b = EVEN.pts[o], EVEN.pts[r]
    gap = b[:, 0].min() - a[:, 0].max()
    d = (b[:, 0].max() - b[:, 0].min() + gap) if j == o else -(a[:, 0].max() - a[:, 0].min() + gap)
    return dict(dx=d * p, dy=e["dy"] + (-58 if j == r else 16) * math.sin(math.pi * p))


def jumble(j, cx, e, t):
    """The word mess cannot stand still."""
    if MESS.word[j] != 4:
        return
    n = MESS.nth(j)
    u = t - T[18]
    a = soft(clamp((u + 0.05) / 0.25))
    return dict(rot=a * (11 * math.sin(7.5 * t + 2.1 * n)), dy=e["dy"] + a * 7 * math.sin(6.3 * t + 1.7 * n))


def topple(j, cx, e, t):
    """next. leans over like the dominoes, one letter after the other, and stands up again."""
    if K2.word[j] != 1:
        return
    u = t - T[26] - 0.10 - 0.055 * K2.nth(j)
    return dict(rot=17 * math.sin(math.pi * clamp(u / 0.5)) ** 2 if u > 0 else 0)


def crooked(j, cx, e, t):
    """off. hangs as the tile does, and clicks into place with it."""
    if FOUND.word[j] != 7:
        return
    u = t - T[34] - 0.04
    g = 1.0 if u <= 0 else math.exp(-9 * u) * math.cos(11 * u)
    a, b = FOUND.spot(7)
    r = math.radians(11 * g)
    x, y = FOUND.cx[j] - (a + b) / 2, FOUND.cy[j] + 24
    return dict(rot=11 * g, dx=x * math.cos(r) - y * math.sin(r) - x, dy=e["dy"] + x * math.sin(r) + y * math.cos(r) - y)


def blue(j, cx, e, t):
    """change. takes the colour of the tile while it turns."""
    if ALREADY.word[j] == 5:
        return dict(color=tone(e["color"], BLUE, soft(clamp((t - T[58] - 0.10 - 0.03 * ALREADY.nth(j)) / 0.25))))


def draw(c, t):
    room(c)
    low = 992
    line(c, Q, MX, 372, t, 0, T[2] - 0.42, far=120, step=0.030, lead=0.20, off=-2.6)
    line(c, EVEN, MX, 1008, t, 6, T[13] + 0.50, more=swap)
    line(c, MESS, left(MESS, 110), low, t, 14, T[20] - 0.42, more=jumble)
    line(c, NOT, left(NOT, 300), 178, t, 20, T[22] - 0.46, far=70, way=-1)
    line(c, K1, left(K1, 112), 196, t, 22, T[26] + 1.15)
    line(c, K2, left(K2, 110), 304, t, 25, T[26] + 1.19, more=topple)
    line(c, FOUND, MX, low, t, 27, T[35] - 0.42, more=crooked)
    line(c, NOBODY, W - 110 - NOBODY.width / 2, low, t, 35, T[39] - 0.36)
    line(c, GOT, W - 110 - GOT.width / 2, low, t, 39, T[44] - 0.42)
    line(c, LOOK, MX, low, t, 44, T[53] - 0.36)
    line(c, ALREADY, MX, low, t, 53, LAST + 0.05, more=blue, off=1.0)
    s = LAST + 1.15
    if t > s:
        def each(j, cx):
            u = t - s - 0.022 * j
            return None if u <= 0 else dict(dy=30 * swell(u), a=soft(clamp(u / 0.3)), color=tone(PALE, INKY, soft(clamp(u / 0.4))))
        SITE.draw(c, MX, 812, each=each)
