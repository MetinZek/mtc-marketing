"""The things of the film "Almost": a key, a paper plane, a telephone with its cord, a calendar. Ivory, paper, black type."""
import sys, math, random; from pathlib import Path; HERE = str(Path(__file__).resolve().parent); sys.path.insert(0, HERE)
from kitb import *
IVORY = "#f4f2ec"; T = HERE + "/tex/"


def loft(name, rings, m, cap0=True, cap1=True, uv=None):
    """Closed rings of equal length, one above the other, joined into one smooth skin."""
    n = len(rings[0]); v = [p for r in rings for p in r]
    f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(rings) - 1) for i in range(n)]
    if cap0: f.append(tuple(reversed(range(n))))
    if cap1: f.append(tuple(range((len(rings) - 1) * n, len(rings) * n)))
    return obj(name, v, f, m, uv=uv, smooth=True)


def plastic(name, color, rough=0.42, label=None, bump=0.10, w=0.62, ink_rough=0.5, coat=0.0):
    """Moulded plastic with a fine grain; a printed label lies on its top (x, y seen from above)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n, l = nt.nodes, nt.links; n.clear(); o = n.new("ShaderNodeOutputMaterial")
    b = principled(nt, color=color, rough=rough, spec=0.45, bump=bump, bump_scale=70, coat=coat, sss=0.05); l.new(b.outputs[0], o.inputs[0])
    if label:
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(label, check_existing=True); t.interpolation = "Cubic"; t.extension = "CLIP"
        uv = n.new("ShaderNodeUVMap"); uv.uv_map = "uv"; l.new(uv.outputs[0], t.inputs[0])
        mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs[6].default_value = srgb(color); l.new(t.outputs[0], mx.inputs[7]); l.new(t.outputs[1], mx.inputs[0]); l.new(mx.outputs[2], b.inputs["Base Color"])
    return m


def keycap(label=None, color=IVORY, wide=1.0, high=0.50, parent=None, rough=0.42, print_w=0.74):
    """A key, 1 wide. Its foot is at z = 0, its top a soft dish."""
    def ring(w, h, r, z, dy=0.0): return [(x, y + dy, z) for x, y in outline(w, h, r, 10, 2.2)]
    W = wide; rings = []
    for k in range(9):  # the sides lean in and are a little round
        q = k / 8; s = 1 - 0.255 * (q ** 1.25); rings.append(ring(W - (1 - s), s, 0.085 + 0.045 * q, high * 0.90 * q, 0.018 * q))
    a = W - 0.255; c = 0.745
    for dw, z, r in ((0.020, 0.945, 0.125), (0.050, 0.975, 0.118), (0.095, 0.985, 0.10), (0.16, 0.975, 0.085), (0.28, 0.958, 0.07), (0.42, 0.945, 0.05), (0.56, 0.937, 0.03), (0.68, 0.934, 0.012)):
        rings.append(ring(a - dw, c - dw, r, high * z, 0.018))
    m = plastic("key", color, rough, label)
    o = loft("key", rings, m, cap0=False, uv=lambda p: (p.x / print_w + 0.5, (p.y - 0.018) / print_w + 0.5))
    if parent: o.parent = parent
    return o


def pad(s=1.0, color="#ecebe6"):
    """The block one key sits in, with a hollow for it."""
    root = empty("pad"); m = mat("pad", color=color, rough=0.5, spec=0.4, bump=0.06, bump_scale=60)
    out_, inn = 1.62, 1.10
    def ring(w, r, z): return [(x, y, z) for x, y in outline(w, w, r, 12, 2.3)]
    rings = [ring(out_ - 0.06, 0.24, 0.0), ring(out_, 0.27, 0.03), ring(out_, 0.27, 0.30), ring(out_ - 0.02, 0.262, 0.335), ring(out_ - 0.06, 0.245, 0.35), ring(inn + 0.05, 0.145, 0.35), ring(inn + 0.01, 0.125, 0.335), ring(inn, 0.12, 0.30), ring(inn, 0.12, 0.02)]
    o = loft("padm", rings, m, cap0=True, cap1=True); o.parent = root
    return root


def paper_plane(tex=None, fold=1.0, m=None):
    """A dart out of one sheet. fold 0: the flat sheet, 1: ready to fly. Nose to +y."""
    flat = {"N": (0, .76, 0), "TL": (-.54, .76, 0), "TR": (.54, .76, 0), "ML": (-.54, .10, 0), "MR": (.54, .10, 0), "L": (-.54, -.76, 0), "R": (.54, -.76, 0), "CL": (-.17, -.76, 0), "CR": (.17, -.76, 0), "K": (0, -.76, 0)}
    half = dict(flat, TL=(-.05, .12, .02), TR=(.05, .12, .02))
    done = {"N": (0, .98, 0), "TL": (-.055, .05, .085), "TR": (.055, .05, .085), "ML": (-.235, -.02, .085), "MR": (.235, -.02, .085), "L": (-.50, -.74, .135), "R": (.50, -.74, .135), "CL": (-.035, -.78, .075), "CR": (.035, -.78, .075), "K": (0, -.74, -.21)}
    def mixd(a, b, p): return {k: tuple(u + (w - u) * p for u, w in zip(a[k], b[k])) for k in a}
    if fold < 0.45:
        q = fold / 0.45; d = mixd(flat, half, q); lift = math.sin(math.pi * q) * 0.34
        d["TL"] = (d["TL"][0], d["TL"][1], d["TL"][2] + lift); d["TR"] = (d["TR"][0], d["TR"][1], d["TR"][2] + lift)
    else: d = mixd(half, done, (fold - 0.45) / 0.55)
    names = list(d); v = [d[k] for k in names]; ix = {k: i for i, k in enumerate(names)}
    F = [("N", "CL", "L"), ("N", "L", "ML"), ("N", "R", "CR"), ("N", "MR", "R"), ("N", "K", "CL"), ("N", "CR", "K"), ("N", "ML", "TL"), ("N", "TR", "MR")]
    me = bpy.data.meshes.new("plane"); me.from_pydata(v, [], [tuple(ix[a] for a in f) for f in F]); me.update()
    u = me.uv_layers.new(name="uv"); inv = {i: k for k, i in ix.items()}
    for lp in me.loops: p = flat[inv[lp.vertex_index]]; u.data[lp.index].uv = (p[0] / 1.08 + .5, p[1] / 1.52 + .5)
    o = bpy.data.objects.new("plane", me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(m or paper("sheet", tex))
    s = o.modifiers.new("t", "SOLIDIFY"); s.thickness = 0.006; s.offset = 0
    return o


def paper(name="paper", tex=None, color="#f7f6f2", back=1.0, thin=0.16):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n, l = nt.nodes, nt.links; n.clear(); o = n.new("ShaderNodeOutputMaterial")
    b = principled(nt, color=color, rough=0.78, spec=0.25, bump=0.10, bump_scale=55, tex=tex, gain=0.93) if tex else principled(nt, color=color, rough=0.78, spec=0.25, bump=0.10, bump_scale=55)
    if tex:  # the print is on the front only; its back lets a little of it through
        g = n.new("ShaderNodeNewGeometry"); im = next(q for q in n if q.type == "TEX_IMAGE"); k = n.new("ShaderNodeMix"); k.data_type = "RGBA"; k.inputs[7].default_value = srgb(color); bc = b.inputs["Base Color"]; src = bc.links[0].from_socket
        ma = n.new("ShaderNodeMath"); ma.operation = "MULTIPLY"; ma.inputs[1].default_value = 0.93 * back; l.new(g.outputs["Backfacing"], ma.inputs[0]); l.new(ma.outputs[0], k.inputs[0]); l.new(src, k.inputs[6]); l.new(k.outputs[2], bc)
    tr = n.new("ShaderNodeBsdfTranslucent"); tr.inputs[0].default_value = srgb("#fbf7ee"); mx = n.new("ShaderNodeMixShader"); mx.inputs[0].default_value = thin
    l.new(b.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0]); return m


def coil(path, m, r=0.052, wire=0.020, pitch=0.060, lead=0.35, steps=14):
    """A curly cord along a path of points; its two ends are straight."""
    P = [Vector(p) for p in path]; L = [0.0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + (b - a).length)
    def at(s):
        s = max(0, min(L[-1], s)); i = next((k for k in range(1, len(L)) if L[k] >= s), len(L) - 1); q = (s - L[i - 1]) / max(1e-9, L[i] - L[i - 1]); return P[i - 1].lerp(P[i], q)
    total = L[-1]; turns = max(1, int((total - 2 * lead) / pitch)); n = turns * steps; pts = []
    for k in range(10): pts.append(at(lead * k / 10))
    for k in range(n + 1):
        s = lead + (total - 2 * lead) * k / n; c = at(s); t = (at(s + 0.02) - at(s - 0.02)).normalized(); a = t.cross(Vector((0.13, 0.31, 0.94))).normalized(); b = t.cross(a); w = min(1, k / (steps * 1.5), (n - k) / (steps * 1.5)); th = 2 * math.pi * k / steps
        pts.append(c + (a * math.cos(th) + b * math.sin(th)) * r * w)
    for k in range(1, 11): pts.append(at(total - lead + lead * k / 10))
    cu = bpy.data.curves.new("coil", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = wire; cu.bevel_resolution = 3; sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    sp.use_smooth = True; o = bpy.data.objects.new("coil", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o


# ---------- moulded things: parts that overlap, melted into one skin

def parts(name, lumps, m, voxel=0.02, smooth=10):
    """Closed lumps (verts, faces) become one moulded body with soft inner and outer edges."""
    v, f = [], []
    for a, b in lumps: k = len(v); v += a; f += [tuple(i + k for i in q) for q in b]
    o = obj(name, v, f, m, smooth=True)
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new("s", "SMOOTH"); s.factor = 0.5; s.iterations = smooth
    return o


def prism(profile, x0, x1, taper=lambda y, z: 1.0):
    """A side view (y, z), pulled out to the left and the right."""
    n = len(profile); v = [(x * taper(y, z), y, z) for x in (x0, x1) for y, z in profile]
    return v, [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]


def drum(c, r, z0, z1, n=48, r1=None, rx=0.0):
    """A standing cylinder round c, leaning by rx about the y axis."""
    r1 = r if r1 is None else r1; v = []
    for z, q in ((z0, r1), (z1, r)):
        for i in range(n):
            a = 2 * math.pi * i / n; x, y = q * math.cos(a), q * math.sin(a); cr, sr = math.cos(rx), math.sin(rx)
            v.append((c[0] + x * cr + z * sr, c[1] + y, c[2] - x * sr + z * cr))
    return v, [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]


def bar(path, w, h, n=20, e=2.8):
    """A bar with a rounded section along points in x and z (y is its depth)."""
    v = []; P = [Vector(p) for p in path]
    for k, p in enumerate(P):
        t = (P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]).normalized(); up = Vector((-t.z, 0, t.x))
        for i in range(n):
            a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a); y = w / 2 * math.copysign(abs(c) ** (2 / e), c); u = h / 2 * math.copysign(abs(s) ** (2 / e), s); q = p + up * u; v.append((q.x, q.y + y, q.z))
    m = len(P); f = [(k * n + i, (k + 1) * n + i, (k + 1) * n + (i + 1) % n, k * n + (i + 1) % n) for k in range(m - 1) for i in range(n)]
    return v, f + [tuple(range(n)), tuple(reversed(range((m - 1) * n, m * n)))]


def handset(m, dark):
    """The receiver: its cups look down, its middle is the origin."""
    path = [(x, 0, 0.17 * (1 - (x / 1.0) ** 2)) for x in [-1.0 + 2.0 * k / 24 for k in range(25)]]
    o = parts("handset", [bar(path, 0.30, 0.21), drum((-0.86, 0, 0), 0.305, -0.27, 0.07, r1=0.285, rx=-0.16), drum((0.86, 0, 0), 0.305, -0.27, 0.07, r1=0.285, rx=0.16)], m, 0.017, 9)
    for s in (-1, 1):  # the little holes you speak into
        for k, (a, r) in enumerate([(0, 0)] + [(i * 60, .09) for i in range(6)] + [(i * 30 + 15, .17) for i in range(12)]):
            v, f = drum((0, 0, 0), 0.014, -0.012, 0.004, 10); q = obj("hole", v, f, dark, smooth=False); q.parent = o; q.rotation_euler = (0, -0.16 * -s, 0)
            x, y = r * math.cos(math.radians(a)), r * math.sin(math.radians(a)); q.location = (s * (0.86 + 0.045) + x, y, -0.262 - s * x * -0.16 * -1)
    return o


def telephone(lift=0.0, sway=0.0, color="#d9301c", T=T):
    """A desk telephone. lift 0: on the hook, 1: high above it."""
    root = empty("phone"); m = plastic("shell", color, 0.20, bump=0.015, coat=0.55); dark = mat("dark", color="#141416", rough=0.5)
    steel = mat("steel", color="#dcdcdf", rough=0.16, metal=1.0)
    side = [(-0.92, 0.03), (-0.93, 0.15), (-0.86, 0.235), (-0.30, 0.455), (0.12, 0.64), (0.27, 0.765), (0.40, 0.80), (0.60, 0.80), (0.74, 0.74), (0.84, 0.50), (0.87, 0.20), (0.87, 0.03)]
    fl = lambda y, z: 1.0 - 0.17 * max(0, z - 0.12) ** 0.8
    lumps = [prism(side, -0.80, 0.80, fl)]
    for sx in (-1, 1):
        for sy in (-1, 1): lumps.append(bar([(sx * 0.40 - 0.085, 0, 0), (sx * 0.40 + 0.085, 0, 0)], 0.10, 0.34)); v = lumps[-1][0]; lumps[-1] = ([(x, y + 0.50 + sy * 0.215, z + 0.84) for x, y, z in v], lumps[-1][1])
    b = parts("body", lumps, m, 0.02, 12); b.parent = root
    for sx in (-1, 1):
        for y in (-0.72, 0.68): v, f = drum((sx * 0.62, y, 0), 0.085, -0.005, 0.07, 24); q = obj("foot", v, f, dark); q.parent = root
    # the dial
    d = empty("dial", (0, -0.335, 0.452), (22.5, 0, 0)); d.parent = root
    def disc(r, z0, z1, mm, n=96, uv=None, bev=0.008):
        v, f = drum((0, 0, 0), r, z0, z1, n); q = obj("disc", v, f, mm, uv=uv, smooth=True); k = q.modifiers.new("b", "BEVEL"); k.width = bev; k.segments = 4; k.limit_method = "ANGLE"; k.angle_limit = 0.8; normals(q); q.parent = d; return q
    disc(0.475, -0.03, 0.028, steel); pl = bpy.data.materials.new("plate"); pl.use_nodes = True
    disc(0.452, 0.0, 0.034, mat("plate", tex=T + "dial.png", rough=0.4, spec=0.4, gain=0.92), uv=lambda p: (p.x / 0.904 + .5, p.y / 0.904 + .5), bev=0.002)
    wheel = disc(0.425, 0.062, 0.092, mat("wheel", color="#f0eee8", rough=0.25, coat=0.5), bev=0.007); wheel.modifiers.clear()
    cut_v, cut_f = [], []
    for k in range(10):
        a = math.radians(60 + 30 * k); v, f = drum((0.308 * math.cos(a), 0.308 * math.sin(a), 0), 0.068, 0.0, 0.2, 40); n = len(cut_v); cut_v += v; cut_f += [tuple(i + n for i in q) for q in f]
    cut = obj("cut", cut_v, cut_f); cut.parent = d; cut.hide_render = True; cut.display_type = "WIRE"
    bo = wheel.modifiers.new("h", "BOOLEAN"); bo.object = cut; bo.operation = "DIFFERENCE"; bo.solver = "EXACT"
    k = wheel.modifiers.new("b", "BEVEL"); k.width = 0.007; k.segments = 3; k.limit_method = "ANGLE"; k.angle_limit = 0.8; normals(wheel)
    disc(0.05, 0.03, 0.07, steel); disc(0.168, 0.088, 0.106, steel); disc(0.148, 0.100, 0.1085, mat("card", color="#fbfaf6", rough=0.6), bev=0.002)
    a = math.radians(-32); v, f = bar([(0.50, 0, 0.03), (0.475, 0, 0.115), (0.40, 0, 0.135), (0.27, 0, 0.128)], 0.055, 0.022); st = obj("stop", v, f, steel, smooth=True); st.parent = d; st.rotation_euler = (0, 0, a)
    # the receiver and its cord
    h = handset(m, dark); h.parent = root; e = lift
    h.location = (0.10 * e + 0.02 * sway, 0.50 - 0.10 * e, 1.005 + 1.25 * e); h.rotation_euler = (math.radians(-16 * min(1, e * 2)), math.radians(-15 * min(1, e * 1.6) + 4 * sway), math.radians(7 * min(1, e * 1.5)))
    bpy.context.view_layer.update(); foot = h.matrix_world @ Vector((-0.97, 0.0, -0.16)); out_ = (h.matrix_world.to_3x3() @ Vector((-0.55, 0, -0.85))).normalized()
    P0 = foot; P3 = Vector((-0.66, 0.66, 0.17)); low = max(0.075, 0.075 + 0.55 * max(0, e - 0.55))
    ctrl = [P0, P0 + out_ * (0.20 + 0.25 * e), Vector((-1.50 + 0.18 * e, 0.18, max(low, 0.10 + 0.42 * e))), Vector((-1.62 + 0.25 * e, -0.20, low)), Vector((-1.30 + 0.12 * e, -0.28, low)), Vector((-1.10, 0.22, low)), P3 + Vector((-0.22, 0.02, -0.07)), P3]
    pts = []
    for i in range(len(ctrl) - 1):  # a soft line through the points
        p0, p1, p2, p3 = ctrl[max(0, i - 1)], ctrl[i], ctrl[i + 1], ctrl[min(len(ctrl) - 1, i + 2)]
        for j in range(16):
            t = j / 16; pts.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    pts.append(ctrl[-1]); L = sum((b_ - a_).length for a_, b_ in zip(pts, pts[1:]))
    coil(pts, m, r=0.058, wire=0.0185, pitch=max(0.046, (L - 0.36) / 62), lead=0.18).parent = root
    return root


# ---------- a spirit level

def glass(name, color="#ffffff", ior=1.45, rough=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n, l = nt.nodes, nt.links; n.clear(); o = n.new("ShaderNodeOutputMaterial")
    g = n.new("ShaderNodeBsdfGlass"); g.inputs["Color"].default_value = srgb(color); g.inputs["IOR"].default_value = ior; g.inputs["Roughness"].default_value = rough
    t = n.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = srgb(color); lp = n.new("ShaderNodeLightPath"); mx = n.new("ShaderNodeMixShader")  # light goes through to what lies behind
    l.new(lp.outputs["Is Shadow Ray"], mx.inputs[0]); l.new(g.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0]); return m


def round_bar(name, length, r, m, z=0.0, n=48, cap=0.5):
    """A lying cylinder along x with rounded ends."""
    R = [(-length / 2 + r * cap * (1 - math.cos(a)), r * (1 - (1 - math.sin(a)) * min(1, cap * 2)) if cap else r) for a in [math.pi / 2 * k / 8 for k in range(9)]]
    sec = R + [(-x, q) for x, q in reversed(R)]
    rings = [[(x, max(q, 1e-4) * math.cos(2 * math.pi * i / n), z + max(q, 1e-4) * math.sin(2 * math.pi * i / n)) for i in range(n)] for x, q in sec]
    return loft(name, rings, m)


def level(bubble=0.0, long=4.4):
    """A level: brushed aluminium, black ends, a green vial. bubble: -1 to 1, 0 lies between the lines."""
    root = empty("level"); alu = mat("alu", color="#d6d7d9", rough=0.34, metal=1.0, bump=0.05, bump_scale=30); black = plastic("ends", "#17181b", 0.45, bump=0.05)
    H, D = 0.62, 0.34
    b = block("bar", long, D, H, alu, bevel=0.035, seg=5); b.parent = root; b.location.z = -H
    hole = obj("hole", *(lambda q: (q[0], q[1]))(prism([(-0.5, -0.47), (0.5, -0.47), (0.5, -0.15), (-0.5, -0.15)], -0.52, 0.52)))
    hole.parent = root; hole.hide_render = True
    b.modifiers.clear(); k = b.modifiers.new("h", "BOOLEAN"); k.object = hole; k.solver = "EXACT"; k = b.modifiers.new("b", "BEVEL"); k.width = 0.03; k.segments = 5; k.limit_method = "ANGLE"; k.angle_limit = 0.7; normals(b)
    for s in (-1, 1): e = block("end", 0.16, D + 0.03, H + 0.03, black, bevel=0.05, seg=5); e.parent = root; e.location = (s * (long / 2 + 0.02), 0, -H - 0.015)
    w = slab("back", 1.03, 0.31, 0.02, 0.01, mat("white", color="#fcfcf8", rough=0.6, emit="#ffffff", glow=0.55), bevel=0); w.parent = root; w.location = (0, 0.13, -0.31)
    z = -0.31; r = 0.125
    v = round_bar("vial", 0.98, r, glass("liquid", "#d4ee3c", 1.36), z); v.parent = root
    ring = mat("ring", color="#101010", rough=0.5)
    for s in (-1, 1):
        rr = [[(s * 0.150 + dx, (r + 0.0035) * math.cos(2 * math.pi * i / 64), z + (r + 0.0035) * math.sin(2 * math.pi * i / 64)) for i in range(64)] for dx in (-0.011, 0.011)]; o = loft("ring", rr, ring, False, False); o.parent = root; so = o.modifiers.new("t", "SOLIDIFY"); so.thickness = 0.004
    a = round_bar("bubble", 0.265, 0.064, glass("air", "#ffffff", 0.74), 0, cap=1.0); a.parent = root; a.location = (0.33 * bubble, 0, z + 0.050)
    for s in (-1, 1): c = round_bar("plug", 0.07, r + 0.03, black, z, cap=0.2); c.parent = root; c.location.x = s * 0.49
    return root


# ---------- a tear-off calendar

def sheet(name, w, h, m, shape, nx=18, ny=24, thick=0.0):
    """A leaf of paper. shape(u, v) gives its point in space; u from left 0 to right 1, v from the top 0 to the foot 1."""
    v = [shape(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]; k = nx + 1
    f = [(j * k + i, (j + 1) * k + i, (j + 1) * k + i + 1, j * k + i + 1) for j in range(ny) for i in range(nx)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); u = me.uv_layers.new(name="uv")
    for lp in me.loops: q = lp.vertex_index; u.data[lp.index].uv = ((q % k) / nx, 1 - (q // k) / ny)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    if thick: s = o.modifiers.new("t", "SOLIDIFY"); s.thickness = thick
    return o


CW, CH = 2.9, 2.15


def curl(p, w=CW, h=CH, r=0.55, lean=0.22):
    """The leaf lifts from its foot: p 0 lies flat, 1 is rolled up to the top. Wall at y = 0, we look from -y."""
    def at(u, v):
        x = (u - 0.5) * w; s = v * h; line = h * (1 - p * 1.15) + lean * (u - 0.5) * w * min(1, p * 3) ; d = s - line
        if d <= 0 or p <= 0: return (x, 0, -s)
        R = r * (1.15 - 0.45 * p); a = d / R
        if a < math.pi * 0.86: return (x, -R * (1 - math.cos(a)), -(line + R * math.sin(a)))
        a0 = math.pi * 0.86; e = d - a0 * R; return (x, -R * (1 - math.cos(a0)) - e * math.sin(a0), -(line + R * math.sin(a0)) - e * math.cos(a0))
    return at


def calendar(top="c-sunday", under="c-monday", p=0.0, band="#d9301c"):
    root = empty("calendar"); w, h = CW, CH; d = 0.30
    edge = mat("edge", color="#efeee9", rough=0.8, bump=0.0)
    n = edge.node_tree; wv = n.nodes.new("ShaderNodeTexWave"); wv.bands_direction = "Y"; wv.inputs["Scale"].default_value = 38; wv.inputs["Distortion"].default_value = 1.2; tc = n.nodes.new("ShaderNodeTexCoord"); n.links.new(tc.outputs["Object"], wv.inputs[0]); bp = n.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.5; bp.inputs["Distance"].default_value = 0.01; n.links.new(wv.outputs[1], bp.inputs["Height"]); b_ = next(q for q in n.nodes if q.type == "BSDF_PRINCIPLED"); n.links.new(bp.outputs[0], b_.inputs["Normal"])
    s = slab("stack", w, h, d, 0.02, edge, bevel=0.004); s.parent = root; s.location = (0, d / 2 + 0.006, -h / 2)
    u = sheet("under", w, h, paper("pu", T + under + ".png", thin=0.04), lambda a, b: ((a - .5) * w, 0, -b * h), 2, 2); u.parent = root
    if top: t = sheet("top", w, h, paper("pt", T + top + ".png"), curl(p), thick=0.006); t.parent = root; t.location.y = -0.008
    bd = slab("band", w + 0.06, 0.36, d + 0.07, 0.03, plastic("band", band, 0.25, bump=0.01, coat=0.5), bevel=0.02); bd.parent = root; bd.location = (0, d / 2 - 0.005, 0.10)
    steel = mat("steel", color="#dcdcdf", rough=0.18, metal=1.0)
    for x in (-0.95, 0.95): v, f = drum((0, 0, 0), 0.062, 0, 0.02, 40); o = obj("rivet", v, f, steel, smooth=True); k = o.modifiers.new("b", "BEVEL"); k.width = 0.012; k.segments = 4; normals(o); o.parent = root; o.rotation_euler = (math.radians(90), 0, 0); o.location = (x, -0.038, 0.10)
    return root


# ---------- see-through pictures of a thing and its shadow

def stage(w, h, samples=24, scale=100, exposure=0.05, wall=False, key=520, catcher=True, warm=0.55):
    """The light of all things of the film; the ground keeps only the shadows."""
    s = reset(exposure=exposure); hdri("apartment", warm, rot=70, sat=0.30, back="#f6f6f3")
    s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, scale
    s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.render.use_persistent_data = True; s.cycles.adaptive_threshold = 0.05; s.cycles.adaptive_min_samples = 6; s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 3; s.cycles.denoising_prefilter = "FAST"
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.render.image_settings.compression = 20
    g = mat("ground", color="#f4f3ef", rough=0.9, spec=0.0)
    if wall: f = obj("floor", [(-40, .42, -40), (40, .42, -40), (40, .42, 40), (-40, .42, 40)], [(0, 1, 2, 3)], g)
    else: f = obj("floor", [(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [(0, 1, 2, 3)], g)
    f.is_shadow_catcher = catcher
    if wall: area((-4.5, -5, 5), (0, 0, -1), 2.2, key * 1.2, "#fffaf2", sy=3); area((6, -5, 1), (0, 0, -1), 4, 80, "#eef3ff")
    else: area((-5, -3, 7), (0, 0, 0), 3.0, key, "#fffaf2", sy=4); area((6, -4, 4), (0, 0, .3), 4, 70, "#eef3ff")
    return s


def shoot(path, region=None):
    """region: left, top, right, bottom as parts of the picture, or the whole."""
    s = bpy.context.scene; t = time.time(); s.render.filepath = path
    if region: s.render.use_border = True; s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_y, s.render.border_max_x, s.render.border_min_y = region[0], 1 - region[1], region[2], 1 - region[3]
    else: s.render.use_border = False
    bpy.ops.render.render(write_still=True); return time.time() - t
