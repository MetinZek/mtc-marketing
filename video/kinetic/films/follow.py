"""
"Follow the line": one glossy black line. It waves, it dances, it hides in a word, and it is always a part of what is said.

The words are plain. They stand on a wave: every letter comes up with it, and when the line lands in a word, the word
ripples. The line goes from letter to letter by melting into a wave (l, w, c, the stem of an i).

TRY = only the first seconds, as a loop: the movement as a sample.
"""
import math

import numpy as np
import skia

import wire
from kit import MX, MY, Voice, cam, clamp, ease, fade, flow, go, into, letter, mid, mix, out, seg, soft, tone

PAGE, TEXT, PALE = 0xFFF6F5F2, 0xFF17181B, 0xFFC4C2BD
V = Voice("follow")
SECONDS = 8.80
LEAST = 8

SIZE, BASE = 246, 622  # of the words, and the line they stand on
LEAD = 0.17  # a word is there when it is heard


# ---------- words

class Row:
    def __init__(self, text, size=SIZE, y=BASE, x=MX):
        self.l, self.size, self.y = mid(text), size, y
        self.x0 = self.l.at(x, size)
        self.x = [self.x0 + g.x * size for g in self.l.g]
        self.cx = [self.x0 + (g.x + g.cx) * size for g in self.l.g]

    def box(self, i):
        g, s = self.l.g[i], self.size
        return self.x[i] + g.box[0] * s, self.y + g.box[1] * s, self.x[i] + g.box[2] * s, self.y + g.box[3] * s

    def come(self, *starts, step=0.034):
        """When every letter comes: the words with the voice, the letters of a word one after the other."""
        made, k, n = [], 0, 0
        for g in self.l.g:
            if g.ch == " ":
                k, n = k + 1, 0
                made.append(9e9)
            else:
                made.append(starts[k] - LEAD + n * step)
                n += 1
        return made


def swell(u):
    """A letter comes up with the wave: from below, a little too high, and rests. 1 = below, 0 = at rest."""
    return math.exp(-5.4 * u) * math.cos(9.6 * u) if u > 0 else 1.0


def drop(x, t, hits):
    """The line lands in a word at (time, x, strength): a ripple runs out from there. Gives height and slope."""
    y = k = 0.0
    for at, x0, much in hits:
        d = abs(x - x0)
        u = t - at - d / 2300.0
        if 0 < u < 1.6:
            e = much * (1 - math.exp(-u / 0.045)) * math.exp(-u / 0.24) * math.exp(-d / 1100.0)
            y += e * math.sin(9.2 * u)
            k -= math.copysign(e * 9.2 * math.cos(9.2 * u) / 2300.0, x - x0)
    return y, k


def sea(x, t, high, long, speed):
    """A wave under the words that never rests."""
    f = 2 * math.pi * (x / long - t * speed)
    return high * math.sin(f), high * 2 * math.pi / long * math.cos(f)


def show(c, t, g, x, cx, y, size, come, gone, ground, lift=1.0):
    u, v = t - come, t - gone
    if u <= 0 or v >= 0.26:
        return
    a, s = clamp(u / 0.15), swell(u)
    dy, k = ground(cx)
    off = into(seg(v, 0, 0.26))
    dy += 62 * s * lift - 74 * off
    rot = math.degrees(math.atan(k)) * 0.9 - 9 * s * (1 if u > 0 else 0) * clamp(1 - u / 0.9) + 9 * off
    color = tone(tone(PALE, TEXT, clamp((u - 0.03) / 0.26)), PALE, clamp(v / 0.16))
    letter(c, g, x, y + dy, size, color, a * (1 - soft(seg(v, 0.03, 0.24))), rot=rot)


# ---------- the line from place to place

R1 = Row("Hey, keep your eyes", 176, 0)
R2 = Row("on this line.")
R3 = Row("It can wave")
R4 = Row("It can dance")
R5 = Row("It can even hide", 216)
R6 = Row("There it is!", 214, 0)
FAT = 15.6  # half the width of the line when it is a letter


def fitted(row, i, make, r=FAT, grow=2.0):
    x0, y0, x1, y1 = row.box(i)
    return make((x0 - grow, y0 - grow, x1 + grow, y1 + grow), r)


L_ = fitted(R2, 8, wire.letter_l)
W_ = fitted(R3, 7, wire.letter_w, grow=0.0).moved(dx=-6)
C_ = fitted(R4, 10, wire.letter_c, grow=0.0)
_b = R5.box(13)
I_ = wire.letter_l((_b[0], R5.y - 0.5470 * R5.size, _b[2], _b[3]), (_b[2] - _b[0]) / 2 * 0.90)

T_KEEP, T_ON, T_WAVE, T_DANCE = V("keep"), V("on"), V("wave"), V("dance")
T_HIDE, T_SEE, T_THERE, T_END = V("hide"), V("see"), V("there"), V("sometimes")
TO_L = (T_ON - 0.16, V("line") - 0.02)
TO_W = (V("it") - 0.16, T_WAVE + 0.06)
TO_C = (V("it", 1) - 0.18, T_DANCE + 0.06)
TO_I = (V("it", 2) - 0.14, T_HIDE + 0.04)
JUMP = (T_THERE - 0.26, T_THERE + 0.30)
HITS = [(TO_L[1] - 0.05, L_.x, 20), (TO_W[1] - 0.06, W_.x, 22), (TO_C[1] - 0.06, C_.x, 20), (TO_I[1] - 0.05, I_.x, 14)]
TURN = 7 / SECONDS  # waves a second: whole ones from the first picture to the last


def rope(t):
    """The line as it lies under the words, and as it is in the first and the last picture."""
    grow = go(t, 0.02, 0.74, soft) if t < 4 else 0.0
    L = mix(640, 1560, grow) if t < 4 else mix(1180, 640, go(t, SECONDS - 0.55, SECONDS - 0.02, soft))
    much = mix(23, 15, grow)
    return wire.straight(MX, mix(600, 672, grow) if t < 4 else mix(650, 600, go(t, SECONDS - 0.55, SECONDS - 0.02, soft)), L, mix(17, 15, grow)).waved(much, mix(1.25, 1.75, grow) if t < 4 else mix(1.6, 1.25, go(t, SECONDS - 0.55, SECONDS - 0.02, soft)), TURN * t)


def water(x, t, i=0):
    """What the words stand on: the sea that never rests, the ripples of every landing, and the steps of the dance."""
    dance = clamp((t - TO_C[1] + 0.1) / 0.3) * (1 - clamp((t - TO_I[0]) / 0.2))
    wave = clamp((t - TO_W[1] + 0.25) / 0.35) * (1 - clamp((t - TO_C[0]) / 0.3))
    a, b = drop(x, t, HITS), sea(x, t, 6 + 15 * wave, 900 - 260 * wave, 0.75)
    y, k = a[0] + b[0], a[1] + b[1]
    if dance:
        f = 2 * math.pi * 1.25 * (t - TO_C[1]) + math.pi * (i % 2)
        y -= 15 * dance * (1 + math.sin(f))
        k += 0.11 * dance * math.sin(f + 0.9)
    return y, k


def afloat(pose, t, i=0):
    """The line as a letter stands on the same water as the letters beside it."""
    y, k = water(pose.x, t, i)
    return pose.moved(dy=y).turned(math.degrees(math.atan(k)) * 0.9)


def melt(a, b, t, t0, t1, up=40, much=40, L=0.92):
    """From letter to letter: the one melts into a wave, the wave goes over and curls up into the other."""
    p = seg(t, t0, t1)
    if p <= 0 or p >= 1:
        return a if p <= 0 else b
    w = wire.straight((a.x + b.x) / 2, (a.y + b.y) / 2 - up, (a.L + b.L) / 2 * L, max(a.r, b.r) * 1.12).waved(much, 1.0, 0.5 + 1.1 * (t - t0))
    return a.to(w, soft(seg(p, 0, 0.58))).to(b, soft(seg(p, 0.36, 1.0)))


def the_line(t):
    """Where it is, how much it shines and how much of a shadow it has."""
    if t < TO_L[0]:
        return rope(t), 1.0, 1.0
    if t < TO_W[0]:
        p = ease(seg(t, *TO_L), 0.5, 0.0, 0.2, 1.0)
        u = t - TO_L[1] + 0.06
        q = rope(t).to(afloat(L_, t), p)
        if u > 0:  # it stands, and still swings a little
            q = q.turned(9 * math.exp(-4.2 * u) * math.sin(13 * u)).waved(7 * math.exp(-2.2 * u) + 3.0, 1.0, 1.3 * t)
        return q, 1.0, 1.0
    if t < TO_C[0]:
        hold = afloat(W_, t, 7).turned(7.5 * math.sin(7.4 * (t - TO_W[0]))).waved(6, 1.0, 1.25 * t)
        was = afloat(L_, t).waved(3.0, 1.0, 1.3 * t)
        return melt(was, hold, t, *TO_W, up=46), 1.0, 1.0
    if t < TO_I[0]:
        hold = afloat(C_, t, 10).turned(9 * math.sin(2 * math.pi * 1.25 * (t - TO_C[1]) + 0.4) * clamp((t - TO_C[0]) / 0.4))
        was = afloat(W_, t, 7).turned(7.5 * math.sin(7.4 * (t - TO_W[0]))).waved(6, 1.0, 1.25 * t)
        return melt(was, hold, t, *TO_C, up=96), 1.0, 1.0
    if t < JUMP[0]:
        was = afloat(C_, t, 10).turned(9 * math.sin(2 * math.pi * 1.25 * (t - TO_C[1]) + 0.4))
        q = melt(was, afloat(I_, t, 13), t, *TO_I, up=104)
        dark = soft(seg(t, TO_I[1] - 0.14, TO_I[1] + 0.10))
        # "See it?": for those who look closely it gives a wink.
        wink = math.sin(math.pi * seg(t, T_SEE + 0.06, T_SEE + 0.50))
        q = q.turned(7 * wink * math.sin(15 * (t - T_SEE)))
        return q, max(1 - dark, 0.55 * wink**2), 1 - dark
    p = ease(seg(t, *JUMP), 0.45, 0.0, 0.2, 1.0)
    found = go(t, JUMP[0], JUMP[0] + 0.16, soft)
    return afloat(I_, t, 13).to(rope(t), p), found, found


def under(pose, gap=30):
    """The line as the ground for words: height and slope at x."""
    p = pose.points()
    p = p[np.argsort(p[:, 0])]
    k = np.gradient(p[:, 1]) / np.maximum(np.gradient(p[:, 0]), 1e-3)

    def at(x):
        return float(np.interp(x, p[:, 0], p[:, 1])) - pose.r - gap, float(np.interp(x, p[:, 0], k))
    return at


# ---------- the picture

def draw(c, t):
    c.clear(PAGE)
    pose, shine, shadow = the_line(t)
    near = flow(t, (0, 1.0), (T_KEEP, 1.012), (T_ON, 1.03), (T_WAVE, 1.05), (T_DANCE, 1.05), (T_HIDE, 1.04), (T_THERE - 0.22, 1.16), (SECONDS - 0.1, 1.0), (SECONDS, 1.0))
    with cam(c, near, MX, MY + 20):
        # 1. The line lies under the words and carries them.
        if t < TO_L[1]:
            at = under(rope(t), 46)
            come = R1.come(V("hey"), T_KEEP, V("your"), V("eyes"))
            for i, g in enumerate(R1.l.g):
                show(c, t, g, R1.x[i], R1.cx[i], 0, R1.size, come[i], TO_L[0] - 0.15 + 0.014 * i, at)
        # 2. "on this line.": it stands up as the l.
        if TO_L[0] - 0.2 < t < TO_W[1] + 0.3:
            come = R2.come(T_ON + 0.10, V("this") + 0.04, V("line") + 0.04)
            for i, g in enumerate(R2.l.g):
                if i != 8:
                    show(c, t, g, R2.x[i], R2.cx[i], R2.y, R2.size, come[i], TO_W[0] - 0.12 + 0.00018 * (R2.cx[i] - R2.cx[0]), lambda x: water(x, t))
        # 3. to 5. "It can": stays, the line changes the word behind it.
        if TO_W[0] - 0.2 < t < JUMP[1] + 0.3:
            three(c, t)
        # 6. Found.
        if t > JUMP[0]:
            at = under(rope(t))
            come = R6.come(T_THERE + 0.20, V("it", 4) + 0.20, V("is") + 0.16)
            for i, g in enumerate(R6.l.g):
                show(c, t, g, R6.x[i], R6.cx[i], 0, R6.size, come[i], SECONDS - 0.50 + 0.016 * i, at)
        wire.tube(c, pose, t, shine=shine, shadow=shadow, color=(0.0070 + 0.0035 * shine, 0.0072 + 0.0033 * shine, 0.0090 + 0.0045 * shine))


def _dot():
    g = R5.l.g[13]
    p = skia.Path()
    p.addRect(skia.Rect.MakeLTRB(-1, -2, 2, -0.60))
    return skia.Op(g.path, p, skia.PathOp.kIntersect_PathOp)


DOT = _dot()
# Which letter of a word becomes which one of the next (the others leave or come).
TO_DANCE = {0: 0, 1: 1, 3: 3, 4: 4, 5: 5, 8: 8, 10: 11}
TO_HIDE = {0: 0, 1: 1, 3: 3, 4: 4, 5: 5, 7: 14, 11: 15}


def three(c, t):
    fly = [(TO_W, L_, W_), (TO_C, W_, C_), (TO_I, C_, I_)]
    pose = the_line(t)[0]

    def ground(x, i=0):
        y, k = water(x, t, i)
        for (t0, t1), _, _ in fly:  # what it flies over makes room
            m = math.sin(math.pi * seg(t, t0, t1)) ** 2
            if m:
                y += 46 * m * math.exp(-(((x - pose.x) / 120) ** 2))
        return y, k

    c3 = R3.come(V("it") + 0.14, V("can") + 0.14, T_WAVE + 0.06)
    c4 = R4.come(0, 0, T_DANCE + 0.02)
    c5 = R5.come(0, 0, V("even"), T_HIDE + 0.02)
    gone = JUMP[0] - 0.06
    back3, back4 = {b: a for a, b in TO_DANCE.items()}, {b: a for a, b in TO_HIDE.items()}
    if t < TO_C[1] + 0.3:
        for i, g in enumerate(R3.l.g):
            if i != 7 and i not in TO_DANCE:
                show(c, t, g, R3.x[i], R3.cx[i], R3.y, R3.size, c3[i], TO_C[0] + 0.10 + 0.0003 * (R3.cx[i] - W_.x), lambda x, i=i: ground(x, i))
    for i, g in enumerate(R4.l.g):
        if i == 10 or g.ch == " ":
            continue
        x, cx, size, come, go_ = R4.x[i], R4.cx[i], R4.size, c4[i], 99.0
        if i in back3:  # it was there before
            j, p = back3[i], ease(seg(t, TO_C[0] + 0.00010 * (R4.cx[i] - 300), TO_C[1] + 0.04), 0.5, 0, 0.2, 1)
            x, cx, come = mix(R3.x[j], x, p), mix(R3.cx[j], cx, p), c3[j]
        if i in TO_HIDE:
            j, p = TO_HIDE[i], ease(seg(t, TO_I[0] + 0.00006 * (R4.cx[i] - 300), TO_I[1] + 0.02), 0.5, 0, 0.2, 1)
            x, cx, size = mix(x, R5.x[j], p), mix(cx, R5.cx[j], p), mix(size, R5.size, p)
            go_ = gone + 0.00012 * (R5.cx[j] - R5.cx[0])
        else:
            go_ = TO_I[0] + 0.02 + 0.014 * (i - 7)
        show(c, t, g, x, cx, R4.y, size, come, go_, lambda x, i=i: ground(x, i))
    if t > TO_I[0] - 0.2:
        for i, g in enumerate(R5.l.g):
            if i in back4 or g.ch == " ":
                continue
            go_ = gone + 0.00012 * (R5.cx[i] - R5.cx[0])
            if i != 13:
                show(c, t, g, R5.x[i], R5.cx[i], R5.y, R5.size, c5[i], go_, lambda x, i=i: ground(x, i))
            else:
                show(c, t, _Dot, R5.x[i], R5.cx[i], R5.y, R5.size, c5[i] + 0.05, go_, lambda x, i=i: ground(x, i))


class _Dot:
    ch, path = "i", DOT
    b = DOT.computeTightBounds()
    cx, cy = (b.left() + b.right()) / 2, (b.top() + b.bottom()) / 2
