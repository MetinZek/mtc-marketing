"""
Film 5, "Good night."  You sleep, your website works. The ball is the moon, a full stop, a torch, the eye of a window,
an answer, a day in the calendar, the sun, and the "1" of a new customer.

Voice: It's two a.m. You're asleep. Somebody out there is looking for you. Your website is awake. It says hello. It
answers. It books the call. Good morning. You've got a new customer. MTC.
"""
from kit import *

V = Voice("night")
SECONDS = V("mtc") + 2.3
SLEEP = V("you're") - 0.32
TORCH = V("somebody") - 0.36
LIDS = V("your") - 0.32
AWAKE = V("awake") - 0.08
HI = V("it") - 0.28
ANSWER = V("it", 1) - 0.26
BOOK = V("it", 2) - 0.28
LAND = V("call") - 0.02
DAWN = V("good") - 0.38
NEWS = V("you've") - 0.34
OFF = V("mtc") - 0.52
ICE = 0xFF7F93CF
EMERGE = lambda p: ease(p, 0.55, 0, 0.3, 1)


# ---------- the night

rng = np.random.default_rng(11)
STARS = [(float(x), float(y), float(s), float(f)) for x, y, s, f in zip(rng.uniform(0, W, 90), rng.uniform(0, 1700, 90), rng.uniform(0.9, 3.4, 90) ** 1.25, rng.uniform(0, 6.3, 90))]


def night(c, t):
    c.drawPaint(fill(WHITE, shader=down((0xFF040714, 0xFF081031, 0xFF10226B), 0, H, (0, 0.52, 1))))
    for x, y, s, f in STARS:
        a = 0.30 + 0.45 * (0.5 + 0.5 * math.sin(t * (1.6 + s * 0.3) + f))
        disc(c, x - t * s * 3.4 + 20, y - t * s * 1.2, s, 0xFFDCE6FF, a * clamp(1.25 - y / 1900))


def white(t, l, starts, size, end=None, **k):
    f = spoken(t, l, starts, size, pale=ICE, color=WHITE, **k)
    return both(f, leave(t, end, size)) if end else f


# ---------- 1  it's 2 a.m.

ITS, AM = words("It's"), words("a.m.")
HOURS = [words(s) for s in ("11", "12", "1", "2")]
S1, B1 = 205, 1165
WHOLE = words("It's 2 a.m.")
MOON = (MX, 728, 196)


def clock(c, t):
    left = WHOLE.at(MX, S1)
    put(c, WHOLE, MX, B1, S1, WHITE, fn=white(t, WHOLE, [V("it's"), 9, V("a.m.")], S1, SLEEP - 0.04), skip=(5,))
    g = WHOLE.g[5]
    x, size = left + (g.x + g.cx) * S1, S1
    q = 3 * ease(seg(t, V("it's") - 0.05, V("two") + 0.30), 0.35, 0.1, 0.3, 1)
    gone = leave(t, SLEEP - 0.04, S1)(0, g, x)
    come = go(t, V("it's") - 0.10, V("it's") + 0.12, soft)
    c.save()
    c.translate(0, gone["dy"])
    if q >= 2.999:
        put(c, HOURS[3], x, B1, size, WHITE, a=gone["a"], fn=lambda i, g, x: {"blur": gone["blur"]})
    else:
        with window(c, x, B1 - 0.36 * size, 250, 1.35 * size):
            for k, l in enumerate(HOURS):
                w = (k - q) * 62
                if abs(w) < 86:
                    c.save()
                    c.translate(0, B1 - 0.36 * size + math.sin(math.radians(w)) * 205)
                    c.scale(1, math.cos(math.radians(w)))
                    put(c, l, x, 0.36 * size, size, WHITE, a=come)
                    c.restore()
    c.restore()


# ---------- 2  you're asleep

YOURE, ASLEEP = words("You're"), words("asleep")
S2, B2, B3 = 250, 890, 1160
NOD = V.end("asleep") - 0.06


def sleepy(c, t):
    put(c, YOURE, MX, B2, S2, WHITE, fn=white(t, YOURE, [V("you're")], S2, TORCH - 0.06))
    left, bx = beside(ASLEEP, S2)
    f = white(t, ASLEEP, [V("asleep")], S2, TORCH - 0.06)

    def nod(i, g, x):
        """One letter after another falls against the next one."""
        d = f(i, g, x)
        p = ease(seg(t, NOD + 0.055 * i, NOD + 0.42 + 0.055 * i), 0.6, 0, 0.3, 1)
        a = (15.5 - 0.5 * i) * p + 1.3 * math.sin((t - NOD) * 3.2) * p
        w, h = (g.box[2] - g.box[0]) * S2, -g.box[1] * S2
        k, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        d["rot"] = a
        d["dx"] = d.get("dx", 0) + (-w / 2 * k + h / 2 * s) + w / 2 + 3 * i * p - 12 * p
        d["dy"] = d.get("dy", 0) + (-w / 2 * s - h / 2 * k) + h / 2
        return d

    put(c, ASLEEP, left, B3, S2, WHITE, "l", fn=nod)
    z = words("z", SERIF)
    for k in range(3):  # three of them float away
        u = seg(t, NOD + 0.10 + 0.26 * k, NOD + 1.35 + 0.26 * k)
        if 0 < u < 1:
            a = clamp(u * 7) * clamp((1 - u) * 3) * (1 - go(t, TORCH - 0.06, TORCH + 0.16, soft))
            put(c, z, bx - 40 + 74 * u + 22 * math.sin(u * 6 + 2 * k), B3 - 84 - 470 * u, mix(96, 250, u), 0xFFC9D6FF, a=a * 0.95, fn=lambda i, g, x: {"rot": 11 * math.sin(u * 7)})


# ---------- 3  somebody out there is looking for you

DARK = [(words(s), y, n) for s, y, n in (("Somebody", 690, 1), ("out there", 880, 2), ("is looking", 1070, 2), ("for you", 1260, 2))]
S3 = 172


def light(t):
    """Where the torch shines, and how wide."""
    _, bx = beside(ASLEEP, S2)
    a = V("somebody")
    x = flow(t, (a - 0.02, 330), (a + 0.36, 760), (V("out") + 0.10, 480), (V("there") + 0.08, 660), (V("is", 0) + 0.02, 420), (V("looking") + 0.16, 680), (V("for") + 0.02, 520), (V("you") + 0.06, 668), (V("you") + 0.4, 672))
    y = flow(t, (a - 0.02, 632), (a + 0.30, 640), (V("out") + 0.12, 822), (V("there") + 0.08, 826), (V("is", 0) + 0.06, 1008), (V("looking") + 0.14, 1016), (V("for") + 0.06, 1196), (V("you") + 0.06, 1206), (V("you") + 0.4, 1206))
    p = go(t, TORCH, a)
    return mix(bx, x, p), mix(B3 - DOT * S2, y, p), mix(DOT * S2, 285, p), p


def search(c, t):
    x, y, r, p = light(t)
    end = go(t, LIDS - 0.02, LIDS + 0.20, soft)
    for l, by, _ in DARK:
        put(c, l, MX, by, S3, 0xFF8FA6E8, a=0.085 * p * (1 - end))
    if p <= 0:
        return
    k = 1 - end
    g = skia.GradientShader.MakeRadial((x, y), r * 1.75, [0x8C4C86FF, 0x3A2F5FE8, 0x002F5FE8], [0, 0.5, 1])
    c.drawCircle(x, y, r * 1.75, fill(WHITE, p * k, shader=g))
    c.saveLayer(box(x, y, 2.1 * r, 2.1 * r))
    for l, by, _ in DARK:
        put(c, l, MX, by, S3, WHITE, a=k * clamp(p * 2 - 1))
    m = skia.GradientShader.MakeRadial((x, y), r, [0xFF000000, 0xFF000000, 0x00000000], [0, 0.62, 1])
    c.drawRect(box(x, y, 2.1 * r, 2.1 * r), skia.Paint(Shader=m, BlendMode=skia.BlendMode.kDstIn))
    c.restore()


# ---------- 4  your website is awake

WIN = (MX, 1112, 800, 916)
SITE, ISA = words("Your website"), words("is awake.")
S4 = 132


def almond(b, o):
    """An eye that is b high above and below its middle. Wide open its corners are outside the window."""
    x, y, w, _ = WIN
    w *= 1 + 1.5 * clamp(o * 1.5 - 0.5)
    p = skia.Path()
    p.moveTo(x - w / 2, y)
    p.quadTo(x, y - 2 * b, x + w / 2, y)
    p.quadTo(x, y + 2 * b, x - w / 2, y)
    p.close()
    return p


def opened(t):
    a = LIDS + 0.42
    return keys(t, (a, 0), (a + 0.17, 0.55, soft), (a + 0.32, 0.03, soft), (AWAKE, 0.03), (AWAKE + 0.50, 1, lambda p: ease(p, 0.42, 0, 0.3, 1)))


def lids(c, t):
    """The torch becomes a line of light, and the line opens like an eye. Inside is the website."""
    x, y, w, h = WIN
    p = go(t, LIDS, LIDS + 0.42)
    if p < 1:
        lx, ly, lr, _ = light(t)
        ex, ey = mix(lx, x, p), mix(ly, y, p)
        rx, ry = mix(lr * 0.7, w / 2, p), mix(lr * 0.7, 4, p)
        c.drawOval(box(ex, ey, 2 * rx, 2 * ry), fill(0xFF9DBBFF, 0.75 * clamp(p * 1.6), mix(90, 6, p)))
        c.drawOval(box(ex, ey, 2 * rx, 2 * ry), fill(WHITE, clamp(p * 2 - 1), mix(20, 0, p)))
        return
    o = opened(t)
    b = math.exp(mix(math.log(4), math.log(660), o))
    rr = skia.RRect.MakeRectXY(box(x, y, w, h), 46, 46)
    shape = almond(b, o)
    c.save()
    c.clipRRect(skia.RRect.MakeRectXY(box(x, y, w + 500, h + 500), 260, 260), True)
    lid = box(x, y, w * 0.98, min(2 * b, h * 0.96))
    c.drawRRect(skia.RRect.MakeRectXY(lid, min(200, lid.height() / 2), min(200, lid.height() / 2)), fill(0xFF6F9BFF, 0.55, 70))
    c.restore()
    c.save()
    c.clipRRect(rr, True)
    c.clipPath(shape, skia.ClipOp.kIntersect, True)
    site(c, t)
    c.restore()


def awake(c, t):
    put(c, SITE, MX, 410, S4, WHITE, fn=white(t, SITE, [V("your"), V("website")], S4, HI - 0.10))
    put(c, ISA, MX, 410 + 1.08 * S4, S4, WHITE, fn=white(t, ISA, [V("is", 1), V("awake")], S4, HI - 0.10))


# ---------- 5  it says hello, it answers, it books the call

SAYS, ANSWERS, BOOKS = words("It says hello."), words("It answers."), words("It books the call.")
S5, B5 = 120, 500
HITHERE, SH, BH = words("Hi there"), 196, 1176
ASK, REPLY = words("Are you free tomorrow?", track=-0.03), words("Yes. 8:00 works.", track=-0.03)
SA = 57
PILLY, PILLW = 1196, 548
DAY = 18
GX, GY, CX, CY = 240, 935, 100, 128  # the month: first column, first row, distances


def cell(n):
    return GX + ((n - 1) % 7) * CX, GY + ((n - 1) // 7) * CY


def talk(c, t):
    put(c, SAYS, MX, B5, S5, WHITE, fn=white(t, SAYS, [V("it"), V("says"), V("hello")], S5, ANSWER - 0.08))
    put(c, ANSWERS, MX, B5, S5, WHITE, fn=white(t, ANSWERS, [V("it", 1), V("answers")], S5, BOOK - 0.08))
    put(c, BOOKS, MX, B5, S5, WHITE, fn=white(t, BOOKS, [V("it", 2), V("books"), V("the"), V("call")], S5))


def dot(t):
    """The ball inside the website: middle, radius, and how much of it is a speech bubble."""
    x, y, *_ = WIN
    look = keys(t, (AWAKE + 0.10, -62), (AWAKE + 0.34, -62), (AWAKE + 0.62, 0), how=out)
    _, hx = beside(HITHERE, SH)
    gx, gy = cell(DAY)
    a = go(t, HI, HI + 0.44)
    b = go(t, ANSWER, ANSWER + 0.42)
    d = go(t, LAND - 0.42, LAND)
    px = mix(mix(mix(x + look, hx, a), 232, b), gx, d)
    py = mix(mix(mix(y + 24 - 0.3 * look * 0, BH - DOT * SH, a), PILLY, b), gy, d)
    r = mix(mix(mix(178, DOT * SH, a), 56, b), 50, d)
    wide = go(t, V("answers") - 0.02, V("answers") + 0.36) - go(t, BOOK, BOOK + 0.34)
    return px, py, r, wide


def site(c, t):
    x, y, w, h = WIN
    ground(c, WHITE)
    c.drawRect(box(x, y, w, h), fill(WHITE, shader=down((0xFFFFFFFF, 0xFFF2F6FF), y - h / 2, y + h / 2)))
    top = y - h / 2
    bar = box(x, top + 50, 330, 44)
    c.drawRRect(skia.RRect.MakeRectXY(bar, 22, 22), line(0xFFE0E6F2, 2.5))
    put(c, words("yourwebsite.com", track=-0.01), x, top + 58, 26, 0xFF6B7690)
    for i, col in enumerate((0xFFFF5F57, 0xFFFEBC2E, 0xFF28C840)):
        disc(c, x - w / 2 + 48 + i * 34, top + 50, 11, col)
    bx, by, r, wide = dot(t)
    # hello
    put(c, HITHERE, beside(HITHERE, SH)[0], BH, SH, INK, "l", fn=both(rise(t, V("says") + 0.02, SH, span=0.22), leave(t, ANSWER - 0.20, SH)))
    # the question of somebody who can't sleep
    p, q = go(t, ANSWER + 0.12, ANSWER + 0.48, out), go(t, BOOK - 0.02, BOOK + 0.22, into)
    if 0 < p and q < 1:
        bw, bh = ASK.width * SA + 92, 112
        c.save()
        c.translate(x + w / 2 - 44, 1010 + 90 * (1 - p) - 70 * q)
        k = mix(0.78, 1, p)
        c.scale(k, k)
        rr = skia.RRect()
        rr.setRectRadii(skia.Rect.MakeXYWH(-bw, -bh / 2, bw, bh), [(56, 56), (56, 56), (16, 16), (56, 56)])
        with layer(c, clamp(p * 2.2) * (1 - q)):
            c.drawRRect(rr, fill(INK))
            put(c, ASK, -bw / 2, SA * 0.35, SA, WHITE)
        c.restore()
    # the month
    if t > BOOK:
        for i, ch in enumerate("MTWTFSS"):
            k = go(t, BOOK + 0.10 + 0.02 * i, BOOK + 0.46 + 0.02 * i, out)
            put(c, words(ch), GX + i * CX, GY - 92 + 30 * (1 - k), 34, 0xFF9AA5BC, a=k)
        for n in range(1, 29):
            cx, cy = cell(n)
            far = math.hypot((n - 1) % 7 - 3, (n - 1) // 7 - 2)
            k = go(t, BOOK + 0.12 + 0.045 * far, BOOK + 0.50 + 0.045 * far, out)
            hit = go(t, LAND - 0.10, LAND + 0.02, soft) if n == DAY else 0
            put(c, words(str(n)), cx, cy + 17 + 34 * (1 - k), 50, tone(INK, 0xFFB6BFD0, (n - 1) % 7 > 4), a=k * (1 - hit))
    # the ball, and what it has to say
    if wide > 0:
        ww = mix(2 * r, PILLW, wide)
        rect = skia.Rect.MakeXYWH(bx - r, by - r, ww, 2 * r)
        c.drawRRect(skia.RRect.MakeRectXY(rect.makeOffset(0, 22), r, r), fill(BLUE, 0.24 * wide, 24))
        ball(c, bx, by, r, turn(20, 30 + 260 * wide), 2.0)
        card(c, rect, r, BLUE, a=clamp(wide * 5), shader=down((0xFF2E86FF, 0xFF1D4BFF), by - r, by + r))
        u = seg(t, V("answers") + 0.12, V("answers") + 0.44) if t < BOOK else 1 - seg(t, BOOK - 0.02, BOOK + 0.12)
        put(c, REPLY, bx - r + PILLW / 2, by + SA * 0.35, SA, WHITE, fn=lambda i, g, lx: {"a": clamp((u * 1.9 - (lx - bx) / PILLW * 0.9) * 1.3)})
    else:
        spin = 300 * go(t, HI, HI + 0.44) + 300 * go(t, ANSWER, ANSWER + 0.42) + 360 * go(t, LAND - 0.42, LAND)
        ball(c, bx, by, r, turn(20, 30 + spin + 20 * (t - AWAKE)), 2.0, shadow=0.9 * (1 - go(t, HI, HI + 0.3)))
    k = go(t, LAND + 0.02, LAND + 0.28, out)
    if k > 0:
        m = skia.Path()
        m.moveTo(bx - 20, by + 2)
        m.lineTo(bx - 6, by + 16)
        m.lineTo(bx + 21, by - 14)
        meas = skia.PathMeasure(m, False)
        seg_ = skia.Path()
        meas.getSegment(0, meas.getLength() * k, seg_, True)
        c.drawPath(seg_, line(WHITE, 9))
        v = seg(t, LAND, LAND + 0.55)
        ring(c, bx, by, r + 60 * out(v), 5 * (1 - v), BLUE, 0.55 * (1 - v))


# ---------- 6  good morning

GOOD, MORNING = words("Good"), words("morning")
S6, B61, B62 = 232, 905, 1150
SUN = GOOD.find("o")
GOLD = (0xFFFFF6DE, 0xFFFFD98A)


def sky(c, t):
    day = go(t, NEWS - 0.1, NEWS + 0.7, soft)
    cols = [tone(a, PAPER, day) for a in (0xFF9CCBFF, 0xFFD9EBFF, 0xFFFFEFD9, 0xFFFFD3A6)]
    c.drawPaint(fill(WHITE, shader=down(cols, 0, H, (0, 0.42, 0.74, 1))))


S7, B7, L7 = 180, 800, 195


def badge():
    l = words("customer")
    return MX + l.width * S7 / 2 + 26, B7 + 2 * L7 - 0.60 * S7 - 38, 62


NEWSL = [(words(s), n) for s, n in (("You've got", ("you've", "got")), ("a new", ("a", "new")), ("customer", ("customer",)))]


def sun(t):
    """Out of the calendar into the word, and from there to the corner of the customer."""
    bx, by, br, _ = dot(t)
    sx, sy = GOOD.spot(SUN, MX, B61, S6)
    p, q = go(t, DAWN, DAWN + 0.50), go(t, NEWS, NEWS + 0.46)
    nx, ny, nr = badge()
    return mix(mix(bx, sx, p), nx, q), mix(mix(by, sy, p), ny, q), mix(mix(br, 0.30 * S6, p), nr, q), p, q


def morning(c, t):
    sky(c, t)
    with cam(c, zoom(t), MX, MY):
        x, y, r, p, q = sun(t)
        warm = clamp(p * 1.3 - 0.2) * (1 - clamp(q * 1.4))
        if warm > 0:
            disc(c, x, y, r * 2.3, 0xFFFFC55A, 0.34 * warm, r * 0.9)
            for k in range(2):  # the light goes round and round out of it
                u = ((t - DAWN) * 0.55 + 0.5 * k) % 1
                disc(c, x, y, r * (1.2 + 5.2 * u), 0xFFFFE2A8, 0.20 * warm * (1 - u) * clamp(u * 5), 30)
        put(c, GOOD, MX, B61, S6, INK, fn=both(spoken(t, GOOD, [V("good")], S6, each=0.03, pale=0xFF9DB4D6), leave(t, NEWS - 0.06, S6)), skip=(SUN,))
        put(c, MORNING, MX, B62, S6, INK, fn=both(spoken(t, MORNING, [V("morning")], S6, each=0.022, pale=0xFFB9B6C0), leave(t, NEWS - 0.06, S6)))
        for i, (l, said) in enumerate(NEWSL):
            put(c, l, MX, B7 + i * L7, S7, INK, fn=both(spoken(t, l, [V(w, 0) if w != "a" else V("a") for w in said], S7), leave(t, OFF - 0.04, S7)))
        if t < OFF:
            one = go(t, V("customer") + 0.06, V("customer") + 0.34, out)
            hit = V("customer") + 0.10
            for k in range(2):
                v = seg(t, hit + 0.18 * k, hit + 0.75 + 0.18 * k)
                if 0 < v < 1:
                    ring(c, x, y, r + 70 * out(v), 5 * (1 - v), BLUE, 0.5 * (1 - v))
            pop = 1 + 0.10 * math.sin(math.pi * seg(t, hit - 0.06, hit + 0.26))
            ball(c, x, y, r * pop, turn(20 + 120 * p, 30 + 200 * p + 340 * q + 16 * (t - DAWN)), 2.0, gold=warm, pale=0.55 * math.sin(math.pi * warm) if q > 0 else 0)
            flat = go(t, V("customer") - 0.10, V("customer") + 0.16, soft)  # a clean blue under the number
            disc(c, x, y, r * pop, BLUE, flat)
            put(c, words("1", wght=640), x - 2, y + 31 + 20 * (1 - one), 86, WHITE, a=one)
        else:
            sign(c, t, OFF, V("mtc"), x, y, r, rot=(140, 30 + 540 + 16 * (OFF - DAWN)))
            gone = 1 - go(t, OFF, OFF + 0.12, soft)
            disc(c, x, y, r, BLUE, gone)
            put(c, words("1", wght=640), x - 2, y + 31, 86, WHITE, a=gone)


# ---------- the whole film

def zoom(t):
    return flow(t, (0, 1.0), (SLEEP, 1.055), (SLEEP + 0.45, 1.0), (TORCH, 1.05), (TORCH + 0.4, 1.0), (LIDS, 1.05), (LIDS + 0.45, 1.0), (HI, 1.03), (HI + 0.4, 1.02),
                (ANSWER, 1.05), (ANSWER + 0.4, 1.03), (BOOK, 1.06), (BOOK + 0.45, 1.03), (DAWN, 1.07), (DAWN + 0.5, 1.0), (NEWS, 1.055), (NEWS + 0.46, 1.0),
                (OFF, 1.06), (OFF + 0.5, 1.0), (SECONDS, 1.03))


def draw(c, t):
    z = zoom(t)
    if t < DAWN + 0.55:
        night(c, t)
        with cam(c, z, MX, MY):
            if t < SLEEP + 0.5:
                clock(c, t)
            if SLEEP - 0.1 < t < TORCH + 0.5:
                sleepy(c, t)
            if TORCH <= t < LIDS + 0.45:
                search(c, t)
            if t < TORCH + 0.40:
                p, q = go(t, SLEEP, SLEEP + 0.46), go(t, TORCH, TORCH + 0.34)
                _, bx = beside(ASLEEP, S2)
                x, y, r = mix(MOON[0], bx, p), mix(MOON[1] - 7 * t, B3 - DOT * S2, p), mix(MOON[2], DOT * S2, p)
                if q > 0:
                    x, y, r0, _ = light(t)
                    r = mix(r, r0 * 0.6, q)
                disc(c, x, y, r * 1.55, 0xFF6C98FF, 0.34 * (1 - q), r * 0.55)
                ball(c, x, y, r, turn(14 + 9 * t, 200 + 26 * t - 420 * p), 6.0, pale=mix(0.66, 0.5, p), a=1 - q)
            if LIDS <= t:
                lids(c, t)
                awake(c, t)
            if t > HI - 0.1:
                talk(c, t)
    if t >= DAWN:
        x, y, r, p, _ = sun(t)
        x, y = MX + (x - MX) * z, MY + (y - MY) * z
        with hole(c, x, y, mix(r * 0.5, 1800, go(t, DAWN, DAWN + 0.55, EMERGE))) if t < DAWN + 0.55 else layer(c):
            morning(c, t)
