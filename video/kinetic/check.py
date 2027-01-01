"""
Looks through a whole film in half a minute, before the long render: every frame, small and without motion blur.

    python3 -B check.py stop

It lists what nobody sees on a contact sheet:
  jumps    something changes in one frame while nothing around it moves (a thing that appears, vanishes or hops)
  edges    a line along an edge of the picture that doesn't belong to it: a photograph too small for the picture
  still    the longest time in which nothing moves

Small letters make the list too, as they are redrawn coarsely here. Look at a moment in full size with
render.py <film> --still <second>, and at the finished film with ../scripts/pops.py and ../scripts/still.py.
"""
import sys
from multiprocessing import get_context

import numpy as np
import skia

import render

W, H, FPS, TILE = 480, 270, 60, 10


def part(job):
    name, a, b = job
    film, surface, out = render.load(name), skia.Surface(W, H), []
    for f in range(a, b):
        c = surface.getCanvas()
        c.save()
        c.scale(W / render.W, H / render.H)
        film.draw(c, f / FPS)
        c.restoreToCount(1)
        out.append(surface.makeImageSnapshot().toarray()[..., :3].copy())
    return np.stack(out)


def jumps(change):
    """The loneliest change of every frame: how large it is against everything near it, just before and after."""
    r = 2
    wide, around = np.pad(change, ((0, 0), (r, r), (r, r)), mode="edge"), change.copy()
    for dy in range(2 * r + 1):
        for dx in range(2 * r + 1):
            around = np.maximum(around, wide[:, dy : dy + change.shape[1], dx : dx + change.shape[2]])
    found = []
    for i in range(2, len(change) - 2):
        near = np.maximum.reduce([around[i - 1], around[i + 1], 0.6 * around[i - 2], 0.6 * around[i + 2]])
        lonely = np.where(change[i] < 3.5, 0, change[i] / (near + 1))
        y, x = np.unravel_index(lonely.argmax(), lonely.shape)
        found.append((lonely[y, x], i, x * TILE * 4, y * TILE * 4, change[i, y, x], near[y, x]))
    return sorted(found, reverse=True)


def edges(grey):
    """Where the outermost line differs from the picture behind it, and for how long."""
    sides = {"top": grey, "bottom": grey[:, ::-1], "left": grey.transpose(0, 2, 1), "right": grey.transpose(0, 2, 1)[:, ::-1]}
    for side, g in sides.items():
        step, usual = np.abs(g[:, 0] - g[:, 4]).mean(1), np.abs(g[:, 4] - g[:, 8]).mean(1)
        bad = np.flatnonzero((step > 10) & (step > 4 * usual + 4))
        for run in np.split(bad, np.flatnonzero(np.diff(bad) > 3) + 1):
            if len(run) > 8:
                yield side, run[0] / FPS, run[-1] / FPS


def main():
    name = sys.argv[1]
    last = round(render.load(name).SECONDS * FPS)
    jobs = [(name, a, min(a + FPS, last)) for a in range(0, last, FPS)]
    with get_context("spawn").Pool(4) as pool:
        film = np.concatenate(pool.map(part, jobs, chunksize=1)).astype(np.int16)
    change = np.stack([np.abs(b - a).max(2).reshape(H // TILE, TILE, W // TILE, TILE).mean((1, 3)) for a, b in zip(film, film[1:])]).astype(np.float32)
    print("jumps, the clearest first:")
    for _, i, x, y, here, near in jumps(change)[:14]:
        print(f"  {i / FPS:6.2f} s  at {x:4d}, {y:4d}: {here:5.1f} against {near:4.1f} around it")
    print("edges:")
    for side, a, b in edges(film.astype(np.float32).mean(3)):
        print(f"  {side} from {a:.2f} to {b:.2f} s")
    longest = run = 0
    for still in change.max((1, 2)) < 0.4:
        run = run + 1 if still else 0
        longest = max(longest, run)
    print(f"still: {longest / FPS:.2f} s at most")


if __name__ == "__main__":
    main()
