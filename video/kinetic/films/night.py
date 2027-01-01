"""Good night: you sleep, the phone is off, and your website says hello, answers and books the call."""
from kit import *

V = Voice("night")
SECONDS = 33.4
K = W / PW
U = PHONE[2] / 390  # the phone's screen is drawn 390 x 852


def both_logs(a, b, p):
    """From one zoom to another so that it looks even; also how far that is as a plain mix, for the place."""
    z = math.exp(mix(math.log(a), math.log(b), p))
    return z, (z - a) / (b - a)


@lru_cache(maxsize=None)
def lit(name, light, x, y, r, screen, glows):
    """A photograph by night with a screen that shines: what its light reaches is the photograph itself, brighter."""
    file = PUBLIC / f"story/{name}.jpg"
    s = skia.Surface(2508, round(2508 * PH / PW))
    c, full = s.getCanvas(), skia.Rect.MakeWH(PW, PH)
    c.scale(2508 / PW, 2508 / PW)
    image(c, graded(file, width=2508), full, cover=False)
    c.saveLayer(full)
    image(c, graded(file, light, 0.30, width=2508), full, cover=False)
    c.drawRect(full, skia.Paint(BlendMode=skia.BlendMode.kDstIn, Shader=skia.GradientShader.MakeRadial((x, y), r, [WHITE, fade(WHITE, 0.55), fade(WHITE, 0)], [0, 0.45, 1])))
    c.restore()
    g = skia.Paint(AntiAlias=True, BlendMode=skia.BlendMode.kPlus)
    for blur, much, col in glows:
        g.setColor(fade(col, much))
        g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kOuter_BlurStyle, blur))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(screen[0] - 7, screen[1] - 7, screen[2] + 14, screen[3] + 14), screen[4] + 7, screen[4] + 7), g)
    return s.makeImageSnapshot()


LIT_PHONE = ("phone-16x9", (0.10, 0.17, 0.36), PHONE[0] + PHONE[2] / 2, PHONE[1] + PHONE[3] / 2, 560, PHONE, ((90, 0.34, 0xFF2F6BE8), (26, 0.20, 0xFF2F6BE8)))
LIT_ROOM = ("laptop-16x9", (0.34, 0.22, 0.17), LAPTOP[0] + LAPTOP[2] / 2, LAPTOP[1] + LAPTOP[3] + 20, 640, LAPTOP, ((90, 0.16, 0xFF9A4A1E), (30, 0.18, 0xFFB9622C)))


# ---------- the sky over our meadow: also the wallpaper of the phone

ABOVE, OVER = 1300, 420
TALL = ABOVE + H + H - OVER
WALL_X, WALL_W = 110, TALL * 390 / 852  # the part of it the phone shows


@lru_cache(maxsize=None)
def heaven(night=False):
    """Night sky, clouds with the sun between them, and the meadow: one tall picture."""
    from PIL import Image

    get = lambda n: np.asarray(Image.open(PUBLIC / f"story/{n}-16x9.jpg").convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32)
    clouds, meadow = get("clouds"), get("meadow")
    if night:
        clouds, meadow = (relight(a, (0.045, 0.085, 0.22)) for a in (clouds, meadow))
    first = clouds[:6].mean((0, 1))
    top = np.array([3, 5, 26], np.float32)
    k = np.linspace(0, 1, ABOVE, dtype=np.float32)[:, None, None] ** 2.1
    up = np.repeat(top * (1 - k) + first * k, W, 1)
    n = 260  # the uneven first rows of the clouds come out of the even sky slowly
    m = np.linspace(0, 1, n, dtype=np.float32)[:, None, None]
    m = m * m * (3 - 2 * m)
    clouds[:n] = first * (1 - m) + clouds[:n] * m
    m = np.linspace(0, 1, OVER, dtype=np.float32)[:, None, None]
    m = m * m * (3 - 2 * m)
    return to_skia(np.concatenate([up, clouds[:-OVER], clouds[-OVER:] * (1 - m) + meadow[:OVER] * m, meadow[OVER:]]))


def clock(c, t, text, before=None, at=0.0, size=92, y=206, a=1.0):
    """The time on the lock screen; its digits roll."""
    l = words(text, wght=620, track=-0.05)
    if before:
        b = words(before, wght=620, track=-0.05)
        surf(c, b, 195, y, size, t, go_=sweep(at, 100, 290, 0.16), color=WHITE, light=None, much=0.5)
        surf(c, l, 195, y, size, t, come=sweep(at + 0.05, 100, 290, 0.18), color=WHITE, light=GLOW, much=0.5)
    else:
        put(c, l, 195, y, size, WHITE, a=a)


def wallpaper(c, t, night):
    c.drawImageRect(heaven(night), skia.Rect.MakeXYWH(WALL_X, 0, WALL_W, TALL), skia.Rect.MakeWH(390, 852), QUICK, skia.Paint(AntiAlias=True))


# ---------- 1. "It's two in the morning, the phone is off"

PULL = V("morning") + 0.26
OFF = V("off") + 0.06
LOOKS = 168  # where on the screen the camera looks at first


def night_cam(t):
    """Out of the clock until the phone is seen in the hand; never in again."""
    p = ease(seg(t, PULL, PULL + 0.72), 0.5, 0.0, 0.14, 1.0)
    z0, z1 = W / PHONE[2] * (1.05 - 0.045 * t), 1.27 - 0.022 * (t - PULL)
    z, q = both_logs(z0, z1, p)
    x, y, w, h, r = PHONE
    return z, mix(MY + (h / 2 - LOOKS * U) * z0, MY, q)


def phone_by_night(c, t):
    z, py = night_cam(t)
    x, y, w, h, r = PHONE
    on = 1 - soft(seg(t, OFF, OFF + 0.13))
    c.drawColor(0xFF03051A)
    with cam(c, z, x + w / 2, y + h / 2, MX, py):
        if z < 4.9:  # from there on the screen fills the picture
            if on < 1:
                image(c, graded(PUBLIC / "story/phone-16x9.jpg", width=2508), skia.Rect.MakeWH(PW, PH), cover=False)
                c.drawRect(skia.Rect.MakeWH(PW, PH), fill(0xFF02030D, 0.62))
            image(c, lit(*LIT_PHONE), skia.Rect.MakeWH(PW, PH), a=on, cover=False)  # the screen is the only light in the room
        c.save()
        c.rotate(-0.2, x + w / 2, y + h / 2)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 1.5, y - 1.5, w + 3, h + 3), r + 1.5, r + 1.5), fill(0xFF020308))
        c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r), True)
        if on > 0:
            c.translate(x, y)
            c.scale(U, U)
            with layer(c, on):
                wallpaper(c, t, True)
                for u, v, s, k in STARS:  # the same small lights, in the picture on the screen
                    c.drawCircle((u * 410 - 1.6 * (1 + s) * t) % 410 - 10, v * 330, 0.20 + 0.34 * s * s, fill(0xFFDCE8FF, 0.45 + 0.35 * math.sin(2.4 * t + 40 * k)))
                l = mid("It’s two in the morning", 560)
                V.row(c, t, l, 195, 124, 17.6, V("It's"), align="c", color=WHITE, light=GLOW, lead=0.30)
                clock(c, t, "2:00", "1:59", V("two") - 0.14)
        c.restore()


def off_words(c, t):
    dim = soft(seg(t, OFF, OFF + 0.16))
    V.row(c, t, mid("the phone is"), 636, 590, 112, V("the", 1), OFF + 0.16, align="r", color=WHITE, light=GLOW)
    V.row(c, t, big("off"), 1336, 590, 216, V("off"), OFF + 0.30, color=tone(WHITE, 0xFF2A3350, dim), light=[tone(v, 0xFF2A3350, dim) for v in GLOW], lead=0.20)


# ---------- 2. "and you're finally, finally asleep. Good night!"

DARK = OFF + 0.16
SLEEP = V("asleep")
AWAY = V("But") - 0.18
NEST = (MX, 318)


def asleep(c, t):
    ground(c, t, 0.90)
    with cam(c, 1 - 0.010 * (t - DARK), MX, MY):
        V.row(c, t, mid("and you’re"), MX, 590, 112, V("and"), V("Good") - 0.22, align="c", color=WHITE, light=GLOW)
        one, two = V("finally"), V("finally", 1)
        V.row(c, t, big("finally,"), MX, 830, 270, one, two - 0.26, align="c", color=WHITE, light=GLOW, lead=0.20)
        V.row(c, t, big("finally"), MX, 830, 270, two, SLEEP - 0.24, align="c", color=WHITE, light=GLOW, lead=0.20)
        # it breathes
        V.row(c, t, big("asleep"), MX, 830, 300, SLEEP, V("Good") - 0.26, align="c", color=WHITE, light=GLOW, lead=0.20, much=2.6)
        for k in range(4):
            u = (t - SLEEP - 0.10 - 0.17 * k) / 1.0
            if 0 < u < 1:
                l = big("z")
                put(c, l, MX + 450 + 92 * k + 70 * u, 660 - 66 * k - 130 * u, 104 + 34 * k, LIGHT, fn=lambda i, g, x: {"rot": 12 - 10 * u}, a=math.sin(math.pi * u) * 0.95 * (1 - seg(t, V("Good") - 0.1, V("Good") + 0.1)))
        V.row(c, t, big("Good night!"), MX, 800, 268, V("Good"), AWAY + 0.06, align="c", color=WHITE, light=GLOW, lead=0.20)


def night_light(t):
    """Where our icon is by night, and how large: it wakes up on the dark phone, watches, and becomes a star."""
    p = ease(seg(t, OFF + 0.10, OFF + 0.64), 0.5, 0.0, 0.14, 1.0)
    q = ease(seg(t, AWAY, AWAY + 0.80), 0.55, 0.0, 0.25, 1.0)
    x, y, s = mix(MX, NEST[0], p), mix(MY, NEST[1], p), mix(132, 226, p)
    return mix(x, 1608, q), mix(y, 196, q), math.exp(mix(math.log(s), math.log(13), q)), q


def our_light(c, t):
    b = spring(t, OFF + 0.05, 10, 12)
    if b <= 0:
        return
    x, y, s, q = night_light(t)
    s *= 0.4 + 0.6 * b
    a = seg(t, OFF + 0.05, OFF + 0.16)
    rest = 0.45 * soft(seg(t, SLEEP - 0.1, SLEEP + 0.5)) * (1 - soft(seg(t, V("Good") - 0.15, V("Good") + 0.10)))
    glow = (0.50 - 0.30 * rest) * a * (1 + 0.10 * math.sin(3 * t))
    r = mix(s * 2.1, 110, q)
    c.drawRect(box(x, y, 2 * r, 2 * r), fill(WHITE, 1, shader=skia.GradientShader.MakeRadial((x, y), r, [fade(0xFF2C7BFF, glow), fade(0xFF2C7BFF, glow * 0.35), 0x002C7BFF], [0, 0.45, 1])))
    icon(c, x, y, s, t, loud=V.level(t), a=a, waves=(1 - q) * soft(seg(t, OFF + 0.3, OFF + 0.7)), shadow=0, night=rest, mark=1 - seg(q, 0.72, 0.95))


# ---------- 3. "But somewhere out there, somebody's wide awake": one window on the earth is lit

PUSH = V("looking") - 0.34
WINDOW = (1296, 958)


@lru_cache(maxsize=None)
def edge_color():
    a = np.array(photo("earth-16x9", 400).toarray()[0, :, :3])
    r, g, b = a.mean(0)
    return 0xFF000000 | int(r) << 16 | int(g) << 8 | int(b)


def far(c, t):
    y = mix(980, 84, ease(seg(t, AWAY, AWAY + 0.95), 0.45, 0.0, 0.15, 1.0)) - 13 * (t - AWAY)
    c.drawColor(edge_color())
    stars(c, t, 1.0, y=-y, low=H)
    im = photo("earth-16x9")
    c.save()
    c.clipRect(skia.Rect.MakeLTRB(0, y, W, H + 10))
    p = skia.Paint(AntiAlias=True, BlendMode=skia.BlendMode.kLighten)
    c.drawImageRect(im, skia.Rect.MakeWH(im.width(), im.height()), skia.Rect.MakeXYWH(0, y, W, H), QUICK, p)
    c.restore()
    if y + H < H:  # the ground below the picture, once the camera has gone on
        c.drawRect(skia.Rect.MakeLTRB(0, y + H, W, H), fill(0xFF03050F))


def somewhere(c, t):
    far(c, t)
    x = 150
    with cam(c, 1 + 0.012 * (t - AWAY), x, MY):
        who = V("somebody's")
        V.row(c, t, mid("But somewhere"), x, 384, 118, V("But"), who - 0.24, color=WHITE, light=GLOW)
        V.row(c, t, big("out there,"), x - 6, 640, 280, V("out"), who - 0.18, color=WHITE, light=GLOW, lead=0.20)
        V.row(c, t, mid("somebody’s"), x, 384, 118, who, PUSH + 0.10, color=WHITE, light=GLOW)
        l, size = big("wide awake,"), 246
        wide = 0.052 * size * ease(seg(t, V("wide") + 0.02, V("wide") + 0.62), 0.3, 0.0, 0.3, 1.0)  # "wide" is wide
        V.row(c, t, l, x - 6, 640, size, V("wide"), PUSH + 0.14, color=WHITE, light=GLOW, lead=0.20, each=lambda i, g, px: {"dx": wide * min(i, 4)})


def window_at(t):
    p = ease(seg(t, PUSH, PUSH + 0.62), 0.62, 0.0, 0.20, 1.0)
    w, h = math.exp(mix(math.log(15), math.log(W + 110), p)), math.exp(mix(math.log(17), math.log(H + 110), p))
    return p, box(mix(WINDOW[0], MX, p), mix(WINDOW[1], MY, p), w, h)


def into_window(c, t):
    """The camera goes to the one window with light in it."""
    p, rect = window_at(t)
    z = rect.width() / 15
    with cam(c, min(z, 30), WINDOW[0], WINDOW[1], rect.centerX(), rect.centerY()):
        somewhere(c, t)
        our_light(c, t)
    on = V("somebody's") - 0.06
    a = seg(t, on, on + 0.07) * (1 - 0.75 * math.exp(-(((t - on - 0.16) / 0.035) ** 2)))
    if a <= 0:
        return
    r = 78 + 10 * math.sin(7 * t) + rect.width() * 0.8
    x, y = rect.centerX(), rect.centerY()
    c.drawRect(box(x, y, 2 * r, 2 * r), fill(WHITE, 1, shader=skia.GradientShader.MakeRadial((x, y), r, [fade(0xFFFFC46B, 0.85 * a), fade(0xFFFF9A3D, 0.28 * a), 0x00FF9A3D], [0, 0.35, 1])))
    rr = min(rect.width(), rect.height()) * mix(0.27, 0.05, p)
    with layer(c, a):
        with iris(c, rect, rr):
            show = soft(seg(p, 0.30, 0.72))
            if show > 0:
                with cam(c, rect.width() / (W + 110), MX, MY, x, y):
                    search(c, t)
            if show < 1:
                c.drawRect(rect, fill(0xFFFFE9C8, 1 - show))


# ---------- 4. "looking for exactly what you do"

DUSK = V("and", 1) - 0.20


def search(c, t):
    c.drawColor(WHITE)
    living_light(c, t, 0.85)
    with cam(c, 1 + 0.030 * (t - PUSH), MX, MY):
        V.row(c, t, mid("looking for"), MX, 388, 124, V("looking"), DUSK + 0.02, align="c")
        w, h = 1600, 236
        r = box(MX, 612, w, h)
        card(c, r, h / 2, WHITE, shadow=0.9, lift=1.3, tint=0xFF0A3CE0)
        c.drawRRect(skia.RRect.MakeRectXY(r.makeInset(1.5, 1.5), h / 2, h / 2), line(0xFFBFD6FF, 3))
        x = r.left() + 112
        c.save()
        c.translate(x, 606)
        c.rotate(3 * math.sin(3.1 * t))
        c.drawCircle(-4, -4, 27, line(MUTED, 9))
        c.drawLine(17, 17, 36, 36, line(MUTED, 10))
        c.restore()
        # typed as it is said
        l, size, x0 = words("exactly what you do", wght=620, track=-0.035), 120, r.left() + 190
        come = V.line(l, V("exactly"), lead=0.05, step=0.040)
        surf(c, l, x0, 654, size, t, come=come, dur=0.20, settle=0.35, much=0.5, reach=0.4, align="l")
        k = sum(g.adv * seg(t, come(i, 0) - 0.01, come(i, 0) + 0.05) for i, g in enumerate(l.g))
        busy = any(0 < t - come(i, 0) < 0.25 for i in range(l.n))
        blink = 1.0 if busy else 0.35 + 0.65 * (math.sin(9 * t) > -0.2)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0 + k * size + 7, 612 - 70, 9, 140), 4, 4), fill(BLUE, blink))
        press = math.exp(-(((t - DUSK - 0.02) / 0.06) ** 2))
        s = 158 * (1 - 0.10 * press)
        bx, by = r.right() - h / 2 - 2, 612
        icon(c, bx, by, s, t, mark=0, shadow=0.7, seed=1.3)
        a = 24
        c.drawLine(bx - a, by, bx + a, by, line(WHITE, 11))
        for d in (-1, 1):
            c.drawLine(bx + a, by, bx + 2, by + d * 22, line(WHITE, 11))


# ---------- 5. "and guess who else never sleeps?"

WEB = V.at("your", 10)


def hop(t, x, every=1.05, high=0.075, size=260):
    """A small jump that runs through the letters again and again."""
    u = ((t - x / 2600) % every) / every
    return -high * size * math.exp(-(((u - 0.35) / 0.085) ** 2))


def never(c, t):
    ground(c, t, 0.80, seed=3.0)
    with cam(c, 1 + 0.018 * (t - DUSK), MX, MY):
        V.row(c, t, mid("and guess who else"), MX, 396, 128, V.at("and", 8.8), WEB - 0.46, align="c", color=WHITE, light=GLOW)
        V.row(c, t, big("never sleeps?"), MX, 690, 284, V("never"), WEB - 0.42, align="c", color=WHITE, light=GLOW, lead=0.20, each=lambda i, g, x: {"dy": hop(t, x)})


# ---------- 6. "Your website!": a light goes on, and 7. it says hello, shows, answers and books

HELLO, WORK, ASKS, ROLL, BOOKS = V("hello"), V("best"), V("answers"), V("roll"), V("books")
MORNING = V.at("and", 18)
SCREEN = (800, 491)  # the example website on it


def desk_cam(t):
    """The laptop stands on the left; the camera comes closer all the time."""
    z = 1.268 + 0.0119 * (t - WEB)  # never less, or the upper edge of the photograph shows
    return z, 570, 546


def screen_rect(t):
    z, px, py = desk_cam(t)
    x, y, w, h, r = LAPTOP
    return box(px, py, w * z, h * z)


def site(c, t):
    """Its page: first the welcome, then it scrolls to the work."""
    y = 491 * ease(seg(t, WORK - 0.30, WORK + 0.34), 0.5, 0.0, 0.16, 1.0)
    c.drawColor(0xFF0F0C0B)
    c.save()
    c.translate(0, -y)
    c.drawImageRect(media("site"), skia.Rect.MakeXYWH(12, 12, 2400, 1473), skia.Rect.MakeWH(*SCREEN), QUICK, skia.Paint(AntiAlias=True))
    if y > 0:
        image(c, macro(), skia.Rect.MakeXYWH(0, 491, 800, 492), zoom=1.02 + 0.02 * (t - WORK))
    c.restore()


def room(c, t, day=0.0):
    """The desk of the first film by night: the screen is the only light. day: how far the morning has come."""
    z, px, py = desk_cam(t)
    x, y, w, h, r = LAPTOP
    on = soft(seg(t, WEB - 0.05, WEB + 0.16)) * (1 - 0.6 * math.exp(-(((t - WEB - 0.10) / 0.03) ** 2)))
    file = PUBLIC / "story/laptop-16x9.jpg"
    with cam(c, z, x + w / 2, y + h / 2, px, py):
        dark, bright, dawn = graded(file, width=2508), lit(*LIT_ROOM), graded(file, (0.52, 0.24, 0.17), 0.35, width=2508)
        for im, a in ((dark, 1.0 if on < 1 else 0), (bright, on), (dawn, day)):
            if a <= 0:
                continue
            for flip in (False, True):  # past its right edge the picture goes on as in a mirror
                c.save()
                if flip:
                    c.translate(2 * PW, 0)
                    c.scale(-1, 1)
                image(c, im, skia.Rect.MakeWH(PW, PH), a=a, cover=False)
                c.restore()
        c.drawRect(skia.Rect.MakeXYWH(x - 1.5, y - 1.5, w + 3, h + 3), fill(0xFF050506))
        if on > 0:
            c.save()
            c.clipRect(skia.Rect.MakeXYWH(x, y, w, h), True)
            c.translate(x, y)
            c.scale(w / SCREEN[0], h / SCREEN[1])
            with layer(c, on):
                site(c, t)
            c.restore()
    talks = soft(seg(t, HELLO - 0.3, HELLO)) * (1 - soft(seg(t, MORNING - 0.1, MORNING + 0.2)))
    ripple(c, screen_rect(t).makeOutset(3, 3), 10, t, V.level(t), a=talks, width=3.6, reach=22)


RX = 1166


def site_words(c, t):
    veil(c, 0xFF040714, 0.86, 950, 1340)
    with cam(c, 1 + 0.008 * (t - WEB), RX, MY):
        small = [("Your", WEB), ("It says", V("says")), ("it shows your", V("shows")), ("it answers the", ASKS), ("and before you even", V.at("and", 14.5)), ("it books", V.at("it", 16.9)), ("And look", MORNING)]
        small = [(s, V.at(s.split()[0], a - 0.25)) for s, a in small]
        for k, (s, at) in enumerate(small):
            n = small[k + 1][1] - 0.24 if k + 1 < len(small) else None
            V.row(c, t, mid(s), RX, 452, 74 if k == 4 else 92, at, n, color=WHITE, light=GLOW)
        large = [("website!", 172, 0), ("hello,", 236, 0), ("best work,", 141, 0), ("questions,", 140, 0), ("roll over,", 181, 0), ("the call!", 192, 0), ("at that,", 210, 0)]
        at = WEB
        times = []
        for s, *_ in large:
            at = V.at(s.split()[0], at)
            times.append(at)
        for k, (s, size, _) in enumerate(large):
            n = times[k + 1] - 0.26 if k + 1 < len(large) else None
            if s == "roll over,":  # and it does: once more round
                again = V("over") + 0.24
                V.row(c, t, big(s), RX - 4, 654, size, times[k], again, color=WHITE, light=GLOW, lead=0.20, away=0.34)
                w = big(s).width * size
                surf(c, big(s), RX - 4, 654, size, t, come=sweep(again + 0.10, RX, RX + w, 0.20), go_=sweep(n, RX, RX + w, 0.18), color=WHITE, light=GLOW, align="l", dur=0.42)
                continue
            V.row(c, t, big(s), RX - 4, 654, size, times[k], n, color=WHITE, light=GLOW, lead=0.20)


class pop:
    """with pop(c, t, x, y, come, go): something springs out of the screen, hangs there, and is pulled back in."""

    def __init__(self, c, t, x, y, come, go_=None, source=(570, 560), rot=0.0, small=0.45):
        b = spring(t, come, 9.5, 11.0)
        q = into(seg(t, go_, go_ + 0.24)) if go_ else 0.0
        self.on = b > 0 and q < 1
        self.c, k = c, clamp(b, 0, 1.3)
        sway_ = 5 * math.sin(1.9 * t + x)
        self.place = (mix(source[0], x, k), mix(source[1], y, k) + sway_ * min(1, b) - 60 * q, rot * k, mix(small, 1, k) * (1 - 0.35 * q))
        self.a = clamp((t - come) / 0.09) * (1 - q)

    def __enter__(self):
        x, y, rot, s = self.place
        if self.on and self.a < 0.999:
            self.c.saveLayerAlpha(None, round(255 * clamp(self.a)))
        else:
            self.c.save()
        self.c.translate(x, y)
        self.c.rotate(rot)
        self.c.scale(s, s)
        return self.on

    def __exit__(self, *_):
        self.c.restore()


def brand_mark(c, x, y, s):
    """The sign of the example brand: orange square, white Y."""
    r = box(x, y, s, s)
    c.drawRRect(skia.RRect.MakeRectXY(r, s * 0.28, s * 0.28), fill(WHITE, 1, shader=down((0xFFFF8A3A, 0xFFFF6A13), r.top(), r.bottom())))
    put(c, words("Y", wght=750, track=0), x, y + s * 0.235, s * 0.64, WHITE)


def bubble(c, w, h, text, size, blue=False, t=0.0, mark=True, extra=None):
    """A message: white from the website, our living blue from the one who asks."""
    r = box(0, 0, w, h)
    card(c, r, h * 0.42, WHITE, shadow=1.0, lift=1.0, tint=0xFF000000)
    if blue:
        c.save()
        c.clipRRect(skia.RRect.MakeRectXY(r, h * 0.42, h * 0.42), True)
        living(c, r, t, seed=0.7)
        c.restore()
    x = -w / 2 + 44
    if mark:
        brand_mark(c, x + 42, 0, 84)
        x += 112
    put(c, words(text, wght=680, track=-0.035), x, size * 0.34, size, WHITE if blue else INK, "l")


def pieces(c, t):
    """What the website does, in front of the laptop."""
    with pop(c, t, 740, 236, HELLO - 0.10, WORK - 0.34, rot=-2) as on:
        if on:
            bubble(c, 640, 168, "Hello!", 92)
            sprite(c, media("waving-hand"), 218, 0, 124, rot=16 * math.sin(14 * (t - HELLO)) * math.exp(-0.8 * (t - HELLO)))
    # its best work: three pictures come out of the page
    for k, (x, hue, rich, rot) in enumerate(((240, 246, 0.86, -4), (932, 197, 0.92, 4), (584, 316, 0.92, 0))):
        come = WORK - 0.02 + 0.10 * k
        with pop(c, t, x - 16 * (t - WORK), 560 + (26 if k < 2 else -6), come, ASKS + 0.02 + 0.05 * (2 - k), rot=rot, small=0.3) as on:
            if on:
                w, h = (344, 470) if k < 2 else (404, 548)
                r = box(0, 0, w, h)
                card(c, r, 44, 0xFF000000, shadow=1.3, lift=1.1, tint=0xFF000000)
                image(c, macro(hue, rich), r, r=44, zoom=1.10 + 0.05 * (t - come), focus=(0.52, 0.4))
                c.drawRRect(skia.RRect.MakeRectXY(r.makeInset(1.5, 1.5), 43, 43), line(WHITE, 3, 0.28))
    with pop(c, t, 676, 318, ASKS + 0.16, V.at("and", 14.5) - 0.06, rot=1) as on:
        if on:
            bubble(c, 800, 158, "Are you free next week?", 62, blue=True, t=t, mark=False)
    with pop(c, t, 420, 560, ASKS + 0.62, V.at("and", 14.5) + 0.02, rot=-1) as on:
        if on:
            bubble(c, 660, 168, "Yes! Pick a day.", 62)
    calendar(c, t)


DAYS, HOURS = ("Mon", "Tue", "Wed", "Thu", "Fri"), ("9:00", "10:00", "11:30", "14:00", "15:30", "17:00")
TAP_DAY, TAP_HOUR = V("even") + 0.16, BOOKS + 0.06
CAL = (556, 560)


def chip(c, x, y, w, h, text, size, t, on=0.0, press=0.0):
    k = 1 - 0.06 * press
    r = box(x, y, w * k, h * k)
    c.drawRRect(skia.RRect.MakeRectXY(r, 26, 26), fill(0xFFF0F3FA))
    if on > 0:
        c.save()
        c.clipRRect(skia.RRect.MakeRectXY(r, 26, 26), True)
        living(c, r.makeOutset(w * 0.1, h * 0.1), t, seed=x * 0.01, a=on)
        c.restore()
    put(c, words(text, wght=640, track=-0.03), x, y + size * 0.35, size, tone(INK, WHITE, on))


def calendar(c, t):
    """The visitor picks a day and an hour, and the call is booked."""
    come, leave_ = V.at("and", 14.5) + 0.10, MORNING - 0.08
    with pop(c, t, *CAL, come, leave_) as on:
        if not on:
            return
        w, h = 820, 640
        r = box(0, 0, w, h)
        card(c, r, 62, WHITE, shadow=1.4, lift=1.3, tint=0xFF000000)
        done = V("call") - 0.02
        p = seg(t, done - 0.20, done + 0.14)
        c.save()
        c.clipRRect(skia.RRect.MakeRectXY(r, 62, 62), True)
        if p < 1:
            c.save()
            rolled(c, 0, 0, h, 92 * ease(p, 0.55, 0.0, 0.75, 0.9), reach=0.8)
            put(c, words("Pick a time", wght=720, track=-0.04), -w / 2 + 62, -h / 2 + 108, 68, INK, "l")
            brand_mark(c, w / 2 - 100, -h / 2 + 86, 76)
            day, hour = seg(t, TAP_DAY, TAP_DAY + 0.16), seg(t, TAP_HOUR, TAP_HOUR + 0.14)
            for k, d in enumerate(DAYS):
                chip(c, -w / 2 + 62 + 64 + k * 142, -h / 2 + 222, 128, 104, d, 42, t, soft(day) if k == 2 else 0, math.exp(-(((t - TAP_DAY) / 0.06) ** 2)) if k == 2 else 0)
            for k, d in enumerate(HOURS):
                chip(c, -w / 2 + 62 + 112 + k % 3 * 236, -h / 2 + 376 + k // 3 * 136, 224, 118, d, 54, t, soft(hour) if k == 1 else 0, math.exp(-(((t - TAP_HOUR) / 0.06) ** 2)) if k == 1 else 0)
            c.restore()
        q = seg(t, done - 0.10, done + 0.42)
        if q > 0:
            c.save()
            rolled(c, 0, 0, h, -92 * (1 - ease(q, 0.22, 0.9, 0.30, 1.0)), reach=0.8)
            s = 210
            icon(c, 0, -122, s, t, mark=0, seed=1.7)
            tick = skia.Path()
            tick.moveTo(-50, -118)
            tick.lineTo(-14, -84)
            tick.lineTo(54, -160)
            way, part = skia.PathMeasure(tick, False), skia.Path()
            way.getSegment(0, way.getLength() * ease(seg(t, done + 0.12, done + 0.42), 0.4, 0, 0.3, 1), part, True)
            c.drawPath(part, line(WHITE, 22))
            put(c, words("Call booked", wght=740, track=-0.045), 0, 112, 104, INK)
            put(c, words("Wednesday, 10:00", wght=560, track=-0.03), 0, 196, 56, MUTED)
            c.restore()
        c.restore()
        b = spring(t, done + 0.16, 9, 13)
        if b > 0:
            sprite(c, media("party"), w / 2 - 40, -h / 2 + 34, 230, rot=14 - 26 * (1 - clamp(b, 0, 1.2)) + 4 * math.sin(5 * t), s=b)
    hand(c, t, come, leave_)


def hand(c, t, come, leave_):
    """The visitor's hand: from place to place on arcs, it presses where it stops."""
    x0, y0 = CAL
    day, hour = (x0 + 8 + 14, y0 - 98 + 26), (x0 + 30, y0 + 56 + 34)
    p1 = ease(seg(t, come + 0.14, TAP_DAY - 0.04), 0.42, 0.0, 0.25, 1.0)
    p2 = ease(seg(t, TAP_DAY + 0.34, TAP_HOUR - 0.05), 0.5, 0.0, 0.25, 1.0)
    p3 = into(seg(t, TAP_HOUR + 0.16, TAP_HOUR + 0.48))
    x, y = arc(p1, (1120, 1180), day, -0.16)
    if p2 > 0:
        x, y = arc(p2, day, hour, 0.9)
    x, y = x + 110 * p3, y + 640 * p3
    press = math.exp(-(((t - TAP_DAY) / 0.055) ** 2)) + math.exp(-(((t - TAP_HOUR) / 0.055) ** 2))
    im, s = media("hand"), 0.42 * (1 - 0.10 * press)
    c.save()
    c.translate(x + 3 * math.sin(2.3 * t), y + 3 * math.cos(2.9 * t))
    c.rotate(-6 - 5 * press)
    c.scale(s, s)
    image(c, im, skia.Rect.MakeXYWH(-165, -44, im.width(), im.height()), a=seg(t, come + 0.12, come + 0.2) * (1 - seg(p3, 0.85, 1)), cover=False)
    c.restore()


def website_works(c, t):
    room(c, t, day=soft(seg(t, MORNING - 0.10, MORNING + 0.75)))
    site_words(c, t)
    pieces(c, t)


# ---------- 8. "the sun is coming up! Good morning!"

RISE = V("sun") - 0.26
WAKE = V("Good", 1)
OUT = V.at("you've", 21) - 0.24  # out of the sky: it is the picture on the phone
SUNNY = (0xFFFF7A1A, 0xFFFF9D3C, 0xFFFFC98A, 0xFFFFF4E2)
FULL = W / WALL_W  # how large the sky is when it fills the picture as the phone's wallpaper
SUN = (294, ABOVE + 632)


def sky_view(t):
    """Scale and middle of what is seen of the tall picture: the camera goes down, so the sun comes up."""
    return flow(t, (RISE, 1.58), (OUT, FULL)), flow(t, (RISE, 742), (OUT, WALL_X + WALL_W / 2)), flow(t, (RISE, 1588), (V("up") + 0.1, 1850), (OUT, 1996))


def sunlight(c, t, rect, x, y, k, light, a=1.0):
    """The air around the sun shines, k times as large as in the full picture."""
    r = k * (500 + 700 * light + 30 * math.sin(2.6 * t))
    p = fill(WHITE, 1, shader=skia.GradientShader.MakeRadial((x, y), r, [fade(0xFFFFC06A, a * (0.50 + 0.25 * light)), fade(0xFFFF8F3A, a * (0.22 * light + 0.08)), 0x00FF8F3A], [0, 0.35, 1]))
    p.setBlendMode(skia.BlendMode.kScreen)
    c.drawRect(rect, p)


def sunrise(c, t):
    s, cx, cy = sky_view(t)
    im = heaven()
    c.drawImageRect(im, skia.Rect.MakeXYWH(cx - MX / s, cy - MY / s, W / s, H / s), skia.Rect.MakeWH(W, H), SMOOTH, skia.Paint(AntiAlias=True))
    light = soft(seg(t, RISE, V("up") + 0.5))
    c.drawRect(skia.Rect.MakeWH(W, H), fill(0xFF050A2A, 0.50 * (1 - light)))
    sunlight(c, t, skia.Rect.MakeWH(W, H), MX + (SUN[0] - cx) * s, MY + (SUN[1] - cy) * s, 1, light)
    with cam(c, 1 + 0.014 * (OUT - t), MX, MY):
        V.row(c, t, mid("the sun is"), MX, 268, 124, V.at("the", 18.8), WAKE - 0.26, align="c", color=WHITE, light=SUNNY)
        V.row(c, t, big("coming up!"), MX, 556, 318, V("coming"), WAKE - 0.26, align="c", color=WHITE, light=SUNNY, lead=0.22)
        good_morning(c, t)


def good_morning(c, t):
    V.row(c, t, big("Good morning!"), MX, 610, 266, WAKE, OUT - 0.06, align="c", lead=0.20, each=lambda i, g, x: {"dy": hop(t, x, 1.1, 0.06)})


# ---------- 9. "You've got a message, you've got a meeting, you've got a brand new customer"

STAND = (1452, 540)
BED = V.at("and", 24.9) - 0.20


def day_cam(t):
    p = ease(seg(t, OUT, OUT + 0.76), 0.5, 0.0, 0.14, 1.0)
    z0, z1 = W / PHONE[2], 1.25 - 0.0145 * (t - OUT)  # above 1.182 the photograph fills the picture
    z, q = both_logs(z0, z1, p)
    look = sky_view(OUT)[2] / TALL * 852 * U  # the middle of the sky, on the phone
    return z, mix(MX, STAND[0], q), mix(MY + (PHONE[3] / 2 - look) * z0, STAND[1], q)


def morning(c, t):
    z, px, py = day_cam(t)
    x, y, w, h, r = PHONE
    with cam(c, z, x + w / 2, y + h / 2, px, py):
        im = photo("phone-16x9")
        for flip in (True, False):
            c.save()
            if flip:
                c.scale(-1, 1)
            image(c, im, skia.Rect.MakeWH(PW, PH), cover=False)
            c.restore()
        c.save()
        c.rotate(-0.2 * soft(seg(t, OUT, OUT + 0.5)), x + w / 2, y + h / 2)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 1.5, y - 1.5, w + 3, h + 3), r + 1.5, r + 1.5), fill(0xFF0D0B0B))
        c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r), True)
        c.translate(x, y)
        c.scale(U, U)
        wallpaper(c, t, False)
        shine = 1 - soft(seg(t, OUT + 0.10, OUT + 0.95))
        if shine > 0:
            sunlight(c, t, skia.Rect.MakeWH(390, 852), (SUN[0] - WALL_X) / WALL_W * 390, SUN[1] / TALL * 852, 390 / W, 1, shine)
        put(c, words("Good morning", wght=600, track=-0.02), 195, 124, 20, WHITE)
        clock(c, t, "7:30")
        c.restore()
    veil(c, 0xFFFDFBF7, 0.95 * soft(seg(t, OUT + 0.16, OUT + 0.70)), 1130, 420)
    morning_words(c, t)
    notes(c, t)


MELTS = (V("meeting") - 0.34, V("customer") - 0.36)


def after_me():
    """"message" and "meeting" both begin with "me": the wave begins behind it."""
    a, b = big("message", 800), big("meeting", 800)
    return (max(l.g[1].x + l.g[1].box[2] for l in (a, b)) + min(l.g[2].x + l.g[2].box[0] for l in (a, b))) / 2


def morning_words(c, t):
    x = 112
    with cam(c, 1 + 0.011 * (t - OUT), x, MY):
        you = [V.at("you've", v) for v in (21, 22, 23)]
        V.row(c, t, mid("You’ve got a"), x, 430, 88, you[0], you[1] - 0.22)
        V.row(c, t, mid("you’ve got a"), x, 430, 88, you[1], you[2] - 0.22)
        V.row(c, t, mid("you’ve got a brand new"), x, 430, 88, you[2])
        one, two, three = (big(s, 800) for s in ("message", "meeting", "customer"))
        y, size, a, b = 658, 191, *MELTS
        calm = math.prod(1 - go(t, m - 0.35, m, soft) * (1 - go(t, m + 0.95, m + 1.35, soft)) for m in MELTS)  # the melting word lies still, so it fits
        if t < a:
            V.row(c, t, one, x - 6, y, size, V("message"), lead=0.20, much=calm)
        elif t < a + 0.90:
            melt(c, one, two, x - 6, y, size, t, a, 0.90, start=after_me())
        elif t < b:
            surf(c, two, x - 6, y, size, t, align="l", much=calm)
        elif t < b + 0.95:
            melt(c, two, three, x - 6, y, size, t, b, 0.95)
        else:
            surf(c, three, x - 6 + (three.left - two.left) * size, y, size, t, align="l", much=calm)  # where the wave left it


def note(c, k, t):
    """A message from the phone, large enough to read."""
    w, h = 704, 172
    card(c, box(0, 0, w, h), 50, WHITE, shadow=1.0, lift=1.2)
    s, x = 112, -w / 2 + 34 + 56
    if k < 2:
        icon(c, x, 0, s, t, mark=0, shadow=0.5, seed=1.1 * k)
    if k == 0:
        c.drawRRect(skia.RRect.MakeRectXY(box(x, -4, 62, 46), 15, 15), fill(WHITE))
        tail = skia.Path()
        tail.addPoly([skia.Point(x - 16, 14), skia.Point(x - 20, 34), skia.Point(x + 6, 16)], True)
        c.drawPath(tail, fill(WHITE))
    elif k == 1:
        c.drawRRect(skia.RRect.MakeRectXY(box(x, 4, 62, 54), 12, 12), fill(WHITE))
        for d in (-14, 14):
            c.drawLine(x + d, -32, x + d, -22, line(WHITE, 8))
        c.drawRect(box(x, -8, 62, 6), fill(BLUE))
        for d in (-15, 0, 15):
            c.drawRRect(skia.RRect.MakeRectXY(box(x + d, 11, 9, 9), 2.5, 2.5), fill(BLUE))
    else:
        sprite(c, media("star-struck"), x, 0, 136, rot=6 * math.sin(4 * t))
    title, under = (("New message", "Hi! Can we work together?"), ("Meeting booked", "Wednesday, 10:00"), ("New customer", "Let’s start!"))[k]
    put(c, words(title, wght=720, track=-0.035), x + 84, -12, 50, INK, "l")
    put(c, words(under, wght=520, track=-0.02), x + 84, 42, 37, MUTED, "l")


def notes(c, t):
    for k, at in enumerate((V("message"), V("meeting"), V("customer"))):
        with pop(c, t, STAND[0] + 4, 446 + 192 * k, at - 0.08, source=(STAND[0], 420 + 150 * k), small=0.5) as on:
            if on:
                note(c, k, t)


# ---------- 10. "and you didn't even get out of bed!"

WALL = V("That's") - 0.18
DROP = V("bed") - 0.20


def in_bed(c, t):
    """The word is the bed: its b and its d are the posts, and our icon lies between them."""
    c.drawColor(WHITE)
    living_light(c, t, 0.9)
    with cam(c, 1 - 0.012 * (t - BED), MX, MY):
        out_ = V.at("get", 25.5)
        V.row(c, t, mid("and you"), MX, 262, 136, V.at("and", 24.9), out_ - 0.22, align="c")
        V.row(c, t, mid("get out of"), MX, 262, 136, out_, align="c")
        V.row(c, t, big("didn’t even"), MX, 760, 346, V("didn't"), V("bed") - 0.34, align="c", lead=0.22)
        l, size, y = big("bed!"), 690, 918
        V.row(c, t, l, MX, y, size, V("bed"), align="c", lead=0.30, step=0.030, much=0.35)
        if t > DROP:
            e = l.g[1]
            x = l.at(MX, size) + (e.x + e.cx) * size
            s = 206
            top = y + e.box[1] * size - s / 2 + 4
            p = seg(t, DROP, DROP + 0.30)
            u = max(0.0, t - DROP - 0.30)
            hopped = 46 * abs(math.sin(11 * u)) * math.exp(-5.5 * u)
            flat = 1 - 0.10 * math.exp(-9 * u) * math.cos(22 * u) * (u > 0) + 0.018 * math.sin(4.4 * t)  # lands, and breathes
            c.save()
            c.translate(x, mix(-260, top, p * p) - hopped + s / 2)
            c.rotate(mix(28, -6, soft(p)))
            c.scale(2 - flat, flat)
            icon(c, 0, -s / 2, s, t, loud=V.level(t), waves=seg(t, DROP + 0.4, DROP + 0.6), shadow=0.35 * p)
            c.restore()


# ---------- 11. "That's what happens when your brand works as hard as you do"

END = V.at("so", 29.4) - 0.18
TILE_X, TILE_Y = W + 150, H + 150


@lru_cache(maxsize=None)
def tiles():
    """What a brand is made of: pictures of the first film, 960 x 540 each."""
    def made(fn):
        s = skia.Surface(960, 540)
        c = s.getCanvas()
        fn(c)
        return s.makeImageSnapshot()

    full = skia.Rect.MakeWH(960, 540)

    def photo_with(name, inside, place, r):
        def fn(c):
            z = 1.35
            x, y, w, h = place[:4]
            c.translate(480, 285 if name.startswith("laptop") else 300)
            c.scale(z * 960 / PW, z * 960 / PW)
            c.translate(-(x + w / 2), -(y + h / 2) + (0 if name.startswith("laptop") else 120))
            image(c, photo(name), skia.Rect.MakeWH(PW, PH), cover=False)
            c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r), True)
            inside(c, skia.Rect.MakeXYWH(x, y, w, h))
        return fn

    def brand(c):
        c.drawRect(full, fill(WHITE, 1, shader=down((0xFFFFE9DA, 0xFFFFCFAE), 0, 540, x1=960)))
        brand_mark(c, 300, 270, 128)
        put(c, words("Your Brand", wght=760, track=-0.045), 392, 300, 92, INK, "l")

    def loud(c):
        c.drawColor(0xFF0F0C0B)
        put(c, caps("STAND"), 480, 262, 190, WHITE)
        put(c, caps("OUT."), 480, 436, 190, 0xFFFF6A13)

    def ours(c):
        living(c, full, 2.0, seed=1.0)
        m = picture(PUBLIC / "m-mark-white.png")
        image(c, m, box(480, 270, 330, 330 * m.height() / m.width()), cover=False)

    site_ = lambda c, r: c.drawImageRect(media("site"), skia.Rect.MakeXYWH(12, 12, 2400, 1473), r, QUICK, skia.Paint(AntiAlias=True))
    post_ = lambda c, r: c.drawImageRect(media("post"), skia.Rect.MakeWH(1170, 2556), r, QUICK, skia.Paint(AntiAlias=True))
    plain = lambda im, **k: lambda c: image(c, im, full, **k)
    return [made(f) for f in (
        photo_with("laptop-16x9", site_, LAPTOP, 2), plain(photo("meadow-16x9")), loud, plain(macro(316, 0.92)), brand, plain(photo("clouds-16x9")),
        ours, plain(photo("poppy")), photo_with("phone-16x9", post_, PHONE, PHONE[4]), plain(macro(197, 0.92)), plain(photo("earth-16x9"), focus=(0.5, 1), zoom=1.3),
        lambda c: c.drawImageRect(media("site"), skia.Rect.MakeXYWH(12, 12, 2400, 1350), full, QUICK, skia.Paint(AntiAlias=True)))]


def wall(c, t):
    """The page gets small and is one of many, and all of them are at work."""
    c.drawColor(WHITE)
    living_light(c, t, 0.9)
    p = ease(seg(t, WALL, WALL + 0.86), 0.55, 0.0, 0.16, 1.0)
    z, q = both_logs(1.0, 0.262 - 0.007 * (t - WALL), p)
    u = t - WALL
    v = u * u / (u + 0.22) if u > 0 else 0.0  # it sets off gently
    c.save()
    c.translate(mix(MX, 1480, q), mix(MY, 540, q))
    tilt(c, 0, 0, 20 * p, -17 * p, -7 * p)
    c.scale(z, z)
    far_ = 5 if p > 0.25 else 1
    for r in range(-4, 5):
        if abs(r) > far_:
            continue
        way = -1 if r % 2 else 1
        drift = way * (760 * v + 840 * (1 - math.exp(-2.2 * v))) * (0.8 + 0.12 * (r % 3)) + (0 if r == 0 else TILE_X / 2 + 400 * r)
        first = math.floor(-drift / TILE_X) - 3
        for k in range(first, first + 8):
            x, y = k * TILE_X + drift, r * TILE_Y
            rect = box(x, y, W, H)
            if c.quickReject(rect.makeOutset(20, 20)):
                continue
            round_ = 110 * min(1, p * 4)
            if r == 0 and k == 0:
                c.save()
                c.clipRRect(skia.RRect.MakeRectXY(rect, round_, round_), True)
                c.translate(x - MX, y - MY)
                in_bed(c, t)
                c.restore()
                c.drawRRect(skia.RRect.MakeRectXY(rect, round_, round_), line(0xFFD9E2F5, 6, min(1, p * 3)))
            else:
                image(c, tiles()[(r * 5 + k * 3 + 40) % 12], rect, r=round_, cover=False)
    c.restore()
    veil(c, WHITE, 0.97 * soft(seg(t, WALL + 0.10, WALL + 0.70)), 1590, 860)
    x = 112
    with cam(c, 1 - 0.008 * u, x, MY):
        V.row(c, t, mid("That’s what happens when"), x, 424, 92, V("That's"), V("hard") + 0.02)
        V.row(c, t, big("your brand"), x - 6, 650, 214, V.at("your", 27.5), V("works") - 0.24, lead=0.20)
        V.row(c, t, big("works as hard"), x - 6, 650, 166, V("works"), V.at("as", 29) - 0.24, lead=0.20)
        V.row(c, t, big("as you do."), x - 6, 650, 232, V.at("as", 29), lead=0.20)


# ---------- 12. "So sleep well, with MTC!"

def sleep_well(c, t):
    ground(c, t, 0.80, seed=5.0)
    glow = soft(seg(t, END, END + 1.0))
    c.drawRect(skia.Rect.MakeWH(W, H), fill(WHITE, 1, shader=skia.GradientShader.MakeRadial((MX, 1240), 980, [fade(0xFF2C7BFF, 0.55 * glow), fade(0xFF2C7BFF, 0.16 * glow), 0x002C7BFF], [0, 0.5, 1])))
    with cam(c, 1 + 0.010 * (t - END), MX, MY):
        one, two, wide = caps("SLEEP"), caps("WELL."), 980
        s1, s2 = one.fit(wide), two.fit(wide)
        last = V.end("MTC")
        slow = lambda i, g, x: {"dy": -24 * math.exp(-(((x - mix(200, 2100, seg(t, last - 0.1, last + 1.1))) / 140) ** 2))}
        y = 352
        V.row(c, t, one, MX, y, s1, V("sleep"), align="c", color=WHITE, light=GLOW, lead=0.38, step=0.040, much=1.3, each=slow)
        V.row(c, t, two, MX, y + 44 + 0.727 * s2, s2, V("well"), align="c", color=WHITE, light=GLOW, lead=0.22, step=0.040, much=1.3, each=slow)
        q = out(seg(t, V("with") - 0.04, V("with") + 0.55))
        logo(c, MX, 824 + 70 * (1 - q), 380, a=clamp(q * 1.5), white=True)
        q = out(seg(t, V("MTC") - 0.05, V("MTC") + 0.5))
        put(c, words("mtcmarketing.co", wght=600, track=-0.02), MX, 960 + 50 * (1 - q), 44, WHITE, a=0.86 * clamp(q * 1.5))


LAMP = WEB - 0.26


def draw(c, t):
    if t < DARK + 0.45:
        phone_by_night(c, t)
        off_words(c, t)
        a = seg(t, DARK, DARK + 0.40)
        if a > 0:
            with layer(c, soft(a)):
                asleep(c, t)
        our_light(c, t)
    elif t < AWAY + 0.5:
        asleep(c, t)
        a = seg(t, AWAY, AWAY + 0.34)
        if a > 0:
            with layer(c, soft(a)):
                somewhere(c, t)
        our_light(c, t)
    elif t < PUSH + 0.62:
        into_window(c, t)
    elif t < DUSK + 0.66:
        search(c, t)
        p = ease(seg(t, DUSK, DUSK + 0.66), 0.45, 0.0, 0.35, 1.0)
        if p > 0:
            with tide(c, p, t, "right"):
                never(c, t)
    elif t < LAMP:
        never(c, t)
    elif t < RISE + 0.70:
        website_works(c, t)
        a = 1 - soft(seg(t, LAMP, LAMP + 0.26))
        if a > 0:
            with layer(c, a):
                never(c, t)
        if t > RISE:
            with tide(c, ease(seg(t, RISE, RISE + 0.70), 0.40, 0.0, 0.35, 1.0), t, "low", glow=(0xFFFF9A3D, 0xFFFFD9A0)):
                sunrise(c, t)
    elif t < OUT:
        sunrise(c, t)
    elif t < BED + 0.62:
        morning(c, t)
        if t < OUT + 0.4:  # the last of "Good morning!" goes over the top
            good_morning(c, t)
        if t > BED:
            with tide(c, ease(seg(t, BED, BED + 0.62), 0.40, 0.0, 0.35, 1.0), t, "low", glow=None, shade=0.5):
                in_bed(c, t)
    elif t < WALL:
        in_bed(c, t)
    elif t < END + 0.66:
        wall(c, t)
        if t > END:
            with tide(c, ease(seg(t, END, END + 0.66), 0.40, 0.0, 0.35, 1.0), t, "top"):
                sleep_well(c, t)
    else:
        sleep_well(c, t)
