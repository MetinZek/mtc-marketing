"""
A taste of "Look again": the MTC icon as a real piece of glass. A wall of words that are all the same; our icon glides
over it, and under it the world is ours. Then a wave runs out of it, and every "same" becomes "you".
"""
import sys

from kit import *

SECONDS = 9.0
LEAST = 4
MOST = 14
V = Voice("look")

_GLASS = skia.RuntimeEffect.MakeForShader("""
uniform shader under; uniform shader inner;
uniform float2 c; uniform float2 h; uniform float r; uniform float rot; uniform float bevel; uniform float bend; uniform float split;
uniform float zoom; uniform float solid; uniform float lit; uniform float2 jit;
float box(float2 q, float2 b, float k){ float2 d = abs(q) - b + k; return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - k; }
half4 main(float2 p0){
  float2 p = p0 + jit;
  float cs = cos(rot); float sn = sin(rot);
  float2 v = p - c; float2 q = float2(cs * v.x + sn * v.y, -sn * v.x + cs * v.y);
  float d = box(q, h, r);
  if (d > 1.0) return half4(0.0);
  float e = 0.75;
  float2 g = float2(box(q + float2(e, 0.0), h, r) - box(q - float2(e, 0.0), h, r), box(q + float2(0.0, e), h, r) - box(q - float2(0.0, e), h, r));
  float gl = length(g); g = gl > 0.0001 ? g / gl : float2(0.0);
  float2 n = float2(cs * g.x - sn * g.y, sn * g.x + cs * g.y);
  float u = clamp(-d / bevel, 0.0, 1.0); float one = 1.0 - u;
  float z = pow(max(1.0 - pow(one, 2.6), 0.0001), 1.0 / 2.6);
  float slope = pow(one, 1.5) * min(pow(z, -1.35), 3.4);
  float push = bend * slope / 3.0;
  float2 m = c + v / zoom;
  float2 sr = m - n * push * (1.0 - split); float2 sg = m - n * push; float2 sb = m - n * push * (1.0 + split);
  float3 a = float3(under.eval(sr).r, under.eval(sg).g, under.eval(sb).b);
  float3 b = float3(inner.eval(sr).r, inner.eval(sg).g, inner.eval(sb).b);
  float3 thru = a * float3(0.37, 0.595, 1.0);
  float white = smoothstep(0.55, 0.95, min(b.r, b.g));
  float3 col = mix(thru, b, mix(solid, 1.0, white) * smoothstep(0.0, 0.55, u));
  float3 N = normalize(float3(n * slope * 1.15, 1.0));
  float s1 = pow(max(dot(N, normalize(float3(-0.55, -0.85, 0.75))), 0.0), 16.0) * (1.0 - smoothstep(0.55, 1.0, u));
  float s2 = pow(max(dot(N, normalize(float3(0.60, 0.80, 0.55))), 0.0), 12.0) * (1.0 - smoothstep(0.45, 1.0, u));
  col = mix(col, float3(0.80, 0.92, 1.0), lit * 0.34 * pow(one, 5.0));
  col += lit * (0.95 * s1 * float3(1.0) + 0.55 * s2 * float3(0.70, 0.90, 1.0));
  float side = 0.5 + 0.5 * dot(n, normalize(float2(-0.5, -0.85)));
  col += lit * smoothstep(3.2, 1.2, -d) * mix(0.18, 0.75, side * side);
  col += lit * 0.06 * smoothstep(h.y, -h.y, q.y);
  float cover = clamp(0.5 - d, 0.0, 1.0);
  return half4(half3(clamp(col, 0.0, 1.0) * cover), cover);
}
""")


def glass(c, under, inner, x, y, w, h, t, rot=0.0, bend=90.0, split=0.10, zoom=1.0, solid=0.93, lit=1.0, shadow=1.0):
    """A block of glass in the shape of our icon: it bends what lies under it, and inside it the world is the other one."""
    s, r = min(w, h), min(w, h) * CORNER
    for dy, blur, k in ((0.05, 0.05, 0.26), (0.16, 0.13, 0.30)):
        c.save()
        c.translate(x, y + s * dy)
        c.rotate(math.degrees(rot))
        c.drawRRect(skia.RRect.MakeRectXY(box(0, 0, w * 0.95, h * 0.95), r, r), fill(0xFF0A2FB0, k * shadow, s * blur))
        c.restore()
    k = round(t * 48000)
    u = np.array([x, y, w / 2, h / 2, r, rot, s * 0.20, bend, split, zoom, solid, lit, (k * 0.618034) % 1 - 0.5, (k * 0.754878) % 1 - 0.5], np.float32)
    f, clampy = skia.SamplingOptions(skia.FilterMode.kLinear), skia.TileMode.kClamp
    kids = skia.VectorRuntimeEffectChildPtr([skia.RuntimeEffectChildPtr(i.makeShader(clampy, clampy, f)) for i in (under, inner)])
    sh = _GLASS.makeShader(skia.Data.MakeWithCopy(u.tobytes()), skia.SpanRuntimeEffectChildPtr(kids))
    m = max(w, h) * 0.56 + 8
    c.drawRect(box(x, y, 2 * m, 2 * m), skia.Paint(Shader=sh))


# ---------- the wall

SIZE, PITCH, TOP = 236, 196, 150
SAME, YOU = words("same", 760, -0.055), words("you", 760, -0.055)
GAP = 0.24
HOME = (2, 4)  # the word the film begins with: its row, and which one in it


def drift(t):
    return flow(t, (-1, -60), (1.9, 96), (3.2, 470), (5.4, 690), (9.5, 1010))


def bump(t, a, b, d):
    """Up from a to b and down again until d, without a stop on top."""
    return soft(seg(t, a, b)) if t < b else 1 - soft(seg(t, b, d))


def rows(l, t):
    step = (l.width + GAP) * SIZE
    for k in range(-1, 7):
        x0 = ((k * 0.37) % 1) * step - 3 * step + (-1 if k % 2 else 1) * drift(t)
        first = math.floor((-step - x0) / step)
        for n in range(first, first + 7):
            yield k, n, x0 + n * step, TOP + k * PITCH


def home(t):
    """The middle of the first word."""
    step = (SAME.width + GAP) * SIZE
    k, n = HOME
    x = ((k * 0.37) % 1) * step - 3 * step + (-1 if k % 2 else 1) * drift(t) + n * step
    return x + SAME.width * SIZE / 2, TOP + k * PITCH - 0.27 * SIZE


S1, S2, S3 = V("same", 0), V("same", 1), V("same", 2)
LOOK = V("again") - 0.02


def camera(c, t):
    z = math.exp(keys(t, (S2 - 0.14, math.log(3.05)), (S2 + 0.34, math.log(1.78)), (S3 - 0.12, math.log(1.78)), (S3 + 0.50, 0.0))) * (1 + 0.035 * math.exp(-1.1 * t) + 0.02 * max(0, 3 - t) / 3)
    p = clamp((math.log(z) - 0.0) / math.log(3.0))
    hx, hy = home(t)
    x, y = mix(MX, hx, p ** 0.8), mix(MY, hy, p ** 0.8)
    return cam(c, z, x, y, MX, MY)


def ring(k, n):
    dk, dn = abs(k - HOME[0]), abs(n - HOME[1])
    if dk == 0 and dn == 0:
        return S1 - 0.36, 0.05
    if dk <= 1 and dn <= 1:
        return S2 - 0.20 + 0.03 * (dk + dn), 0.022
    return S3 - 0.20 + 0.035 * (dk + dn), 0.018


def front(x, y):
    """When the wave out of the icon reaches a place. It runs in the shape of the icon, not as a circle."""
    d = ((abs(x - MX) / 1.15) ** 4 + abs(y - MY) ** 4) ** 0.25
    return LOOK + 0.02 + 0.80 * (d / 900) ** 0.85


def wall(c, t, white=False):
    ink = WHITE if white else INK
    low = 1.5 + 1.5 * go(t, LOOK + 0.5, LOOK + 2.6, soft)
    if t < LOOK + 1.6:
        for k, n, x, y in rows(SAME, t):
            if c.quickReject(skia.Rect.MakeXYWH(x - 40, y - 260, SAME.width * SIZE + 80, 360)):
                continue
            t0, step = ring(k, n)
            come = (lambda i, px, t0=t0, step=step: t0 + step * i) if t < S3 + 1.4 else None
            away = (lambda i, px, y=y: front(px, y - 70)) if t > LOOK else None
            surf(c, SAME, x, y, SIZE, t, come=come, go_=away, color=ink, light=(WHITE,) * 4 if white else RUN, align="l", much=low)
    if t > LOOK:
        for k, n, x, y in rows(YOU, t):
            surf(c, YOU, x, y, SIZE, t, come=lambda i, px, y=y: front(px, y - 70) + 0.07, align="l", color=WHITE if white else BLUE, light=(WHITE,) * 4 if white else RUN, much=low, settle=1.7)


# ---------- the icon

IN, FOUND = V("so") - 0.16, V("you") - 0.10
MARK = V("are") + 0.42


def block(t):
    """Where the glass is, how large, and how it leans: straight, quick moves that land softly, and no standing still."""
    a, b, d = IN, V("ever") - 0.34, FOUND - 0.20
    x = keys(t, (a, -420), (a + 0.66, 590), (b, 622), (b + 0.56, 1318), (d, 1332), (d + 0.52, MX))
    y = keys(t, (a, 760), (a + 0.66, 392), (b, 400), (b + 0.56, 676), (d, 668), (d + 0.52, MY))
    return x, y


def size(t):
    s = keys(t, (FOUND - 0.20, 520), (FOUND + 0.40, 660), (LOOK - 0.34, 668), (LOOK - 0.02, 560), (LOOK + 0.30, 700, out), (MARK - 0.1, 668), (MARK + 0.34, 600), (SECONDS + 1, 560, lambda p: p))
    return s


def inside(c, t, x, y):
    """The world in the glass: our blue, and the words in white."""
    living(c, skia.Rect.MakeWH(W, H), t)
    with camera(c, t):
        if t < FOUND + 0.5:
            away = lambda i, px: FOUND - 0.16 + 0.00035 * abs(px - x)
            for k, n, wx, wy in rows(SAME, t):
                if abs(wy - y) < 620 and abs(wx + 270 - x) < 800:
                    surf(c, SAME, wx, wy, SIZE, t, go_=away, color=WHITE, light=None, align="l", much=1.5)
    if t > FOUND - 0.2:
        s = 322 * size(t) / 660
        surf(c, YOU, x, y + 0.262 * s, s, t, come=lambda i, px: FOUND - 0.08 + 0.07 * i, go_=(lambda i, px: MARK + 0.05 * i) if t > MARK - 0.1 else None, color=WHITE, light=None, much=1.3)
    if t > MARK:
        m, s = picture(PUBLIC / "m-mark-white.png"), size(t)
        p = ease(seg(t, MARK + 0.10, MARK + 0.66), 0.22, 0.9, 0.30, 1.0)
        c.save()
        rolled(c, x - 0.0186 * s, y, s * 0.72, -92 * (1 - p))
        w = s * 682 / 1024
        image(c, m, box(0, 0, w, w * m.height() / m.width()), a=clamp(p * 3), cover=False)
        c.restore()


_A, _B = skia.Surface(W, H), skia.Surface(W, H)


def draw(c, t):
    k = _A.getCanvas()
    k.save()
    k.drawColor(WHITE)
    g = go(t, LOOK, LOOK + 1.1, out)
    if g > 0:
        k.drawRect(skia.Rect.MakeWH(W, H), fill(WHITE, 1, shader=skia.GradientShader.MakeRadial((MX + 120 * math.sin(t), MY + 80 * math.cos(1.3 * t)), 400 + 900 * g, [fade(0xFF6CB4FF, 0.55 * g), fade(0xFF8FC4FF, 0.26 * g), fade(0xFF8FC4FF, 0)], [0, 0.5, 1])))
    lean = bump(t, 1.70, 2.55, 3.60)
    tilt(k, MX, MY, rx=24 * lean, ry=-13 * lean, rz=-7 * lean, far=2300)
    with cam(k, 1 + 0.20 * lean + 0.05 * go(t, LOOK, SECONDS + 1, lambda p: p), MX, MY), camera(k, t):
        wall(k, t)
    k.restoreToCount(1)
    a = _A.makeImageSnapshot()
    c.drawImage(a, 0, 0)
    if t > IN:
        x, y = block(t)
        s = size(t)
        dt = 1 / 120
        x1, y1 = block(t + dt)
        vx, vy = (x1 - x) / dt, (y1 - y) / dt
        fast = min(math.hypot(vx, vy) / 4200, 1.0)
        w, h = s * (1 + 0.13 * fast), s * (1 - 0.07 * fast)
        rot = clamp(vx / 4200, -1, 1) * 0.10 - 0.055 * math.cos(1.1 * (t - IN)) * (1 - go(t, MARK, MARK + 0.5))
        b = _B.getCanvas()
        b.save()
        m = s * 0.72
        b.clipRect(box(x, y, 2 * m, 2 * m))
        inside(b, t, x, y)
        b.restoreToCount(1)
        glass(c, a, _B.makeImageSnapshot(), x, y, w, h, t, rot=rot, bend=92 * s / 640, zoom=1.0)
