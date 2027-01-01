"""
Film 2, "Everything."  A talk. The client speaks in black, MTC answers in blue. Three dots, somebody is typing:
they become the o, the o and the dot of "logo?", three real logos, the lights of a browser, and in the end one ball.

Voice: Hey, can you make us a logo? Sure. And a website? Of course. And a video? You're watching it.
So, who do I call? Just us. One team, for all of it. MTC.
"""
from kit import *

V = Voice("everything")
SECONDS = V("mtc") + 2.3
WORK = "public/media/work/"
PALE = 0xFFB4BCCD
BLUES = ((0xFF2F80FF, 0xFF1D4BFF, 0xFF0A2BE6), 0, H, (0, 0.5, 1))


# ---------- the three dots

ROW = 1000


def typing(t, k, x=MX, y=ROW, gap=118):
    """Three dots that jump one after another, like in a chat."""
    u = ((t - 0.13 * k) % 0.95) / 0.95
    hop = math.sin(math.pi * clamp(u / 0.48)) ** 2
    # In the first moment the dots are big and alone in the picture.
    big = 1 - go(t, 0.10, 0.62)
    return x + (k - 1) * (gap + 92 * big), y - (30 + 26 * big) * hop - 70 * big, 35 + 33 * big


LOGO_, SL = words("logo?"), 338
LB = 1060
OO = (LOGO_.find("o"), LOGO_.find("o", 1))


def parts(path, k):
    """One outline of a letter: 0 is the outer one."""
    out_, n = skia.Path(), -1
    for verb, pts in path:
        if verb == skia.Path.kMove_Verb:
            n += 1
        if n != k:
            continue
        if verb == skia.Path.kMove_Verb:
            out_.moveTo(pts[0])
        elif verb == skia.Path.kLine_Verb:
            out_.lineTo(pts[1])
        elif verb == skia.Path.kQuad_Verb:
            out_.quadTo(pts[1], pts[2])
        elif verb == skia.Path.kCubic_Verb:
            out_.cubicTo(pts[1], pts[2], pts[3])
        elif verb == skia.Path.kClose_Verb:
            out_.close()
    return out_


O = words("o").g[0]
RIM, EYE = parts(O.path, 0), parts(O.path, 1)
if RIM.getBounds().width() < EYE.getBounds().width():
    RIM, EYE = EYE, RIM
Q = words("?").g[0]
HOOK, QDOT = sorted((parts(Q.path, 0), parts(Q.path, 1)), key=lambda p: p.getBounds().top())
QB = QDOT.getBounds()


def circle_to_o(c, x, y, size, grow, open_, color):
    """A dot that becomes an o: first it grows, then it opens."""
    p = skia.Path()
    m = skia.Matrix()
    m.setScale(grow, grow, O.cx, O.cy)
    RIM.transform(m, p)
    c.save()
    c.translate(x - O.cx * size, y - O.cy * size)
    c.scale(size, size)
    if open_ > 0:
        q = skia.Path()
        m.setScale(open_, open_, O.cx, O.cy)
        EYE.transform(m, q)
        p = skia.Op(p, q, skia.PathOp.kDifference_PathOp)
    c.drawPath(p, fill(color))
    c.restore()


def in_word(l, x, y, size, k):
    """Where dot k lives in "logo?"."""
    if k < 2:
        return (*l.spot(OO[k], x, y, size), 0.255 * size)
    g = l.g[l.n - 1]
    return l.at(x, size) + (g.x + QB.centerX()) * size, y + QB.centerY() * size, QB.width() / 2 * size * 1.18


# ---------- 1  a logo?

HEY, MAKE = words("Hey, can you"), words("make us a")
AND = words("And a")
S1 = 148
T_LOGO = V("logo") - 0.16
T_OPEN = V("sure") + 0.62
T_AND = V("and") - 0.24


def ask(c, t):
    off = lambda: leave(t, T_LOGO + 0.02, S1)
    put(c, HEY, MX, 680, S1, fn=both(spoken(t, HEY, [V("hey"), V("can"), V("you")], S1), off()))
    put(c, MAKE, MX, 680 + S1 * 1.12, S1, fn=both(spoken(t, MAKE, [V("make"), V("us"), V("a")], S1), off()))


def guides(c, t):
    """The lines a designer draws around letters."""
    a, b = V("sure") - 0.30, T_OPEN - 0.04
    p, gone = go(t, a, a + 0.46), go(t, b, b + 0.22, soft)
    if p <= 0 or gone >= 1:
        return
    al = 0.62 * (1 - gone)
    for k, e in enumerate((-0.735, -0.55, 0, 0.212)):
        y, q = LB + e * SL, go(t, a + 0.03 * k, a + 0.42 + 0.03 * k)
        c.drawLine(MX - 560 * q, y, MX + 560 * q, y, line(BLUE, 2.2, al, cap=False))
    x0 = LOGO_.at(MX, SL)
    for i, g in enumerate(LOGO_.g):
        x, q = x0 + (g.x + g.box[0]) * SL, go(t, a + 0.10 + 0.03 * i, a + 0.50 + 0.03 * i)
        c.drawLine(x, 905 - 420 * q, x, 905 + 420 * q, line(BLUE, 2.2, al * 0.6, cap=False))
    for k in range(2):
        x, y, _ = in_word(LOGO_, MX, LB, SL, k)
        q = go(t, a + 0.12 + 0.06 * k, a + 0.62 + 0.06 * k)
        arc_ = skia.Path()
        for r in (0.298 * SL, 0.155 * SL):
            arc_.addArc(box(x, y, 2 * r, 2 * r), -90, 359.9 * q)
        c.drawPath(arc_, line(BLUE, 2.6, al * 1.3))
    for i, top in ((0, -0.735), (0, 0), (2, -0.55), (2, 0.212)):
        g = LOGO_.g[i]
        for ex in (g.box[0], g.box[2]):
            s = 15 * go(t, a + 0.26, a + 0.46, out)
            r = box(x0 + (g.x + ex) * SL, LB + top * SL, s, s)
            c.drawRect(r, fill(WHITE, 1 - gone))
            c.drawRect(r, line(BLUE, 3, 1 - gone, cap=False))


def bubble(c, t, t0, t1, text, x, y, size=92):
    """An answer of MTC: comes from below, leaves quicker."""
    l = words(text)
    p, q = go(t, t0, t0 + 0.36, out), go(t, t1, t1 + 0.20, into)
    if p <= 0 or q >= 1:
        return
    w, h = l.width * size + 104, size * 1.72
    c.save()
    c.translate(x, y + (1 - p) * 90 - q * 60)
    s = mix(0.72, 1, p)
    c.scale(s, s)
    r = skia.Rect.MakeXYWH(-w, -h, w, h)
    a = clamp(p * 2.4) * (1 - q)
    shape = skia.RRect()
    shape.setRectRadii(r, [(h / 2, h / 2), (h / 2, h / 2), (16, 16), (h / 2, h / 2)])
    with layer(c, a):
        c.drawRRect(shape.makeOffset(0, 30), fill(0xFF0A2BE6, 0.28, 30))
        c.drawRRect(shape, fill(BLUE, shader=down((0xFF2E86FF, 0xFF1D4BFF), -h, 0)))
        put(c, l, -w / 2, -h / 2 + size * 0.34, size, WHITE, fn=rise(t, t0 + 0.04, size, span=0.02, dur=0.3, pale=0xFF9CC0FF, color=WHITE))
    c.restore()


# ---------- 2  three real logos

COINS = ((MX - 168, 610, 236, WORK + "d12-construction-engineering-brand-identity/09-facade.webp", (0.78, 0.53), 2.15),
         (MX + 172, 960, 236, WORK + "pixel-print/14-paper-bag.webp", (0.485, 0.55), 1.32),
         (MX - 138, 1318, 236, WORK + "summit-balkans/11-helmet.webp", (0.50, 0.50), 1.28))


def coin(c, k, x, y, r, t):
    *_, path, focus, zoom_ = COINS[k]
    with hole(c, x, y, r):
        image(c, picture(path, 2000), box(x, y, 2 * r, 2 * r), focus=focus, zoom=zoom_ * (1.10 - 0.05 * clamp((t - T_OPEN) / 1.4)))


# ---------- 3  a website?

WEB, SW = words("website?"), 214
WIN = (MX, 1168, 868, 640)
T_WEB = V("website") - 0.14
T_VID = V("and", 1) - 0.26
LIGHTS = (0xFFFF5F57, 0xFFFEBC2E, 0xFF28C840)


def light(k):
    x, y, w, h = WIN
    return x - w / 2 + 44 + k * 35, y - h / 2 + 37, 11


def browser(c, x, y, w, h, scroll, a=1.0, lights=True):
    r = box(x, y, w, h)
    card(c, r, 34 * w / 868, WHITE, a, shadow=1.0 * a)
    k = w / 868
    if lights:
        for i in range(3):
            lx, ly, lr = light(i)
            disc(c, x + (lx - WIN[0]) * k, y + (ly - WIN[1]) * k, lr * k, LIGHTS[i], a)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(r, 34 * k, 34 * k), True)
    bar = skia.Rect.MakeXYWH(x - 170 * k, y - h / 2 + 19 * k, 340 * k, 36 * k)
    c.drawRRect(skia.RRect.MakeRectXY(bar, 18 * k, 18 * k), fill(0xFFF0F2F7, a))
    put(c, words("Leo GmbH", track=-0.01), x, y - h / 2 + 45 * k, 22 * k, 0xFF6B7280, a=a)
    im = picture("video/kinetic/media/leo-page.webp", 1161)
    top = y - h / 2 + 74 * k
    ih = w * im.height() / im.width()
    c.clipRect(skia.Rect.MakeLTRB(x - w / 2, top, x + w / 2, y + h / 2), True)
    image(c, im, skia.Rect.MakeXYWH(x - w / 2, top - scroll * k, w, ih), a=a, cover=False)
    c.restore()


def website(c, t):
    off = lambda: leave(t, T_VID - 0.16, SW)
    put(c, AND, MX, 530, S1, fn=both(spoken(t, AND, [V("and"), V("a", 1)], S1), off()))
    put(c, WEB, MX, 530 + 196, SW, fn=both(spoken(t, WEB, [V("website")], SW), off()))
    p = go(t, T_WEB, T_WEB + 0.62)
    if p <= 0:
        return
    x, y, w, h = WIN
    q = go(t, T_VID - 0.14, T_VID + 0.20, into)
    scroll = 330 * go(t, V("course") + 0.02, V("course") + 1.0, lambda u: ease(u, 0.6, 0, 0.2, 1))
    c.save()
    c.translate(0, 260 * (1 - p) + 40 * q)
    tilt(c, x, y, rx=mix(52, 0, p) - 60 * q, ry=mix(-16, 0, p))
    k = mix(0.62, 1, p) * (1 - 0.25 * q)
    c.translate(x, y)
    c.scale(k, k)
    c.translate(-x, -y)
    with layer(c, clamp(p * 3.2) * (1 - clamp(q * 1.3))):
        browser(c, x, y, w, h, scroll, lights=t > T_WEB + 0.60)
    c.restore()


# ---------- 4  a video?

VIDEO, SV = words("video?"), 290
VB = 1030
T_V = V("video") - 0.16
T_OUT = V("you're") - 0.10  # the picture turns out to be a film
VG, IG, OG = (VIDEO.g[VIDEO.find(ch)] for ch in "vio")


def vee(c, x, y, size, p, color):
    """The v of video closes its notch, turns, and is a play button."""
    b = VG.box
    top, bot, mid = b[1], b[3], (b[0] + b[2]) / 2
    arm, foot = 0.118, 0.062
    notch = mix(bot - 0.155, top, clamp(p * 1.6))
    pts = [(b[0], top), (mix(b[0] + arm, mid - 0.01, clamp(p * 1.6)), top), (mid, notch), (mix(b[2] - arm, mid + 0.01, clamp(p * 1.6)), top),
           (b[2], top), (mix(mid + foot, mid + 0.004, p), bot), (mix(mid - foot, mid - 0.004, p), bot)]
    path = skia.Path()
    for i, (a, d) in enumerate(pts):
        (path.lineTo if i else path.moveTo)(a - mid, d - (top + bot) / 2)
    path.close()
    c.save()
    c.translate(x - 0.045 * size * p, y)
    c.rotate(-90 * p)
    s = size
    c.scale(s, s)
    c.drawPath(path, fill(color))
    if p > 0:
        c.drawPath(path, line(color, 0.05 * p))
    c.restore()


def video(c, t):
    """What the client sees until the picture turns out to be a film."""
    put(c, AND, MX, 690, S1, fn=spoken(t, AND, [V("and", 1), V("a", 2)], S1))
    f = spoken(t, VIDEO, [V("video")], SV, each=0.022)
    x0 = VIDEO.at(MX, SV)
    put(c, VIDEO, MX, VB, SV, fn=f, skip=(0, VIDEO.find("i"), VIDEO.find("o"), VIDEO.n - 1))
    d = f(0, VG, 0)
    if d["a"] > 0:
        vee(c, x0 + (VG.x + VG.cx) * SV, VB + VG.cy * SV + d["dy"], SV, go(t, V("video") + 0.16, V("video") + 0.60), tone(d["color"], BLUE, go(t, V("video") + 0.16, V("video") + 0.5)))
    # i without its dot, ? without its dot: the three dots bring them
    i = VIDEO.find("i")
    stem, dot_ = sorted((parts(IG.path, 0), parts(IG.path, 1)), key=lambda p: -p.getBounds().height())
    for path, g, n in ((stem, IG, i), (HOOK, VIDEO.g[-1], VIDEO.n - 1)):
        d = f(n, g, 0)
        c.save()
        c.translate(x0 + g.x * SV, VB + d["dy"])
        c.scale(SV, SV)
        c.drawPath(path, fill(d["color"], d["a"], d["blur"] / SV))
        c.restore()


def in_video(k):
    x0 = VIDEO.at(MX, SV)
    if k == 1:
        return x0 + (OG.x + OG.cx) * SV, VB + OG.cy * SV, 0.255 * SV
    if k == 0:
        b = sorted((parts(IG.path, 0), parts(IG.path, 1)), key=lambda p: p.getBounds().height())[0].getBounds()
        return x0 + (IG.x + b.centerX()) * SV, VB + b.centerY() * SV, b.width() / 2 * SV * 1.1
    g = VIDEO.g[-1]
    return x0 + (g.x + QB.centerX()) * SV, VB + QB.centerY() * SV, QB.width() / 2 * SV * 1.18


# ---------- 5  you're watching it

YOURE, WATCH = words("You're"), words("watching it.")
SY = 152
REEL = (MX, 1130, 486, 864)  # the phone on the blue, its screen has the shape of this film


def reel(c, x, y, w, h, inside, a=1.0):
    """A phone whose screen shows what inside() draws in full size."""
    k = w / 486
    card(c, box(x, y, w + 26 * k, h + 26 * k), 66 * k, 0xFF07090F, a, shadow=1.3 * a, lift=k)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(box(x, y, w, h), 54 * k, 54 * k), True)
    c.translate(x - w / 2, y - h / 2)
    c.scale(w / W, h / H)
    inside(c)
    # The line every film has at its foot.
    c.restore()


def watching(c, t):
    """The blue world around the film."""
    c.drawPaint(fill(BLUE, shader=down(*BLUES)))
    ice = 0xFF9CC0FF
    put(c, YOURE, MX, 400, SY, WHITE, fn=spoken(t, YOURE, [V("you're")], SY, lead=0.02, pale=ice, color=WHITE))
    put(c, WATCH, MX, 400 + SY * 1.08, SY, WHITE, fn=spoken(t, WATCH, [V("watching"), V("it")], SY, lead=0.06, pale=ice, color=WHITE))
    x, y, w, h = REEL

    def inside(c):
        ground(c, PAPER)
        with cam(c, zoom(t), MX, MY):
            video(c, t)
            dots(c, t)
        # The line every film has at its foot, as far as this one really is.
        p, a = clamp(t / SECONDS), go(t, T_OUT, T_OUT + 0.24, soft)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(90, 1730, 900, 16), 8, 8), fill(INK, 0.12 * a))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(90, 1730, 900 * p, 16), 8, 8), fill(BLUE, a))
        disc(c, 90 + 900 * p, 1738, 26, BLUE, a)

    reel(c, x, y, w, h, inside)


def pull(c, t, t0, dur, rect, draw_):
    """The camera leaves a screen: it was the whole picture, now it is one thing among others."""
    x, y, w, h = rect
    p = go(t, t0, t0 + dur, lambda u: ease(u, 0.62, 0, 0.16, 1))
    z = math.exp(mix(math.log(W / w), 0, p))
    # so that the screen stays in the picture while it shrinks
    f = (z - 1) / (W / w - 1)
    with cam(c, z, mix(MX, x, f), mix(H / 2, y, f), mix(MX, W / 2, f), mix(H / 2, H / 2, f)):
        draw_(c, t)


# ---------- 6  who do I call?

T_ALL = V.end("it") + 0.10
THING = ((262, 905, 148), (500, 1120, 640, 464), (812, 1250, 236, 420))
SO, CALL = words("So, who"), words("do I call?")
SQ = 168
T_DOTS = V("so") + 0.30


def things(c, t):
    ground(c, PAPER)
    put(c, SO, MX, 470, SQ, fn=both(spoken(t, SO, [V("so"), V("who")], SQ), leave(t, T_ONE - 0.10, SQ)))
    put(c, CALL, MX, 470 + SQ * 1.08, SQ, fn=both(spoken(t, CALL, [V("do"), V("i"), V("call")], SQ), leave(t, T_ONE - 0.10, SQ)))
    for k in (1, 0, 2):
        p = go(t, T_DOTS + 0.05 * k, T_DOTS + 0.42 + 0.05 * k)
        if p >= 1:
            continue
        x, y = THING[k][:2]
        y += (-9, 0, 12)[k] * (t - T_ALL - 0.5)
        dx, dy, dr = typing(t, k, y=ROW - 20)
        x, y = mix(x, dx, p), mix(y, dy, p)
        a = 1 - clamp((p - 0.62) / 0.3)
        disc(c, x, y, mix(20, dr, p), PALE, clamp((p - 0.4) / 0.3))
        with layer(c, a):
            s = mix(1, 0.20, p)
            w, h = THING[k][2], THING[k][-1]
            if k == 0:
                r = w * mix(1, 0.24, p)
                disc(c, x, y + 16, r, 0xFF101A3C, 0.22, 22)
                coin(c, 2, x, y, r, t)
            elif k == 1:
                browser(c, x, y, w * s, h * s, 120)
            else:
                reel(c, x, y, w * s, h * s, lambda c: watching(c, t))


# ---------- 7  just us

T_ONE = V("just") - 0.30
JUST, SJ = words("Just us"), 236
NE, FOR = words("ne team,"), words("for all of it.")
SF = 176
T_TEAM = V("one") - 0.20
OFF = V("mtc") - 0.52


def full_stop():
    w = (JUST.width + 0.055 + 0.236) * SJ
    left = MX - w / 2
    return left, left + (JUST.width + 0.055 + 0.118) * SJ, 1000 - 0.118 * SJ, 0.118 * SJ


BIGO = 0.365 * SF


def one_team():
    w = 2 * BIGO + 0.085 * SF + NE.width * SF
    left = MX - w / 2
    return left + 2 * BIGO + 0.085 * SF, left + BIGO, 930 - 0.362 * SF, BIGO


def us(c, t):
    left, bx, by, br = full_stop()
    p = go(t, T_ONE, T_ONE + 0.42)
    q = go(t, T_TEAM, T_TEAM + 0.44)
    nx, ox, oy, orr = one_team()
    if t < T_ONE + 0.42:
        for k in (0, 2, 1):
            x, y, r = typing(t, k, y=ROW - 20)
            x, y, r = mix(x, bx, p), mix(y, by, p), mix(r, br, p)
            disc(c, x, y, r, PALE)
            ball(c, x, y, r, turn(20, 30), 2.0, a=clamp(p * 1.5))
    elif t < OFF:
        ball(c, mix(bx, ox, q), mix(by, oy, q), mix(br, orr, q), turn(20, 30 - 300 * q + 14 * (t - T_TEAM)), 2.0)
    put(c, JUST, left, 1000, SJ, align="l", fn=both(spoken(t, JUST, [V("just"), V("us", 1)], SJ), leave(t, T_TEAM - 0.02, SJ)))
    off = lambda: leave(t, OFF, SF)
    put(c, NE, nx, 930, SF, align="l", fn=both(spoken(t, NE, [V("one") + 0.05, V("team")], SF), off()))
    put(c, FOR, MX, 930 + SF * 1.10, SF, fn=both(spoken(t, FOR, [V("for"), V("all"), V("of", 1), V("it", 1)], SF), off()))
    if t >= OFF:
        sign(c, t, OFF, V("mtc"), ox, oy, orr, rot=(20, 30 - 300 + 14 * (OFF - T_TEAM)))


# ---------- the dots through the film

def pose(t, k):
    """Middle and radius of dot k, and what it is: colour, how far open it is, how much of a picture."""
    s = 0.035 * k
    a = typing(t, k)
    p1 = go(t, T_LOGO + s, T_LOGO + 0.40 + s)
    p2 = go(t, T_OPEN + s, T_OPEN + 0.50 + s)
    p3 = go(t, T_AND - 0.10 + s, T_AND + 0.30 + s)
    p4 = go(t, T_WEB - 0.02 + s, T_WEB + 0.52 + s)
    p5 = go(t, T_VID + 0.04 + s, T_VID + 0.50 + s)
    w = in_word(LOGO_, MX, LB, SL, k)
    u = typing(t, k, y=690)
    pts = [a, w, COINS[k][:3], u, light(k), in_video(k)]
    v = a
    for p, q in zip((p1, p2, p3, p4, p5), pts[1:]):
        v = tuple(mix(x, y, p) for x, y in zip(v, q))
    return v, (p1, p2, p3, p4, p5)


def dots(c, t):
    for k in range(3):
        (x, y, r), (p1, p2, p3, p4, p5) = pose(t, k)
        col = tone(PALE, INK, p1)
        col = tone(col, PALE, p3)
        col = tone(col, LIGHTS[k], clamp(p4 * 1.4 - 0.4))
        col = tone(col, INK, p5)
        if p2 <= 0 and k < 2:
            g = r / (0.255 * SL)
            circle_to_o(c, x, y, SL, g, clamp(p1 * 1.7 - 0.7), col)
        elif p2 > 0 and p3 < 1:
            disc(c, x, y, r, INK if k == 2 or p2 < 1 else INK, 1 - p3 if p2 >= 1 else 1)
            inner = mix(0.155 * SL if k < 2 else 0, r, clamp(p2 * 1.25)) if p2 < 1 else r
            if p2 < 0.25 and k < 2:
                disc(c, x, y, inner, PAPER)
            with layer(c, 1 - clamp((p3 - 0.35) / 0.4)):
                coin(c, k, x, y, inner * (1 if k == 2 or p2 > 0.02 else 1), t)
            if p3 > 0:
                disc(c, x, y, r, PALE, clamp((p3 - 0.35) / 0.4))
        elif p5 > 0 and k == 1:
            circle_to_o(c, x, y, SV, r / (0.255 * SV), clamp(p5 * 1.7 - 0.7), col)
        else:
            disc(c, x, y, r, col)


# ---------- the whole film

def zoom(t):
    return flow(t, (0, 1.0), (T_LOGO, 1.05), (T_LOGO + 0.4, 1.0), (T_OPEN, 1.06), (T_OPEN + 0.5, 1.0), (T_AND, 1.045), (T_AND + 0.5, 1.0), (T_VID, 1.045),
                (T_VID + 0.5, 1.0), (T_OUT, 1.02))


def draw(c, t):
    if t < T_VID + 0.30:
        ground(c, PAPER)
        with cam(c, zoom(t), MX, MY):
            if t < T_LOGO + 0.6:
                ask(c, t)
            if T_LOGO - 0.1 < t < T_OPEN + 0.5:
                guides(c, t)
                lg = both(spoken(t, LOGO_, [V("logo")], SL, each=0.02), leave(t, T_OPEN - 0.04, SL))
                put(c, LOGO_, MX, LB, SL, fn=lg, skip=(*OO, LOGO_.n - 1))
                g, d = LOGO_.g[-1], lg(LOGO_.n - 1, LOGO_.g[-1], MX + 340)
                c.save()
                c.translate(LOGO_.at(MX, SL) + g.x * SL, LB + d["dy"])
                c.scale(SL, SL)
                c.drawPath(HOOK, fill(d["color"], d["a"], d["blur"] / SL))
                c.restore()
            if t > T_AND - 0.2:
                website(c, t)
            if t > T_VID - 0.1:
                video(c, t)
            dots(c, t)
            bubble(c, t, V("sure") - 0.06, T_OPEN - 0.02, "Sure.", 920, 1400)
            bubble(c, t, V("of") - 0.06, T_VID - 0.06, "Of course.", 968, 1610)
    elif t < T_OUT:
        ground(c, PAPER)
        with cam(c, zoom(t), MX, MY):
            video(c, t)
            dots(c, t)
    elif t < T_ALL:
        with cam(c, 1 + 0.03 * clamp((t - T_OUT - 0.5) / 0.6), MX, MY):
            pull(c, t, T_OUT, 0.66, REEL, watching)
    elif t < T_ONE:
        with cam(c, 1 + 0.04 * clamp((t - T_ALL - 0.5) / 1.4), MX, MY):
            pull(c, t, T_ALL, 0.66, THING[2], things)
            if t > T_DOTS + 0.42:
                for k in range(3):
                    if t > T_DOTS + 0.42 + 0.05 * k:
                        disc(c, *typing(t, k, y=ROW - 20), PALE)
    else:
        ground(c, PAPER)
        with cam(c, flow(t, (T_ONE, 1.04), (T_ONE + 0.4, 1.0), (T_TEAM, 1.05), (T_TEAM + 0.4, 1.0), (OFF, 1.06), (OFF + 0.5, 1.0), (SECONDS, 1.03)), MX, MY):
            if t < T_ONE + 0.5:
                put(c, SO, MX, 470, SQ, fn=leave(t, T_ONE - 0.10, SQ))
                put(c, CALL, MX, 470 + SQ * 1.08, SQ, fn=leave(t, T_ONE - 0.10, SQ))
            us(c, t)
