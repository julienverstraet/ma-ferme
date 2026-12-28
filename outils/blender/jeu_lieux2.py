"""Suite de jeu_lieux.py : marché, verger, rucher, serre, hangar, atelier mécanique, route, et les denrées de la réserve (une image par produit)."""
from decoupe import *
from engins import tractor, roue, verin
import engins
LIEUX = ['marche', 'verger', 'rucher', 'serre', 'hangar', 'mecanique', 'route', 'denrees']

# ---------------------------------------------------------------- produits
def pomme(col=(.55, .025, .015), col2=(.72, .20, .03), r=.055, tag='rouge'):
    b = M(); m = mat('pomme_' + tag, col, .28, col2, 6, .05, 30, coat=.5); b.lathe([(.001, r * .62), (r * .22, r * .80), (r * .55, r * .92), (r * .90, r * .55), (r * 1.0, r * .05), (r * .88, -r * .50), (r * .55, -r * .86), (r * .22, -r * .90), (.001, -r * .78)][::-1], m, 28)
    b.tube([(0, 0, r * .62), (r * .06, 0, r * 1.05), (r * .18, 0, r * 1.45)], r * .055, mat('queue', (.12, .07, .03), .8), 6); f = mat('feuille_p', (.12, .30, .04), .5, (.22, .42, .08), 9, trans=.3)
    v = []
    for i in range(6): t = i / 5; w = r * .30 * math.sin(math.pi * min(1, t * .94 + .06)); v += [(r * .08 + r * 1.0 * t, -w, r * 1.15 + r * .35 * math.sin(t * 2.4)), (r * .08 + r * 1.0 * t, w, r * 1.15 + r * .35 * math.sin(t * 2.4))]
    b.raw(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(5)], f, True); return b.mesh('pomme')
def bouteille(contenu, plein=1., bouchon=True):
    v = mat('verre', (.80, .86, .86), .05, spec=1, coat=1); n = v.node_tree.nodes['Principled BSDF']; n.inputs['Transmission Weight'].default_value = 1; n.inputs['IOR'].default_value = 1.10; b = M(); b.lathe([(.001, 0), (.062, 0), (.066, .01), (.066, .17), (.050, .22), (.026, .26), (.026, .31), (.031, .315), (.028, .325), (.024, .32)], v, 36)
    if contenu and plein: b.lathe([(.001, .008), (.061, .008), (.061, .16 * plein), (.001, .16 * plein)] if plein < 1 else [(.001, .008), (.061, .008), (.061, .168), (.045, .218), (.022, .255), (.001, .255)], contenu, 36)
    if bouchon: b.lathe([(.001, .305), (.022, .305), (.026, .345), (.001, .347)], mat('liege', (.45, .30, .18), .9, (.55, .40, .26), 30), 16)
    return b.mesh('bouteille')
MIEL = lambda: mat('miel', (.72, .30, .02), .12, (.85, .42, .04), 3, coat=.6, trans=.15)
JUS = lambda: mat('jus', (.72, .42, .06), .15, (.82, .52, .10), 3, coat=.5, trans=.1)
def pot_miel(plein=1.): return bocal(MIEL() if plein else None, .075, .15, mat('capsule', (.62, .10, .06), .4, coat=.4) if plein >= 1 else None, plein or 1)
def miche_():
    b = M(); cr = mat('croute', (.42, .18, .05), .7, (.68, .38, .13), 4, .5, 22); b.ball((0, 0, .085), .17, cr, 44, (1.2, .95, .66))
    for s in (-1, 0, 1): b.tube(curve([(s * .085 - .03, -.105, .140), (s * .085, 0, .196 if not s else .184), (s * .085 + .03, .105, .140)]), .010, mat('grigne', (.84, .70, .46), .8), 8)
    return b.mesh('miche')
def pelote():
    b = M(); w = mat('laine_p', (.80, .74, .62), .95, (.90, .85, .75), 20, .8, 90)
    for i in range(46):
        a, c = R.uniform(0, 3.14), R.uniform(0, 3.14); q = Matrix.Rotation(a, 3, 'Z') @ Matrix.Rotation(c, 3, 'X'); b.tube([tuple(q @ V((.115 * math.cos(t), .115 * math.sin(t), .012 * math.sin(3 * t)))) for t in [2 * math.pi * k / 26 for k in range(27)]], .0085, w, 6, False)
    b.ball((0, 0, 0), .106, w, 20); return b.mesh('pelote')

def denrees(k):
    """Une petite image par produit, toutes à la même lumière."""
    import jeu_lieux as L1
    def scene(nom, objs, recul=1.0):
        s = depart(-.95); light(42, -40, 4.4, .42, (1, .93, .84)); s.render.resolution_x = s.render.resolution_y = 360 if not ESSAI else 160; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
        for o in objs(): pass
        bpy.context.view_layer.update(); P = [o.matrix_world @ V(c) for o in s.objects if o.type == 'MESH' for c in o.bound_box]; mi, ma = [min(p[i] for p in P) for i in range(3)], [max(p[i] for p in P) for i in range(3)]; c = V([(a + b) / 2 for a, b in zip(mi, ma)]); r = max(V(ma) - V(mi)) * .62 * recul
        d = V((.35, -1, .52)).normalized() * r * 5.2; camera(tuple(c + d), tuple(c), 80); render(f'{OUT}/denree--{nom}.png')
    g = L1.GRAIN; T = lambda: toile_('lin', (.70, .62, .46), (.82, .75, .60)); lait = lambda: mat('lait', (.88, .86, .80), .25, sss=.3); lg = lambda: mat('liege', (.45, .30, .18), .9)
    def oeufs_(): return [add(egg('b%d' % i, ((.72, .45, .29), (.80, .62, .45), (.86, .80, .70))[i]), 'o', ((-.055, 0, 0), (.055, .01, 0), (0, -.06, 0))[i], i * 1.3, 1) for i in range(3)]
    def gerbe(m1, m2):
        w = wheat(mat('tige_ble', (.62, .44, .14), .7, (.75, .56, .22), 9), mat('epi', (.70, .42, .09), .7, (.82, .55, .16), 20), 12); return [add(w, 'g', (0, 0, 0), i * 1.1, 1) for i in range(3)]
    def beurre_():
        b = M(); m = mat('beurre', (.92, .74, .32), .45, (.95, .80, .42), 6, .1, 30, sss=.2); b.box((0, 0, .055), (.27, .15, .11), m); [b.box((-.10 + i * .05, 0, .112), (.022, .13, .010), m) for i in range(5)]; a = M(); a.lathe([(.001, -.02), (.18, -.018), (.21, .004), (.20, .008), (.17, -.006), (.001, -.008)], blanc('assiette'), 44); return [b.obj('b', (0, 0, 0), .3, bevel=.01), a.obj('a')]
    def fromage_():
        b = M(); cr = mat('croute_f', (.86, .80, .62), .85, (.92, .88, .74), 14, .5, 50); b.lathe([(.001, 0), (.112, 0), (.122, .02), (.122, .085), (.110, .10), (.001, .102)], cr, 44); a = M(); a.box((0, 0, -.012), (.34, .26, .022), bois('planche_p', (.45, .28, .14), (.58, .38, .22))); return [b.obj('f'), a.obj('p', (0, 0, 0), .3, bevel=.006)]
    def soupe_(): return [add(bol(.13, .085, gres('bolserv', (.62, .30, .16), (.72, .40, .24))), 'b'), add(L1.disque(mat('bouillon', (.72, .30, .06), .15, (.80, .42, .10), 5, coat=.5), .118, .070), 's')] + [(lambda b: b.obj('d'))((lambda b: (b.box((.05 * math.cos(i * 1.3), .05 * math.sin(i * 1.3), .074), (.026, .022, .014), mat(('dé_c', 'dé_v')[i % 2], ((.85, .27, .03), (.25, .45, .08))[i % 2], .5), rz=i), b)[1])(M())) for i in range(6)]
    def paille_(foin): J = {}; botte_de_paille(J, 0, 0, .3, .4, 'x', foin); return J['x']
    def plant_():
        p = M(); te = mat('terre_cuite', (.46, .17, .08), .8, (.56, .24, .12), 8, .2, 30); p.lathe([(.001, 0), (.055, 0), (.075, .10), (.082, .10), (.082, .125), (.072, .125), (.068, .11), (.001, .11)], te, 32); return [p.obj('pot'), add(pousse(1.), 'pousse', (0, 0, .11))]
    def ecr(): b = M(); [b.ball((R.uniform(-.1, .1), R.uniform(-.07, .07), .03 + R.random() * .04), R.uniform(.02, .04), mat('compost', (.060, .036, .018), .95, (.12, .075, .04), 30, .9, 60), 9) for i in range(120)]; [b.box((R.uniform(-.1, .1), R.uniform(-.08, .08), .075 + R.random() * .02), (.05, .006, .004), mat('brindille', (.40, .28, .10), .8), rz=R.uniform(0, 3)) for i in range(22)]; return [b.obj('c')]
    D = dict(ble=lambda: gerbe(0, 0), mais=lambda: [add(epi_mais(), 'm', (0, 0, 0), .4, 1), add(epi_mais(), 'm', (.09, .05, 0), 1.0, .95)], paille=lambda: paille_(False), foin=lambda: paille_(True), lait=lambda: [add(bouteille(lait()), 'l')], oeufs=oeufs_, laine=lambda: [add(pelote(), 'p')], compost=ecr, farine=lambda: [add(sac(.35, True, farine(), 'lin') if T() else None, 'f')], pain=lambda: [add(miche_(), 'p', (0, 0, 0), .35)],
             beurre=beurre_, fromage=fromage_, pomme=lambda: [add(pomme(), 'p'), add(pomme(), 'p', (.115, .05, -.004), 2)], jus=lambda: [add(bouteille(JUS()), 'j')], miel=lambda: [add(pot_miel(), 'm')], soupe=soupe_, plants=plant_)
    for n in (k.split('+') if k != 'ete' else D): R.seed(5); scene(n, D[n], dict(paille=.42, foin=.42, ble=.8).get(n, 1))
def epi_mais():
    b = M(); g = mat('grain_mais', (.82, .50, .03), .4, (.90, .62, .08), 30, coat=.3); n = 24
    for i in range(n):
        x = -.10 + .20 * i / (n - 1); r = .030 * (1 - max(0, (i - n * .55) / (n * .45)) ** 2 * .75)
        for j in range(12): a = 2 * math.pi * (j + .5 * (i % 2)) / 12; b.ball((x, r * math.cos(a), .03 + r * math.sin(a)), .0062, g, 7, (.85, 1, 1))
    f = mat('feuille_m', (.28, .40, .08), .6, (.45, .52, .16), 9, trans=.3)
    for s in (-1, 1, 0):
        v = []
        for i in range(8): t = i / 7; w = .035 * math.sin(math.pi * (.12 + .88 * t)); x = -.12 + .17 * t; y = s * (.022 + .05 * t); z = .012 + .03 * abs(s) * t - (.012 if not s else 0); v += [(x, y - w * .6, z), (x, y + w * .6, z + .014)]
        b.raw(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(7)], f, True)
    return b.mesh('epi_mais')
def pousse(t=1., tag=''):
    """Jeune plant : deux cotylédons (t < .5), puis quatre à six vraies feuilles."""
    b = M(); m = mat('pousse', (.16, .38, .05), .5, (.28, .50, .10), 9, trans=.35); h = .05 + .10 * t; b.tube([(0, 0, 0), (.004, 0, h * .6), (0, .003, h)], .0045 + .002 * t, m, 7); n = 2 if t < .5 else 7
    for i in range(n):
        a = i * (math.pi if n == 2 else 2.4) + .4; z = h * (1 if n == 2 else .45 + .55 * i / (n - 1)); L = (.035 if n == 2 else .085 * (1.15 - .5 * i / n)); w = L * (.34 if n == 2 else .38); v = []
        for q in range(7): u = q / 6; ww = w * math.sin(math.pi * min(.97, u * .92 + .05)); d = L * u; up = z + L * (.55 * u - .45 * u * u); v += [(d * math.cos(a) - s * ww * math.sin(a), d * math.sin(a) + s * ww * math.cos(a), up + .10 * ww) if s else (d * math.cos(a), d * math.sin(a), up) for s in (-1, 0, 1)]
        b.raw(v, [(q * 3 + c, q * 3 + c + 1, q * 3 + c + 4, q * 3 + c + 3) for q in range(6) for c in (0, 1)], m, True)
    return b.mesh('pousse')

# ================================================================ marché
def marche(k):
    """L'étal vu par le marchand : cinq cagettes, deux boîtes à œufs, le panier du client."""
    s = depart(-.85); J = {}; S = SAISON['ete']; light(44, -48, 4.8, .40, (1, .92, .80)); gr = pierre('paves', (.20, .18, .155), (.31, .28, .24)); b = M(); R.seed(4)
    for i in range(26):
        for j in range(22): b.box((-8 + i * .62 + (j % 2) * .3 + R.uniform(-.02, .02), 1.6 + j * .42, -1.0 + R.uniform(-.012, .012)), (.58, .385, .12), gr)
    b.obj('paves', bevel=.02); cr = [mat('crepi%d' % i, c, .9, tuple(v * 1.15 for v in c), 3, .4, 18) for i, c in enumerate(((.50, .36, .22), (.46, .41, .33), (.44, .24, .16)))]; vol = [(.08, .20, .30), (.10, .24, .10), (.36, .08, .05)]; tu = mat('tuile_m', (.42, .15, .07), .85, (.54, .24, .12), 6, .4, 20)
    for i, (x, w, h) in enumerate(((-5.4, 4.2, 3.4), (-1.0, 4.4, 3.9), (3.7, 4.6, 3.3))):
        b = M(); y = 11; b.box((x, y + 1.5, -1 + h / 2), (w, 3, h), cr[i]); vm = mat('volet%d' % i, vol[i], .6)
        for u in (-1, 1): window(b, x + u * w * .25, y - .02, -1 + h * .72, .8, 1.0, None, vm)
        window(b, x - w * .25, y - .02, .15, .95, 1.1, None, vm); b.box((x + w * .22, y - .03, -.05), (.95, .08, 1.9), vm); b.raw([(x - w / 2 - .2, y - .35, h - 1.02), (x + w / 2 + .2, y - .35, h - 1.02), (x + w / 2 + .2, y + 1.6, h + .3), (x - w / 2 - .2, y + 1.6, h + .3)], [(0, 1, 2, 3)], tu); b.obj('maison')
    t = tree(feuille(S, 'ete'), 5, 6000, False, None, .16, 5)
    for x, y in ((-3.3, 7.6), (3.2, 8.2)): add(t, 'arbre', (x, y, -1), x, .82)
    # auvent rayé et poteaux de l'étal
    ro = mat('raye_r', (.55, .05, .035), .85, bump=.3, bscale=70); bl = mat('raye_b', (.84, .80, .70), .85, bump=.3, bscale=70); b = M(); n = 16
    for i in range(n):
        x0, x1 = -2.4 + i * 4.8 / n, -2.4 + (i + 1) * 4.8 / n; m = ro if i % 2 else bl; b.raw([(x0, .10, 1.62), (x1, .10, 1.62), (x1, 1.3, 1.92), (x0, 1.3, 1.92)], [(0, 1, 2, 3)], m); q = [(x0 + (x1 - x0) * j / 8, .095, 1.62 - .16 - .05 * math.sin(math.pi * j / 8)) for j in range(9)]; b.raw([(x0, .10, 1.62)] + q + [(x1, .10, 1.62)], [tuple(range(11))], m)
    for x in (-2.25, 2.25): b.tube([(x, .2, -1), (x, .2, 1.65)], .035, bois('poteau'), 10); b.tube([(x, 1.25, -1), (x, 1.25, 1.92)], .035, bois('poteau'), 10)
    b.obj('auvent'); table(4.7, 2.9, -.80, 9)
    CX = [-1.40, -.70, 0, .70, 1.40]; cg = cagette(.62, .44, .16)
    for i, x in enumerate(CX): o = add(cg, 'cagette', (x, .30, .04), 0); o.rotation_euler = (.16, 0, 0)
    b = M(); ar = mat('ardoise', (.035, .04, .042), .8); b.box((0, 0, .0), (.74, .03, .50), bois("cadre_a", (.40, .24, .11), (.52, .34, .18))); b.box((0, -.018, 0), (.66, .01, .42), ar); o = b.obj('ardoise', (-1.10, -.84, .24)); o.rotation_euler = (-.30, 0, .14)
    J['panier'] = [add(panier(1, False), 'panier', (.05, -.52, 0), .1, (1.35, 1.25, .95))]; J['sac'] = [add(sac(.45, False, None, 'jute'), 'sac', (1.62, -.05, 0), .3, .8)]
    bo = mat('carton', (.34, .36, .34), .95, (.44, .46, .43), 20, .5, 60)
    for q, x in enumerate((.92, 1.42)):
        b = M(); b.box((0, 0, .02), (.42, .28, .035), bo)
        for i in range(3):
            for j in range(2): b.lathe([(.040, .015), (.058, .05), (.064, .062), (.055, .062), (.040, .03)], bo, 18, Matrix.Translation((-.135 + i * .135, -.065 + j * .13, .02)))
        lid = M(); lid.box((0, .22, .11), (.42, .03, .26), bo, rx=-.35); J[f'boite{q}'] = [b.obj('boite', (x, -.50, 0)), lid.obj('lid', (x, -.55, 0))]; me = [egg('b%d' % i, ((.72, .45, .29), (.80, .62, .45), (.86, .80, .70))[i]) for i in range(3)]
        for i in range(6): J[f'boite{q}-{i}'] = [add(me[i % 3], 'o', (x - .135 + (i % 3) * .135, -.565 + (i // 3) * .13, .075), i, .92)]
    camera((0, -3.75, 1.95), (0, .12, .30), 38); pts = dict(panier=(.05, -.52, .12), ardoise=(-1.10, -.86, .24), sac=(1.62, -.05, .3), **{f'c{i}': (x, .28, .14) for i, x in enumerate(CX)}, **{f'boite{q}': (x, -.50, .08) for q, x in enumerate((.92, 1.42))}, **{f'p{i}': (.05 + (-.16, 0, .16, -.10, .08, -.2, .2, 0)[i], -.52 + (.06, .10, .06, -.05, -.06, -.02, -.03, .02)[i], .14) for i in range(8)})
    decouper('marche', J, [(n, ) for n in J], pts, ['panier', 'boite0', 'boite1'] + [f'boite0-{i}' for i in range(4)], ())

# ================================================================ verger
def degager(p, oeil, r=.07, voulu=.75):
    """Avance un fruit vers la caméra jusqu'à ce que les feuilles ne le cachent presque plus : il garde sa place à l'image."""
    bpy.context.view_layer.update(); sc = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get(); o = V(oeil); p = V(p); d = (o - p).normalized(); u = d.cross(V((0, 0, 1))).normalized(); w = u.cross(d)
    rayons = [(q * r * math.cos(a), q * r * math.sin(a)) for q in (.35, .85) for a in [i * math.pi / 5 for i in range(10)]]
    for pas in range(40):
        c = p + d * pas * .03; libres = 0
        for i, j in rayons: t = c + u * i + w * j; v = t - o; libres += not sc.ray_cast(dg, o, v.normalized(), distance=v.length - .01)[0]
        if libres >= voulu * len(rayons): break
    return tuple(c)
def verger(k):
    s = depart(-.55 if k != 'hiver' else -.75); J = {}; Hv, Pr = k == 'hiver', k == 'printemps'; fm = feuille(SAISON[k], k); S = pature(k, 7.0, 30000, ((-1.05, .9, .75), (1.25, .35, .8)), 9, -4.6); s.view_settings.exposure = -.55 if not Hv else -.8
    terre_battue(-1.05, .9, .62, .03); R.seed(12); ec = mat('ecorce', (.13, .085, .055), .9, (.24, .17, .12), 9, .8); b = M(); AX, AY = -1.05, .95; b.tube([(AX, AY, -.1), (AX + .03, AY, .5), (AX - .02, AY, 1.05), (AX, AY, 1.35)], [.17, .13, .115, .12], ec, 16)
    TETES = [(-2.15, .75, 1.95, .62), (-1.60, .45, 2.35, .60), (-.95, .40, 1.95, .55), (-.30, .55, 2.30, .62), (.25, .80, 1.90, .50), (-1.0, .9, 2.85, .8), (-1.9, 1.3, 2.7, .7), (0, 1.3, 2.75, .7)]
    for x, y, z, r in TETES: mx = (AX + x) / 2; b.tube([(AX, AY, 1.1 + .1 * (z > 2.5)), (mx, (AY + y) / 2, (1.35 + z) / 2 + .08), (x, y, z)], [.085, .06, .03], ec, 10); [b.tube([(x + (AX - x) * .25, y, z - .1), (x + math.cos(a) * r * .75, y + math.sin(a) * r * .6, z + r * R.uniform(-.2, .7))], [.026, .008], ec, 6) for a in [i * 1.05 + x for i in range(6 if not Hv else 9)]]
    b.obj('pommier'); b = M()
    if not Hv:
        for x, y, z, r in TETES: leaf_ball(b, (x, y, z), r, int(1500 * r * r * 2.2) if not Pr else int(900 * r * r * 2), fm, .13, .82)
        b.obj('feuillage')
    if Pr:
        fl = M(); pe = mat('petale', (.90, .68, .70), .6, (.95, .86, .86), 30, trans=.3); cj = mat('coeur_j', (.8, .5, .02), .6)
        for x, y, z, r in TETES:
            for i in range(80):
                d = V((R.gauss(0, 1), R.gauss(0, 1) - .8, R.gauss(0, 1))).normalized(); p = V((x, y, z)) + V((d.x, d.y, d.z * .82)) * r * 1.02; o = d.orthogonal().normalized(); u = d.cross(o)
                for j in range(5): a = j * 1.2566; e = o * math.cos(a) + u * math.sin(a); w = o * -math.sin(a) + u * math.cos(a); fl.raw([tuple(p), tuple(p + e * .026 + w * .015 + d * .006), tuple(p + e * .042 + d * .010), tuple(p + e * .026 - w * .015 + d * .006)], [(0, 1, 2, 3)], pe, True)
                fl.ball(tuple(p + d * .006), .008, cj, 6)
        fl.obj('fleurs')
    pts = dict(pied=(AX, AY - .45, .08)); VUS = []
    if Pr:       # planter un jeune pommier, à droite
        PX, PY = 1.10, -.15; te = soil('terre_v'); b = M(); b.lathe([(.001, .040), (.24, .040), (.31, .048), (.36, .06), (.40, .03)], mat('fond_trou', (.030, .018, .010), .95), 40); b.obj('trou', (PX, PY, .012)); J['tas'] = [grid(.8, .55, .03, lambda x, y: max(0, .30 * (1 - (x / .36) ** 2 - (y / .25) ** 2)) + .025 * N(V((x * 9, y * 9, 0))) - .01, te, (PX + .75, PY + .25, .02), 'tas')]
        J['terre'] = [grid(.8, .7, .03, lambda x, y: max(-.02, .10 * (1 - (x / .38) ** 2 - (y / .33) ** 2)) + .018 * N(V((x * 9, y * 9, 0))), te, (PX, PY, .03), 'terre')]; J['humide'] = [grid(.8, .7, .03, lambda x, y: max(-.02, .102 * (1 - (x / .37) ** 2 - (y / .32) ** 2)) + .018 * N(V((x * 9, y * 9, 0))), soil('terre_h', True), (PX, PY, .032), 'terre')]
        def scion(motte):
            b = M(); b.tube([(0, 0, 0), (.01, 0, .5), (-.01, 0, 1.0), (.01, 0, 1.45)], [.022, .019, .015, .008], ec, 10); [b.tube([(0, 0, z), (.16 * math.cos(a), .16 * math.sin(a), z + .20), (.24 * math.cos(a), .24 * math.sin(a), z + .38)], [.011, .008, .004], ec, 7) for z, a in ((.70, .2), (.82, 2.4), (.95, 4.2), (1.05, 1.2), (1.12, 3.4))]; [leaf_ball(b, (.18 * math.cos(a), .18 * math.sin(a), z), .16, 46, fm, .075) for z, a in ((1.02, .2), (1.12, 2.4), (1.25, 4.2), (1.35, 1.2), (1.46, 3.4))]
            if motte: b.ball((0, 0, -.10), .17, te, 24, (1, 1, .8)); [b.tube([(0, 0, -.1), (.2 * math.cos(a), .2 * math.sin(a), -.2 - .05 * math.sin(a * 3))], [.008, .003], mat('racine', (.45, .32, .18), .9), 5) for a in range(7)]
            return b.mesh('scion')
        J['scion'] = [add(scion(True), 'scion', (2.35, .55, .24), .3)]; J['plante'] = [add(scion(False), 'plante', (PX, PY, .02), .3)]; b = M(); b.tube([(0, 0, -.02), (0, 0, 1.15)], .020, bois_m(), 10); J['tuteur'] = [b.obj('tuteur', (PX + .10, PY + .05, 0))]; b = M(); b.tube([(.05 + .07 * math.cos(a), .025 + .05 * math.sin(a), .80 + .012 * math.sin(a)) for a in [2 * math.pi * i / 20 for i in range(21)]], .009, mat('lien', (.36, .22, .08), .8), 7); J['lien'] = [b.obj('lien', (PX, PY, 0))]; J['piquet'] = [pose((lambda b: (b.tube([(0, 0, 0), (0, 0, 1.15)], .020, bois_m(), 10), b)[1])(M()), 'p', (.95, -1.15, .06), 0, 1, (0, 1.5, .25))]
        J['arrosoir'] = [add(watering_can(), 'arrosoir', (.12, -.95, .02), .3, 1.25)]; J['pelle'] = [pose(pelle(), 'pelle', (1.72, .34, .30), 0, 1)] if False else []; J.pop('pelle'); pts.update(trou=(PX, PY, .06), tas=(PX + .75, PY + .2, .2), scion=(2.35, .55, .9), tronc=(PX + .05, PY, .82), piquet=(1.5, -1.02, .08), arrosoir=(.12, -.95, .25)); VUS = ['tas', 'terre', 'plante', 'tuteur', 'lien', 'arrosoir', 'piquet']
        o = pelle(); o = o[0] if isinstance(o, tuple) else o; J['pelle'] = [pose(o, 'pelle', (2.05, .10, .06), 0, .9, (.25, 0, -.5))]; VUS.append('pelle'); pts['pelle'] = (2.05, .10, .10)
    elif Hv:     # pailler le pied de l'arbre, remplir la mangeoire
        botte_de_paille(J, .75, .15, .25, .8); ne = mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25); st = straw(40, .3)
        for i in range(3): R.seed(30 + i); a0 = (3.4, 4.5, 5.6)[i]; J[f'paille{i}'] = [scatter(st, [(AX + q * math.cos(a), AY + q * .8 * math.sin(a), .05 + R.random() * .10, R.uniform(.5, .9)) for a, q in [(a0 + R.uniform(-.65, .65), R.uniform(.20, .60)) for _ in range(150)]], tilt=.7)]
        MX, MY = 1.85, .75; b = M(); w = bois('mang', (.32, .19, .09), (.44, .29, .15)); b.tube([(MX, MY, -.05), (MX, MY, 1.35)], .035, w, 10); b.box((MX, MY, 1.38), (.70, .46, .04), w)
        for sx in (-1, 1): b.box((MX + sx * .34, MY, 1.42), (.02, .46, .06), w); b.box((MX, MY + sx * .22, 1.42), (.70, .02, .06), w); [b.box((MX + sx * .29, MY + t * .17, 1.60), (.03, .03, .42), w) for t in (-1, 1)]; b.box((MX, MY + sx * .155, 1.90), (.86, .36, .03), w, rx=-sx * .5)
        b.obj('mangeoire', bevel=.004); b = M(); b.box((MX, MY - .16, 1.935), (.80, .33, .05), ne, rx=.5); b.box((MX, MY + .16, 1.935), (.80, .33, .05), ne, rx=-.5); b.obj('neige_t', bevel=.02)
        for n in range(2): R.seed(8); q = M(); [q.ball((MX + R.uniform(-.28, .28), MY + R.uniform(-.17, .17), 1.405 + R.random() * (.02 + .02 * n)), .011, mat('tournesol', (.05, .045, .04), .5, (.35, .33, .30), 60), 6, (1.5, 1, .7)) for i in range(160 + n * 260)]; J[f'graines{n}'] = [q.obj('graines')]
        J['seau'] = [add(sac(.35, True, mat('tournesol', (.05, .045, .04), .5, (.35, .33, .30), 60)), 'seau', (1.15, -.75, 0), .2, .9)]; me = mesange(); J['mesange0'] = [add(me, 'm', (MX - .20, MY - .10, 1.41), .5, 1.15)]; J['mesange1'] = [add(me, 'm', (MX + .22, MY - .05, 1.41), 2.8, 1.15)]
        pts.update(mangeoire=(MX, MY, 1.45), seau=(1.15, -.75, .35), ballot=(.75, .15, .45), **{f'pied{i}': (AX + .42 * math.cos(a), AY + .34 * math.sin(a), .1) for i, a in enumerate((3.4, 4.5, 5.6))}); VUS = ['ballot', 'paille1', 'graines0', 'seau', 'mesange0']
    else:        # cueillir les pommes mûres puis presser le jus
        ro, ve = pomme(), pomme((.22, .38, .04), (.34, .50, .08), .046, 'verte'); R.seed(17); PO = []; tr = 0
        for i, (x, y, z, r) in enumerate(((-2.35, .42, 1.62, 0), (-1.98, .20, 1.70, 1), (-1.55, .02, 2.05, 0), (-1.22, .06, 1.62, 0), (-.80, -.02, 1.75, 1), (-.62, .02, 2.12, 0), (-.18, .05, 1.98, 0), (.12, .30, 1.62, 0), (.42, .42, 1.86, 1), (-1.92, .02, 2.18, 0), (-1.0, -.02, 2.30, 1), (.02, .18, 2.32, 0))):
            x, y, z = degager((x, y, z), (0, -5.3, 1.62))
            if r: add(ve, 'verte', (x, y, z), i, 1.35); continue
            J[f'pomme{tr}'] = [add(ro, 'pomme', (x, y, z), i * .8, 1.45)]; PO.append((x, y, z)); tr += 1
        for i, p in enumerate(PO): pts[f'pomme{i}'] = p
        for x, y in ((-1.7, .3), (-.5, .2), (-1.35, -.3)): add(ro, 'tombee', (x, y, .10), x, 1.25)
        CX, CY = -.35, -.85; add(cagette(.80, .50, .24), 'cagette', (CX, CY, .03), .12); pts['cagette'] = (CX, CY, .2)
        for i in range(8): J[f'c{i}'] = [add(ro, 'c', (CX - .27 + (i % 4) * .18, CY - .10 + (i // 4) * .20 + .02 * (i % 2), .15 + .012 * (i % 3)), i * 1.3, 1.5)]
        # pressoir : cuve à claire-voie, vis, roue ; le jus coule dans une cruche
        QX, QY = 1.25, .25; w = bois('press', (.38, .22, .10), (.50, .33, .17)); fe = fonte(); b = M(); [b.box((QX + sx * .34, QY + sy * .26, .22), (.09, .09, .46), w) for sx in (-1, 1) for sy in (-1, 1)]; b.box((QX, QY, .47), (.98, .74, .07), w); b.lathe([(.40, .505), (.41, .56), (.39, .56), (.38, .52), (.001, .515)], w, 40, Matrix.Translation((QX, QY, 0)) @ Matrix.Diagonal((1, .85, 1, 1)))
        for i in range(24): a = i * 2 * math.pi / 24; b.box((QX + .28 * math.cos(a), QY + .28 * math.sin(a), .79), (.058, .018, .50), w, rz=a + math.pi / 2)
        for z in (.62, .95): b.lathe([(.291, z - .02), (.300, z - .02), (.300, z + .02), (.291, z + .02)], fe, 40, Matrix.Translation((QX, QY, 0)))
        for sx in (-1, 1): b.box((QX + sx * .40, QY, 1.00), (.08, .10, 1.05), w)
        b.box((QX, QY, 1.52), (.98, .16, .12), w); b.tube([(QX, QY, 1.0), (QX, QY, 1.68)], .028, fe, 12); b.box((QX, QY - .42, .50), (.10, .18, .03), w); b.obj('pressoir', bevel=.006)
        manivelles(J, (QX, QY - .14, 1.52), .30, 8, fe, .34, 1.0); cu = M(); cu.lathe([(.001, 0), (.24, 0), (.24, .06), (.001, .06)], w, 36)
        for n in range(3): J[f'plateau{n}'] = [cu.obj('plateau', (QX, QY, (1.02, .90, .76)[n]))] if n == 0 else [add(J['plateau0'][0].data, 'plateau', (QX, QY, (1.02, .90, .76)[n]))]
        b = M(); R.seed(3); [b.ball((QX + q * math.cos(a), QY + q * math.sin(a), 1.0 + R.random() * .05), .065, mat('pomme_rouge', (.55, .025, .015), .28, (.72, .20, .03), 6), 14) for q, a in [(.2 * math.sqrt(R.random()), R.uniform(0, 6.28)) for _ in range(16)]]; J['pleine'] = [b.obj('pleine')]
        js = JUS(); b = M(); b.tube([(QX, QY - .50, .49), (QX, QY - .53, .42), (QX, QY - .54, .20)], [.012, .010, .008], js, 8); J['filet'] = [b.obj('filet')]
        VX = (.78, 1.25, 1.72)
        for i, x in enumerate(VX): J[f'vide{i}'] = [add(bouteille(None, 0, False), 'v', (x, QY - .54 if i == 1 else QY - .62, .03), 0, 1.35)]; J[f'pleine{i}'] = [add(bouteille(js), 'v', (x, QY - .54 if i == 1 else QY - .62, .03), 0, 1.35)]
        pts.update(pressoir=(QX, QY, 1.02), roue=(QX, QY - .14, 1.52), roue_r=(QX + .34, QY - .14, 1.52), bec=(QX, QY - .54, .45), **{f'v{i}': (x, QY - .60, .25) for i, x in enumerate(VX)}); VUS = [f'pomme{i}' for i in range(tr)] + ['c0', 'c1', 'c5', 'tour1', 'plateau0', 'filet', 'vide0', 'pleine1', 'vide2']
    camera((0, -5.3, 1.62), (0, .5, 1.28), 35); f = 'verger-' + k; decouper(f, J, [(n,) for n in J], pts, VUS, ())
def mesange():
    b = M(); j = mat('m_jaune', (.80, .62, .08), .9, (.86, .72, .18), 20); bl = mat('m_bleu', (.10, .22, .36), .9, (.16, .30, .46), 14); n = mat('m_noir', (.015, .015, .02), .7); w = mat('m_blanc', (.88, .88, .86), .9); b.ball((0, 0, .055), .045, j, 20, (1.35, .9, 1)); b.ball((-.012, 0, .072), .042, bl, 20, (1.35, .86, .75)); b.ball((.055, 0, .105), .032, n, 20); [b.ball((.066, s * .014, .100), .022, w, 14) for s in (-1, 1)]; [b.ball((.076, s * .021, .110), .0045, n, 8) for s in (-1, 1)]; b.tube([(.084, 0, .104), (.100, 0, .101)], [.005, .001], n, 6); b.box((-.085, 0, .070), (.085, .020, .008), bl, ry=.15); [b.tube([(.01, s * .014, .02), (.012, s * .016, -.004)], .0025, n, 5) for s in (-1, 1)]; return b.mesh('mesange')

# ================================================================ rucher
def rucher(k):
    s = depart(-.5); J = {}; Hv = k == 'hiver'; pature(k, 6.6, 30000, ((-.9, .5, .9), (1.2, .2, 1.05)), 9, -4.6); s.view_settings.exposure = -.5 if not Hv else -.8; ne = mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25); R.seed(3)
    CO = ((.78, .74, .64), (.30, .46, .54), (.70, .46, .12)); fe = zinc(); w = bois('ruche', (.52, .34, .17), (.64, .45, .25)); noir = mat('ombre_e', (.01, .01, .01), .9)
    def ruche(col, ouverte=False):
        m = mat('ruche%.2f' % col[0], col, .55, tuple(v * 1.12 for v in col), 4, .25, 26); b = M(); [b.box((sx * .22, sy * .18, .12), (.06, .06, .26), w) for sx in (-1, 1) for sy in (-1, 1)]; b.box((0, 0, .27), (.62, .52, .05), w); b.box((0, -.32, .27), (.46, .14, .025), w)
        for z0, h in ((.30, .34), (.65, .20)):
            for t in (-1, 1): b.box((0, t * .235, z0 + h / 2), (.58, .03, h), m); b.box((t * .275, 0, z0 + h / 2), (.03, .48, h), m); b.box((0, -.262, z0 + h * .62), (.14, .03, .03), w)
        b.box((0, -.252, .325), (.30, .02, .022), noir); return b
    T = M(); T.box((0, 0, .875), (.66, .56, .04), fe); T.box((0, 0, .90), (.68, .58, .03), fe); 
    if Hv: T.box((0, 0, .95), (.66, .56, .08), ne)
    for i, (x, y, a) in enumerate(((-2.35, 1.9, .15), (.05, 2.5, -.05), (2.3, 2.3, -.2))): ruche(CO[i]).obj('ruche', (x, y, 0), a, bevel=.006); add(T.mesh('toit') if i == 0 else bpy.data.meshes['toit'], 'toit', (x, y, 0), a)
    HX, HY = -.92, .42; t = 1.35; ruche((.36, .50, .30)).obj('ruche', (HX, HY, 0), 0, t, bevel=.006); J['toit'] = [add(bpy.data.meshes['toit'], 'toit', (HX, HY, 0), 0, t)]; J['toitpose'] = [pose(bpy.data.meshes['toit'], 'toit', (HX - 1.08, HY + .10, -.30 * t + .06), 0, t, (-1.05, 0, .25))]; J['toitpose'][0].location = (HX - 1.05, HY - .55, -.62)
    pts = dict(toit=(HX, HY, .90 * t), entree=(HX, HY - .36, .33 * t)); VUS = ['toit']
    if not Hv:
        ci = mat('cire', (.80, .56, .16), .55, (.88, .68, .28), 40, .6, 90); mi = MIEL()
        def cadre(plein):
            b = M(); [b.box((0, 0, z), (.50 if z > .1 else .44, .025, .022), w) for z in (.155, -.005)]; [b.box((q * .215, 0, .075), (.018, .025, .17), w) for q in (-1, 1)]; b.box((0, 0, .075), (.41, .012, .142), ci if not plein else mi)
            for i in range(22):
                for j in range(7):
                    x, z = -.195 + i * .0186 + (j % 2) * .0093, .016 + j * .0196
                    if x < .20: b.lathe([(.0075, .0), (.0093, .0), (.0093, .006), (.0075, .006)] if not plein or (i + j * 3) % 11 == 0 else [(.001, .006), (.0085, .004), (.0093, 0)], ci, 6, Matrix.Translation((x, -.006, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
            return b.mesh('cadre')
        cp = cadre(True); cv = cadre(False)
        for i in range(3): y = HY - .15 * t + i * .13 * t; J[f'cadre{i}'] = [add(cp, 'cadre', (HX, y, .69 * t + .015), 0, t)]; J[f'leve{i}'] = [add(cp, 'leve', (HX, HY - .3, 1.10 * t), 0, t * 1.1)]
        J['rayonvide'] = [add(cv, 'v', (HX, HY - .3, 1.10 * t), 0, t * 1.1)]
        # enfumoir, table, extracteur, pots
        b = M(); b.lathe([(.001, 0), (.085, 0), (.085, .20), (.07, .24), (.035, .30), (.030, .34), (.022, .34)], fe, 32); b.tube([(.0, -.0, .27), (.06, -.02, .33), (.13, -.04, .34)], [.04, .03, .018], fe, 14); cu = mat('soufflet', (.30, .12, .05), .7, (.40, .18, .08), 9, .4, 40); [b.box((-.13 - i * .016, 0, .12), (.012, .15 - .01 * (i % 2), .20 - .012 * (i % 2)), cu) for i in range(5)]; b.box((-.215, 0, .12), (.012, .16, .22), w); J['enfumoir'] = [b.obj('enfumoir', (-1.72, -.72, .03), .2, 1.45)]
        TX, TY = 1.35, .15; b = M(); [b.box((TX, TY - .36 + i * .145, .62), (1.85, .138, .045), w) for i in range(6)]; [b.box((TX + sx * .82, TY + sy * .32, .30), (.07, .07, .62), w) for sx in (-1, 1) for sy in (-1, 1)]; b.obj('table', bevel=.005); EX = 1.00; b = M(); b.lathe([(.001, 0), (.27, 0), (.28, .02), (.28, .46), (.288, .47), (.28, .48), (.268, .46), (.262, .10), (.001, .09)], fe, 56); b.tube([(-.28, .0, .47), (.28, .0, .47)], .02, fe, 10); b.box((0, 0, .50), (.10, .10, .08), fonte()); b.tube([(.0, -.27, .07), (.0, -.35, .07)], .024, fe, 12); b.box((0, -.35, .11), (.02, .02, .08), mat('rob', (.55, .05, .03), .4)); b.obj('extracteur', (EX, TY + .10, .645)); manivelles(J, (EX, TY - .02, 1.165), .20, 8, fonte())
        J['cage'] = [add(cv, 'c', (EX, TY + .10, .645 + .30), .5, .95), add(cp, 'c', (EX, TY + .16, .645 + .30), -.35, .95)]
        b = M(); b.tube([(EX, TY - .255, .705), (EX, TY - .262, .65), (EX, TY - .262, .45)], [.013, .010, .008], mi, 10); J['filet'] = [b.obj('filet')]
        PX = (1.52, 1.78, 2.04); 
        for i, x in enumerate(PX): J[f'pot{i}'] = [add(bocal(None, .075, .15), 'p', (x, TY - .14 + .10 * (i % 2), .645), 0, 1.35)]; J[f'miel{i}'] = [add(pot_miel(), 'p', (x, TY - .14 + .10 * (i % 2), .645), 0, 1.35)]
        J['sousbec'] = [add(bocal(None, .075, .15), 'p', (EX, TY - .262, .33 + .0), 0, 1.35)]; b = M(); b.box((EX, TY - .43, .30), (.36, .30, .05), w); [b.box((EX + q * .15, TY - .43, .14), (.05, .24, .28), w) for q in (-1, 1)]; b.obj('tabouret', bevel=.004); J['remplit0'] = [add(bocal(mi, .075, .15, None, .5), 'p', (EX, TY - .40, .325), 0, 1.35)]; J['remplit1'] = [add(bocal(mi, .075, .15, None, 1), 'p', (EX, TY - .40, .325), 0, 1.35)]; J['sousbec'][0].location = (EX, TY - .40, .325); J['filet'][0].location = (0, -.138, 0)
        ab = abeille(); J['abeille'] = [add(ab, 'a', (-.25, -.4, 1.5), .4, 3.2)]
        pts.update(cadres=(HX, HY, .80 * t), enfumoir=(-1.72, -.72, .30), extracteur=(EX, TY + .10, 1.13), roue=(EX, TY - .02, 1.165), roue_r=(EX + .2, TY - .02, 1.165), bec=(EX, TY - .40, .5), **{f'pot{i}': (x, TY - .10, .80) for i, x in enumerate(PX)}); VUS = ['toitpose', 'cadre0', 'cadre2', 'leve1', 'enfumoir', 'tour1', 'cage', 'filet', 'remplit0', 'pot0', 'miel1', 'pot2', 'abeille']
    camera((0, -4.9, 1.75), (0, .4, .92), 35); decouper('rucher' if not Hv else 'rucher-hiver', J, [(n,) for n in J], pts, VUS, ('toit',) if Hv else ())
def abeille():
    b = M(); j = mat('a_miel', (.62, .32, .04), .9, (.74, .44, .09), 40, .6, 120); n = mat('a_brun', (.05, .028, .012), .7); g = mat('aile', (.70, .76, .80), .1, coat=.5, trans=.7)
    for i in range(6): b.ball((-.012 - i * .0055, 0, .012 - .0008 * i), .0075 * (1 - .07 * i * (i > 2)), n if i % 2 else j, 14, (.62, 1, 1))
    b.ball((0, 0, .013), .0085, j, 16); b.ball((.011, 0, .012), .0058, n, 14); [b.ball((.0145, s * .0035, .013), .0026, mat('oeil_a', (.01, .01, .01), .1, coat=1), 10) for s in (-1, 1)]
    for s in (-1, 1): b.tube([(.015, s * .002, .015), (.019, s * .004, .019), (.023, s * .005, .018)], .0005, n, 5); v = [(-.001, s * .003, .020)]; q = [(-.004 - .010 * math.sin(a) - .006, s * (.004 + .017 * (1 - math.cos(a)) / 2), .021 + .006 * (1 - math.cos(a)) / 2) for a in [math.pi * 2 * i / 14 for i in range(14)]]; b.raw(v + q, [(0, i + 1, (i + 1) % 14 + 1) for i in range(14)], g, True); [b.tube([(x, s * .005, .008), (x - .002, s * .010, .004), (x - .004, s * .011, -.002)], .0007, n, 5) for x in (.004, -.002, -.008)]
    return b.mesh('abeille')

# ================================================================ serre
def serre(k):
    depart(-.85); J = {}; light(46, -44, 4.6, .55, (1, .93, .80)); dehors('ete', 2.1, -1.1); al = mat('alu', (.60, .66, .62), .35, metal=.4, coat=.2); v = mat('vitre_s', (.82, .90, .88), .05, trans=.9); b = M()
    for i in range(9): x = -3.6 + i * .9; b.box((x, 1.9, .9), (.05, .06, 4.2), al); b.tube([(x, 1.9, 2.55), (x, -.6, 3.4)], .025, al, 8)
    for z in (-.35, .75, 1.85, 2.6): b.box((0, 1.9, z), (7.4, .05, .05), al)
    b.obj('serre'); b = M(); b.box((0, 1.95, -.75), (7.6, .16, .8), pierre('muret')); b.obj('muret', bevel=.01)
    # rangée de plantes au fond
    e = bois('etagere_s', (.40, .27, .15), (.52, .37, .23)); b = M(); b.box((0, 1.50, -.02), (5.4, .5, .05), e); [b.box((x, 1.5, -.5), (.07, .45, .95), e) for x in (-2.6, 0, 2.6)]; b.obj('tablette', bevel=.005); te = mat('terre_cuite', (.46, .17, .08), .8, (.56, .24, .12), 8, .2, 30); p = M(); p.lathe([(.001, 0), (.075, 0), (.105, .14), (.115, .14), (.115, .175), (.102, .175), (.096, .155), (.001, .155)], te, 36); pot = p.mesh('pot'); tom = tomato_plant(.8, 5); lai = lettuce(); R.seed(2)
    for i in range(10): x = -2.45 + i * .54; add(pot, 'pot', (x, 1.45, .005), 0, 1.3); add(tom if i % 3 == 0 else pousse(1), 'plante', (x, 1.45, .20), i, .62 if i % 3 == 0 else 2.3 + .5 * (i % 2))
    table(5.2, 2.9, -.70, 9); terreau = mat('terreau', (.050, .030, .016), .95, (.10, .062, .034), 26, .9, 60); hum = mat('terreau_h', (.022, .013, .008), .5, (.045, .028, .016), 26, .9, 60)
    PX = [-.78, -.26, .26, .78]; PY = -.35; t = 1.45
    for i, x in enumerate(PX):
        add(pot, 'pot', (x, PY, 0), 0, t)
        for n, m in (('terre', terreau), ('humide', hum)):
            R.seed(i); q = M(); q.lathe([(.001, .165), (.05, .163), (.094, .150)], m, 30); [q.ball((r * math.cos(a), r * math.sin(a), .160), .008, m, 6) for r, a in [(R.uniform(0, .085), R.uniform(0, 6.28)) for _ in range(40)]]; J[f'{n}{i}'] = [q.obj(n, (x, PY, 0), 0, t)]
        q = M(); [q.ball((.018 * math.cos(a), .018 * math.sin(a), .170), .0085, mat('graine', (.72, .60, .38), .5), 8, (1.4, .8, .6)) for a in (0, 2.1, 4.2)]; J[f'graine{i}'] = [q.obj('graine', (x, PY, 0), 0, t)]
        J[f'germe{i}'] = [add(pousse(.15), 'g', (x, PY, .16 * t), i, 2.2)]; J[f'plant{i}'] = [add(pousse(1), 'g', (x, PY, .16 * t), i * 1.7, 2.0)]
    J['terreau'] = [add(sac(.42, True, terreau), 's', (-1.62, .15, 0), .3, .95)]
    b = M(); pa = mat('sachet', (.86, .78, .58), .8); b.box((0, 0, .11), (.17, .022, .22), pa); b.box((0, -.0125, .135), (.13, .003, .10), mat('image_s', (.20, .42, .10), .7)); b.ball((0, -.013, .135), .034, mat('tomate_s', (.70, .05, .02), .4), 14, (1, .12, 1)); J['sachet'] = [pose(b, 'sachet', (1.38, -.55, .0), .25, 1.25)]
    J['arrosoir'] = [add(watering_can(), 'arrosoir', (1.75, .12, 0), 2.7, 1.0)]; 
    import jeu_lieux as L1
    J['pelle'] = [pose(L1.pelle_a_main(terreau), 'pelle', (-1.28, -.72, .02), 2.7, 1.5)]
    b = M(); b.lathe([(.001, 0), (.30, 0), (.30, .001)], al, 4); add(cagette(1.02, .40, .13), 'caisse', (.05, .42, 0))
    for i in range(4): J[f'range{i}'] = [add(pot, 'pot', (.05 - .36 + i * .24, .42, .03), 0, .95), add(pousse(1), 'g', (.05 - .36 + i * .24, .42, .18), i * 1.7, 1.35)]
    camera((0, -3.75, 1.95), (0, .12, .30), 38); pts = dict(terreau=(-1.62, .15, .42), pelle=(-1.28, -.72, .06), sachet=(1.38, -.55, .15), arrosoir=(1.75, .12, .2), **{f'pot{i}': (x, PY, .26) for i, x in enumerate(PX)}, **{f'case{i}': (.05 - .36 + i * .24, .42, .2) for i in range(4)})
    decouper('serre', J, [(n,) for n in J], pts, ['terreau', 'sachet', 'arrosoir', 'pelle', 'terre0', 'graine0', 'humide1', 'germe1', 'humide2', 'plant2', 'range1'], ())

# ================================================================ hangar
def atelier_fond(sol=True):
    """Murs de planches, poutres, établi et outils accrochés."""
    w = planks('bardage', (.17, .095, .045), (.25, .15, .08)); w = w if hasattr(w, 'node_tree') else bois('bardage'); b = M(); [b.box((-10 + i * .31, 4.2, 3.4), (.304, .06, 7), w) for i in range(66)]; b.box((0, 4.3, 3.4), (24, .05, 7.2), mat('noir_f', (.03, .02, .012), .95)); b.obj('mur', bevel=.006); po = mat('poutre', (.20, .115, .06), .8, (.30, .19, .10), 5, .6, 30); b = M(); [b.box((x, 4.05, 3.3), (.22, .22, 6.8), po) for x in (-6.5, -2.2, 2.2, 6.5)]; b.box((0, 4.05, 3.7), (16, .22, .24), po); b.obj('charpente', bevel=.01); be = mat('beton', (.125, .115, .10), .85, (.20, .185, .165), 1.4, .3, 12); grid(30, 22, .3, lambda x, y: .008 * N(V((x * .7, y * .7, 0))), be, (0, 0, 0), 'sol')
def hangar(k):
    depart(-.6); J = {}; light(40, -40, 3.4, .42, (1, .90, .74)); atelier_fond(); lampe((1, -4.5, 5.5), 420, 5, (0, 0, .8)); lampe((-4, -3, 5), 200, 4, (-3, 0, .8)); fe = fonte()
    b = M(); w = bois('etabli', (.36, .22, .11), (.48, .32, .17)); b.box((4.6, 3.55, .92), (2.6, .8, .08), w); [b.box((4.6 + x, 3.55, .45), (.12, .6, .9), w) for x in (-1.15, 1.15)]; pn = mat('panneau', (.20, .30, .26), .7); b.box((4.6, 4.13, 2.0), (2.6, .04, 1.3), pn); R.seed(5)
    for i in range(9): x = 3.55 + i * .26; h = R.uniform(.35, .75); b.box((x, 4.08, 2.45 - h / 2), (.035, .03, h), fe); b.box((x, 4.08, 2.45 - h), (.11, .035, .10), (fe, mat('rouge_o', (.5, .03, .02), .4))[i % 2])
    b.obj('etabli', bevel=.006); jr = roue; b = M(); [roue(b, (-5.3 + i * .32, 3.55, .55), .55, .3, mat('jante', (.78, .74, .62), .35), 18) for i in range(1)]; b.obj('pneu'); BJ = {}; [botte_de_paille(BJ, -3.7 + i * 1.0, 3.4, .05 * i, .8, 'b%d' % i) for i in range(2)]
    t = 1.0; J['tracteur'] = [add(tractor(), 'tracteur', (1.35, 0, 0))]
    import jeu_champs_rem as RM
    for n, f, dx in (('charrue', plough, 0), ('semoir', seeder, 0), ('citerne', tanker, 0), ('remorque', RM.remorque, -5.75)): o = f(); o = o if hasattr(o, 'location') else add(o, n); o.location = (1.35 + dx, 0, 0); J[n] = [o]
    b = M(); b.tube([(0, 0, 0), (0, 0, .30)], .035, zinc(), 14); b.tube([(-.07, 0, .30), (-.07, 0, .38), (.07, 0, .38), (.07, 0, .30), (-.07, 0, .30)], .016, mat('rouge_o', (.5, .03, .02), .4), 8); J['goupille'] = [b.obj('goupille', (.10, -1.25, .62), 0, 1.5)]; J['goupillep'] = [add(b.mesh('gp'), 'g', (-.02, -.25, .55), 0, 1.0)]
    b = M(); [b.tube(curve([(-.25, -.30 + i * .06, 1.05), (-.45, -.34 + i * .06, .72), (-.75, -.30 + i * .06, .82), (-.95, -.2 + i * .06, .82)]), .022, mat('flex%d' % i, ((.03, .03, .03), (.5, .03, .02))[i], .5), 8) for i in range(2)]; J['flexibles'] = [b.obj('flexibles')]
    camera((-.9, -10.6, 2.45), (-.9, 0, 1.02), 40); decouper('hangar', J, [(n,) for n in J], dict(attache=(-.15, 0, .65), cabine=(.85, -.55, 1.9), goupille=(.10, -1.25, .85), flexibles=(-.6, -.3, .8), arriere=(-.4, 0, .62)), ['tracteur', 'charrue', 'goupillep', 'flexibles'], ())

# ================================================================ atelier mécanique
def mecanique(k):
    depart(-.6); J = {}; light(40, -40, 3.4, .42, (1, .90, .74)); atelier_fond(); lampe((1, -4.0, 4.5), 260, 4, (0, 0, .6)); tr = tractor(); tr = tr if hasattr(tr, 'location') else add(tr, 'tracteur'); fe = fonte(); rim = mat('jante', (.78, .74, .62), .35, coat=.3); X, Y, Z, r = 1.35, -.70, .52, .52
    # la roue avant du tracteur est retirée du maillage pour être démontable
    me = tr.data; import bmesh; q = bmesh.new(); q.from_mesh(me); D = [f for f in q.faces if (lambda c: math.hypot(c.x - X, c.z - Z) < .56 and -.90 < c.y < -.50)(f.calc_center_median())]; bmesh.ops.delete(q, geom=D, context='FACES'); q.to_mesh(me); q.free(); tr.location = (-.95, 0, 0); WX = X - .95
    b = M(); b.lathe([(.001, 0), (.10, 0), (.10, .05), (.05, .06), (.05, .16), (.001, .16)], fe, 30, Matrix.Translation((WX, Y + .22, Z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); [b.tube([(WX + .075 * math.cos(a), Y + .18, Z + .075 * math.sin(a)), (WX + .075 * math.cos(a), Y + .02, Z + .075 * math.sin(a))], .010, zinc(), 8) for a in [i * 1.2566 + math.pi / 2 for i in range(5)]]; b.obj('moyeu')
    def r_(plate):
        b = M(); roue(b, (0, 0, 0), r, .32, rim, 18, 0); o = b.obj('roue')
        if plate:
            for v in o.data.vertices:
                if v.co.z < -.30: v.co.y *= 1 + (-.30 - v.co.z) * 1.6; v.co.z = -.30 + (v.co.z + .30) * .62
        return o
    a = r_(True); a.location = (WX, Y, Z); J['usee'] = [a]; a2 = r_(False); a2.location = (WX, Y, Z); J['neuve'] = [a2]; a3 = add(a2.data, 'n', (WX + 1.75, Y - .35, Z), 0, 1); J['attente'] = [a3]; a4 = add(a.data, 'n', (WX - 1.95, Y - .55, Z - .08), .25, 1); J['cote'] = [a4]
    for i in range(5):
        an = i * 1.2566 + math.pi / 2; b = M(); b.lathe([(.001, 0), (.034, 0), (.034, .035), (.018, .042), (.001, .042)], zinc(), 6, Matrix.Rotation(math.pi / 2, 4, 'X')); J[f'boulon{i}'] = [b.obj('boulon', (WX + .115 * math.cos(an), Y - .17, Z + .115 * math.sin(an)), 0, 1.15)]
    b = M(); b.box((0, 0, .04), (.46, .24, .06), mat('rouge_o', (.5, .03, .02), .4, coat=.4)); 
    for n, h in ((0, .16), (1, .34)):
        c = M(); ro = mat('rouge_o', (.5, .03, .02), .4, coat=.4); c.box((0, 0, .03), (.50, .26, .06), ro); [c.tube([(sg * .20, sy * .08, .07), (-sg * .20 * (1 - n * .3), sy * .08, h)], .020, ro, 8) for sg in (-1, 1) for sy in (-1, 1)]; c.box((0, 0, h + .02), (.24, .20, .04), fe); c.tube([(-.22, 0, .10), (-.55, -.12, .16)], .014, fe, 8); J[f'cric{n}'] = [c.obj('cric', (WX - .62, Y + .28, 0))]
    c = J['cric0'][0]; J['cricsol'] = [add(c.data, 'cricsol', (WX - .95, Y - .95, 0), .2, 1)]
    b = M(); b.tube([(0, 0, 0), (0, 0, .42)], .016, zinc(), 10); b.tube([(-.20, 0, .42), (.20, 0, .42)], .014, zinc(), 10); b.lathe([(.024, -.05), (.024, .02), (.016, .03)], zinc(), 14); J['cle'] = [pose(b, 'cle', (WX + .85, Y - .95, .03), 0, 1.35, (0, 1.5, .35))]
    pp = mat('pompe', (.05, .16, .34), .35, coat=.5)
    for n, h in ((0, .62), (1, .40)): b = M(); b.box((0, 0, .02), (.34, .14, .03), fe); b.lathe([(.001, .03), (.045, .03), (.045, .38), (.02, .40)], pp, 24); b.tube([(0, 0, .36), (0, 0, h)], .010, zinc(), 8); b.tube([(-.13, 0, h), (.13, 0, h)], .018, bois_m(), 10); J[f'pompe{n}'] = [b.obj('pompe', (WX + 1.05, Y + .30, 0), 0, 1.25)]
    b = M(); b.tube(curve([(WX + 1.05, Y + .25, .10), (WX + .85, Y - .1, .03), (WX + .55, Y - .25, .10), (WX + .30, Y - .19, Z - .16)]), .012, fe, 8); J['tuyau'] = [b.obj('tuyau')]
    camera((WX - .02, -5.3, 1.45), (WX - .02, 0, .78), 34); pts = dict(roue=(WX, Y - .17, Z), cric=(WX - .62, Y + .28, .2), cricsol=(WX - .95, Y - .95, .12), cle=(WX + 1.1, Y - .9, .05), attente=(WX + 1.75, Y - .5, Z), cote=(WX - 1.95, Y - .7, Z), pompe=(WX + 1.05, Y + .3, .7), **{f'boulon{i}': (WX + .115 * math.cos(i * 1.2566 + math.pi / 2), Y - .2, Z + .115 * math.sin(i * 1.2566 + math.pi / 2)) for i in range(5)})
    decouper('mecanique', J, [(n,) for n in J], pts, ['usee', 'attente', 'boulon0', 'boulon1', 'boulon2', 'boulon3', 'boulon4', 'cricsol', 'cle', 'pompe0'], ())

# ================================================================ route des livraisons, vue comme les champs
ROUTE = dict(tronc=[(-24, 1.2), (-17, 1.6), (-9, 2.2), (-4, 4.0), (0, 6.0), (4, 6.4)], moulin=[(4, 6.4), (7, 8.6), (8.2, 12.2), (8.0, 14.6)], marche=[(4, 6.4), (8, 5.6), (11.5, 5.4), (13.6, 6.6)], etable=[(-4, 4.0), (-5.6, 7.0), (-7.2, 10.2), (-7.6, 13.2)])
def route(k):
    s = depart(0); S = SAISON[k]; light(sun=4.6, sky=.32, col=S['col'], elev=44, azim=-55); s.view_settings.exposure = -.1; gm = mat('sol_' + k, S['g'][0], .9, S['g'][1], .4, .3, 9); R.seed(11); C = {n: curve([(x, y, 0) for x, y in p], 14) for n, p in ROUTE.items()}; PT = [V(p) for c in C.values() for p in c]
    dist = lambda x, y: min(math.hypot(p.x - x, p.y - y) for p in PT)
    cx, cy = 160, 110; import numpy as np; gx = np.linspace(-34, 32, 331); gy = np.linspace(-10, 32, 211); A = np.array([(p.x, p.y) for p in PT]); DD = np.min(np.hypot(gx[None, :, None] - A[None, None, :, 0], gy[:, None, None] - A[None, None, :, 1]), axis=2)
    def d(x, y): i = min(330, max(0, round((x + 34) / 66 * 330))); j = min(210, max(0, round((y + 10) / 42 * 210))); return DD[j, i]
    grid(160, 120, 1, lambda x, y: max(0, y + 40 - 24) ** 1.2 * .08 - .05, gm, (0, 40, 0)); ch = mat('chemin', (.25, .175, .10), .95, (.36, .265, .16), 1.6, .5, 14); LA = 1.55
    for c in C.values():
        q = [V(p) for p in c]; v = []
        for i, p in enumerate(q): a = (q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]).normalized(); o = V((-a.y, a.x, 0)); v += [tuple(p + o * u * (LA + .12 * N(p * 1.3 + V((u, 0, 0)))) + V((0, 0, .02 + .05 * (1 - abs(abs(u) - .5) * 2.4 if abs(u) < .95 else 0)))) for u in (-1, -.5, 0, .5, 1)]
        b = M(); b.raw(v, [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(len(q) - 1) for j in range(4)], ch, True); b.obj('chemin')
    b = M(); [b.lathe([(.001, .045), (2.4, .04), (2.75, .01)], ch, 40, Matrix.Translation((x, y, 0))) for x, y in ((8.0, 14.2), (13.3, 6.4), (-7.6, 12.8))]; b.obj('places'); Q = []
    while len(Q) < 36000:
        x, y = R.uniform(-31, 29), R.uniform(-9, 26); e = d(x, y)
        if e > LA + .2 and all(math.hypot(x - a, y - c) > 2.7 for a, c in ((8.0, 14.2), (13.3, 6.4), (-7.6, 12.8))): Q.append((x, y, 0, R.uniform(.10, .26) * (1.4 if N(V((x * .4, y * .4, 0))) > .15 else 1)))
    scatter(tuft(herbe(S, k), 20, 1, .05, .6, .8), Q, 'herbe', .1); fm = feuille(S, k); far = [tree(fm, 6, 7000, k == 'hiver', None, .2, i) for i in (7, 8)]
    for i, (x, y, z) in enumerate([(-33 + i * 4, 25.5, .9) for i in range(17)] + [(-12.5, 7.4, .8), (0.4, 11.2, .85), (3.0, 12.5, .7), (-2.6, 13.6, .8), (14.5, 12.5, .8), (12.6, 1.2, .62), (-12.8, -2.2, .6)]): add(far[i % 2], 'arbre', (x + R.uniform(-.6, .6), y, 0), i * 1.7, z)
    bu = bush(fm, .8, 1500, .1)
    for i in range(20): add(bu, 'haie', (-31 + i * 3.2, 21.4, .4), i, 1.1)
    fence([(-3.2, 7.6), (-4.9, 11), (-5.4, 15)], False, 1.1, 2); fence([(1.5, 8.6), (4.6, 10.6), (5.4, 14.6)], False, 1.1, 2); pi = pierre('p_moulin', (.50, .46, .39), (.64, .59, .50)); to = mat('ardoise_t', (.10, .12, .15), .7, (.17, .19, .22), 8, .4, 20); w = bois('ailes', (.38, .24, .13), (.50, .34, .20)); tl = mat('toile_a', (.82, .78, .68), .8)
    # moulin à vent
    MX, MY = 9.2, 18.4; b = M(); b.lathe([(.001, 0), (2.0, 0), (1.55, 5.2), (.001, 5.2)], pi, 44, Matrix.Translation((MX, MY, 0))); b.lathe([(1.85, 5.1), (1.8, 5.25), (.9, 6.5), (.001, 7.0)], to, 44, Matrix.Translation((MX, MY, 0))); b.box((MX - .25, MY - 1.93, 1.0), (1.0, .25, 2.0), w); [b.box((MX + .1, MY - 1.75 + (z - 3) * .09, z), (.55, .2, .7), mat('cadre', (.80, .78, .73), .5)) for z in (3.4,)]; HB = V((MX - .1, MY - 2.2, 5.3)); b.tube([tuple(HB + V((0, 1, 0))), tuple(HB)], .16, w, 10)
    for i in range(4):
        a = i * math.pi / 2 + .35; e = V((math.cos(a), 0, math.sin(a))); o = V((-math.sin(a), 0, math.cos(a))); b.tube([tuple(HB), tuple(HB + e * 3.7)], .065, w, 6); [b.tube([tuple(HB + e * (1.0 + j * .3)), tuple(HB + e * (1.0 + j * .3) + o * .85)], .028, w, 5) for j in range(10)]; b.raw([tuple(HB + e * 1.0 + V((0, .03, 0))), tuple(HB + e * 3.7 + V((0, .03, 0))), tuple(HB + e * 3.7 + o * .8 + V((0, .03, 0))), tuple(HB + e * 1.0 + o * .8 + V((0, .03, 0)))], [(0, 1, 2, 3)], tl)
    b.obj('moulin'); building(6.4, 4.0, 2.6, 1.6, scenes_mur('rouge'), 'ardoise', (-8.6, 17.6, 0), 0)
    # marché : étals rayés
    for i, (x, y, c) in enumerate(((14.6, 9.4, (.55, .05, .035)), (17.6, 8.2, (.06, .22, .40)), (17.4, 4.6, (.12, .32, .10)))):
        b = M(); ro, bl = mat('raye%d' % i, c, .85), mat('raye_b', (.84, .80, .70), .85); [b.raw([(x - 1.3 + j * .33, y - 1.0, 1.9), (x - 1.3 + (j + 1) * .33, y - 1.0, 1.9), (x - 1.3 + (j + 1) * .33, y + .9, 2.5), (x - 1.3 + j * .33, y + .9, 2.5)], [(0, 1, 2, 3)], ro if j % 2 else bl) for j in range(8)]; [b.tube([(x + u * 1.2, y + v, 0), (x + u * 1.2, y + v, 1.9 + (v > 0) * .5)], .05, w, 6) for u in (-1, 1) for v in (-.9, .8)]; b.box((x, y - .3, .8), (2.4, 1.0, .1), w); b.box((x, y - .75, .4), (2.4, .06, .75), w); R.seed(i); co = [mat('leg%d' % j, q, .5) for j, q in enumerate(((.75, .20, .03), (.62, .04, .02), (.16, .36, .05), (.70, .48, .05)))]; [b.ball((x - 1.0 + (j % 12) * .18, y - .55 + (j // 12) * .2, .93), .11, co[(j % 12) // 3], 8) for j in range(36)]; b.obj('etal')
    s.render.image_settings.quality = 96; camera((-1, -20, 28), (-1, 7, 0), 33); decouper('route' if k == 'ete' else 'route-' + k, {}, [], dict(moulin=(8.0, 14.2, 0), marche=(13.3, 6.4, 0), etable=(-7.6, 12.8, 0), depart=(-10.5, 2.1, 0)), (), ())
    json.dump({n: [[round(p[0], 2), round(p[1], 2)] for p in c] for n, c in C.items()}, open(f'{OUT}/route.json', 'w'))
def scenes_mur(c): return mat('mur_etable', (.36, .06, .04), .8, (.46, .10, .07), 5, .4, 26)
