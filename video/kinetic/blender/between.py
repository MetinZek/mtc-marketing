"""Every picture of the film "Quick test", 60 a second, at the moment the real voice says so.

    python3 -B between.py FOLDER            -> ../out/quick3d/NNNNN.jpg
    python3 -B between.py FOLDER --check    which pairs are too far apart to be joined (they need the picture in between)

FOLDER holds what quick.py --frames made: pictures named after their sixtieth of a second in the guessed time
(voice/quick.story.json). Between two of them the points travel (optical flow), and each picture gets the soft edge of a
camera whose shutter is open for half a picture."""
import json, math, sys
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np

HERE = Path(__file__).resolve().parents[1]
SRC, OUT = Path(sys.argv[1]), HERE / "out/quick3d"
HAVE = sorted(int(p.stem) for p in SRC.glob("*.png"))
said, told = (json.loads((HERE / f"voice/quick.{x}.json").read_text()) for x in ("words", "story"))
LAST = said[-1][2]
FRAMES = round(math.ceil((LAST + 3.2) * 30) / 30 * 60)
PTS = [(0.0, 0.0)] + [(a[1], b[1]) for a, b in zip(said, told)] + [(LAST, told[-1][2]), (LAST + 3.25, told[-1][2] + 3.25)]


def curve():
    """From the time of the film to the time the world was rendered in: through all words, always forward, no corners."""
    x, y = np.array(PTS).T
    h = np.diff(x); d = np.diff(y) / h; m = np.zeros(len(x)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x) - 1):
        w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]) if d[i - 1] * d[i] > 0 else 0
    def at(t):
        i = int(np.clip(np.searchsorted(x, t, "right") - 1, 0, len(h) - 1)); p = (t - x[i]) / h[i]
        return (2 * p**3 - 3 * p * p + 1) * y[i] + (p**3 - 2 * p * p + p) * h[i] * m[i] + (3 * p * p - 2 * p**3) * y[i + 1] + (p**3 - p * p) * h[i] * m[i + 1]
    return at


def read(k): return cv2.imread(str(SRC / f"{k:05d}.png"))[..., :3]
def grey(a): return cv2.createCLAHE(2.0, (8, 8)).apply(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY))


class Pairs:
    def __init__(self): self.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); self.key = None

    def load(self, k):
        if self.key == k: return
        self.key = k; self.gap = HAVE[k + 1] - HAVE[k]; a, b = read(HAVE[k]), read(HAVE[k + 1]); ga, gb = grey(a), grey(b)
        self.ab, self.ba = self.dis.calc(ga, gb, None), self.dis.calc(gb, ga, None); self.a, self.b = a.astype(np.float32), b.astype(np.float32)
        h, w = ga.shape; self.y, self.x = np.mgrid[0:h, 0:w].astype(np.float32)

    def warp(self, im, fl, p): return cv2.remap(im, self.x + fl[..., 0] * p, self.y + fl[..., 1] * p, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

    def at(self, p):
        if p <= 0.002: return self.a
        if p >= 0.998: return self.b
        return self.warp(self.a, self.ba, p) * (1 - p) + self.warp(self.b, self.ab, 1 - p) * p


def make(job):
    a, b = job; w, at = Pairs(), curve(); have = np.array(HAVE)
    for n in range(a, b):
        sub = []
        for s in (-0.25, -0.125, 0.0, 0.125, 0.25):
            v = float(np.clip(at((n + s) / 60) * 60, HAVE[0], HAVE[-1])); k = int(np.clip(np.searchsorted(have, v, "right") - 1, 0, len(have) - 2)); sub.append((k, v))
        total = 0.0
        for k, v in sub: w.load(k); total = total + w.at((v - HAVE[k]) / w.gap)
        cv2.imwrite(str(OUT / f"{n:05d}.jpg"), (total / len(sub)).round().clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 96])
    return b - a


def test(ks):
    w, out = Pairs(), []
    for k in ks:
        w.load(k); e = np.abs(w.warp(w.a, w.ba, 1.0) - w.b).max(2); out.append((HAVE[k], HAVE[k + 1], float((e > 14).mean() * 1000), float(np.percentile(np.hypot(*w.ba.transpose(2, 0, 1)), 99))))
    return out


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True); cv2.setNumThreads(1)
    with Pool(4) as pool:
        if "--check" in sys.argv:
            r = sorted(x for p in pool.map(test, [range(i, len(HAVE) - 1, 4) for i in range(4)]) for x in p)
            for a, b, e, m in r: print(a, b, f"{e:.2f} {m:.0f}")
        else:
            for p in OUT.glob("*.jpg"): p.unlink()
            print(sum(pool.map(make, [(i, min(i + 40, FRAMES)) for i in range(0, FRAMES, 40)], chunksize=1)), "pictures")
