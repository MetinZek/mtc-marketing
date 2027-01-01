import sys, math, random; from pathlib import Path; HERE = str(Path(__file__).resolve().parent); sys.path.insert(0, HERE)
from kitb import *
import kitb
T = HERE + "/tex/"
scale, samples, out, shot = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
s = reset(exposure=0.35)
world("#0c1a3c", 0.55)
rnd = random.Random(11)
HAZE = ("#0f2f7a", 0.0052, 0.55)  # colour, thickness a metre, brightness

def foggy(m):
    """Air between us and the far things: everything far away sinks into blue."""
    nt = m.node_tree; n, l = nt.nodes, nt.links; out_ = next(x for x in n if x.type == "OUTPUT_MATERIAL"); sh = out_.inputs[0].links[0].from_socket
    lp = n.new("ShaderNodeLightPath"); a = n.new("ShaderNodeMath"); a.operation = "MULTIPLY"; a.inputs[1].default_value = -HAZE[1]; l.new(lp.outputs["Ray Length"], a.inputs[0])
    e = n.new("ShaderNodeMath"); e.operation = "EXPONENT"; l.new(a.outputs[0], e.inputs[0])
    em = n.new("ShaderNodeEmission"); em.inputs[0].default_value = srgb(HAZE[0]); em.inputs[1].default_value = HAZE[2]
    mx = n.new("ShaderNodeMixShader"); l.new(e.outputs[0], mx.inputs[0]); l.new(em.outputs[0], mx.inputs[1]); l.new(sh, mx.inputs[2]); l.new(mx.outputs[0], out_.inputs[0])
    return m
M = lambda name, **k: foggy(mat(name, **k))

# ---- wet road: dark stone, and water where it lies lowest
CAM = 14.0
def road():
    m = bpy.data.materials.new("road"); m.use_nodes = True; nt = m.node_tree; n, l = nt.nodes, nt.links; n.clear(); o = n.new("ShaderNodeOutputMaterial")
    b = n.new("ShaderNodeBsdfPrincipled"); l.new(b.outputs[0], o.inputs[0]); geo = n.new("ShaderNodeNewGeometry")
    def noise(sc, det, sx=1.0, sy=1.0):
        mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (sx, sy, 1); l.new(geo.outputs["Position"], mp.inputs[0])
        q = n.new("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = sc; q.inputs["Detail"].default_value = det; l.new(mp.outputs[0], q.inputs["Vector"]); return q.outputs[0]
    def ramp(v, a, b_, c0, c1):
        r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value = a; r.inputs[2].default_value = b_; r.inputs[3].default_value = c0; r.inputs[4].default_value = c1; r.interpolation_type = "SMOOTHSTEP"; l.new(v, r.inputs[0]); return r.outputs[0]
    if shot == "up": wet = ramp(noise(0.34, 2.0, 1.0, 0.45), 0.50, 0.66, 0.0, 1.0)
    else:
        sep = n.new("ShaderNodeSeparateXYZ"); l.new(geo.outputs["Position"], sep.inputs[0])
        def mm(op, a, b_):
            q = n.new("ShaderNodeMath"); q.operation = op
            for i_, v in enumerate((a, b_)):
                if isinstance(v, (int, float)): q.inputs[i_].default_value = v
                else: l.new(v, q.inputs[i_])
            return q.outputs[0]
        ex = mm("POWER", mm("DIVIDE", mm("ABSOLUTE", sep.outputs[0], 0), 2.9), 2.0); ey = mm("POWER", mm("DIVIDE", mm("ABSOLUTE", mm("SUBTRACT", sep.outputs[1], CAM + 6.7), 0), 4.6), 2.0)
        rr = mm("ADD", mm("SQRT", mm("ADD", ex, ey), 0), mm("MULTIPLY", mm("SUBTRACT", noise(0.75, 4.0), 0.5), 0.75))
        wet = ramp(rr, 1.06, 0.97, 0.0, 1.0)
    rough = n.new("ShaderNodeMapRange"); rough.inputs[3].default_value = 0.24 if shot == 'up' else 0.42; rough.inputs[4].default_value = 0.05 if shot == 'up' else 0.0; l.new(wet, rough.inputs[0]); l.new(rough.outputs[0], b.inputs["Roughness"])
    col = n.new("ShaderNodeMix"); col.data_type = "RGBA"; col.inputs[6].default_value = srgb("#17191d"); col.inputs[7].default_value = srgb("#090b10"); l.new(wet, col.inputs[0]); l.new(col.outputs[2], b.inputs["Base Color"])
    b.inputs["Specular IOR Level"].default_value = 0.62
    # grain of the stone, flat under the water
    vo = n.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 95; l.new(geo.outputs["Position"], vo.inputs["Vector"])
    hgt = n.new("ShaderNodeMath"); hgt.operation = "ADD"; l.new(vo.outputs[0], hgt.inputs[0]); l.new(noise(14, 8), hgt.inputs[1])
    dry = n.new("ShaderNodeMapRange"); dry.inputs[3].default_value = 0.22 if shot == 'up' else 0.8; dry.inputs[4].default_value = 0.0; l.new(wet, dry.inputs[0])
    bp = n.new("ShaderNodeBump"); bp.inputs["Distance"].default_value = 0.011; l.new(dry.outputs[0], bp.inputs["Strength"]); l.new(hgt.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    return foggy(m)
g = obj("road", [(-60, -60, 0), (60, -60, 0), (60, 260, 0), (-60, 260, 0)], [(0, 1, 2, 3)], road())
paint = M("paint", color="#b9bec9", rough=0.30, spec=0.6)
for y in range(-6 if shot == 'up' else 40, 72, 9):
    obj("dash", [(-0.09, y, 0.004), (0.09, y, 0.004), (0.09, y + 3.6, 0.004), (-0.09, y + 3.6, 0.004)], [(0, 1, 2, 3)], paint)
for x in (-6.7, 6.7): obj("edge", [(x - 0.06, -40, 0.004), (x + 0.06, -40, 0.004), (x + 0.06, 120, 0.004), (x - 0.06, 120, 0.004)], [(0, 1, 2, 3)], paint)
ZY = 15.5 if shot == 'up' else 44
for k in range(9):  # a crossing, near us
    x = -6.1 + k * 1.52; obj("zebra", [(x - 0.30, ZY, 0.005), (x + 0.30, ZY, 0.005), (x + 0.30, ZY + 3.6, 0.005), (x - 0.30, ZY + 3.6, 0.005)], [(0, 1, 2, 3)], paint)
walk = M("walk", color="#2a2d34", rough=0.34, spec=0.5, bump=0.25, bump_scale=3)
for sx in (-1, 1):
    b = block("walk", 6, 300, 0.16, walk, bevel=0.02); b.location = (sx * 10.2, 90, 0)

# ---- houses
def house(x0, y0, w, d, h, side, tone, cols, warm):
    wall = M("wall", color=tone, rough=0.75, bump=0.2, bump_scale=6)
    b = block("house", d, w, h, wall, bevel=0.0); b.location = (x0 + side * d / 2, y0 + w / 2, 0)
    fl = 3.5; n_ = int((h - 5.2) / fl); cw = w / cols
    for k in range(n_ + 1):
        q = block("ledge", 0.28, w, 0.16, wall, bevel=0.0); q.location = (x0 - side * 0.14, y0 + w / 2, 4.6 + k * fl)
    for c in range(cols + 1):
        q = block("pil", 0.20, 0.34, h, wall, bevel=0.0); q.location = (x0 - side * 0.10, y0 + c * cw, 0)
    for k in range(n_):
        for c in range(cols):
            on = rnd.random() < 0.27
            if on:
                key = (rnd.randrange(6), rnd.choice((0.35, 0.7, 1.1, 1.7)))
                if key not in lit: lit[key] = M("lit", tex=f"{T}room-{key[0]}.png", glow=key[1], rough=0.1, spec=0.6)
            m = lit[key] if on else dark
            y, z = y0 + (c + 0.5) * cw, 5.2 + k * fl; ww, hh = cw * 0.60, fl * 0.58; x = x0 - side * 0.012
            p = [(x, y - ww / 2, z), (x, y + ww / 2, z), (x, y + ww / 2, z + hh), (x, y - ww / 2, z + hh)]
            obj("win", p if side < 0 else p[::-1], [(0, 1, 2, 3)], m, uv=lambda q, a=y - ww / 2, b=z, w_=ww, h_=hh: ((q.y - a) / w_, (q.z - b) / h_))
    # the shop below
    x = x0 - side * 0.02
    for c in range(0, cols, 2):
        y = y0 + c * cw + 0.3; ww = min(2 * cw - 0.6, w - c * cw - 0.6)
        if rnd.random() < 0.8:
            key = ("s", rnd.randrange(4), rnd.choice((0.7, 1.1, 1.5)))
            if key not in lit: lit[key] = M("shop", tex=f"{T}shop-{key[1]}.png", glow=key[2], rough=0.1, spec=0.6)
            p = [(x, y, 0.45), (x, y + ww, 0.45), (x, y + ww, 3.6), (x, y, 3.6)]
            obj("shop", p if side < 0 else p[::-1], [(0, 1, 2, 3)], lit[key], uv=lambda q, a=y, w_=ww: ((q.y - a) / w_, (q.z - 0.45) / 3.15))
lit = {}; dark = M("dark", color="#0a0f1a", rough=0.08, spec=0.7)
for side in (-1, 1):
    y = -26
    while y < 74:
        w = rnd.choice((13, 16, 19, 22)); h = rnd.uniform(17, 33) + (y > 40) * 7
        house(side * 13.2, y, w - 0.3, 14, h, side, rnd.choice(("#3a3a40", "#4a4038", "#34363d", "#413c3a")), max(3, round(w / 3.4)), 1); y += w

# ---- the screen at the end of the street
W, HH, Z0, Y0 = 25.6, 16.0, 8.6, 74.0
tower = M("tower", color="#14171f", rough=0.5)
b = block("tower", 90, 20, 29, tower, bevel=0.0); b.location = (0, Y0 + 11, 0)
b = block("rim", W + 1.0, 0.8, HH + 1.0, M("rim", color="#07080b", rough=0.3), bevel=0.05); b.location = (0, Y0 + 0.5, Z0 - 0.5)
scr = face("led", W, HH, 0.02, mat("led", tex=T + "up.png", glow=1.25, rough=0.4, spec=0.1), y=0, n=2); scr.location = (0, Y0, Z0 + HH / 2)
area((0, Y0 - 1.5, Z0 + HH / 2), (0, 30, 0), W, 15000, "#2f6bff", sy=HH).visible_glossy = False
# lamps along both sides
pole = M("pole", color="#15171c", rough=0.4, metal=0.6); bulb = M("bulb", color="#000000", emit="#ffd9a6", glow=26)
for y in range(-8, 72, 16):
    for sx in (-1, 1):
        q = block("pole", 0.11, 0.11, 6.4, pole, bevel=0.0); q.location = (sx * 7.7, y, 0.16); q = block("arm", 1.5, 0.08, 0.08, pole, bevel=0.0); q.location = (sx * 7.0, y, 6.5)
        q = block("bulb", 0.52, 0.18, 0.05, bulb, bevel=0.0); q.location = (sx * 6.4, y, 6.43)
        if y < 70: area((sx * 6.4, y, 6.3), (sx * 6.4, y, 0), 0.5, 210, "#ffcd92", sy=0.2).visible_glossy = False
# the traffic of a long exposure: red goes, white comes
for k in range(7):
    red = k < 4; x = (1.7 + k * 1.25) if red else (-1.9 - (k - 4) * 1.55); z = rnd.uniform(0.5, 0.95)
    cu = bpy.data.curves.new("trail", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = rnd.uniform(0.010, 0.022); sp = cu.splines.new("BEZIER"); sp.bezier_points.add(3)
    for bp, y in zip(sp.bezier_points, (24 + 5 * (k % 3), 38, 56, 72)):
        bp.co = (x + rnd.uniform(-0.22, 0.22) * (y > 14), y, z); bp.handle_left_type = bp.handle_right_type = "AUTO"
    o = bpy.data.objects.new("trail", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(M("t", color="#000000", emit="#ff2a1f" if red else "#fff0d8", glow=13 if red else 10))
if shot == "up": camera((-0.6, 7.0, 1.30), (0.0, 74, 13.4), lens=36, fstop=None)
else: camera((0.0, CAM, 1.5), (0.0, CAM + 5.7, 0.0), lens=37, fstop=None)
render(out, samples=samples, scale=scale)
