"""Every second picture of a sequence is missing: it is made from its two neighbours, by moving points. gaps.py folder name last"""
import sys
from pathlib import Path
import numpy as np, cv2
d = Path(sys.argv[1]) / sys.argv[2]; last = int(sys.argv[3]); dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def read(k): a = cv2.imread(str(d / f"{k:03d}.png"), cv2.IMREAD_UNCHANGED).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; return a
def grey(a): return cv2.cvtColor((a[..., :3] + 245 * (1 - a[..., 3:] / 255)).clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
def warp(a, fl): h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); return cv2.remap(a, x + fl[..., 0], y + fl[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
for k in range(1, last):
    if (d / f"{k:03d}.png").exists(): continue
    a, b = read(k - 1), read(k + 1); ga, gb = grey(a), grey(b); m = (warp(a, dis.calc(gb, ga, None) * .5) + warp(b, dis.calc(ga, gb, None) * .5)) / 2
    m = m.clip(0, 255); al = m[..., 3:]; c = np.where(al > .5, m[..., :3] * 255 / np.maximum(al, .5), 0).clip(0, 255); cv2.imwrite(str(d / f"{k:03d}.png"), np.dstack([c, al]).round().astype(np.uint8)); print("made", k)
