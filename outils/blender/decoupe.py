"""Découpes communes aux soins des nouveaux animaux (jeu_amis.py) et aux nouveaux lieux (jeu_lieux.py) :
un décor vide d'un côté, chaque objet de l'autre avec son ombre, et des petits objets de décor partagés."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from scenes import SAISON, herbe, feuille, N
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 36; H = W * 3 // 4
QUOI = sys.argv[4].split(',') if len(sys.argv) > 4 else []
SEULES = sys.argv[5].split(',') if len(sys.argv) > 5 else []      # « -decor » pour ne pas refaire le décor
ESSAI = W < 1000      # petit rendu : tout montrer dans une seule image, avec la mise en place finale
P5 = (.03, .03, .025, .03)

def depart(expo=-.35):
    s = reset(SP, W, H); s.render.image_settings.quality = 96; s.view_settings.exposure = expo; return s
def pose(b, name, loc, rot=0, scale=1, inc=None):
    o = add(b, name, loc, rot, scale) if not isinstance(b, M) else b.obj(name, loc, rot, scale)
    if inc: o.rotation_euler = inc
    return o
def decouper(fichier, J, liste, points, tout=(), vides=()):
    """J : nom -> objets. liste : (nom, noms montrés). tout : ce que montre l'essai. vides : ce qui reste dans le décor vide."""
    s = bpy.context.scene; bpy.context.view_layer.update(); mobiles = {q for L in J.values() for o in L for q in [o, *o.children_recursive]}; P = {}
    fixes = [o for o in s.objects if o.type == 'MESH' and o not in mobiles and not o.hide_render]
    def pt(p): q = world_to_camera_view(s, s.camera, V(p)); return [round(q.x, 5), round(1 - q.y, 5)]
    def voir(noms):
        for n, L in J.items():
            for o in L:
                for q in [o, *o.children_recursive]: q.hide_render = n not in noms
    if ESSAI: voir(tout or [n for n in J]); render(f'{OUT}/{fichier}-essai.jpg'); print({k: pt(v) for k, v in points.items()}); return
    if not SEULES or 'decor' in SEULES: voir(vides); render(f'{OUT}/{fichier}-vide.jpg')
    if SEULES == ['decor']: return
    for o in fixes: o.is_shadow_catcher = True
    s.render.film_transparent = True; s.render.use_persistent_data = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.use_border = s.render.use_crop_to_border = True
    for el in liste:
        nom, noms = el[0], el[1] if len(el) > 1 else (el[0],); mx0, mx1, my0, my1 = el[2] if len(el) > 2 else P5
        q = [world_to_camera_view(s, s.camera, o.matrix_world @ V(c)) for n in noms for o in J[n] for c in o.bound_box]
        a, b = max(0, min(p.x for p in q) - mx0), min(1, max(p.x for p in q) + mx1); c, d = max(0, min(p.y for p in q) - my1), min(1, max(p.y for p in q) + my0)
        a, b, c, d = math.floor(a * W), math.ceil(b * W), math.floor(c * H), math.ceil(d * H); r = s.render; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a / W, b / W, c / H, d / H
        voir(noms); P[nom] = [round(v, 5) for v in (a / W, 1 - d / H, (b - a) / W, (d - c) / H)]; f = f'{OUT}/{fichier}--{nom}.png'
        if (not SEULES and not os.path.exists(f)) or nom in SEULES or (SEULES == ['-decor'] and not os.path.exists(f)): render(f)
    json.dump(dict(pos=P, points={k: pt(v) for k, v in points.items()}), open(f'{OUT}/lieu-{fichier}.json', 'w'), indent=1)

# ---------------------------------------------------------------- matières souvent utiles
def bois(n='planche', c=(.40, .25, .12), c2=(.54, .36, .19), k=5): return mat(n, c, .62, c2, k, .35, 30, coat=.08)
def zinc(): return mat('zinc', (.42, .47, .47), .35, (.55, .60, .60), 14, metal=.85)
def fonte(): return mat('fonte', (.035, .036, .04), .45, (.06, .06, .065), 12, .15, 40, metal=.5)
def cuivre(): return mat('cuivre', (.62, .25, .11), .24, (.74, .36, .18), 5, metal=.95)
def gres(n='gres', c=(.50, .33, .20), c2=(.62, .44, .28)): return mat(n, c, .45, c2, 8, .1, 30, coat=.3)
def blanc(n='email', c=(.84, .82, .76)): return mat(n, c, .3, coat=.4)
def toile_(n='jute', c=(.46, .33, .18), c2=(.60, .45, .27)): return mat(n, c, .92, c2, 40, .7, 120)
def pierre(n='pierre_mur', c=(.38, .35, .30), c2=(.54, .50, .43)): return mat(n, c, .9, c2, 4, .7, 14)
def farine(): return mat('farine', (.84, .80, .70), .95, (.92, .89, .82), 12, .4, 40)
def eau_(): return mat('eau_b', (.10, .20, .22), .03, spec=1, coat=1)

# ---------------------------------------------------------------- objets partagés
def sac(plein=1., ouvert=True, contenu=None, tag='jute'):
    """Sac de toile debout, 70 cm de haut quand il est plein. contenu : matière visible en haut."""
    b = M(); t = toile_(tag); h = .30 + .40 * plein; r = .20 + .03 * plein; n = 34; prof = [(.001, 0), (r * .92, 0), (r * 1.08, .05), (r * 1.12, h * .35), (r * 1.02, h * .75), (r * .86, h * .95)]
    if ouvert: prof += [(r * .92, h), (r * 1.0, h + .04), (r * .98, h - .01), (r * .82, h - .05)]
    else: prof += [(r * .42, h * 1.02), (r * .16, h * 1.06), (r * .30, h * 1.16), (r * .38, h * 1.24), (.001, h * 1.18)]
    v = []; f = []
    for i, (q, z) in enumerate(prof):
        for k in range(n): a = 2 * math.pi * k / n; e = 1 + .05 * math.sin(a * 5 + i) + .03 * math.sin(a * 11 + i * 2.2); v.append((q * e * math.cos(a), q * e * .82 * math.sin(a), z + (.012 * math.sin(a * 4) if i > 2 else 0)))
    for i in range(len(prof) - 1):
        for k in range(n): f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    b.raw(v, f, t, True)
    if ouvert and contenu: b.lathe([(.001, h - .01), (r * .5, h - .03), (r * .90, h - .07)], contenu, 28, Matrix.Diagonal((1, .82, 1, 1)))
    if not ouvert: b.tube([(r * .20 * math.cos(a), r * .17 * math.sin(a), h * 1.06) for a in [2 * math.pi * i / 20 for i in range(21)]], .012, mat('ficelle', (.30, .16, .06), .8), 8)
    return b.mesh('sac')
def cruche(contenu=None, col=None):
    b = M(); m = col or gres(); b.lathe([(.001, 0), (.10, 0), (.135, .06), (.145, .14), (.11, .25), (.075, .31), (.085, .37), (.078, .372), (.066, .31), (.10, .24), (.13, .14), (.12, .06), (.001, .02)], m, 40)
    b.tube(curve([(-.10, 0, .30), (-.19, 0, .29), (-.21, 0, .20), (-.135, 0, .12)]), .014, m, 10)
    if contenu: b.lathe([(.001, .335), (.07, .336)], contenu, 30)
    return b.mesh('cruche')
def bol(r=.30, h=.20, m=None):
    b = M(); m = m or gres(); b.lathe([(.001, 0), (r * .45, 0), (r * .50, .015), (r * .85, h * .5), (r, h), (r * 1.03, h + .008), (r * .97, h + .010), (r * .80, h * .52), (r * .42, .035), (.001, .03)], m, 56); return b.mesh('bol')
def cagette(l=.8, p=.48, h=.28, m=None):
    ml = m or mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30); b = M()
    for s in (-1, 1):
        for z in (h * .25, h * .68): b.box((0, s * p / 2, z), (l, .02, h * .32), ml); b.box((s * l / 2, 0, z), (.02, p, h * .32), ml)
        for t in (-1, 1): b.box((s * (l / 2 - .02), t * (p / 2 - .02), h / 2), (.04, .04, h), ml)
    b.box((0, 0, .02), (l, p, .02), ml); return b.mesh('cagette')
def panier(l=1., anse=True):
    w = mat('osier', (.38, .21, .09), .7, (.55, .34, .16), 30, 1, 70); b = M(); f = lambda q: .20 + .055 * math.sin(q * 1.9)
    for i in range(9): r = f(i / 9); b.tube([(r * math.cos(t) * 1.15, r * math.sin(t), .02 + i * .021) for t in [2 * math.pi * j / 36 for j in range(37)]], .0135, w, 8, False)
    for j in range(26): t = 2 * math.pi * j / 26; b.tube([(f(q) * math.cos(t) * 1.15, f(q) * math.sin(t), .01 + q * .195) for q in (0, .5, 1)], .009, w, 6, False)
    b.lathe([(.001, .015), (.2, .015)], w, 30)
    if anse: b.tube([(math.cos(t) * .28, 0, .19 + math.sin(t) * .27) for t in [math.pi * j / 18 for j in range(19)]], .015, w, 10)
    return b.mesh('panier')
def bocal(contenu=None, r=.085, h=.20, couvercle=None, plein=1.):
    v = mat('verre', (.80, .86, .86), .05, spec=1, coat=1); n = v.node_tree.nodes['Principled BSDF']; n.inputs['Transmission Weight'].default_value = 1; n.inputs['IOR'].default_value = 1.12; b = M()
    b.lathe([(.001, 0), (r, 0), (r * 1.04, .015), (r * 1.04, h * .80), (r * .84, h * .92), (r * .84, h), (r * .80, h)], v, 40)
    if contenu: b.lathe([(.001, .008), (r * .97, .008), (r * .98, h * .78 * plein), (.001, h * .78 * plein)], contenu, 40)
    if couvercle: b.lathe([(.001, h + .03), (r * .90, h + .03), (r * .92, h), (r * .92, h - .025)], couvercle, 40)
    return b.mesh('bocal')
def manivelle(L=.26, m=None, rayon=0):
    """Manivelle dans le plan XZ, axe vers -Y : bras et poignée de bois. rayon : ajoute une roue."""
    f = m or fonte(); b = M(); b.tube([(0, .04, 0), (0, -.06, 0)], .032, f, 16); b.box((0, -.05, L / 2), (.045, .022, L), f); b.tube([(0, -.05, L), (0, -.20, L)], [.022, .026], bois('poignee_b', (.42, .16, .06), (.54, .24, .10)), 14); b.ball((0, -.20, L), .027, bois('poignee_b'), 12)
    if rayon:
        b.tube([(rayon * math.cos(a), 0, rayon * math.sin(a)) for a in [2 * math.pi * i / 48 for i in range(49)]], .022, f, 12, False)
        for i in range(5): a = i * 1.2566 + .6; b.tube([(0, 0, 0), (rayon * math.cos(a), 0, rayon * math.sin(a))], .013, f, 8)
    return b.mesh('manivelle')
def manivelles(J, loc, L=.26, n=8, m=None, rayon=0, scale=1, rz=0, nom='tour'):
    """n images de la manivelle, une par position."""
    me = manivelle(L, m, rayon)
    for i in range(n): o = add(me, nom, loc, 0, scale); o.rotation_euler = (0, 2 * math.pi * i / n, rz); J[f'{nom}{i}'] = [o]
    return [(f'{nom}{i}',) for i in range(n)]
def etagere(l, m=None, z=0):
    b = M(); m = m or bois('etagere', (.30, .18, .09), (.42, .27, .14)); b.box((0, 0, z), (l, .30, .045), m)
    for s in (-1, 1): b.box((s * l * .38, .10, z - .11), (.05, .05, .2), m); b.tube([(s * l * .38, .12, z - .2), (s * l * .38, -.10, z - .03)], .018, m, 8)
    return b
def table(l=4.6, p=1.25, y=-.15, n=6, c=None, z=0.):
    m = c or mat('table', (.30, .165, .075), .5, (.43, .26, .13), 1.6, .3, 34, coat=.15); b = M(); q = p / n
    for i in range(n): b.box((0, y - p / 2 + q * (i + .5), z - .035), (l, q - .012, .07), m)
    b.box((0, y - p / 2 + .05, z - .14), (l - .1, .05, .14), m)
    for s in (-1, 1): b.box((s * (l / 2 - .15), y - p / 2 + .12, z - .55), (.12, .12, 1.0), m)
    return b.obj('table', bevel=.008)
def briques(b, x0, x1, z0, z1, y, m, joint, w=.24, h=.085, T=None):
    """Mur de briques, face vers -Y."""
    b.box(((x0 + x1) / 2, y + .06, (z0 + z1) / 2), (x1 - x0, .08, z1 - z0), joint); k = 0; z = z0
    while z < z1 - .01:
        x = x0 - (w / 2 if k % 2 else 0)
        while x < x1 - .01:
            a, c = max(x, x0), min(x + w - .012, x1)
            if c - a > .03: b.box(((a + c) / 2, y + R.uniform(-.004, .004), z + (h - .012) / 2), (c - a, .06, h - .012), m[R.randrange(len(m))])
            x += w
        z += h; k += 1
def fenetre_jour(x, z, w=1.1, h=1.2, y=1.25, haie=True):
    """Fenêtre à petits carreaux ouverte sur le jour."""
    c = mat('cadre', (.80, .78, .73), .5); b = M()
    for dx in (-w / 2, 0, w / 2): b.box((x + dx, y - .02, z), (.07, .10, h + .07), c)
    for dz in (-h / 2, 0, h / 2): b.box((x, y - .02, z + dz), (w + .07, .09, .06 if dz else .045), c)
    b.box((x, y - .08, z - h / 2 - .05), (w + .24, .22, .05), c); b.obj('fenetre', bevel=.006)
def mur_perce(x0, x1, z0, z1, trou, y, m, ep=.10):
    """Mur plein avec un trou rectangulaire (x, z, largeur, hauteur)."""
    x, z, w, h = trou; b = M()
    for a, c, d, e in ((x0, x - w / 2, z0, z1), (x + w / 2, x1, z0, z1), (x - w / 2, x + w / 2, z0, z - h / 2), (x - w / 2, x + w / 2, z + h / 2, z1)):
        if c > a and e > d: b.box(((a + c) / 2, y, (d + e) / 2), (c - a, ep, e - d), m)
    return b.obj('mur')
def dehors(k='ete', y=9, z=-1.2):
    """Ce qu'on voit par la fenêtre : de l'herbe et des arbres."""
    S = SAISON[k]; gm = mat('sol' + k, S['g'][0], .9, S['g'][1], .4, .3, 9); grid(90, 60, 1.2, lambda x, Y: .15 * N(V((x * .2, Y * .2, 0))), gm, (0, y + 30, z)); t = tree(feuille(S, k), 6, 5200, k == 'hiver', None, .2, 7)
    for i in range(9): add(t, 'arbre', (-14 + i * 3.4 + R.uniform(-1, 1), y + 7 + R.uniform(-2, 3), z), i * 1.7, R.uniform(.7, 1.05))
def lampe(loc, e=60, size=3, cible=(0, 0, .2), col=(1, .93, .82)):
    l = bpy.data.lights.new('douce', 'AREA'); l.energy = e; l.size = size; l.color = col; o = add(l, 'douce', loc); o.rotation_euler = (V(cible) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
def pature(k='ete', cloture=6.2, brins=36000, trous=(), xr=9, y0=-5.2):
    """Un pré simple : herbe, clôture, haie et arbres au loin. trous : (x, y, rayon) sans herbe haute."""
    S = SAISON[k]; Hv = k == 'hiver'; light(46, -52, S['sun'], .34, S['col']); HT = lambda x, y: .03 * N(V((x * .5, y * .5, 0))) + max(0, y - 14) ** 1.2 * .10
    gm = mat('sol' + k, tuple(v * (1 if Hv else .6) for v in S['g'][0]), .9, tuple(v * (1 if Hv else .7) for v in S['g'][1]), .8, .3, 9)
    grid(120, 90, .9, lambda x, y: HT(x, y + 38) - .02 if y + 38 > 6 else -1.5, gm, (0, 38, 0)); grid(2 * xr, 14, .07, lambda x, y: HT(x, y + 1), gm, (0, 1, 0), 'pre'); P = []; n = brins if not Hv else 260
    libre = lambda x, y: all(math.hypot(x - a, (y - b) * 1.25) > r * (1 + .12 * N(V((x * 3, y * 3, 0)))) for a, b, r in trous)
    while len(P) < n:
        x, y = R.uniform(-xr, xr), R.uniform(y0, 12 if not Hv else 6)
        if libre(x, y) and (not Hv or N(V((x * .5, y * .5, 3))) > .05): P.append((x, y, HT(x, y) - (.02 if Hv else 0), R.uniform(.05, .13) * (1.4 if N(V((x * .8, y * .8, 0))) > .2 else 1) if not Hv else R.uniform(.10, .18)))
    scatter(tuft(herbe(S, k) if not Hv else mat('brin', (.42, .34, .17), .8, (.58, .48, .27), 5, rnd=.2), 20 if not Hv else 7, 1, .05, .6, .8), P, 'herbe', .1)
    if cloture: fence([(-xr, cloture), (xr, cloture)], False, 1.15, 2.0)
    fm = feuille(S, k); far = [tree(fm, 7, 9000, Hv, None, .16, i) for i in (7, 8)]
    for i in range(11): add(far[i % 2], 'arbre', (-16 + i * 3.3 + R.uniform(-.8, .8), 14 + R.uniform(-1, 3), 0), R.uniform(0, 6), R.uniform(.8, 1.1))
    bu = bush(fm if not Hv else mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25), .8, 1500, .1)
    for i in range(12): add(bu, 'haie', (-11 + i * 2 + R.uniform(-.4, .4), 8.4 + R.uniform(-.3, .3), .3), R.uniform(0, 6), R.uniform(.7, 1.1))
    return S
def terre_battue(x, y, r, z=.034):
    """Cercle de terre là où les animaux marchent."""
    m = mat('terre_b', (.20, .14, .085), .95, (.31, .23, .145), 5, .7, 22); o = grid(2 * r, 1.6 * r, .06, lambda a, b: z + .012 * N(V((a * 4, b * 4, 1))) - .12 * max(0, math.hypot(a / r, b / (.8 * r)) - .86) * 3, m, (x, y, 0), 'terre'); return o
def foin_mat():
    fo = straw(40, .3).copy(); fo.materials.clear(); fo.materials.append(mat('foin', (.30, .36, .10), .7, (.52, .50, .20), 20, rnd=.25)); return fo
def botte_de_paille(J, x, y, a=.1, t=1., nom='ballot', foin=False):
    sw = mat('botte' + ('_f' if foin else ''), (.62, .44, .16) if not foin else (.34, .38, .12), .85, (.80, .62, .28) if not foin else (.52, .50, .20), 9, 1, 40); b = M(); b.box((0, 0, .29 * t), (1.2 * t, .7 * t, .58 * t), sw)
    fi = mat('ficelle', (.30, .16, .06), .8)
    for s in (-1, 1): b.tube([(s * .30 * t, -.355 * t, .02), (s * .30 * t, -.357 * t, .57 * t), (s * .30 * t, .34 * t, .585 * t)], .010, fi, 6)
    st = straw(40, .3) if not foin else foin_mat(); q = [(R.uniform(-.6, .6), R.uniform(-.35, .35), .58, R.uniform(.4, .8)) for _ in range(150)] + [(R.uniform(-.6, .6), -.36, R.uniform(.03, .56), .6) for _ in range(130)]
    c, s = math.cos(a), math.sin(a); J[nom] = [b.obj('botte', (x, y, 0), a, bevel=.03), scatter(st, [(x + (u * c - v * s) * t, y + (u * s + v * c) * t, z * t, e) for u, v, z, e in q], tilt=.8)]
def salir(o, haut=2.4, bas=.16, seuil=.53, ech=2.6):
    """Ajoute des croûtes de boue sur toutes les matières d'un objet, surtout vers le bas."""
    for i, m in enumerate(o.data.materials):
        if m.name.startswith(('oeil', 'reflet', 'paupiere')): continue
        m = m.copy(); o.data.materials[i] = m; n, L = m.node_tree.nodes, m.node_tree.links; b = n.get('Principled BSDF')
        if not b: continue
        tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech; t.inputs['Detail'].default_value = 8; t.inputs['Roughness'].default_value = .62; L.new(tc.outputs['Object'], t.inputs['Vector'])
        s = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], s.inputs[0]); r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .1; r.inputs[2].default_value = haut; r.inputs[3].default_value = bas; r.inputs[4].default_value = -.05; L.new(s.outputs['Z'], r.inputs[0])
        a = n.new('ShaderNodeMath'); L.new(t.outputs['Fac'], a.inputs[0]); L.new(r.outputs[0], a.inputs[1]); g = n.new('ShaderNodeMapRange'); g.inputs[1].default_value = seuil; g.inputs[2].default_value = seuil + .04; L.new(a.outputs[0], g.inputs[0])
        t2 = n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 26; L.new(tc.outputs['Object'], t2.inputs['Vector']); c = n.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .35; c.color_ramp.elements[1].position = .65; c.color_ramp.elements[0].color = (.10, .062, .032, 1); c.color_ramp.elements[1].color = (.20, .13, .07, 1); L.new(t2.outputs['Fac'], c.inputs[0])
        terre = n.new('ShaderNodeBsdfDiffuse'); L.new(c.outputs[0], terre.inputs[0]); out = n.get('Material Output'); avant = out.inputs[0].links[0].from_socket; mx = n.new('ShaderNodeMixShader'); L.new(g.outputs[0], mx.inputs[0]); L.new(avant, mx.inputs[1]); L.new(terre.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
# reprises de jeu_etable2.py : ce fichier-là lance ses rendus dès qu'on l'importe
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jeu_etable2.py'), encoding='utf-8').read()
exec(_src[_src.index('def bois(): return mat('):_src.index('# ---------------------------------------------------------------- découpes')].replace('def bois(): return', 'def bois_m(): return').replace('PLAT = .72 ', 'PLAT = .72 '))
