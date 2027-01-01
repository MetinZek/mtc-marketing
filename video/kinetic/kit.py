"""
The drawing kit of the kinetic films: one shot, letters that turn into things, everything always in motion.

A film is a Python file in films/ with SECONDS and draw(c, t): the whole picture at any moment, as a function
of the time and nothing else. render.py takes many of these moments for every frame and adds them up in
linear light, which is real motion blur: whatever is fast is soft, whatever rests is sharp.

Lengths are pixels of a 1080 x 1920 picture, y goes down. Text sizes are in pixels per em.
"""
import io
import json
import math
from functools import lru_cache
from pathlib import Path

import numpy as np
import skia
import uharfbuzz as hb
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
W, H = 1080, 1920
MX, MY = 540, 940  # the middle of the picture inside the free area (250 px above, 350 px below)

INK, PAPER, GREY = 0xFF0B0D14, 0xFFF7F8FB, 0xFFA9AFBD
BLUE, SKY, DEEP = 0xFF1D4BFF, 0xFF229CFF, 0xFF0A1E8C
WHITE = 0xFFFFFFFF


# ---------- time

def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def seg(t, a, b):
    """How far t is between a and b, 0 to 1."""
    return clamp((t - a) / (b - a)) if b > a else float(t >= b)


def mix(a, b, p):
    return a + (b - a) * p


@lru_cache(maxsize=None)
def _bezier(x1, y1, x2, y2):
    s = np.linspace(0, 1, 2001)
    x = 3 * (1 - s) ** 2 * s * x1 + 3 * (1 - s) * s * s * x2 + s**3
    y = 3 * (1 - s) ** 2 * s * y1 + 3 * (1 - s) * s * s * y2 + s**3
    return np.interp(np.linspace(0, 1, 1025), x, y)


def ease(p, x1=0.72, y1=0.0, x2=0.14, y2=1.0):
    """Off with a push, lands long and soft."""
    table, q = _bezier(x1, y1, x2, y2), clamp(p) * 1024
    i = min(int(q), 1023)
    return float(table[i] + (table[i + 1] - table[i]) * (q - i))


def out(p):
    """Already moving, lands soft."""
    return ease(p, 0.16, 1.0, 0.3, 1.0)


def into(p):
    """Gathers speed and leaves."""
    return ease(p, 0.7, 0.0, 0.84, 0.0)


def soft(p):
    return ease(p, 0.42, 0.0, 0.58, 1.0)


def go(t, a, b, how=ease):
    return how(seg(t, a, b))


def keys(t, *points, how=ease):
    """A value that goes from point to point: (time, value), (time, value, its own easing)."""
    if t <= points[0][0]:
        return points[0][1]
    for p, q in zip(points, points[1:]):
        if t < q[0]:
            return mix(p[1], q[1], (q[2] if len(q) > 2 else how)(seg(t, p[0], q[0])))
    return points[-1][1]


def flow(t, *points):
    """Like keys(), but without a stop at the points: for slow camera moves that never rest."""
    x, y = [p[0] for p in points], [p[1] for p in points]
    if t <= x[0] or t >= x[-1]:
        return y[0] if t <= x[0] else y[-1]
    i = next(k for k in range(len(x) - 1) if t < x[k + 1])
    d = [(y[k + 1] - y[k]) / (x[k + 1] - x[k]) for k in range(len(x) - 1)]

    def slope(k):
        if k == 0 or k == len(x) - 1:
            return d[min(k, len(d) - 1)]
        return 0.0 if d[k - 1] * d[k] <= 0 else 2 * d[k - 1] * d[k] / (d[k - 1] + d[k])

    h, p = x[i + 1] - x[i], (t - x[i]) / (x[i + 1] - x[i])
    a, b = slope(i) * h, slope(i + 1) * h
    return y[i] * (2 * p**3 - 3 * p * p + 1) + a * (p**3 - 2 * p * p + p) + y[i + 1] * (3 * p * p - 2 * p**3) + b * (p**3 - p * p)


class Voice:
    """When the words of the voice are said: V("click") is the second it begins, V("o", 1) the second time it comes."""

    def __init__(self, film):
        self.said = json.loads((HERE / f"voice/{film}.words.json").read_text())

        self.film = film

    def level(self, t):
        """How loud the voice is at a moment, 0 to about 1."""
        if not hasattr(self, "loud"):
            import wave as wav

            with wav.open(str(HERE / f"voice/{self.film}.wav")) as f:
                a = np.frombuffer(f.readframes(f.getnframes()), np.int16).reshape(-1, f.getnchannels()).astype(np.float32).mean(1) / 32768
            n = len(a) // 400
            e = np.sqrt((a[: n * 400].reshape(n, 400) ** 2).mean(1))
            self.loud = np.convolve(e / np.percentile(e, 96), np.hanning(9) / np.hanning(9).sum(), "same")
        return float(np.interp(t * 120, np.arange(len(self.loud)), self.loud))

    def _find(self, word, nth):
        plain = lambda w: "".join(ch for ch in w.lower() if ch.isalnum() or ch == "'")
        return [w for w in self.said if plain(w[0]) == plain(word)][nth]

    def __call__(self, word, nth=0):
        return self._find(word, nth)[1]

    def end(self, word, nth=0):
        return self._find(word, nth)[2]


# ---------- colour

def tone(a, b, p):
    """From one colour to another."""
    p = clamp(p)
    r = 0
    for s in (24, 16, 8, 0):
        r |= round(mix((a >> s) & 255, (b >> s) & 255, p)) << s
    return r


def fade(color, a):
    return (round(((color >> 24) & 255) * clamp(a)) << 24) | (color & 0xFFFFFF)


def fill(color, a=1.0, blur=0.0, shader=None):
    p = skia.Paint(AntiAlias=True, Color=fade(color, a))
    if blur > 0.25:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    if shader is not None:
        p.setShader(shader)
    return p


def line(color, width, a=1.0, cap=True, blur=0.0):
    p = fill(color, a, blur)
    p.setStyle(skia.Paint.kStroke_Style)
    p.setStrokeWidth(width)
    if cap:
        p.setStrokeCap(skia.Paint.kRound_Cap)
        p.setStrokeJoin(skia.Paint.kRound_Join)
    return p


def down(colors, y0, y1, stops=None, x0=0, x1=0):
    return skia.GradientShader.MakeLinear([(x0, y0), (x1, y1)], list(colors), stops)


# ---------- letters

class _Pen:
    """Takes an outline from HarfBuzz into a Skia path, 1 em = 1, y down."""

    def __init__(self, k):
        self.p, self.k = skia.Path(), k

    def moveTo(self, a):
        self.p.moveTo(a[0] * self.k, -a[1] * self.k)

    def lineTo(self, a):
        self.p.lineTo(a[0] * self.k, -a[1] * self.k)

    def qCurveTo(self, *pts):
        for i, a in enumerate(pts[:-1]):
            b = pts[i + 1] if i == len(pts) - 2 else ((a[0] + pts[i + 1][0]) / 2, (a[1] + pts[i + 1][1]) / 2)
            self.p.quadTo(a[0] * self.k, -a[1] * self.k, b[0] * self.k, -b[1] * self.k)

    def curveTo(self, a, b, c):
        self.p.cubicTo(a[0] * self.k, -a[1] * self.k, b[0] * self.k, -b[1] * self.k, c[0] * self.k, -c[1] * self.k)

    def closePath(self):
        self.p.close()

    endPath = closePath


@lru_cache(maxsize=None)
def _face(file):
    data, f = io.BytesIO(), TTFont(HERE / "fonts" / file)
    f.flavor = None
    f.save(data)
    return hb.Face(data.getvalue())


class Glyph:
    __slots__ = ("ch", "path", "x", "adv", "box", "cx", "cy")

    def __init__(self, ch, path, x, adv):
        b = path.computeTightBounds()
        self.ch, self.path, self.x, self.adv = ch, path, x, adv
        self.box = (b.left(), b.top(), b.right(), b.bottom())
        self.cx, self.cy = (b.left() + b.right()) / 2, (b.top() + b.bottom()) / 2


class Font:
    def __init__(self, file, track=0.0, lift=1.0, **axes):
        self.font = hb.Font(_face(file))
        if axes:
            self.font.set_variations(axes)
        self.k, self.track, self.paths, self.lift = lift / _face(file).upem, track, {}, lift

    def path(self, gid):
        if gid not in self.paths:
            pen = _Pen(self.k)
            self.font.draw_glyph_with_pen(gid, pen)
            self.paths[gid] = pen.p
        return self.paths[gid]


INTER, ITALIC, SERIF, MONO = "inter.woff2", "inter-italic.woff2", "serif-italic.woff2", "mono.woff2"


@lru_cache(maxsize=None)
def font(file=INTER, wght=500, track=None):
    if file == SERIF:
        return Font(file, -0.02 if track is None else track, 1.12)  # its letters are small for their size
    if file not in (INTER, ITALIC):
        return Font(file, {MONO: -0.02}.get(file, 0.0) if track is None else track)
    return Font(file, -0.045 if track is None else track, wght=wght, opsz=32)


class Line:
    """A line of text as single letters. Everything in em: x of a letter is where its own origin is."""

    def __init__(self, text, face):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(face.font, buf, {"liga": False, "calt": False})
        self.text, self.face, self.g, x = text, face, [], 0.0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            adv = pos.x_advance * face.k + face.track
            self.g.append(Glyph(text[info.cluster], face.path(info.codepoint), x + pos.x_offset * face.k, adv))
            x += adv
        seen = [g for g in self.g if g.ch != " "]
        # What the eye takes for the line: from the ink of the first letter to the ink of the last.
        self.left = seen[0].x + seen[0].box[0]
        self.right = seen[-1].x + seen[-1].box[2]
        self.width = self.right - self.left
        self.n = len(self.g)

    def find(self, ch, nth=0):
        return [i for i, g in enumerate(self.g) if g.ch == ch][nth]

    def at(self, x, size, align="c"):
        """Where the origin of the line is, if its ink is centred on x (or begins, ends there)."""
        return x - size * (self.left + {"l": 0, "c": self.width / 2, "r": self.width}[align])

    def spot(self, i, x, y, size, align="c"):
        """The middle of letter i on the picture."""
        g = self.g[i]
        return self.at(x, size, align) + (g.x + g.cx) * size, y + g.cy * size

    def fit(self, width):
        return width / self.width


@lru_cache(maxsize=None)
def words(text, file=INTER, wght=500, track=None):
    return Line(text, font(file, wght, track))


def letter(c, g, x, y, size, color=INK, a=1.0, sx=1.0, sy=1.0, rot=0.0, blur=0.0, shader=None, skew=0.0, paint=None):
    """One letter, its origin at x, y. Turns and scales around its own middle."""
    if a <= 0.004 or size <= 0 or g.ch == " ":
        return
    c.save()
    c.translate(x + g.cx * size, y + g.cy * size)
    if rot:
        c.rotate(rot)
    if skew:
        c.skew(skew, 0)
    c.scale(size * sx, size * sy)
    c.translate(-g.cx, -g.cy)
    c.drawPath(g.path, paint or fill(color, a, blur / size if blur else 0, shader))
    c.restore()


def put(c, l, x, y, size, color=INK, align="c", fn=None, skip=(), a=1.0):
    """A line of text on its baseline y. fn(i, g, x) says what is different about letter i, whose middle is at x."""
    if a <= 0.004:
        return
    x0 = l.at(x, size, align)
    for i, g in enumerate(l.g):
        if i in skip or g.ch == " ":
            continue
        d = dict(fn(i, g, x0 + (g.x + g.cx) * size) or {}) if fn else {}
        if d.get("a", 1) <= 0.004:
            continue
        gx, gy = x0 + g.x * size + d.pop("dx", 0), y + d.pop("dy", 0)
        col = d.pop("color", color)
        letter(c, g, gx, gy, size * d.pop("s", 1), col, d.pop("a", 1) * a, **d)


def wave(x, span):
    """When it is the turn of a letter at x: letters come and go from left to right, span seconds over the free width."""
    return (x - 150) / 780 * span


def rise(t, t0, size=200, span=0.24, dur=0.44, up=0.17, pale=GREY, color=INK):
    """Letters that come up out of a pale grey, one after another."""

    def fn(i, g, x):
        p = seg(t, t0 + wave(x, span), t0 + wave(x, span) + dur)
        q = out(p)
        return {"dy": (1 - q) * up * size, "a": clamp(p * 2.6), "color": tone(pale, color, clamp(p * 1.7 - 0.25)), "blur": (1 - q) * 0.035 * size}

    return fn


def leave(t, t0, size=200, span=0.14, dur=0.24, up=-0.22):
    """Letters that go, quicker than they came."""

    def fn(i, g, x):
        p = seg(t, t0 + wave(x, span), t0 + wave(x, span) + dur)
        q = into(p)
        return {"dy": q * up * size, "a": 1 - clamp(p * 1.25 - 0.1), "blur": q * 0.06 * size}

    return fn


def spoken(t, l, starts, size=200, lead=0.12, each=0.016, dur=0.40, up=0.16, pale=GREY, color=INK):
    """Every word of a line comes when the voice says it: starts has the second of each word."""
    nth, at, k = [], -1, 0
    for i, g in enumerate(l.g):
        if g.ch != " " and (i == 0 or l.g[i - 1].ch == " "):
            at, k = at + 1, 0
        nth.append((min(at, len(starts) - 1), k))
        k += 1

    def fn(i, g, x):
        w, k = nth[i]
        p = seg(t, starts[w] - lead + k * each, starts[w] - lead + k * each + dur)
        q = out(p)
        return {"dy": (1 - q) * up * size, "a": clamp(p * 2.8), "color": tone(pale, color, clamp(p * 1.8 - 0.25)), "blur": (1 - q) * 0.035 * size}

    return fn


def both(f, g):
    """Two movements on the same letters."""

    def fn(i, l, x):
        a, b = dict(f(i, l, x) or {}), dict(g(i, l, x) or {})
        r = {**a, **b}
        for k in ("dx", "dy", "rot", "blur", "skew"):
            if k in a and k in b:
                r[k] = a[k] + b[k]
        for k in ("a", "sx", "sy", "s"):
            if k in a and k in b:
                r[k] = a[k] * b[k]
        if "color" in a and "color" not in b:
            r["color"] = a["color"]
        return r

    return fn


def drum(c, cells, x, y, size, q, color=INK, reach=0.78, band=0.36, a=1.0):
    """A letter on a drum, like the wheels of a slot machine. cells: (glyph or None, colour) in order, q: which
    of them is in front, also in between. x is the middle of the column, y the baseline."""
    for k in range(math.floor(q) - 1, math.floor(q) + 3):
        if not 0 <= k < len(cells) or cells[k] is None:
            continue
        w = (k - q) * 90
        if abs(w) >= 88:
            continue
        g, col = cells[k] if isinstance(cells[k], tuple) else (cells[k], color)
        s, co = math.sin(math.radians(w)), math.cos(math.radians(w))
        c.save()
        c.translate(x, y - band * size + s * reach * size)
        c.scale(size, size * co)
        c.translate(-g.cx, band)
        c.drawPath(g.path, fill(col, a * clamp(co * 1.9 - 0.25)))
        c.restore()


# ---------- the ball: silk in MTC blue

_BALL = skia.RuntimeEffect.MakeForShader("""
uniform float3 a; uniform float3 b; uniform float3 d; uniform float s; uniform float pale; uniform float grey; uniform float night; uniform float gold;
float h(float3 p){ p = fract(p * 0.3183099 + float3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n(float3 x){ float3 i = floor(x); float3 f = fract(x); f = f*f*f*(f*(f*6.0-15.0)+10.0);
  return mix(mix(mix(h(i), h(i+float3(1,0,0)), f.x), mix(h(i+float3(0,1,0)), h(i+float3(1,1,0)), f.x), f.y),
             mix(mix(h(i+float3(0,0,1)), h(i+float3(1,0,1)), f.x), mix(h(i+float3(0,1,1)), h(i+float3(1,1,1)), f.x), f.y), f.z); }
half4 main(float2 q){
  float rr = min(dot(q, q), 1.0); float3 w = float3(q, sqrt(1.0 - rr)); float3 v = float3(dot(a, w), dot(b, w), dot(d, w));
  float3 m = v * 0.85 + float3(s, 3.1, 7.7);
  float f = n(m * 1.25); float g = n(m * 1.25 + float3(4.0, 1.0, 2.0)); float e = n(m * 1.25 + float3(8.3, 2.1, 5.0));
  float k = 0.5 + 0.5 * dot(v + 1.3 * float3(f - 0.5, g - 0.5, e - 0.5), normalize(float3(0.35, -0.8, 0.45)));
  k = clamp(k + 0.55 * (n(m * 2.2 + 2.6 * float3(f, g, e)) - 0.5), 0.0, 1.0);
  float3 col = mix(float3(0.00, 0.06, 0.62), float3(0.03, 0.22, 1.0), smoothstep(0.02, 0.36, k));
  col = mix(col, float3(0.13, 0.58, 1.0), smoothstep(0.36, 0.70, k)); col = mix(col, float3(0.84, 0.95, 1.0), smoothstep(0.66, 0.98, k));
  col = mix(col, float3(0.00, 0.06, 0.62), smoothstep(0.15, 1.05, dot(w, normalize(float3(0.30, 0.80, -0.10)))) * 0.50);
  col = mix(col, float3(0.02, 0.16, 0.86), smoothstep(0.70, 1.0, rr) * 0.35);
  col += float3(0.10, 0.26, 0.30) * smoothstep(0.66, 1.0, dot(w, normalize(float3(-0.42, -0.66, 0.62))));
  float lum = dot(col, float3(0.25, 0.6, 0.15)); col = mix(col, float3(0.66, 0.68, 0.73) + 0.30 * lum, grey);
  col = mix(col, float3(0.012, 0.035, 0.20) + col * float3(0.10, 0.16, 0.30), night);
  float3 au = mix(float3(0.24, 0.12, 0.01), float3(0.78, 0.53, 0.14), smoothstep(0.04, 0.40, lum));
  au = mix(au, float3(1.0, 0.86, 0.50), smoothstep(0.36, 0.72, lum)); au = mix(au, float3(1.0, 0.98, 0.88), smoothstep(0.72, 0.98, lum));
  col = mix(col, au, gold);
  return half4(half3(clamp(mix(col, float3(1.0), pale), 0.0, 1.0)), 1.0); }
""")


def turn(ax, ay, az=0.0):
    """How the ball is turned, in degrees around the three axes."""
    x, y, z = (math.radians(v) for v in (ax, ay, az))
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return rz @ ry @ rx


def ball(c, x, y, r, rot=None, seed=0.0, sx=1.0, sy=1.0, pale=0.0, grey=0.0, night=0.0, a=1.0, shadow=0.0, gold=0.0):
    """The silk ball. rot comes from turn()."""
    if r < 0.3 or a <= 0.004:
        return
    if shadow:
        c.drawOval(skia.Rect.MakeXYWH(x - r * 0.72, y + r * 0.9, r * 1.44, r * 0.22), fill(0xFF0A1E6C, 0.22 * shadow, r * 0.16))
    m = np.eye(3) if rot is None else rot
    u = np.array([*m[0], *m[1], *m[2], seed, pale, grey, night, gold], np.float32)
    c.save()
    c.translate(x, y)
    c.scale(r * sx, r * sy)
    p = skia.Paint(AntiAlias=True, Shader=_BALL.makeShader(skia.Data.MakeWithCopy(u.tobytes())))
    if a < 1:
        p.setAlphaf(a)
    c.drawCircle(0, 0, 1, p)
    c.restore()


DOT, GAP = 0.118, 0.055  # the ball as a full stop, in em


def beside(l, size, x=MX, r=DOT):
    """A word with the ball behind it, centred together: where the word begins, where the middle of the ball is."""
    left = x - (l.width + GAP + 2 * r) * size / 2
    return left, left + (l.width + GAP + r) * size


# ---------- shapes and surfaces

def disc(c, x, y, r, color, a=1.0, blur=0.0):
    if r > 0:
        c.drawCircle(x, y, r, fill(color, a, blur))


def ring(c, x, y, r, width, color, a=1.0, blur=0.0):
    if r > 0 and width > 0:
        c.drawCircle(x, y, r, line(color, width, a, blur=blur))


def box(x, y, w, h):
    """A rectangle around its middle."""
    return skia.Rect.MakeXYWH(x - w / 2, y - h / 2, w, h)


def card(c, rect, r, color=WHITE, a=1.0, shadow=0.0, lift=1.0, shader=None, tint=0xFF101A3C):
    """A rounded sheet with a soft, two-layer shadow."""
    r = min(r, rect.width() / 2, rect.height() / 2)
    if shadow and a > 0:
        for off, blur, much in ((10, 14, 0.10), (34, 46, 0.13)):
            s = rect.makeOffset(0, off * lift)
            c.drawRRect(skia.RRect.MakeRectXY(s, r, r), fill(tint, much * shadow * a, blur * lift))
    c.drawRRect(skia.RRect.MakeRectXY(rect, r, r), fill(color, a, shader=shader))


class layer:
    """with layer(c, a): everything inside is drawn as one picture and then faded."""

    def __init__(self, c, a=1.0, blur=0.0, bounds=None):
        self.c, p = c, skia.Paint()
        p.setAlphaf(clamp(a))
        if blur > 0.3:
            p.setImageFilter(skia.ImageFilters.Blur(blur, blur))
        self.plain = a >= 0.999 and blur <= 0.3
        self.bounds, self.p = bounds, p

    def __enter__(self):
        self.c.save() if self.plain else self.c.saveLayer(self.bounds, self.p)

    def __exit__(self, *_):
        self.c.restore()


class window:
    """with window(c, x, y, w, h): a slot with soft upper and lower edges, like the one of a slot machine."""

    def __init__(self, c, x, y, w, h, edge=0.3):
        self.c, self.r, self.edge = c, box(x, y, w, h), edge

    def __enter__(self):
        self.c.saveLayer(self.r)
        self.c.clipRect(self.r)

    def __exit__(self, *_):
        e, r = self.edge, self.r
        p = skia.Paint(Shader=down((0x00000000, 0xFF000000, 0xFF000000, 0x00000000), r.top(), r.bottom(), (0, e, 1 - e, 1)), BlendMode=skia.BlendMode.kDstIn)
        self.c.drawRect(r, p)
        self.c.restore()


class cam:
    """with cam(c, zoom, x, y): the camera looks at x, y. sx, sy is where that point is on the picture."""

    def __init__(self, c, zoom=1.0, x=W / 2, y=H / 2, sx=None, sy=None, rot=0.0):
        self.c, self.v = c, (zoom, x, y, x if sx is None else sx, y if sy is None else sy, rot)

    def __enter__(self):
        z, x, y, sx, sy, rot = self.v
        self.c.save()
        self.c.translate(sx, sy)
        if rot:
            self.c.rotate(rot)
        self.c.scale(z, z)
        self.c.translate(-x, -y)

    def __exit__(self, *_):
        self.c.restore()


class hole:
    """with hole(c, x, y, r): only what is inside the circle is seen. An iris."""

    def __init__(self, c, x, y, r, inside=True):
        self.c, self.p, self.inside = c, skia.Path(), inside
        self.p.addCircle(x, y, max(r, 0.001))

    def __enter__(self):
        self.c.save()
        self.c.clipPath(self.p, skia.ClipOp.kIntersect if self.inside else skia.ClipOp.kDifference, True)

    def __exit__(self, *_):
        self.c.restore()


@lru_cache(maxsize=None)
def picture(path, width=None):
    """A picture from the repo, made small once and well."""
    from PIL import Image

    im = Image.open(HERE.parent.parent / path).convert("RGBA")
    if width and width < im.width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    a = np.asarray(im).copy()
    a[..., :3] = (a[..., :3].astype(np.uint16) * a[..., 3:] // 255).astype(np.uint8)
    return skia.Image.fromarray(a, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType)


SMOOTH = skia.SamplingOptions(skia.CubicResampler.Mitchell())
QUICK = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear)


def image(c, im, rect, r=0.0, a=1.0, cover=True, focus=(0.5, 0.5), zoom=1.0):
    """A picture in a rectangle, cropped like CSS object-fit: cover."""
    if a <= 0.004 or rect.width() <= 0 or rect.height() <= 0:
        return
    iw, ih = im.width(), im.height()
    if cover:
        k = max(rect.width() / iw, rect.height() / ih) * zoom
        sw, sh = rect.width() / k, rect.height() / k
        src = skia.Rect.MakeXYWH((iw - sw) * focus[0], (ih - sh) * focus[1], sw, sh)
    else:
        src = skia.Rect.MakeWH(iw, ih)
    c.save()
    if r:
        c.clipRRect(skia.RRect.MakeRectXY(rect, r, r), True)
    p = skia.Paint(AntiAlias=True)
    p.setAlphaf(clamp(a))
    c.drawImageRect(im, src, rect, QUICK, p)
    c.restore()


def tilt(c, x, y, rx=0.0, ry=0.0, rz=0.0, far=2600.0):
    """Turns what is drawn next in space, around x, y. Use between c.save() and c.restore()."""
    r = turn(rx, ry, rz)
    # A flat thing seen by a camera that is far away: only two columns of the rotation matter.
    m = np.array([[r[0, 0], r[0, 1], 0], [r[1, 0], r[1, 1], 0], [-r[2, 0] / far, -r[2, 1] / far, 1]])
    there, back = np.array([[1, 0, x], [0, 1, y], [0, 0, 1]]), np.array([[1, 0, -x], [0, 1, -y], [0, 0, 1]])
    c.concat(skia.Matrix.MakeAll(*(there @ m @ back).ravel().tolist()))


# ---------- the pointer

_ARROW = skia.Path()
for k, (px, py) in enumerate(((0, 0), (0, 17.2), (4.1, 13.5), (6.7, 19.6), (9.6, 18.4), (7.0, 12.4), (12.4, 12.0))):
    (_ARROW.moveTo if not k else _ARROW.lineTo)(px, py)
_ARROW.close()


def arrow(c, x, y, size=4.4, color=INK, edge=WHITE, press=0.0, a=1.0, rot=0.0):
    """The pointer, its tip at x, y."""
    if a <= 0.004:
        return
    c.save()
    c.translate(x, y)
    c.scale(size * (1 - 0.12 * press), size * (1 - 0.12 * press))
    c.rotate(rot - 4)
    c.save()
    c.translate(0.5, 1.6)
    c.drawPath(_ARROW, fill(0xFF0A1030, 0.26 * a, 1.5))
    c.restore()
    p = line(edge, 2.5, a)
    c.drawPath(_ARROW, p)
    q = fill(color, a)
    c.drawPath(_ARROW, q)
    r = line(color, 0.7, a)
    c.drawPath(_ARROW, r)
    c.restore()


def arc(p, a, b, bend=0.18):
    """A point on the way from a to b that swings out to one side: only the pointer moves like this."""
    x, y = mix(a[0], b[0], p), mix(a[1], b[1], p)
    dx, dy = b[0] - a[0], b[1] - a[1]
    k = math.sin(math.pi * p) * bend
    return x - dy * k, y + dx * k


# ---------- the end

LOGO = HERE.parent / "public/mtc-logo.png"
LOGO_WHITE = HERE.parent / "public/mtc-logo-white.png"


def logo(c, x, y, width, a=1.0, white=False):
    """The MTC logo: always whole, never moved about."""
    im = picture(LOGO_WHITE if white else LOGO, 1400)
    h = width * im.height() / im.width()
    image(c, im, box(x, y, width, h), a=a, cover=False)


PILL = words("mtcmarketing.co", wght=560, track=-0.015)


def sign(c, t, off, said, x0, y0, r0, rot=(20, 30), white=False):
    """The end of every film. At second off the ball (at x0, y0, r0) leaves its place and becomes the address; when
    the voice has said the name, the logo stands above it and doesn't move any more."""
    p, w = go(t, off, off + 0.42), go(t, off + 0.34, off + 0.86)
    x, y, r = mix(x0, MX, p), mix(y0, 1130, p), mix(r0, 56, p)
    if w < 1:
        ball(c, x, y, r, turn(rot[0], rot[1] + 360 * p), 2.0)
    if w > 0:
        sheet = down((WHITE, 0xFFF1F5FF), y - r, y + r) if white else down((0xFF2E86FF, 0xFF1D4BFF), y - r, y + r)
        card(c, box(x, y, mix(2 * r, 590, w), 2 * r), r, BLUE, a=clamp(w * 6), shader=sheet)
        q = seg(t, off + 0.46, off + 0.84)
        put(c, PILL, MX, y + 17, 53, BLUE if white else WHITE, fn=lambda i, g, lx: {"a": clamp((q * 1.9 - abs(lx - MX) / 230 * 0.9) * 1.2)})
    logo(c, MX, 840 + 16 * (1 - go(t, said - 0.06, said + 0.50, out)), 640, go(t, said - 0.06, said + 0.26, soft), white)


def ground(c, color):
    c.drawColor(color)
