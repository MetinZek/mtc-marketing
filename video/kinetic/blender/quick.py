"""The world of the film "Quick test" (films/quick.py): one long studio in the sun, and the camera goes past four tests.

    env/bin/python quick.py OUT WIDTH HEIGHT SAMPLES t t t ...        single moments (seconds of the film), OUT/<t>.png
    env/bin/python quick.py OUT WIDTH HEIGHT SAMPLES --frames a b s   frames a, a+s, ... < b at 60 a second, OUT/<frame>.png

Everything hangs on the words of the voice (../voice/quick.story.json, the times this was rendered with; films/quick.py bends them to the real voice)."""
import json, math, os, random, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
from kitb import *
from mathutils import Matrix, Quaternion

T = [w[1] for w in json.load(open(HERE / "../voice/quick.story.json"))]
LAST = json.load(open(HERE / "../voice/quick.story.json"))[-1][2]
S = json.load(open(HERE / "tex/quick.json"))
FPS = 60


# ---------- time

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def seg(t, a, b): return clamp((t - a) / (b - a))
def mix(a, b, p): return a + (b - a) * p
def soft(p): return p * p * (3 - 2 * p)


def ease(p, x1=0.52, y1=0.0, x2=0.24, y2=1.0):
    """Sets off softly, much speed in the middle, lands for a long time."""
    p = clamp(p)
    if p in (0.0, 1.0): return p
    a, b = 0.0, 1.0
    for _ in range(40):
        u = (a + b) / 2
        if 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u * u * x2 + u ** 3 < p: a = u
        else: b = u
    return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u * u * y2 + u ** 3


def flow(t, pts):
    """Through points without a stop at any of them."""
    x, y = [p[0] for p in pts], [p[1] for p in pts]
    if t <= x[0]: return y[0]
    if t >= x[-1]: return y[-1]
    i = next(k for k in range(len(x) - 1) if t < x[k + 1]); d = [(y[k + 1] - y[k]) / (x[k + 1] - x[k]) for k in range(len(x) - 1)]
    def sl(k):
        if k == 0 or k == len(x) - 1: return d[min(k, len(d) - 1)]
        return 0.0 if d[k - 1] * d[k] <= 0 else 2 * d[k - 1] * d[k] / (d[k - 1] + d[k])
    h = x[i + 1] - x[i]; p = (t - x[i]) / h; a, b = sl(i) * h, sl(i + 1) * h
    return (2 * p ** 3 - 3 * p * p + 1) * y[i] + (p ** 3 - 2 * p * p + p) * a + (-2 * p ** 3 + 3 * p * p) * y[i + 1] + (p ** 3 - p * p) * b


# ---------- the studio

LOOK = dict(sand=("#e3d0b8", "#faf5ec", 0.50, 3.15), cream=("#e6dccd", "#ffffff", 0.34, 3.3), clay=("#c98d68", "#f7efe3", 0.36, 3.7))[os.environ.get("LOOK", "sand")]
SHIFT = float(os.environ.get("SHIFT", 3.2))
WARM, IVORY, BLUE = LOOK[0], LOOK[1], "#1a8cff"


def solid(name, rings, m, depth, bevel=0.03, s=1.0):
    """An outline as a solid thing that stands in x and z and looks to -y; its middle in depth is y = 0."""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = depth / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 3; cu.offset = -bevel
    for r in rings:
        sp = cu.splines.new("POLY"); sp.points.add(len(r) - 1); sp.use_cyclic_u = True
        for p, (x, y) in zip(sp.points, r): p.co = (x * s, y * s, 0, 1)
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); o.rotation_euler = (math.radians(90), 0, 0)
    return o


def studio():
    s = reset(exposure=0.0)
    s.cycles.max_bounces = 2; s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 1; s.cycles.denoising_quality = os.environ.get("CLEAN", "FAST"); s.cycles.denoising_prefilter = "FAST" if s.cycles.denoising_quality == "FAST" else "ACCURATE"; s.cycles.transmission_bounces = 0; s.cycles.adaptive_threshold = 0.05
    s.render.use_persistent_data = True
    world("#eef0ff", LOOK[2])
    u = sun((52, 0, -38), LOOK[3], angle=1.9, color="#fff1de")
    # a window far up in the light: bands of sun and shade on everything, never seen itself
    q = u.rotation_euler.to_quaternion(); m = mat("shade", color="#000000")
    for k in range(-9, 14):
        w = obj("shade", [(-60, -1.5, 0), (60, -1.5, 0), (60, 1.5, 0), (-60, 1.5, 0)], [(0, 1, 2, 3)], m); w.rotation_mode = "QUATERNION"
        w.rotation_quaternion = q @ Quaternion((0, 0, 1), math.radians(62)); w.location = V((30, 0, 2)) - q @ V((0, 0, -46)) * 1.0 + q @ (Quaternion((0, 0, 1), math.radians(62)) @ V((0, 9.5 * k + SHIFT, 0)))
        w.visible_camera = w.visible_diffuse = w.visible_glossy = w.visible_transmission = False
    g = cyclorama(mat("ground", color=WARM, rough=0.85, spec=0.2), w=150, depth=40, height=26, r=1.2, y=6.0); g.location.x = 30


K1 = 3.05  # how large a letter is
LEDGE = 2.5


class One:
    """Yuo can raed tihs. Three pairs change places."""
    def __init__(self):
        m = mat("ivory", color=IVORY, rough=0.55, spec=0.35)
        b = block("ledge", 15.5, 2.6, LEDGE, mat("ledge", color=WARM, rough=0.8, spec=0.2), bevel=0.06); b.location = (0, 2.55, 0)
        self.l = {}
        for row, y, z in (("top", 1.9, LEDGE), ("low", -0.25, 0.0)):
            for j, q in enumerate(S[row]):
                o = solid("l", q["rings"], m, 0.62, 0.035, K1); self.l[row, j] = (o, q["x"] * K1, y, z)
        x2 = {(r, j): q["x"] * K1 for r, k in (("top", "top2"), ("low", "low2")) for j, q in enumerate(S[k])}
        # who goes where, when, how high it jumps
        t0, t1, t2 = T[9] - 0.10, T[12] - 0.18, T[13] - 0.12
        self.way = {("top", 2): (x2["top", 1], t0, 3.1), ("top", 1): (x2["top", 2], t0 + 0.05, 0), ("low", 2): (x2["low", 1], t1, 2.7), ("low", 1): (x2["low", 2], t1 + 0.05, 0), ("low", 6): (x2["low", 5], t2, 3.3), ("low", 5): (x2["low", 6], t2 + 0.05, 0)}

    def pose(self, t):
        for k, (o, x, y, z) in self.l.items():
            dy = rot = 0.0; row, j = k
            hit = T[2 if row == "top" and j < 3 else 3 if row == "top" else 4 if j < 4 else 5] + 0.02 + 0.055 * (j % 3 if row == "top" else j if j < 4 else j - 4)
            f = clamp((hit - t) / 0.52, 0, 3); w = t - hit
            if f > 0: z += 9.5 * f * (0.35 + 0.65 * f) * 1.0; rot = (-1) ** j * 13 * min(f, 1)
            else: z += 0.17 * math.exp(-8 * w) * abs(math.sin(13 * w)); rot = (-1) ** j * 2.2 * math.exp(-7 * w) * math.sin(13 * w)
            if k in self.way:
                x1, t0, high = self.way[k]; p = seg(t, t0, t0 + 0.78); g = ease(p, 0.45, 0, 0.35, 1)
                up = math.sin(math.pi * clamp(p * 1.04)) ** 0.9 if 0 < p < 0.96 else 0
                land = t - t0 - 0.76
                z += high * up + (0.10 * math.exp(-9 * land) * abs(math.sin(15 * land)) if high and land > 0 else 0)
                rot += -14 * math.sin(2 * math.pi * p) if high else 5 * math.sin(2 * math.pi * p)
                x = mix(x, x1, g)
            o.location = (x, y + dy, z); o.rotation_euler = (math.radians(90), math.radians(rot), 0)


EYE2, MID2 = V((20.0, -15.0, 3.2)), V((20.0, 0.0, 3.7))  # from here the pieces are a word


class Two:
    """Pieces that hang in the air; seen from one place they are the word YOU."""
    def __init__(self):
        m = mat("ivory2", color=IVORY, rough=0.5, spec=0.4); mb = mat("blue", color=BLUE, rough=0.35, spec=0.5, coat=0.5, coat_rough=0.15); rnd = random.Random(5); self.p = []
        k = 10.4 / S["wy"]; n = len(S["you"]); far = [0.50 + 0.80 * i / (n - 1) for i in range(n)]; rnd.shuffle(far)
        for j, (rings, s) in enumerate(zip(S["you"], far)):
            xs = [q[0] for q in rings[0]]; ys = [q[1] for q in rings[0]]; cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
            here = V((MID2.x + cx * k, 0, MID2.z + (cy - 0.365) * k)); at = EYE2 + (here - EYE2) * s
            o = solid("p", [[(a - cx, b - cy) for a, b in r] for r in rings], mb if j == 13 else m, 0.5 * s, 0.025, k * s); self.p.append((o, at, here, s, rnd.uniform(0, 6.28), rnd.uniform(0.8, 1.3)))

    def pose(self, t):
        calm = ease(seg(t, T[20] - 0.45, T[21] + 0.15))  # they float, and stand still when they are a word
        gone = seg(t, T[22] - 0.30, T[22] + 0.7)
        for o, at, here, s, ph, v in self.p:
            a = 1.5 * (1 - calm) + 1.5 * soft(gone)
            o.location = at + V((0.14 * math.sin(1.7 * v * t + ph), 0, 0.24 * math.sin(1.5 * v * t + 2 * ph))) * a
            o.rotation_euler = (math.radians(90 + 10 * a * math.sin(1.5 * v * t + ph)), math.radians(12 * a * math.sin(1.4 * v * t + 3 * ph)), math.radians(16 * a * math.sin(1.2 * v * t + 2 * ph)))


N3, D3, W3, H3, S3, X3 = 21, 0.34, 1.25, 2.35, 0.98, 31.0
RUN = T[26] - 0.16  # the first one lets go
STEP = 0.082
CRIT = math.asin((S3 - D3) / H3)


class Three:
    """Dominoes. Each one leans on the next: where the last moving one is says where all the others are."""
    def __init__(self):
        m = mat("dom", color=IVORY, rough=0.42, spec=0.45); b = mat("domb", color=BLUE, rough=0.35, coat=0.5, coat_rough=0.15); self.d = []
        for i in range(N3):
            x = X3 + i * S3 * 0.985; u = (x - X3) / 19.5; y = 0.9 * math.sin(u * 4.4) + 0.2; yaw = math.atan(0.9 * 4.4 / 19.5 * math.cos(u * 4.4))
            e = empty("hinge", (x + D3 / 2 * math.cos(yaw), y + D3 / 2 * math.sin(yaw), 0)); e.rotation_euler.z = yaw
            h = empty("turn"); h.parent = e
            o = block("dom", D3, W3, H3, b if i == 0 else m, bevel=0.05, seg=4); o.parent = h; o.location.x = -D3 / 2; self.d.append(h)

    def pose(self, t):
        u = (t - RUN) / STEP; a = [0.0] * N3
        if u <= 0:
            a[0] = math.radians(5.2) * soft(seg(t, T[22] - 0.1, RUN)) ; k = 0
        else:
            k = min(int(u), N3 - 1); p = u - k
            if k < N3 - 1: a[k] = CRIT * (0.62 * p + 0.38 * p * p); a[0] = max(a[0], math.radians(5.2)) if k == 0 else a[0]
            else:
                w = (t - RUN - STEP * (N3 - 1)); f = clamp(w / 0.42); a[k] = math.pi / 2 * (0.25 * f + 0.75 * f ** 2.4) if f < 1 else math.pi / 2 - 0.05 * math.exp(-9 * (w - 0.42)) * abs(math.sin(16 * (w - 0.42)))
            for i in range(k - 1, -1, -1): a[i] = a[i + 1] + math.asin(clamp((S3 * math.cos(a[i + 1]) - D3) / H3, 0, 1))
        for i, (h, q) in enumerate(zip(self.d, a)):  # they come up out of the floor, one after the other
            w = t - (T[21] + 0.50 + 0.036 * i); p = clamp(w / 0.55)
            h.location.z = -2.7 * (1 - ease(p, 0.3, 0, 0.3, 1)) + 0.10 * math.sin(math.pi * clamp((w - 0.30) / 0.42)); h.rotation_euler.y = q


X4, Z4, COLS, ROWS, TILE, GRID, Y4 = 60.0, 3.95, 9, 4, 1.5, 1.66, 6.0
OFF, HERO = (6, 1), (4, 2)


class Four:
    """A wall of tiles, and one is a little off. At the end one turns round and is our icon."""
    def __init__(self):
        m = mat("tile", color=IVORY, rough=0.45, spec=0.45); rnd = random.Random(9); self.t = {}
        for c in range(COLS):
            for r in range(ROWS):
                o = slab("tile", TILE, TILE, 0.34, TILE * 0.27, m, bevel=0.05, seg=4, n=12)
                self.t[c, r] = (o, X4 + (c - (COLS - 1) / 2) * GRID, Z4 + r * GRID, rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), rnd.choice((-1, 1)) * rnd.uniform(7, 13) if rnd.random() < 0.30 else 0.0)
        o = self.t[HERO][0]
        f = face("icon", TILE - 0.012, TILE - 0.012, (TILE - 0.012) * 0.27, mat("icon", tex=str(HERE / "../../public/mtc-icon.png"), own=0.30, rough=0.25, spec=0.5, coat=0.4, coat_rough=0.1), y=0.0, n=20, parent=o)
        g = face("plain", TILE - 0.012, TILE - 0.012, (TILE - 0.012) * 0.27, mat("plain", color="#209afd", emit="#209afd", glow=0.30, rough=0.25, coat=0.4, coat_rough=0.1), y=0.0, n=20, parent=o)
        for q in (f, g): q.location.y = 0.174; q.rotation_euler.z = math.pi  # on its back
        self.icon, self.plain = f, g

    def pose(self, t):
        hx, hz = self.t[HERO][1], self.t[HERO][2]
        end = t > T[55]; self.icon.hide_render = not end; self.plain.hide_render = end  # the first time it is only blue
        for (c, r), (o, x, z, a, b, odd) in self.t.items():
            spin, rx, rz, out = 0.0, a, b, 0.0
            if (c, r) == OFF: spin += 11 * (1 - self.click(t - T[34] - 0.04))
            d = math.hypot(x - hx, z - hz)
            w = clamp((t - T[35] + 0.05 - 0.29 * c - 0.07 * r) / 1.05)  # they turn round, one after the other, and one of them is blue behind
            if 0 < w < 1: rz += 360 * ease(w, 0.45, 0, 0.35, 1); out = -0.9 * math.sin(math.pi * w) ** 2
            e = t - T[47] - 0.030 * c - 0.05 * r  # some do not stand as they should
            k = ease(clamp(e / 0.55)) * (1 - self.click(t - T[55] + 0.05 - 0.055 * d))
            if (c, r) != HERO: spin += odd * k * (1 + 0.16 * math.sin(2.6 * t + 1.9 * c + r)); out += 0.045 * odd * k
            rz += 1.7 * math.sin(1.9 * t - 0.55 * c - 0.35 * r); rx += 1.2 * math.sin(1.6 * t - 0.4 * c + 0.5 * r)  # the wall breathes
            if (c, r) == HERO:
                g = ease(seg(t, T[58] - 0.22, T[58] + 0.78)); rz += 180 * g; out += -1.0 * math.sin(math.pi * g) + 0.82 * g
            else:
                g = ease(seg(t, T[58] + 0.45 + 0.10 * d, T[58] + 1.55 + 0.10 * d), 0.5, 0, 0.5, 1); out += 2.0 * g
            o.location = (x, Y4 - 0.20 + out, z)
            o.rotation_euler = (math.radians(rx), math.radians(spin), math.radians(rz))

    @staticmethod
    def click(u):
        """Turns into its place, a touch too far, and back."""
        return 0.0 if u <= 0 else 1 - math.exp(-9 * u) * math.cos(11 * u)


# ---------- the way of the camera: (second, where, where it looks)

SIDE = ((52.6, -3.2, 4.0), (62.0, Y4, 6.0), (54.6, -3.7, 3.9), (63.2, Y4, 6.2))


def way():
    hx, hz = X4 + (HERO[0] - (COLS - 1) / 2) * GRID, Z4 + HERO[1] * GRID
    return [(0.0, (-2.0, -15.2, 3.5), (-0.2, 0.8, 2.72)), (T[13] + 0.62, (1.0, -14.2, 3.2), (0.25, 0.8, 2.72)),
            (T[14] + 0.1, (11.4, -11.5, 5.6), (19.4, 0, 3.6)), (T[19] + 0.35, (12.9, -12.4, 5.9), (19.7, 0, 3.6)),
            (T[21] + 0.12, tuple(EYE2), (20.0, 0, 3.15)), (T[22] - 0.42, (20.0, -14.85, 3.2), (20.0, 0, 3.15)),
            (T[22] + 0.30, (27.2, -10.8, 4.3), (33.4, 0.2, 1.15)), (T[26] - 0.10, (28.4, -10.3, 4.1), (34.2, 0.2, 1.05)),
            (T[26] + 1.55, (45.5, -11.0, 4.4), (51.0, 0.6, 1.6)), (T[27] + 0.25, (59.0, -12.6, 5.0), (59.7, Y4, 5.35)),
            (T[34] + 0.35, (60.6, -11.7, 5.0), (60.2, Y4, 5.35)),
            (T[36] + 0.25, SIDE[0], SIDE[1]), (T[42], SIDE[2], SIDE[3]),
            (T[46] + 0.2, (59.6, -11.0, 5.2), (59.9, Y4, 5.0)), (T[53] - 0.1, (60.3, -10.5, 5.3), (60.1, Y4, 5.15)),
            (T[58] + 0.1, (60.1, -9.5, 5.6), (60.0, Y4, 5.5)),
            (T[58] + 1.45, (hx, -3.4, hz - 0.45), (hx, Y4, hz - 0.40)), (LAST + 3.2, (hx, -3.0, hz - 0.42), (hx, Y4, hz - 0.38))]


class World:
    def __init__(self):
        studio(); self.parts = [One(), Two(), Three(), Four()]
        self.cam = camera((0, -15, 3), (0, 0, 2), lens=35); self.way = way()

    def pose(self, t):
        for p in self.parts: p.pose(t)
        at = [V([flow(t, [(k[0], k[i][j]) for k in self.way]) for j in range(3)]) for i in (1, 2)]
        self.cam.data.lens = flow(t, [(T[20], 35), (T[21] + 0.12, 35.0), (T[22] - 0.42, 38.5), (T[22] + 0.30, 35), (T[35], 35), (T[36] + 0.25, 31), (T[42], 31), (T[46] + 0.2, 35)])
        self.cam.location = at[0]; self.cam.rotation_euler = (at[1] - at[0]).to_track_quat("-Z", "Y").to_euler()


if __name__ == "__main__":
    out, w, h, n = sys.argv[1], *map(int, sys.argv[2:5]); rest = sys.argv[5:]; os.makedirs(out, exist_ok=True)
    jobs = [(f"{int(f):05d}", int(f) / FPS) for f in range(*map(int, rest[1:4]))] if rest[0] == "--frames" else [(x, float(x)) for x in rest]
    world_ = World()
    for name, t in jobs:
        if os.path.exists(f"{out}/{name}.png"): continue
        world_.pose(t); render(f"{out}/{name}.png", w, h, n)
