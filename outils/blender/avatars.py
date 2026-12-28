"""Portraits des jeunes fermiers. Usage : python avatars.py <dossier> [avatar1 ...]
Visages : maillage et cibles du projet MakeHuman, publiés sous licence CC0 (voir makehuman/LICENSE.ASSETS.md)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from mathutils.bvhtree import BVHTree
COU = .034        # hauteur de l'encolure
MH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'makehuman')

def cible(nom):
    out = {}
    for l in open(f'{MH}/{nom}.target'):
        if l[0] != '#' and l.strip(): a = l.split(); out[int(a[0])] = V((float(a[1]), float(a[2]), float(a[3])))
    return out

def charger(race, genre, extra):
    P, G, g = [], {}, None
    for l in open(f'{MH}/base.obj'):
        t = l.split()
        if not t: continue
        if t[0] == 'v': P.append(V(map(float, t[1:4])))
        elif t[0] == 'g': g = t[1]
        elif t[0] == 'f': G.setdefault(g, []).append([int(x.split('/')[0]) - 1 for x in t[1:]])
    bb = .42
    for n, w in [(f'{race}-{genre}-child', 1 - bb), (f'{race}-{genre}-baby', bb), (f'universal-{genre}-child-averagemuscle-averageweight', 1 - bb), (f'universal-{genre}-baby-averagemuscle-averageweight', bb), (f'sourire-{race}', .54), ('mouth-scale-horiz-decr', .38), (f'sourcilg-{race}', .25), (f'sourcild-{race}', .25), ('head-fat-incr', .10), ('l-eye-scale-incr', .95), ('r-eye-scale-incr', .95)] + extra:
        for i, d in cible(n).items(): P[i] += d * w
    jn = [P[i] for f in G['joint-neck'] for i in f]; jn = sum(jn, V((0, 0, 0))) / len(jn); dec = V((0, .535 - jn.y, -jn.z))      # base du cou toujours au même endroit
    for p in P: p += dec
    # bras ramenés le long du corps
    for i, p in enumerate(P):
        s = 1 if p.x > 0 else -1; q = V((s * .86, .02, .05)); t = max(0, min(1, (abs(p.x) - .72) / .42)); t = t * t * (3 - 2 * t)
        if t > 0 and p.y < .75: P[i] = q + Matrix.Rotation(-s * .72 * t, 3, 'Z') @ (p - q)
    # épaules plus étroites, comme chez un enfant
    for p in P:
        if p.y < .75: t = min(1, (.75 - p.y) / .5); p.x *= 1 - .20 * t; p.z *= 1 - .10 * t
    return [V((p.x, -p.z, p.y)) / 10 for p in P], G      # visage vers -Y, unités : mètres

def maille(P, faces, m, nom, sub=1, poids=None, epais=0, garde=None):
    ix, vs, fs = {}, [], []
    for f in faces:
        if garde and not all(garde(P[i]) for i in f): continue
        for i in f:
            if i not in ix: ix[i] = len(vs); vs.append(P[i])
        fs.append([ix[i] for i in f])
    me = bpy.data.meshes.new(nom); me.from_pydata(vs, [], fs); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(fs))
    for n, w in (poids or {}).items():
        a = me.attributes.new(n, 'FLOAT', 'POINT')
        for i, k in ix.items(): a.data[k].value = w.get(i, 0)
    o = add(me, nom)
    if epais: s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = epais; s.offset = 1
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o

def poids(*noms):
    w = {}
    for n in noms:
        c = cible(n); mx = max(d.length for d in c.values())
        for i, d in c.items(): w[i] = max(w.get(i, 0), d.length / mx)
    return w

def peau_mat(col, levre, joue):
    m = mat('peau', col, .48, spec=.35); n, L = m.node_tree.nodes, m.node_tree.links; b = n.get('Principled BSDF')
    def att(k): a = n.new('ShaderNodeAttribute'); a.attribute_name = k; return a.outputs['Fac']
    def rampe(f, a, z, h=1): r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = z; r.inputs[4].default_value = h; L.new(f, r.inputs[0]); return r.outputs[0]
    def mel(f, a, c): x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(f, x.inputs[0]); L.new(a, x.inputs[6]) if not isinstance(a, tuple) else setattr(x.inputs[6], 'default_value', (*a, 1)); x.inputs[7].default_value = (*c, 1); return x.outputs[2]
    tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 28; t.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], t.inputs['Vector'])
    c = mel(rampe(t.outputs['Fac'], .35, .75, .5), col, tuple(a * f for a, f in zip(col, (1.0, .84, .80)))); c = mel(rampe(att('joue'), .15, .95, .50), c, joue); c = mel(rampe(att('nez'), .4, 1, .30), c, joue); c = mel(rampe(att('levre'), .22, .60, .85), c, levre)
    L.new(c, b.inputs['Base Color']); b.inputs['Subsurface Weight'].default_value = .22; b.inputs['Subsurface Radius'].default_value = (.009, .003, .0016); b.inputs['Subsurface Scale'].default_value = 1
    p = n.new('ShaderNodeTexNoise'); p.inputs['Scale'].default_value = 900; p.inputs['Detail'].default_value = 2; L.new(tc.outputs['Object'], p.inputs['Vector']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .10; bp.inputs['Distance'].default_value = .0006; L.new(p.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m

def oeil_mat(iris):
    m = mat('oeil_enfant', (.8, .79, .77), .05, spec=.6, coat=1); n, L = m.node_tree.nodes, m.node_tree.links; tc = n.new('ShaderNodeTexCoord').outputs['Object']; b = n.get('Principled BSDF')
    d = n.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = (0, -1, 0); L.new(tc, d.inputs[0]); r = n.new('ShaderNodeValToRGB'); L.new(d.outputs['Value'], r.inputs[0]); e = r.color_ramp.elements
    for p, c in ((.195, (.003, .003, .003)), (.215, tuple(a * 1.7 for a in iris)), (.36, iris), (.445, tuple(a * .25 for a in iris))): x = e.new(p); x.color = (*c, 1)
    e[0].color = (.003, .003, .003, 1); e[-1].color = (.78, .74, .70, 1); x = e.new(.485); x.color = (.76, .74, .72, 1); L.new(r.outputs[0], b.inputs['Base Color']); return m

def cheveux_mat(c, nom='cheveux', rough=.32):
    m = bpy.data.materials.new(nom); m.use_nodes = True; n, L = m.node_tree.nodes, m.node_tree.links; h = n.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'
    h.inputs['Color'].default_value = (*c, 1); h.inputs['Roughness'].default_value = rough; h.inputs['Radial Roughness'].default_value = .4; [setattr(i, 'default_value', .3) for i in h.inputs if i.name in ('Random Color', 'Random Roughness')]
    L.new(h.outputs[0], n.get('Material Output').inputs[0]); return m

def brins(L, m, r0, r1, nom='brins'):
    """Vrais cheveux : une courbe fine par brin."""
    c = bpy.data.hair_curves.new(nom); c.add_curves([len(p) for p in L]); c.position_data.foreach_set('vector', [x for p in L for q in p for x in q])
    ra = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', [r0 + (r1 - r0) * (i / (len(p) - 1)) ** 2 for p in L for i in range(len(p))]); c.materials.append(m); return add(c, nom)

def enfant(race, genre, peau, levre, joue, iris, chev, coiffure, haut, carreaux, sal, chap=None, extra=()):
    P, G = charger(race, genre, list(extra)); W = {'levre': poids('mouth-upperlip-volume-incr', 'mouth-lowerlip-volume-incr'), 'joue': poids('l-cheek-volume-incr', 'r-cheek-volume-incr'), 'nez': poids('nose-volume-incr')}
    corps = maille(P, G['body'], peau_mat(peau, levre, joue), 'corps', 1, W, garde=lambda p: p.z > -.28); tete = [p for f in G['body'] for p in (P[i] for i in f) if p.z > .16]
    top = max(p.z for p in tete); C = V((0, (min(p.y for p in tete) + max(p.y for p in tete)) / 2 + .006, top - .078))
    # yeux
    om = oeil_mat(iris); cils = []
    for s, k in ((1, 'l'), (-1, 'r')):
        q = [P[i] for f in G[f'helper-{k}-eye'] for i in f]; lo = V([min(p[i] for p in q) for i in range(3)]); hi = V([max(p[i] for p in q) for i in range(3)]); c = (lo + hi) / 2; r = (hi.x - lo.x) / 2
        b = M(); b.ball((0, 0, 0), 1, om, 48); o = b.obj('oeil', c, 0, r); o.rotation_euler = (.0, 0, -s * .02)
        for bande, L in (('2', .0034),):
            lash = [P[i] for f in G[f'helper-{k}-eyelashes-{bande}'] for i in f]; xs = sorted(lash, key=lambda p: p.x); x0, x1 = xs[0].x, xs[-1].x
            for i in range(90):
                x = x0 + (x1 - x0) * (i + R.random()) / 90; near = [p for p in lash if abs(p.x - x) < (x1 - x0) * .09]
                if len(near) < 2: continue
                a = min(near, key=lambda p: (p - c).length).copy(); a.x = x; d = (a - c).normalized(); up = 1 if bande == '2' else -1; out = V(((x - c.x) * 9, -1, up * .35)).normalized(); l = L * R.uniform(.7, 1.1)
                cils.append([a, a + out * l * .5, a + out * l * .85 + V((0, 0, up * l * .25)), a + out * l + V((0, 0, up * l * .55))])
    noir = cheveux_mat((.012, .009, .008), 'cils'); brins(cils, noir, .00016, .00004, 'cils')
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(corps, dg); hm = cheveux_mat(chev)
    def peau_sous(p, d=None): return bv.find_nearest(p)
    # sourcils : brins couchés le long de l'arcade
    eb = []; ey = max((P[i] for f in G['helper-l-eye'] for i in f), key=lambda p: p.z)
    for s in (-1, 1):
        for _ in range(330):
            t = R.random(); x = .0105 + .032 * t; z = ey.z + .0078 + .0060 * math.sin(math.pi * (.18 + .62 * t)) - .002 * t + R.uniform(-.0021, .0021) * (1.05 - t * .7)
            q, n, _, _ = bv.ray_cast(V((s * x, -.3, z)), V((0, 1, 0)))
            if q is None: continue
            d = V((s * 1, 0, .55 - .95 * t + R.uniform(-.15, .15))); d = (d - n * d.dot(n)).normalized(); eb.append([q, q + d * .0032 + n * .0007, q + d * .0062 + n * .0004])
    brins(eb, cheveux_mat(tuple(a * .55 for a in chev), 'sourcils'), .00013, .00005, 'sourcils')
    # cheveux
    ef = .0 if coiffure != 'frises' else 0; B = []
    def racine():
        while True:
            a = R.uniform(-math.pi, math.pi); ph = math.acos(R.uniform(-.55, 1)); d = V((math.sin(ph) * math.sin(a), -math.sin(ph) * math.cos(a), math.cos(ph)))     # a = 0 : visage
            f = abs(a); lim = 1.02 + .10 * math.cos(2 * a) * (f < 1.0) if f < 1.0 else (1.02 + (f - 1.0) * .9 if f < 1.5 else (1.50 if f < 1.75 else 2.0))
            if 1.42 < f < 1.95 and ph > 1.42: continue      # autour de l'oreille
            if ph > lim - R.random() ** 3 * .10: continue
            q, n, _, _ = bv.ray_cast(C + d * .3, -d)
            if q is not None: return q, n, a, ph
    def pousse(q, n, flux, L, ep, pas=14, grav=.0, stop=None, colle=lambda p: True):
        """Avance le brin sur le crâne, à une distance donnée de la peau, puis le laisse tomber."""
        pts = [q - n * .0015]; p = q + n * min(ep, .003); d = flux(p, n); h = L / pas; off = ep
        for i in range(pas):
            pts.append(p.copy()); t = flux(p, n); d = (d * .55 + t * .45 + V((0, 0, -grav * (i / pas)))).normalized(); p = p + d * h; w, m_, _, _ = bv.find_nearest(p)
            v = p - w; dd = v.dot(m_); e = off * min(1, .35 + i / 5)
            if dd < e: p = w + m_ * e; n = m_
            elif colle(p): p = w + m_ * e; n = m_
            if stop and stop(p): break
        return pts
    bruit = lambda p, k=60: V((N3(p * k), N3(p * k + V((9, 0, 0))), N3(p * k + V((0, 9, 0)))))
    N3 = noise.noise; cr = C + V((0, .03, .07))     # épi, sommet arrière
    if coiffure in ('court', 'tresses', 'long'):
        def fl(p, n):
            if coiffure == 'court': d = V((.35 * (1 if p.x > .012 else -1) if p.y > C.y - .03 else .55, -1 if p.y < C.y + .03 else .5, -.55))
            elif coiffure == 'tresses': d = V(((1.1 if p.x > 0 else -1.1) if abs(p.x) > .004 else p.x * 9, 1.5, .1)) if p.y < C.y - .028 else V((p.x * 9, .15, -.9)) if p.z > C.z - .05 else V(((1 if p.x > 0 else -1) * .9, .2, -.5))
            elif p.y < C.y - .035 and abs(p.x) < .046: d = V((p.x * 3, -.8, -1))      # frange
            elif p.z < C.z - .035: d = V((-p.x * 1.2 if abs(p.x) > .078 else p.x * 2, 1.1 if p.y < C.y - .012 else 0, -1))
            else: d = V((p.x * 16, .9 if p.y < C.y else (p.y - C.y) * 6, -.8))
            d = d + bruit(p, 45) * .28; return (d - n * d.dot(n)).normalized()
        for _ in range({'court': 15000, 'tresses': 15000, 'long': 34000}[coiffure]):
            q, n, a, ph = racine(); e = R.random()
            if coiffure == 'court': B.append(pousse(q, n, fl, R.uniform(.028, .050), .002 + .008 * e * (0.5 if chap else 1), 9))
            elif coiffure == 'tresses': B.append(pousse(q, n, fl, .14, .001 + .0035 * e, 16, .1, lambda p: abs(p.x) > .060 and p.z < C.z - .050 or p.z < C.z - .075))
            else:
                frange = abs(a) < .80 and ph < 1.2; br = (pousse(q, n, fl, max(.012, (1.13 - ph) * .098 + R.uniform(-.004, .004)) if frange else R.uniform(.20, .23), .002 + .009 * e, 20 if not frange else 10, .9 if not frange else .3, None, lambda p: p.z > C.z - .035))
                if not any((p.y < C.y - .034 and abs(p.x) < .056 and p.z < C.z + .012) or abs(p.x) > .088 for p in br): B.append([p for p in br if p.z > .034 or p.y > .06] if len([p for p in br if p.z > .034]) > 3 else br[:2])
        if coiffure == 'long':      # rideau de cheveux derrière la nuque, pour ne pas voir le fond entre les mèches
            for _ in range(9000):
                a = R.uniform(-1.45, 1.45); e = R.random(); h = C.z - .015; x, y = math.sin(a) * (.060 + .010 * e), C.y + .012 + math.cos(a) * (.050 + .016 * e)
                B.append([V((x * (1 + .06 * t), y - .006 * t, h + (.036 - h) * t)) + bruit(V((x, y, t * .05)), 30) * .003 for t in [i / 9 for i in range(10)]])
        if coiffure == 'tresses':
            for s in (-1, 1):
                ax = curve([(s * .056, C.y + .014, C.z - .046), (s * .076, C.y - .006, C.z - .076), (s * .086, C.y - .034, C.z - .125), (s * .082, C.y - .052, C.z - .175), (s * .078, C.y - .058, C.z - .225)], 14); K = len(ax)
                for m_ in range(3):
                    for j in range(260):
                        u = j * 2.4; rr = math.sqrt(j / 260); pts = []
                        for i, c in enumerate(ax):
                            t = i / K; w = t * 2 * math.pi * 3.6 + m_ * 2.094; g = (1 - .35 * t) * min(1, .45 + t * 5); cx = c + V((math.sin(w) * .0085 * g, math.sin(2 * w) * .0045 * g, 0)); pts.append(cx + V((math.cos(u) * .0062 * rr * g, math.sin(u) * .0062 * rr * g, 0)) + bruit(cx + V((u, 0, 0)), 90) * .0006)
                        B.append(pts)
                e = ax[-1]; el = M(); el.ball(tuple(e + V((0, 0, .004))), .0085, mat('elastique', chap or (.6, .05, .05), .5), 18, (1, 1, .6)); el.ball(tuple(ax[9]), .0095, mat('elastique', chap or (.6, .05, .05), .5), 18, (1, 1, .55)); el.obj()
                for j in range(420): u = j * 2.4; rr = math.sqrt(j / 420); d = V((math.cos(u) * .008 * rr, math.sin(u) * .008 * rr, 0)); B.append([e + d * .6, e + d * 1.3 + V((0, 0, -.012)), e + d * .9 + V((0, 0, -.026 - R.random() * .008))])
        brins(B, hm, .00021, .00007)
    else:   # boucles serrées
        for _ in range(5200):
            q, n, a, ph = racine(); L = R.uniform(.016, .024) * (1 if ph < 1.2 else .7); d = (n + bruit(q, 200) * .5).normalized(); x = d.orthogonal().normalized(); x.rotate(Matrix.Rotation(R.uniform(0, 6.28), 3, d)); y = d.cross(x); r = R.uniform(.0016, .0028); tr = R.uniform(2.2, 3.4)
            for k in range(4): B.append([q + d * L * t + (x * math.cos(t * tr * 6.283 + k * .22) + y * math.sin(t * tr * 6.283 + k * .22)) * r * min(1, t * 4) for t in [i / 24 for i in range(25)]])
        brins(B, hm, .00016, .0001)
    vetements(P, G, haut, carreaux, sal)
    if chap: chapeau(C, top, chap)
    return C, top

def vetements(P, G, haut, carreaux, sal):
    sh = mat('chemise', haut, .9, spec=.15); n, L = sh.node_tree.nodes, sh.node_tree.links; tc = n.new('ShaderNodeTexCoord').outputs['Object']; b = n.get('Principled BSDF'); sp = n.new('ShaderNodeSeparateXYZ'); L.new(tc, sp.inputs[0]); src = None
    def ma(op, a, c): q = n.new('ShaderNodeMath'); q.operation = op; L.new(a, q.inputs[0]); (L.new(c, q.inputs[1]) if not isinstance(c, (int, float)) else setattr(q.inputs[1], 'default_value', c)); return q.outputs[0]
    ban = [ma('LESS_THAN', ma('PINGPONG', sp.outputs[i], .0085), .0034) for i in (0, 2)]; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(ma('MULTIPLY', ma('ADD', ban[0], ban[1]), .5), x.inputs[0]); x.inputs[6].default_value = (*haut, 1); x.inputs[7].default_value = (*carreaux, 1); L.new(x.outputs[2], b.inputs['Base Color'])
    def tissu(m, sc, st):
        n, L = m.node_tree.nodes, m.node_tree.links; tc = n.new('ShaderNodeTexCoord').outputs['Object']; w = n.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = sc; w.inputs['Detail'].default_value = 3; L.new(tc, w.inputs['Vector']); f = n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = 26; f.inputs['Detail'].default_value = 1; f.inputs['Distortion'].default_value = 1.2; L.new(tc, f.inputs['Vector'])
        b1 = n.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .55; b1.inputs['Distance'].default_value = .012; L.new(f.outputs['Fac'], b1.inputs['Height']); b2 = n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = st; b2.inputs['Distance'].default_value = .0008; L.new(w.outputs['Fac'], b2.inputs['Height']); L.new(b1.outputs[0], b2.inputs['Normal']); L.new(b2.outputs[0], n.get('Principled BSDF').inputs['Normal'])
    zc = min(p.z for p in P[13380:]) if False else COU
    nk = [P[i] for f in G['body'] for i in f if abs(P[i].z - zc - .008) < .006 and abs(P[i].x) < .07]; nx_ = max(p.x for p in nk); ny0, ny1 = min(p.y for p in nk), max(p.y for p in nk)
    tissu(sh, 700, .5); o = maille(P, G['helper-tights'], sh, 'chemise', 2, None, .004, lambda p: p.z > -.28 and not (p.z > zc - .004 and abs(p.x) < .062)); d = o.modifiers.new('g', 'DISPLACE'); d.strength = .006; d.mid_level = 0; bpy.context.view_layer.update(); bv = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
    je = mat('salopette', sal, .9, tuple(c * 1.55 for c in sal), 420, spec=.15); tissu(je, 900, .8); fil = mat('surpiqure', (.62, .36, .10), .7); bt = mat('bouton', (.60, .44, .18), .3, metal=1)
    # col rabattu, ouvert devant
    col = M(); K = 48; vs = []; cy = (ny0 + ny1) / 2; ry = (ny1 - ny0) / 2
    for i in range(K + 1):
        a = -math.pi * .95 + 2 * math.pi * .95 * i / K; fr = .5 - .5 * math.cos(a); u = V((math.sin(a), math.cos(a), 0)); pointe = max(0, (abs(a) / math.pi - .72) / .23)
        for e, z in ((.003, .000), (.0045, .013), (.0075, .015), (.0125, .010), (.0215 + .006 * pointe, -.004 - .013 * pointe)): vs.append(V((u.x * (nx_ + .002 + e * 1.15), cy + u.y * (ry + .003 + e * 1.15), zc + .006 + z - .018 * fr)))
    col.raw(vs, [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(K) for j in range(4)], sh, True); q = col.obj('col'); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0022; s = q.modifiers.new('u', 'SUBSURF'); s.render_levels = 1
    def pose(x, z, h, avant=True):
        w, nn, _, _ = bv.ray_cast(V((x, -.4 if avant else .4, z)), V((0, 1 if avant else -1, 0))); return (w + nn * h) if w is not None else V((x, 0, z))
    zt = zc - .066; d = M(); vs = []; nx, nz = 18, 16; f = lambda i, j: ((-.050 + .100 * i / nx) * (1 + .22 * (1 - j / nz)), zt - .16 + .16 * j / nz)
    lis = lambda x, z, h: sum((pose(x + a, z + c, h) for a in (-.010, 0, .010) for c in (-.008, 0, .008)), V((0, 0, 0))) / 9
    vs = [lis(*f(i, j), .0045) for i in range(nx + 1) for j in range(nz + 1)]; d.raw(vs, [(i * (nz + 1) + j, (i + 1) * (nz + 1) + j, (i + 1) * (nz + 1) + j + 1, i * (nz + 1) + j + 1) for i in range(nx) for j in range(nz)], je, True); o = d.obj('bavette'); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0035; s.offset = 1
    k = M(); bord = lambda e: [lis(x, z, .0092) for x, z in [(-.050 * 1.1 + e, zt - .12), (-.050 + e, zt - e), (.050 - e, zt - e), (.050 * 1.1 - e, zt - .12)]]
    for e in (.004, .0065):
        q = [(-.050 - .008 + e, zt - .12), (-.050 + e, zt - e), (.050 - e, zt - e), (.050 + .008 - e, zt - .12)]
        for a, c in zip(q, q[1:]):
            m_ = 34
            for i in range(m_): t = (i + .15) / m_; u = (i + .75) / m_; k.tube([lis(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, .0088), lis(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, .0088)], .00055, fil, 5, False)
    for s in (-1, 1):
        pts = [lis(s * (.040 + .010 * t), zt - .014 + (.066 - .012) * t, .010 - .002 * t) for t in (0, .33, .66, 1)]
        for y in (-.030, -.012, .006, .024, .040): g = bv.ray_cast(V((s * .054, y, zc + .08)), V((0, 0, -1)))[0]; pts.append((g or pts[-1]) + V((0, -.002 if y < 0 else 0, .008)))
        c = curve(pts, 6); vs = []
        for p in c: vs += [p + V((-.0085, 0, 0)), p + V((.0085, 0, 0))]
        r = M(); r.raw(vs, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(c) - 1)], je, True); q = r.obj('bretelle'); m_ = q.modifiers.new('s', 'SOLIDIFY'); m_.thickness = .0032; m_.offset = 0
        p = lis(s * .040, zt - .012, .0145); T = Matrix.Translation(p) @ Matrix.Rotation(math.pi / 2, 4, 'X'); k.lathe([(.0062, 0), (.0066, .0012), (.0052, .0022), (.0040, .0016), (.001, .0018)], bt, 26, T)
        k.tube([p + V((s_ * .0098, .001, -.002)) for s_ in (-1, 1)], .0011, bt, 8); k.tube(curve([p + V((-.0098, .001, -.002)), p + V((-.0098, .001, .012)), p + V((.0098, .001, .012)), p + V((.0098, .001, -.002))], 3), .0011, bt, 8)
    for z in (zc - .040, zc - .068): p = lis(0, z, .0065); k.lathe([(.0045, 0), (.0045, .0012), (.0034, .0016), (.001, .0010)], mat('nacre', (.75, .72, .66), .25, coat=.5), 20, Matrix.Translation(p) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    k.obj('details')

def chapeau(C, top, ruban):
    T = Matrix.Translation((0, C.y + .008, top - .047)) @ Matrix.Rotation(-.10, 4, 'X'); h = M(); st = mat('chapeau', (.50, .32, .11), .8, (.74, .54, .24), 160, .8, 500); a0, b0 = .069, .0865
    def tresse(r, z, tw, f=1): # paille tressée : deux brins ondulés
        for ph in (0, math.pi): h.tube([(a0 * r * math.cos(t), b0 * r * math.sin(t), z(t) + .0011 * math.sin(t * tw + ph)) for t in [2 * math.pi * k / 220 for k in range(221)]], .00145 * f, st, 5, False, T)
    for i in range(24): r = 1.02 + .46 * i / 23; tresse(r, lambda t, q=i / 23: .004 + .012 * math.cos(2 * t) * q - .006 * q + .003 * math.sin(5 * t) * q, 60 + (i % 2) * 7)
    for i in range(40):
        q = i / 39; r = 1.02 * math.sqrt(max(.0006, 1 - max(0, (q - .42) / .58) ** 2.6)); tresse(r, lambda t, z=.004 + .060 * min(1, q / .80) - (.006 if q > .9 else 0): z, 60)
    h.lathe([(1.045, .006), (1.05, .008), (1.045, .024), (1.04, .026)], mat('ruban', ruban, .55, tuple(c * .8 for c in ruban), 300, .3, 900), 72, T @ Matrix.Diagonal((a0, b0, 1, 1))); h.obj('chapeau')

L = {'avatar1': dict(race='caucasian', genre='male', peau=(.64, .30, .175), levre=(.50, .17, .14), joue=(.70, .25, .17), iris=(.10, .16, .20), chev=(.17, .075, .028), coiffure='court', haut=(.55, .05, .035), carreaux=(.10, .012, .012), sal=(.035, .075, .16), chap=(.45, .03, .025)),
     'avatar2': dict(race='caucasian', genre='female', peau=(.70, .34, .205), levre=(.58, .20, .17), joue=(.76, .28, .20), iris=(.10, .15, .06), chev=(.36, .185, .06), coiffure='tresses', haut=(.80, .56, .13), carreaux=(.72, .70, .62), sal=(.04, .09, .19), chap=(.07, .22, .36)),
     'avatar3': dict(race='african', genre='male', peau=(.155, .066, .033), levre=(.17, .055, .042), joue=(.18, .062, .035), iris=(.045, .018, .008), chev=(.014, .010, .008), coiffure='frises', haut=(.07, .27, .10), carreaux=(.60, .62, .50), sal=(.04, .08, .16)),
     'avatar4': dict(race='asian', genre='female', peau=(.56, .28, .145), levre=(.50, .16, .13), joue=(.62, .23, .15), iris=(.055, .022, .010), chev=(.020, .013, .010), coiffure='long', haut=(.55, .20, .32), carreaux=(.75, .62, .66), sal=(.05, .045, .10))}
if __name__ == '__main__':
    out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True); PX = int(os.environ.get('PX', 640)); SP = int(os.environ.get('SP', 96))
    for n, kw in L.items():
        if len(sys.argv) > 2 and n not in sys.argv[2:]: continue
        s = reset(SP, PX, PX); s.view_settings.exposure = .15; s.view_settings.look = 'AgX - Medium High Contrast'; light(38, -38, 2.6, .10, (1, .93, .84), angle=6); s.render.film_transparent = True
        s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.cycles.transparent_max_bounces = 16; C, top = enfant(**kw)
        l = bpy.data.lights.new('contre', 'AREA'); l.energy = 3.2; l.size = .5; l.color = (.85, .92, 1); o = add(l, 'contre', (.55, .5, C.z + .35)); o.rotation_euler = (V((0, 0, C.z)) - o.location).to_track_quat('-Z', 'Y').to_euler()
        camera((.16, -1.75, C.z + .02), (0, 0, C.z - (.030 if kw.get('chap') else .050)), 164 if kw.get('chap') else 176); render(f'{out}/{n}.png')
