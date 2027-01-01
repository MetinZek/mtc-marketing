"""Words of our own type as outlines for Blender: letters.py out.json weight text"""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from kit import *
def outlines(text, wght, track=-0.045, step=0.006):
    l = words(text, wght, track); out = []
    for g in l.g:
        if g.ch == " ": continue
        m = skia.PathMeasure(g.path, True)
        while True:
            n = max(8, int(m.getLength() / step)); pts = []
            for i in range(n):
                p = m.getPosTan(m.getLength() * i / n)[0]; pts.append((p.x() + g.x - l.left - l.width / 2, -p.y()))
            out.append(pts)
            if not m.nextContour(): break
    return {"width": l.width, "lines": out}
json.dump(outlines(" ".join(sys.argv[3:]), int(sys.argv[2])), open(sys.argv[1], "w")); print("letters", sys.argv[3:])
