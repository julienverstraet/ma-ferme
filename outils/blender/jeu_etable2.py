"""L'étable et le pré, découpés : le décor vide d'un côté, chaque animal et chaque objet de l'autre, avec son ombre, pour les animer dans le jeu.
Usage : python jeu_etable2.py <dossier des rendus> [largeur] [échantillons] [etable,pre,pre-printemps,pre-automne,outils]
Écrit decoupes-<scène>.json : place de chaque découpe et de chaque point utile, en fraction du décor 4:3."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
import mathutils
from scenes import traite, pre, SAISON, MOUTONS, ETANG
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 40; H = W * 3 // 4
SEULES = sys.argv[5].split(',') if len(sys.argv) > 5 else []      # pour ne refaire que quelques découpes
QUOI = sys.argv[4].split(',') if len(sys.argv) > 4 else ['etable', 'pre', 'pre-printemps', 'pre-automne', 'outils']

# ---------------------------------------------------------------- objets
def bois(): return mat('manche', (.50, .31, .15), .55, (.62, .42, .22), 6, .3, 30, coat=.1)
def acier(): return mat('acier_outil', (.30, .30, .31), .35, metal=.8)
def rateau():
    """Râteau debout, dents en bas, 1,55 m."""
    b = M(); b.tube([(0, 0, .06), (0, 0, .8), (0, 0, 1.55)], [.021, .022, .019], mat('manche_r', (.34, .15, .05), .5, (.46, .22, .08), 6, .3, 30, coat=.2), 12); b.tube([(-.24, 0, .06), (.24, 0, .06)], .014, acier(), 10)
    for i in range(11): x = -.23 + i * .046; b.tube([(x, 0, .06), (x, -.012, .02), (x, -.035, -.015)], [.007, .006, .003], acier(), 6)
    for s in (-1, 1): b.tube([(s * .13, 0, .06), (0, 0, .30)], .006, acier(), 6)
    return b.mesh('rateau')
PLAT = .72      # angle du manche au-dessus de la lame, en radians
def pelle(charge=False):
    """Petite pelle courte et large. La lame est à plat, son bord avant vers -X ; le manche monte vers +X jusqu'à une poignée."""
    b = M(); ve = mat('lame_v', (.05, .16, .24), .38, (.07, .21, .31), 7, metal=.35, coat=.3); bord = mat('fil_lame', (.62, .63, .64), .28, metal=.9); N1, N2 = 14, 14; v = []; f = []
    haut = lambda x, y: .004 + .085 * max(0, (abs(y) / .19 - .72) / .28) ** 1.6 * min(1, (x + .40) / .22) + .085 * max(0, (x + .11) / .11) ** 2 * (1 - .55 * (y / .19) ** 2)
    for c in (0, 1):      # dessus et dessous
        for i in range(N1 + 1):
            x = -.40 + .40 * i / N1
            for j in range(N2 + 1): t = -1 + 2 * j / N2; l = .19 - .035 * max(0, (x + .13) / .13) ** 2 + .006 * (1 - i / N1); y = t * l; v.append((x - (.012 * (1 - t * t) if i == 0 else 0), y, haut(x, y / l * .19) - c * .008))
    n = (N1 + 1) * (N2 + 1); k = lambda i, j: i * (N2 + 1) + j
    for i in range(N1):
        for j in range(N2): f.append((k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j))); f.append(tuple(n + q for q in (k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j + 1))))
    for i in range(N1): f += [(k(i, 0), k(i + 1, 0), n + k(i + 1, 0), n + k(i, 0)), (k(i + 1, N2), k(i, N2), n + k(i, N2), n + k(i + 1, N2))]
    for j in range(N2): f += [(k(0, j + 1), k(0, j), n + k(0, j), n + k(0, j + 1)), (k(N1, j), k(N1, j + 1), n + k(N1, j + 1), n + k(N1, j))]
    b.raw(v, f, ve, True); b.tube([(v[k(0, j)][0], v[k(0, j)][1], .004) for j in range(N2 + 1)], .0055, bord, 6)
    d = V((math.cos(PLAT), 0, math.sin(PLAT))); o = V((-.045, 0, .045)); pt = lambda q: tuple(o + d * q)
    b.tube([(-.16, 0, .012), (-.09, 0, .026), pt(.02), pt(.17)], [.012, .021, .026, .024], ve, 14); b.tube([pt(.12), pt(.4), pt(.70)], [.020, .021, .019], mat('manche_p', (.50, .27, .10), .5, (.62, .38, .16), 6, .3, 30, coat=.25), 14)
    e = V((-d.z, 0, d.x)); ro = mat('poignee_p', (.50, .05, .02), .45, coat=.3); g = [o + d * .69, o + d * .74 + V((0, .058, 0)), o + d * .83 + V((0, .066, 0)), o + d * .84 - V((0, .066, 0)) * 0, o + d * .83 - V((0, .066, 0)), o + d * .74 - V((0, .058, 0)), o + d * .69]
    b.tube(curve([tuple(q) for q in g], 6), .014, ro, 12)
    if charge:
        R.seed(44); m = mat('fumier', (.075, .045, .022), .75, (.14, .09, .045), 14, .8, 40)
        for r, z, dx in ((.145, .045, 0), (.105, .085, .01), (.06, .118, -.005)): b.ball((-.215 + dx, R.uniform(-.01, .01), z), r, m, 24, (1.05, 1.05, .34 if r > .1 else .5))
    return b.mesh('pelle')
def bac(n=0):
    """Petit bac de caoutchouc pour les crottes des poules, plus ou moins plein (0 à 3)."""
    b = M(); c = mat('caoutchouc', (.045, .10, .055), .55, (.06, .13, .07), 8); b.lathe([(.001, .008), (.165, .008), (.205, .20), (.222, .205), (.224, .222), (.196, .222), (.158, .018), (.001, .018)], c, 44)
    for s in (-1, 1): b.tube(curve([(s * .215, -.07, .212), (s * .262, -.045, .222), (s * .262, .045, .222), (s * .215, .07, .212)]), .012, c, 10)
    if n:
        m = mat('fumier', (.075, .045, .022), .75, (.14, .09, .045), 14, .8, 40); R.seed(70 + n); h = .05 + .045 * n
        for i in range(26 * n): a = R.uniform(0, 6.283); r = .155 * math.sqrt(R.random()); b.ball((math.cos(a) * r, math.sin(a) * r, h + .05 * (1 - r / .155) - R.random() * .03), R.uniform(.035, .055), m, 10, (1.2, 1, .7))
    return b.mesh('bac')
def brosse():
    b = M(); b.box((0, 0, .035), (.24, .085, .035), mat('dos_brosse', (.42, .035, .02), .4, (.52, .06, .03), 8, coat=.5)); so = mat('soies', (.50, .36, .18), .8, (.64, .49, .28), 30)
    for i in range(16):
        for j in range(6): b.tube([(-.108 + i * .0144, -.034 + j * .0136, .02), (-.110 + i * .0147, -.036 + j * .0144, -.022)], [.0055, .0048], so, 5)
    b.tube(curve([(-.09, 0, .05), (-.05, 0, .085), (.05, 0, .085), (.09, 0, .05)]), .011, mat('sangle', (.10, .06, .035), .7), 8); return b.mesh('brosse')
def crottin(i):
    b = M(); R.seed(40 + i); m = mat('fumier', (.075, .045, .022), .75, (.14, .09, .045), 14, .8, 40)
    for r, z, n in ((.17, .03, 1), (.115, .075, 1), (.06, .11, 1)): b.ball((R.uniform(-.015, .015), R.uniform(-.015, .015), z), r, m, 24, (1.15, .95, .30 if r > .1 else .5))
    return b.mesh('crottin')
def brouette(n=0):
    ve = mat('caisse_v', (.05, .20, .07), .4, (.07, .26, .09), 5, coat=.3); no = mat('chassis_b', (.03, .03, .032), .5); b = M(); w = M()
    q = [(-.42, .27, .62), (.46, .33, .70), (.34, .20, .34), (-.26, .18, .32)]; v = [(x, y, z) for x, y, z in q] + [(x, -y, z) for x, y, z in q]
    b.raw(v, [(3, 2, 6, 7), (0, 1, 2, 3), (5, 4, 7, 6), (0, 3, 7, 4), (1, 5, 6, 2)], ve); b.raw([(x * .985, y * .97, z + .012) for x, y, z in v], [(7, 6, 2, 3), (3, 2, 1, 0), (6, 7, 4, 5), (4, 7, 3, 0), (2, 6, 5, 1)], ve)
    for s in (-1, 1):
        w.tube(curve([(-1.0, s * .27, .60), (-.55, s * .25, .42), (.1, s * .20, .30), (.62, s * .07, .20)]), .018, no, 10); w.tube([(-1.02, s * .272, .605), (-.86, s * .266, .55)], .025, mat('poignee', (.45, .05, .02), .6), 10)
        w.tube(curve([(-.30, s * .20, .33), (-.36, s * .22, .10), (-.32, s * .22, .012), (-.18, s * .21, .012)]), .014, no, 8)
    w.tube([(p[0], p[1], p[2] + .004) for p in (v[0], v[1], v[5], v[4], v[0])], .012, ve, 8, False); wheel(w, (.62, 0, .20), .20, .09, mat('jante_b', (.65, .62, .55), .4), 14)
    if n:
        m = mat('fumier', (.075, .045, .022), .75, (.14, .09, .045), 14, .8, 40); R.seed(5); k = n / 3
        for i in range(26 * n): x, y = R.uniform(-.26, .32), R.uniform(-.19, .19); b.ball((x, y, .36 + .30 * k * (1 - (x * x * 5 + y * y * 14) * .5) - R.random() * .06), R.uniform(.05, .085), m, 10, (1.2, 1, .7))
    return b, w
def poser_brouette(n, loc, a): b, w = brouette(n); return [b.obj('caisse', loc, a, bevel=.006), w.obj('roue', loc, a)]

# ---------------------------------------------------------------- découpes
def decouper(J, fichier, liste, points, vides=(), decor=True):
    """liste : (nom, objets de J montrés, marge). Tout le reste reçoit les ombres et cache ce qui passe derrière."""
    s = bpy.context.scene; bpy.context.view_layer.update(); mobiles = {q for L in J.values() for o in L for q in [o, *o.children_recursive]}; fixes = [o for o in s.objects if o.type == 'MESH' and o not in mobiles and not o.hide_render]; P = {}
    def pt(p): q = world_to_camera_view(s, s.camera, V(p)); return [round(q.x, 5), round(1 - q.y, 5)]
    def voir(noms):      # un objet peut servir à plusieurs découpes : le panier, avec un œuf de plus à chaque fois
        vus = {q for n in noms for o in J[n] for q in [o, *o.children_recursive]}
        for q in mobiles: q.hide_render = q not in vus
    if decor and not SEULES: voir(vides); render(f'{OUT}/{fichier}-vide.jpg')
    for o in fixes: o.is_shadow_catcher = True
    s.render.film_transparent = s.render.use_persistent_data = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.use_border = s.render.use_crop_to_border = True
    for nom, noms, (mx0, mx1, my0, my1) in liste:
        q = [world_to_camera_view(s, s.camera, o.matrix_world @ V(c)) for n in noms for o in J[n] for c in o.bound_box]
        a, b = max(0, min(p.x for p in q) - mx0), min(1, max(p.x for p in q) + mx1); c, d = max(0, min(p.y for p in q) - my1), min(1, max(p.y for p in q) + my0)
        a, b, c, d = math.floor(a * W), math.ceil(b * W), math.floor(c * H), math.ceil(d * H); r = s.render; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a / W, b / W, c / H, d / H
        voir(noms); P[nom] = [round(v, 5) for v in (a / W, 1 - d / H, (b - a) / W, (d - c) / H)]
        if not SEULES or nom in SEULES or not os.path.exists(f'{OUT}/{nom}.png'): render(f'{OUT}/{nom}.png')
    json.dump(dict(pos=P, points={k: pt(v) for k, v in points.items()}), open(f'{OUT}/decoupes-{fichier}.json', 'w'), indent=1)

def etable():
    reset(SP, W, H); J = traite('printemps', True); bpy.context.scene.render.image_settings.quality = 96; 
    for o in J.pop('mange'): bpy.data.objects.remove(o, do_unlink=True)
    for o in J.pop('seau0'): bpy.data.objects.remove(o)
    for o in list(bpy.context.scene.objects):
        if o.name.startswith('tabouret'): o.location = (-.78, -.50, 0)
        elif o.name.startswith('ballots'): J['ballot'] = [o]; o.location.x += .28
        elif o.type == 'MESH' and o.name.startswith('semis') and len(o.data.vertices) and max((o.matrix_world @ V(c)).x for c in o.bound_box) < -2: o.location.x += .28; J.setdefault('brins', []).append(o)
    fo = straw(40, .3).copy(); fo.materials.clear(); fo.materials.append(mat('foin', (.30, .36, .10), .7, (.52, .50, .20), 20, rnd=.25)); R.seed(8)
    J['tasfoin'] = [scatter(fo, [(-2.92 + R.gauss(0, .24), .98 + R.gauss(0, .16), 1.20 + abs(R.gauss(0, .15)), R.uniform(.55, .95)) for _ in range(420)], tilt=.6)]
    J['seau0'] = [add(bucket(), 'seau', (-.62, .30, .02), .5, 1.15)]
    SALE = [(-1.74, .95), (.05, -.35), (-.42, -1.02)]; st = straw(40, .3)
    for i, (x, y) in enumerate(SALE):
        J[f'crotte{i}'] = [add(crottin(i), 'crottin', (x, y, .015), i, 1.25)]; R.seed(60 + i)
        J[f'paille{i}'] = [scatter(st, [(x + R.gauss(0, .20), y + R.gauss(0, .13), .02 + R.random() * .06, R.uniform(.6, 1.1)) for _ in range(150)], tilt=.45)]
    BR = (-1.27, -1.18, 0)
    for n in range(4): J[f'brouette{n}'] = poser_brouette(n, BR, .25)
    for n in range(4):
        for o in J[f'brouette{n}']: o.scale = (.82,) * 3
    o = add(pelle(), 'pelle', (-2.13, 1.02, .02), 0, 1.30); o.rotation_euler = (0, -.62, 1.15); o.location.z = .30; J['pelle'] = [o]
    o = add(brosse(), 'brosse', (2.42, 1.84, 1.02), 0, 1.85); o.rotation_euler = (1.45, 0, 0); J['brosse'] = [o]
    a = watering_can(); L = a if isinstance(a, (list, tuple)) else [a]; J['arrosoir'] = [q if isinstance(q, bpy.types.Object) else add(q, 'arrosoir', (1.22, -1.12, 0), 2.7, 1.) for q in L]
    m = (.05, .05, .02, .04); p = (.03, .03, .02, .02); bpy.context.view_layer.update()
    decouper(J, 'etable', [('vache', ('vache',), (.02, .10, .03, .05)), ('boue', ('boue',), (.02, .10, .03, .05))] + [(f'seau{n}', (f'seau{n}',), p) for n in range(4)] + [(f'foin{n}', [f'foin{i}' for i in range(1, n + 1)], p) for n in (1, 2, 3)]
        + [('bidon1', ('bidon1',), p), ('eau', ('eau',), p), ('tasfoin', ('tasfoin',), p), ('ballot', ('ballot', 'brins'), p), ('pelle', ('pelle',), m), ('brosse', ('brosse',), m), ('arrosoir', ('arrosoir',), m)] + [(f'crotte{i}', (f'crotte{i}',), p) for i in range(3)] + [(f'paille{i}', (f'paille{i}',), p) for i in range(3)] + [(f'brouette{n}', (f'brouette{n}',), p) for n in range(4)],
        dict(pis=(-.25 - .38 * 1.12, .55 - .08, .56), seau=(-.62, .30, .30), bidon=(.62, -.80, .74), mangeoire=(1.72, .62, .60), bassine=(1.78, -.72, .28), ballot=(-2.75, .4, .60), foin=(-2.92, .9, 1.38), brouette=(BR[0], BR[1], .6), **{f'sale{i}': (x, y, .05) for i, (x, y) in enumerate(SALE)}), ('ballot', 'brins'))
def le_pre(k):
    nom = 'pre' if k == 'ete' else 'pre-' + k
    reset(SP, W, H); J = pre(k); s = bpy.context.scene; s.render.image_settings.quality = 96; ex, ey, rx, ry = ETANG; m = (.02, .07, .025, .04)
    genres = ('laine',) if k == 'automne' else ('tondu', 'laine'); pr = {'ete': '', 'printemps': 'p-', 'automne': 'a-'}[k]
    decouper(J, nom, [(f'{pr}{g}{i}', (f'{g}{i}',), m) for i in range(3) for g in genres], {**{f'mouton{i}': (x, y, .8) for i, (x, y, a) in enumerate(MOUTONS)}})
def outils():
    """Ce que la main tient : le râteau, la petite pelle vide puis chargée."""
    for n in (0, 1):
        t = 640; s = reset(64, t, t); light(46, -52, 4.6, .34); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; add(pelle(n), 'pelle', (0, 0, 0), .12)
        camera((-2.2, -9, 6.2), (.085, 0, .27), 36 * 11.2 / 1.10); render(f'{OUT}/i-pelle{n}.png')
    if SEULES: return
    for n, f, cote, z, rot in (('rateau', rateau, 1.75, .78, (0, 0, .5)), ('brouette', lambda: poser_brouette(2, (0, 0, 0), .5), 1.9, .32, None)):
        t = 512; s = reset(48, t, t); light(46, -52, 4.6, .34); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; o = f()
        if not isinstance(o, list): add(o, n).rotation_euler = rot
        camera((0, -9, z + 3), (0, 0, z), 36 * 9.5 / cote); render(f'{OUT}/i-{n}.png')
def seau_grain():
    b = M(); R.seed(12); g = mat('grain', (.72, .45, .12), .6, (.85, .6, .2), 60); b.lathe([(.001, .20), (.10, .195), (.142, .18)], g, 36)
    for i in range(420): a = R.uniform(0, 6.283); r = .14 * math.sqrt(R.random()); b.ball((math.cos(a) * r, math.sin(a) * r, .20 - r * .11), .009, g, 6, (1.3, 1, .8))
    return b.mesh('grains_seau')
def objets(nom, J, poses):
    """Ajoute à la scène les objets que l'enfant prend. poses : nom -> (lieu, angle, taille[, inclinaison])."""
    for n, (loc, a, t, *inc) in poses.items():
        if n == 'grain': J[n] = [add(bucket(), 'seau', loc, a, t), add(seau_grain(), 'g', loc, a, t)]; continue
        if n in ('auge', 'augeeau'):
            z = mat('zinc', (.42, .47, .47), .35, (.55, .60, .60), 14, metal=.85); q = M()
            q.lathe([(.001, 0), (.38, 0), (.40, .02), (.44, .30), (.455, .31), (.45, .32), (.42, .305), (.385, .03), (.001, .03)], z, 48) if n == 'auge' else q.lathe([(.001, .25), (.41, .25), (.411, .252)], mat('eau_b', (.10, .20, .22), .03, spec=1, coat=1), 48)
            J[n] = [q.obj(n, loc, a, t)]; continue
        if n.startswith('laines'):      # panier d'osier, un peu plus plein à chaque toison
            k = int(n[-1]); w = mat('osier', (.38, .21, .09), .7, (.55, .34, .16), 30, 1, 70); b = M(); f = lambda q: .30 + .07 * math.sin(q * 1.9)
            for i in range(13): r = f(i / 13); b.tube([(r * math.cos(v) * 1.15, r * math.sin(v), .02 + i * .024) for v in [2 * math.pi * j / 40 for j in range(41)]], .0155, w, 8, False)
            for j in range(30): v = 2 * math.pi * j / 30; b.tube([(f(q) * math.cos(v) * 1.15, f(q) * math.sin(v), .01 + q * .31) for q in (0, .5, 1)], .010, w, 6, False)
            b.lathe([(.001, .015), (.30, .015)], w, 30); R.seed(3); lm = mat('toison', (.80, .76, .68), .95, (.90, .87, .80), 9, 1.2, 26)
            for i in range(k * 9): v = R.uniform(0, 6.283); r = R.uniform(0, .24); b.ball((math.cos(v) * r * 1.1, math.sin(v) * r, .10 + k * .075 * (1.25 - r * 2.2) + R.uniform(-.03, .03)), R.uniform(.08, .12), lm, 14, (1.2, 1, .75))
            J[n] = [b.obj(n, loc, a, t)]; continue
        if n == 'toison':
            R.seed(9); lm = mat('toison', (.80, .76, .68), .95, (.90, .87, .80), 9, 1.2, 26); b = M()
            for i in range(26): v = R.uniform(0, 6.283); r = .30 * math.sqrt(R.random()); b.ball((math.cos(v) * r * 1.3, math.sin(v) * r, .07 + .12 * (1 - r / .3) + R.uniform(-.02, .02)), R.uniform(.07, .12), lm, 14, (1.2, 1, .75))
            J[n] = [b.obj(n, loc, a, t)]; continue
        if n == 'souche':
            b = M(); b.lathe([(.001, .34), (.20, .34), (.225, .32), (.22, .12), (.27, 0)], mat('ecorce_s', (.16, .10, .055), .95, (.28, .19, .11), 12, 1, 18), 28); b.lathe([(.001, .342), (.20, .342)], mat('coupe', (.56, .38, .20), .8, (.68, .49, .28), 14), 28); J[n] = [b.obj(n, loc, a, t)]; continue
        if n == 'sachets':
            b = M(); ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30)
            for s in (-1, 1): b.box((0, s * .15, .09), (.62, .018, .17), ml); b.box((s * .31, 0, .09), (.018, .30, .17), ml)
            b.box((0, 0, .01), (.62, .30, .02), ml)
            for i, c in enumerate(((.75, .22, .03), (.10, .38, .08), (.65, .05, .03), (.80, .58, .06), (.42, .12, .40))): x = -.23 + i * .115; b.box((x, .02 * (-1) ** i, .20), (.10, .022, .30), mat(f'sachet{i}', c, .6)); b.box((x, .02 * (-1) ** i - .013, .20), (.07, .004, .12), mat('papier', (.86, .82, .70), .7))
            J[n] = [b.obj(n, loc, a, t, bevel=.004)]; continue
        if n == 'botte': b = M(); b.box((0, 0, .17), (.62, .38, .34), mat('botte', (.62, .44, .16), .85, (.80, .62, .28), 9, 1, 40)); J[n] = [b.obj(n, loc, a, t, bevel=.02), scatter(straw(40, .22), [(loc[0] + R.uniform(-.30, .30) * t, loc[1] + R.uniform(-.17, .17) * t, .34 * t, R.uniform(.4, .8)) for _ in range(110)] + [(loc[0] + R.uniform(-.30, .30) * t, loc[1] - .19 * t, R.uniform(.03, .33) * t, .6) for _ in range(80)], tilt=.8)]; continue
        if n.startswith('bac'): J[n] = [add(bac(int(n[-1])), n, loc, a, t)]; continue
        if n.startswith('crotte'): J[n] = [add(crottin(int(n[-1])), n, loc, a, t)]; continue
        o = add({'rateau': rateau, 'pelle': pelle, 'arrosoir': watering_can}[n](), n, loc, a, t)
        if inc: o.rotation_euler = inc[0]
        J[n] = [o]
G = (.03, .03, .02, .03)
def outils_pre(k='ete'):
    reset(SP, W, H); pre(k, creux=((.95, -2.75, .48), (-2.15, -2.95, .44))); bpy.context.scene.render.image_settings.quality = 96; ex, ey, rx, ry = ETANG; J = {}
    for o in list(bpy.context.scene.objects):
        if o.name.startswith(('tondu', 'laine')): bpy.data.objects.remove(o)
    A = (.95, -2.75, .0); L = (-2.15, -2.95, 0)
    objets('pre', J, {'auge': (A, 0, 1.25), 'augeeau': (A, 0, 1.25), 'arrosoir': ((2.12, -2.6, .02), 2.7, 1.7), 'grain': ((3.25, -2.1, .02), .5, 1.9), 'souche': ((-.75, -3.0, 0), 0, 1.35), 'toison': ((-3.6, -.9, 0), 0, 1.5), **{f'laines{i}': (L, .3, 1.35) for i in range(4)}})
    decouper(J, 'objets-pre', [('p-auge', ('auge',), G), ('p-augeeau', ('auge', 'augeeau'), G), ('p-arrosoir', ('arrosoir',), G), ('p-grain', ('grain',), G), ('p-souche', ('souche',), G), ('p-toison', ('toison',), G)] + [(f'p-panier{i}', (f'laines{i}',), G) for i in range(4)],
        dict(auge=(A[0], A[1], .38), panier=(L[0], L[1], .45), souche=(-.75, -3.0, .47), toison=(-3.6, -.9, .1), **{f'etang{i}': (ex + math.cos(a) * rx * 1.02, ey + math.sin(a) * ry * 1.02, -.06) for i, a in enumerate(q * math.pi / 20 for q in range(40))}), decor=False)
def outils_poulailler():
    from scenes import poulailler_jeu
    reset(SP, W, H); K = poulailler_jeu(); s = bpy.context.scene; J = {f'panier{i}': K['panier'] + [o for j in range(i) for o in K[f'panier{j}']] for i in range(7)}; K = {n: L for n, L in K.items() if not n.startswith('panier')}
    for o in J['panier6']: o.location.x -= .205      # à gauche, hors du chemin des poules
    for n, L in K.items():
        for o in L:
            for q in [o, *o.children_recursive]: q.hide_render = not n.startswith('vieux')
    objets('poulailler', J, {'pelle': ((1.96, .82, .24), 0, 1.0, (0, -.62, 1.25)), 'botte': ((-1.58, .62, 0), .12, 1.0), 'arrosoir': ((1.95, .30, .02), 2.9, .95), 'grain': ((-1.36, -.28, .02), .5, .95),
        'crotte0': ((-.12, .02, .02), 0, .78), 'crotte1': ((.42, -.55, .02), 1, .82), 'crotte2': ((.95, .02, .02), 2, .78), **{f'bac{i}': ((.42, .52, .01), .3, .95) for i in range(4)}})
    coin = lambda i: [(-1.23 + i * .82 + a, .60, z) for a, z in ((.02, .535), (.02, 1.10), (.80, 1.10), (.80, .535))]
    decouper(J, 'objets-poulailler', [(f'c-{n}', (n,), (.09, .03, .02, .03) if n == 'pelle' else G) for n in J], {**{f'nid{i}-{k}': p for i in range(3) for k, p in enumerate(coin(i))}, **{f'gamelle{i}': (1.35 + math.cos(q * math.pi / 12) * .265, -.72 + math.sin(q * math.pi / 12) * .265, .11) for i, q in enumerate(range(24))}}, decor=False)
CX = (0, -.95, .95, 1.90)      # une cagette par légume ; la première est aussi dans le décor
def cagette(loc):
    ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30); b = M()
    for s in (-1, 1):
        for h in (.07, .19): b.box((0, s * .24, h), (.8, .02, .09), ml); b.box((s * .4, 0, h), (.02, .48, .09), ml)
        for t in (-1, 1): b.box((s * .38, t * .22, .14), (.04, .04, .28), ml)
    b.box((0, 0, .02), (.8, .48, .02), ml); return b.obj('cagette', loc)
def outils_potager():
    from scenes import potager
    reset(SP, W, H); potager('ete', True); J = {}
    bpy.data.objects.remove(bpy.data.objects['cagette'], do_unlink=True)      # sinon la découpe de la première cagette sort noire
    objets('potager', J, {'arrosoir': ((-2.45, -2.25, .05), 2.8, 1.35), 'sachets': ((2.72, -2.3, .05), -.1, 1.15), 'rateau': ((4.24, -.42, .115), 0, 1.3)})
    o = J['rateau'][0]; o.rotation_euler = (mathutils.Matrix.Rotation(-.16, 3, 'Z') @ mathutils.Matrix.Rotation(-math.pi / 2 - .02, 3, 'X') @ mathutils.Matrix.Rotation(math.pi, 3, 'Z')).to_euler()      # couché sur le gravier, dents vers nous : debout, sa barre et ses dents rentraient dans le sol
    for i, x in enumerate(CX): J[f'cagette{i}'] = [cagette((x, -2.25, .04))]
    decouper(J, 'objets-potager', [(f'g-{n}', (n,), G) for n in J], {f'cagette{i}{k}': (x + a, -2.25 + b, .04 + z) for i, x in enumerate(CX) for k, a, b, z in (('g', -.37, -.24, .235), ('d', .37, -.24, .235), ('fg', -.37, .20, .04), ('fd', .37, .20, .04))}, decor=False)
    # mauvaise herbe : un pissenlit, vu comme les plantes du potager
    if SEULES: return
    from jeu_potager_herbe import pissenlit
    pissenlit(OUT, W, SP)
for q in QUOI:
    if q in ('outils-pre', 'outils-pre-hiver'): outils_pre(q[11:] or 'ete'); continue      # en hiver, seul le seau de grain sert : p-grain
    if q == 'outils-poulailler': outils_poulailler(); continue
    if q == 'outils-potager': outils_potager(); continue
    if q == 'etable': etable()
    elif q == 'outils': outils()
    else: le_pre('ete' if q == 'pre' else q[4:])
