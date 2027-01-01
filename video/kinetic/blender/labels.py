"""Printed labels for the things, on nothing (see-through)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from kit import *
T = Path(__file__).resolve().parent / "tex"; T.mkdir(exist_ok=True)
def sheet(name, w, h, draw, back=None):
    s = skia.Surface(w, h); c = s.getCanvas(); c.clear(0) if back is None else c.drawColor(back); draw(c); s.makeImageSnapshot().save(str(T / f"{name}.png"), skia.kPNG)
def word(t, size, wght=620, color=0xFF17181B, n=800, y=None): return lambda c: put(c, words(t, wght, -0.035), n / 2, y or n / 2 + 0.26 * size, size, color, "c")
sheet("k-post", 800, 800, word("Post", 250)); sheet("k-send", 800, 800, word("Send", 250))
sheet("k-m", 800, 800, lambda c: image(c, picture(PUBLIC / "m-mark-white.png"), box(392, 400, 430, 430 * picture(PUBLIC / "m-mark-white.png").height() / picture(PUBLIC / "m-mark-white.png").width()), cover=False))
for ch in "qwertyuiopasdfghjklzxcvbnm": sheet(f"k-{ch}-l", 800, 800, word(ch.upper(), 300, 540, 0xFFCFD2D8))
for k in range(10): sheet(f"n-{k}", 800, 800, word(str(k), 420, 560, 0xFF1A1B1E))
def letter_(c):
    rng = np.random.default_rng(3); c.drawColor(0xFFF8F7F3)
    put(c, words("Hi!", 620), 150, 300, 92, 0xFF1A1B1E, "l")
    for k in range(9):
        y = 420 + 78 * k; w = rng.uniform(560, 760) if k % 4 != 3 else 330; c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(150, y, w, 20), 10, 10), fill(0xFFC9C9C4))
sheet("letter", 1080, 1520, letter_)
print("labels ok")
def dial(c):
    c.drawColor(0xFFF6F4EE); n = 1024; R = n / 2
    for k in range(10):
        a = math.radians(60 + 30 * k); x, y = R + 0.308 / 0.452 * R * math.cos(a), R - 0.308 / 0.452 * R * math.sin(a); put(c, words(str((k + 1) % 10), 600), x, y + 33, 92, 0xFF1A1B1E, "c")
sheet("dial", 1024, 1024, dial); print("dial ok")
def page(t, size=372, color=0xFF17181B, w=1450, h=1075, y=0.60):
    def d(c): c.drawColor(0xFFFBFAF7); put(c, words(t, 620, -0.042), w / 2, h * y, size, color, "c")
    return d
for k, t in (("c-sunday", "Sunday"), ("c-monday", "Monday"), ("c-almost", "almost")): sheet(k, 1450, 1075, page(t))
sheet("c-none", 1450, 1075, lambda c: c.drawColor(0xFFFBFAF7)); print("pages ok")
