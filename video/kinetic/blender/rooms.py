import sys, math; from pathlib import Path; HERE = str(Path(__file__).resolve().parent); sys.path.insert(0, HERE)
from kitb import *
T = HERE + "/tex/"; R = HERE + "/tex/rooms/"
scale, samples, out, shot = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
s = reset(exposure=0.0); s.cycles.diffuse_bounces = 6; s.cycles.max_bounces = 10
world("#dfe9ff", 0.9)
W, H, DEEP, T_ = 6.6, 4.5, 5.4, 0.42; AW, AS = 1.72, 1.78  # half width of the arch, and where its curve begins
ROOMS = [("#ffe056", "#ffe468"), ("#a08be0", "#aa97e4"), ("#4d9277", "#579c81"), ("#0a3df2", "#1246ff")]

def arch(y, m0, m1):
    """A wall with an arch in it: its near side in the colour of this room, its far side in that of the next."""
    path = [(-AW, 0), (-AW, AS)] + [(-AW * math.cos(math.pi * k / 40), AS + AW * math.sin(math.pi * k / 40)) for k in range(1, 40)] + [(AW, AS), (AW, 0)]
    ring = [(-W / 2, 0)] + path + [(W / 2, 0), (W / 2, H), (-W / 2, H)]; n = len(ring)
    obj("archn", [(x, y, z) for x, z in ring], [tuple(range(n))], m0); obj("archf", [(x, y + T_, z) for x, z in ring], [tuple(reversed(range(n)))], m1)
    k = len(path); v = [(x, y, z) for x, z in path] + [(x, y + T_, z) for x, z in path]
    obj("archi", v, [(i, i + 1, i + 1 + k, i + k) for i in range(k - 1)], m0, smooth=True)

def room(k, last=False):
    y0 = k * (DEEP + T_); y1 = y0 + DEEP; c, f = ROOMS[k]
    wall = mat(f"wall{k}", color=c, rough=0.72, spec=0.3, bump=0.10, bump_scale=14); fl = mat(f"floor{k}", color=f, rough=0.24, spec=0.5, bump=0.02, bump_scale=8)
    obj("floor", [(-W / 2, y0, 0), (W / 2, y0, 0), (W / 2, y1 + T_, 0), (-W / 2, y1 + T_, 0)], [(0, 1, 2, 3)], fl)
    obj("ceil", [(-W / 2, y0, H), (W / 2, y0, H), (W / 2, y1, H), (-W / 2, y1, H)], [(3, 2, 1, 0)], wall)
    obj("right", [(W / 2, y0, 0), (W / 2, y1, 0), (W / 2, y1, H), (W / 2, y0, H)], [(3, 2, 1, 0)], wall)
    # the left wall has a tall window; the sun comes through it
    a, b, z0, z1 = y0 + 1.5, y0 + 3.7, 0.9, 3.9; x = -W / 2
    for p in (((y0, 0), (a, H)), ((b, 0), (y1, H)), ((a, 0), (b, z0)), ((a, z1), (b, H))):
        (ya, za), (yb, zb) = p; q = block("left", 0.3, yb - ya, zb - za, wall, bevel=0.0); q.location = (x - 0.15, (ya + yb) / 2, za)
    for yy in (a + 0.73, a + 1.46): q = block("bar", 0.06, 0.05, z1 - z0, wall, bevel=0.0); q.location = (x - 0.12, yy, z0)
    q = block("bar", 0.06, b - a, 0.05, wall, bevel=0.0); q.location = (x - 0.12, (a + b) / 2, 2.55)
    area((0.3, y0 + DEEP * 0.45, H - 0.06), (0.3, y0 + DEEP * 0.45, 0), 3.2, 150 if k < 3 else 95, "#ffffff", sy=3.0).visible_glossy = False
    return wall, y0
walls = [room(k) for k in range(4)]
for k in range(3): arch(walls[k][1] + DEEP, walls[k][0], walls[k + 1][0])
yb = walls[3][1] + DEEP; obj("end", [(-W / 2, yb, 0), (W / 2, yb, 0), (W / 2, yb, H), (-W / 2, yb, H)], [(0, 1, 2, 3)], walls[3][0])
sun((50, 0, -78), 5.2, angle=0.7, color="#fff3e0")

def plinth(x, y, w, d, h, color): q = block("plinth", w, d, h, mat("plinth", color=color, rough=0.6, spec=0.3), bevel=0.012); q.location = (x, y, 0); return h
# 1 yellow
Y = walls[0][1]
p = phone(R + "bb-phone.png", glow=0.95, frame="#2b2b2e", s=1.72); place(p, (-1.72, Y + 3.5, 0), (-3, 0, 24))
h = plinth(1.92, Y + 3.55, 1.25, 1.25, 0.72, "#ffe262")
q = box(1.06, 0.92, 0.90, "#ffffff", R + "box-bee.png", R + "box-bee-top.png"); place(q, (1.92, Y + 3.5, h), (0, 0, -22))
# 2 purple
Y = walls[1][1]
b = bag("#2f3042", R + "bag-pixel.png", s=0.98, rope="#1d1e2a"); place(b, (1.95, Y + 3.6, 0), (0, 0, -24))
# 3 green
Y = walls[2][1]
m = mat("stone", color="#eef0ec", rough=0.7, bump=0.12, bump_scale=18); q = slab("slab", 1.62, 2.34, 0.34, 0.03, m, bevel=0.012, seg=3, n=5); place(q, (-1.95, Y + 3.3, 1.17), (0, 0, 26))
f = face("slabf", 1.60, 2.32, 0.02, mat("slabp", tex=R + "slab-d12.png", rough=0.7), y=-0.172, n=4); f.parent = q
# 4 blue and empty: this one waits for you
Y = walls[3][1]; h = plinth(0.0, Y + 2.7, 1.3, 1.3, 0.62, "#ffffff")
area((0, Y + 2.5, H - 0.2), (0, Y + 2.7, 0.6), 0.5, 150, "#ffffff", spread=46).visible_glossy = False
L = letters(T + "yours.json", 3.0, mat("yours", color="#ffffff", emit="#ffffff", glow=1.0, rough=0.5), depth=0.14); L.location = (0, yb - 0.16, 1.95)
if shot == "through": camera((0.06, -2.05, 1.58), (0.0, 12, 1.62), lens=25, fstop=None)
elif shot == "first": camera((0.9, -0.1, 1.42), (-0.62, 4.6, 1.42), lens=27, fstop=None)
else: camera((0.0, walls[2][1] + 1.0, 1.50), (0.0, Y + 3.0, 1.70), lens=25, fstop=None)
render(out, samples=samples, scale=scale)
