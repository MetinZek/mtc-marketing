"""
Does the film ever stop? Lists every stretch in which the picture stands still, and how still it is as a whole.

  python3 -B scripts/still.py out/film.mp4

Two frames count as the same if no spot of the picture (4 x 4 pixels of 1920 x 1080) changes by more than a
shade. A short word that is held while nothing else moves shows up here, whatever the film around it does.
"""
import subprocess
import sys

import numpy as np

film = sys.argv[1]
probe = ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0", film]
w, h, rate = subprocess.run(probe, capture_output=True, text=True, check=True).stdout.strip().split(",")[:3]
w, h, rate = int(w) // 4, int(h) // 4, eval(rate)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", film, "-vf", f"scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
last, moved = None, []
while len(raw := p.stdout.read(w * h)) == w * h:
    a = np.frombuffer(raw, np.uint8).astype(np.int16)
    if last is not None:
        d = np.abs(a - last)
        moved.append((np.percentile(d, 99.5), d.mean()))
    last = a
m = np.array(moved)
still = m[:, 0] < 1.5
print(f"{len(m) + 1} frames, {100 * still.mean():.1f} % of them still; change a frame: median {np.median(m[:, 1]):.2f}, quietest second {min(m[i:i + int(rate), 1].mean() for i in range(len(m) - int(rate))):.3f}")
start = None
for i, s in enumerate([*still, False]):
    if s and start is None:
        start = i
    if not s and start is not None:
        if i - start >= 6:
            print(f"  still from {start / rate:6.2f} to {i / rate:6.2f} s ({(i - start) / rate:.2f} s)")
        start = None
