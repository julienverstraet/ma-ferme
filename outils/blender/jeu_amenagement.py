"""Objets que l'enfant pose lui-même sur la vue de la ferme (js/amenager.js), sur fond transparent avec leur ombre.
Usage : python jeu_amenagement.py <dossier des rendus> [largeur du décor] [échantillons] [noms]
Tous sont calculés au même endroit du pré ; le jeu les agrandit ou les réduit selon la distance (même caméra que la ferme).
Écrit amenagement-<nom>.png et amenagement.json : pos [x, y, largeur, hauteur], pied [x, y] en fraction du décor."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from scenes import SAISON, feuille
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True); W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 48; H = W * 3 // 4
SEULS = sys.argv[4].split(',') if len(sys.argv) > 4 else []; LA = (-2, -14, 0); K = 2

bois = lambda: mat('bois_am', (.36, .23, .13), .8, (.50, .35, .21), 5, .5, 30)
pierre = lambda: mat('pierre_am', (.33, .31, .28), .85, (.50, .47, .42), 4, .7, 14)
fer = lambda: mat('fer_am', (.030, .034, .038), .45, metal=.5)
def pommier(k):
    S = SAISON[k]; W_ = k == 'hiver'; fruit = mat('pomme', (.6, .03, .015), .3, coat=.3) if k in ('ete', 'automne') else mat('fleur', (.85, .62, .66), .7) if k == 'printemps' else None
    return tree(feuille(S, k), 5.4, 6500, W_, fruit, .14, 3)
def sapin(neige=False):
    b = M(); ec = mat('ecorce', (.13, .085, .055), .9, (.24, .17, .12), 9, .8); f = mat('aiguille', (.025, .10, .035), .6, (.06, .19, .06), 3, trans=.15, rnd=.2); ng = mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25); b.tube([(0, 0, 0), (0, 0, 5.4)], [.17, .03], ec, 10)
    for i in range(11):
        z = .75 + i * .43; r = 1.65 * (1 - i / 11.6)
        for j in range(round(26 * r) + 7):
            a = R.uniform(0, 6.283); d = V((math.cos(a), math.sin(a), 0)); L = r * R.uniform(.82, 1.08); p = V((0, 0, z + .16)); q = d * L + V((0, 0, z - .22 * r)); n = max(4, round(L * 11))
            for u in range(n):
                t = (u + 1) / n; c = p.lerp(q, t); s = V((-d.y, d.x, 0)); w = .19 * (1.12 - t * .55)
                for g in (-1, 1): o = c + s * g * w + d * .10 + V((0, 0, R.uniform(-.05, .03))); b.raw([c - d * .035, o - d * .02, o + d * .02, c + d * .035], [(0, 1, 2, 3)], ng if neige and R.random() < .42 and t > .25 else f, False)
    return b.mesh('sapin')
def buisson(k):
    b = M(); f = feuille(SAISON[k], k) if k != 'hiver' else mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25); leaf_ball(b, (-.55, 0, .55), .75, 1500, f, .10, .85); leaf_ball(b, (.55, .1, .5), .68, 1300, f, .10, .85); leaf_ball(b, (0, -.15, .62), .75, 1500, f, .10, .9)
    if k == 'printemps' or k == 'ete':
        c = mat('fleur_b', (.85, .30, .45) if k == 'printemps' else (.88, .84, .78), .6)
        for _ in range(46): a, e = R.uniform(0, 6.28), R.uniform(.1, 1.3); b.ball((1.15 * math.cos(a) * math.cos(e), -.1 + .72 * math.sin(a) * math.cos(e), .55 + .72 * math.sin(e)), .055, c, 8)
    return b.mesh('buisson')
def barriere(): return fence([(-1.9, 0), (1.9, 0)], False, 1.15, 1.9).data
def banc():
    b = M(); m = planks('banc_bois', (.40, .24, .12), (.56, .37, .21), .5); f = fer()
    for i in range(4): b.box((0, -.28 + i * .15, .50), (1.9, .12, .05), m)
    for i in range(3): b.box((0, .30 + i * .035, .68 + i * .17), (1.9, .05, .13), m, rx=-.2)
    for s in (-.78, .78): b.tube([(s, -.30, 0), (s, -.30, .46), (s, .24, .46), (s, .42, 1.12)], .032, f, 10); b.tube([(s, .24, .46), (s, .34, 0)], .032, f, 10); b.tube([(s, -.30, .46), (s, -.28, .74), (s, .30, .76)], .026, f, 10)
    return b.mesh('banc')
def puits():
    b = M(); p = pierre(); w = bois(); to = mat('tuile_am', (.50, .15, .08), .75, (.68, .27, .15), 6, .4, 20); eau = mat('eau_am', (.02, .09, .13), .08, spec=.8)
    for k in range(5):
        for i in range(13): a = (i + .5 * (k % 2)) / 13 * 6.283; b.box((.72 * math.cos(a), .72 * math.sin(a), .10 + k * .175), (.22, .335, .165), p, rz=a + R.uniform(-.05, .05))
    b.lathe([(.001, .42), (.62, .42)], eau, 28); b.lathe([(.60, .88), (.60, .96), (.88, .96), (.88, .88)], p, 26)
    for s in (-1, 1): b.box((s * .80, 0, 1.40), (.12, .12, 1.10), w)
    b.tube([(-1.0, 0, 1.62), (1.05, 0, 1.62)], .07, w, 12); b.tube([(1.05, 0, 1.62), (1.05, 0, 1.36), (1.2, 0, 1.36)], .022, fer(), 8); b.tube([(0, 0, 1.6), (0, 0, 1.18)], .014, w, 6); b.lathe([(.12, .92), (.16, 1.18), (.15, 1.18), (.11, .94)], w, 18)
    for s in (-1, 1):
        for r in range(5): t = r / 5; b.box((0, s * (.66 - t * .56), 1.92 + t * .46), (2.1, .20, .04), to, rx=-s * .69)
    b.box((0, 0, 2.36), (2.12, .10, .08), w); return b.mesh('puits')
def epouvantail():
    b = M(); w = bois(); pa = mat('paille_am', (.62, .43, .15), .85, (.82, .63, .28), 20, .4, 30); ch = mat('chemise', (.60, .07, .05), .85, (.72, .13, .08), 14); bl = mat('salopette', (.05, .12, .32), .85, (.09, .19, .44), 14); sac = mat('sac', (.60, .46, .28), .9, (.72, .58, .38), 30, .5, 60); n = mat('noir', (.02, .015, .015), .6); co = mat('chapeau', (.55, .36, .12), .85, (.74, .53, .22), 26, .6, 50)
    b.tube([(0, 0, 0), (0, 0, 2.3)], .05, w, 10); b.tube([(-1.0, 0, 1.55), (1.0, 0, 1.55)], .04, w, 10)
    b.lathe([(.02, .82), (.26, .84), (.30, 1.1), (.29, 1.45), (.24, 1.66), (.08, 1.74)], ch, 24, Matrix.Diagonal((1, .72, 1, 1))); b.lathe([(.28, .80), (.315, 1.0), (.312, 1.24), (.28, 1.26)], bl, 24, Matrix.Diagonal((1, .74, 1, 1)))
    for s in (-1, 1):
        b.tube([(s * .2, 0, 1.58), (s * .55, 0, 1.55), (s * .86, 0, 1.53)], [.13, .11, .12], ch, 16); b.tube([(s * .13, 0, .86), (s * .16, -.02, .55), (s * .17, 0, .28)], [.15, .13, .14], bl, 16); b.box((s * .13, -.225, 1.38), (.05, .02, .36), bl)
        for _ in range(26): p = V((s * .84, 0, 1.53)); b.tube([p, p + V((s * R.uniform(.12, .26), R.uniform(-.10, .10), R.uniform(-.12, .08)))], .009, pa, 5, False); p = V((s * .17, 0, .30)); b.tube([p, p + V((R.uniform(-.12, .12), R.uniform(-.10, .10), R.uniform(-.25, -.12)))], .009, pa, 5, False)
    b.ball((0, 0, 1.98), .24, sac, 24, (1, .95, 1.05))
    for s in (-1, 1): b.ball((s * .085, -.215, 2.02), .028, n, 10)
    b.tube([(-.09, -.212, 1.90), (-.04, -.222, 1.875), (.04, -.222, 1.875), (.09, -.212, 1.90)], .010, n, 6); b.raw([(-.03, -.225, 1.98), (.03, -.225, 1.98), (0, -.30, 1.945)], [(0, 1, 2)], mat('nez', (.78, .30, .05), .6))
    b.lathe([(.001, 2.44), (.17, 2.42), (.21, 2.16), (.44, 2.10), (.43, 2.08), (.20, 2.12)], co, 30); b.lathe([(.205, 2.17), (.212, 2.23)], ch, 30); return b.mesh('epouvantail')
def meule():
    b = M(); pa = mat('paille_am', (.62, .43, .15), .85, (.82, .63, .28), 20, .6, 30); T = Matrix.Translation((0, 0, .80)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); b.lathe([(.001, -.6), (.74, -.6), (.80, -.52), (.80, .52), (.74, .6), (.001, .6)], pa, 48, T)
    for r in [.10 + i * .075 for i in range(9)]:
        for s in (-.605, .605): b.tube([T @ V((r * math.cos(t), r * math.sin(t), s)) for t in [6.283 * i / 30 for i in range(31)]], .017, pa, 5, False)
    for _ in range(900): a = R.uniform(0, 6.283); y = R.uniform(-.58, .58); p = T @ V((.80 * math.cos(a), .80 * math.sin(a), y)); d = T.to_3x3() @ V((-math.sin(a), math.cos(a), R.uniform(-.5, .5))) * R.uniform(.08, .2); o = T.to_3x3() @ V((math.cos(a), math.sin(a), 0)) * R.uniform(.01, .05); b.tube([p, p + d + o], .006, pa, 4, False)
    return b.mesh('meule')
def lanterne():
    b = M(); f = fer(); l = mat('flamme', (1, .75, .30), .3); q = l.node_tree.nodes.get('Principled BSDF'); q.inputs['Emission Color'].default_value = (1, .66, .22, 1); q.inputs['Emission Strength'].default_value = 2.4
    b.lathe([(.001, 0), (.20, 0), (.20, .08), (.09, .14), (.05, .22), (.045, 2.0), (.10, 2.06), (.17, 2.10)], f, 20); b.box((0, 0, 2.34), (.26, .26, .40), l)
    for x in (-1, 1):
        for y in (-1, 1): b.tube([(x * .14, y * .14, 2.10), (x * .17, y * .17, 2.58)], .016, f, 8)
    b.lathe([(.27, 2.58), (.12, 2.76), (.03, 2.82), (.03, 2.90), (.001, 2.92)], f, 4, Matrix.Rotation(math.pi / 4, 4, 'Z')); return b.mesh('lanterne')
def bain():
    b = M(); p = pierre(); eau = mat('eau_am', (.03, .16, .22), .06, spec=.8); b.lathe([(.001, 0), (.34, 0), (.34, .08), (.20, .16), (.11, .28), (.10, .74), (.17, .86), (.44, .96), (.56, 1.07), (.52, 1.08), (.42, 1.00), (.001, .98)], p, 32); b.lathe([(.001, 1.045), (.49, 1.045)], eau, 32)
    br = mat('oiseau', (.36, .20, .10), .7, (.50, .32, .18), 20); ro = mat('gorge', (.78, .24, .05), .7); n = mat('noir', (.02, .015, .015), .5); c = V((.42, -.22, 1.17)); b.ball(tuple(c), .085, br, 16, (1.3, .95, 1)); b.ball(tuple(c + V((-.07, -.02, .0))), .066, ro, 14); b.ball(tuple(c + V((-.075, 0, .085))), .058, br, 14); b.tube([c + V((-.12, 0, .085)), c + V((-.165, 0, .08))], [.012, .002], n, 6); b.ball(tuple(c + V((-.10, -.045, .10))), .009, n, 8); b.box(tuple(c + V((.16, 0, .01))), (.16, .05, .015), br); return b.mesh('bain')
def dalles():
    b = M(); p = pierre()
    for i, (x, y, r) in enumerate(((-1.7, .10, .42), (-.85, -.14, .38), (0, .12, .44), (.86, -.10, .39), (1.7, .12, .42))):
        n = 11; q = [r * R.uniform(.86, 1.08) for _ in range(n)]; P = [(x + q[j] * 1.1 * math.cos(j / n * 6.283), y + q[j] * .9 * math.sin(j / n * 6.283)) for j in range(n)]; b.raw([(*v, 0) for v in P] + [(*v, .06) for v in P], [tuple(range(n, 2 * n))] + [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)], p)
    return b.mesh('dalles')
def fleurs():
    sys.argv = ['x', OUT]; import jeu_recompenses as J; return J.massif(2.6, 1.1, 46, 1.3)
OBJETS = {'pommier-ete': (lambda: pommier('ete'), 1), 'pommier-printemps': (lambda: pommier('printemps'), 1), 'pommier-automne': (lambda: pommier('automne'), 1), 'pommier-hiver': (lambda: pommier('hiver'), 1), 'sapin': (sapin, 1), 'sapin-hiver': (lambda: sapin(True), 1), 'buisson-ete': (lambda: buisson('ete'), 1.35), 'buisson-printemps': (lambda: buisson('printemps'), 1.35), 'buisson-automne': (lambda: buisson('automne'), 1.35), 'buisson-hiver': (lambda: buisson('hiver'), 1.35),
          'barriere': (barriere, 1.3), 'banc': (banc, 1.9), 'puits': (puits, 1.6), 'epouvantail': (epouvantail, 1.65), 'meule': (meule, 1.6), 'lanterne': (lanterne, 1.35), 'bain': (bain, 2.0), 'dalles': (dalles, 1.35), 'fleurs': (fleurs, 1.25)}
from objets_gagnes import GAGNES; OBJETS.update(GAGNES)
F = f'{OUT}/amenagement.json'; P = json.load(open(F)) if os.path.exists(F) else {}
for nom, (faire, k) in OBJETS.items():
    if SEULS and nom not in SEULS: continue
    S = SAISON['ete']; s = reset(max(32, SP), W * K, H * K); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    me = faire(); g = M(); g.box((0, 0, -.01), (160, 160, .02), mat('s', (.13, .20, .05))); g.obj('sol').is_shadow_catcher = True; light(S['el'], -48, S['sun'], .30, S['col']); camera((-1, -60, 34), (4.6, 0.6, 0), 34.5); o = add(me, nom, LA, 0, k); bpy.context.view_layer.update()
    q = [world_to_camera_view(s, s.camera, o.matrix_world @ v.co) for v in list(me.vertices)[:: max(1, len(me.vertices) // 4000)]]; x0, x1, y0, y1 = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q); m = .15 * (y1 - y0); w, h = W, H
    a, b, c, d = round((x0 - m) * w), round((x1 + m * 5) * w), round((y0 - m * 1.3) * h), round((y1 + m * .4) * h); r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a / w, b / w, c / h, d / h
    render(f'{OUT}/amenagement-{nom}.png'); pied = world_to_camera_view(s, s.camera, V(LA))
    P[nom] = dict(pos=[round(v, 5) for v in (a / w, 1 - d / h, (b - a) / w, (d - c) / h)], pied=[round(pied.x, 5), round(1 - pied.y, 5)], corps=[round(v, 5) for v in (x0, 1 - y1, x1 - x0, y1 - y0)]); json.dump(P, open(F, 'w'), indent=1)
