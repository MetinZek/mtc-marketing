"""The see-through picture sequences of the film. seq.py name [scale %] [samples] [first last step] -> out/seq/<name>/NNN.png"""
import sys, os; from pathlib import Path; HERE = str(Path(__file__).resolve().parent); sys.path.insert(0, HERE)
from things import *
import numpy as np
from mathutils import Quaternion, Euler, Matrix
name = sys.argv[1]; scale = int(sys.argv[2]) if len(sys.argv) > 2 else 100; samples = int(sys.argv[3]) if len(sys.argv) > 3 else 20
pick = range(*map(int, sys.argv[4:7])) if len(sys.argv) > 6 else None
OUT = os.environ.get("TO", HERE + "/../out/seq") + f"/{name}"; os.makedirs(OUT, exist_ok=True)
LIGHT = dict(exposure=0.24, key=455, warm=0.88)
PAPER = dict(exposure=-0.02, key=640, warm=0.42)
RED = dict(exposure=-0.02, key=430, warm=0.80)


def run(n, pose, region=None):
    """Pose 0 is made whole; of the others only the region that changes."""
    for i in (pick or range(n)):
        pose(i); t = shoot(f"{OUT}/{i:03d}.png", region if i else None); print(f"rendered {name} {i} {t:.1f}", flush=True)


def key():
    stage(1600, 1280, samples, scale, **LIGHT); pad(); k = keycap(T + "k-post.png")
    camera((1.1, -5.6, 4.6), (0.16, -0.02, 0.16), lens=92, fstop=11, focus=(0, -0.2, 0.6))
    def pose(i): k.location.z = 0.18 - 0.175 * i / 20
    run(21, pose, (0.16, 0.10, 0.74, 0.66))


def plane_rot(q):
    """From a sheet that looks at us to a plane that points up and to the right."""
    a = Euler((math.radians(74), 0, math.radians(-5)), "XYZ").to_quaternion(); b = Euler((math.radians(30), math.radians(-20), math.radians(-58)), "ZYX").to_quaternion()
    if a.dot(b) < 0: b.negate()
    return a.slerp(b, q)


def ss(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)


def fold():
    stage(1400, 1200, samples, scale, **PAPER, catcher=False); bpy.data.objects["floor"].hide_render = True
    camera((0.0, -9.0, 2.4), (0, 0, 1.0), lens=118); m = paper("sheet", T + "letter.png", back=0.0); now = []
    def pose(i):
        q = i / 30
        for o in now: bpy.data.objects.remove(o)
        now.clear(); o = paper_plane(fold=q, m=m); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = plane_rot(ss((q - 0.42) / 0.58)); o.location = (0, 0, 1.0); o.scale = (1.15,) * 3; now.append(o)
    run(31, pose)


def bank():
    """The finished plane, rolling about its own length."""
    stage(1400, 1200, samples, scale, **PAPER, catcher=False); bpy.data.objects["floor"].hide_render = True
    camera((0.0, -9.0, 2.4), (0, 0, 1.0), lens=118); o = paper_plane(fold=1.0, m=paper("sheet", T + "letter.png", back=0.0)); o.rotation_mode = "QUATERNION"; o.location = (0, 0, 1.0); o.scale = (1.15,) * 3
    def pose(i): o.rotation_quaternion = plane_rot(1.0) @ Quaternion((0, 1, 0), math.radians(-26 + 52 * i / 16))
    run(17, pose)


def phone():
    stage(1500, 1560, samples, scale, **RED); camera((0.0, -8.6, 4.1), (-0.22, 0, 1.12), lens=92, fstop=14, focus=(0, -0.4, 0.7)); now = []
    def pose(i):
        for o in now: bpy.data.objects.remove(o, do_unlink=True)
        before = set(bpy.data.objects); p = telephone(1.12 * i / 28); p.rotation_euler = (0, 0, math.radians(-24)); now[:] = [o for o in bpy.data.objects if o not in before]
    run(29, pose)


def bubble():
    stage(1900, 420, samples, scale, wall=True, **LIGHT); bpy.data.objects["floor"].location.y = -0.12
    camera((0.0, -14, 0.9), (0, 0, -0.33), lens=104); l = level(0.0); b = bpy.data.objects["bubble"]
    def pose(i): b.location.x = 0.33 * (-1 + 2 * i / 24)
    run(25, pose, (0.36, 0.16, 0.64, 0.72))


def page():
    stage(1300, 1240, samples, scale, wall=True, **dict(LIGHT, exposure=0.0)); camera((0.35, -12.0, -0.45), (0.06, 0, -0.97), lens=104, fstop=14); calendar(top=None, under="c-monday"); now = []; m = paper("pt", T + "c-sunday.png", thin=0.05)
    def pose(i):
        for o in now: bpy.data.objects.remove(o)
        p = 1.12 * i / 24; e = max(0, p - 0.80); t = sheet("top", CW, CH, m, curl(min(p, 0.97))); t.location = (-1.2 * e, -0.008 - 1.5 * e, 7.5 * e * e + 2.2 * e); t.rotation_euler = (0, 0.5 * e, 0); t.hide_render = i == 25; now[:] = [t]  # 25: it is gone, and its shadow
    run(26, pose)


def leaf(k, w=CW, h=CH):
    """A leaf a little bent, every one in its own way; its middle is its origin."""
    a = 0.35 + 0.5 * math.sin(k * 2.4); r = 3.1 + 1.3 * math.sin(k * 5.1); sg = 1 if k % 3 else -1
    def at(u, v):
        x, z = (u - .5) * w, (.5 - v) * h; d = x * math.sin(a) + z * math.cos(a); return (x, sg * (r - math.sqrt(r * r - d * d)) * 1.15, z)
    return at


STEPS = 48


def storm():
    """The leaves of a year fly off the calendar at us until they fill the picture; the last one is empty."""
    s = stage(1280, 720, samples, scale, exposure=-0.12, key=0, warm=0.62, catcher=False); bpy.data.objects["floor"].hide_render = True
    sun((58, 0, -48), 2.9, 10, "#fff8ee"); camera((0, -12, 0), (0, 0, 0), lens=50)
    s.render.use_motion_blur = True; s.render.motion_blur_shutter = 0.9; s.frame_start, s.frame_end = 0, STEPS - 1; s.cycles.adaptive_threshold = 0.05
    rng = np.random.default_rng(8); pr = paper("pr", T + "c-almost.png", thin=0.08); em = paper("em", T + "c-none.png", thin=0.08); X0 = (1.667, -0.05, -0.225)
    grid = [((i + .5) / 5 * 2 - 1, (j + .5) / 4 * 2 - 1) for j in range(4) for i in range(5)]; rng.shuffle(grid); grid = [(-1.5, .9), (1.6, -1.2), (1.5, 1.3), (-1.7, -.8), (.3, 1.9), (-.4, -1.9)] + grid  # the first six fly past us
    n = len(grid) + 1
    for k in range(n):
        last = k == n - 1; past = k < 6; o = sheet(f"leaf{k}", CW, CH, em if last else pr, leaf(k) if not last else (lambda u, v: ((u - .5) * CW, 0.04 * math.sin(3 * u), (.5 - v) * CH)), 14, 10); o.rotation_mode = "QUATERNION"
        t0 = 30 * (k / n) ** 0.85; dur = 17 if not last else 15; t0 = min(t0, STEPS - 1 - dur)
        d = -1.2 if past else 7.9 - 2.2 * (k - 6) / (n - 7); d = 5.35 if last else d; gx, gy = grid[k] if not last else (0, 0); size = 0.62 if not last else 0.80
        if not last and not past: gx += rng.uniform(-.14, .14); gy += rng.uniform(-.14, .14)
        end = Vector((gx * 4.32 * (4.0 if past else d) / 12 * .98, -12 + d, gy * 2.43 * (4.0 if past else d) / 12 * .98)); turn_ = Euler((rng.uniform(-.25, .25), rng.uniform(-.38, .38), rng.uniform(-.30, .30)) if not last else (0.0, math.radians(2.2), 0.0)).to_quaternion()
        ax = Vector(rng.normal(size=3)).normalized(); spin = rng.uniform(1.6, 3.4) * (1 if k % 2 else -1) * (0.35 if last else 1)
        for f in range(-1, STEPS + 1):
            p = max(0, min(1, (f - t0) / dur)); e = 1 - (1 - p) ** 2.3 if not past else p ** 1.3; drift = max(0, f - t0 - dur) * 0.006
            a = Vector(X0); mid = a.lerp(end, e); mid.z += math.sin(math.pi * e) * 0.5 * (1 if k % 2 else -.4); mid.y -= drift
            o.location = mid; o.scale = (1 + (size - 1) * e,) * 3; o.rotation_quaternion = Quaternion().slerp(turn_, e) @ Quaternion(ax, spin * math.sin(math.pi * e) * (1 - .3 * e)); o.hide_render = False
            for c in ("location", "scale", "rotation_quaternion"): o.keyframe_insert(c, frame=f)
            o.hide_render = f < t0 - 1 or (past and mid.y < -11.2); o.keyframe_insert("hide_render", frame=f)
    def pose(i): s.frame_set(i)
    run(STEPS, pose)


globals()[name]()
