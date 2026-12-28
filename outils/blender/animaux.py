"""Animaux de la ferme : vache, poule, mouton. Avant : +X. Unités : mètres."""
from ferme_lib import *

def loft(b, sec, m, n=26, k=5, T=None):
    """Volume lissé le long de sections (x, y, z, demi-largeur, haut, bas), perpendiculaires au trajet."""
    P = curve([s[:3] for s in sec], k); A = [V(q) for q in curve([s[3:6] for s in sec], k)]; vs, fs = [], []
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); y = V((0, 1, 0)); y = (y - d * y.dot(d)).normalized(); u = d.cross(y)
        a, h, l = [max(.002, q) for q in A[i]]
        for j in range(n):
            t = 2 * math.pi * j / n; c, s = math.cos(t), math.sin(t); vs.append(p + y * a * c + u * (h if s > 0 else l) * s)
    N = len(P)
    fs = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(N - 1) for j in range(n)] + [tuple(reversed(range(n))), tuple(range((N - 1) * n, N * n))]
    b.raw(vs, fs, m, True, T); return b

def fondre(b, name, voxel, smooth):
    o = b.obj(name); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5; return apply(o)

# ---------------------------------------------------------------- vache
class Noeuds:
    """Petites aides pour composer un masque de couleur."""
    def __init__(s, m): s.n, s.L = m.node_tree.nodes, m.node_tree.links; s.p = s.n.new('ShaderNodeTexCoord').outputs['Object']
    def f(s, op, a, b=None, c=None):
        q = s.n.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: s.L.new(v, q.inputs[i])
        return q.outputs[0]
    def dot(s, axis, origin):
        a = s.n.new('ShaderNodeVectorMath'); a.operation = 'SUBTRACT'; s.L.new(s.p, a.inputs[0]); a.inputs[1].default_value = origin
        q = s.n.new('ShaderNodeVectorMath'); q.operation = 'DOT_PRODUCT'; s.L.new(a.outputs[0], q.inputs[0]); q.inputs[1].default_value = axis; return q.outputs['Value']
    def noise(s, scale, seed=0., detail=2):
        mp = s.n.new('ShaderNodeMapping'); mp.inputs[1].default_value = (seed, seed * .7, seed * .3); s.L.new(s.p, mp.inputs[0])
        t = s.n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = detail; s.L.new(mp.outputs[0], t.inputs['Vector']); return t.outputs['Fac']
    def step(s, v, a, b):
        q = s.n.new('ShaderNodeMapRange'); q.inputs[1].default_value = a; q.inputs[2].default_value = b; s.L.new(v, q.inputs[0]); return q.outputs[0]
    def mix(s, fac, a, b):
        q = s.n.new('ShaderNodeMix'); q.data_type = 'RGBA'; s.L.new(fac, q.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): q.inputs[i].default_value = (*v, 1)
            else: s.L.new(v, q.inputs[i])
        return q.outputs[2]

def robe(name, K, seed, hc, d, u, L, boue=False):
    """Robe pie : taches nettes, balzanes blanches, liste blanche sur le front, mufle sombre et humide."""
    if name in MATS: return MATS[name]
    m = mat(name, (.8, .79, .75), .72, spec=.25); q = Noeuds(m); w = q.noise(9, seed + 3)
    P = (.79, .77, .72); P2 = (.66, .60, .50); K2 = tuple(c * 2.1 + .006 for c in K)
    z = q.dot((0, 0, 1), (0, 0, 0)); zw = q.f('ADD', z, q.f('MULTIPLY', w, .22)); t = q.dot(tuple(d), tuple(hc)); y = q.f('ABSOLUTE', q.dot((0, 1, 0), (0, 0, 0)))
    tach = q.step(q.noise(1.55, seed, 1.5), .485, .497); tach = q.f('MULTIPLY', tach, q.step(zw, .66, .68))
    tete = q.step(q.f('ADD', t, q.f('MULTIPLY', w, .05)), -.075, -.06)      # tête colorée
    near = q.step(q.dot(tuple(u), tuple(hc)), -.30, -.28); tete = q.f('MULTIPLY', tete, near); tach = q.f('MAXIMUM', tach, tete)
    bl = q.f('ADD', y, q.f('MULTIPLY', q.f('SUBTRACT', w, .5), .05)); liste = q.f('MULTIPLY', q.f('SUBTRACT', 1, q.step(bl, .032, .037)), q.step(q.dot(tuple(u), tuple(hc)), .0, .01))
    liste = q.f('MULTIPLY', liste, tete); tach = q.f('MULTIPLY', tach, q.f('SUBTRACT', 1, liste))
    fin = q.noise(70, 1); c = q.mix(tach, q.mix(q.f('MULTIPLY', q.step(zw, .75, .3), .6), P, P2), q.mix(fin, K, K2))
    mu = q.step(q.f('ADD', t, q.f('MULTIPLY', w, .03)), L * .865, L * .895); c = q.mix(mu, c, q.mix(q.step(q.noise(26, 5), .45, .6), (.33, .17, .14), (.12, .075, .07)))
    if boue:      # croûtes de boue sèche sur les flancs, les cuisses et le dos
        g = q.f('MULTIPLY', q.step(q.f('ADD', q.noise(3.1, 11, 3), q.f('MULTIPLY', q.noise(22, 4), .16)), .565, .60), q.f('MULTIPLY', q.step(z, .50, .60), q.step(q.dot((-1, 0, 0), (.62, 0, 0)), 0, .08)))
        c = q.mix(g, c, q.mix(q.noise(34, 9), (.16, .095, .05), (.27, .17, .095)))
    b = q.n.get('Principled BSDF'); q.L.new(c, b.inputs['Base Color']); q.L.new(q.f('SUBTRACT', .74, q.f('MULTIPLY', mu, .42)), b.inputs['Roughness'])
    bp = q.n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .01; q.L.new(q.noise(110, 2, 4), bp.inputs['Height']); q.L.new(bp.outputs[0], b.inputs['Normal'])
    return m

def oreille(b, q, s, m, rose, L=.21, W=.062, out=V((0, 1, 0)), dn=.25, fw=-.15):
    """Oreille en feuille, creusée vers l'avant."""
    d = V((fw, s * 1, -dn)).normalized(); up = V((0, 0, 1)); up = (up - d * up.dot(d)).normalized(); f = up.cross(d).normalized(); f = f if f.x > 0 else -f
    for mt, off, sc in ((m, -.007, 1), (rose, .004, .84)):
        vs = []
        for i in range(10):
            t = i / 9; w = W * sc * math.sin(math.pi * min(1, .16 + t * .84)) ** .75 + .001
            for j in range(9):
                g = j / 4 - 1; vs.append(q + d * L * t * sc + up * w * g + f * (off + .034 * (g * g) * (1 - t * .5) - .012 * t))
        b.raw(vs, [(i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9) for i in range(9) for j in range(8)], mt, True)

def cow(seed=0., brown=False, graze=False, detail=1, penche=0., boue=False):
    """penche : baisse la tête de cet angle (radians), pour manger dans une mangeoire. boue : à brosser."""
    def pen(p, f=1.): a = penche * f; x, z = p[0] - .60, p[2] - 1.12; return V((.60 + x * math.cos(a) + z * math.sin(a), p[1], 1.12 + z * math.cos(a) - x * math.sin(a)))
    K = (.26, .085, .028) if brown else (.012, .010, .009)
    hc, mz = V((1.13, 0, 1.485)), V((1.55, 0, 1.12))
    if graze: hc, mz = V((1.27, 0, .60)), V((1.47, 0, .085))
    if penche: hc, mz = pen(hc), pen(mz)
    d = (mz - hc).normalized(); u = d.cross(V((0, 1, 0))); u = u if (u.x if graze else u.z) > 0 else -u; L = (mz - hc).length
    m = robe(f'robe{seed}{brown}{graze}{penche}{boue}', K, seed, hc, d, u, L, boue); b = M()
    loft(b, [(-1.0, 0, 1.17, .05, .10, .12), (-.95, 0, 1.17, .17, .185, .24), (-.80, 0, 1.13, .235, .25, .36), (-.58, 0, 1.08, .27, .325, .36), (-.32, 0, 1.04, .335, .345, .39), (-.02, 0, 1.00, .372, .372, .42), (.26, 0, .99, .345, .385, .41),
             (.48, 0, 1.01, .265, .392, .385), (.66, 0, 1.04, .20, .35, .345), (.80, 0, 1.06, .13, .25, .24), (.86, 0, 1.06, .04, .1, .1)], m, 32)
    b.box((-.3, 0, 1.36), (1.1, .05, .06), m)                                                      # épine dorsale
    for s in (-1, 1):
        b.ball((-.57, s * .185, 1.235), .095, m, 24, (1.8, .8, .9)); b.ball((-.96, s * .12, 1.275), .05, m, 14)   # hanches, pointes de fesse
        b.ball((.50, s * .135, 1.06), .165, m, 28, (1.05, .58, 1.5)); b.ball((.70, s * .13, .90), .11, m, 18, (.9, .8, 1.2))   # épaule
        loft(b, [(.50, s * .19, 1.02, .085, .17, .16), (.46, s * .20, .80, .082, .125, .12), (.47, s * .185, .62, .062, .075, .075), (.49, s * .175, .47, .050, .054, .052), (.492, s * .175, .415, .052, .058, .05), (.485, s * .175, .34, .036, .040, .038),
                 (.48, s * .175, .20, .034, .037, .038), (.485, s * .175, .125, .045, .046, .052), (.51, s * .175, .055, .043, .046, .046)], m, 20)
        loft(b, [(-.74, s * .15, 1.10, .13, .23, .24), (-.66, s * .19, .90, .115, .20, .21), (-.62, s * .205, .72, .088, .135, .15), (-.70, s * .195, .59, .058, .078, .085), (-.785, s * .185, .49, .045, .058, .066), (-.79, s * .185, .43, .047, .052, .058), (-.765, s * .185, .33, .038, .042, .046),
                 (-.745, s * .185, .20, .036, .039, .041), (-.735, s * .185, .125, .046, .047, .053), (-.705, s * .185, .055, .044, .047, .047)], m, 20)
    if not graze: loft(b, [(*pen(s[:3], f), *s[3:]) for s, f in zip([(.52, 0, 1.12, .17, .26, .30), (.74, 0, 1.20, .135, .19, .25), (.94, 0, 1.33, .105, .14, .185), (1.10, 0, 1.435, .088, .10, .14), (1.18, 0, 1.45, .07, .06, .08)], (0, .55, .9, 1, 1))], m, 28)
    else: loft(b, [(.56, 0, 1.12, .17, .22, .30), (.82, 0, 1.02, .135, .18, .22), (1.02, 0, .84, .108, .145, .165), (1.17, 0, .68, .092, .11, .12), (1.24, 0, .60, .07, .07, .07)], m, 28)
    h = lambda t, r, hh, l, o=0: (*(hc + d * L * t + u * o), r * 1.07, hh * 1.07, l * 1.07)
    # u est du côté du front ; la section « haut » suit d × y, donc on inverse au besoin
    flip = d.cross(V((0, 1, 0))).dot(u) < 0; H = lambda t, r, f, g, o=0: h(t, r, *((g, f) if flip else (f, g)), o)
    loft(b, [H(-.13, .05, .05, .05), H(-.05, .088, .078, .10), H(.10, .108, .088, .135), H(.26, .116, .088, .15), H(.42, .094, .076, .132), H(.60, .073, .064, .098), H(.76, .070, .060, .078), H(.88, .086, .064, .078), H(.98, .084, .058, .072), H(1.04, .055, .03, .04)], m, 28)
    for s in (-1, 1): b.ball(tuple(hc + d * L * .27 + u * .052 + V((0, s * .088, 0))), .036, m, 14, (1.2, .8, .8))     # arcades
    o = fondre(b, 'vache', .0125 if detail else .024, 16 if detail else 5)
    b = M(); hoof = mat('sabot', (.045, .034, .026), .45, (.09, .07, .05), 14); pink = mat('pis', (.60, .30, .25), .6, (.70, .40, .34), 6, .15, 60, sss=.15); ivory = mat('corne', (.60, .52, .38), .35, (.22, .17, .12), 5); dark = mat('sombre', (.02, .015, .015), .5)
    rose = mat('oreille_int', (.50, .28, .23), .7, (.62, .42, .36), 20)
    for x, y in ((.525, .175), (.525, -.175), (-.69, .185), (-.69, -.185)):
        for s in (-1, 1): b.lathe([(.001, 0), (.046, 0), (.043, .03), (.034, .072), (.02, .085)], hoof, 16, Matrix.Translation((x, y + s * .024, 0)) @ Matrix.Shear('XY', 4, (-.45, 0)) @ Matrix.Diagonal((1.55, .56, 1, 1)))
    ud = M()
    for x in (-.30, -.47):
        for y in (-.075, .075): ud.ball((x, y, .665), .135, pink, 22, (1.05, .9, 1.05))
    ud.ball((-.36, 0, .72), .19, pink, 22, (1.35, .95, .8)); 
    for x in (-.29, -.46):
        for y in (-.08, .08): ud.tube([(x, y, .56), (x, y * 1.05, .515), (x, y * 1.08, .47), (x, y * 1.08, .458)], [.027, .0185, .0155, .008], pink, 14)
    pis = fondre(ud, 'pis', .009, 3)
    for s in (-1, 1):
        e = hc + d * L * .30 + u * .036 + V((0, s * .1075, 0)); dk = mat('oeil', (.012, .008, .006), .04, spec=1, coat=1); b.ball(tuple(e), .0265, dk, 24, (1.1, .75, .9))
        rim = mat('paupiere', (.03, .022, .018), .6); ax = d * .034; up = u * .021
        b.tube(curve([e - ax + V((0, s * .010, 0)), e - ax * .5 + up + V((0, s * .021, 0)), e + ax * .4 + up + V((0, s * .021, 0)), e + ax + V((0, s * .009, 0))]), .0050, rim, 8)
        b.tube(curve([e - ax + V((0, s * .010, 0)), e - ax * .4 - up + V((0, s * .019, 0)), e + ax * .5 - up + V((0, s * .019, 0)), e + ax + V((0, s * .009, 0))]), .0040, rim, 8)
        if detail:
            for i in range(26): a = i / 25; q = e - ax * (1 - 2 * a) * .85 + up * (1.05 - .6 * (2 * a - 1) ** 2) + V((0, s * .023, 0)); b.tube([q, q + u * .006 + V((0, s * .012, 0)) + d * .006, q + u * .001 + V((0, s * .023, 0)) + d * .012], [.0011, .0009, .0003], rim, 4, False)
        oreille(b, hc + d * L * .03 + u * .012 + V((0, s * .085, 0)), s, m, rose, fw=(.12 if graze else -.22))
        q = hc - d * L * .03 + u * .055 + V((0, s * .055, 0)); f = V((.6, 0, .4)) if not graze else V((.75, 0, .1))
        b.tube(curve([q, q + V((0, s * .06, 0)) + u * .03, q + V((0, s * .105, 0)) + u * .06 + f * .035, q + V((0, s * .10, 0)) + u * .085 + f * .075]), [.024 * (1 - (i / 12) ** 1.6) + .002 for i in range(13)], ivory, 12)
        n = hc + d * (L * .965) + u * .03 + V((0, s * .052, 0)); b.tube(curve([n + d * .012 - u * .016 + V((0, -s * .006, 0)), n + d * .010 + u * .004 + V((0, s * .004, 0)), n - d * .004 + u * .012 + V((0, s * .022, 0))]), [.004, .010, .0135, .0145, .0135, .011, .008, .005, .002], dark, 12)
        yel = mat('boucle', (.85, .52, .02), .4, coat=.3); q = hc + d * L * .03 + V((.022 if not graze else .05, s * .19, -.045)); b.box(tuple(q), (.006, .042, .05), yel)
    b.tube(curve([hc + d * L * 1.0 - u * .038 + V((0, -.066, 0)) - d * .05, hc + d * L * 1.045 - u * .034, hc + d * L * 1.0 - u * .038 + V((0, .066, 0)) - d * .05]), .0035, dark, 6)      # bouche
    tx = [(-.93, 0, 1.335), (-1.02, 0, 1.33), (-1.065, 0, 1.20), (-1.06, 0, .95), (-1.04, .02, .66)]; c = curve(tx, 6)
    b.tube(c, [.045 - .029 * min(1, i / 16) for i in range(len(c))], m, 12)
    tail = mat(f'toupet{brown}', (.70, .66, .58) if not brown else (.60, .50, .38), .7, (.45, .40, .33), 30, rnd=.1)
    for i in range(150 if detail else 26):
        a = i * 2.4; r = math.sqrt(i / 150) if detail else .8; q = V((-1.04, .02, .72 - R.random() * .12)); e = q + V((.01 + math.cos(a) * .042 * r, math.sin(a) * .042 * r, -.17)); g = e + V((.012 - math.cos(a) * .025 * r, -math.sin(a) * .025 * r, -.13 - R.random() * .1))
        b.tube([q, e, g], [.004, .0035, .0008] if detail else [.01, .012, .002], tail, 5, False)
    if detail:   # toupet du front
        for i in range(90): q = hc - d * L * .06 + u * .078 + V((R.uniform(-.02, .02), R.uniform(-.04, .04), 0)); b.tube([q, q + d * .03 + u * .016 + V((0, R.uniform(-.015, .015), 0)), q + d * .085 + u * .004 + V((0, R.uniform(-.025, .025), 0))], [.0035, .003, .0006], m, 5, False)
    v = join([o, pis, b.obj()], 'vache')
    for q in v.vertices:      # la tête, un peu plus forte que dans le modèle de base ; l'encolure s'y raccorde en douceur
        t = min(1, max(0, ((q.co - hc).dot(d) / L + .42) / .42)); q.co = hc + (q.co - hc) * (1 + .20 * t * t * (3 - 2 * t))
    return v

# ---------------------------------------------------------------- poule
def plume_mat(name, base, bord, coeur):
    """Plume : base sombre, liseré clair, teinte différente pour chaque plume."""
    if name in MATS: return MATS[name]
    m = mat(name, base, .55, spec=.3); q = Noeuds(m); a = q.n.new('ShaderNodeAttribute'); a.attribute_name = 'plume'; s = q.n.new('ShaderNodeSeparateXYZ'); q.L.new(a.outputs['Vector'], s.inputs[0])
    t, g = s.outputs[0], s.outputs[1]; rd = q.n.new('ShaderNodeNewGeometry').outputs['Random Per Island']
    c = q.mix(q.step(t, .15, .75), coeur, base); c = q.mix(q.f('MULTIPLY', q.step(t, .62, 1.0), .8), c, bord); c = q.mix(q.f('MULTIPLY', q.f('SUBTRACT', 1, q.step(q.f('ABSOLUTE', g), .02, .09)), .35), c, bord)
    h = q.n.new('ShaderNodeHueSaturation'); q.L.new(c, h.inputs['Color']); q.L.new(q.f('ADD', .72, q.f('MULTIPLY', rd, .55)), h.inputs['Value']); q.L.new(q.f('ADD', .488, q.f('MULTIPLY', rd, .024)), h.inputs['Hue'])
    b = q.n.get('Principled BSDF'); q.L.new(h.outputs[0], b.inputs['Base Color'])
    ba = q.f('SINE', q.f('MULTIPLY', q.f('SUBTRACT', t, q.f('MULTIPLY', q.f('ABSOLUTE', g), .55)), 95)); bp = q.n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .002; q.L.new(ba, bp.inputs['Height']); q.L.new(bp.outputs[0], b.inputs['Normal'])
    return m

class Plumes:
    """Plumes incurvées, avec leur repère (longueur, largeur) pour la couleur."""
    PR = [(0, .16), (.18, .62), (.40, .95), (.62, 1.0), (.80, .80), (.93, .45), (1, .06)]
    def __init__(s): s.b = M(); s.a = []
    def add(s, p, d, nn, L, w, m, bend=.12, creux=.18):
        sd = d.cross(nn).normalized(); vs = []; k = len(s.PR)
        for t, q in s.PR:
            c = p + d * L * t + nn * L * bend * (t - t * t * 1.6)
            for g in (-1, 0, 1): vs.append(c + sd * L * w * q * g - nn * L * w * creux * abs(g) * q); s.a.append((t, g, 0))
        s.b.raw(vs, [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(k - 1) for j in (0, 1)], m, True)
    def cover(s, o, m, n, L, back, w=.36, lift=.10, keep=lambda p: True):
        me = o.data; me.calc_loop_triangles(); T = [t for t in me.loop_triangles if keep(t.center)]; A = [t.area for t in T]
        for t in R.choices(T, A, k=n):
            a, c = R.random(), R.random()
            if a + c > 1: a, c = 1 - a, 1 - c
            p0, p1, p2 = [me.vertices[i].co for i in t.vertices]; p = p0 + (p1 - p0) * a + (p2 - p0) * c
            if not keep(p): continue
            nn = t.normal.copy(); bk = back(p) if callable(back) else V(back); d = bk - nn * bk.dot(nn)
            if d.length < .1: d = V((-.2, 0, -1)) - nn * V((-.2, 0, -1)).dot(nn)
            d = (d.normalized() + nn * lift * R.uniform(.5, 1.2) + V((R.uniform(-.1, .1), R.uniform(-.1, .1), R.uniform(-.1, .1)))).normalized(); z = L(p) if callable(L) else L; z *= R.uniform(.8, 1.15)
            s.add(p - nn * z * .05, d, (nn - d * nn.dot(d)).normalized(), z, w, m)
    def obj(s):
        me = s.b.mesh('plumes'); at = me.attributes.new('plume', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', [c for v in s.a for c in v]); return add(me, 'plumes')

def hen(col=(.30, .085, .022), col2=(.50, .19, .055), tail=(.035, .02, .015), n=5200, peck=False, sit=False, tag='r', pas=0, phase=None):
    """pas : écart des pattes (-1, 0 ou 1). phase : moment du pas, de 0 à 1, pour la marche en huit images. peck : de 0 (debout) à 1 (le bec au sol)."""
    peck = float(peck); mi = lambda a, b: V(a).lerp(V(b), peck)
    body = mat('poule' + tag, tuple(c * .8 for c in col), .8); k = tuple(c * .45 for c in col)
    pm = plume_mat('pl' + tag, col, tuple(min(.85, c * 1.7) for c in col), k); pn = plume_mat('pc' + tag, col2, tuple(min(.88, c * 1.5) for c in col2), col); pt = plume_mat('pq' + tag, tail, col, tuple(c * .5 for c in tail))
    dz = -.14 if sit else 0; hd = V((.175, 0, .470 + dz)); nb = V((.095, 0, .335 + dz))
    if peck: hd = hd.lerp(V((.305, 0, .115)), peck) + V((.055 * math.sin(math.pi * peck), 0, 0)); nb = nb.lerp(V((.15, 0, .265)), peck)
    b = M(); loft(b, [(-.245, 0, .385 + dz, .012, .012, .02), (-.20, 0, .355 + dz, .05, .04, .06), (-.12, 0, .295 + dz, .098, .075, .105), (-.02, 0, .260 + dz, .122, .10, .125), (.065, 0, .262 + dz, .112, .11, .12), (.13, 0, .285 + dz, .078, .09, .09), (.165, 0, .295 + dz, .02, .03, .03)], body, 28)
    q = nb.lerp(hd, .55) + mi((.012, 0, -.004), (.01, 0, .02))
    loft(b, [(.05, 0, .285 + dz, .085, .08, .08), (*nb, .068, .064, .064), (*q, .042, .042, .042), (*hd, .033, .034, .034)], body, 22); b.ball(tuple(hd), .036, body, 20, (1.12, .82, .95))
    o = fondre(b, 'poule', .0085, 4); ax = (hd - nb).normalized(); isn = lambda p: (p - nb).dot(ax) > -.012 and p.x > .03; hx = lambda p: (p - hd).length > .036
    P = Plumes(); P.cover(o, pm, n, lambda p: .036 + .022 * max(0, min(1, (.12 - p.x) / .3)), (-1, 0, -.10 + .20 * peck), .40, .10, lambda p: hx(p) and not isn(p) and p.z > .15 + dz)
    P.cover(o, pm, 700, .032, (-.5, 0, -1), .5, .2, lambda p: p.z < .2 + dz)          # duvet du ventre
    P.cover(o, pn, int(n * .36), lambda p: .022 + .026 * min(1, (p - hd).length / .16), lambda p: -ax + V((-.15, 0, 0)), .22, .34, lambda p: hx(p) and isn(p))
    parts = [o]
    for s in (-1, 1):
        for i in range(9):   # cuisses emplumées
            for j in range(8): a = j * .785 + i; q = V((-.02 + .03 * math.cos(a) * (1 - i * .07), s * .062 + .026 * math.sin(a) * (1 - i * .07), .205 - i * .011 + dz)); nn = V((math.cos(a), math.sin(a), 0)); P.add(q, (V((0, 0, -1)) + nn * .1).normalized(), nn, .036, .38, pm) if not sit else None
        # aile : rémiges, puis couvertures en rangs
        W = lambda x, z, off: V((x, s * (math.sqrt(max(.0, 1 - ((x + .01) / .30) ** 2)) * .118 + off), z + dz)); nn = V((-.12, s, .18)).normalized()
        for rg, (cnt, x0, x1, z0, z1, L, w, of, mm) in enumerate(((9, -.075, .03, .222, .262, .150, .13, .004, pm), (10, -.055, .055, .245, .285, .105, .17, .010, pm), (11, -.03, .075, .268, .305, .068, .24, .014, pn), (12, -.005, .092, .285, .318, .046, .32, .017, pm))):
            for i in range(cnt):
                f = i / (cnt - 1); p = W(x1 + (x0 - x1) * f * .9, z0 + (z1 - z0) * f, of + f * .003); d = V((-1, -s * (.10 + .16 * (1 - f)), .10 + .16 * f)).normalized(); P.add(p, d, (nn - d * nn.dot(d)).normalized(), L * R.uniform(.92, 1.06), w, mm, .06)
    for i in range(16):      # queue relevée, en éventail
        f = i % 8 / 7 * 2 - 1; ly = i // 8; p = V((-.20 + ly * .012, f * .022, .355 + dz - ly * .008)); e = .95 - abs(f) * .55 - ly * .25; d = V((-math.cos(e), f * .42, math.sin(e))).normalized(); nn = V((-math.sin(e) * .3, (1 if f >= 0 else -1), .2)); P.add(p, d, (nn - d * nn.dot(d)).normalized(), .17 - ly * .035 - abs(f) * .02, .17, pt, .10)
    parts.append(P.obj()); b = M(); red = mat('crete', (.50, .018, .012), .42, (.62, .045, .03), 60, .25, 120, sss=.15); bk = mat('bec', (.55, .30, .08), .4, (.70, .44, .15), 9); lg = mat('patte', (.62, .33, .07), .5, (.74, .46, .13), 90, .5, 110); dk = mat('pupille_p', (.006, .005, .004), .04, coat=1); ir = mat('iris_p', (.62, .19, .02), .15, coat=1)
    f = mi((1, 0, -.10), (.42, 0, -1)).normalized(); u = f.cross(V((0, 1, 0)))
    b.tube([hd + f * .030 + u * .002, hd + f * .044 + u * .001, hd + f * .055 - u * .004, hd + f * .063 - u * .011], [.0125, .0095, .0055, .0008], bk, 14); b.tube([hd + f * .030 - u * .009, hd + f * .043 - u * .010, hd + f * .053 - u * .011], [.0085, .0055, .001], bk, 12)
    # crête d'un seul tenant, dentelée
    top = [(-.050, .034), (-.046, .052), (-.034, .050), (-.030, .070), (-.018, .056), (-.010, .079), (.002, .058), (.010, .076), (.019, .052), (.027, .061), (.034, .030)]; bas = [(.030, .018), (.010, .026), (-.014, .028), (-.034, .024)]; pr = [V((0, 0, 0)) + f * x + u * z for x, z in top + bas]; kk = len(pr)
    cr = M(); cr.raw([hd + p + V((0, .0042, 0)) for p in pr] + [hd + p - V((0, .0042, 0)) for p in pr], [tuple(range(kk)), tuple(reversed(range(kk, 2 * kk)))] + [(i, i + kk, (i + 1) % kk + kk, (i + 1) % kk) for i in range(kk)], red); parts.append(fondre(cr, 'crete', .0022, 5))
    for s in (-1, 1):
        y = V((0, s, 0)); b.ball(tuple(hd + f * .012 + y * .021), .021, red, 18, (1, .52, .95)); e = hd + f * .013 + u * .006 + y * .0300
        b.ball(tuple(e), .0078, ir, 18, (1, .55, 1)); b.ball(tuple(e + y * .0023), .0046, dk, 14, (1, .6, 1)); b.ball(tuple(hd - f * .014 - u * .008 + y * .0275), .008, mat('oreillon', (.72, .55, .45), .6), 12, (.8, .5, 1.3))
        g = (V((0, 0, -1)) + f * .2 * peck).normalized(); q = hd + f * .030 - u * .018 + y * .009; b.tube(curve([q, q + g * .016 + y * .003, q + g * .032 + y * .002, q + g * .041]), [.005, .0072, .009, .0100, .0108, .0112, .011, .0106, .0098, .0085, .006, .004, .001], red, 12)
        if not sit:
            dx = s * pas * .060; dz_ = .020 if s * pas > 0 else 0; pli = pend = 0
            if phase is not None:      # le pied recule posé au sol, puis se lève, se replie et revient devant
                q = (phase + (.5 if s > 0 else 0)) % 1; v = (q - .6) / .4
                dx = .068 * (1 - 2 * q / .6) if v < 0 else -.068 * math.cos(math.pi * v); dz_ = pli = pend = 0
                if v >= 0: dz_ = .046 * math.sin(math.pi * v); pli = .030 * math.sin(math.pi * v); pend = .75 * math.sin(math.pi * min(1, v * 1.15))
            b.tube([(-.02, s * .062, .135), (-.008 + dx * .5 - pli, s * .062, .075 + dz_ * .5), (-.018 + dx, s * .062, .014 + dz_)], [.012, .0082, .0088], lg, 12)
            for z in range(9): b.lathe([(.0088, 0), (.0100, .0022), (.0088, .0044)], lg, 12, Matrix.Translation((-.0165 + .0011 * z + dx * (1 - z * .055) - pli * z * .1, s * .062, .022 + z * .0065 + dz_ * (1 - z * .055))))
            for a in (-.5, 0, .5, 3.14):
                L = .062 if a != 3.14 else .028; c = lambda t, z: (-.018 + dx + math.cos(a) * L * t, s * .062 + math.sin(a) * L * t, z + dz_ - max(0, math.cos(a)) * L * t * pend); b.tube([c(0, .012), c(.4, .011), c(.8, .007), c(1, .006), c(1.18, .001)], [.0075, .0062, .0052, .004, .0006], lg, 8)
    parts.append(b.obj()); return join(parts, 'poule')

# ---------------------------------------------------------------- mouton
def sheep(laine=1.):
    """laine : 0 = tondu, 1 = au printemps, 1.4 = avant la tonte."""
    k = .80 + .20 * laine; T = lambda s: (*s[:3], *(v * (k if s[0] < .4 else (1 + k) / 2) for v in s[3:]))
    wool = mat('laine', (.60, .55, .44), .95, (.80, .76, .66), 24, 1, 60) if laine else mat('laine_rase', (.74, .69, .60), .9, (.84, .80, .72), 30, .4, 90); skin = mat('peau_mouton', (.05, .038, .03), .75, (.09, .07, .055), 20); b = M()
    loft(b, [T(s) for s in [(-.50, 0, .68, .08, .08, .09), (-.44, 0, .66, .20, .20, .20), (-.22, 0, .63, .265, .25, .25), (.06, 0, .62, .27, .255, .255), (.28, 0, .64, .225, .24, .23), (.42, 0, .74, .15, .17, .17), (.50, 0, .84, .11, .11, .12), (.53, 0, .88, .06, .06, .06)]], wool, 26)
    for s in (-1, 1): b.ball((-.33, s * .15, .52), .15 * k, wool, 16, (.9, .7, 1.2)); b.ball((.26, s * .13, .50), .12 * k, wool, 16, (.8, .7, 1.2))
    o = fondre(b, 'mouton', .02, 3); d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('w', 'CLOUDS'); t.noise_scale = .045 if laine <= 1 else .06; d.texture = t; d.strength = .055 * laine + .004; apply(o)
    b = M(); loft(b, [(.47, 0, .93, .05, .05, .06), (.53, 0, .91, .072, .062, .085), (.62, 0, .855, .056, .05, .068), (.70, 0, .79, .042, .038, .046), (.735, 0, .76, .034, .028, .03), (.75, 0, .75, .012, .01, .01)], skin, 20)
    for s in (-1, 1):
        oreille(b, V((.50, s * .06, .945)), s, skin, skin, .13, .032, dn=.35); eye(b, (.575, s * .060, .90), .012, s)
        for x in (.26, -.34): b.tube([(x, s * .12, .46), (x + .01, s * .12, .26), (x + .005, s * .12, .22), (x, s * .12, .08), (x + .01, s * .12, .0)], [.045, .028, .031, .022, .032], skin, 12)
    for i in range(60): a = i * 2.4; r = .05 * math.sqrt(i / 60); b.ball((.47 + r * math.cos(a) * .8, r * math.sin(a), .985 - r * .4), .018, wool, 8)
    return join([o, b.obj()], 'mouton')

# ---------------------------------------------------------------- canard
def duck(male=True, nage=False):
    """Colvert : mâle à tête verte et collier blanc, ou cane brune. nage : posé sur l'eau (z = 0 au niveau de l'eau)."""
    tag = 'm' if male else 'f'; dz = -.115 if nage else 0; corps = (.42, .40, .37) if male else (.24, .135, .065); cou = (.010, .085, .040) if male else (.17, .095, .045); br = (.16, .055, .028) if male else (.22, .12, .055)
    body = mat('can' + tag, corps, .7); tm = mat('cat' + tag, cou, .32 if male else .6, tuple(c * 1.6 for c in cou), 40, spec=.7); b = M()
    loft(b, [(-.27, 0, .235 + dz, .015, .012, .012), (-.22, 0, .215 + dz, .055, .030, .035), (-.12, 0, .185 + dz, .100, .065, .075), (0, 0, .172 + dz, .112, .078, .085), (.10, 0, .178 + dz, .092, .075, .078), (.165, 0, .195 + dz, .055, .055, .055), (.19, 0, .205 + dz, .015, .02, .02)], body, 26)
    loft(b, [(.09, 0, .20 + dz, .062, .055, .055), (.145, 0, .265 + dz, .042, .042, .042), (.155, 0, .325 + dz, .034, .036, .036), (.165, 0, .365 + dz, .034, .036, .036)], body, 20); hd = V((.185, 0, .375 + dz)); b.ball(tuple(hd), .043, body, 22, (1.18, .82, .92))
    o = fondre(b, 'canard', .0085, 4); T = [p.center for p in o.data.polygons]; o.data.materials.append(tm); o.data.materials.append(mat('collier', (.80, .78, .73), .7) if male else tm)
    for p in o.data.polygons: c = p.center; z = c.z - dz + (c.x - .15) * .35; p.material_index = 1 if c.x > .06 and z > .285 else (2 if c.x > .06 and z > .268 else 0)
    P = Plumes(); mk = lambda n, c, l=1.5, k=.5: plume_mat(n + tag, c, tuple(min(.85, a * l) for a in c), tuple(a * k for a in c)); pc, pb = mk('cp', corps, 1.35, .6), mk('cb', br); pn = mk('cq', (.05, .035, .03) if male else (.13, .07, .035), 2.2); pv = mat('miroir' + tag, (.03, .07, .34), .3, spec=.8); pw = mat('collier', (.80, .78, .73), .7)
    haut = lambda p: p.z - dz + (p.x - .15) * .35 < .262 or p.x < .06
    P.cover(o, pc, 2300, .040, (-1, 0, -.02), .42, .08, lambda p: haut(p) and p.x < .10); P.cover(o, pb, 2000, .034, (-1, 0, -.1), .5, .08, lambda p: haut(p) and p.x >= .07)
    for s in (-1, 1):
        nn = V((-.05, s, .45)).normalized(); W = lambda x, z, off: V((x, s * (math.sqrt(max(.02, 1 - ((x + .01) / .29) ** 2)) * .104 + off), z + dz))
        for cnt, x0, x1, z0, z1, L, w, of, m in ((8, -.10, .0, .205, .235, .150, .13, .004, pn), (7, -.075, -.01, .195, .222, .075, .22, .010, pv), (8, -.055, .02, .200, .232, .070, .24, .013, pw if male else pc), (10, -.03, .06, .205, .245, .062, .28, .016, pc), (10, .0, .085, .212, .250, .050, .32, .018, pc)):
            for i in range(cnt): f = i / (cnt - 1); d = V((-1, -s * .14 * f, .05 + .12 * f)).normalized(); P.add(W(x1 + (x0 - x1) * f, z0 + (z1 - z0) * f, of - f * .012), d, (nn - d * nn.dot(d)).normalized(), L * R.uniform(.94, 1.05), w, m, .05)
    for i in range(9): f = i / 4 - 1; d = V((-1, f * .35, .28)).normalized(); nn = V((.2, f * .4, 1)); P.add(V((-.215, f * .035, .235 + dz)), d, (nn - d * nn.dot(d)).normalized(), .085, .24, pw if male else pc, .1)
    b = M(); bk = mat('bec_c' + tag, (.62, .44, .04) if male else (.52, .24, .05), .38, coat=.2); lg = mat('patte_c', (.72, .23, .03), .5); dk = mat('pupille_p', (.006, .005, .004), .04, coat=1)
    for zz, th in ((.002, .008), (-.0045, .005)): loft(b, [(hd.x + .036, 0, hd.z - .006 + zz, .015, th * 1.7, th), (hd.x + .058, 0, hd.z - .012 + zz, .0135, th, th * .7), (hd.x + .080, 0, hd.z - .017 + zz, .0165, th * .6, th * .5), (hd.x + .094, 0, hd.z - .018 + zz, .013, th * .45, th * .4), (hd.x + .101, 0, hd.z - .019 + zz, .003, .002, .002)], bk, 18)
    for s in (-1, 1):
        b.ball(tuple(hd + V((.016, s * .0315, .008))), .0066, dk, 16, (1, .6, 1)); b.ball((hd.x + .055, s * .0085, hd.z + .0005), .0022, dk, 8, (1.8, .8, .8))
        if not nage:
            x = -.01; b.tube([(x, s * .05, .115), (x + .008, s * .05, .06), (x, s * .05, .012)], [.011, .008, .009], lg, 12); pts = [V((x - .012, s * .05, .008))] + [V((x + .072 * math.cos(a), s * .05 + .072 * math.sin(a), .003)) for a in (-.55, -.28, 0, .28, .55)]; pts[2] = pts[2] * .5 + (pts[1] + pts[3]) * .25 - V((.008, 0, 0)); pts[4] = pts[4] * .5 + (pts[3] + pts[5]) * .25 - V((.008, 0, 0)); b.raw(pts, [(0, i, i + 1) for i in range(1, 5)], lg)
            for i in (1, 3, 5): b.tube([pts[0], pts[i]], [.006, .003], lg, 6)
    return join([o, P.obj(), b.obj()], 'canard')
