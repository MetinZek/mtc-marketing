"""
One line that bends like a wire: it waves, lies under words, stands up as an l, becomes a w or a c.

A pose is not a list of points but how the line turns along its way (theta), how long it is and where its middle
lies. Between two poses these are mixed, so the line bends over smoothly and never shrinks or crosses itself the way
mixed points do. A wave is only a little more turning that travels along it: pose.waved(...).

tube() draws it as a round, glossy body: a strip with a small picture on it, made of what a studio reflects in it.
"""
import math

import numpy as np
import skia

from kit import fill, line

N = 200
S = np.linspace(0, 1, N)
ROUND = 9  # points of each round end


def supple(th, much):
    """Takes the corners out of a line while it is on its way from one pose to another."""
    k = much * N
    if k < 0.6:
        return th
    h = int(k * 2.6) + 1
    g = np.exp(-((np.arange(-h, h + 1) / k) ** 2) / 2)
    return np.convolve(np.pad(th, h, "edge"), g / g.sum(), "valid")


class Pose:
    __slots__ = ("th", "L", "x", "y", "r")

    def __init__(self, th, L, x, y, r):
        self.th, self.L, self.x, self.y, self.r = th, L, x, y, r

    def to(self, other, p):
        """This pose on its way to another one. p may be a number, or one for every point: then one end goes first."""
        q = float(np.mean(p))
        return Pose(supple(self.th + (other.th - self.th) * p, 0.075 * 4 * q * (1 - q)), *(a + (b - a) * q for a, b in
                    ((self.L, other.L), (self.x, other.x), (self.y, other.y), (self.r, other.r))))

    def waved(self, much, count, phase, ends=0.0):
        """much: degrees of turning, count: waves on the line, phase: how far they have travelled."""
        k = much * math.pi / 180 * np.cos(2 * np.pi * (count * S - phase))
        if ends:
            k = k * (1 - ends * np.abs(2 * S - 1) ** 2)
        return Pose(self.th + k, self.L, self.x, self.y, self.r)

    def turned(self, deg):
        return Pose(self.th + deg * math.pi / 180, self.L, self.x, self.y, self.r)

    def moved(self, dx=0.0, dy=0.0, r=1.0, L=1.0):
        return Pose(self.th, self.L * L, self.x + dx, self.y + dy, self.r * r)

    def points(self):
        d = np.stack([np.cos(self.th), np.sin(self.th)], 1) * (self.L / (N - 1))
        p = np.concatenate([[[0.0, 0.0]], np.cumsum((d[1:] + d[:-1]) / 2, 0)])
        lo, hi = p.min(0), p.max(0)
        return p - (lo + hi) / 2 + [self.x, self.y]


def straight(x, y, L, r, deg=0.0):
    return Pose(np.full(N, deg * math.pi / 180), L, x, y, r)


def shaped(points, box, r, smooth=0.0, turns=0):
    """A pose from a drawing (corner points or a dense curve), fitted into box = (x0, y0, x1, y1), the line's body included."""
    p = np.asarray(points, float)
    w = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    u = np.linspace(0, w[-1], N * 4)
    p = np.stack([np.interp(u, w, p[:, k]) for k in (0, 1)], 1)
    x0, y0, x1, y1 = box
    for _ in range(3):
        if smooth:
            g = np.arange(-4 * N, 4 * N + 1) / (4 * N * smooth)
            g = np.exp(-g * g / 2)
            keep = np.abs(np.arange(-4 * N, 4 * N + 1)) < 4 * N * smooth * 3.5
            g = g[keep] / g[keep].sum()
            d = np.diff(p, axis=0)
            h = len(g) // 2
            d = np.stack([np.convolve(np.pad(d[:, k], h, "edge"), g, "valid") for k in (0, 1)], 1)
            p = np.concatenate([[p[0]], p[0] + np.cumsum(d, 0)])
            smooth = 0
        lo, hi = p.min(0), p.max(0)
        p = (p - lo) / np.maximum(hi - lo, 1e-6) * [x1 - x0 - 2 * r, y1 - y0 - 2 * r] + [x0 + r, y0 + r]
    w = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    u = np.linspace(0, w[-1], N)
    p = np.stack([np.interp(u, w, p[:, k]) for k in (0, 1)], 1)
    d = np.gradient(p, axis=0)
    th = np.unwrap(np.arctan2(d[:, 1], d[:, 0])) + turns * 2 * math.pi
    return Pose(th, w[-1], (x0 + x1) / 2, (y0 + y1) / 2, r)


def letter_w(box, r):
    return shaped([(0, 0), (0.25, 1), (0.5, 0.04), (0.75, 1), (1, 0)], box, r, smooth=0.042)


def letter_c(box, r):
    a = np.radians(np.linspace(47, 313, 300))  # from the lower end, over the left side, to the upper one
    return shaped(np.stack([np.cos(a), np.sin(a)], 1), box, r, turns=-1)


def letter_l(box, r):
    return shaped([(0, 1), (0, 0)], box, r)


# ---------- its body

SHEEN = np.array([(255, 190, 140), (255, 132, 148), (176, 140, 255), (120, 176, 255), (210, 226, 236), (255, 190, 140)], float) / 255
M = 25
U = np.linspace(-1, 1, M)


def _sheen(a):
    k = (a % 1.0) * (len(SHEEN) - 1)
    i = k.astype(int)
    f = (k - i)[..., None]
    f = f * f * (3 - 2 * f)
    return SHEEN[i] * (1 - f) + SHEEN[np.minimum(i + 1, len(SHEEN) - 1)] * f


def _bump(x, at, wide):
    return np.exp(-(((x - at) / wide) ** 2))


def tube(c, pose, t, a=1.0, shine=1.0, shadow=1.0, color=(0.0105, 0.0105, 0.0135), glow=None):
    """color: of the body, linear 0..1. glow: (r, g, b, how much), a colour the body takes on."""
    p, r = pose.points(), pose.r
    d = np.gradient(p, axis=0)
    d /= np.maximum(np.hypot(*d.T)[:, None], 1e-9)
    # Round ends: the line goes on for its own radius, growing thinner like a ball does.
    k = np.linspace(math.pi / 2, 0, ROUND + 1)[:-1]
    p = np.concatenate([p[0] - d[0] * (r * np.sin(k))[:, None], p, p[-1] + d[-1] * (r * np.sin(k[::-1]))[:, None]])
    wide = np.concatenate([np.cos(k), np.ones(N), np.cos(k[::-1])])
    lean = np.concatenate([-np.sin(k), np.zeros(N), np.sin(k[::-1])])
    d = np.concatenate([np.repeat(d[:1], ROUND, 0), d, np.repeat(d[-1:], ROUND, 0)])
    n = np.stack([-d[:, 1], d[:, 0]], 1)

    path = skia.Path()
    path.addPoly([skia.Point(*q) for q in p[ROUND:-ROUND].tolist()], False)
    if shadow:
        c.save()
        c.translate(0, r * 1.15)
        c.drawPath(path, line(0xFF1A1420, r * 1.7, 0.17 * shadow * a, blur=r * 0.75))
        c.restore()
    body = np.array(color)
    if glow:
        body = body * (1 - glow[3]) + np.array(glow[:3]) * glow[3]
    edge = (np.clip(body * 0.9, 0, 1) ** (1 / 2.2) * 255).astype(int)
    c.drawPath(path, line(0xFF000000 | int(edge[0]) << 16 | int(edge[1]) << 8 | int(edge[2]), r * 2, a))

    # What the body looks at: n3 is where its skin points, out is where the eye's ray goes from there.
    u = U[None, :]
    z = np.sqrt(np.maximum(1 - u * u, 0)) * np.cos(np.arcsin(lean))[:, None]
    nx = n[:, :1] * u * wide[:, None] + d[:, :1] * lean[:, None]
    ny = n[:, 1:] * u * wide[:, None] + d[:, 1:] * lean[:, None]
    ox, oy = 2 * z * nx, 2 * z * ny
    along = p[:, :1]
    # A wide soft light above, a narrow one from the left, and the white page that shines up from below.
    drift = 0.16 * np.sin(along / 260.0 + t * 1.7)
    above = _bump(oy, -0.66 + drift, 0.20) * (0.72 + 0.28 * np.sin(along / 190.0 - t * 2.3))
    left = _bump(ox, -0.84, 0.12) * 0.55
    page = np.clip(ny, 0, 1) ** 4 * 0.11
    hue = _sheen(np.broadcast_to(along / 900.0 + 0.35 * ox - 0.10 * t, ox.shape))
    light = (above * 0.95)[..., None] * (0.35 + 0.65 * hue) + (left * 0.6)[..., None] * hue + page[..., None] * 0.8
    round_ = (0.55 + 0.45 * z)[..., None]
    rgb = body * round_ * (1 + 0.6 * (glow[3] if glow else 0)) + light * shine
    rim = np.clip((1 - np.abs(u)) / 0.10, 0, 1)[..., None]
    rgb = rgb * rim + body * 0.9 * (1 - rim)
    im = np.ones((len(p), M, 4), np.uint8) * 255
    im[..., :3] = (np.clip(rgb, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
    skin = skia.Image.fromarray(im, colorType=skia.kRGBA_8888_ColorType)
    rr = (r * 0.985 * wide)[:, None]
    both = np.stack([p - n * rr, p + n * rr], 1).reshape(-1, 2)
    v = np.arange(len(p)) + 0.5
    tex = np.stack([np.stack([np.full(len(p), 0.5), v], 1), np.stack([np.full(len(p), M - 0.5), v], 1)], 1).reshape(-1, 2)
    strip = skia.Vertices(skia.Vertices.kTriangleStrip_VertexMode, [skia.Point(*q) for q in both.tolist()], [skia.Point(*q) for q in tex.tolist()], None)
    paint = fill(0xFFFFFFFF, a)
    paint.setShader(skin.makeShader(skia.TileMode.kClamp, skia.TileMode.kClamp, skia.SamplingOptions(skia.FilterMode.kLinear)))
    c.drawVertices(strip, paint)
