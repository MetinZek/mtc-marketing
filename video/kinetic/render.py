"""
Turns a film into pictures and puts its voice under it.

    python3 -B render.py stop                    the whole film: out/stop.mp4 (1920 x 1080, 60 frames a second)
    python3 -B render.py stop --sheet 2 5 0.1    a contact sheet from second 2 to 5, a picture every 0.1 s
    python3 -B render.py stop --still 3.4 3.5    single frames in full size, with their motion blur
    python3 -B render.py stop --part 2 5         only these seconds, for a quick look at the movement

Every frame is the sum of many moments (motion blur), added up in linear light. How many depends on how much
moves. Four processes share the work.
"""
import importlib.util
import json
import subprocess
import sys
import time
from multiprocessing import get_context
from pathlib import Path

import numpy as np
import skia

from kit import H, W

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
FPS = 60
SHUTTER = 1.0  # of a frame: at 60 frames a second as soft as a film camera at 30
LINEAR = ((np.arange(256) / 255.0) ** 2.2).astype(np.float32)
STEPS = 8192
BACK = ((np.arange(STEPS) / (STEPS - 1)) ** (1 / 2.2) * 255).astype(np.float32)


def load(name):
    spec = importlib.util.spec_from_file_location(name, HERE / f"films/{name}.py")
    film = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(film)
    return film


class Camera:
    def __init__(self, film):
        self.film = film
        self.one = np.zeros((H, W, 4), np.uint8)
        self.surface = skia.Surface(self.one)
        self.sum = np.zeros((H, W, 3), np.float32)
        rng = np.random.default_rng(3)
        # A little noise before rounding, so soft gradients don't fall into bands.
        self.noise = [(rng.random((H, W, 1), np.float32) + rng.random((H, W, 1), np.float32) - 1) * 0.5 + 0.5 for _ in range(4)]
        self.work = 0

    def moment(self, t):
        c = self.surface.getCanvas()
        c.save()
        self.film.draw(c, max(t, 0.0))
        c.restoreToCount(1)
        self.work += 1
        return self.one[..., :3]

    def frame(self, f, shutter=SHUTTER):
        t = self.film.NOW = f / FPS
        if not shutter:
            return self.moment(t).copy()
        a = self.moment(t - shutter / 2 / FPS).copy()
        b = self.moment(t + shutter / 2 / FPS)
        d = np.abs(a[::4, ::4].astype(np.int16) - b[::4, ::4]).max(2)
        much = float((d > 24).mean())
        n = 3 if much < 0.0008 else 6 if much < 0.004 else 12 if much < 0.012 else 20 if much < 0.05 else 28
        n = min(max(n, getattr(self.film, "LEAST", 0)), getattr(self.film, "MOST", 99))
        self.sum[:] = LINEAR[a] * 0.5
        self.sum += LINEAR[b] * 0.5
        for k in range(1, n):
            self.sum += LINEAR[self.moment(t + (k / n - 0.5) * shutter / FPS)]
        at = (self.sum * ((STEPS - 1) / n) + 0.5).astype(np.uint16)
        return (BACK[at] + self.noise[f % 4]).astype(np.uint8)


COLOR = ["-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def encode(path):
    """A piece of the film, as good as untouched."""
    return subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "3", *COLOR, "-threads", "2", str(path)],
        stdin=subprocess.PIPE)


def piece(job):
    name, k, a, b = job
    camera, path = Camera(load(name)), OUT / f"{name}.{k:03d}.mp4"
    ff = encode(path)
    for f in range(a, b):
        ff.stdin.write(camera.frame(f).tobytes())
    ff.stdin.close()
    assert ff.wait() == 0
    return path


def movie(name, a, b, to):
    began = time.time()
    first, last, size = round(a * FPS), round(b * FPS), 30
    jobs = [(name, k, x, min(x + size, last)) for k, x in enumerate(range(first, last, size))]
    with get_context("spawn").Pool(4) as pool:
        parts = pool.map(piece, jobs, chunksize=1)
    listing = OUT / f"{name}.txt"
    listing.write_text("".join(f"file '{p}'\n" for p in parts))
    sound = HERE / f"voice/{name}.wav"
    extra = ["-ss", str(a), "-i", str(sound)] if sound.exists() else []
    more = ["-map", "0:v", "-map", "1:a", "-af", "apad", "-c:a", "aac", "-b:a", "256k", "-ar", "48000"] if extra else []
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(listing), *extra, *more,
                    "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-g", "120", *COLOR, "-t", f"{(last - first) / FPS:.4f}", "-movflags", "+faststart", str(to)], check=True)
    for p in (*parts, listing):
        p.unlink()
    print(f"{to}  {(last - first) / FPS:.2f} s, made in {time.time() - began:.0f} s")


def look(job):
    name, times, scale = job
    camera = Camera(load(name))
    made = []
    for t in times:
        a = camera.frame(round(t * FPS), SHUTTER)
        im = skia.Image.fromarray(np.dstack([a, np.full((H, W, 1), 255, np.uint8)]))
        small = im.resize(round(W * scale), round(H * scale), skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear))
        made.append((t, np.array(small)))
    return made


def sheet(name, a, b, step, cols=10, scale=0.17):
    from PIL import Image, ImageDraw

    times = [a + i * step for i in range(round((b - a) / step) + 1)]
    with get_context("spawn").Pool(4) as pool:
        made = dict(x for part in pool.map(look, [(name, times[k::4], scale) for k in range(4)]) for x in part)
    w, h = round(W * scale) + 6, round(H * scale) + 18
    rows = -(-len(times) // cols)
    s = Image.new("RGB", (w * cols, h * rows), (120, 124, 132))
    d = ImageDraw.Draw(s)
    for i, t in enumerate(times):
        x, y = i % cols * w, i // cols * h
        s.paste(Image.fromarray(made[t][..., :3]), (x + 3, y + 15))
        d.text((x + 4, y + 2), f"{t:.2f}", fill="white")
    path = OUT / f"{name}-sheet.jpg"
    s.save(path, quality=88)
    print(path, s.size)


def main():
    OUT.mkdir(exist_ok=True)
    name, *rest = sys.argv[1:]
    if "--sheet" in rest:
        v = [float(x) for x in rest[rest.index("--sheet") + 1 :]]
        sheet(name, *v[:3], *([int(v[3])] if len(v) > 3 else []), *([v[4]] if len(v) > 4 else []))
    elif "--still" in rest:
        camera = Camera(load(name))
        for t in rest[rest.index("--still") + 1 :]:
            a = camera.frame(round(float(t) * FPS))
            skia.Image.fromarray(np.dstack([a, np.full((H, W, 1), 255, np.uint8)])).save(str(OUT / f"{name}-{t}.png"), skia.kPNG)
            print(OUT / f"{name}-{t}.png")
    elif "--part" in rest:
        a, b = (float(x) for x in rest[rest.index("--part") + 1 :][:2])
        movie(name, a, b, OUT / f"{name}-part.mp4")
    else:
        movie(name, 0, load(name).SECONDS, OUT / f"{name}.mp4")


if __name__ == "__main__":
    main()
