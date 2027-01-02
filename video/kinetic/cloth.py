"""
Text that is a wave itself. The outlines of the letters are taken apart into many small points, and every point moves:
the letters bend like a flag, lie on a curve, are pressed flat into a thin band and grow out of it as another sentence.

    l = Cloth("don't read this.", 210)
    l.draw(c, MX, MY, bend=sea(t, 18, 900, 0.7))

bend(x) gives height and slope of the ground at x (pixels from the middle of the text). front() is the change from one
sentence to the next: a short, thick wave runs through, flattens the old letters and leaves the new ones behind it.
"""
import math

import numpy as np
import skia

from kit import clamp, fill, fontline, soft

STEP = 0.030  # em between two points of an outline


def _outline(path, step=STEP):
    """The contours of a letter as dense rings of points, in em."""
    rings, now = [], []
    it = skia.Path.Iter(path, True)
    while True:
        verb, p = it.next()
        if verb == skia.Path.kDone_Verb:
            break
        p = [(q.x(), q.y()) for q in p]
        if verb == skia.Path.kMove_Verb:
            now = [p[0]]
        elif verb == skia.Path.kClose_Verb:
            if len(now) > 2:
                rings.append(np.array(now, np.float64))
            now = []
        else:
            q = np.array(p)
            long = np.hypot(*np.diff(q, axis=0).T).sum()
            n = max(1, int(math.ceil(long / step)))
            u = (np.arange(1, n + 1) / n)[:, None]
            if verb == skia.Path.kLine_Verb:
                e = q[0] + (q[1] - q[0]) * u
            elif verb == skia.Path.kCubic_Verb:
                e = (1 - u) ** 3 * q[0] + 3 * (1 - u) ** 2 * u * q[1] + 3 * (1 - u) * u * u * q[2] + u**3 * q[3]
            else:
                e = (1 - u) ** 2 * q[0] + 2 * (1 - u) * u * q[1] + u * u * q[2]
            now.extend(map(tuple, e))
    return rings


_RINGS = {}


class Cloth:
    def __init__(self, text, size, wght=560, track=-0.04, step=STEP):
        self.text, self.size = text, size
        self.l = l = fontline(text, wght, track)
        self.width = l.width * size
        x0 = -size * (l.left + l.width / 2)
        self.i, self.word, self.cx, self.cy, self.pts, self.cuts, self.ch = [], [], [], [], [], [], []
        k = 0
        for i, g in enumerate(l.g):
            if g.ch == " ":
                k += 1
                continue
            key = (id(g.path), step)
            if key not in _RINGS:
                _RINGS[key] = (_outline(g.path, step), g.path)
            rings = _RINGS[key][0]
            if not rings:
                continue
            p = np.concatenate(rings) * size + [x0 + g.x * size, 0]
            self.pts.append(p)
            self.cuts.append(np.cumsum([0] + [len(r) for r in rings]))
            self.i.append(i), self.word.append(k), self.ch.append(g.ch)
            self.cx.append(x0 + (g.x + g.cx) * size), self.cy.append(g.cy * size)
        self.n = len(self.pts)
        self.mid = -0.27 * size  # the middle of the small letters, where a band lies

    def spot(self, word):
        """Where a word lies: left and right end, from the middle of the text."""
        k = [j for j in range(self.n) if self.word[j] == word]
        return min(self.pts[j][:, 0].min() for j in k), max(self.pts[j][:, 0].max() for j in k)

    def nth(self, j):
        """Which letter of its word a letter is."""
        return sum(1 for m in range(j) if self.word[m] == self.word[j])

    def draw(self, c, x, y, bend=None, each=None, squash=None, color=0xFF17181B, a=1.0, upright=0.0, only=None, near=1.0):
        """each(j, cx) -> None (not there) or dict(dx, dy, s, sx, sy, rot, a, color) for one letter; melt=(how high, phase):
        the letter itself bends like a small flag; shader, light: what fills it, and how much of that is seen.
        squash(x) -> (how high, height of the band there). upright: 1 = letters keep standing straight on a slope."""
        for j in range(self.n):
            if only is not None and j not in only:
                continue
            e = each(j, self.cx[j]) if each else {}
            if e is None or e.get("a", 1) * a <= 0.004:
                continue
            p = self.pts[j]
            cx, cy = self.cx[j], e.get("cy", self.cy[j])
            if "melt" in e and e["melt"][0]:
                m, ph = e["melt"]
                v = (p[:, 0] - cx) / self.size
                p = np.stack([p[:, 0], p[:, 1] + m * self.size * np.sin(2 * np.pi * 1.05 * v + ph)], 1)
            sx, sy, rot = e.get("s", 1) * e.get("sx", 1), e.get("s", 1) * e.get("sy", 1), e.get("rot", 0)
            if sx != 1 or sy != 1 or rot:
                q = (p - [cx, cy]) * [sx, sy]
                if rot:
                    r = math.radians(rot)
                    q = q @ np.array([[math.cos(r), math.sin(r)], [-math.sin(r), math.cos(r)]])
                p = q + [cx, cy]
            p = p + [e.get("dx", 0), e.get("dy", 0)]
            if squash is not None:
                h, yy = squash(p[:, 0])
                p = np.stack([p[:, 0], self.mid + (p[:, 1] - self.mid) * h + yy], 1)
            if bend is not None:
                h, k = bend(p[:, 0])
                th = np.arctan(k) * (1 - upright)
                p = np.stack([p[:, 0] - p[:, 1] * np.sin(th), h + p[:, 1] * np.cos(th)], 1)
            p = p * near + [x, y]
            if p[:, 0].max() < -20 or p[:, 0].min() > 1940 or p[:, 1].max() < -20 or p[:, 1].min() > 1100:
                continue
            path = skia.Path()
            cut = self.cuts[j]
            pl = [skia.Point(*q) for q in p.tolist()]
            for m in range(len(cut) - 1):
                path.addPoly(pl[cut[m] : cut[m + 1]], True)
            light = e.get("light", 1) if e.get("shader") is not None else 0
            if light < 0.999:
                c.drawPath(path, fill(e.get("color", color), e.get("a", 1) * a))
            if light > 0.001:
                c.drawPath(path, fill(0xFFFFFFFF, e.get("a", 1) * a * light, shader=e["shader"]))


# ---------- grounds

def sea(t, high, long, speed, phase=0.0, second=0.35):
    """A wave that never rests; a smaller, shorter one runs over it, so it never looks like a machine."""
    def at(x):
        a = 2 * np.pi * (x / long - t * speed + phase)
        b = 2 * np.pi * (x / (long * 0.53) - t * speed * 2 + phase * 2 + 0.2)
        y = high * (np.sin(a) + second * np.sin(b))
        k = high * 2 * np.pi * (np.cos(a) / long + second * np.cos(b) / (long * 0.53))
        return y, k
    return at


def plus(*grounds):
    grounds = [g for g in grounds if g is not None]

    def at(x):
        y, k = 0.0, 0.0
        for g in grounds:
            a, b = g(x)
            y, k = y + a, k + b
        return y, k
    return at


def knock(t, hits):
    """Something lands at (time, x, strength): a ripple runs out from there to both sides and dies away."""
    def at(x):
        x = np.asarray(x, float)
        y, k = np.zeros_like(x), np.zeros_like(x)
        for t0, x0, much in hits:
            d = x - x0
            s = np.sqrt(d * d + 900) - 30  # round at the middle, no kink
            u = t - t0 - s / 2400.0
            on = (u > 0) & (u < 1.5)
            if not on.any():
                continue
            v = np.where(on, u, 0)
            e = much * (1 - np.exp(-v / 0.06)) * np.exp(-v / 0.22) * np.exp(-s / 1000.0) * on
            y -= e * np.sin(8.4 * v)
            k += e * 8.4 * np.cos(8.4 * v) / 2400.0 * d / np.sqrt(d * d + 900)
        return y, k
    return at


def hang(much, wide):
    """A rope that hangs: lowest in the middle."""
    def at(x):
        u = np.clip(x / wide, -1.2, 1.2)
        return much * (1 - u * u), -2 * much * u / wide
    return at


# ---------- from one sentence to the next

class Front:
    """A short thick wave that runs through a line of text from xa to xb (pixels on the picture) between t0 and t1."""

    def __init__(self, t, t0, t1, xa, xb, how, y=0.0, wide=150.0, fat=17.0, high=34.0):
        self.p = p = clamp((t - t0) / (t1 - t0))
        self.x = xa + (xb - xa) * how(p)
        self.on = 0 < p < 1
        self.t, self.y, self.wide, self.fat, self.high = t, y, wide, fat, high
        # It grows out of the first letters and is used up by the last ones.
        self.much = soft(clamp(p / 0.16)) * soft(clamp((1 - p) / 0.14))

    def _env(self, x, k=1.0):
        return np.exp(-(((x - self.x) / (self.wide * k)) ** 2))

    def curve(self, x):
        return self.high * self.much * self._env(x, 1.5) * np.sin((x - self.x) / (self.wide * 0.50) - self.t * 7.0)

    def squash(self, at):
        """squash for a text that is drawn around x = at."""
        def f(x):
            x = x + at
            d = np.clip((np.abs(x - self.x) / self.wide - 0.62) / 1.55, 0, 1)
            d = d * d * d * (d * (6 * d - 15) + 10)
            return 1 - 0.970 * self.much * (1 - d), self.curve(x)
        return f

    def band(self, c, color=0xFF17181B):
        if not self.on or self.much <= 0.01:
            return
        u = np.linspace(-1, 1, 90)
        w = self.wide * (0.50 + 0.62 * self.much)
        x = self.x + u * w
        y = self.y + self.curve(x)
        k = np.gradient(y, x)
        f = self.fat * self.much * np.maximum(1 - u**2, 0) ** 0.85
        n = np.stack([-k, np.ones_like(k)], 1) / np.sqrt(1 + k * k)[:, None]
        m = np.stack([x, y], 1)
        ring = np.concatenate([m - n * f[:, None], (m + n * f[:, None])[::-1]])
        path = skia.Path()
        path.addPoly([skia.Point(*q) for q in ring.tolist()], True)
        c.drawPath(path, fill(color))

    def left(self, c):
        """Everything drawn in here is only seen behind the wave (left of it)."""
        return _side(c, -4000, self.x)

    def right(self, c):
        return _side(c, self.x, 8000)


class _side:
    def __init__(self, c, a, b):
        self.c, self.r = c, skia.Rect.MakeLTRB(a, -4000, b, 6000)

    def __enter__(self):
        self.c.save()
        self.c.clipRect(self.r, skia.ClipOp.kIntersect, True)

    def __exit__(self, *_):
        self.c.restore()


def flood(c, color, edge, t, high=46.0, top=True, w=1920, h=1080):
    """A colour that comes up from below with a waving edge (top=False: what is above the edge)."""
    x = np.linspace(-20, w + 20, 130)
    y = edge + high * (np.sin(2 * np.pi * (x / 1150.0 - t * 1.25)) + 0.4 * np.sin(2 * np.pi * (x / 560.0 + t * 1.7)))
    far = h + 400 if top else -400
    path = skia.Path()
    path.addPoly([skia.Point(*q) for q in [(-20, far), *zip(x.tolist(), y.tolist()), (w + 20, far)]], True)
    c.drawPath(path, fill(color))
    return path


class Pair:
    """Two such waves at once, mirrored: they eat a text from both ends and meet in the middle, or open one from there."""

    def __init__(self, t, t0, t1, ra, rb, how, x, y, wide=150.0, fat=17.0, high=26.0, grow=(0.14, 0.0), fade=(0.0, 0.14)):
        self.p = p = clamp((t - t0) / (t1 - t0))
        self.r, self.x, self.y = ra + (rb - ra) * how(p), x, y
        self.on = 0 < p < 1
        a = soft(clamp(p / grow[0])) if grow[0] else 1.0
        b = soft(clamp((1 - p) / fade[1])) if fade[1] else 1.0
        self.much, self.t, self.wide, self.fat = a * b, t, wide, fat
        self.high = high * min(1.0, self.r / 320.0)  # calm where they meet

    def curve(self, x):
        d = (np.abs(x - self.x) - self.r) / self.wide
        return self.high * self.much * np.exp(-((d / 1.5) ** 2)) * np.sin(d * 2.0 - self.t * 7.0)

    def squash(self, at):
        def f(x):
            x = x + at
            d = np.clip((np.abs(np.abs(x - self.x) - self.r) / self.wide - 0.62) / 1.55, 0, 1)
            d = d * d * d * (d * (6 * d - 15) + 10)
            return 1 - 0.970 * self.much * (1 - d), self.curve(x)
        return f

    def inside(self, c):
        return _side(c, self.x - self.r, self.x + self.r)

    def band(self, c, color=0xFF17181B):
        if self.much <= 0.01:
            return
        w = self.wide * (0.50 + 0.62 * self.much)
        x = np.linspace(self.x - self.r - w, self.x + self.r + w, 260)
        d = (np.abs(x - self.x) - self.r) / w
        f = self.fat * self.much * np.maximum(1 - np.minimum(np.abs(d), 1) ** 2, 0) ** 0.85
        if self.r < w:  # the two become one
            f = np.maximum(f, self.fat * self.much * np.where(np.abs(x - self.x) < self.r, 1, 0) * (1 - (self.r / w) ** 2) ** 0.85)
        y = self.y + self.curve(x)
        ring = np.concatenate([np.stack([x, y - f], 1), np.stack([x, y + f], 1)[::-1]])
        path = skia.Path()
        path.addPoly([skia.Point(*q) for q in ring.tolist()], True)
        c.drawPath(path, fill(color))
