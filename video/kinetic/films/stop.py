"""
Film 1, "Stop."  One blue ball: full stop, two eyes, a world, a button, a head, a day, a full stop again.

Voice: Scroll. Scroll. Scroll. Stop. See? You looked. Now you're curious. One click, and a stranger becomes
a customer. That's what we do, all day long. Let's make them stop. MTC.
"""
from kit import *

V = Voice("stop")
SECONDS = V("mtc") + 2.35
DOT, GAP = 0.118, 0.055  # the ball as a full stop, in em


def lineup(l, size, x=MX, r=DOT):
    """A word with the ball behind it, centred together: where the word begins, where the ball is."""
    left = x - (l.width + GAP + 2 * r) * size / 2
    return left, left + (l.width + GAP + r) * size


# ---------- 1  the wheel

SCROLL, STOP = words("Scroll"), words("Stop")
BIG, CY = 318, 930
BASE = CY + 0.36 * BIG
LAST, ROWS = 16, 27.0  # the row that says Stop, degrees between two rows
HALT = V("stop") + 0.02


def wheel(t):
    a = go(t, V("scroll") - 0.07, V("scroll") + 0.42)
    b = go(t, V("scroll", 1) - 0.08, V("scroll", 1) + 0.42) * 2
    p = seg(t, V("scroll", 2) - 0.08, HALT)
    return a + b + (LAST - 3) * ease(p, 0.50, 0.04, 0.80, 0.90)


def rows(c, t):
    q, size, r = wheel(t), BIG, 690
    gone = go(t, HALT, HALT + 0.34, out)
    sl, _ = lineup(SCROLL, size)
    pl, _ = lineup(STOP, size)
    for k in range(int(q) - 3, int(q) + 5):
        w = (k - q) * ROWS
        if abs(w) > 84 or (k != LAST and gone >= 1):
            continue
        s, co = math.sin(math.radians(w)), math.cos(math.radians(w))
        last = k == LAST
        near = clamp(1 - abs(k - q))
        a = 1 if last else clamp(co * 1.5 - 0.28) * (1 - gone)
        c.save()
        c.translate(0, CY + s * r + (0 if last else math.copysign(gone * 300, w)))
        c.scale(1, co)
        put(c, STOP if last else SCROLL, pl if last else sl, 0.36 * size, size, tone(0xFFC9CED9, INK, near), "l", a=a)
        c.restore()


# ---------- 2  the eyes

OPEN = V("see") - 0.34  # the o leaves its word
SPLIT = V("see") - 0.06
READ = V("you") - 0.16
LOOKED, YOU = words("looked."), words("You")
SL, EYE = 277, 640
LBASE = 1075
YBASE = LBASE - SL * 0.98
O = STOP.g[STOP.find("o")]
OO = (LOOKED.find("o"), LOOKED.find("o", 1))
DIVE = V("now") - 0.26  # into the pupil


def eyes(t):
    """The middle and the size of the two o."""
    left, _ = lineup(STOP, BIG)
    x0, y0 = left - STOP.left * BIG + (O.x + O.cx) * BIG, BASE + O.cy * BIG
    (lx, ly), (rx, _) = (LOOKED.spot(i, MX, LBASE, SL) for i in OO)
    p = go(t, OPEN, OPEN + 0.36)
    s, x, y = mix(BIG, EYE, p), mix(x0, MX, p), mix(y0, CY - 20, p)
    d = go(t, SPLIT, SPLIT + 0.40) * 0.285 * EYE
    q = go(t, READ, READ + 0.40)
    return (mix(x - d, lx, q), mix(y, ly, q)), (mix(x + d, rx, q), mix(y, ly, q)), mix(s, SL, q)


def blink(t, *when):
    v = 1.0
    for w in when:
        v = min(v, 1 - 0.94 * go(t, w, w + 0.07, soft) + 0.94 * go(t, w + 0.09, w + 0.22, soft))
    return v


def gaze(t):
    """Where the eyes look, in em: at each other's word, at us, at what comes next."""
    a, b = SPLIT + 0.34, READ + 0.10
    x = keys(t, (a, 0), (a + 0.14, -0.060), (b, -0.060), (b + 0.16, 0), (DIVE - 0.56, 0), (DIVE - 0.44, 0.055), (DIVE - 0.22, 0.055), (DIVE - 0.08, 0), how=out)
    y = keys(t, (b, 0), (b + 0.12, -0.065), (b + 0.44, -0.065), (b + 0.60, 0), how=out)
    return x, y


def look(c, t):
    two = eyes(t)
    s = two[2]
    lid = blink(t, SPLIT + 0.02, READ + 0.62)
    gx, gy = gaze(t)
    wide = 0.108 + 0.032 * go(t, DIVE - 0.34, DIVE - 0.02, soft)  # curious eyes have wide pupils
    p = go(t, OPEN + 0.02, OPEN + 0.38)
    _, bx = lineup(STOP, BIG)
    for x, y in two[:2]:
        ball(c, mix(bx, x + gx * s, p), mix(BASE - DOT * BIG, y + gy * s * lid, p), mix(DOT * BIG, wide * s, p),
             turn(wheel(t) * 47 + 10 - gy * 500, -p * 200 + gx * 500), 2.0, sy=max(lid, 0.05) if p > 0.9 else 1)
    for x, y in two[:2]:  # the lids are in front of the pupils
        letter(c, O, x - O.cx * s, y - O.cy * s, s, sy=lid)
    put(c, YOU, MX, YBASE, SL, fn=rise(t, READ + 0.10, SL))
    put(c, LOOKED, MX, LBASE, SL, fn=rise(t, READ + 0.14, SL), skip=OO)


def stop_letters(c, t):
    """S, t and p make room for the o."""
    left, _ = lineup(STOP, BIG)
    p = seg(t, OPEN, OPEN + 0.26)
    q = into(p)
    way = {"S": -1, "t": -0.55, "p": 1}
    put(c, STOP, left, BASE, BIG, align="l", skip=(STOP.find("o"),),
        fn=lambda i, g, x: {"dx": way[g.ch] * q * 320, "a": 1 - clamp(p * 1.3 - 0.15), "blur": q * 18})


# ---------- 3  inside the blue

NOW, CURIOUS, CLICK = words("Now you're"), words("curious", SERIF), words("One click")
SC, SN, SK = 262, 118, 206
CBASE = 1000
HIT = V("click") + 0.08
DROP = V.end("curious") + 0.02


def blue(c):
    c.drawPaint(fill(BLUE, shader=down((0xFF2F80FF, 0xFF1D4BFF, 0xFF0A2BE6), 0, H, (0, 0.5, 1))))
    c.drawPaint(fill(WHITE, shader=skia.GradientShader.MakeRadial((MX, 560), 950, [0x46A6D4FF, 0x00A6D4FF])))


def button(t):
    """The white full stop behind "curious" comes down and becomes something to press."""
    left = MX - (CURIOUS.width + 0.03 + 0.15) * SC / 2
    x0, y0, r0 = left + (CURIOUS.width + 0.03 + 0.075) * SC, CBASE - 0.075 * SC, 0.075 * SC
    p = go(t, DROP, DROP + 0.46)
    press = go(t, HIT - 0.07, HIT, soft) - go(t, HIT + 0.02, HIT + 0.22, out)
    return mix(x0, MX, p), mix(y0, 1240, p), mix(r0, 78, p) * (1 - 0.15 * press), left


def curious(c, t):
    bx, by, br, left = button(t)
    off = V("one") - 0.33
    ice = 0xFF9CC0FF
    put(c, NOW, MX, CBASE - 0.93 * SC, SN, WHITE, fn=both(rise(t, V("now") - 0.20, SN * 1.5, pale=ice, color=WHITE), leave(t, off, SN * 1.6)))
    put(c, CURIOUS, left, CBASE, SC, WHITE, "l", fn=both(rise(t, V("curious") - 0.24, SC, span=0.34, dur=0.5, pale=ice, color=WHITE), leave(t, off + 0.04, SC)))
    for k in range(2):  # two soft rings: press me
        p = seg(t, DROP + 0.32 + k * 0.26, DROP + 0.90 + k * 0.26)
        if 0 < p < 1 and t < HIT + 0.3:
            ring(c, bx, by, br + out(p) * 92, 3.5 * (1 - p) + 0.5, WHITE, 0.6 * (1 - p) * clamp(p * 8))
    disc(c, bx, by, br * go(t, V("curious") + 0.16, V("curious") + 0.44, out), WHITE)
    put(c, CLICK, MX, CBASE - 30, SK, WHITE, fn=rise(t, V("one") - 0.05, SK, pale=ice, color=WHITE))


# ---------- 4  a stranger, a customer

ICE = 0xFFDDE2EC
A, STR, CUS = words("A"), words("stranger"), words("customer")
SP, PBASE = 189, 1290
HEAD = (MX, 640, 124)
COME = V("and") - 0.20  # the ball becomes a head
BECOME = V("becomes") + 0.02
CROWD = V.end("customer") + 0.06


def body(c, x, y, r, color, a=1.0, up=1.0, shader=None):
    """Shoulders under a head of radius r at x, y."""
    w, top, h = r * 1.95, y + r * 1.34, r * 1.75
    p = skia.Path()
    p.moveTo(x - w, top + h)
    p.cubicTo(x - w, top + h * 0.30, x - w * 0.62, top, x, top)
    p.cubicTo(x + w * 0.62, top, x + w, top + h * 0.30, x + w, top + h)
    p.cubicTo(x + w, top + h * 1.12, x + w * 0.96, top + h * 1.16, x + w * 0.86, top + h * 1.16)
    p.lineTo(x - w * 0.86, top + h * 1.16)
    p.cubicTo(x - w * 0.96, top + h * 1.16, x - w, top + h * 1.12, x - w, top + h)
    p.close()
    c.save()
    c.translate(x, top + h * 1.16)
    c.scale(1, max(up, 0.001))
    c.translate(-x, -(top + h * 1.16))
    c.drawPath(p, fill(color, a, shader=shader))
    c.restore()


def person(c, x, y, r, blue_, rot, up=1.0, seed=2.0):
    """Grey until the colour comes down from the head."""
    if blue_ < 1:
        body(c, x, y, r, ICE, up=up)
        ball(c, x, y, r, rot, seed, grey=1)
    if blue_ > 0:
        with hole(c, x, y - r, blue_ * r * 5.4):
            body(c, x, y, r, BLUE, up=up, shader=down((0xFF43A4FF, 0xFF1D4BFF, 0xFF0A2BE6), y + r * 1.3, y + r * 3.4, (0, 0.5, 1)))
            ball(c, x, y, r, rot, seed)


@lru_cache(maxsize=None)
def stamp(blue_, kind, px=128):
    """A small finished picture of a person, for the crowd."""
    s = skia.Surface(px * 4, px * 5)
    person(s.getCanvas(), px * 2, px * 1.2, px * 0.95, blue_, turn(40 * kind + 20, 70 * kind), seed=2.0 + kind)
    return s.makeImageSnapshot()


def crowd(c, t):
    """Everybody else comes in from all sides, grey, then blue, from the middle to the outside."""
    x0, y0, r = HEAD
    wide = mix(2.6, 1, go(t, CROWD, CROWD + 0.42))
    for j in range(-6, 7):
        for i in range(-6, 7):
            far = math.hypot(i, j * 1.1)
            if not far or far > 5.7:
                continue
            b = soft(clamp((t - CROWD - 0.16 - far * 0.055) / 0.3))
            kind, k = (i * 7 + j * 3) % 5, r / (128 * 0.95)
            x, y = x0 + i * 560 * wide, y0 + j * 640 * wide
            rect = skia.Rect.MakeXYWH(x - 256 * k, y - 153.6 * k, 512 * k, 640 * k)
            if b < 1:
                image(c, stamp(0, kind), rect, cover=False)
            if b > 0:
                with hole(c, x, y - r, b * r * 5.4):
                    image(c, stamp(1, kind), rect, cover=False)


def roll(c, t):
    """stranger > customer: eight letters each, the last two stay."""
    size, full = SP, A.width + 0.24
    p = [go(t, BECOME + i * 0.032, BECOME + 0.42 + i * 0.032) for i in range(8)]
    q = go(t, BECOME + 0.02, BECOME + 0.50)
    left = MX - mix(full + STR.width, full + CUS.width, q) * size / 2
    f = both(rise(t, V("a") - 0.10, size), leave(t, CROWD - 0.04, size))
    put(c, A, left, PBASE, size, align="l", fn=f)
    for i in range(8):
        g, h = STR.g[i], CUS.g[i]
        x = left + (full - mix(STR.left, CUS.left, q) + mix(g.x + g.cx, h.x + h.cx, q)) * size
        d = f(i, g, x)
        col = tone(d["color"], BLUE, p[i])
        if g.ch == h.ch or p[i] <= 0 or p[i] >= 1:
            k = h if p[i] >= 1 else g
            letter(c, k, x - k.cx * size, PBASE + d["dy"], size, col, d["a"], blur=d["blur"])
        else:
            drum(c, [(g, col), (h, col)], x, PBASE, size, p[i])


# ---------- 5  all day long

THATS, WEDO, ALLDAY = words("That's what"), words("we do"), words("all day")
L_, N_ = words("l"), words("ng")
SD, DY1 = 166, 900
SX = 226  # "all day long" may be bigger
DY2 = DY1 + SD * 1.10
DX2 = DY1 + SX * 1.06
OW, MANY = 0.55, 5  # one o of the long word in em, how many there are in the end
SINK = CROWD + 0.58  # the crowd runs into the full stop
ALL = V("all") - 0.16
END = V("let's") - 0.36


def dot_do(t):
    left, x = lineup(WEDO, SD)
    return left, x, DY2 - DOT * SD


def thats(c, t):
    off = lambda: leave(t, ALL - 0.06, SD)
    put(c, THATS, MX, DY1, SD, fn=both(rise(t, V("that's") - 0.12, SD), off()))
    put(c, WEDO, dot_do(t)[0], DY2, SD, align="l", fn=both(rise(t, V("we") - 0.16, SD), off()))


def day(c, t):
    _, bx, by = dot_do(t)
    put(c, ALLDAY, MX, DY1, SX, fn=both(rise(t, ALL + 0.13, SX), leave(t, END - 0.04, SX)))
    n = 1 + (MANY - 1) * go(t, V("long") - 0.02, V("long") + 0.74, lambda p: ease(p, 0.45, 0, 0.2, 1))
    full = L_.width + 0.085 + OW * n + 0.055 + N_.width
    x = MX - full * SX / 2
    for l, xx in ((L_, x), (N_, x + (full - N_.width) * SX)):
        put(c, l, xx, DX2, SX, align="l", fn=both(rise(t, V("long") - 0.30, SX), leave(t, END - 0.04, SX)))
    # The o are the hours: pale in the morning, deep at night.
    come, back, hours = go(t, ALL, ALL + 0.42), go(t, END - 0.06, END + 0.30), clamp((n - 1) / (MANY - 1))
    ex, ey, er = ending(t)
    for k in range(MANY - 1, -1, -1):
        if k and n <= 1.001:
            continue
        ox, oy = x + (L_.width + 0.085 + OW * (min(k, n - 1) + 0.5)) * SX, DX2 - 0.268 * SX
        px, py = mix(mix(bx, ox, come), ex, back), mix(mix(by, oy, come), ey, back)
        pr = mix(mix(DOT * SD, 0.258 * SX, come), er, back)
        ball(c, px, py, pr, turn(20 + 26 * k * hours, 30 + 200 * come + 40 * k * hours + 160 * back), 2.0,
             pale=(0.62, 0.30, 0.04, 0, 0)[k] * hours * (1 - back), night=(0, 0, 0, 0.42, 0.9)[k] * hours * (1 - back))


# ---------- 6  let's make them stop

MAKE, THEM, STOP2, SCR2 = words("Let's make"), words("them"), words("stop"), words("scroll")
SE, EY1 = 181, 760
EY2, EY3 = EY1 + SE * 1.08, EY1 + SE * 2.16
OFF = V("mtc") - 0.50


def ending(t):
    return lineup(STOP2, SE)[1], EY3 - DOT * SE, DOT * SE


def finale(c, t):
    put(c, MAKE, MX, EY1, SE, fn=both(rise(t, END + 0.24, SE), leave(t, OFF, SE)))
    put(c, THEM, MX, EY2, SE, fn=both(rise(t, V("them") - 0.16, SE), leave(t, OFF, SE)))
    # Once more the wheel, in a narrow window, and it stops for good.
    halt = V("stop", 1) + 0.02
    q, r, cy = 9 * ease(seg(t, END + 0.22, halt), 0.30, 0.1, 0.78, 0.92), 250, EY3 - 0.27 * SE
    come = go(t, END + 0.24, END + 0.44, soft)
    if t > halt:
        put(c, STOP2, lineup(STOP2, SE)[0], EY3, SE, align="l", fn=leave(t, OFF, SE))
    elif come > 0:
        with window(c, MX, EY3 - 0.27 * SE, 620, 1.22 * SE):
            for k in range(max(0, int(q) - 1), min(10, int(q) + 3)):
                w = (k - q) * 46
                if abs(w) > 84:
                    continue
                l = STOP2 if k == 9 else SCR2
                c.save()
                c.translate(0, cy + math.sin(math.radians(w)) * r)
                c.scale(1, math.cos(math.radians(w)))
                put(c, l, lineup(l, SE)[0], 0.27 * SE, SE, INK, "l", a=come)
                c.restore()


# ---------- the whole film

def zoom(t):
    return flow(t, (0, 1.0), (HALT, 1.03), (OPEN, 1.075), (SPLIT + 0.30, 1.0), (DIVE - 0.1, 1.06), (DIVE + 0.24, 1.11), (DIVE + 0.42, 1.0),
                (HIT, 1.07), (HIT + 0.4, 1.02), (COME + 0.3, 1.0), (CROWD, 1.06), (CROWD + 0.5, 1.0), (ALL, 1.045), (ALL + 0.4, 1.0), (END, 1.05),
                (END + 0.3, 1.0), (OFF, 1.06), (OFF + 0.5, 1.0), (SECONDS, 1.03))


def draw(c, t):
    z = zoom(t)
    to = lambda x, y: (MX + (x - MX) * z, MY + (y - MY) * z)
    if t < DIVE + 0.5:
        ground(c, PAPER)
        with cam(c, z, MX, MY):
            if t < OPEN:
                rows(c, t)
                x = mix(lineup(SCROLL, BIG)[1], lineup(STOP, BIG)[1], go(t, V("scroll", 2), HALT - 0.02, soft))
                ball(c, x, BASE - DOT * BIG, DOT * BIG, turn(wheel(t) * 47 + 10, 0), 2.0)
            else:
                stop_letters(c, t)
                look(c, t)
    if DIVE - 0.02 < t < HIT + 0.5:  # into the right pupil
        _, (rx, ry), s = eyes(t)
        x, y = to(rx + gaze(t)[0] * s, ry)
        with hole(c, x, y, mix(0.138 * s * z * 0.15, 1750, go(t, DIVE, DIVE + 0.42, lambda p: ease(p, 0.6, 0, 0.3, 1)))):
            blue(c)
            with cam(c, z, MX, MY):
                curious(c, t)
    if t >= HIT:  # and out of the button: everything turns to paper
        bx, by, br, _ = button(t)
        x, y = to(bx, by)
        with hole(c, x, y, mix(br * 0.9, 1750, go(t, HIT + 0.02, HIT + 0.44, lambda p: ease(p, 0.5, 0, 0.3, 1)))):
            paper(c, t, z)
    if DROP + 0.1 < t < COME + 0.6:
        tip = arc(go(t, DROP + 0.14, HIT - 0.16, lambda p: ease(p, 0.5, 0, 0.12, 1)), (1010, 1800), (MX + 12, 1256), 0.16)
        q = go(t, COME - 0.06, COME + 0.40, into)
        if q > 0:
            tip = arc(q, tip, (1200, 1560), -0.1)
        with cam(c, z, MX, MY):
            arrow(c, *tip, 6.4, press=go(t, HIT - 0.07, HIT, soft) - go(t, HIT + 0.04, HIT + 0.2, out))


def paper(c, t, z):
    ground(c, PAPER)
    with cam(c, z, MX, MY):
        if t < COME + 0.5:
            put(c, CLICK, MX, CBASE - 30, SK, INK, fn=leave(t, COME, SK))
        if t < SINK + 0.5:
            people(c, t)
        if V("that's") - 0.2 < t < ALL + 0.5:
            thats(c, t)
        if ALL <= t < END + 0.40:
            day(c, t)
        if t > END:
            if END + 0.40 <= t < OFF:
                ball(c, *ending(t), turn(20, 30 + 360), 2.0)
            finale(c, t)
        if t >= OFF:
            sign(c, t, OFF, V("mtc"), *ending(t), rot=(20, 30 + 360))


def people(c, t):
    _, by, br, _ = button(t)
    x0, y0, r0 = HEAD
    _, dx, dy = dot_do(t)
    # The camera pulls back until the whole crowd is one blue dot: the full stop of the next line.
    k = math.exp(keys(t, (CROWD, 0), (CROWD + 0.40, math.log(0.30), lambda p: ease(p, 0.5, 0, 0.3, 0.9)),
                      (SINK, math.log(0.262), lambda p: p), (SINK + 0.40, math.log(0.0079), lambda p: ease(p, 0.5, 0.05, 0.25, 1))))
    far = go(t, SINK, SINK + 0.36)
    one = clamp((0.03 - k) / 0.016) if t > SINK else 0
    with cam(c, k, x0, y0 + 180 * go(t, CROWD, CROWD + 0.4), mix(mix(MX, MX, far), dx, far), mix(mix(y0, MY, go(t, CROWD, CROWD + 0.4)), dy, far)):
        with layer(c, 1 - one):
            if t > CROWD:
                crowd(c, t)
            p = go(t, COME, COME + 0.38)
            y, r, rot = mix(by, y0, p), mix(br, r0, p), turn(20 + 200 * (1 - p), 30)
            up = go(t, COME + 0.14, COME + 0.50, out)
            if t < BECOME:
                body(c, MX, y, r, ICE, up=up)
                ball(c, MX, y, r, rot, 2.0, grey=go(t, COME + 0.10, COME + 0.40, soft))
            else:
                person(c, MX, y, r, go(t, BECOME + 0.02, BECOME + 0.52, soft), rot, up=up)
            if t < CROWD + 0.4:
                roll(c, t)
    if one > 0 and t < ALL:
        ball(c, dx, dy, DOT * SD, turn(20, 30), 2.0, a=one)
