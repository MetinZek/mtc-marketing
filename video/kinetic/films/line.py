"""
Film 3, "One line."  The blue ball draws a single line, and this one line is everything: a messy idea, a clean
stroke, a smile, a voice, a house, the world.

Voice: Bring us an idea. Even a messy one. We'll clean it up, give it a face, teach it to talk, and build it a
home. Then we show it to the world. You bring the idea. We'll bring the rest. MTC.
"""
from kit import *

V = Voice("line")
SECONDS = V("mtc") + 2.25
N = 640
S = np.linspace(0, 1, N)
CX, CY = MX, 1120
PEN = 30  # the ball at the end of the line
TAU = 2 * math.pi


# ---------- the shapes, each of them N points along one line

def tangle(t, k=1.0):
    """A scribble: round loops whose middle wanders about."""
    a, b = 0.25 * math.sin(t * 1.4), 0.25 * math.sin(t * 1.1 + 1)
    turns = TAU * 10.2 * S + 0.35 * np.sin(TAU * 2.3 * S + t * 0.5)
    r = 0.50 + 0.17 * np.sin(TAU * 3.4 * S + 0.7 + a)
    x = r * np.cos(turns) + 0.46 * np.sin(TAU * 1.7 * S + 0.3 + b) + 0.09 * np.sin(TAU * 5.3 * S + 1)
    y = r * np.sin(turns) * 0.94 + 0.40 * np.cos(TAU * 2.6 * S + 1.1 + a) + 0.09 * np.cos(TAU * 6.1 * S)
    return np.stack([CX + 330 * k * x, CY + 10 + 300 * k * y], 1)


def straight(x0=150, x1=930, y=CY):
    return np.stack([x0 + (x1 - x0) * S, np.full(N, y, float)], 1)


def smile():
    a = np.radians(162 - 144 * S)
    return np.stack([CX + 232 * np.cos(a), CY - 130 + 232 * np.sin(a)], 1)


def talk(t):
    """The line is her voice: as high as she is loud right now."""
    high = 10 + 150 * V.level(t) ** 0.8
    swing = np.sin(TAU * 4.6 * S - t * 17) * 0.72 + np.sin(TAU * 8.3 * S + t * 11) * 0.42
    return np.stack([150 + 780 * S, CY + 24 + high * np.sin(math.pi * S) ** 1.4 * swing], 1)


def poly(*p):
    p = np.array(p, float)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    return np.stack([np.interp(S * d[-1], d, p[:, k]) for k in (0, 1)], 1)


DOOR = (462, 1196, 618, 1400)
HOUSE = poly((DOOR[0], 1400), (190, 1400), (190, 1060), (CX, 770), (890, 1060), (890, 1400), (DOOR[2], 1400), (DOOR[2], DOOR[1]), (DOOR[0], DOOR[1]), (DOOR[0], 1392))


def join(a, b, t, t0, dur, lag=0.16, ends=False):
    """From one shape to the next. Not all at once: the movement runs along the line."""
    late = (1 - np.abs(2 * S - 1)) if ends else S
    q = np.clip((t - t0 - lag * late) / dur, 0, 1)
    table = np.array([ease(v) for v in np.linspace(0, 1, 257)])
    q = np.interp(q, np.linspace(0, 1, 257), table)[:, None]
    return a * (1 - q) + b * q


# ---------- when

T_MESSY = V("even") - 0.10
T_CLEAN = V("clean") - 0.16
T_FACE = V("give") - 0.06
T_TALK = V("teach") - 0.06
T_HOME = V("build") - 0.18
T_DOOR = V.end("home") + 0.18
T_BACK = V.end("world") + 0.34
T_AGAIN = V("you") - 0.02
T_REST = V("we'll", 1) - 0.02
OFF = V("mtc") - 0.52


def shape(t):
    """The line at a moment, and from where to where it is drawn."""
    if t < T_CLEAN + 0.9:
        p = tangle(t)
        if t > T_CLEAN:
            p = join(p, straight(), t, T_CLEAN, 0.46, 0.14, ends=True)
        return p, keys(t, (0, 0.10), (V("idea") + 0.3, 0.52, lambda q: q), (T_MESSY + 0.1, 0.60, lambda q: q), (V.end("one") + 0.1, 1.0, soft))
    if t < T_TALK:
        return join(straight(), smile(), t, T_FACE, 0.42), 1
    if t < T_HOME:
        return join(smile(), talk(t), t, T_TALK, 0.40, 0.1), 1
    return join(talk(t), HOUSE, t, T_HOME, 0.50, 0.14), 1


def stroke(c, pts, color=None, width=22, a=1.0, shader=None):
    if len(pts) < 2:
        return
    p = skia.Path()
    p.addPoly([skia.Point(float(x), float(y)) for x, y in pts], False)
    q = line(color or BLUE, width, a)
    if shader is not None:
        q.setShader(shader)
    c.drawPath(p, q)


INKBLUE = down((0xFF2BA2FF, 0xFF1D4BFF, 0xFF0B2DF0), 780, 1420, (0, 0.55, 1), 200, 880)


# ---------- words

TOP, BIG = 500, 178


def size_of(*lines):
    return min(BIG, *(780 / words(l).width for l in lines))


def say(c, t, a, b, sa, sb, end, y=TOP, color=INK, pale=GREY, more=None, big=None):
    """Two lines, every word when it is said, gone at second end."""
    la, lb = words(a), words(b)
    s = big or size_of(a, b)
    for l, starts, yy in ((la, sa, y), (lb, sb, y + s * 1.08)):
        f = both(spoken(t, l, starts, s, pale=pale, color=color), leave(t, end, s))
        put(c, l, MX, yy, s, color, fn=both(f, more) if more else f)


_R = np.random.default_rng(11)
CHAOS = [(float(a), float(b), float(d), float(e)) for a, b, d, e in zip(_R.uniform(-1, 1, 40), _R.uniform(-1, 1, 40), _R.uniform(-1, 1, 40), _R.uniform(-1, 1, 40))]


def mess(t, m, size):
    """Letters that stand around as they like. m: 1 messy, 0 in line."""

    def fn(i, g, x):
        r, u, v, s = CHAOS[(i * 3 + len(g.ch)) % 40]
        k = m(i) if callable(m) else m
        return {"rot": k * (24 * (r if abs(r) > 0.35 else 0.35 + r) + 3 * math.sin(t * 2.6 + i)), "dy": k * u * 0.15 * size, "dx": k * v * 0.018 * size, "s": 1 + k * 0.18 * s}

    return fn


# ---------- 1 to 5 on white

def eye(c, t, k, blue_=0.0):
    x0, y0 = CX + (-118, 118)[k], CY - 196
    p = go(t, V("face") - 0.20 + 0.06 * k, V("face") + 0.14 + 0.06 * k, out)
    if p <= 0:
        return
    h = go(t, T_HOME + 0.08, T_HOME + 0.56)
    look = keys(t, (V("face") + 0.5, 0), (V("face") + 0.62, 1), (V("teach") + 0.1, 1), (V("teach") + 0.24, 0), how=out)
    lid = 1.0
    for w in (V("face") + 0.28, V("talk") + 0.16):
        lid = min(lid, 1 - 0.92 * go(t, w, w + 0.07, soft) + 0.92 * go(t, w + 0.09, w + 0.2, soft))
    x, y = mix(x0 + 22 * look, (302, 778)[k], h), mix(y0 - 16 * look, 1208, h)
    w_, h_ = mix(31, 50, h) * p, mix(41, 54, h) * p * mix(lid, 1, h)
    r = box(x, y, 2 * w_, 2 * h_)
    rr = mix(min(w_, h_), 16, h)
    if h > 0:
        c.drawRRect(skia.RRect.MakeRectXY(r, rr, rr), fill(0xFFFFC94D, 0.55 * h, 26))
    c.drawRRect(skia.RRect.MakeRectXY(r, rr, rr), fill(tone(INK, 0xFFFFD263, h)))
    if h < 1:
        disc(c, x + 9 * p, y - 15 * p * lid, 9 * p * lid, WHITE, 1 - h)
    else:
        pass
    if h > 0.5:
        q = (h - 0.5) * 2
        c.drawLine(x, y - 54 * q, x, y + 54 * q, line(WHITE, 6, q, cap=False))
        c.drawLine(x - 50 * q, y, x + 50 * q, y, line(WHITE, 6, q, cap=False))


def white(c, t, z):
    ground(c, PAPER)
    with cam(c, z, MX, MY):
        say(c, t, "Bring us", "an idea.", [V("bring"), V("us")], [V("an"), V("idea")], V("even") - 0.34)
        s = size_of("Even  a", "messy one.")
        say(c, t, "Even  a", "messy one.", [V("even"), V("a")], [V("messy"), V("one")], V("we'll") - 0.34, more=mess(t, 1, s))
        s = size_of("We'll", "clean it up,")
        tidy = lambda i: 1 - go(t, V("clean") + 0.02 + 0.016 * i, V("clean") + 0.40 + 0.016 * i)
        say(c, t, "We'll", "clean it up,", [V("we'll")], [V("clean"), V("it"), V("up")], V("give") - 0.34, more=mess(t, tidy, s))
        say(c, t, "give it", "a face,", [V("give"), V("it", 1)], [V("a", 1), V("face")], V("teach") - 0.34)
        say(c, t, "teach it", "to talk,", [V("teach"), V("it", 2)], [V("to"), V("talk")], V("and") - 0.34)
        say(c, t, "and build it", "a home.", [V("and"), V("build"), V("it", 3)], [V("a", 2), V("home")], T_DOOR + 0.2)
        pts, b = shape(t)
        n = b * (N - 1)
        drawn = pts[: int(n) + 1]
        tip = pts[int(n)] * (1 - n % 1) + pts[min(int(n) + 1, N - 1)] * (n % 1)
        if t > T_HOME:  # the walls are filled very lightly, so the house stands in front of the ground
            q = go(t, T_HOME + 0.3, T_HOME + 0.7, soft)
            wall = skia.Path()
            wall.addPoly([skia.Point(float(x), float(y)) for x, y in HOUSE], True)
            c.drawPath(wall, fill(WHITE, q))
        stroke(c, np.vstack([drawn, tip]), shader=INKBLUE)
        for k in range(2):
            eye(c, t, k)
        # At the house the ball is the door handle.
        h = go(t, T_HOME + 0.2, T_HOME + 0.66)
        x, y, r = mix(tip[0], DOOR[2] - 30, h), mix(tip[1], 1306, h), mix(PEN, 13, h)
        ball(c, x, y, r, turn(20 + t * 170, 30 + t * 90), 2.0)


# ---------- 6  the world

def lean(x, y, z):
    """Towards us and to one side, like the axis of the earth."""
    a, b = math.radians(-24), math.radians(17)
    y, z = y * math.cos(a) - z * math.sin(a), y * math.sin(a) + z * math.cos(a)
    return x * math.cos(b) - y * math.sin(b), x * math.sin(b) + y * math.cos(b), z


def globe(c, x, y, r, t, drawn=1.0, width=9.0):
    """One line from pole to pole around a ball that turns."""
    s = np.linspace(0, 1, 900)
    th, ph = np.arccos(1 - 2 * s), TAU * 9 * s + t * 1.5
    gx, gy, gz = lean(np.sin(th) * np.cos(ph), -np.cos(th), np.sin(th) * np.sin(ph))
    n = max(2, int(drawn * 900))
    px, py, pz = x + r * gx[:n], y + r * gy[:n], gz[:n]
    side = pz > 0
    runs = np.split(np.arange(n), np.where(np.diff(side.astype(int)))[0] + 1)
    k = r / 330
    for front in (False, True):
        for run in runs:
            if len(run) and side[run[0]] == front:
                run = np.arange(run[0], min(run[-1] + 2, n))
                stroke(c, np.stack([px[run], py[run]], 1), WHITE, (width if front else width * 0.6) * k, 1 if front else 0.24)
    return px[-1], py[-1]


# Somebody has seen it: height, place at that moment (degrees, 90 is right in front of us), when.
PINGS = ((-0.50, 118, 0.0), (-0.18, 62, 0.22), (0.30, 104, 0.42), (0.58, 58, 0.62), (0.02, 138, 0.80))


def sky(c):
    c.drawPaint(fill(BLUE, shader=down((0xFF2F80FF, 0xFF1D4BFF, 0xFF0A2BE6), 0, H, (0, 0.5, 1))))
    c.drawPaint(fill(WHITE, shader=skia.GradientShader.MakeRadial((MX, CY), 820, [0x4A9CD0FF, 0x009CD0FF])))


def world(c, t, k=1.0):
    sky(c)
    ice = 0xFF9CC0FF
    with cam(c, flow(t, (T_DOOR + 0.3, 1.0), (T_BACK, 1.06), (T_BACK + 0.4, 1.06)), MX, MY):
        if k > 0.98:
            say(c, t, "Then we show it", "to the world.", [V("then"), V("we"), V("show"), V("it", 4)], [V("to", 1), V("the"), V("world")], T_BACK - 0.12, color=WHITE, pale=ice)
        r = 345 * k
        drawn = go(t, T_DOOR + 0.26, T_DOOR + 1.05, lambda q: ease(q, 0.3, 0, 0.3, 1))
        px, py = globe(c, CX, CY, r, t, drawn)
        for h_, place, late in PINGS:
            t0 = V("show") + late * 0.95
            q = seg(t, t0, t0 + 0.75)
            if q > 0:
                ph, w = math.radians(place) - (t - t0) * 0.55, math.sqrt(1 - h_ * h_)
                x, y, _ = lean(w * math.cos(ph), h_, w * math.sin(ph))
                disc(c, CX + x * r, CY + y * r, 17 * k * out(clamp(q * 2.5)), WHITE)
                ring(c, CX + x * r, CY + y * r, (17 + 76 * out(q)) * k, 6 * (1 - q) * k, WHITE, 1 - q)
        if drawn < 1:
            ball(c, px, py, PEN * 0.9, turn(t * 200, 30), 2.0, pale=0.25)


# ---------- 7  you bring the idea, we'll bring the rest

def rest(c, t):
    ground(c, PAPER)
    z = flow(t, (T_BACK, 1.0), (T_BACK + 0.45, 1.0), (T_REST, 1.05), (T_REST + 0.4, 1.0), (OFF, 1.06), (OFF + 0.5, 1.0), (SECONDS, 1.03))
    with cam(c, z, MX, MY):
        say(c, t, "You bring", "the idea.", [V("you"), V("bring", 1)], [V("the", 1), V("idea", 1)], T_REST - 0.32)
        s = 196
        say(c, t, "We'll bring", "the rest.", [V("we'll", 1), V("bring", 2)], [V("the", 2), V("rest")], OFF, y=CY - 70 - s * 1.08, big=s)
        p = tangle(t + 2, 0.62)
        b = keys(t, (T_AGAIN, 0), (T_REST - 0.02, 1, lambda q: ease(q, 0.3, 0.2, 0.6, 0.9)))
        if t > T_REST:
            p = join(p, straight(), t, T_REST, 0.44, 0.12, ends=True)
        a = go(t, OFF - 0.24, OFF + 0.08, lambda q: ease(q, 0.5, 0, 0.4, 1))
        n = b * (N - 1)
        tip = p[int(n)] * (1 - n % 1) + p[min(int(n) + 1, N - 1)] * (n % 1)
        # After the world the ball lies in the middle, then it goes to where the line begins.
        come = go(t, T_BACK + 0.40, T_AGAIN + 0.10)
        if t > T_AGAIN and a < 1:
            stroke(c, np.vstack([p[int(a * (N - 1)) : int(n) + 1], tip]), shader=down((0xFF2BA2FF, 0xFF1D4BFF, 0xFF0B2DF0), 0, 0, (0, 0.55, 1), 200, 880))
        x, y, r = mix(CX, tip[0], come), mix(CY, tip[1], come), mix(60, PEN, come)
        if t < OFF:
            ball(c, x, y, r, turn(20 + t * 170, 30 + t * 90), 2.0)
        else:
            sign(c, t, OFF, V("mtc"), x, y, r, rot=(20 + OFF * 170, 30 + OFF * 90))


# ---------- the whole film

def zoom(t):
    return flow(t, (0, 1.0), (T_CLEAN, 1.06), (T_CLEAN + 0.5, 1.0), (T_FACE, 1.03), (T_FACE + 0.4, 1.0), (T_TALK, 1.04), (T_TALK + 0.3, 1.01), (T_HOME, 1.05), (T_HOME + 0.5, 1.0), (T_DOOR, 1.03))


def draw(c, t):
    if t < T_DOOR + 0.5:
        # Through the door: behind it is the blue.
        p = go(t, T_DOOR, T_DOOR + 0.50, lambda q: ease(q, 0.62, 0, 0.5, 1))
        z = math.exp(mix(0, math.log(15), p)) * zoom(t)
        dx, dy = (DOOR[0] + DOOR[2]) / 2, (DOOR[1] + DOOR[3]) / 2
        with cam(c, z / zoom(t), dx, dy, mix(dx, MX, p), mix(dy, H / 2, p)):
            white(c, t, zoom(t))
        o = go(t, T_HOME + 0.50, T_HOME + 0.84)
        if o > 0:
            k = zoom(t)
            sx = lambda x: mix(dx, MX, p) + (MX + (x - MX) * k - dx) * z / k
            sy = lambda y: mix(dy, H / 2, p) + (MY + (y - MY) * k - dy) * z / k
            m = 11  # half of the line
            c.save()
            c.clipRect(skia.Rect.MakeLTRB(sx(DOOR[0] + m), sy(mix(DOOR[3] - m, DOOR[1] + m, o)), sx(DOOR[2] - m), sy(DOOR[3] - (m if p <= 0 else m * (1 - p)))), True)
            world(c, t)
            c.restore()
            if p < 0.6:
                with cam(c, z / k, dx, dy, mix(dx, MX, p), mix(dy, H / 2, p)):
                    with cam(c, k, MX, MY):
                        ball(c, DOOR[2] - 30, 1306, 13 * o, turn(20 + t * 170, 30 + t * 90), 2.0, pale=0.5)
    elif t < T_BACK:
        world(c, t)
    else:
        rest(c, t)
        q = go(t, T_BACK, T_BACK + 0.46, lambda u: ease(u, 0.6, 0, 0.2, 1))
        r = math.exp(mix(math.log(1500), math.log(60), q))
        if q < 1:
            with hole(c, CX, CY, r):
                world(c, t, min(1.0, r * 0.84 / 345))
            ball(c, CX, CY, r, turn(20 + t * 170, 30 + t * 90), 2.0, a=clamp((q - 0.72) / 0.28)) if q > 0.72 else None
