"""Bibliothèque d'objets 3D de la ferme (Blender 5.x, module bpy).
Unités : mètres. Avant d'un animal ou d'un engin : +X. Haut : +Z."""
import bpy, bmesh, math, random
from mathutils import Vector as V, Matrix, noise

R = random.Random(7)
MATS = {}

# ---------------------------------------------------------------- scène
def reset(samples=80, w=1600, h=900):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); R.seed(7)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; c = s.cycles
    c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.max_bounces = 6; c.transparent_max_bounces = 6
    c.diffuse_bounces = 3; c.glossy_bounces = 3
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.use_persistent_data = False
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - High Contrast'; s.view_settings.exposure = -.35
    s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 93
    return s

def light(elev=38, azim=-50, sun=4.2, sky=.32, col=(1, .93, .82), haze=1.0, angle=1.5):
    s = bpy.context.scene
    w = bpy.data.worlds.new('ciel'); s.world = w
    w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
    out = nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld')
    t = nt.nodes.new('ShaderNodeTexSky'); t.sky_type = 'MULTIPLE_SCATTERING'
    t.sun_disc = False; t.sun_elevation = math.radians(elev); t.sun_rotation = math.radians(azim + 180)
    t.aerosol_density = haze
    nt.links.new(t.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[1].default_value = sky
    l = bpy.data.lights.new('soleil', 'SUN'); l.energy = sun; l.color = col; l.angle = math.radians(angle)
    o = add(l, 'soleil')
    e, a = math.radians(elev), math.radians(azim)
    d = V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))   # azim 0 = dans le dos de la caméra
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()

def camera(pos, target, lens=50, fstop=None):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.clip_end = 2000
    o = add(c, 'cam'); o.location = pos
    o.rotation_euler = (V(target) - V(pos)).to_track_quat('-Z', 'Y').to_euler()
    if fstop:
        c.dof.use_dof = True; c.dof.focus_distance = (V(target) - V(pos)).length; c.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o
    return o

def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)

def add(data, name='o', loc=(0, 0, 0), rot=0, scale=1, parent=None):
    o = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (0, 0, rot)
    o.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    if parent: o.parent = parent
    return o

# ---------------------------------------------------------------- matières
def mat(name, col, rough=.7, col2=None, nscale=5, bump=0, bscale=None, metal=0, spec=.4, rnd=0,
        trans=0, coat=0, kind='noise', sss=0, coords='Object'):
    """Couleur unie ou mélange bruité de deux couleurs, relief, variation aléatoire par instance."""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, L = m.node_tree.nodes, m.node_tree.links
    b = n.get('Principled BSDF')
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Coat Weight'].default_value = coat
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.03, .015, .01)
        b.inputs['Subsurface Scale'].default_value = 1
    tc = n.new('ShaderNodeTexCoord')
    src = None
    if col2 or bump:
        if kind == 'noise':
            t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = nscale; t.inputs['Detail'].default_value = 6
        else:
            t = n.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = nscale
            t.inputs['Distortion'].default_value = 3; t.inputs['Detail'].default_value = 3
            t.bands_direction = kind
        L.new(tc.outputs[coords], t.inputs['Vector']); fac = t.outputs['Fac']
    if col2:
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
        r.color_ramp.elements[0].color = (*col, 1); r.color_ramp.elements[1].color = (*col2, 1)
        L.new(fac, r.inputs[0]); src = r.outputs[0]
    if rnd:
        oi = n.new('ShaderNodeObjectInfo'); h = n.new('ShaderNodeHueSaturation')
        mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = 1 - rnd; mr.inputs[4].default_value = 1 + rnd
        mh = n.new('ShaderNodeMapRange'); mh.inputs[3].default_value = .5 - rnd * .06; mh.inputs[4].default_value = .5 + rnd * .06
        L.new(oi.outputs['Random'], mr.inputs[0]); L.new(mr.outputs[0], h.inputs['Value'])
        L.new(oi.outputs['Random'], mh.inputs[0]); L.new(mh.outputs[0], h.inputs['Hue'])
        if src: L.new(src, h.inputs['Color'])
        else: h.inputs['Color'].default_value = (*col, 1)
        src = h.outputs[0]
    if src: L.new(src, b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*col, 1)
    if bump:
        bt = t
        if bscale:
            bt = n.new('ShaderNodeTexNoise'); bt.inputs['Scale'].default_value = bscale; bt.inputs['Detail'].default_value = 6
            L.new(tc.outputs[coords], bt.inputs['Vector'])
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = min(1, bump); bp.inputs['Distance'].default_value = .05
        L.new(bt.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if trans:   # feuillage : un peu de lumière traverse
        tr = n.new('ShaderNodeBsdfTranslucent'); mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = trans
        if src: L.new(src, tr.inputs[0])
        else: tr.inputs[0].default_value = (*col, 1)
        L.new(b.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], n.get('Material Output').inputs[0])
    MATS[name] = m
    return m

def glass():
    return mat('vitre', (.10, .16, .2), .06, spec=.9, coat=.6)

# ---------------------------------------------------------------- maillages
class M:
    """Petit constructeur de maillage multi-matières."""
    def __init__(s): s.v = []; s.f = []; s.mi = []; s.mats = []; s.smooth = []
    def idx(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def raw(s, vs, fs, m, smooth=False, T=None):
        k = len(s.v); i = s.idx(m)
        s.v += [tuple(T @ V(p)) if T else tuple(p) for p in vs]
        for f in fs: s.f.append([k + a for a in f]); s.mi.append(i); s.smooth.append(smooth)
        return s
    def box(s, c, d, m, rz=0, T=None, ry=0, rx=0):
        x, y, z = [a / 2 for a in d]
        vs = [(a, b, e) for a in (-x, x) for b in (-y, y) for e in (-z, z)]
        fs = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        t = Matrix.Translation(c) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X')
        return s.raw(vs, fs, m, False, (T @ t) if T else t)
    def tube(s, pts, rad, m, n=10, caps=True, T=None):
        """Tube le long de points ; rad : nombre ou liste."""
        pts = [V(p) for p in pts]
        if isinstance(rad, (int, float)): rad = [rad] * len(pts)
        vs, fs = [], []
        up = V((0, 0, 1))
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            if i == 0: a = d.orthogonal().normalized()
            else: a = (a - d * a.dot(d)).normalized()
            b = d.cross(a)
            vs += [p + (a * math.cos(t) + b * math.sin(t)) * rad[i] for t in [2 * math.pi * k / n for k in range(n)]]
        for i in range(len(pts) - 1):
            for k in range(n): fs.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
        s.raw(vs, fs, m, True, T)
        if caps:
            s.raw(vs[:n], [tuple(reversed(range(n)))], m, False, T); s.raw(vs[-n:], [tuple(range(n))], m, False, T)
        return s
    def lathe(s, prof, m, n=24, T=None, ribs=0, depth=0):
        """Profil (rayon, z) tourné autour de Z ; ribs : côtes (citrouille)."""
        vs, fs = [], []
        for r, z in prof:
            for k in range(n):
                t = 2 * math.pi * k / n; q = r * (1 - depth * abs(math.cos(t * ribs / 2)) ** 6) if ribs else r
                vs.append((q * math.cos(t), q * math.sin(t), z))
        for i in range(len(prof) - 1):
            for k in range(n): fs.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
        return s.raw(vs, fs, m, True, T)
    def ball(s, c, r, m, n=20, sc=(1, 1, 1), T=None):
        k = max(6, n // 2)
        t = Matrix.Translation(c) @ Matrix.Diagonal((*sc, 1))
        return s.lathe([(max(1e-4, r * math.sin(math.pi * i / k)), -r * math.cos(math.pi * i / k)) for i in range(k + 1)], m, n, (T @ t) if T else t)
    def mesh(s, name='m'):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f)
        for m in s.mats: me.materials.append(m)
        me.polygons.foreach_set('material_index', s.mi); me.polygons.foreach_set('use_smooth', s.smooth)
        me.update(); return me
    def obj(s, name='o', loc=(0, 0, 0), rot=0, scale=1, bevel=0, parent=None):
        o = add(s.mesh(name), name, loc, rot, scale, parent)
        if bevel:
            b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
            b.harden_normals = False
        return o

def organic(caps, m, name='corps', voxel=.02, smooth=6, subs=8):
    """Corps vivant : capsules (p0,r0,p1,r1[,aplati_y]) fusionnées par voxels puis lissées."""
    b = M()
    for c in caps:
        p0, r0, p1, r1 = V(c[0]), c[1], V(c[2]), c[3]; sy = c[4] if len(c) > 4 else 1
        for i in range(subs + 1):
            t = i / subs; p = p0.lerp(p1, t); b.ball(p, r0 + (r1 - r0) * t, m, 20, (1, sy, 1))
    o = b.obj(name)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5
    return apply(o)

def curve(pts, k=4):
    """Lisse une ligne brisée (Catmull-Rom)."""
    p = [V(q) for q in pts]; p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        for j in range(k):
            t = j / k; a, b, c, d = p[i - 1:i + 3]
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [p[-2]]

def fur(o, length=.02, n=9000, kids=28, comb=(-.012, 0, -.012)):
    """Poil court sur la première matière de l'objet (gros plans seulement)."""
    g = o.vertex_groups.new(name='poil'); ids = {i for p in o.data.polygons if p.material_index == 0 for i in p.vertices}
    g.add(list(ids), 1, 'REPLACE')
    ps = o.modifiers.new('poil', 'PARTICLE_SYSTEM').particle_system; q = ps.settings; q.type = 'HAIR'; q.count = n; q.hair_length = length
    ps.vertex_group_density = 'poil'; q.child_type = 'INTERPOLATED'; q.rendered_child_count = kids; q.child_percent = 1
    q.object_align_factor = comb; q.root_radius = .10; q.tip_radius = .02; q.radius_scale = .01; q.material = 1; q.use_advanced_hair = True
    q.roughness_2 = .004; q.hair_step = 3; q.render_step = 3; q.length_random = .4

def corn(epis=2, sec=False):
    """sec : maïs mûr, feuilles jaunies."""
    m = mat('mais', (.07, .22, .03), .5, (.14, .34, .05), 5, trans=.3, rnd=.2) if not sec else mat('mais_sec', (.44, .34, .12), .7, (.62, .50, .22), 5, trans=.3, rnd=.2); y = mat('panicule', (.62, .47, .16), .7); e = mat('epi_mais', (.75, .47, .05), .45, (.88, .62, .12), 60, .4); b = M()
    b.tube([(0, 0, 0), (.01, 0, .6), (0, .01, 1.25)], [.02, .016, .008], m, 8)
    for i in range(9):
        a = i * math.pi + R.uniform(-.5, .5); z = .12 + i * .115; L = R.uniform(.38, .52); d = V((math.cos(a), math.sin(a), 0)); w = V((-d.y, d.x, 0)); vs = []
        for k in range(8):
            f = k / 7; c = d * L * f + V((0, 0, z + L * (.95 * f - 1.35 * f * f))); q = .036 * math.sin(math.pi * min(1, .15 + f * .85)) ** .6 + .002
            vs += [c - w * q + V((0, 0, q * .5)), c, c + w * q + V((0, 0, q * .5))]
        b.raw(vs, [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(7) for j in (0, 1)], m, True)
    for i in range(9): a = R.uniform(0, 6.28); b.tube([(0, 0, 1.22), (math.cos(a) * .05, math.sin(a) * .05, 1.36), (math.cos(a) * .11, math.sin(a) * .11, 1.42)], [.004, .006, .002], y, 5, False)
    for z, a in ((.55, .4), (.72, 3.4))[:epis]:
        d = V((math.cos(a) * .35, math.sin(a) * .35, 1)).normalized(); p = V((0, 0, z)); b.tube([p, p + d * .05, p + d * .15, p + d * .21], [.012, .03, .026, .006], e, 12); b.tube([p, p + d * .05, p + d * .10], [.014, .034, .031], m, 12, False)
    return b.mesh('mais')

def apply(o):
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    return o

def join(objs, name):
    """Fusionne plusieurs objets en un seul maillage (repère monde)."""
    bpy.context.view_layer.update()
    bm = bmesh.new(); mats = []
    for o in objs:
        me = o.data.copy(); me.transform(o.matrix_world)
        remap = []
        for m in me.materials:
            if m not in mats: mats.append(m)
            remap.append(mats.index(m))
        for p in me.polygons: p.material_index = remap[p.material_index] if remap else 0
        bm.from_mesh(me)
    out = bpy.data.meshes.new(name); bm.to_mesh(out); bm.free()
    for m in mats: out.materials.append(m)
    for o in objs: bpy.data.objects.remove(o)
    return out

def scatter(child_mesh, pts, name='semis', tilt=0):
    """Instancie un maillage sur des points (x,y,z,échelle[,rot]). Très léger en mémoire."""
    vs, fs = [], []
    for p in pts:
        x, y, z, s = p[:4]; a = p[4] if len(p) > 4 else R.uniform(0, 6.283)
        # triangle équilatéral d'aire s² : l'instance prend l'échelle s
        r = s * math.sqrt(4 / (3 * math.sqrt(3)))
        n = Matrix.Rotation(R.uniform(-tilt, tilt), 3, 'X') @ Matrix.Rotation(R.uniform(-tilt, tilt), 3, 'Y') if tilt else Matrix.Identity(3)
        k = len(vs)
        for i in range(3):
            t = a + i * 2 * math.pi / 3
            vs.append(V((x, y, z)) + n @ V((r * math.cos(t), r * math.sin(t), 0)))
        fs.append((k, k + 1, k + 2))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
    p = add(me, name); p.instance_type = 'FACES'; p.use_instance_faces_scale = True
    p.show_instancer_for_render = False
    add(child_mesh, name + '_c', parent=p)
    return p

# ---------------------------------------------------------------- végétation
def tuft(m, n=22, h=1, w=.035, spread=.35, lean=.45, seg=3):
    b = M()
    for _ in range(n):
        a = R.uniform(0, 6.283); d = R.uniform(0, spread); x, y = d * math.cos(a), d * math.sin(a)
        t = R.uniform(0, 6.283); L = h * R.uniform(.55, 1); le = R.uniform(.1, lean); px, py = -math.sin(t), math.cos(t)
        vs, fs = [], []
        for i in range(seg + 1):
            q = i / seg; o = le * L * q * q; ww = w * (1 - q) ** .7 + .002
            cx, cy, cz = x + math.cos(t) * o, y + math.sin(t) * o, L * q * (1 - .15 * q * le)
            vs += [(cx - px * ww, cy - py * ww, cz), (cx + px * ww, cy + py * ww, cz)]
        for i in range(seg): fs.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        b.raw(vs, fs, m, True)
    return b.mesh('touffe')

def wheat(mst, mear, n=9):
    b = M()
    for _ in range(n):
        x, y = R.uniform(-.3, .3), R.uniform(-.3, .3); t = R.uniform(0, 6.283); le = R.uniform(.05, .22); h = R.uniform(.8, 1)
        f = lambda q: V((x + math.cos(t) * le * q * q, y + math.sin(t) * le * q * q, h * q))
        b.tube([f(0), f(.45), f(.82)], .009, mst, 4, False)
        b.tube([f(.8), f(.86), f(.95), f(1.03)], [.012, .034, .03, .004], mear, 5, False)
        for q in (.3, .5):
            p = f(q); a = R.uniform(0, 6.283); d = V((math.cos(a), math.sin(a), 0)); s = V((-d.y, d.x, 0)) * .014
            b.raw([p - s, p + s, p + d * .13 + V((0, 0, .12)) + s, p + d * .13 + V((0, 0, .12)) - s, p + d * .27 + V((0, 0, .02))],
                  [(0, 1, 2, 3), (3, 2, 4)], mst, True)
    return b.mesh('ble')

def leaf_ball(b, c, r, n, m, size=.16, sq=.8):
    for _ in range(n):
        d = V((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); q = r * R.uniform(.72, 1.06)
        p = V(c) + V((d.x * q, d.y * q, d.z * q * sq))
        nrm = (d + V((R.uniform(-.7, .7), R.uniform(-.7, .7), R.uniform(-.2, .9)))).normalized()
        a = nrm.orthogonal().normalized(); a.rotate(Matrix.Rotation(R.uniform(0, 6.28), 3, nrm)); e = nrm.cross(a); s = size * R.uniform(.6, 1.2)
        b.raw([p - a * s, p + e * s * .5, p + a * s, p - e * s * .5], [(0, 1, 2, 3)], m, False)

def tree(mleaf, h=7, leaves=5200, bare=False, fruit=None, size=.17, seed=1):
    rr = random.Random(seed); b = M(); bark = mat('ecorce', (.13, .085, .055), .9, (.24, .17, .12), 9, .8)
    tips = []
    def br(p, d, L, r, k):
        pts = [p]; dd = d
        for i in range(3):
            dd = (dd + V((rr.uniform(-.16, .16), rr.uniform(-.16, .16), rr.uniform(-.02, .12)))).normalized(); pts.append(pts[-1] + dd * L / 3)
        b.tube(pts, [r, r * .88, r * .76, r * .62], bark, 8 if k < 2 else 5, False)
        if k >= (4 if bare else 3): tips.append(pts[-1]); return
        for i in range(3 if k else 5):
            a = 2 * math.pi * (i + rr.random() * .6) / (3 if k else 5); sp = rr.uniform(.5, .85)
            o = dd.orthogonal().normalized(); o.rotate(Matrix.Rotation(a, 3, dd))
            br(pts[-1] if i else pts[2], (dd * (1 - sp * .45) + o * sp).normalized(), L * rr.uniform(.6, .76), r * .55, k + 1)
    br(V((0, 0, -.1)), V((0, 0, 1)), h * .34, h * .032, 0)
    if not bare:
        k = max(1, leaves // len(tips))
        for t in tips: leaf_ball(b, t, h * .125, k, mleaf, size)
        if fruit:
            for t in tips:
                for _ in range(2):
                    d = V((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1))).normalized() * h * .13; b.ball(t + d, .085, fruit, 8)
    return b.mesh('arbre')

def bush(m, r=.6, n=900, size=.09):
    b = M(); leaf_ball(b, (0, 0, r * .55), r, n, m, size, .85); return b.mesh('buisson')

# ---------------------------------------------------------------- animaux
def eye(b, p, r, side):
    blk = mat('oeil', (.012, .008, .006), .04, spec=1, coat=1); hi = mat('paupiere', (.05, .035, .03), .6)
    b.ball(p, r, blk, 16); b.ball((p[0] - r * .1, p[1] - side * r * .25, p[2] + r * .1), r * 1.12, hi, 16)

# ---------------------------------------------------------------- engins
def wheel(b, c, r, w, rim, lugs=20):
    tyre = mat('pneu', (.018, .018, .02), .85, (.035, .03, .026), 12, .3)
    T = Matrix.Translation(c) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    b.lathe([(r * .56, -w / 2), (r * .8, -w * .52), (r * .93, -w * .46), (r * .96, -w * .2), (r * .96, w * .2), (r * .93, w * .46), (r * .8, w * .52), (r * .56, w / 2)], tyre, 48, T)
    b.lathe([(r * .57, -w * .47), (r * .52, -w * .3), (r * .3, -w * .16), (r * .16, -w * .3), (.001, -w * .3)], rim, 32, T)
    b.lathe([(r * .57, w * .47), (r * .52, w * .3), (r * .3, w * .16), (r * .16, w * .3), (.001, w * .3)], rim, 32, T)
    for i in range(lugs):
        for s in (-1, 1):
            a = 2 * math.pi * (i + (.5 if s > 0 else 0)) / lugs
            t = T @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((r * .965, 0, s * w * .22)) @ Matrix.Rotation(s * .55, 4, 'X')
            b.box((0, 0, 0), (r * .075, r * .075, w * .52), tyre, T=t)

def _merge(b, w, name):
    o = b.obj(bevel=.018); apply(o); return join([o, w.obj()], name)

def plough():
    bl = mat('outil_bleu', (.02, .09, .32), .35, coat=.5); st = mat('acier', (.55, .54, .52), .28, metal=1); b = M()
    b.box((-1.55, 0, .75), (.5, .12, .12), bl); b.box((-2.7, .0, .8), (2.4, .14, .14), bl, rz=.42)
    for i in range(4):
        x, y = -1.85 - i * .55, .40 - i * .25; b.box((x, y, .5), (.1, .06, .62), bl)
        vs = []; 
        for k in range(6):
            t = k / 5; vs += [(x + .28 - t * .5, y + .05 - .33 * t ** 1.5, .02 + .02 * t), (x + .2 - t * .55, y + .05 - .42 * t ** 1.3, .42 - .02 * t)]
        b.raw(vs, [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(5)], st, True)
    w = M(); wheel(w, (-3.7, -.75, .3), .3, .16, st, 12); b.box((-3.7, -.62, .55), (.08, .08, .55), bl)
    return _merge(b, w, 'charrue')

def seeder():
    g = mat('outil_vert', (.03, .22, .06), .35, coat=.5); y = mat('jaune', (.8, .48, .03), .35, coat=.4); st = mat('acier', (.55, .54, .52), .28, metal=1); b = M(); w = M()
    b.box((-1.5, 0, .7), (.6, .1, .1), g); b.box((-2.1, 0, .6), (.12, 2.9, .12), g)
    vs = [(-2.45, -1.45, 1.35), (-1.75, -1.45, 1.35), (-1.95, -1.45, .75), (-2.25, -1.45, .75)]; vs += [(x, 1.45, z) for x, _, z in vs]
    b.raw(vs, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], g); b.box((-2.1, 0, 1.38), (.76, 2.96, .06), y)
    for i in range(11):
        q = -1.35 + i * .27; b.tube([(-2.1, q, .75), (-2.25, q, .4), (-2.35, q, .1)], .025, mat('tuyau', (.03, .03, .03), .5), 8)
        w.lathe([(.001, -.012), (.16, -.004), (.16, .004), (.001, .012)], st, 20, Matrix.Translation((-2.4, q + .04, .15)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    for s in (-1, 1): wheel(w, (-2.1, s * 1.62, .42), .42, .2, y, 14)
    return _merge(b, w, 'semoir')

def tanker():
    bl = mat('cuve', (.62, .68, .70), .25, metal=.7, coat=.3); fr = mat('outil_bleu', (.02, .09, .32), .35, coat=.5); b = M(); w = M(); st = mat('acier', (.55, .54, .52), .28, metal=1)
    T = Matrix.Translation((-3.2, 0, 1.35)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    w.lathe([(.001, -1.35), (.35, -1.32), (.6, -1.2), (.68, -1.0), (.68, 1.0), (.6, 1.2), (.35, 1.32), (.001, 1.35)], bl, 36, T)
    for x in (-.8, 0, .8): w.lathe([(.685, x - .05), (.705, x - .05), (.705, x + .05), (.685, x + .05)], fr, 36, T)
    b.box((-2.9, 0, .62), (3.2, .4, .12), fr); b.box((-4.75, 0, .9), (.1, 4.6, .08), fr); b.box((-4.68, 0, .75), (.1, .1, .5), fr)
    for i in range(10): b.tube([(-4.75, -2.2 + i * .49, .88), (-4.8, -2.2 + i * .49, .74)], [.025, .035], st, 8)
    for s in (-1, 1): wheel(w, (-3.3, s * .85, .55), .55, .34, mat('jante', (.78, .74, .62), .35), 18)
    return _merge(b, w, 'citerne')

# ---------------------------------------------------------------- bâtiments et mobilier
def planks(name, col, col2, w=.18):
    """Bardage bois : planches verticales régulières + veinage."""
    if name in MATS: return MATS[name]
    m = mat(name, col, .8, col2, 3); n, L = m.node_tree.nodes, m.node_tree.links; b = n.get('Principled BSDF')
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(sp.outputs[0], ad.inputs[0]); L.new(sp.outputs[1], ad.inputs[1])
    pp = n.new('ShaderNodeMath'); pp.operation = 'PINGPONG'; pp.inputs[1].default_value = w / 2; L.new(ad.outputs[0], pp.inputs[0])
    mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = .014; L.new(pp.outputs[0], mr.inputs[0])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .03
    L.new(mr.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    src = b.inputs['Base Color'].links[0].from_socket; mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
    m2 = n.new('ShaderNodeMapRange'); m2.inputs[2].default_value = .012; m2.inputs[3].default_value = .35; L.new(pp.outputs[0], m2.inputs[0])
    L.new(src, mx.inputs[6]); L.new(m2.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color'])
    return m

def tiles(b, x0, x1, y0, z0, y1, z1, m, step=.42, T=None):
    """Pan de toit en rangées de tuiles qui se chevauchent."""
    L = math.hypot(y1 - y0, z1 - z0); n = max(1, int(L / step)); a = math.atan2(z1 - z0, abs(y1 - y0)); s = 1 if y1 > y0 else -1
    k = max(1, int((x1 - x0) / .36))
    for i in range(n):
        t = (i + .5) / n; y, z = y0 + (y1 - y0) * t, z0 + (z1 - z0) * t
        for j in range(k):
            x = x0 + (x1 - x0) * (j + .5) / k
            b.box((x + R.uniform(-.01, .01), y, z + .05 + R.uniform(-.008, .008)), ((x1 - x0) / k * .97, L / n * 1.12, .05), m[R.randrange(len(m))], T=T, rx=s * (a - .07))

def roof_mats(k):
    base = {'terre': (.42, .13, .06), 'ardoise': (.10, .115, .135), 'bois': (.24, .15, .09)}[k]
    return [mat(f'toit_{k}{i}', tuple(c * f for c in base), .75, tuple(c * f * 1.35 for c in base), 6, .3, 30) for i, f in enumerate((.8, 1, 1.18))]

def building(L, W, H, rise, wall, roof, loc, rot=0, snow=False, extras=None):
    b = M(); hw = W / 2; hl = L / 2
    v = [(-hl, -hw, 0), (hl, -hw, 0), (hl, hw, 0), (-hl, hw, 0), (-hl, -hw, H), (hl, -hw, H), (hl, hw, H), (-hl, hw, H), (-hl, 0, H + rise), (hl, 0, H + rise)]
    b.raw(v, [(0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 9, 5), (3, 0, 4, 8, 7)], wall)
    ov = .45; k = rise / hw; rm = roof_mats(roof)
    for s in (-1, 1): tiles(b, -hl - ov, hl + ov, s * (hw + ov), H - ov * k, 0, H + rise, rm)
    b.box((0, 0, H + rise + .1), (L + 2 * ov, .3, .12), rm[0])
    if snow:
        sn = mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25, sss=.05)
        for s in (-1, 1):
            a = math.atan2(rise, hw); ln = math.hypot(hw + ov, (hw + ov) * k)
            b.box((0, s * (hw + ov) / 2, H + rise - (hw + ov) * k / 2 + .22), (L + 2 * ov, ln, .2), sn, rx=-s * a)
        b.box((0, 0, H + rise + .22), (L + 2 * ov, .5, .16), sn)
    if extras: extras(b)
    return b.obj('batiment', loc, rot)

def window(b, x, y, z, w=.9, h=1.1, frame=None, shutters=None, axis='y'):
    f = frame or mat('blanc', (.78, .76, .70), .5); s = -1 if y < 0 else 1
    if axis == 'y':
        b.box((x, y, z), (w, .06, h), glass()); 
        for dx in (-w / 2, 0, w / 2): b.box((x + dx, y + s * .03, z), (.07, .08, h + .08), f)
        for dz in (-h / 2, 0, h / 2): b.box((x, y + s * .03, z + dz), (w + .08, .08, .07), f)
        b.box((x, y + s * .1, z - h / 2 - .06), (w + .3, .22, .07), f)
        if shutters:
            for d in (-1, 1): b.box((x + d * (w * .5 + w * .28), y + s * .05, z), (w * .5, .05, h + .06), shutters)
    else:
        s = -1 if x < 0 else 1
        b.box((x, y, z), (.06, w, h), glass())
        for dy in (-w / 2, 0, w / 2): b.box((x + s * .03, y + dy, z), (.08, .07, h + .08), f)
        for dz in (-h / 2, 0, h / 2): b.box((x + s * .03, y, z + dz), (.08, w + .08, .07), f)

def fence(pts, closed=False, h=1.1, gap=2.2, rails=3, col=None):
    m = col or mat('cloture', (.30, .21, .14), .85, (.45, .35, .25), 7, .5, 30); b = M(); pts = [V((*p, 0)) for p in pts]
    if closed: pts.append(pts[0])
    for p, q in zip(pts, pts[1:]):
        L = (q - p).length; n = max(1, round(L / gap)); a = math.atan2(q.y - p.y, q.x - p.x)
        for i in range(n + 1):
            c = p.lerp(q, i / n); b.box((c.x, c.y, h / 2 + .05), (.13, .13, h + .1), m, rz=a + R.uniform(-.06, .06))
        for k in range(rails):
            c = (p + q) / 2; b.box((c.x, c.y, h * (.3 + .62 * k / max(1, rails - 1))), (L, .05, .13), m, rz=a)
    return b.obj('cloture')

# ---------------------------------------------------------------- potager
def leafy(m, n=16, L=.25, w=.07, up=.8, curl=.8, wav=.0, rings=None):
    """Rosette de feuilles (salade, fanes, courge...)."""
    b = M()
    for i in range(n):
        t = i * 2.399 + R.uniform(-.2, .2); q = i / n; le = L * (.55 + .45 * q) * R.uniform(.9, 1.1); u = up * (1 - q * .75)
        d = V((math.cos(t), math.sin(t), 0)); s = V((-d.y, d.x, 0)); vs = []; K = 7; W = 5
        for k in range(K + 1):
            f = k / K; r = le * f; ang = math.atan(u * 2) - curl * f * f
            if k == 0: p = V((0, 0, .01)) + d * .015
            else: p = p + (d * math.cos(ang) + V((0, 0, 1)) * math.sin(ang)) * le / K
            ww = w * (math.sin(math.pi * min(1, .12 + f * .86)) ** .7) + .002
            for j in range(W):
                g = j / (W - 1) * 2 - 1; vs.append(p + s * ww * g + V((0, 0, 1)) * (abs(g) ** 2 * ww * .55 + wav * math.sin(k * 2.3 + j * 3 + i) * abs(g)))
        b.raw(vs, [(k * W + j, k * W + j + 1, (k + 1) * W + j + 1, (k + 1) * W + j) for k in range(K) for j in range(W - 1)], m, True)
    return b

def lettuce(tag='v', col=(.20, .42, .06), col2=(.38, .58, .13)):
    m = mat('salade' + tag, col, .5, col2, 12, .3, trans=.3, rnd=.12); b = leafy(m, 26, .20, .085, 1.5, 1.0, .014); return b.mesh('salade')

def carrot(pulled=False):
    o = mat('carotte', (.80, .20, .015), .5, (.9, .30, .03), 25, .3); g = mat('fane', (.08, .27, .03), .55, (.15, .38, .06), 8, trans=.3, rnd=.15); b = M()
    top = .04 if not pulled else .0
    b.lathe([(.001, -.2), (.008, -.17), (.018, -.10), (.028, -.03), (.033, top - .015), (.026, top), (.004, top + .003)], o, 16)
    for i in range(9):
        t = i * 2.4; le = R.uniform(.05, .13); h = R.uniform(.2, .32); f = lambda q: V((math.cos(t) * le * q ** 1.6, math.sin(t) * le * q ** 1.6, top + h * q))
        b.tube([f(0), f(.5), f(1)], [.004, .003, .001], g, 5, False)
        for k in range(16):
            q = .3 + .7 * k / 16; p = f(q); a = R.uniform(0, 6.28); d = V((math.cos(a), math.sin(a), R.uniform(0, .5))).normalized(); s = d.orthogonal().normalized() * .007; z = .055 * (1.25 - q)
            b.raw([p, p + d * z * .5 + s, p + d * z, p + d * z * .5 - s], [(0, 1, 2, 3)], g)
    return b.mesh('carotte')

def pumpkin():
    o = mat('citrouille', (.72, .20, .012), .42, (.85, .33, .03), 5, .15, 25, coat=.15); g = mat('tige', (.20, .26, .08), .7); b = M()
    b.lathe([(.02, .02), (.09, .0), (.17, .04), (.21, .12), (.19, .2), (.11, .25), (.03, .235), (.001, .23)], o, 72, None, 12, .13)
    b.tube([(0, 0, .22), (.01, 0, .29), (.05, .01, .33)], [.024, .016, .02], g, 8); return b.mesh('citrouille')

def big_leaf_plant(n=9, L=.34, w=.16):
    m = mat('feuille_courge', (.07, .23, .035), .6, (.14, .34, .06), 9, .4, 30, trans=.25, rnd=.15); return leafy(m, n, L, w, 1.6, 1.5, .012).mesh('courge')

def tomato_plant(h=1.25, fruits=11, green=.25):
    m = mat('feuille_tomate', (.06, .20, .03), .55, (.12, .32, .05), 10, trans=.3, rnd=.15); r = mat('tomate', (.62, .02, .01), .22, (.75, .05, .015), 5, coat=.5); gr = mat('tomate_v', (.38, .45, .08), .3, coat=.4)
    st = mat('tuteur', (.42, .29, .16), .8); b = M(); b.box((.02, 0, h * .55), (.025, .025, h * 1.1), st); b.tube([(0, .01, 0), (.01, .02, h * .5), (0, .01, h)], [.013, .01, .005], m, 7)
    for i in range(46):
        q = R.uniform(.1, 1); t = R.uniform(0, 6.28); L = .27 * (1.15 - q * .6); d = V((math.cos(t), math.sin(t), 0)); p = V((0, .01, h * q)); e = p + d * L + V((0, 0, R.uniform(-.07, .06)))
        b.tube([p, p.lerp(e, .5) + V((0, 0, .025)), e], .004, m, 4, False)
        for k in range(5):
            c = p.lerp(e, .35 + k * .16); s = V((-d.y, d.x, R.uniform(-.3, .2))) * (1 if k % 2 else -1) if k < 4 else d
            z = .085; o = s.cross(V((0, 0, 1))).normalized() * z * .36; b.raw([c, c + s * z * .4 + o, c + s * z + V((0, 0, -.02)), c + s * z * .4 - o], [(0, 1, 2, 3)], m, True)
    for i in range(fruits):
        t = R.uniform(0, 6.28); q = R.uniform(.18, .8); b.ball((math.cos(t) * .14, math.sin(t) * .14, h * q), R.uniform(.032, .046), gr if R.random() < green else r, 14, (1, 1, .88))
    return b.mesh('tomate')

def soil(name='terre', wet=False):
    return mat(name, (.045, .026, .015) if wet else (.10, .058, .034), .95, (.09, .05, .03) if wet else (.19, .115, .07), 6, 1, 22)

def bed(L, W, loc, h=.32):
    wd = mat('bac', (.34, .20, .10), .75, (.50, .32, .18), 4, .4, 40, kind='noise'); b = M()
    for s in (-1, 1):
        for k in (0, 1): b.box((0, s * W / 2, h * (.25 + .5 * k)), (L + .08, .05, h * .48), wd); b.box((s * L / 2, 0, h * (.25 + .5 * k)), (.05, W, h * .48), wd)
        for t in (-1, 1): b.box((s * (L / 2 - .05), t * (W / 2 - .05), h * .55), (.08, .08, h * 1.15), wd)
    o = b.obj('bac', loc, bevel=.008)
    grid(L - .06, W - .06, .035, lambda x, y: h * .86 + .03 * noise.noise(V((x * 7 + loc[0] * 3, y * 7 + loc[1], 0))) + .012 * noise.noise(V((x * 26, y * 26, 3))), soil(), (loc[0], loc[1], loc[2]))
    return o

def grid(sx, sy, step, f, m, loc=(0, 0, 0), name='sol', rot=0):
    nx, ny = max(2, int(sx / step) + 1), max(2, int(sy / step) + 1); vs = []
    for j in range(ny):
        for i in range(nx):
            x, y = -sx / 2 + sx * i / (nx - 1), -sy / 2 + sy * j / (ny - 1); vs.append((x, y, f(x, y)))
    fs = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(fs)); me.update()
    return add(me, name, loc, rot)

def watering_can():
    z = mat('zinc', (.42, .47, .47), .35, (.55, .60, .60), 14, metal=.85); b = M()
    b.lathe([(.001, 0), (.135, 0), (.14, .01), (.125, .27), (.128, .28), (.11, .28), (.108, .24), (.001, .24)], z, 32)
    b.tube([(.12, 0, .06), (.27, 0, .16), (.40, 0, .33)], [.03, .021, .017], z, 14); T = Matrix.Translation((.40, 0, .33)) @ Matrix.Rotation(.9, 4, 'Y')
    b.lathe([(.017, 0), (.06, .07), (.06, .078), (.001, .085)], z, 20, T)
    b.tube([(-.13, 0, .05), (-.24, 0, .12), (-.25, 0, .25), (-.12, 0, .38), (.05, 0, .36), (.11, 0, .27)], .011, z, 10); return b.mesh('arrosoir')

def bucket(milk=False):
    z = mat('seau', (.55, .56, .56), .28, (.65, .66, .66), 18, metal=.9); b = M()
    b.lathe([(.001, 0), (.12, 0), (.125, .01), (.165, .30), (.172, .31), (.172, .32), (.155, .315), (.115, .03), (.001, .03)], z, 36)
    if milk: b.lathe([(.001, .222), (.142, .222), (.146, .225)], mat('lait', (.88, .86, .80), .25, sss=.3), 36)
    b.tube([(math.cos(t) * .17, .0, .30 - math.sin(t) * .02 + (.0)) if False else (math.cos(t) * .172, -math.sin(t) * .13, .30 - math.sin(t) * .10) for t in [math.pi * i / 14 for i in range(15)]], .006, z, 8); return b.mesh('seau')

def egg(tag='b', col=(.72, .45, .29)):
    m = mat('oeuf' + tag, col, .45, tuple(min(1, c * 1.1) for c in col), 60, sss=.1); b = M()
    b.lathe([(max(1e-4, .0215 * math.sin(math.pi * i / 16) * (1 - .16 * -math.cos(math.pi * i / 16))), -.029 * math.cos(math.pi * i / 16)) for i in range(17)], m, 24); return b.mesh('oeuf')

def straw(n=26, L=.14):
    m = mat('paille', (.62, .43, .15), .6, (.80, .62, .28), 20, rnd=.2); b = M()
    for _ in range(n):
        c = V((R.uniform(-.12, .12), R.uniform(-.12, .12), R.uniform(0, .035))); a = R.uniform(0, 6.28); d = V((math.cos(a), math.sin(a), R.uniform(-.18, .22))) * L * R.uniform(.4, 1); b.tube([c - d / 2, c + V((0, 0, .004)), c + d / 2], .0022, m, 4, False)
    return b.mesh('paille')
