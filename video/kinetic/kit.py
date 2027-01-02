"""
The drawing kit of MTC's kinetic films: one shot, our own brand, and nothing that ever stands still.

A film is a Python file in films/ with SECONDS and draw(c, t): the whole picture at any moment, as a function
of the time and nothing else. render.py takes many of these moments for every frame and adds them up in
linear light, which is real motion blur: whatever is fast is soft, whatever rests is sharp.

What makes them ours: the MTC icon (blue rounded square, white M) with a gradient that flows inside it, words
that arrive in our blue and settle to ink, the photographs, stickers, glass button and hand of the first film.
Lines change like a wave runs through them: surf(), melt(). Openings are rounded squares, never circles.

Lengths are pixels of a 1920 x 1080 picture (FORMAT=9x16: 1080 x 1920), y goes down. Text sizes are pixels per em.
"""
import io
import json
import math
import os
from functools import lru_cache
from pathlib import Path

import numpy as np
import skia
import uharfbuzz as hb
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parent / "public"
WIDE = os.environ.get("FORMAT", "16x9") == "16x9"
W, H = (1920, 1080) if WIDE else (1080, 1920)
MX, MY = W / 2, H / 2

# The colours of the first film (src/design/tokens.ts).
INK, WHITE, MIST, MUTED = 0xFF1D1D1F, 0xFFFFFFFF, 0xFFF5F5F7, 0xFF6E6E73
STRONG, BLUE, SKY, LIGHT = 0xFF0034D1, 0xFF0B45FF, 0xFF2997FF, 0xFF6EA4FF
RUN = (0xFF0034D1, 0xFF0B45FF, 0xFF2997FF, 0xFF6CC4FF)  # the blue a word arrives in
GLOW = (0xFF6CC8FF, 0xFF2997FF, 0xFFB9E2FF, 0xFFFFFFFF)  # the same on dark ground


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
            # Over a quarter of a second: it swells with the syllables, where the bare loudness would flicker.
            self.loud = np.convolve(e / np.percentile(e, 96), np.hanning(27) / np.hanning(27).sum(), "same")
        return float(np.interp(t * 120, np.arange(len(self.loud)), self.loud))

    @staticmethod
    def _plain(w):
        return "".join(ch for ch in w.lower().replace("’", "'") if ch.isalnum() or ch == "'")

    def _find(self, word, nth):
        return [w for w in self.said if self._plain(w[0]) == self._plain(word)][nth]

    def __call__(self, word, nth=0):
        return self._find(word, nth)[1]

    def end(self, word, nth=0):
        return self._find(word, nth)[2]

    def at(self, word, t0):
        """When a word is said for the first time from second t0 on."""
        return next(a for w, a, _ in self.said if self._plain(w) == self._plain(word) and a > t0 - 0.02)

    def line(self, l, t0, lead=0.18, step=0.026):
        """come() of surf() for a line of text the voice says from second t0 on: every word with its word."""
        starts = []
        for w in l.text.split():
            starts.append(self.at(w, t0))
            t0 = starts[-1] + 0.03
        return said(l, starts, lead, step)

    def row(self, c, t, l, x, y, size, at, gone=None, align="l", lead=0.18, step=0.026, **more):
        """A line that comes with the words of the voice from second at on, and that a wave takes away at second gone."""
        w = l.width * size
        x0 = x - {"l": 0, "c": w / 2, "r": w}[align]
        away = sweep(gone, x0, x0 + w, min(0.24, w / 3400)) if gone else None
        surf(c, l, x, y, size, t, come=self.line(l, at, lead, step), go_=away, align=align, **more)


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
    def __init__(self, file, track=0.0, **axes):
        self.font = hb.Font(_face(file))
        if axes:
            self.font.set_variations(axes)
        self.k, self.track, self.paths = 1 / _face(file).upem, track, {}

    def path(self, gid):
        if gid not in self.paths:
            pen = _Pen(1)
            self.font.draw_glyph_with_pen(gid, pen)
            # Letters of this font overlap themselves (the bar of an e): one outline, or a hairline shows when they turn.
            self.paths[gid] = skia.Path(skia.Simplify(pen.p) if not pen.p.isEmpty() else pen.p)
            self.paths[gid].transform(skia.Matrix.Scale(self.k, self.k))
        return self.paths[gid]


INTER = "inter.woff2"


@lru_cache(maxsize=None)
def font(file, wght, track):
    return Font(file, track, wght=wght, opsz=32)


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
def words(text, wght=500, track=-0.045):
    return Line(text, font(INTER, wght, track))


def fontline(text, wght=560, track=-0.04):
    return words(text, wght=wght, track=track)


def big(s, wght=750):
    return words(s, wght=wght, track=-0.048)


def mid(s, wght=560):
    return words(s, wght=wght, track=-0.04)


def caps(s):
    """The heavy capitals of the first film's titles."""
    return words(s, wght=900, track=-0.035)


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


# ---------- words on a wave

def sway(x, t, much=1.0):
    """What a word does while it is held: it lies on water. Up or down in em, and the turn in degrees."""
    k = 2 * math.pi * (x / 1150 - t / 2.9)
    return 0.016 * much * math.sin(k), 1.15 * much * math.cos(k)


def _wheel(th, reach, far=5.2):
    """A letter on a wheel whose axis lies behind the line: turned by th degrees, in em around the middle of the line.
    Below 0 it is still under the line and comes up, above 0 it has gone over the top."""
    s, k = math.sin(math.radians(th)), math.cos(math.radians(th))
    return np.array([[far, 0, 0], [0, far * k, -far * reach * s], [0, -s, far - reach * k + reach]])


def band(l, colors, t, settle=0.0, color=INK, run=0.22):
    """The blue that runs through a line of text: colours along x (in em of the line), on their way to a plain colour."""
    w = max(l.right - l.left, 1.2) * 1.25
    x0 = l.left - 0.1 * w + run * 0.25 * w * math.sin(1.9 * t)
    return x0, x0 + w, [tone(v, color, settle) for v in colors]


def surf(c, l, x, y, size, t, come=None, go_=None, color=INK, light=RUN, align="c", a=1.0, dur=0.50, away=0.40, settle=0.55,
         reach=0.66, middle=-0.34, much=1.0, skip=(), each=None):
    """A line of text that a wave brings and another wave takes: every letter rolls up from below, stands, and tips
    away over the top, one a little later than the other. come(i, x) and go_(i, x) say at which second letter i
    begins to do so (None: it is there from the start, or stays). It arrives in our blue and settles to its colour."""
    if a <= 0.004:
        return
    x0 = l.at(x, size, align)
    eye = l.left + l.width / 2
    for i, g in enumerate(l.g):
        if g.ch == " " or i in skip:
            continue
        px = x0 + (g.x + g.cx) * size
        t0 = come(i, px) if come else None
        t1 = go_(i, px) if go_ else None
        th, q, s = 0.0, 1.0, 1.0
        if t0 is not None:
            p = seg(t, t0, t0 + dur)
            if p <= 0:
                continue
            q = ease(p, 0.22, 0.9, 0.30, 1.0)
            th = -92 * (1 - q)
            s = seg(t, t0 + dur * 0.55, t0 + dur * 0.55 + settle)
        if t1 is not None and t > t1:
            p = seg(t, t1, t1 + away)
            if p >= 1:
                continue
            th += 92 * ease(p, 0.55, 0.0, 0.75, 0.9)
        k = math.cos(math.radians(th))
        see = clamp((k - 0.04) * 2.4) * a
        if see <= 0.004:
            continue
        up, turn_ = sway(px, t, much * min(1.0, q))
        extra = (each(i, g, px) or {}) if each else {}
        c.save()
        c.translate(x0 + eye * size + extra.get("dx", 0), y + up * size + extra.get("dy", 0))
        c.scale(size, size)
        if abs(th) > 0.05:
            m = np.array([[1, 0, 0], [0, 1, middle], [0, 0, 1]]) @ _wheel(th, reach) @ np.array([[1, 0, 0], [0, 1, -middle], [0, 0, 1]])
            c.concat(skia.Matrix.MakeAll(*m.ravel().tolist()))
        c.translate(g.x - eye + g.cx, g.cy)
        c.rotate(turn_ + extra.get("rot", 0))
        if "s" in extra or "sy" in extra:
            c.scale(extra.get("s", 1), extra.get("s", 1) * extra.get("sy", 1))
        c.translate(-g.cx, -g.cy)
        s = ease(s, 0.4, 0, 0.6, 1)
        col = extra.get("color", color)
        if light is None or s >= 1:
            p_ = fill(col, see * extra.get("a", 1))
        else:
            xa, xb, cols = band(l, light, t, s, col)
            p_ = fill(WHITE, see * extra.get("a", 1), shader=skia.GradientShader.MakeLinear([(xa - g.x, 0), (xb - g.x, 0)], cols))
        c.drawPath(g.path, p_)
        c.restore()


def sweep(t0, x0, x1, span=0.28):
    """A wave front that runs from x0 to x1 in span seconds: for come and go_ of surf()."""
    return lambda i, x: t0 + span * (x - x0) / max(x1 - x0, 1)


def said(l, starts, lead=0.16, step=0.022):
    """Every word of a line comes when the voice says it: starts has the second of each word."""
    when, at, k = [], -1, 0
    for i, g in enumerate(l.g):
        if g.ch != " " and (i == 0 or l.g[i - 1].ch == " "):
            at, k = at + 1, 0
        when.append(starts[min(at, len(starts) - 1)] - lead + k * step)
        k += 1
    return lambda i, x: when[i]


# ---------- a word that melts into a wave and comes out of it as another word

_MELT = skia.RuntimeEffect.MakeForShader("""
uniform shader two; uniform float2 off; uniform float res; uniform float front; uniform float zone; uniform float t; uniform float thick;
uniform float high; uniform float mid; uniform float px; uniform float x0; uniform float x1; uniform float end0; uniform float end1;
uniform float4 ink; uniform float4 c1; uniform float4 c2; uniform float4 c3; uniform float cool;
half4 main(float2 p){
  float f = clamp((front - p.x) / zone, 0.0, 1.0);
  float free = x0 > 0.0 ? step(x0, p.x) : 1.0; f *= free;
  float hump = sin(3.14159 * f);
  float yy = p.y + 0.05 * hump * sin(7.0 * p.x - 9.0 * t);
  float4 s = two.eval(float2(p.x + off.x, yy + off.y) * res);
  float a = 1.0 - smoothstep(0.0, 0.52, f); float b = smoothstep(0.48, 1.0, f); float w = 1.0 - a - b;
  float ph = 5.6 * p.x - 11.0 * t;
  float ridge = mid + high * sin(ph) * (0.55 + 0.45 * hump); float slope = high * 5.6 * cos(ph);
  // Where the wave ends. If the new word is the shorter one, its tail is pulled into the last letter.
  float less = step(end1 + 0.02, end0);
  float pull = smoothstep(end0 + 0.30 * zone, end1 + 1.35 * zone, front);
  float e0 = mix(mix(end0, end1, smoothstep(0.2, 0.9, f)), mix(end0, end1 - 0.06, pull), less);
  float d = thick * (1.0 - 0.35 * less * pull) - length(float2(max(p.x - e0, 0.0), abs(p.y - ridge) / sqrt(1.0 + slope * slope)));
  d = min(d, p.x - x0 + thick);
  float g2 = mix(s.g, max(s.g, d - 0.5 * (1.0 - smoothstep(end1 - 0.17, end1 - 0.03, p.x))), less);
  float v = s.r * a + g2 * b + d * w + 0.020 * hump;
  float alpha = clamp(v / px + 0.5, 0.0, 1.0);
  float g = fract(0.18 * p.x - 0.22 * t); g = abs(2.0 * g - 1.0);
  float4 run = mix(mix(c1, c2, smoothstep(0.0, 0.55, g)), c3, smoothstep(0.5, 1.0, g));
  float wet = free * smoothstep(0.02, 0.35, f) * (1.0 - smoothstep(0.0, cool, front - zone - p.x));
  float4 col = mix(ink, run, wet);
  return half4(half3(col.rgb * alpha), alpha);
}
""")


@lru_cache(maxsize=None)
def _field(a, b, res=300):
    """Two lines of text as distances to their edges, in em, left aligned: one picture with both."""
    from scipy.ndimage import distance_transform_edt as far

    pad, top, low, over = 0.45, 1.05, 0.50, 3
    w = max(a.right, b.right) + 2 * pad
    nx, ny = math.ceil(w * res), math.ceil((top + low) * res)
    out = []
    for l in (a, b):
        m = np.zeros((ny * over, nx * over), np.uint8)
        s = skia.Surface.MakeRasterDirect(skia.ImageInfo.MakeA8(nx * over, ny * over), m, nx * over)
        k = s.getCanvas()
        k.scale(res * over, res * over)
        k.translate(pad, top)
        for g in l.g:
            k.save()
            k.translate(g.x, 0)
            k.drawPath(g.path, skia.Paint(AntiAlias=False, Color=0xFFFFFFFF))
            k.restore()
        s.flushAndSubmit()
        on = m > 127
        d = (far(on) - far(~on)) / (res * over)
        out.append(d.reshape(ny, over, nx, over).mean((1, 3)))
    rgba = np.zeros((ny, nx, 4), np.float16)
    rgba[..., 0], rgba[..., 1], rgba[..., 3] = np.clip(out[0], -0.5, 0.5), np.clip(out[1], -0.5, 0.5), 1
    return skia.Image.fromarray(rgba, skia.kRGBA_F16_ColorType), res, pad, top, w, top + low


def melt(c, a, b, x, y, size, t, t0, dur=0.95, color=INK, colors=RUN, start=0.0, zone=1.25, cool=0.8, align="l", high=0.10, alpha=1.0):
    """Line a becomes line b: a wave runs through it from left to right, the letters melt into the wave and rise
    out of it as other letters. start (em) is where the wave begins: what lies before it stays as it is."""
    im, res, pad, top, w, h = _field(a, b)
    go_on = seg(t, t0, t0 + dur)
    front = start + (max(a.right, b.right) + zone + cool + 0.1 - start) * ease(go_on, 0.30, 0.08, 0.55, 0.95)
    f4 = lambda v: [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255, 1.0]
    u = np.array([pad, top, res, front, zone, t, 0.058, high, -0.27, 1.25 / size, start, 0, a.right, b.right,
                  *f4(color), *f4(colors[0]), *f4(colors[1]), *f4(colors[2]), cool], np.float32)
    two = im.makeShader(skia.TileMode.kClamp, skia.TileMode.kClamp, skia.SamplingOptions(skia.FilterMode.kLinear))
    sh = _MELT.makeShader(skia.Data.MakeWithCopy(u.tobytes()), two, 1)
    c.save()
    c.translate(a.at(x, size, align), y)
    c.scale(size, size)
    p = skia.Paint(Shader=sh)
    if alpha < 1:
        p.setAlphaf(alpha)
    c.drawRect(skia.Rect.MakeLTRB(-pad, -top, w - pad, h - top), p)
    c.restore()


# ---------- our blue, alive

_LIVING = skia.RuntimeEffect.MakeForShader("""
uniform float2 size; uniform float t; uniform float night; uniform float seed;
half4 main(float2 q){
  float2 p = (q / size.y - float2(0.5 * size.x / size.y, 0.5)) * 1.55 + float2(seed, seed * 0.7);
  float2 o = p;
  for (int i = 1; i < 5; i++) { float k = float(i);
    p.x += 0.52 / k * sin(k * 1.55 * p.y + 0.85 * t + k * 1.3 + seed);
    p.y += 0.46 / k * cos(k * 1.35 * p.x - 0.70 * t + k * 2.1); }
  float a = 0.5 + 0.5 * sin(1.7 * p.x + 1.1 * p.y); float b = 0.5 + 0.5 * cos(1.9 * p.y - 0.8 * p.x + 0.8);
  float3 col = mix(float3(0.00, 0.17, 0.80), float3(0.02, 0.27, 1.00), smoothstep(0.05, 0.55, a));
  col = mix(col, float3(0.13, 0.61, 1.00), smoothstep(0.35, 0.95, b) * 0.95);
  col = mix(col, float3(0.50, 0.83, 1.00), smoothstep(0.80, 1.0, a * b) * 0.85);
  col = mix(col, float3(0.20, 0.20, 1.00), smoothstep(0.62, 1.0, (1.0 - a) * b) * 0.55);
  col = mix(col, float3(0.008, 0.012, 0.05) + col * float3(0.10, 0.13, 0.30), night);
  return half4(half3(col), 1.0);
}
""")


@lru_cache(maxsize=96)
def _living(frame, w, h, night, seed):
    s = skia.Surface.MakeRaster(skia.ImageInfo.Make(w, h, skia.kRGBA_F16_ColorType, skia.kPremul_AlphaType))
    u = np.array([w, h, frame / 60, night, seed], np.float32)
    s.getCanvas().drawPaint(skia.Paint(Shader=_LIVING.makeShader(skia.Data.MakeWithCopy(u.tobytes()))))
    return s.makeImageSnapshot()


@lru_cache(maxsize=4)
def _living_full(frame, night, seed, shade):
    """The same over the whole picture, kept for all the moments of one frame."""
    s = skia.Surface(W, H)
    c, full = s.getCanvas(), skia.Rect.MakeWH(W, H)
    im = _living(frame, 128 if WIDE else 72, 72 if WIDE else 128, night, seed)
    c.drawImageRect(im, skia.Rect.MakeXYWH(1, 1, im.width() - 2, im.height() - 2), full, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
    if shade:
        c.drawRect(full, fill(WHITE, 1, shader=skia.GradientShader.MakeRadial((MX, MY), 0.62 * max(W, H), [0x4002030D, 0x8802030D, 0xE002030D], [0, 0.5, 1])))
    return s.makeImageSnapshot()


def living(c, rect, t, night=0.0, seed=0.0, a=1.0, speed=1.0, shade=False):
    """The gradient of our icon, flowing: small, as it has no edges, and drawn large. shade: darker to the sides."""
    if rect == skia.Rect.MakeWH(W, H):
        p = skia.Paint()
        p.setAlphaf(clamp(a))
        c.drawImage(_living_full(round(t * speed * 60), round(night, 2), seed, shade), 0, 0, QUICK, p)
        return
    wide = rect.width() / max(rect.height(), 1)
    n = 72 if rect.height() < 700 else 108
    im = _living(round(t * speed * 60), max(8, round(n * wide)), n, round(night, 2), seed)
    p = skia.Paint()
    p.setAlphaf(clamp(a))
    c.drawImageRect(im, skia.Rect.MakeXYWH(1, 1, im.width() - 2, im.height() - 2), rect, skia.SamplingOptions(skia.CubicResampler.Mitchell()), p)


CORNER = 0.27  # of the icon's side


def _edge(rect, r, n=320):
    """Points along the outline of a rounded box, clockwise from the top middle, and the way out at each."""
    w, h = rect.width() / 2, rect.height() / 2
    r = min(r, w, h)
    sides = [w - r, math.pi / 2 * r, 2 * (h - r), math.pi / 2 * r, 2 * (w - r), math.pi / 2 * r, 2 * (h - r), math.pi / 2 * r, w - r]
    at = np.cumsum([0, *sides])
    s = np.linspace(0, at[-1], n, endpoint=False)
    k = np.clip(np.searchsorted(at, s, side="right") - 1, 0, 8)
    d = s - at[k]
    g = np.where(r > 0, d / max(r, 1e-6), 0)
    x = np.choose(k, [d, w - r + r * np.sin(g), np.full(n, w), w - r + r * np.cos(g), w - r - d, -w + r - r * np.sin(g), np.full(n, -w), -w + r - r * np.cos(g), -w + r + d])
    y = np.choose(k, [np.full(n, -h), -h + r - r * np.cos(g), -h + r + d, h - r + r * np.sin(g), np.full(n, h), h - r + r * np.cos(g), h - r - d, -h + r - r * np.sin(g), np.full(n, -h)])
    nx = np.choose(k, [np.zeros(n), np.sin(g), np.ones(n), np.cos(g), np.zeros(n), -np.sin(g), -np.ones(n), -np.cos(g), np.zeros(n)])
    ny = np.choose(k, [-np.ones(n), -np.cos(g), np.zeros(n), np.sin(g), np.ones(n), np.cos(g), np.zeros(n), -np.sin(g), -np.ones(n)])
    return x + rect.centerX(), y + rect.centerY(), nx, ny, s / at[-1] * 2 * math.pi


def ripple(c, rect, r, t, loud, a=1.0, width=3.4, reach=15.0, white=False):
    """Someone speaks: small glowing waves on the outline of a box, as high as the voice is loud."""
    if a <= 0.004:
        return
    x, y, nx, ny, s = _edge(rect, r)
    for k, (col, f, v) in enumerate(((0xFF8F8DFF, 9, 5.0), (0xFF6CC8FF, 7, -4.2), (0xFF2F97FF, 12, 6.6))):
        d = 2.0 + reach * loud * (0.5 * np.sin(f * s + v * t + 1.7 * k) + 0.32 * np.sin((f + 5) * s - 0.8 * v * t + 2.9 * k) + 0.25)
        p = skia.Path()
        p.addPoly([skia.Point(float(u), float(v_)) for u, v_ in zip(x + nx * d, y + ny * d)], True)
        col = WHITE if white else col
        c.drawPath(p, line(col, width * 3.2, 0.36 * a, blur=width * 2.6))
        c.drawPath(p, line(col, width, 0.92 * a))


@lru_cache(maxsize=None)
def _mark():
    return picture(PUBLIC / "m-mark-white.png")


def icon(c, x, y, s, t, loud=0.0, a=1.0, mark=1.0, shadow=1.0, waves=0.0, rect=None, r=None, night=0.0, seed=0.0, speed=1.0):
    """The MTC icon: our blue square with the white M, whole and still, and the blue alive behind it. rect: when it
    is on its way to something larger than an icon."""
    if a <= 0.004 or s <= 0.5:
        return
    rect = box(x, y, s, s) if rect is None else rect
    r = s * CORNER if r is None else r
    rr = skia.RRect.MakeRectXY(rect, r, r)
    if shadow > 0:
        c.drawRRect(skia.RRect.MakeRectXY(rect.makeOffset(0, s * 0.085).makeInset(s * 0.06, s * 0.05), r, r), fill(0xFF0A3CE0, 0.42 * shadow * a, s * 0.085))
    if waves > 0:
        ripple(c, rect, r, t, loud, a * waves, width=max(1.6, s * 0.0085), reach=s * 0.05)
    c.save()
    c.clipRRect(rr, True)
    living(c, rect, t, a=a, night=night, seed=seed, speed=speed)
    c.restore()
    # light from above, and a fine bright edge, like the glass button
    w = max(1.2, s * 0.008)
    edge = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w)
    edge.setShader(down((fade(WHITE, 0.75 * a), fade(WHITE, 0.10 * a), fade(WHITE, 0.34 * a)), rect.top(), rect.bottom(), (0, 0.5, 1)))
    c.drawRRect(skia.RRect.MakeRectXY(rect.makeInset(w / 2, w / 2), r - w / 2, r - w / 2), edge)
    if mark > 0:
        m = _mark()
        mw = s * 682 / 1024
        mh = mw * m.height() / m.width()
        image(c, m, skia.Rect.MakeXYWH(x - 0.0186 * s - mw / 2, y - mh / 2, mw, mh), a=a * mark, cover=False)


# ---------- grounds that are never still

def living_light(c, t, a=1.0):
    """White, and two very soft lights of our blue wander over it."""
    c.drawImage(_light(round(t * 60), round(a, 2)), 0, 0, QUICK)


@lru_cache(maxsize=4)
def _light(frame, a):
    s, t = skia.Surface(W, H), frame / 60
    c = s.getCanvas()
    c.drawColor(WHITE)
    for k, (col, r) in enumerate(((0xFFA6D0FF, 820), (0xFFCDBCFF, 700))):
        x = MX + 620 * math.sin(0.55 * t + 2.6 * k) * (1 if k else -1)
        y = MY + 330 * math.cos(0.43 * t + 1.9 * k)
        c.drawRect(skia.Rect.MakeWH(W, H), fill(WHITE, 1, shader=skia.GradientShader.MakeRadial((x, y), r, [fade(col, 0.42 * a), fade(col, 0.16 * a), fade(col, 0)], [0, 0.5, 1])))
    return s.makeImageSnapshot()


STARS = np.random.default_rng(11).random((130, 4))


def stars(c, t, a=1.0, y=0.0, low=H, fade_=220, speed=1.0):
    """Small lights that drift and twinkle; y moves them with the camera, near ones more than far ones."""
    if a <= 0.004:
        return
    for u, v, s, k in STARS:
        px = (u * (W + 40) - (5 + 12 * s) * speed * t) % (W + 40) - 20
        py = (v * (low + 40) - y * (0.25 + 0.75 * s)) % (low + 40) - 20
        c.drawCircle(px, py, 0.8 + 1.4 * s * s, fill(0xFFDCE8FF, a * (0.42 + 0.38 * math.sin(2.4 * t + 40 * k)) * clamp((low - py) / fade_)))


def ground(c, t, deep=0.9, seed=0.0, star=1.0):
    """Our blue by night: nearly black, and alive."""
    living(c, skia.Rect.MakeWH(W, H), t, night=deep, seed=seed, speed=0.8, shade=True)
    stars(c, t, star)


class tide:
    """with tide(c, p, t, side): a wave runs over the picture and brings what is drawn inside. p from 0 to 1, side is
    where it comes from: left, right, low or top. glow: colours of the light on its edge; shade: a shadow before it."""

    def __init__(self, c, p, t, side="left", high=64, glow=(0xFF2997FF, 0xFF9AD8FF), shade=0.0):
        self.c, self.p, self.glow, self.shade = c, p, glow, shade
        flat = side in ("left", "right")
        far, across = (W, H) if flat else (H, W)
        front = mix(-1.5 * high - 30, far + 1.5 * high + 30, p)
        pts = []
        for i in range(73):
            v = i / 72
            d = front + high * (0.66 * math.sin(2 * math.pi * (across / 1500) * 1.5 * v - 6.0 * t) + 0.34 * math.sin(2 * math.pi * (across / 1500) * 3.1 * v + 4.1 * t + 1.1))
            d = far - d if side in ("right", "low") else d
            pts.append((d, v * across) if flat else (v * across, d))
        self.edge = skia.Path()
        self.edge.addPoly([skia.Point(*q) for q in pts], False)
        self.area = skia.Path(self.edge)
        back = {"left": [(-200, H), (-200, 0)], "right": [(W + 200, H), (W + 200, 0)], "low": [(W, H + 200), (0, H + 200)], "top": [(W, -200), (0, -200)]}[side]
        for q in back:
            self.area.lineTo(*q)
        self.area.close()

    def __enter__(self):
        if self.shade and self.p < 1:
            self.c.drawPath(self.edge, line(0xFF0A1740, 60, self.shade, blur=40))
        self.c.save()
        if self.p < 1:
            self.c.clipPath(self.area, True)

    def __exit__(self, *_):
        self.c.restore()
        if self.glow and self.p < 1:
            for w, a, b, col in ((54, 0.40, 26, self.glow[0]), (16, 0.75, 6, self.glow[1]), (4, 0.95, 0, WHITE)):
                self.c.drawPath(self.edge, line(col, w, a, blur=b))


NIGHT = (0.040, 0.070, 0.180)  # how much of red, green and blue is left by night


@lru_cache(maxsize=None)
def graded(path, light=NIGHT, grey=0.55, width=None):
    """A photograph in another light: by night dark and blue, at dawn low and warm."""
    from PIL import Image

    im = Image.open(path).convert("RGB")
    if width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return to_skia(relight(np.asarray(im).astype(np.float32), light, grey))


def relight(a, light=NIGHT, grey=0.55):
    x = (a / 255) ** 2.2
    l = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    x = (x * (1 - grey) + l * grey) * np.array(light, np.float32)
    return x.clip(0, 1) ** (1 / 2.2) * 255


def to_skia(a):
    return skia.Image.fromarray(np.dstack([a.clip(0, 255).astype(np.uint8), np.full(a.shape[:2], 255, np.uint8)]))


@lru_cache(maxsize=None)
def macro(hue=0, rich=1.0):
    """The poppy from close up, 1600 x 982, in another colour."""
    from PIL import Image

    im = Image.open(PUBLIC / "story/poppy.jpg").convert("RGB")
    cx, cy, w = 1158, 318, 760
    top = max(0, cy - w * 491 // 1600)
    im = im.crop((cx - w // 2, top, cx + w // 2, top + w * 491 // 800)).resize((1600, 982), Image.LANCZOS)
    a = np.asarray(im.convert("HSV")).astype(np.float32)
    a[..., 0] = (a[..., 0] + hue * 255 / 360) % 256
    a[..., 1] *= rich
    return to_skia(np.asarray(Image.fromarray(a.astype(np.uint8), "HSV").convert("RGB")))


# ---------- shapes and surfaces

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


class iris:
    """with iris(c, rect, r): only what is inside the rounded square is seen. Our opening: an app that opens."""

    def __init__(self, c, rect, r, inside=True):
        self.c, self.inside = c, inside
        r = max(0.0, min(r, rect.width() / 2, rect.height() / 2))
        self.r = skia.RRect.MakeRectXY(rect, r, r)

    def __enter__(self):
        self.c.save()
        self.c.clipRRect(self.r, skia.ClipOp.kIntersect if self.inside else skia.ClipOp.kDifference, True)

    def __exit__(self, *_):
        self.c.restore()


@lru_cache(maxsize=None)
def picture(path, width=None):
    """A picture, made smaller or larger once and well."""
    from PIL import Image

    im = Image.open(path).convert("RGBA")
    if width and width != im.width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    a = np.asarray(im).copy()
    a[..., :3] = (a[..., :3].astype(np.uint16) * a[..., 3:] // 255).astype(np.uint8)
    return skia.Image.fromarray(a, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType)


def media(name, width=None):
    """A finished piece of the first film: a card, a sticker, the hand, the button."""
    return picture(HERE / f"media/{name}.webp", width)


# The photographs of the first film, 1672 x 941, and where the white screens are in them.
PW, PH = 1672, 941
PHONE, LAPTOP = (645, 45, 377, 824, 38), (432, 185, 807, 495, 2)


def photo(name, width=2508):
    return picture(PUBLIC / f"story/{name}.jpg", width)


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


def turn(rx, ry, rz):
    """Rotation around the three axes, in degrees."""
    a, b, g = (math.radians(v) for v in (rx, ry, rz))
    x = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    z = np.array([[math.cos(g), -math.sin(g), 0], [math.sin(g), math.cos(g), 0], [0, 0, 1]])
    return z @ y @ x


def tilt(c, x, y, rx=0.0, ry=0.0, rz=0.0, far=2600.0):
    """Turns what is drawn next in space, around x, y. Use between c.save() and c.restore()."""
    r = turn(rx, ry, rz)
    # A flat thing seen by a camera that is far away: only two columns of the rotation matter.
    m = np.array([[r[0, 0], r[0, 1], 0], [r[1, 0], r[1, 1], 0], [-r[2, 0] / far, -r[2, 1] / far, 1]])
    there, back = np.array([[1, 0, x], [0, 1, y], [0, 0, 1]]), np.array([[1, 0, -x], [0, 1, -y], [0, 0, 1]])
    c.concat(skia.Matrix.MakeAll(*(there @ m @ back).ravel().tolist()))


# ---------- the pointer



def arc(p, a, b, bend=0.18):
    """A point on the way from a to b that swings out to one side: only the pointer moves like this."""
    x, y = mix(a[0], b[0], p), mix(a[1], b[1], p)
    dx, dy = b[0] - a[0], b[1] - a[1]
    k = math.sin(math.pi * p) * bend
    return x - dy * k, y + dx * k




def spring(t, t0, damp=10.5, turn_=13.0):
    """Comes with a little swing: 0 before t0, then past 1 and back to it."""
    u = t - t0
    return 0.0 if u <= 0 else 1 - math.exp(-damp * u) * math.cos(turn_ * u)


def sprite(c, im, x, y, w, rot=0.0, a=1.0, s=1.0):
    """A cut-out picture, w wide, around its middle."""
    if a <= 0.004 or s <= 0.004:
        return
    c.save()
    c.translate(x, y)
    if rot:
        c.rotate(rot)
    c.scale(s, s)
    image(c, im, box(0, 0, w, w * im.height() / im.width()), a=a, cover=False)
    c.restore()


def veil(c, color, a, x0, x1, y0=0, y1=0):
    """Light (or shade) that lies over one side of a picture, so words can stand on it."""
    c.drawRect(skia.Rect.MakeWH(W, H), fill(WHITE, 1, shader=down([fade(color, a * v) for v in (0, 0.30, 0.78, 1, 1)], y0, y1, (0, 0.28, 0.62, 0.85, 1), x0, x1)))


_HEART = skia.Path()
_HEART.moveTo(0, 0.86)
_HEART.cubicTo(-0.50, 0.50, -1.0, 0.10, -1.0, -0.34)
_HEART.cubicTo(-1.0, -0.66, -0.76, -0.88, -0.48, -0.88)
_HEART.cubicTo(-0.26, -0.88, -0.10, -0.76, 0, -0.58)
_HEART.cubicTo(0.10, -0.76, 0.26, -0.88, 0.48, -0.88)
_HEART.cubicTo(0.76, -0.88, 1.0, -0.66, 1.0, -0.34)
_HEART.cubicTo(1.0, 0.10, 0.50, 0.50, 0, 0.86)
_HEART.close()


def heart(c, x, y, r, color=WHITE, a=1.0, rot=0.0):
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(r, r)
    c.drawPath(_HEART, fill(color, a))
    c.restore()


def rolled(c, x, y, h, th, reach=0.80, far=5.2):
    """Between save and restore: what is drawn around 0, 0 (h high) sits on the same wheel as the words of surf()."""
    c.translate(x, y)
    c.scale(h, h)
    c.concat(skia.Matrix.MakeAll(*_wheel(th, reach, far).ravel().tolist()))
    c.scale(1 / h, 1 / h)


def after(l, x, size):
    """Where the next piece of a row begins, if this line begins at x (align l)."""
    return x + (l.g[-1].x + l.g[-1].adv - l.left) * size


def logo(c, x, y, width, a=1.0, white=False):
    """The MTC logo: always whole, never moved about."""
    im = picture(PUBLIC / ("mtc-logo-white.png" if white else "mtc-logo.png"), 1200)
    image(c, im, box(x, y, width, width * im.height() / im.width()), a=a, cover=False)
