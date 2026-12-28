"""Images des récompenses, sur fond transparent : décorations et animaux posés sur la vue de la ferme et dans le pré, légumes, icônes, grande charrue.
Usage : python jeu_recompenses.py <dossier des rendus> [largeur] [échantillons] [ferme,pre,plantes,icones,charrue]
Écrit aussi ferme-plus.json et pre-plus.json : place de chaque image, en fraction du décor 4:3."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from scenes import SAISON, ETANG
from animaux import cow
from basse_cour import pony, goat, rabbit, goose
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 56; H = W * 3 // 4
QUOI = sys.argv[4].split(',') if len(sys.argv) > 4 else ['ferme', 'pre', 'plantes', 'icones', 'charrue']
SEULS = sys.argv[5].split(',') if len(sys.argv) > 5 else []

def transparent(w, h, sol=True, teinte=(.13, .20, .05)):
    s = reset(max(32, SP), w, h); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    if sol: g = M(); g.box((0, 0, -.01), (160, 160, .02), mat('s', teinte)); g.obj('sol').is_shadow_catcher = True
    return s

# ---------------------------------------------------------------- objets
def corolle(b, c, r, m, coeur, n=6):
    for k in range(2):
        for i in range(n):
            a = i * 6.283 / n + k * .5; d = V((math.cos(a), math.sin(a), .25 + .45 * k)).normalized(); s = V((-math.sin(a), math.cos(a), 0)) * r * .36; q = r * (1 - .25 * k); b.raw([c, c + d * q * .55 + s, c + d * q, c + d * q * .55 - s], [(0, 1, 2, 3)], m)
    b.ball(tuple(c + V((0, 0, r * .10))), r * .24, coeur, 10, (1, 1, .7))
def massif(l=2.6, p=1.0, n=60, e=1.):
    """Plate-bande fleurie entourée de petites pierres."""
    b = M(); b.box((0, 0, .06), (l, p, .12), soil()); pi = mat('pierre', (.30, .28, .25), .85, (.46, .43, .38), 4, .7, 14); ve = mat('tige_fl', (.08, .26, .04), .6, (.16, .40, .08), 9, trans=.2, rnd=.15); co = mat('coeur_fl', (.80, .50, .04), .7)
    P = [mat(f'petale{i}', c, .55, trans=.25) for i, c in enumerate(((.80, .06, .08), (.88, .62, .04), (.82, .30, .50), (.86, .82, .76), (.42, .16, .60)))]
    k = round((l + p) / .24)
    for i in range(k * 2):
        t = i / (k * 2) * 2 * (l + p); x, y = (t - l / 2, -p / 2) if t < l else (l / 2, t - l - p / 2) if t < l + p else (l / 2 - (t - l - p), p / 2) if t < 2 * l + p else (-l / 2, p / 2 - (t - 2 * l - p)); b.ball((x, y, .08), R.uniform(.10, .14), pi, 10, (1.1, 1, .8))
    for i in range(n):
        x, y = -l / 2 + .16 + (i + .5) / n * (l - .32), R.uniform(-p / 2 + .16, p / 2 - .14); z = R.uniform(.34, .58) * e + (y + p / 2) * .16; q = V((x + R.uniform(-.04, .04), y - .03, z)); b.tube([(x, y, .1), (x, y, z * .6), q], .012, ve, 6, False)
        for _ in range(7): a = R.uniform(0, 6.28); d = V((math.cos(a), math.sin(a), R.uniform(.3, .9))); o = V((-d.y, d.x, 0)) * .045; c = V((x, y, R.uniform(.12, z * .6))); b.raw([c, c + d * .10 + o, c + d * .22, c + d * .10 - o], [(0, 1, 2, 3)], ve)
        corolle(b, q, R.uniform(.12, .165), P[(i * 3 + i // 5) % 5], co)
    return b.mesh('massif')
def nichoir():
    bo = planks('nichoir_bois', (.40, .24, .12), (.54, .35, .19), .07); to = mat('nichoir_toit', (.04, .22, .30), .55, (.07, .32, .42), 6); st = mat('nichoir_pied', (.36, .24, .14), .8, (.48, .34, .21), 5, .4, 30); noir = mat('sombre', (.02, .015, .015), .5); jn = mat('mesange', (.86, .62, .05), .7, (.92, .72, .14), 40); bl = mat('mesange_b', (.10, .25, .50), .6, (.17, .36, .62), 40); w = mat('mesange_w', (.86, .85, .80), .7)
    b = M(); b.tube([(0, 0, 0), (0, 0, 1.75)], .055, st, 12); b.box((0, 0, 1.78), (.52, .50, .05), st); b.box((0, 0, 2.03), (.42, .38, .46), bo); b.raw([(-.21, -.19, 2.26), (.21, -.19, 2.26), (0, -.19, 2.46), (-.21, .19, 2.26), (.21, .19, 2.26), (0, .19, 2.46)], [(0, 1, 2), (4, 3, 5)], bo)
    for s in (-1, 1): b.box((s * .155, -.02, 2.365), (.44, .56, .035), to, ry=s * .76)
    T = Matrix.Translation((0, -.193, 2.10)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); b.lathe([(.001, .0), (.062, .0)], noir, 24, T); b.lathe([(.058, 0), (.072, .012), (.080, 0)], st, 24, T); b.tube([(0, -.18, 1.97), (0, -.30, 1.97)], .013, st, 8)
    p = V((.02, -.285, 2.055)); b.ball(tuple(p), .062, jn, 18, (1.25, .9, 1)); b.ball(tuple(p + V((-.055, 0, .062))), .044, w, 16); b.ball(tuple(p + V((-.052, 0, .084))), .038, bl, 14, (1.1, 1, .6)); b.ball(tuple(p + V((.03, 0, .025))), .055, bl, 14, (1.5, .95, .6)); b.tube([p + V((-.095, 0, .062)), p + V((-.122, 0, .058))], [.010, .002], noir, 8); b.box(tuple(p + V((.12, 0, .010))), (.11, .035, .012), bl); b.ball(tuple(p + V((-.075, -.036, .068))), .007, noir, 8)
    return b.mesh('nichoir')
def girouette():
    f = mat('fer_forge', (.030, .032, .036), .45, metal=.5); o = mat('dore', (.86, .54, .12), .28, (.94, .66, .22), 5, metal=.85); b = M(); b.tube([(0, 0, -.1), (0, 0, 1.75)], .028, f, 10); b.ball((0, 0, .55), .085, o, 18)
    for a in range(4): t = a * math.pi / 2; d = V((math.cos(t), math.sin(t), 0)); b.tube([V((0, 0, .85)), V((0, 0, .85)) + d * .42], .017, f, 8); b.ball(tuple(V((0, 0, .85)) + d * .46), .042, o, 12)
    b.tube([(-.72, 0, 1.22), (.72, 0, 1.22)], .020, f, 8); b.raw([(.70, 0, 1.36), (.98, 0, 1.22), (.70, 0, 1.08)], [(0, 1, 2)], o); b.raw([(-.90, 0, 1.38), (-.62, 0, 1.30), (-.62, 0, 1.14), (-.90, 0, 1.06), (-.80, 0, 1.22)], [(0, 1, 2, 3, 4)], o)
    c = [(.40, 1.98), (.50, 2.02), (.40, 2.08), (.38, 2.16), (.33, 2.11), (.29, 2.19), (.24, 2.10), (.19, 2.13), (.18, 2.02), (.13, 1.86), (.00, 1.78), (-.14, 1.82), (-.20, 1.98), (-.32, 2.10), (-.48, 2.08), (-.42, 2.02), (-.52, 1.94), (-.42, 1.90), (-.48, 1.78), (-.36, 1.78), (-.26, 1.60), (-.12, 1.46), (.04, 1.42), (.06, 1.28), (.12, 1.28), (.12, 1.42), (.26, 1.54), (.33, 1.70), (.34, 1.84), (.40, 1.88)]; k = len(c)
    b.raw([(x, -.022, z) for x, z in c] + [(x, .022, z) for x, z in c], [tuple(range(k)), tuple(reversed(range(k, 2 * k)))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)], o); return b.mesh('girouette')
FANION = ((.78, .05, .04), (.90, .60, .04), (.06, .30, .52), (.10, .42, .12), (.86, .84, .78))
def guirlande(l=14.4, creux=5, e=1.):
    """Fanions et ampoules, accrochés le long d'un mur (axe X, face vers -Y)."""
    fil = mat('fil', (.05, .045, .04), .7); b = M(); f = lambda x: -.55 * e * math.sin(math.pi * ((x / l + .5) * creux % 1)); n = round(l / (.56 * e)); C = [mat(f'fanion{i}', c, .7, trans=.15) for i, c in enumerate(FANION)]; am = mat('ampoule', (1, .78, .35), .3); q = am.node_tree.nodes.get('Principled BSDF'); q.inputs['Emission Color'].default_value = (1, .70, .25, 1); q.inputs['Emission Strength'].default_value = 2.2
    b.tube([(x, 0, f(x)) for x in [-l / 2 + l * i / 120 for i in range(121)]], .022 * e, fil, 6)
    for i in range(n):
        x = -l / 2 + l * (i + .5) / n; z = f(x); w = .20 * e; b.raw([(x - w, -.01, f(x - w)), (x + w, -.01, f(x + w)), (x + .02, -.06 * e, z - .52 * e)], [(0, 1, 2)], C[i % 5])
        if i % 2: b.ball((x + .28 * e, -.05, f(x + .28 * e) - .09 * e), .075 * e, am, 12, (1, 1, 1.2))
    return b.mesh('guirlande')
def charrette(plein=True):
    from jeu_champs import remorque
    o = [add(remorque(), 'r')]; b = M()
    if plein:
        osier = mat('osier', (.38, .21, .09), .7, (.55, .34, .16), 30, 1, 70)
        for i, x in enumerate((-2.2, -.75, .75, 2.2)):
            for y in (-.5, .5):
                b.lathe([(.001, 1.05), (.36, 1.05), (.46, 1.55), (.49, 1.58), (.44, 1.58), (.001, 1.45)], osier, 28, Matrix.Translation((x, y, 0)))
        o.append(b.obj()); pk = pumpkin(); lt = lettuce()
        for i, x in enumerate((-2.2, -.75, .75, 2.2)):
            for y in (-.5, .5):
                k = (i + (y > 0)) % 3
                if k == 0:
                    for a in range(3): o.append(add(pk, 'p', (x + .2 * math.cos(a * 2.1), y + .2 * math.sin(a * 2.1), 1.45), a, 1.25))
                else:
                    if k == 1:
                        for a in range(4): o.append(add(lt, 'l', (x + .21 * math.cos(a * 1.57), y + .21 * math.sin(a * 1.57), 1.5), a, 1.25))
                    else:
                        q = M(); q_ = mat('pomme_r', (.60, .03, .015), .3, (.74, .22, .04), 3, coat=.3)
                        for a in range(24): r = .36 * math.sqrt(R.random()); t = R.uniform(0, 6.28); q.ball((x + r * math.cos(t), y + r * math.sin(t), 1.55 + .14 * (1 - (r / .4) ** 2)), .105, q_, 14)
                        o.append(q.obj())
    return join(o, 'charrette')

# ---------------------------------------------------------------- posés sur la ferme et dans le pré
def poses(L, fichier, k=2):
    """Rend chaque élément seul, avec son ombre, à sa place dans le décor, k fois plus fin que lui."""
    s = bpy.context.scene; bpy.context.view_layer.update(); P = {}
    for o in [q for l in L.values() for q in l]: o.hide_render = True
    for n, l in L.items():
        if SEULS and n not in SEULS: continue
        q = [world_to_camera_view(s, s.camera, o.matrix_world @ v.co) for o in l for v in list(o.data.vertices)[:: max(1, len(o.data.vertices) // 4000)]]; x0, x1, y0, y1 = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q); m = .15 * (y1 - y0)
        a, b, c, d = max(0, round((x0 - m) * W)), min(W, round((x1 + m * 5) * W)), max(0, round((y0 - m * 1.3) * H)), min(H, round((y1 + m * .4) * H)); r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a / W, b / W, c / H, d / H
        for o in l: o.hide_render = False
        render(f'{OUT}/{fichier}-{n}.png')
        for o in l: o.hide_render = True
        P[n] = dict(pos=[round(v, 5) for v in (a / W, 1 - d / H, (b - a) / W, (d - c) / H)], corps=[round(v, 5) for v in (x0, 1 - y1, x1 - x0, y1 - y0)])
    f = f'{OUT}/{fichier}.json'
    if SEULS and os.path.exists(f): P = {**json.load(open(f)), **P}
    json.dump(P, open(f, 'w'), indent=1)
def ferme():
    S = SAISON['ete']; s = transparent(W * 2, H * 2); light(S['el'], -48, S['sun'], .30, S['col']); L = {}
    L['fleurs'] = [add(massif(4.4, 1.5, 70, 1.5), 'f', (-26.4, 11.35, 0), .12), add(massif(3.6, 1.5, 58, 1.5), 'f', (-20.0, 11.85, 0), .12)]
    L['nichoir'] = [add(nichoir(), 'n', (-16.0, 9.9, 0), .15, 2.0)]
    L['girouette'] = [add(girouette(), 'g', (-3.6, 15.5, 7.75), .35, 1.8)]
    L['guirlande'] = [add(guirlande(14.6, 5, 1.25), 'g', (.5, 10.28, 4.0))]
    L['remorque'] = [add(charrette(), 'r', (9.3, 9.6, 0), .35, .95)]
    L['oies'] = [add(goose(True), 'o', (8.7, -15.9, 0), 2.5, 2.1), add(goose(True), 'o', (8.9, -17.0, 0), 2.9, 1.95)]
    L['lapins'] = [add(rabbit(), 'l', (-17.2, 2.4, 0), -.4, 4.2), add(rabbit((.6, .57, .52), (.75, .72, .66), 'g', True), 'l', (-15.4, 1.2, 0), 3.6, 4.0), add(rabbit((.05, .045, .042), (.10, .09, .085), 'n'), 'l', (-15.8, 3.4, 0), -1.2, 3.8)]
    L['chevre'] = [add(goat(), 'c', (-5.9, -1.2, 0), .5, 1.75)]
    L['poney'] = [add(pony(), 'p', (.3, 1.75, 0), -.35, 1.65)]
    camera((-1, -60, 34), (4.6, 0.6, 0), 34.5); poses(L, 'ferme-plus')
def pre():
    S = SAISON['ete']; s = transparent(W, H, True, (.10, .17, .04)); light(46, -52, S['sun'], .34, S['col']); ex, ey, rx, ry = ETANG; L = {}
    L['poney'] = [add(pony(), 'p', (2.1, 4.55, 0), -2.75, 1.5)]
    L['chevre'] = [add(goat(), 'c', (4.75, 3.75, 0), -2.7, 1.5)]
    L['lapins'] = [add(rabbit(), 'l', (-3.0, -1.0, 0), -.3, 1.75), add(rabbit((.6, .57, .52), (.75, .72, .66), 'g', True), 'l', (-2.45, -1.75, 0), 2.75, 1.65)]
    L['oies'] = [add(goose(), 'o', (1.55, -2.0, 0), .35, 1.25), add(goose(peck=True), 'o', (2.75, -2.15, 0), 2.75, 1.2)]
    camera((0, -9.2, 5.0), (0, 1.25, .25), 38); poses(L, 'pre-plus')

# ---------------------------------------------------------------- légumes
def fraise(n=1, r=.021):
    m = mat('fraise', (.70, .015, .02), .28, (.82, .05, .03), 6, coat=.4); g = mat('akene', (.86, .62, .20), .5); v = mat('calice', (.08, .24, .04), .6); b = M(); prof = [(.001, -1.35), (.30, -1.18), (.66, -.68), (.92, -.12), (1.0, .28), (.86, .56), (.50, .70), (.001, .72)]; b.lathe([(a * r, z * r) for a, z in prof], m, 24)
    for i in range(70):
        z = -1.15 + 1.6 * (i + .5) / 70; q = next(j for j in range(7) if prof[j + 1][1] >= z); t = (z - prof[q][1]) / (prof[q + 1][1] - prof[q][1]); w = prof[q][0] + (prof[q + 1][0] - prof[q][0]) * t; a = i * 2.4; b.ball((math.cos(a) * w * r, math.sin(a) * w * r, z * r), r * .062, g, 6, (1, 1, 1.5))
    for i in range(8): a = i * .785; d = V((math.cos(a), math.sin(a), -.12)); o = V((-d.y, d.x, 0)) * r * .28; p = V((0, 0, .72 * r)); b.raw([p, p + d * r * .6 + o, p + d * r * 1.25 + V((0, 0, -r * .1)), p + d * r * .6 - o], [(0, 1, 2, 3)], v)
    b.tube([(0, 0, .7 * r), (r * .15, 0, 1.5 * r)], r * .10, v, 6); return b.mesh('fraise')
def fraisier(fl=0, fr=0, e=1.):
    m = mat('feuille_fraise', (.07, .25, .035), .5, (.15, .38, .07), 14, .4, 40, trans=.25, rnd=.15); b = M()
    for i in range(15):
        a = i * 2.4; q = i / 15; d = V((math.cos(a), math.sin(a), 0)); l = (.10 + .10 * q) * e; z = (.17 - .09 * q) * e; c = d * l + V((0, 0, z)); b.tube([(0, 0, 0), tuple(d * l * .5 + V((0, 0, z * .75))), tuple(c)], .0035 * e, m, 5, False)
        for t in (-1.15, 0, 1.15):
            f = V((math.cos(a + t), math.sin(a + t), .05 - .25 * q)); o = V((-f.y, f.x, .0)); L = .078 * e; vs = []
            for k in range(6): u = k / 5; w = L * .46 * math.sin(math.pi * min(1, .10 + u * .86)) ** .7; p = c + f * L * u + V((0, 0, -.02 * u * u * e)); vs += [p - o * w + V((0, 0, w * .28)), p, p + o * w + V((0, 0, w * .28))]
            b.raw(vs, [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(5) for j in (0, 1)], m, True)
    L = [b.mesh('fraisier')]
    if fl:
        w = mat('fleur_fr', (.88, .86, .80), .6, trans=.2); co = mat('coeur', (.75, .50, .04), .6); b = M()
        for i in range(fl):
            a = -1.6 + (i - fl / 2) * .62; p = V((math.cos(a) * .15, math.sin(a) * .15, .15 + .03 * (i % 2)))
            for j in range(5): t = j * 1.257; d = V((math.cos(t), math.sin(t) * .8, .35)); o = V((-math.sin(t), math.cos(t), 0)) * .015; b.raw([p, p + d * .017 + o, p + d * .032, p + d * .017 - o], [(0, 1, 2, 3)], w)
            b.ball(tuple(p + V((0, 0, .006))), .009, co, 8)
        L.append(b.mesh('fl'))
    if fr:
        f = fraise(r=.034)
        for i in range(fr): a = -1.6 + (i - (fr - 1) / 2) * .52; L.append((f, 1, (math.cos(a) * (.185 + .02 * (i % 2)), math.sin(a) * (.185 + .02 * (i % 2)), .058)))
    return L
def radis(cueilli=False, e=1.):
    m = mat('radis', (.72, .02, .11), .32, (.80, .05, .17), 5, coat=.25); w = mat('radis_b', (.86, .82, .78), .45); g = mat('fane_radis', (.10, .32, .05), .55, (.20, .46, .09), 12, .3, 40, trans=.3, rnd=.12); b = M(); z0 = .012 if not cueilli else 0
    b.lathe([(a, z + z0) for a, z in ((.0008, -.105), (.0016, -.085), (.004, -.066), (.013, -.050))], w, 14); b.lathe([(a, z + z0) for a, z in ((.013, -.050), (.026, -.036), (.033, -.014), (.031, .008), (.020, .024), (.006, .030), (.001, .030))], m, 26)
    for i in range(7):
        a = i * 2.4; l = (.17 + .05 * (i % 3) / 2) * e; d = V((math.cos(a), math.sin(a), 0)); o = V((-d.y, d.x, 0)); vs = []
        for k in range(9): u = k / 8; q = (.0045 if u < .30 else .036 * math.sin(math.pi * min(1, (u - .22) / .80)) ** .6 + .004) * e; p = d * l * (.10 * u + .42 * u * u) + V((0, 0, .030 + z0 + l * (1.02 * u - .32 * u * u))); vs += [p - o * q + V((0, 0, q * .3)), p, p + o * q + V((0, 0, q * .3))]
        b.raw(vs, [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(8) for j in (0, 1)], g, True)
    return b.mesh('radis')
def cosse(l=.085, ouverte=False):
    v = mat('cosse', (.16, .42, .05), .4, (.26, .54, .09), 8, coat=.2); p = mat('pois', (.30, .58, .08), .3, (.40, .66, .14), 6, coat=.3); b = M(); S = lambda u: math.sin(math.pi * min(1, .04 + u * .94)) ** .55
    if not ouverte:
        c = [(l * (i / 14 - .5), 0, -.012 * math.sin(math.pi * i / 14)) for i in range(15)]; loft_ = []
        b.tube(c, [.0125 * S(i / 14) + .001 for i in range(15)], v, 14)
        for i in range(6): b.ball((l * (-.33 + i * .13), 0, -.010 * math.sin(math.pi * (.17 + i * .13))), .0135, v, 12)
    else:
        for s in (-1, 1):
            vs = []
            for i in range(15):
                u = i / 14; w = .017 * S(u)
                for j in range(5): t = j / 4 * 1.7; vs.append((l * (u - .5), s * w * math.sin(t) * 1.2, -w * math.cos(t) * .95 - .010 * math.sin(math.pi * u)))
            b.raw(vs, [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(14) for j in range(4)], v, True)
        for i in range(7): b.ball((l * (-.36 + i * .12), 0, -.004 - .010 * math.sin(math.pi * (.14 + i * .12))), .0112 * (.8 + .3 * math.sin(math.pi * (i + 1) / 8)), p, 16)
    b.tube([(l * .5, 0, 0), (l * .62, 0, .008)], [.004, .003], v, 6); return b.mesh('cosse')
def pois(h=1.0, fl=0, co=0):
    m = mat('feuille_pois', (.14, .36, .09), .55, (.24, .48, .16), 9, trans=.3, rnd=.12); st = mat('tuteur', (.42, .29, .16), .8); b = M()
    for s in (-1, 1): b.tube([(s * .11, .02, 0), (s * .012, .02, h * 1.10)], .010, st, 7)
    for z in (.3, .6, .85): b.tube([(-.11 * (1 - z * .9), .02, h * z * 1.1), (.11 * (1 - z * .9), .02, h * z * 1.1)], .004, st, 5)
    for k in range(5):
        x0 = (k - 2) * .045; c = curve([(x0, 0, 0), (x0 * 1.3 + .02 * (-1) ** k, -.015, h * .35), (x0 * .5 - .02 * (-1) ** k, 0, h * .7), (x0 * .3, 0, h * R.uniform(.9, 1.08))], 8); b.tube(c, .0045, m, 5, False)
        for i in range(2, len(c) - 1):
            a = i * 2.4 + k; d = V((math.cos(a), math.sin(a) - .25, .15)).normalized()
            for t in (0, .5, 1):
                q = c[i] + d * (.035 + .05 * t); o = V((-d.y, d.x, .1)); f = o if t != 1 else d
                for s in ((-1, 1) if t != 1 else (1,)): e = f * s; w = e.cross(V((0, 0, 1))).normalized() * .021; L = .052; b.raw([q, q + e * L * .5 + w, q + e * L + V((0, 0, -.008)), q + e * L * .5 - w], [(0, 1, 2, 3)], m)
    L = [b.mesh('pois')]
    if fl:
        w = mat('fleur_pois', (.88, .84, .84), .6, trans=.25); ro = mat('fleur_pois2', (.76, .34, .52), .6, trans=.25); b = M()
        for i in range(fl):
            p = V((R.uniform(-.13, .13) * (1.1 - i / fl), -.09, h * (.25 + .7 * i / fl)))
            for s in (-1, 1): b.raw([p, p + V((s * .034, -.012, .022)), p + V((s * .020, -.006, .052)), p + V((0, 0, .044))], [(0, 1, 2, 3)], w)
            b.ball(tuple(p + V((0, -.014, .012))), .011, ro, 8, (1, 1, 1.3))
        L.append(b.mesh('fl'))
    if co:
        q = cosse(.115)
        for i in range(co): L.append((q, 1, (R.uniform(-.13, .13) * (1.15 - i / co), -.10, h * (.20 + .68 * i / co)), (0, 1.25 + R.uniform(-.25, .25), R.uniform(-.4, .4))))
    return L
def capitule(b, c, d, r, ferme=False):
    """Fleur de tournesol de centre c, tournée vers d."""
    ja = mat('ligule', (.90, .52, .015), .5, (.96, .66, .05), 6, trans=.3, rnd=.1); br = mat('disque', (.10, .045, .015), .85, (.26, .13, .04), 60, .8, 120); v = mat('tournesol', (.10, .28, .05), .6, (.18, .40, .09), 8, trans=.2); d = V(d).normalized(); x = d.cross(V((0, 0, 1))).normalized(); y = x.cross(d)
    T = Matrix.Translation(c) @ Matrix((x, y, d)).transposed().to_4x4(); b.lathe([(.001, -.30 * r), (.35 * r, -.22 * r), (.56 * r, -.05 * r), (.50 * r, .04 * r)], v, 24, T); b.lathe([(.50 * r, .04 * r), (.40 * r, .085 * r), (.18 * r, .075 * r), (.001, .055 * r)], br, 32, T)
    for k in range(2):
        for i in range(19): a = (i + k * .5) * 6.283 / 19; e = V((math.cos(a), math.sin(a), .10 + .18 * k)).normalized(); o = V((-math.sin(a), math.cos(a), 0)) * r * .125; p = e * r * .44; b.raw([T @ q for q in (p - o * .5, p + e * r * .32 - o, p + e * r * .66, p + e * r * .32 + o, p + o * .5)], [(0, 1, 2, 3, 4)], ja)
def tournesol(h=1.35, fleur=True, vide=False, n=9):
    v = mat('tournesol', (.10, .28, .05), .6, (.18, .40, .09), 8, trans=.2); b = M(); b.tube(curve([(0, 0, 0), (.012, 0, h * .5), (0, 0, h * .93), (0, -.045 if fleur else 0, h)], 5), .017 if h > .8 else .010, v, 10)
    for i in range(n):
        a = i * 2.4; q = .12 + .74 * i / n; L = (.24 - .08 * q) * min(1, h * .8 + .1); d = V((math.cos(a), math.sin(a), 0)); o = V((-d.y, d.x, 0)); vs = []
        for k in range(8): u = k / 7; w = (.006 if u < .22 else L * .36 * math.sin(math.pi * min(1, (u - .10) / .90)) ** .75 + .003); p = V((0, 0, h * q)) + d * L * u + V((0, 0, L * (.55 * u - .85 * u * u))); vs += [p - o * w + V((0, 0, w * .25)), p, p + o * w + V((0, 0, w * .25))]
        b.raw(vs, [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(7) for j in (0, 1)], v, True)
    if fleur: capitule(b, V((0, -.06, h + .01)), (.10, -1, .28), .20)
    elif h > .8 and not vide: b.ball((0, -.01, h), .055, v, 16, (1, 1, .9))
    return b.mesh('tournesol')
def fleur_coupee():
    b = M(); v = mat('tournesol', (.10, .28, .05), .6, (.18, .40, .09), 8, trans=.2); b.tube([(0, 0, -.30), (0, 0, -.02)], .015, v, 10); capitule(b, V((0, -.03, 0)), (0, -1, .35), .17); return b.mesh('coupee')
def plantes():
    from jeu_potager import butte
    PL = {'fraise-2': lambda: fraisier(e=.62), 'fraise-3': lambda: fraisier(6), 'fraise-4': lambda: fraisier(0, 6), 'fraise-vide': lambda: fraisier(), 'radis-2': lambda: [(radis(e=.8), .8)], 'radis-3': lambda: [(radis(), 1.45, (-.07, -.03, .012)), (radis(), 1.45, (.075, .02, .012))],
          'pois-2': lambda: pois(.45), 'pois-3': lambda: pois(1.05, 12), 'pois-4': lambda: pois(1.05, 0, 12), 'pois-vide': lambda: pois(1.05), 'tournesol-2': lambda: [tournesol(.5, False, n=6)], 'tournesol-3': lambda: [tournesol(1.35)], 'tournesol-vide': lambda: [tournesol(1.15, False, True)]}
    HAUT = {'pois': 1.5, 'tournesol': 1.75}; a = math.radians(36)
    def viser(cote, z): camera((0, -12 * math.cos(a), z + 12 * math.sin(a)), (0, 0, z), 36 * 12 / cote)
    def lum(): light(44, -55, 4.6, .32, SAISON['ete']['col'])
    for n, f in PL.items():
        if SEULS and n not in SEULS: continue
        cote = HAUT.get(n.split('-')[0], .95) if n.split('-')[-1] in '34vide' else .95; t = 384 * W // 1600; transparent(t, t, True, (.13, .08, .05)); R.seed(7); lum()
        if n[-1] == '2': b = M(); b.raw(*butte(), soil(), True); b.obj('butte')
        for o in f():
            o = o if isinstance(o, tuple) else (o, 1); q = add(o[0], 'p', o[2] if len(o) > 2 else (0, 0, 0), .25 if len(o) < 3 else 0, o[1])
            if len(o) > 3: q.rotation_euler = o[3]
        viser(cote, cote * .5 - .16); render(f'{OUT}/{n}.png')
    for n, f, c, rot, z in (('r-fraise', lambda: fraise(r=.034), .13, (-.62, .12, 0), 0), ('r-radis', lambda: radis(True), .42, (0, 0, 0), .06), ('r-pois', lambda: cosse(.115, True), .165, (.75, -.45, 0), 0), ('r-tournesol', fleur_coupee, .62, (0, 0, 0), -.10)):
        if SEULS and n not in SEULS: continue
        t = 320 * W // 1600; transparent(t, t, False); R.seed(3); lum(); add(f(), 'r').rotation_euler = rot; viser(c, z); render(f'{OUT}/{n}.png')

# ---------------------------------------------------------------- icônes, 288 × 288
def icones():
    def prise(nom, f, d=(-.55, -1, .55)):
        if SEULS and nom not in SEULS: return
        s = transparent(288, 288, False); light(48, -40, 2.7, .16); f(); bpy.context.view_layer.update(); pts = [o.matrix_world @ v.co for o in s.objects if o.type == 'MESH' for v in o.data.vertices]; lo = V([min(p[i] for p in pts) for i in range(3)]); hi = V([max(p[i] for p in pts) for i in range(3)]); c = (lo + hi) / 2
        cam = camera(c + V(d).normalized() * 40, c, 50); cam.data.type = 'ORTHO'; bpy.context.view_layer.update(); q = [cam.matrix_world.inverted() @ p for p in pts]; X = [p.x for p in q]; Y = [p.y for p in q]; cam.data.ortho_scale = max(max(X) - min(X), max(Y) - min(Y)) * 1.06; cam.location += cam.matrix_world.to_3x3() @ V(((max(X) + min(X)) / 2, (max(Y) + min(Y)) / 2, 0)); render(f'{OUT}/i-{nom}.png')
    seul = lambda f, a=0: lambda: add(f(), 'o', (0, 0, 0), a)
    prise('fleurs', seul(lambda: massif(1.7, .9, 24, 1.15))); prise('nichoir', seul(nichoir, .0), (-.55, -1, .25)); prise('girouette', seul(girouette), (.35, -1, .15)); prise('guirlande', seul(lambda: guirlande(2.4, 1, 1)), (-.25, -1, .1)); prise('remorque', seul(charrette, .1))
    prise('oie', seul(goose, .2), (.2, -1, .3)); prise('lapin', seul(rabbit, -.2), (.3, -1, .35)); prise('chevre', seul(goat), (.35, -1, .25)); prise('poney', seul(pony), (.35, -1, .25))
    def quatre():
        for i in range(3): add(fraise(), 'f', (i * .045 - .045, .008 * (i % 2), 0), i * 2).rotation_euler = (.35, .3 * (i - 1), i)
    prise('fraise', quatre)
    def botte():
        for i in range(4): add(radis(True), 'r', (i * .05, 0, 0)).rotation_euler = (0, .16 * (i - 1.5), i)
    prise('radis', botte, (0, -1, .2)); prise('pois', lambda: [add(cosse(.115, True), 'c', (0, 0, 0)).__setattr__('rotation_euler', (.7, -.3, 0)), add(cosse(.115), 'c', (.01, .02, .035)).__setattr__('rotation_euler', (0, .25, .2))], (0, -1, .5)); prise('tournesol', seul(fleur_coupee), (0, -1, .2))

def portraits():
    """La tête des animaux offerts en surprise, sur fond transparent : preparer_recompenses.py ajoute le pré derrière."""
    for nom, f, a, cible, cote in (('lapin', rabbit, -.75, (.05, 0, .17), .34), ('oie', goose, -.62, (.20, 0, .68), .62), ('chevre', goat, -.72, (.48, 0, .80), .74), ('poney', pony, -.72, (.62, 0, 1.12), 1.02)):
        if SEULS and nom not in SEULS: continue
        transparent(480, 480, False); light(44, -40, 4.4, .34, SAISON['ete']['col']); o = add(f(), 'o', (0, 0, 0), a); bpy.context.view_layer.update()
        c, s_ = math.cos(a), math.sin(a); x, y, z = cible; t = V((x * c - y * s_, x * s_ + y * c, z)); camera(t + V((0, -9, 1.3)), t, 36 * 9.1 / cote); render(f'{OUT}/t-{nom}.png')

def charrue():
    """Tracteur et grande charrue, 32 angles : même cadrage que les autres engins."""
    import jeu_champs as C
    e = C.ECHELLE['charrue']; c = C.MILIEU['charrue'] * e; C.transparent(384 * W // 1600, C.COTE, .6); O = [add(C.tractor(), 'e', (0, 0, 0), 0, e), add(plough(), 'e', (0, 0, 0), 0, (e, e * 2.55, e))]; os.makedirs(f'{OUT}/grande-charrue', exist_ok=True)
    for k in range(32):
        if os.path.exists(f'{OUT}/grande-charrue/{k:02}.png') or (W < 1600 and k not in (0, 5, 13)): continue
        a = k * math.pi / 16
        for o in O: o.rotation_euler = (0, 0, a); o.location = (-c * math.cos(a), -c * math.sin(a), 0)
        render(f'{OUT}/grande-charrue/{k:02}.png')

if __name__ == '__main__':
    for q in QUOI: globals()[q]()
