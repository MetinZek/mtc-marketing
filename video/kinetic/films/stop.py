"""Stop: a thumb flies past a hundred posts that all look the same, until one of them makes it stop."""
from kit import *

V = Voice("stop")
SECONDS = 31.4
K = W / PW


# ---------- 1. "Okay, picture this!": our icon speaks, and opens

OPEN = V("this") + 0.26
ICON = 236


def hello_row(t):
    """Where the row begins: the picture makes room as it gets longer."""
    p = go(t, 0.34, 1.05, soft)
    return MX - (ICON + 62 + mix(2.30, 4.64, p) * 200) / 2


def hello(c, t):
    c.drawColor(WHITE)
    living_light(c, t, 0.5)
    x = hello_row(t)
    with cam(c, 1.0 + 0.055 * t, MX, MY):
        tx = x + ICON + 62
        surf(c, big("Okay,", 700), tx, 612, 200, t, come=said(big("Okay,", 700), [0.06], lead=0.30), go_=sweep(V("picture") - 0.20, tx, tx + 460, 0.14), align="l")
        surf(c, big("picture this", 700), tx, 612, 200, t, come=said(big("picture this", 700), [V("picture"), V("this")], lead=0.20), align="l")
        if t < OPEN:
            icon(c, x + ICON / 2, MY, ICON, t, loud=V.level(t), waves=1)


def opening(c, t):
    """The icon opens like an app, and the picture is in it."""
    p = ease(seg(t, OPEN, OPEN + 0.66), 0.55, 0.0, 0.14, 1.0)
    z = 1.0 + 0.055 * t
    x0 = MX + (hello_row(t) + ICON / 2 - MX) * z
    s = ICON * z
    x, y = mix(x0, MX, p), MY
    w, h = mix(s, W + 90, p), mix(s, H + 90, p)
    rect, r = box(x, y, w, h), mix(s * CORNER, 60, p)
    show = seg(t, OPEN + 0.05, OPEN + 0.30)
    icon(c, x, y, s, t, rect=rect, r=r, mark=0, shadow=1 - p, loud=V.level(t), waves=1 - seg(t, OPEN, OPEN + 0.14))
    if show > 0:
        with iris(c, rect, r):
            with layer(c, soft(show)):
                with cam(c, mix(0.55, 1, p), MX, MY, x, y):
                    phone(c, t)
    m = 1 - seg(t, OPEN, OPEN + 0.16)
    if m > 0:
        im, mw = picture(PUBLIC / "m-mark-white.png"), s * 682 / 1024 * (1 + 0.6 * p)
        image(c, im, box(x - 0.0186 * s, y, mw, mw * im.height() / im.width()), a=m, cover=False)


# ---------- 2. the hundred posts, and 3. the one

LAND = V("stops") + 0.02
U = PHONE[2] / 390  # the post is drawn 390 wide, like the screen of a phone
TILE, BAR = 452, 50
FLICKS = [(0.85 + 0.46 * i, 2300, 5.5) for i in range(9)] + [(5.02, 2050, 2.5)]
LAST = V("meets") + 0.10
POSTS = 52


def feed(t):
    """How far the thumb has pushed the posts: quick flicks, a slow last one, and then the post that lands."""
    s = sum(d * (1 - math.exp(-k * (t - a))) for a, d, k in FLICKS if t > a)
    end = POSTS * TILE
    p = seg(t, LAST, LAND)
    s = mix(s, end, ease(p, 0.46, 0.0, 0.20, 1.0)) if p > 0 else s
    if t > LAND - 0.02:
        u = t - LAND + 0.02
        s += 15 * math.exp(-7 * u) * math.sin(15 * u)
    return s


@lru_cache(maxsize=None)
def same_post():
    """A post like all the others, drawn once: 390 x 452, three times as large."""
    s = skia.Surface(1170, TILE * 3)
    c = s.getCanvas()
    c.scale(3, 3)
    c.drawColor(WHITE)
    card(c, skia.Rect.MakeXYWH(18, 12, 42, 42), 12.6, 0xFFD9D1C4)
    put(c, words("another brand", wght=700, track=-0.02), 72, 32, 17, INK, "l")
    put(c, words("2 h", wght=500, track=0), 72, 49, 13, MUTED, "l")
    r = skia.Rect.MakeXYWH(0, 66, 390, 300)
    c.drawRect(r, fill(WHITE, 1, shader=down((0xFFEDE7DC, 0xFFDAD2C5), 66, 366, x0=0, x1=390)))
    for k, w in enumerate(("Excited to", "announce …")):
        put(c, words(w, wght=450, track=-0.02), 195, 205 + k * 50, 44, 0xFF7B7366, "c")
    for k, w in enumerate((34, 30, 34)):
        card(c, skia.Rect.MakeXYWH(18 + k * 46, 382, w, 26), 9, 0xFFE9E4DB)
    put(c, words("another brand", wght=700, track=-0.015), 18, 434, 16, INK, "l")
    put(c, words("Excited to announce …", wght=500, track=-0.015), 140, 434, 16, MUTED, "l")
    return s.makeImageSnapshot()


def phone_cam(t):
    """Zoom, and where the middle of the phone is on the picture."""
    z = K * flow(t, (0.9, 1.15), (3.1, 1.27), (5.6, 1.33), (LAND, 1.44), (9.4, 1.62))
    x = flow(t, (0.9, 985), (1.7, 940), (3.3, 706), (5.6, 678), (LAND, 648), (9.4, 640))
    return z, x, 540


def on_screen(c, t):
    """What is on the phone, in its own 390 x 852."""
    s = feed(t)
    c.drawColor(WHITE)
    tile = same_post()
    first = int(s // TILE)
    for i in range(first, min(first + 4, POSTS)):
        y = BAR + i * TILE - s
        image(c, tile, skia.Rect.MakeXYWH(0, y, 390, TILE + 0.4), cover=False)
    y = BAR + POSTS * TILE - s
    if y < 852:
        im = media("post")
        c.drawImageRect(im, skia.Rect.MakeXYWH(0, 150, 1170, 2406), skia.Rect.MakeXYWH(0, y, 390, 802), QUICK, skia.Paint(AntiAlias=True))
        u = t - LAND
        if 0 < u < 0.75:
            b = spring(t, LAND, 11, 15)
            q = into(seg(u, 0.42, 0.72))
            heart(c, 195, y + 66 + 290 - 40 * q, 66 * b, WHITE, 1 - q, -8)
    c.drawRect(skia.Rect.MakeWH(390, BAR), fill(WHITE))
    im = media("post")
    c.drawImageRect(im, skia.Rect.MakeXYWH(0, 0, 1170, 150), skia.Rect.MakeWH(390, BAR), QUICK, skia.Paint(AntiAlias=True))


def phone(c, t):
    z, px, py = phone_cam(t)
    x, y, w, h, r = PHONE
    with cam(c, z, x + w / 2, y + h / 2, px, py):
        image(c, photo("phone-16x9"), skia.Rect.MakeWH(PW, PH), cover=False)
        c.save()
        c.rotate(-0.2, x + w / 2, y + h / 2)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - 1.5, y - 1.5, w + 3, h + 3), r + 1.5, r + 1.5), fill(0xFF0D0B0B))
        c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r), True)
        c.translate(x, y)
        c.scale(U, U)
        on_screen(c, t)
        c.restore()
    beside_phone(c, t)


MELT = V("so") - 0.06


def between(a, b):
    """The gap after the first letter, which both words share: the wave begins there."""
    return (max(l.g[0].x + l.g[0].box[2] for l in (a, b)) + min(l.g[1].x + l.g[1].box[0] for l in (a, b))) / 2


TX = 1136


def beside_phone(c, t):
    a = go(t, 2.55, 3.45, soft)
    if a <= 0:
        return
    veil(c, 0xFFFDFBF7, 0.93 * a, 850, 1640)
    with cam(c, 1 + 0.012 * (t - 3), TX, 540):
        l1, l2 = big("100 posts", 700), big("all look the", 700)
        surf(c, l1, TX, 322, 122, t, come=said(l1, [V("hundred"), V("posts")]), go_=sweep(V("then") - 0.10, TX, TX + 520, 0.20), align="l")
        surf(c, l2, TX, 458, 122, t, come=said(l2, [V("all"), V("look"), V("the")]), go_=sweep(V("then") + 0.04, TX, TX + 550, 0.20), align="l")
        p = go(t, V("then") + 0.05, V("meets"), soft)
        y, s = mix(716, 630, p), mix(262, 274, p)
        calm = 1 - go(t, MELT - 0.35, MELT, soft) + go(t, MELT + 0.95, MELT + 1.4, soft)
        one, two = big("same", 800), big("stop", 800)
        if t < MELT:
            surf(c, one, TX, y, s, t, come=said(one, [V("same")], step=0.035), align="l", much=calm)
        elif t < MELT + 0.95:
            melt(c, one, two, TX, y, s, t, MELT, 0.95, start=between(one, two))
        else:
            surf(c, two, TX, y, s, t, align="l", much=calm)


# ---------- 4. "Now they're looking, now they're curious": into the picture

INTO = V("Now") - 0.22
SITE = (800, 491)  # the example website, and where its photograph lies in it
POPPY = (-44.9, 0.0, 872.4)


def poppy_rect(t):
    """The flower: first exactly where it is on the phone, then as large as on the website that comes next."""
    z, px, py = phone_cam(t)
    x0 = px + (PHONE[0] - 402 * U - PHONE[0] - PHONE[2] / 2) * z
    y0 = py + (PHONE[1] + 192.25 * U - PHONE[1] - PHONE[3] / 2) * z
    w0 = 840 * U * z
    k = W / SITE[0] * (0.965 + 0.035 * seg(t, INTO, LEAVE))
    x1, y1, w1 = MX + (POPPY[0] - SITE[0] / 2) * k, MY - SITE[1] / 2 * k, POPPY[2] * k
    p = ease(seg(t, INTO, INTO + 0.72), 0.55, 0.0, 0.14, 1.0)
    w = math.exp(mix(math.log(w0), math.log(w1), p))
    q = (w - w0) / (w1 - w0)
    return skia.Rect.MakeXYWH(mix(x0, x1, q), mix(y0, y1, q), w, w * PH / PW), p


def looking(c, t):
    rect, p = poppy_rect(t)
    z, px, py = phone_cam(t)
    if p < 1:
        a = skia.Rect.MakeXYWH(px - 195 * U * z, py + (116 * U - PHONE[3] / 2) * z, 390 * U * z, 548 * U * z)
        m = lambda u, v: mix(u, v, p)
        hole_ = skia.Rect.MakeLTRB(m(a.left(), -50), m(a.top(), -50), m(a.right(), W + 50), m(a.bottom(), H + 50))
        phone(c, t)
        with iris(c, hole_, 70 * math.sin(math.pi * p)):
            with layer(c, soft(seg(t, INTO, INTO + 0.16))):
                flower(c, rect)
            said_there(c, t)
    else:
        flower(c, rect)
        said_there(c, t)


def flower(c, rect):
    c.drawColor(0xFF0F0C0B)
    image(c, photo("poppy"), rect, cover=False)


LEAVE = V("website") + 0.36


def said_there(c, t, x=150):
    now = mid("Now they’re ")
    with cam(c, 1 + 0.014 * (t - INTO), 150, MY):
        x2 = after(now, x, 98)
        gone = sweep(LEAVE, x, x + 900, 0.16)
        surf(c, now, x, 452, 98, t, come=said(now, [V("Now"), V("they're")]), go_=gone, color=WHITE, light=GLOW, align="l")
        on = mid("on your")
        surf(c, on, x2, 452, 98, t, come=said(on, [V("on"), V("your")]), go_=gone, color=WHITE, light=GLOW, align="l")
        times = [V("looking"), V("curious"), V("website"), None]
        for k, w in enumerate(("looking", "curious", "website")):
            l = big(w)
            nxt = times[k + 1]
            surf(c, l, x - 6, 672, 232, t, come=said(l, [times[k]], lead=0.20, step=0.032), go_=sweep(nxt - 0.27, x, x + 760, 0.24) if nxt else gone,
                 color=WHITE, light=GLOW, align="l", settle=0.45)


# ---------- 5. "and it's fast, it's beautiful, it feels just like you": on the website, and 6. "hello!"

PAGE = 491
SCROLL = V("fast") - 0.10
DESK, DESK_Z = (1322, 552), 1.42


def laptop_cam(t):
    """Out of the website until the laptop stands on its desk; then slowly on, the same way."""
    p = ease(seg(t, LEAVE, LEAVE + 0.74), 0.5, 0.0, 0.14, 1.0)
    z0 = W / LAPTOP[2]
    z = math.exp(mix(math.log(z0), math.log(DESK_Z), p))
    q = (z - z0) / (DESK_Z - z0)
    return z * (1 - 0.013 * max(0.0, t - LEAVE - 0.3)), mix(MX, DESK[0], q), mix(MY, DESK[1], q)


COATS = [(0, 1), (316, 0.92), (246, 0.86), (197, 0.92), (0, 1)]  # orange, pink, violet, blue, and the brand's own orange again


def website(c, t):
    """The page of the example brand, 800 x 491 is what the screen shows."""
    y = 2 * PAGE * ease(seg(t, SCROLL, SCROLL + 0.74), 0.5, 0.0, 0.16, 1.0)
    c.drawColor(0xFF0F0C0B)
    c.translate(0, -y)
    if y < PAGE:
        show = seg(t, LEAVE + 0.14, LEAVE + 0.40)
        x0, y0, w = POPPY
        if show < 1:
            image(c, photo("poppy"), skia.Rect.MakeXYWH(x0, y0, w, w * PH / PW), cover=False)
        im = media("site")
        p = skia.Paint(AntiAlias=True)
        p.setAlphaf(soft(show))
        c.drawImageRect(im, skia.Rect.MakeXYWH(12, 12, 2400, 1473), skia.Rect.MakeWH(800, 491), QUICK, p)
    if y > 0:
        put(c, words("Grown with care.", wght=600, track=-0.05), 40, PAGE + 74, 46, WHITE, "l")
        for k, (fx, fy, z) in enumerate(((0.70, 0.30, 2.5), (0.72, 0.88, 2.2), (0.60, 0.22, 3.4))):
            image(c, photo("poppy"), skia.Rect.MakeXYWH(40 + k * 245, PAGE + 112, 230, 330), r=18, focus=(fx, fy), zoom=z)
    if y > PAGE:
        r = skia.Rect.MakeXYWH(0, 2 * PAGE, 800, PAGE)
        near = 1.0 + 0.030 * max(0.0, t - SCROLL)
        fronts = [V("feels") - 0.05, V("just") - 0.02, V("like") + 0.02, V("you") + 0.02]
        for k, coat in enumerate(COATS):
            p = 1.0 if not k else seg(t, fronts[k - 1], fronts[k - 1] + 0.34)
            if p <= 0 or (k + 1 < len(COATS) and t > fronts[k] + 0.36):
                continue
            c.save()
            c.clipRect(r)
            if p < 1:
                front = mix(-90, 890, soft(p))
                edge = skia.Path()
                edge.moveTo(-10, 2 * PAGE - 5)
                for i in range(41):
                    v = i / 40
                    edge.lineTo(front + 52 * math.sin(7.5 * v - 9 * t + k), 2 * PAGE + v * PAGE)
                edge.lineTo(-10, 3 * PAGE)
                edge.close()
                c.clipPath(edge, True)
            image(c, macro(*coat), r, zoom=near)
            c.restore()


LX = 112


def laptop(c, t):
    z, px, py = laptop_cam(t)
    x, y, w, h, r = LAPTOP
    with cam(c, z, x + w / 2, y + h / 2, px, py):
        im = photo("laptop-16x9")
        if px - (x + w / 2) * z > -400:  # past its left edge the picture goes on as in a mirror
            c.save()
            c.scale(-1, 1)
            image(c, im, skia.Rect.MakeWH(PW, PH), cover=False)
            c.restore()
        image(c, im, skia.Rect.MakeWH(PW, PH), cover=False)
        c.drawRect(skia.Rect.MakeXYWH(x - 1.5, y - 1.5, w + 3, h + 3), fill(0xFF0D0B0B))
        c.save()
        c.clipRect(skia.Rect.MakeXYWH(x, y, w, h), True)
        c.translate(x, y)
        c.scale(w / 800, h / PAGE)
        website(c, t)
        c.restore()
        if t < LEAVE + 0.6:  # the big words belong to the screen: they get smaller with it while they go
            c.save()
            c.clipRect(skia.Rect.MakeXYWH(x, y, w, h), True)
            c.translate(x, y)
            c.scale(w / W, w / W)
            c.translate(0, (h / w * W - H) / 2)
            said_there(c, t)
            c.restore()
    beside_laptop(c, t)


def V_from(word, t0):
    """When a word is said for the first time from a second on."""
    return next(a for w, a, _ in V.said if "".join(ch for ch in w.lower() if ch.isalnum() or ch == "'") == word.lower() and a > t0 - 0.02)


SMALL = [("it’s", ("it's",)), ("it feels just", ("it", "feels", "just")), ("so they", ("so", "they")), ("and they say", ("and", "they", "say"))]
SMALL_AT = [V("it's"), V("it", 2), V("so", 1), V("and", 2)]
LARGE = [("fast", ("fast",), 262), ("beautiful", ("beautiful",), 140), ("like you", ("like", "you"), 168), ("stay", ("stay",), 262), ("hello!", ("hello",), 214)]


def beside_laptop(c, t):
    veil(c, 0xFFFDFCF9, 0.95 * go(t, LEAVE + 0.12, LEAVE + 0.72, soft), 900, 60)
    with cam(c, 1 + 0.010 * (t - LEAVE), LX, MY):
        for k, (s, said_) in enumerate(SMALL):
            l, at = mid(s), SMALL_AT[k]
            n = SMALL_AT[k + 1] if k + 1 < len(SMALL) else None
            surf(c, l, LX, 440, 88, t, come=said(l, [V_from(w, at) for w in said_]), go_=sweep(n - 0.24, LX, LX + 480, 0.16) if n else None, align="l")
        for k, (s, said_, size) in enumerate(LARGE):
            l = big(s)
            n = V(LARGE[k + 1][1][0]) if k + 1 < len(LARGE) else None
            surf(c, l, LX - 4, 654, size, t, come=said(l, [V(w) for w in said_], lead=0.20, step=0.028), go_=sweep(n - 0.27, LX, LX + 560, 0.22) if n else None, align="l")
    toast(c, t)


def toast(c, t):
    """Somebody writes: a message comes up in front of the laptop."""
    at = V("say") + 0.02
    b = spring(t, at, 9.5, 11)
    if b <= 0:
        return
    w, h = 660, 164
    x, y = 1210, 900 + 130 * (1 - clamp(b, 0, 1.2)) - 6 * (t - at)
    with layer(c, seg(t, at, at + 0.10)):
        c.save()
        c.translate(x, y)
        c.scale(0.72 + 0.28 * b, 0.72 + 0.28 * b)
        card(c, box(0, 0, w, h), 46, 0xFFFFFFFF, shadow=1.0, lift=1.2)
        sprite(c, media("waving-hand"), -w / 2 + 92, 0, 122, rot=17 * math.sin(15 * (t - at)) * math.exp(-0.7 * (t - at)))
        put(c, words("New message", wght=600, track=-0.02), -w / 2 + 172, -19, 30, MUTED, "l")
        put(c, words("Hello! Can we talk?", wght=700, track=-0.03), -w / 2 + 172, 32, 45, INK, "l")
        c.restore()


# ---------- 7. "And that tiny moment? That's what we build, all day long"

TINY = V("that", 2) - 0.20
BUILD = V("That's") - 0.12
DAY = V("all", 1) - 0.16
SPOT = (MX, 388)


def our_icon(t):
    """Where our icon is, and how large, until it becomes the first card."""
    z = 1 + 0.022 * (t - TINY)
    return MX + (SPOT[0] - MX) * z, MY + (SPOT[1] - MY) * z, 336 * z * (1 - 0.10 * go(t, DAY, DAY + 0.6, soft))


def moment(c, t):
    """The whole picture gets as small as an icon, and becomes ours."""
    c.drawColor(WHITE)
    living_light(c, t, 0.6)
    with cam(c, 1 + 0.022 * (t - TINY), MX, MY):
        y, x = 792, MX - 527
        gone = sweep(BUILD - 0.10, x, x + 1055, 0.20)
        for s, size, at in (("that", 150, V("that", 2)), ("tiny", 60, V("tiny")), ("moment?", 150, V("moment"))):
            l = big(s)
            surf(c, l, x, y, size, t, come=said(l, [at], lead=0.18), go_=gone, align="l")
            x += l.width * size + 42
        l = big("That’s what we build")
        surf(c, l, MX, y, 150, t, come=said(l, [V("That's"), V("what"), V("we"), V("build")], lead=0.16), go_=sweep(DAY + 0.02, 310, 1610, 0.20))
        p = ease(seg(t, TINY, TINY + 0.66), 0.5, 0.0, 0.12, 1.0)
        g = clamp(spring(t, BUILD, 8.5, 10.5), 0, 1.3)
        side = mix(104, 336, g) * (1 - 0.10 * go(t, DAY, DAY + 0.6, soft))
        if p < 1:
            w, h = math.exp(mix(math.log(W + 90), math.log(side), p)), math.exp(mix(math.log(H + 90), math.log(side), p))
        else:
            w = h = side
        q = (W + 90 - w) / (W + 90 - 104) if p < 1 else 1.0  # once it is there, it grows where it stands
        x, y = mix(MX, SPOT[0], q), mix(MY, SPOT[1], q)
        rect = box(x, y, w, h)
        r = mix(70, side * CORNER, p) * (1 if p >= 1 else clamp(p * 6))
        blue = soft(seg(t, BUILD - 0.04, BUILD + 0.16))
        if p < 1 or blue < 1:
            c.drawRRect(skia.RRect.MakeRectXY(rect.makeOffset(0, 0.06 * h), r, r), fill(0xFF101A3C, 0.26 * p, 0.10 * h + 2))
            with iris(c, rect, r):
                z = math.exp(mix(0, math.log(104 / 600), p)) * (side / 104 if p >= 1 else 1)
                with cam(c, z, mix(MX, 1322, q), mix(MY, 520, q), x, y):
                    laptop(c, t)
        if blue > 0 and t < DAY:
            icon(c, x, y, side, t, loud=V.level(t), a=blue, mark=soft(seg(t, BUILD + 0.02, BUILD + 0.22)), waves=soft(seg(t, BUILD + 0.1, BUILD + 0.4)))


SPACE_UP, SOIL = 190, 130  # how much is added above the edge of the world, and how much of it goes over into the sky


@lru_cache(maxsize=None)
def sky():
    """Meadow, clouds and the edge of the world, one above the other in one tall picture."""
    from PIL import Image

    get = lambda n: np.asarray(Image.open(PUBLIC / f"story/{n}-16x9.jpg").convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32)
    earth, clouds, meadow = get("earth"), get("clouds"), get("meadow")
    earth = np.concatenate([np.repeat(earth[:1].mean(1, keepdims=True), SPACE_UP, 0).repeat(W, 1), earth])
    over = 420

    def stack(a, b, n):
        m = np.linspace(0, 1, n, dtype=np.float32)
        m = (m * m * (3 - 2 * m))[:, None, None]
        return np.concatenate([a[:-n], a[-n:] * (1 - m) + b[:n] * m, b[n:]])

    a = stack(stack(earth, clouds, SOIL), meadow, over)
    return skia.Image.fromarray(np.dstack([a.clip(0, 255).astype(np.uint8), np.full(a.shape[:2], 255, np.uint8)]))


STARS = np.random.default_rng(11).random((90, 4))


def height(t):
    """How high the camera is: the top of what it sees in the tall picture, and how far up it has come."""
    p = ease(seg(t, DAY + 0.06, V("look", 1) + 0.26), 0.64, 0.0, 0.24, 1.0)
    return mix(sky().height() - H, 96, p) - 17 * max(0.0, t - V("look", 1)), p


def world(c, t):
    """Up, in one move: the meadow in the morning, through the clouds, to the edge of the world."""
    im = sky()
    y, p = height(t)
    c.drawImageRect(im, skia.Rect.MakeXYWH(0, y, W, H), skia.Rect.MakeWH(W, H), QUICK, skia.Paint(AntiAlias=True))
    dark = seg(t, V("look", 1) - 0.25, V("look", 1) + 0.25)
    if dark > 0:
        for a, b, s, k in STARS:
            yy = (b * 1000 + (14 + 30 * s) * (t - 20) + 400 * (1 - p)) % 940
            c.drawCircle(a * W, yy, 0.8 + 1.3 * s * s, fill(0xFFDCE8FF, dark * (0.35 + 0.35 * math.sin(2.2 * t + 40 * k)) * clamp((820 - yy) / 200)))


def all_day(c, t):
    """Behind the icon the day opens."""
    p = ease(seg(t, DAY, DAY + 0.56), 0.5, 0.0, 0.16, 1.0)
    x, y, s = our_icon(t)
    s *= 0.94
    if p < 1:
        moment(c, t)
    rect = box(mix(x, MX, p), mix(y, MY, p), mix(s, W + 90, p), mix(s, H + 90, p))
    with iris(c, rect, mix(s * CORNER, 70, p) if p < 1 else 0):
        with cam(c, mix(1.35, 1.0, p), MX, MY):
            world(c, t)
        long_words(c, t)


def long_words(c, t):
    """Dark words by day, and light ones as soon as the dark of space comes down over them."""
    night = SPACE_UP + H - SOIL + 430 - height(t)[0]
    l = big("all day long")
    for top, low, col, light in ((-50, night, WHITE, GLOW), (night, H + 50, INK, RUN)):
        if low > top:
            c.save()
            c.clipRect(skia.Rect.MakeLTRB(0, top, W, low))
            surf(c, l, MX, 810, 206, t, come=said(l, [V("all", 1), V("day"), V("long")], lead=0.14), go_=sweep(V("long") + 0.22, 480, 1440, 0.16), color=col, light=light)
            c.restore()


# ---------- 8. "the look they remember, the post they stop for, the site they don't want to leave": in space

CARD = (1392, 524)
CARD_K = 0.76  # of the picture of a card; the card itself is 930 x 756 of its 1100 x 963
TURN = V("look", 1) - 0.22
NAMES = ["look", "post", "site"]
NAMED = [V("look", 1), V("post"), V("site")]
THEY = [("they remember", ("they", "remember")), ("they stop for", ("they", "stop", "for")), ("they don’t want to leave", ("they", "don't", "want", "to", "leave"))]
PAGE_OPEN = V("leave") + 0.10


def show_card(c, name, a=1.0):
    im = media(name)
    w, h = im.width() * CARD_K, im.height() * CARD_K
    image(c, im, skia.Rect.MakeXYWH(-(91 + 465) * CARD_K, -(3 + 378) * CARD_K, w, h), a=a, cover=False)


def card_size():
    return 931 * CARD_K, 757 * CARD_K


def space(c, t):
    world(c, t)
    if t < TURN + 0.6:
        long_words(c, t)
    x, size = 150, 236
    with cam(c, 1 + 0.012 * (t - TURN), x, MY):
        the = big("the ")
        out_ = sweep(PAGE_OPEN - 0.06, x, x + 900, 0.16)
        surf(c, the, x, 566, size, t, come=said(the, [V("the", 1)], lead=0.16), go_=out_, color=WHITE, light=GLOW, align="l")
        x2 = after(the, x, size)
        for k, w in enumerate(NAMES):
            l = big(w)
            n = NAMED[k + 1] if k < 2 else None
            surf(c, l, x2, 566, size, t, come=said(l, [NAMED[k]], lead=0.18, step=0.034), go_=sweep(n - 0.26, x2, x2 + 480, 0.16) if n else out_, color=WHITE, light=GLOW, align="l")
            s, said_ = THEY[k]
            l = mid(s)
            surf(c, l, x + 4, 704, 86, t, come=said(l, [V_from(w_, NAMED[k]) for w_ in said_]), go_=sweep(n - 0.30, x, x + 800, 0.16) if n else out_, color=WHITE, light=GLOW, align="l")
    cards(c, t)


def cards(c, t):
    w, h = card_size()
    bob = lambda: (CARD[0] + 5 * math.sin(0.9 * t), CARD[1] + 9 * math.sin(1.25 * t + 1))
    p = ease(seg(t, TURN, TURN + 0.56), 0.5, 0.0, 0.14, 1.0)
    x, y = bob()
    c.save()
    c.translate(x, y)
    tilt(c, 0, 0, 2.5 * math.sin(0.8 * t), (-9 + 3.5 * math.sin(0.7 * t + 2)) * p, 0)
    if p < 1:  # our icon goes there and grows into the first card
        x0, y0, s = our_icon(TURN)
        ww, hh = mix(s, w, p), mix(s, h, p)
        rect = box(mix(x0 - x, 0, p), mix(y0 - y, 0, p), ww, hh)
        r = mix(s * CORNER, 85 * CARD_K, p)
        show = soft(seg(t, TURN + 0.16, TURN + 0.44))
        icon(c, rect.centerX(), rect.centerY(), s, t, rect=rect, r=r, mark=0, shadow=1 - p, loud=V.level(t), waves=1 - seg(p, 0, 0.4))
        m = 1 - seg(t, TURN, TURN + 0.18)
        if m > 0:
            im, mw = picture(PUBLIC / "m-mark-white.png"), s * 682 / 1024
            image(c, im, box(rect.centerX() - 0.0186 * s, rect.centerY(), mw, mw * im.height() / im.width()), a=m, cover=False)
        if show > 0:
            with iris(c, rect, r):
                c.save()
                c.translate(rect.centerX(), rect.centerY())
                c.scale(ww / w, hh / h)
                show_card(c, "card-brand", show)
                c.restore()
    else:
        for k, name in enumerate(("card-brand", "card-social", "card-website")):
            th = 0.0
            if k and t < NAMED[k] + 0.5:
                q = seg(t, NAMED[k] - 0.20, NAMED[k] + 0.34)
                if q <= 0:
                    continue
                th = -92 * (1 - ease(q, 0.22, 0.9, 0.30, 1.0))
            if k < 2:
                q = seg(t, NAMED[k + 1] - 0.30, NAMED[k + 1] + 0.08)
                if q >= 1:
                    continue
                th += 92 * ease(q, 0.55, 0.0, 0.75, 0.9)
            c.save()
            rolled(c, 0, 0, h, th, reach=0.9)
            show_card(c, name, clamp(math.cos(math.radians(th)) * 2.4))
            c.restore()
    c.restore()


# ---------- 9. "for brands that deserve a second look"

LOOK = V("look", 2)
HAPPENS = V("So", 2)
UPPER, UPPER_Y = 116, 312


def page(c, t):
    """The last card opens and is the page for what comes next."""
    p = ease(seg(t, PAGE_OPEN, PAGE_OPEN + 0.60), 0.5, 0.0, 0.14, 1.0)
    if p < 1:
        space(c, t)
        w, h = card_size()
        x, y = CARD[0] + 5 * math.sin(0.9 * t), CARD[1] + 9 * math.sin(1.25 * t + 1)
        rect = box(mix(x, MX, p), mix(y, MY, p), mix(w, W + 90, p), mix(h, H + 90, p))
        with layer(c, seg(t, PAGE_OPEN, PAGE_OPEN + 0.05)):
            with iris(c, rect, mix(85 * CARD_K, 60, p)):
                white_page(c, t)
                a = 1 - seg(t, PAGE_OPEN + 0.02, PAGE_OPEN + 0.24)
                if a > 0:
                    c.save()
                    c.translate(rect.centerX(), rect.centerY())
                    c.scale(rect.width() / w, rect.width() / w)
                    show_card(c, "card-website", a)
                    c.restore()
    else:
        white_page(c, t)


def white_page(c, t):
    c.drawColor(WHITE)
    living_light(c, t, 0.75)
    with cam(c, 1 + 0.016 * (t - PAGE_OPEN), MX, MY):
        # one small line and one big word under it, and both never stand still
        upper = [("for", ("for",), V("for", 1)), ("that", ("that",), V("that", 3)), ("a second", ("a", "second"), V("a", 1)), ("So what happens when", ("so", "what", "happens", "when"), HAPPENS)]
        for k, (s, said_, at) in enumerate(upper):
            l = mid(s)
            n = upper[k + 1][2] - 0.24 if k < 3 else V("Let's") - 0.22
            w = l.width * UPPER / 2
            surf(c, l, MX, UPPER_Y, UPPER, t, come=said(l, [V_from(w_, at) for w_ in said_], lead=0.18), go_=sweep(n, MX - w, MX + w, min(0.20, w / 2500)))
        for s, size, at, n in (("brands", 400, V("brands"), V("deserve")), ("deserve", 372, V("deserve"), LOOK - 0.10)):
            l = big(s)
            w = l.width * size / 2
            surf(c, l, MX, 742, size, t, come=said(l, [at], lead=0.24, step=0.034), go_=sweep(n - 0.28, MX - w, MX + w, 0.24), much=0.7)
        looking_word(c, t)
        l = big("they stop for you?")
        surf(c, l, MX, 632, 204, t, come=said(l, [V_from(w, V("when")) for w in ("they", "stop", "for", "you")], lead=0.20), go_=sweep(V("Let's") - 0.26, 190, 1730, 0.24))
        l = big("Let’s find out!")
        surf(c, l, MX, 560, 250, t, come=said(l, [V("Let's"), V("find"), V("out")], lead=0.20))
        start_button(c, t)


def looking_word(c, t):
    """The two o's of "look" are eyes, and our blue square is what they see with."""
    size, y = 540, 806
    l = big("look")
    gone = V_from("they", V("when")) - 0.30
    if t > gone + 0.9:
        return
    shut = 1 - sum(math.exp(-(((t - b) / 0.045) ** 2)) for b in (LOOK + 0.34, LOOK + 0.92)) * 0.94
    surf(c, l, MX, y, size, t, come=said(l, [LOOK], lead=0.34, step=0.036), go_=sweep(gone, 360, 1560, 0.20),
         each=lambda i, g, x: {"sy": shut} if i in (1, 2) else None, much=0.6)
    open_ = spring(t, LOOK + 0.02, 12, 15) * (1 - seg(t, gone, gone + 0.16))
    if open_ > 0:
        # left, right, and at us
        gx = keys(t, (LOOK + 0.10, 0), (LOOK + 0.24, -1), (LOOK + 0.44, -1), (LOOK + 0.62, 1), (LOOK + 0.80, 1), (LOOK + 0.96, 0), how=soft)
        for i in (1, 2):
            px, py = l.spot(i, MX, y, size)
            up, _ = sway(px, t, 0.6)
            s = 74 * open_
            q = box(px + gx * 19, py + up * size + (1 - shut) * 6, s, s * max(0.1, shut))
            c.drawRRect(skia.RRect.MakeRectXY(q, s * 0.3, s * 0.3 * shut), fill(WHITE, 1, shader=down((SKY, STRONG), q.top(), q.bottom())))
            c.drawRRect(skia.RRect.MakeRectXY(box(q.centerX() + 14 * open_, q.centerY() - 15 * open_ * shut, 18 * open_, 18 * open_ * shut), 6, 6), fill(WHITE, 0.95))


# ---------- 10. "Let's find out!": the button, and the hand that presses it

BUTTON = (MX, 846)
BUTTON_K = 0.60
COMES = V("you", 1) - 0.06
PRESS = V("out") + 0.16
GROW = PRESS + 0.09


def button_rect():
    return box(BUTTON[0], BUTTON[1], 1323 * BUTTON_K, 309 * BUTTON_K)


def start_button(c, t):
    b = spring(t, COMES, 9.0, 11.0)
    if b <= 0:
        return
    press = soft(seg(t, PRESS - 0.07, PRESS)) * (1 - soft(seg(t, PRESS + 0.05, PRESS + 0.2)))
    im = media("button")
    k = BUTTON_K * (0.6 + 0.4 * b) * (1 - 0.055 * press)
    c.save()
    c.translate(BUTTON[0], BUTTON[1] + 190 * (1 - clamp(b, 0, 1.15)) + 4 * math.sin(2.1 * t))
    c.scale(k, k)
    image(c, im, skia.Rect.MakeXYWH(-794, -300, im.width(), im.height()), a=seg(t, COMES, COMES + 0.10), cover=False)
    c.restore()


def pointer(c, t):
    """Our hand: comes on an arc, presses, and goes as soon as it has done so."""
    press = soft(seg(t, PRESS - 0.07, PRESS)) * (1 - soft(seg(t, PRESS + 0.05, PRESS + 0.2)))
    p = ease(seg(t, COMES + 0.18, PRESS - 0.10), 0.42, 0.0, 0.22, 1.0)
    x, y = arc(p, (1900, 1130), (1228, 872), -0.20)
    q = into(seg(t, GROW + 0.02, GROW + 0.34))
    x, y = x + 90 * q, y + 420 * q
    im = media("hand")
    s = 0.40 * (1 - 0.09 * press)
    c.save()
    c.translate(x, y)
    c.rotate(-7 * (1 - p) - 5 * press)
    c.scale(s, s)
    image(c, im, skia.Rect.MakeXYWH(-165, -44, im.width(), im.height()), a=seg(t, COMES + 0.16, COMES + 0.26) * (1 - seg(t, GROW + 0.30, GROW + 0.36)), cover=False)
    c.restore()


# ---------- 11. "Make them stop, with MTC!"

def finish(c, t):
    p = ease(seg(t, GROW, GROW + 0.50), 0.5, 0.0, 0.14, 1.0)
    if p < 1:
        white_page(c, t)
    r0 = button_rect()
    rect = box(mix(r0.centerX(), MX, p), mix(r0.centerY(), MY, p), mix(r0.width(), W + 120, p), mix(r0.height(), H + 120, p))
    with layer(c, seg(t, GROW, GROW + 0.06)):
        with iris(c, rect, mix(r0.height() / 2, 60, p) if p < 1 else 0):
            living(c, skia.Rect.MakeWH(W, H), t, seed=2.2, speed=1.0)
            c.drawRect(skia.Rect.MakeWH(W, H), fill(WHITE, 1, shader=down((0x000020A0, 0x330020A0), 0, H)))
            light = 1 - soft(seg(t, GROW + 0.04, GROW + 0.46))
            if light > 0:  # it begins as light as the glass of the button
                c.drawRect(skia.Rect.MakeWH(W, H), fill(0xFF5BA6FF, light))
            last_words(c, t)
    pointer(c, t)


def last_words(c, t):
    hop = lambda i, g, x: {"dy": -26 * math.exp(-(((x - mix(200, 2100, seg(t, V.end("MTC") - 0.1, V.end("MTC") + 0.95))) / 130) ** 2))}
    with cam(c, 1 + 0.011 * (t - GROW), MX, MY):
        one, two = caps("MAKE THEM"), caps("STOP.")
        wide = 1120
        s1, s2 = one.fit(wide), two.fit(wide)
        surf(c, one, MX, 306, s1, t, come=said(one, [V("Make"), V("them")], lead=0.18), color=WHITE, light=GLOW, each=hop, much=0.7)
        surf(c, two, MX, 306 + 46 + 0.727 * s2, s2, t, come=said(two, [V("stop", 2)], lead=0.20, step=0.036), color=WHITE, light=GLOW, each=hop, much=0.45)
        q = out(seg(t, V("with") - 0.02, V("with") + 0.55))
        logo(c, MX, 832 + 70 * (1 - q), 380, a=clamp(q * 1.5), white=True)
        q = out(seg(t, V("MTC") - 0.05, V("MTC") + 0.5))
        put(c, words("mtcmarketing.co", wght=600, track=-0.02), MX, 966 + 50 * (1 - q), 44, WHITE, a=0.86 * clamp(q * 1.5))


def draw(c, t):
    if t < OPEN:
        hello(c, t)
    elif t < OPEN + 0.66:
        hello(c, t)
        opening(c, t)
    elif t < INTO:
        phone(c, t)
    elif t < LEAVE:
        looking(c, t)
    elif t < TINY:
        laptop(c, t)
    elif t < DAY:
        moment(c, t)
    elif t < TURN:
        all_day(c, t)
        icon(c, *our_icon(t), t, loud=V.level(t), waves=1)
    elif t < PAGE_OPEN:
        space(c, t)
    elif t < GROW:
        page(c, t)
        pointer(c, t)
    else:
        finish(c, t)
