"""Between two pictures of a sequence three more: every point travels, instead of one picture fading into the next.
tween.py folder name [times] -> <folder>-4/<name>/NNN.png, all whole pictures"""
import sys, os
from pathlib import Path
import numpy as np, cv2
REGION = {"key": (0.16, 0.10, 0.74, 0.66), "bubble": (0.36, 0.16, 0.64, 0.72)}
src, name = Path(sys.argv[1]), sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 4
out = Path(str(src) + "-4") / name; out.mkdir(parents=True, exist_ok=True); f = sorted((src / name).glob("*.png"))
first = cv2.imread(str(f[0]), cv2.IMREAD_UNCHANGED)

def read(k):
    a = cv2.imread(str(f[k]), cv2.IMREAD_UNCHANGED)
    if name in REGION and k:
        b = first.copy(); h, w = b.shape[:2]; x, y = round(REGION[name][0] * w), round(REGION[name][1] * h); b[y:y + a.shape[0], x:x + a.shape[1]] = a; a = b
    a = a.astype(np.float32); a[..., :3] *= a[..., 3:] / 255; return a  # colours times alpha

def grey(a): return cv2.cvtColor((a[..., :3] + 245 * (1 - a[..., 3:] / 255)).clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
def warp(a, fl):
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); return cv2.remap(a, x + fl[..., 0], y + fl[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
def save(a, k):
    a = a.clip(0, 255); al = a[..., 3:]; c = np.where(al > 0.5, a[..., :3] * 255 / np.maximum(al, 0.5), 0).clip(0, 255); cv2.imwrite(str(out / f"{k:03d}.png"), np.dstack([c, al]).round().astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 2])
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); a = read(0); save(a, 0)
for k in range(len(f) - 1):
    b = read(k + 1); ga, gb = grey(a), grey(b); ab, ba = dis.calc(ga, gb, None), dis.calc(gb, ga, None)
    for j in range(1, N):
        p = j / N; u, v = warp(a, ba * p), warp(b, ab * (1 - p)); save(u * (1 - p) + v * p, k * N + j)
    save(b, (k + 1) * N); a = b
print(name, len(list(out.glob("*.png"))))
