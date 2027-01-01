"""
Finds pops: things that appear, vanish or change in a single frame while nothing around them moves.

  python3 -B scripts/pops.py out/bee3d-9x16.mp4
  python3 -B scripts/pops.py out/bee3d-9x16.mp4 --calm      only where the picture is quiet, in order

The picture is cut into tiles of 40 x 40 (of 1080 x 1920). A tile's change from one frame to the next is
held against everything within two tiles of it, two frames before and after: something that moves has
been next door a moment ago, a pop has not. The top of the list is always the quickest wipes, where the
whole picture changes within a few frames. Look at the rest, one after another.
"""
import subprocess
import sys

import numpy as np

film, TILE = sys.argv[1], 10
size = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", film], capture_output=True, text=True, check=True)
wide = int.__gt__(*map(int, size.stdout.strip().split(",")[:2]))
W, H = (480, 270) if wide else (270, 480)
calm = "--calm" in sys.argv

raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", film, "-vf", f"scale={W}:{H}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
    stdout=subprocess.PIPE,
    check=True,
).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

change = np.zeros((len(frames) - 1, H // TILE, W // TILE), np.float32)
for i in range(len(change)):
    d = np.abs(frames[i + 1].astype(np.int16) - frames[i]).max(2).astype(np.float32)
    change[i] = d.reshape(H // TILE, TILE, W // TILE, TILE).mean((1, 3))

R = 2
padded = np.pad(change, ((0, 0), (R, R), (R, R)), mode="edge")
around = change.copy()
for dy in range(2 * R + 1):
    for dx in range(2 * R + 1):
        around = np.maximum(around, padded[:, dy : dy + change.shape[1], dx : dx + change.shape[2]])

found = []
for i in range(2, len(change) - 2):
    near = np.maximum(np.maximum(around[i - 1], around[i + 1]), 0.6 * np.maximum(around[i - 2], around[i + 2]))
    score = change[i] - 1.2 * near
    y, x = np.unravel_index(score.argmax(), score.shape)
    if score[y, x] > 1.2:
        found.append((float(score[y, x]) * float((score > 0.8).sum()) ** 0.5, i, x * TILE * 4, y * TILE * 4, float(change[i, y, x]), float(near[y, x])))

found = sorted((p for p in found if p[5] < 14), key=lambda p: p[1]) if calm else sorted(found, reverse=True)
for _, i, x, y, here, near in found[:40]:
    print(f"frame {i} to {i + 1}  at {x:4d}, {y:4d}  changes by {here:5.1f}, around it {near:5.1f}")
print(f"{len(found)} places")
