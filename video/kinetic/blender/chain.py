import sys, math; from pathlib import Path; HERE = str(Path(__file__).resolve().parent); sys.path.insert(0, HERE)
from kitb import *
T = HERE + "/tex/"
scale, samples, out, state = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
s = reset(exposure=0.12)
hdri("venice", 0.56, rot=150, sat=0.12, back="#f4f6fa")
floor = mat("floor", color="#f1f3f8", rough=0.36, spec=0.5)
cyclorama(floor, w=260, depth=60, height=90, y=26, r=16)

H = [0.66, 0.92, 1.28, 1.80, 2.80, 4.0, 6.5]; D_ = [0.13, 0.026, 0.06, 0.10, 0.09, 0.15, 0.34]
GAP = [0.30, 0.46, 0.64, 0.92, 1.36, 2.05]
P = [0.0]
for k in range(6): P.append(P[-1] + GAP[k] + D_[k + 1])
# how far each one leans, from the front runner back to the first
def lean(front, angle):
    a = [0.0] * 7; a[front] = math.radians(angle)
    for i in range(front - 1, -1, -1):
        D = P[i + 1] - P[i]
        a[i] = a[i + 1] + math.asin(max(-1, min(1, (D * math.cos(a[i + 1]) - D_[i + 1]) / H[i])))
    return a
A = lean(*{"start": (1, 7), "mid": (4, 15), "end": (6, 9)}[state])
DIR = 33  # the line runs away from us to the right
line = empty("line", rot=(0, 0, DIR))
def stand(root, k):
    """root has its foot in the middle of its own thickness; tip it over its far lower edge."""
    hinge = empty(f"h{k}"); hinge.parent = line; hinge.location = (P[k], 0, 0); hinge.rotation_euler = (0, A[k], 0)
    turn = empty(f"t{k}"); turn.parent = hinge; turn.location = (-D_[k] / 2, 0, 0); turn.rotation_euler = (0, 0, math.radians(-90))
    root.parent = turn
# 0 our icon gives the push
r = empty("icon"); b = slab("icon", H[0], H[0], D_[0], 0.175, mat("iconm", color="#0836d8", rough=0.3, coat=0.3), bevel=0.016, seg=5, n=20); b.location.z = H[0] / 2; b.parent = r
f = face("m", H[0] * 0.965, H[0] * 0.965, 0.166, mat("mm", tex=T + "icon-face.png", glow=0.92, rough=0.25, spec=0.3), y=-D_[0] / 2 - 0.0015, n=20); f.location.z = H[0] / 2; f.parent = r; stand(r, 0)
# 1 a business card, 2 a flyer on thick board
def sheet(k, tex, ratio, edge, rough=0.55, rad=0.012, coat=0.0):
    w = H[k] * ratio; r = empty(f"p{k}"); b = slab(f"p{k}", w, H[k], D_[k], rad, mat("e", color=edge, rough=0.6), bevel=0.002, seg=2, n=6); b.location.z = H[k] / 2; b.parent = r
    f = face(f"f{k}", w * 0.998, H[k] * 0.998, rad, mat("f", tex=tex, rough=rough, coat=coat, gain=0.45, own=0.42), y=-D_[k] / 2 - 0.0008, n=6); f.location.z = H[k] / 2; f.parent = r; stand(r, k)
sheet(1, T + "grow-0.png", 0.625, "#ffffff"); sheet(2, T + "grow-1.png", 0.667, "#f4f6fb", rough=0.5)
p = phone(T + "grow-2.png", glow=1.0, s=H[3] / 1.466); stand(p, 3)
# 4 a tablet
w = H[4] * 0.755; r = empty("tab"); metal = mat("tabm", color="#c9cdd6", rough=0.3, metal=1.0); blk = mat("tabb", color="#050507", rough=0.07, coat=1.0)
b = slab("tab", w, H[4], D_[4], 0.15, metal, bevel=0.022, seg=5, n=18); b.location.z = H[4] / 2; b.parent = r
g = slab("tabg", w - 0.03, H[4] - 0.03, 0.01, 0.138, blk, bevel=0.003, seg=2, n=18); g.location = (0, -D_[4] / 2 - 0.002, H[4] / 2); g.parent = r
f = face("tabs", w - 0.20, H[4] - 0.20, 0.06, mat("tabscr", tex=T + "grow-3.png", glow=1.0, rough=0.07, spec=0.35), y=-D_[4] / 2 - 0.0085, n=14); f.location.z = H[4] / 2; f.parent = r; stand(r, 4)
# 5 a framed poster
w = H[5] * 0.72; r = empty("post"); oak = mat("frame", color="#15171d", rough=0.35, spec=0.5); t = 0.075
for (x, z, ww, hh) in ((0, t / 2, w, t), (0, H[5] - t / 2, w, t), (-w / 2 + t / 2, H[5] / 2, t, H[5]), (w / 2 - t / 2, H[5] / 2, t, H[5])):
    q = block("fr", ww, D_[5], hh, oak, bevel=0.008); q.location = (x, 0, z - hh / 2); q.parent = r
back = block("back", w - 0.05, 0.05, H[5] - 0.05, oak, bevel=0.0); back.location = (0, 0.03, 0.025); back.parent = r
f = face("poster", w - 2 * t, H[5] - 2 * t, 0.002, mat("pap", tex=T + "grow-4.png", rough=0.6, gain=0.5, own=0.38), y=-D_[5] / 2 + 0.05, n=3); f.location.z = H[5] / 2; f.parent = r; stand(r, 5)
# 6 a light box
w = H[6] * 0.69; r = empty("lb"); alu = mat("lbm", color="#dde1e8", rough=0.3, metal=1.0)
b = slab("lb", w, H[6], D_[6], 0.20, alu, bevel=0.03, seg=5, n=16); b.location.z = H[6] / 2; b.parent = r
f = face("lbs", w - 0.24, H[6] - 0.24, 0.12, mat("lbf", tex=T + "grow-5.png", glow=1.15, rough=0.5, spec=0.15), y=-D_[6] / 2 - 0.004, n=14); f.location.z = H[6] / 2; f.parent = r; stand(r, 6)

sun((61, 0, -102), 2.75, angle=1.1, color="#fffaf2")
area((-6, -12, 9), (3, 2, 2.5), 9, 260, "#ffffff")
u = (math.cos(math.radians(DIR)), math.sin(math.radians(DIR)))
at = lambda q, z: (u[0] * q, u[1] * q, z)
if state == "end": camera((-1.0, -12.6, 1.9), (3.75, 2.0, 2.80), lens=45, fstop=6, focus=at(4.5, 2.5))
elif state == "mid": camera((-0.9, -10.9, 1.4), (3.45, 2.0, 2.78), lens=39, fstop=5.0, focus=at(2.0, 1.5))
else: camera((-1.35, -9.6, 1.15), (3.02, 2.0, 2.80), lens=35, fstop=4.5, focus=at(0.9, 0.8))
render(out, samples=samples, scale=scale)
