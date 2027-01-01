"""Mockups of our own, built and lit in Blender (Cycles): phone, laptop, bag, box, cup, cards, icon, rooms."""
import math, sys, time
import bpy
from mathutils import Vector

V = Vector


def reset(view="Khronos PBR Neutral", exposure=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.03
    s.cycles.max_bounces = 8
    s.cycles.diffuse_bounces = 4
    s.cycles.glossy_bounces = 4
    s.cycles.transmission_bounces = 8
    s.cycles.sample_clamp_indirect = 6
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.film_transparent = False
    try:
        s.view_settings.view_transform = view
    except TypeError as e:
        print("view", e)
    s.view_settings.exposure = exposure
    w = bpy.data.worlds.new("w")
    s.world = w
    return s


def srgb(h):
    """#rrggbb as linear light."""
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


def world(color, strength=1.0):
    w = bpy.context.scene.world
    w.use_nodes = True
    n = w.node_tree.nodes
    bg = next((x for x in n if x.type == "BACKGROUND"), None) or n.new("ShaderNodeBackground")
    out = next((x for x in n if x.type == "OUTPUT_WORLD"), None) or n.new("ShaderNodeOutputWorld")
    w.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[0].default_value = srgb(color) if isinstance(color, str) else color
    bg.inputs[1].default_value = strength


# ---------- surfaces

FRONT = {"on": False, "x": 0.0, "amp": 0.16, "k": 2.6, "ph": 0.0, "slope": 0.25}  # the wave that paints the objects


def _wave(nt):
    """1 where the wave has been, 0 before it, and how near the edge is."""
    n, l = nt.nodes, nt.links
    geo = n.new("ShaderNodeNewGeometry")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(geo.outputs["Position"], sep.inputs[0])

    def m(op, a, b=None, c=None):
        x = n.new("ShaderNodeMath"); x.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: l.new(v, x.inputs[i])
        return x.outputs[0]

    z, y = sep.outputs["Z"], sep.outputs["Y"]
    s1 = m("MULTIPLY", m("SINE", m("ADD", m("MULTIPLY", z, FRONT["k"]), FRONT["ph"])), FRONT["amp"])
    s2 = m("MULTIPLY", m("SINE", m("ADD", m("MULTIPLY", y, 1.7), m("MULTIPLY", z, 5.1))), FRONT["amp"] * 0.35)
    edge = m("ADD", m("ADD", FRONT["x"], s1), m("ADD", s2, m("MULTIPLY", z, FRONT["slope"])))
    d = m("SUBTRACT", edge, sep.outputs["X"])  # positive: painted
    mask = m("GREATER_THAN", d, 0.0)
    near = m("SUBTRACT", 1.0, m("MINIMUM", m("DIVIDE", m("ABSOLUTE", d), 0.035), 1.0))
    return mask, near


def principled(nt, color=None, rough=0.5, metal=0.0, coat=0.0, coat_rough=0.03, spec=0.5, trans=0.0, ior=1.5, emit=None, glow=0.0, sheen=0.0, sss=0.0, tex=None, bump=0.0, bump_scale=200.0, alpha=None, gain=1.0, own=0.0):
    n, l = nt.nodes, nt.links
    b = n.new("ShaderNodeBsdfPrincipled")
    i = b.inputs
    if tex:
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(tex, check_existing=True); t.interpolation = "Cubic"; t.extension = "EXTEND"
        if glow:
            l.new(t.outputs[0], i["Emission Color"]); i["Emission Strength"].default_value = glow
            i["Base Color"].default_value = (0.0, 0.0, 0.0, 1)
        else:
            if color is not None:  # a print with see-through parts lies on the colour of the thing
                mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs[6].default_value = srgb(color)
                l.new(t.outputs[0], mx.inputs[7]); l.new(t.outputs[1], mx.inputs[0]); l.new(mx.outputs[2], i["Base Color"])
            else:
                g = n.new("ShaderNodeMix"); g.data_type = "RGBA"; g.blend_type = "MULTIPLY"; g.inputs[0].default_value = 1.0; g.inputs[7].default_value = (gain, gain, gain, 1)
                l.new(t.outputs[0], g.inputs[6]); l.new(g.outputs[2], i["Base Color"])
                if own: l.new(t.outputs[0], i["Emission Color"]); i["Emission Strength"].default_value = own  # keeps the brand's blue true in bright light
    else:
        i["Base Color"].default_value = srgb(color or "#ffffff")
        if emit:
            i["Emission Color"].default_value = srgb(emit); i["Emission Strength"].default_value = glow
    i["Roughness"].default_value = rough; i["Metallic"].default_value = metal
    i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = coat_rough
    i["Specular IOR Level"].default_value = spec; i["IOR"].default_value = ior
    i["Transmission Weight"].default_value = trans; i["Sheen Weight"].default_value = sheen
    if sss:
        i["Subsurface Weight"].default_value = sss; i["Subsurface Radius"].default_value = (0.05, 0.05, 0.06)
    if bump:
        nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = bump_scale; nz.inputs["Detail"].default_value = 6
        tc = n.new("ShaderNodeTexCoord"); l.new(tc.outputs["Object"], nz.inputs["Vector"])
        bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.01
        l.new(nz.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], i["Normal"])
    return b


CLAY = dict(color="#f3f4f7", rough=0.62, spec=0.35)


def mat(name="m", clay=None, **kw):
    """A surface. When the wave is on, it is plain white before the wave and itself after it."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    b = principled(nt, **kw)
    if FRONT["on"]:
        c = principled(nt, **(clay or CLAY)); mask, near = _wave(nt)
        mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(mask, mx.inputs[0]); nt.links.new(c.outputs[0], mx.inputs[1]); nt.links.new(b.outputs[0], mx.inputs[2])
        e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = srgb("#4fb0ff")
        st = nt.nodes.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 7.0; nt.links.new(near, st.inputs[0]); nt.links.new(st.outputs[0], e.inputs[1])
        ad = nt.nodes.new("ShaderNodeAddShader"); nt.links.new(mx.outputs[0], ad.inputs[0]); nt.links.new(e.outputs[0], ad.inputs[1])
        nt.links.new(ad.outputs[0], out.inputs[0])
    else:
        nt.links.new(b.outputs[0], out.inputs[0])
    return m


# ---------- shapes

def obj(name, verts, faces, m=None, uv=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if uv:
        u = me.uv_layers.new(name="uv")
        for loop in me.loops: u.data[loop.index].uv = uv(me.vertices[loop.vertex_index].co)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return o


def outline(w, h, r, n=14, e=2.35):
    """A rounded box in the plane, its corners a little squarer than a quarter circle, as real devices have."""
    r = min(r, w / 2, h / 2); p = []
    for q in range(4):
        cx, cy = ((w / 2 - r), (h / 2 - r)) if q == 0 else ((-w / 2 + r), (h / 2 - r)) if q == 1 else ((-w / 2 + r), (-h / 2 + r)) if q == 2 else ((w / 2 - r), (-h / 2 + r))
        for i in range(n + 1):
            a = math.pi / 2 * (q + i / n); c, s = math.cos(a), math.sin(a)
            p.append((cx + r * math.copysign(abs(c) ** (2 / e), c), cy + r * math.copysign(abs(s) ** (2 / e), s)))
    return p


def slab(name, w, h, d, r, m, bevel=0.02, seg=5, n=14):
    """A rounded plate: it lies in x and z, its front looks to -y."""
    p = outline(w, h, r, n); k = len(p)
    v = [(x, -d / 2, z) for x, z in p] + [(x, d / 2, z) for x, z in p]
    f = [tuple(range(k)), tuple(reversed(range(k, 2 * k)))] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)]
    f = [tuple(reversed(q)) for q in f]
    o = obj(name, v, f, m, smooth=True)
    bpy.context.view_layer.objects.active = o
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg; b.limit_method = "ANGLE"; b.angle_limit = math.radians(40); b.harden_normals = False
    return normals(o)


def normals(o):
    w = o.modifiers.new("n", "WEIGHTED_NORMAL"); w.keep_sharp = False; w.weight = 60
    return o


def face(name, w, h, r, m, y=0.0, n=14, parent=None):
    """A thin rounded picture that looks to -y; the texture fills it."""
    p = outline(w, h, r, n)
    o = obj(name, [(x, y, z) for x, z in p], [tuple(reversed(range(len(p))))], m, uv=lambda c: (c.x / w + 0.5, c.z / h + 0.5))
    # the face must look at us
    if o.data.polygons[0].normal.y > 0:
        o.data.flip_normals()
    if parent: o.parent = parent
    return o


def block(name, w, d, h, m, bevel=0.02, seg=4):
    v = [(sx * w / 2, sy * d / 2, sz * h) for sz in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = obj(name, v, f, m, smooth=True)
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg
    return normals(o)


def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = (s, s, s)
    return o


def place(o, loc=None, rot=None, s=None, parent=None):
    if loc is not None: o.location = loc
    if rot is not None: o.rotation_euler = [math.radians(a) for a in rot]
    if s is not None: o.scale = (s, s, s)
    if parent: o.parent = parent
    return o


# ---------- light and camera

def area(loc, target, size, power, color="#ffffff", sy=None, spread=180, seen=False):
    l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.color = srgb(color)[:3]; l.shape = "RECTANGLE"; l.size = size; l.size_y = sy or size; l.spread = math.radians(spread)
    o = bpy.data.objects.new("a", l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (V(target) - V(loc)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = seen
    return o


def camera(loc, target, lens=60, fstop=None, focus=None, shift=(0, 0), roll=0):
    c = bpy.data.cameras.new("c"); c.lens = lens; c.sensor_width = 36; c.shift_x, c.shift_y = shift
    o = bpy.data.objects.new("c", c); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (V(target) - V(loc)).to_track_quat("-Z", "Y").to_euler()
    if roll: o.rotation_euler.rotate_axis("Z", math.radians(roll))
    if fstop:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (V(focus or target) - V(loc)).length
    bpy.context.scene.camera = o
    return o


def cyclorama(m, w=40, depth=14, height=14, r=3.0, y=4.0):
    """Floor that bends up into the wall: no edge behind the things."""
    n = 16; prof = [(-depth, 0.0), (y, 0.0)] + [(y + r * math.sin(a), r - r * math.cos(a)) for a in [math.pi / 2 * i / n for i in range(1, n + 1)]] + [(y + r, height)]
    v = [(sx * w / 2, p, q) for p, q in prof for sx in (-1, 1)]
    f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
    return obj("ground", v, f, m, smooth=True)


def render(path, w=1920, h=1080, samples=96, scale=100):
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, scale
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    try: s.cycles.denoiser = "OPENIMAGEDENOISE"
    except TypeError as e: print("no denoiser", e)
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = path
    t = time.time(); bpy.ops.render.render(write_still=True); print("rendered", path, round(time.time() - t, 1), "s", flush=True)


# ---------- mockups

def phone(tex, glow=1.0, frame="#c9cdd6", s=1.0, lit=True, clay_screen="#e9ebf1"):
    """1.46 high. Stands on its lower edge at the origin and looks to -y."""
    root = empty("phone"); w, h, d = 0.706 * s, 1.466 * s, 0.082 * s
    metal = mat("frame", color=frame, rough=0.28, metal=1.0)
    black = mat("glass", color="#050507", rough=0.06, coat=1.0, spec=0.6, clay=dict(color="#e6e8ee", rough=0.35, spec=0.5))
    b = slab("body", w, h, d, 0.118 * s, metal, bevel=0.022 * s, seg=6, n=20); b.location.z = h / 2; b.parent = root
    g = slab("front", w - 0.022 * s, h - 0.022 * s, 0.012 * s, 0.108 * s, black, bevel=0.005 * s, seg=3, n=20); g.location = (0, -d / 2 - 0.002 * s, h / 2); g.parent = root
    scr = mat("screen", tex=tex, glow=glow, rough=0.07, spec=0.35, clay=dict(color=clay_screen, rough=0.3, spec=0.5))
    f = face("screen", w - 0.060 * s, h - 0.060 * s, 0.090 * s, scr, y=-d / 2 - 0.0095 * s, n=20); f.location.z = h / 2; f.parent = root
    isl = mat("island", color="#000000", rough=0.1, coat=1.0, clay=dict(color="#dfe2ea", rough=0.3))
    i = face("island", 0.185 * s, 0.052 * s, 0.026 * s, isl, y=-d / 2 - 0.0103 * s); i.location.z = h - 0.095 * s; i.parent = root
    for k, (z0, hh) in enumerate(((1.02, 0.15), (0.84, 0.10), (0.72, 0.10))):
        q = block("key", 0.012 * s, 0.035 * s, hh * s, metal, bevel=0.005 * s); q.location = ((w / 2 + 0.003 * s) * (1 if k == 0 else -1), 0, z0 * s); q.parent = root
    return root


def laptop(tex, glow=1.0, body="#c6cad3", open_=108, s=1.0, keys="#1b1c20"):
    """3.1 wide; the base lies on the floor, its front edge to -y."""
    root = empty("laptop"); w, dp = 3.12 * s, 2.16 * s; t = 0.10 * s
    alu = mat("alu", color=body, rough=0.34, metal=1.0)
    blk = mat("blk", color="#070709", rough=0.12, coat=1.0, clay=dict(color="#e6e8ee", rough=0.35))
    ky = mat("keys", color=keys, rough=0.5, clay=dict(color="#e3e5ec", rough=0.55))
    well = mat("well", color="#9da2ad", rough=0.4, metal=1.0)
    b = slab("base", w, dp, t, 0.12 * s, alu, bevel=0.03 * s, seg=5); b.rotation_euler.x = math.radians(-90); b.location.z = t / 2; b.parent = root
    pad = face("pad", 1.10 * s, 0.68 * s, 0.05 * s, well, y=0); pad.rotation_euler.x = math.radians(-90); pad.location = (0, -0.62 * s, t + 0.002 * s); pad.parent = root
    bed = face("bed", 2.78 * s, 1.02 * s, 0.05 * s, blk, y=0); bed.rotation_euler.x = math.radians(-90); bed.location = (0, 0.40 * s, t + 0.0015 * s); bed.parent = root
    for r in range(6):
        n = (14, 14, 13, 12, 11, 9)[r]; x = -1.36 * s
        ww = [2.72 / n] * n
        if r == 5: ww = [0.19, 0.19, 0.19, 0.24, 1.02, 0.24, 0.19, 0.23, 0.23]
        for q in ww:
            k = block("k", q * s - 0.022 * s, (0.092 if r == 0 else 0.15) * s, 0.018 * s, ky, bevel=0.006 * s, seg=2)
            k.location = (x + q * s / 2, (0.845 - (0 if r == 0 else 0.055 + 0.172 * (r - 0.35))) * s, t + 0.001 * s); k.parent = root; x += q * s
    lid = empty("lid"); lid.parent = root; lid.location = (0, dp / 2 - 0.03 * s, t + 0.01 * s); lid.rotation_euler.x = math.radians(90 - open_) * -1
    L = slab("lid", w, 2.06 * s, 0.045 * s, 0.11 * s, alu, bevel=0.012 * s, seg=4); L.location = (0, 0, 1.03 * s); L.parent = lid
    g = slab("bezel", w - 0.03 * s, 2.03 * s, 0.01 * s, 0.10 * s, blk, bevel=0.003 * s, seg=2); g.location = (0, -0.024 * s, 1.03 * s); g.parent = lid
    scr = mat("lscreen", tex=tex, glow=glow, rough=0.09, spec=0.3, clay=dict(color="#e9ebf1", rough=0.3))
    f = face("lscr", w - 0.11 * s, (w - 0.11 * s) * 0.625, 0.045 * s, scr, y=-0.0305 * s); f.location.z = 1.045 * s; f.parent = lid
    return root


def bag(color, tex=None, s=1.0, rope="#ffffff", w=2.0, h=2.5, d=0.86):
    """A paper bag with rope handles; print on the front."""
    root = empty("bag"); w, h, d = w * s, h * s, d * s
    m = mat("paper", color=color, rough=0.55, spec=0.4, bump=0.12, bump_scale=90)
    inn = mat("inside", color=color, rough=0.7)
    z = [0, h]; t = 0.02 * s
    # walls with a gentle fold on the sides
    def sheet(name, pts, mm):
        return obj(name, pts, [(0, 1, 2, 3)], mm)
    fr = obj("bagf", [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, -d / 2 + 0.03 * s, h), (-w / 2, -d / 2 + 0.03 * s, h)], [(0, 1, 2, 3)], m)
    bk = obj("bagb", [(-w / 2, d / 2, 0), (w / 2, d / 2, 0), (w / 2, d / 2 - 0.03 * s, h), (-w / 2, d / 2 - 0.03 * s, h)], [(3, 2, 1, 0)], m)
    parts = [fr, bk]
    for sx in (-1, 1):
        x = sx * w / 2; fold = 0.10 * s * sx
        v = [(x, -d / 2, 0), (x, 0, 0), (x, d / 2, 0), (x, -d / 2 + 0.03 * s, h), (x - fold * 1.6, 0, h), (x, d / 2 - 0.03 * s, h), (x, 0, 0.42 * s)]
        f = [(0, 1, 6), (1, 2, 6), (0, 6, 3), (6, 2, 5), (6, 4, 3), (6, 5, 4)]
        parts.append(obj("bags", v, f, m))
    parts.append(obj("bagfloor", [(-w / 2, -d / 2, 0.004), (w / 2, -d / 2, 0.004), (w / 2, d / 2, 0.004), (-w / 2, d / 2, 0.004)], [(0, 1, 2, 3)], m))
    for o in parts:
        o.parent = root
        so = o.modifiers.new("t", "SOLIDIFY"); so.thickness = t * 0.6; so.offset = 0
    if tex:
        pm = mat("print", tex=tex, color=color, rough=0.5, spec=0.4)
        q = obj("print", [(-w / 2, -d / 2 - 0.008 * s, 0.0), (w / 2, -d / 2 - 0.008 * s, 0.0), (w / 2, -d / 2 + 0.022 * s, h), (-w / 2, -d / 2 + 0.022 * s, h)], [(0, 1, 2, 3)], pm, uv=lambda c: (c.x / w + 0.5, c.z / h)); q.parent = root
    rm = mat("rope", color=rope, rough=0.8)
    for sy, back in ((-1, 0), (1, 0.0)):
        cu = bpy.data.curves.new("rope", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.022 * s; cu.bevel_resolution = 4
        sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2); y = sy * (d / 2 - 0.03 * s)
        for bp, (x, yy, zz) in zip(sp.bezier_points, ((-0.36 * s, y, h - 0.16 * s), (0, y - 0.06 * s * sy, h + 0.62 * s), (0.36 * s, y, h - 0.16 * s))):
            bp.co = (x, yy - 0.02 * s, zz); bp.handle_left_type = bp.handle_right_type = "AUTO"
        o = bpy.data.objects.new("rope", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(rm); o.parent = root
    return root


def box(w, d, h, color, front=None, top=None, s=1.0, bevel=0.018):
    """A rigid gift box with a lid."""
    root = empty("box"); w, d, h = w * s, d * s, h * s
    m = mat("board", color=color, rough=0.5, spec=0.4, bump=0.05, bump_scale=140)
    b = block("bottom", w, d, h * 0.66, m, bevel=bevel * s); b.parent = root
    l = block("lid", w + 0.05 * s, d + 0.05 * s, h * 0.36, m, bevel=bevel * s); l.location.z = h * 0.66; l.parent = root
    for tex, kind in ((front, "f"), (top, "t")):
        if not tex: continue
        pm = mat("print", tex=tex, color=color, rough=0.45, spec=0.4)
        if kind == "f":
            q = face("print", w * 0.98, h * 0.64, 0.01, pm); q.location = (0, -d / 2 - 0.004 * s, h * 0.33)
        else:
            q = face("print", w * 0.98, d * 0.98, 0.01, pm); q.rotation_euler.x = math.radians(-90); q.location = (0, 0, h * 1.02 + 0.003 * s)
        q.parent = root
    return root


def cup(color, tex=None, lid="#ffffff", s=1.0):
    """A paper cup with a lid. The print wraps the front."""
    root = empty("cup"); n = 72; r0, r1, h = 0.30 * s, 0.42 * s, 1.18 * s
    m = mat("cup", color=color, rough=0.5, spec=0.4, tex=tex)
    v, f = [], []
    for i in range(n):
        a = 2 * math.pi * i / n; v += [(r0 * math.cos(a), r0 * math.sin(a), 0.03 * s), (r1 * math.cos(a), r1 * math.sin(a), h)]
    f = [(2 * i, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1, 2 * i + 1) for i in range(n)]
    def uv(c):
        a = math.atan2(c.y, c.x); return ((a + math.pi / 2) / (math.pi * 0.9) + 0.5 if -math.pi * 0.96 < a + math.pi / 2 < math.pi * 0.96 else 1.4, (c.z - 0.03 * s) / (h - 0.03 * s))
    o = obj("cup", v, f, m, uv=uv, smooth=True); o.parent = root
    lm = mat("lid", color=lid, rough=0.35, spec=0.5)
    prof = [(0.0, h + 0.10 * s), (r1 * 0.80, h + 0.10 * s), (r1 * 0.86, h + 0.125 * s), (r1 * 0.93, h + 0.12 * s), (r1 * 0.96, h + 0.05 * s), (r1 * 1.045, h + 0.035 * s), (r1 * 1.06, h - 0.005 * s), (r1 * 1.045, h - 0.05 * s), (r1 * 1.0, h - 0.05 * s)]
    v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(prof) - 1) for i in range(n)]
    L = obj("cuplid", v, [tuple(reversed(q)) for q in f], lm, smooth=True); L.parent = root
    return root


def cards(color, tex=None, n=14, s=1.0, edge="#ffffff"):
    """A stack of business cards lying flat; the print looks up."""
    root = empty("cards"); w, h, t = 0.9 * s, 0.55 * s, 0.014 * s
    import random
    rnd = random.Random(4); em = mat("edge", color=edge, rough=0.6); tm = mat("top", color=color, rough=0.45, tex=tex)
    for k in range(n):
        c = slab("card", w, h, t * 0.9, 0.03 * s, em if k < n - 1 else mat("topbody", color=color, rough=0.45), bevel=0.0015 * s, seg=1, n=5); c.rotation_euler = (math.radians(-90), 0, math.radians(rnd.uniform(-1.6, 1.6)) if k < n - 1 else 0); c.location = (rnd.uniform(-0.008, 0.008) * s, rnd.uniform(-0.008, 0.008) * s, t * (k + 0.5)); c.parent = root
    q = face("cardprint", w * 0.995, h * 0.995, 0.03 * s, tm); q.rotation_euler.x = math.radians(-90); q.location.z = t * n + 0.0008 * s; q.parent = root
    return root


# ---------- real light from a photographed place (CC0, Poly Haven through @pmndrs/assets)

def hdri(name, strength=1.0, rot=0.0, tint=None, seen=False, back="#ffffff", back_strength=1.0, sat=1.0):
    """Light and reflections come from a photographed place; the camera itself sees a plain ground unless seen=True."""
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; n, l = nt.nodes, nt.links; n.clear()
    out = n.new("ShaderNodeOutputWorld"); env = n.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(__file__.rsplit("/", 1)[0] + f"/hdri/{name}.exr", check_existing=True); env.interpolation = "Cubic"
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, 0, math.radians(rot))
    l.new(tc.outputs["Generated"], mp.inputs[0]); l.new(mp.outputs[0], env.inputs[0])
    a = n.new("ShaderNodeBackground"); a.inputs[1].default_value = strength; col = env.outputs[0]
    if sat != 1.0:
        hs = n.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = sat; l.new(col, hs.inputs["Color"]); col = hs.outputs[0]
    if tint:
        mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0; mx.inputs[7].default_value = srgb(tint); l.new(col, mx.inputs[6]); col = mx.outputs[2]
    l.new(col, a.inputs[0])
    if seen:
        l.new(a.outputs[0], out.inputs[0]); return
    b = n.new("ShaderNodeBackground"); b.inputs[0].default_value = srgb(back); b.inputs[1].default_value = back_strength
    lp = n.new("ShaderNodeLightPath"); m = n.new("ShaderNodeMixShader"); l.new(lp.outputs["Is Camera Ray"], m.inputs[0]); l.new(a.outputs[0], m.inputs[1]); l.new(b.outputs[0], m.inputs[2]); l.new(m.outputs[0], out.inputs[0])


def sun(rot, power, angle=1.5, color="#fff6ea"):
    d = bpy.data.lights.new("sun", "SUN"); d.energy = power; d.angle = math.radians(angle); d.color = srgb(color)[:3]
    o = bpy.data.objects.new("sun", d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]
    return o


def letters(file, width, m, depth=0.05, bevel=0.006):
    """Our own type as solid letters: they stand in x and z, look to -y, centred on their own middle."""
    import json
    d = json.load(open(file)); k = width / d["width"]
    cu = bpy.data.curves.new("letters", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = depth / 2; cu.bevel_depth = bevel; cu.bevel_resolution = 2
    for pts in d["lines"]:
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for p, (x, y) in zip(sp.points, pts): p.co = (x * k, y * k, 0, 1)
    o = bpy.data.objects.new("letters", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); o.rotation_euler = (math.radians(90), 0, 0)
    return o
