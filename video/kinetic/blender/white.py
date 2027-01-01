import sys; from pathlib import Path; HERE = str(Path(__file__).resolve().parent); sys.path.insert(0, HERE)
from kitb import *
T = HERE + "/tex/"
scale, samples, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
front = float(sys.argv[4]) if len(sys.argv) > 4 else 0.62
if front >= 9: front = 90.0
s = reset(exposure=0.10)
world("#eef2fb", 0.26)
FRONT.update(on=True, x=front, amp=0.20, k=2.3, ph=0.2, slope=0.10)
floor = dict(color="#f6f7fb", rough=0.5, spec=0.35)
cyclorama(mat("floor", clay=floor, **floor), y=5.5, r=4.0)
b = bag("#0b45ff", T + "bag.png", s=0.98); place(b, (-2.60, 1.05, 0), (0, 0, 17))
q = box(2.0, 1.35, 1.0, "#0b45ff", T + "box-front.png", T + "box-top.png"); place(q, (-0.66, 1.95, 0), (0, 0, -8))
q = box(1.35, 0.95, 0.68, "#0b45ff", None, T + "box-top.png"); place(q, (-0.55, 1.98, 1.03), (0, 0, 9))
l = laptop(T + "mtc-desk.png", glow=1.0, open_=110); place(l, (0.92, -0.10, 0), (0, 0, -9), 1.02)
p = phone(T + "mtc-phone.png", glow=1.0); place(p, (2.95, -0.75, 0), (-8, 0, -20), 1.28)
c = cup("#0b45ff", T + "cup.png"); place(c, (2.85, 1.35, 0), (0, 0, 8), 1.22)
k = cards("#ffffff", T + "card-blue.png", edge="#ffffff"); place(k, (-1.50, -1.35, 0), (0, 0, 18), 1.20)
c2 = cup("#0b45ff", T + "cup.png"); place(c2, (-1.55, 0.35, 0), (0, 0, -4), 1.0)
# one large window of light from the left, everything else only opens the shadows
area((-7.5, -4.5, 8.5), (0.2, 0.2, 0.6), 3.6, 1500, "#fffdf8", sy=5.0)
area((9, -6, 4.5), (1.0, 0, 0.9), 5, 150, "#cfe0ff")
area((1, 6.5, 8.5), (0, 0.3, 0.8), 7, 520, "#ffffff", sy=3)
cam = sys.argv[5] if len(sys.argv) > 5 else 'wide'
if cam == 'close': camera((-3.6, -7.2, 2.15), (-0.55, 0.3, 1.02), lens=52, fstop=2.2, focus=(-1.5, 0.1, 0.9))
else: camera((0.35, -11.6, 3.05), (0.16, 0.25, 1.14), lens=54, fstop=4.5, focus=(0.9, -0.7, 1))
render(out, samples=samples, scale=scale)
