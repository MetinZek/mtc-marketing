"""Light that spills over, as in a real lens: glow.py in.png out.png strength"""
import sys, numpy as np
from PIL import Image
def blur(x, r):
    """Soft blur of a (h, w) picture: made small, blurred, made big again."""
    h, w = x.shape; f = max(1, int(r / 3)); s = np.array(Image.fromarray(x.astype(np.float32), "F").resize((max(8, w // f), max(8, h // f)), Image.BOX)); r = r / f
    k = np.exp(-0.5 * (np.arange(-int(3 * r) - 1, int(3 * r) + 2) / r) ** 2); k /= k.sum(); n = len(k) // 2
    for ax in (0, 1):
        p = np.pad(s, [(n, n) if a == ax else (0, 0) for a in (0, 1)], mode="edge"); s = np.apply_along_axis(lambda v: np.convolve(v, k, "valid"), ax, p)
    return np.array(Image.fromarray(s.astype(np.float32), "F").resize((w, h), Image.BICUBIC))
def glow(src, dst, k):
    a = np.array(Image.open(src).convert("RGB")).astype(np.float32) / 255; lin = a ** 2.2; h = a.shape[0]
    hot = lin * np.clip((lin.max(2, keepdims=True) - 0.25) / 0.6, 0, 1); g = np.zeros_like(lin)
    for r, w in ((0.006, 0.5), (0.02, 0.35), (0.06, 0.28), (0.14, 0.18)):
        for c in range(3): g[..., c] += w * blur(hot[..., c], h * r)
    out = 1 - (1 - lin) * (1 - np.clip(k * g, 0, 1)); Image.fromarray((np.clip(out, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)).save(dst)
if __name__ == "__main__": glow(sys.argv[1], sys.argv[2], float(sys.argv[3]))
