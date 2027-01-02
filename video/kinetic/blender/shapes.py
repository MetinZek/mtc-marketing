"""Outlines for the film "Quick test": single letters with their places, and YOU cut into pieces. shapes.py -> tex/quick.json
(our own type, taken from the font file with the kit; needs shapely)."""
import json, math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import skia
from shapely.geometry import LineString, MultiPolygon, Polygon
from shapely.ops import split, unary_union
from kit import fontline

HERE = Path(__file__).resolve().parent


def rings(path, step=0.012):
    out, m = [], skia.PathMeasure(path, True)
    while True:
        n = max(10, int(m.getLength() / step))
        out.append([(m.getPosTan(m.getLength() * i / n)[0].x(), -m.getPosTan(m.getLength() * i / n)[0].y()) for i in range(n)])
        if not m.nextContour():
            return [r for r in out if len(r) > 3]


def line(text, wght, track):
    l = fontline(text, wght, track)
    return [dict(ch=g.ch, x=g.x - l.left - l.width / 2 + g.cx, rings=[[(x - g.cx, y) for x, y in r] for r in rings(g.path)]) for g in l.g if g.ch != " "], l.width


def shape(rs):
    p = [Polygon(r).buffer(0) for r in sorted(rs, key=lambda r: -Polygon(r).area)]
    s = p[0]
    for q in p[1:]:
        s = s.difference(q) if s.contains(q.representative_point()) else s.union(q)
    return s


def pieces(text, wght, track, seed, cuts):
    l = fontline(text, wght, track)
    rnd, out = random.Random(seed), []
    for g in l.g:
        s = shape([[(x + g.x - l.left - l.width / 2, y) for x, y in r] for r in rings(g.path)])
        parts = [s]
        x0, y0, x1, y1 = s.bounds
        for _ in range(cuts):
            big = max(parts, key=lambda p: p.area)
            c, a = big.representative_point(), rnd.uniform(0, math.pi)
            # across its longer side, a little slanted
            b = big.minimum_rotated_rectangle.exterior.coords
            e = max(zip(b, b[1:]), key=lambda q: math.dist(*q))
            a = math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]) + math.pi / 2 + rnd.uniform(-0.5, 0.5)
            cen = big.minimum_rotated_rectangle.centroid
            k = LineString([(cen.x - 3 * math.cos(a), cen.y - 3 * math.sin(a)), (cen.x + 3 * math.cos(a), cen.y + 3 * math.sin(a))])
            new = [p for p in split(big, k).geoms if p.area > 1e-4]
            parts.remove(big)
            parts += new
        out += [[list(map(list, p.exterior.coords[:-1]))] + [list(map(list, h.coords[:-1])) for h in p.interiors] for p in parts]
    return out, l.width


a, wa = line("Yuo can", 640, -0.03)
b, wb = line("raed tihs.", 640, -0.03)
a2, _ = line("You can", 640, -0.03)
b2, _ = line("read this.", 640, -0.03)
p, wp = pieces("YOU", 800, -0.01, 7, 8)
json.dump(dict(top=a, low=b, top2=a2, low2=b2, wt=wa, wl=wb, you=p, wy=wp), open(HERE / "tex/quick.json", "w"))
print(len(a), len(b), len(p), wa, wb, wp)
