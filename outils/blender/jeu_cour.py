"""La cour de la grange, où l'on range les bottes avec la fourche du tracteur. Même caméra que les champs et la route.
Usage : python jeu_cour.py <dossier des rendus> [largeur] [échantillons] cour@ete,cour@hiver…      Écrit lieu-cour.json."""
from jeu_lieux2 import *
PLACES = [(5.9, 9.6), (9.0, 9.6), (12.1, 9.6)]      # estrades, recopiées dans js/cour.js
def cour(k):
    s = depart(-.1); S = SAISON[k]; Hv = k == 'hiver'; light(sun=4.6, sky=.32, col=S['col'], elev=44, azim=-55); import numpy as np
    gm = mat('sol_' + k, S['g'][0], .9, S['g'][1], .4, .3, 9); grid(160, 120, 1, lambda x, y: max(0, y + 40 - 24) ** 1.2 * .08 - .05, gm, (0, 40, 0)); R.seed(21)
    te = mat('terre_cour', (.27, .195, .12) if not Hv else (.52, .52, .55), .95, (.38, .29, .185) if not Hv else (.74, .76, .82), 1.3, .5, 12)
    # la cour : un grand ovale de terre battue, au bord irrégulier
    CX, CY, RX, RY = -.5, 6.2, 16.6, 8.0
    def bord(a): return 1 + .035 * math.sin(a * 5 + 1) + .025 * math.sin(a * 9)
    def dans(x, y, m=0): u, v = (x - CX) / (RX + m), (y - CY) / (RY + m); return (abs(u) ** 3 + abs(v) ** 3) ** (1 / 3) < bord(math.atan2(v, u))
    v = [(CX, CY, .03)]; n = 120; an = 14
    def pt(i, t): a = 2 * math.pi * i / n; c, q = math.cos(a), math.sin(a); r = t * bord(a) / (abs(c) ** 3 + abs(q) ** 3) ** (1 / 3); x, y = CX + RX * r * c, CY + RY * r * q; return (x, y, .03 + .018 * N(V((x * .9, y * .9, 0))) if t < .97 else .0)
    for j in range(1, an + 1): v += [pt(i, j / an) for i in range(n)]
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (j - 1) * n + i, 1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j - 1) * n + (i + 1) % n) for j in range(1, an) for i in range(n)]; b = M(); b.raw(v, f, te, True); b.obj('cour')
    b = M(); or_ = mat('orniere', (.20, .14, .085) if not Hv else (.42, .42, .46), .95, (.28, .205, .13) if not Hv else (.55, .56, .62), 2, .5, 16)
    for y0 in (3.0, 4.55):      # vieilles traces de roues
        q = [(x, y0 + .5 * math.sin(x * .22) + .06 * N(V((x, y0, 0)))) for x in [-16 + i * .5 for i in range(60)]]; w = [(x, y + u, .052) for x, y in q for u in (-.17, .17)]; b.raw(w, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(q) - 1)], or_, True)
    b.obj('ornieres'); Q = []
    while len(Q) < 24000:
        x, y = R.uniform(-31, 29), R.uniform(-9, 24)
        if not dans(x, y, .2): Q.append((x, y, 0, R.uniform(.10, .26) * (1.4 if N(V((x * .4, y * .4, 0))) > .15 else 1)))
    scatter(tuft(herbe(S, k), 20, 1, .05, .6, .8), Q, 'herbe', .1); fm = feuille(S, k); far = [tree(fm, 6, 7000, Hv, None, .2, i) for i in (7, 8)]
    for i, (x, y, z) in enumerate([(-33 + i * 4, 25.5, .9) for i in range(17)] + [(-17.2, 13.2, .8), (-13.2, 15.6, .75), (-18.6, -1.4, .62)]): add(far[i % 2], 'arbre', (x + R.uniform(-.6, .6), y, 0), i * 1.7, z)
    if not Hv: bu = bush(fm, .8, 1500, .1); [add(bu, 'haie', (-31 + i * 3.2, 21.4, .4), i, 1.1) for i in range(20)]
    # la grange, grande porte ouverte sur du foin
    building(12.6, 5.0, 3.6, 2.2, scenes_mur('rouge'), 'ardoise', (9.0, 15.4, 0), 0, Hv); w = bois('porte_g', (.30, .05, .035), (.40, .09, .06)); bl = mat('blanc_g', (.80, .78, .73), .5); y = 12.88; b = M()
    b.box((9.0, y, 1.45), (5.4, .06, 2.9), mat('noir_g', (.012, .010, .008), 1)); [b.box((9.0 + u * 4.15, y - .10, 1.45), (2.7, .10, 2.9), w) for u in (-1, 1)]
    for u in (-1, 1):
        x = 9.0 + u * 4.15; [b.box((x, y - .17, z), (2.7, .05, .16), bl) for z in (.10, 1.45, 2.8)]; [b.box((x + t * 1.27, y - .17, 1.45), (.16, .05, 2.8), bl) for t in (-1, 1)]; b.tube([(x - 1.2, y - .17, .15), (x + 1.2, y - .17, 1.4)], .06, bl, 4); b.tube([(x - 1.2, y - .17, 2.75), (x + 1.2, y - .17, 1.5)], .06, bl, 4)
    b.box((9.0, y - .06, 3.0), (5.8, .14, .16), bl); b.obj('portes'); st = straw(40, .3); scatter(st, [(9 + R.uniform(-2.5, 2.5), y - .1 - R.random() * .5, .06 + R.random() * .18, R.uniform(.6, 1)) for _ in range(260)], tilt=.6)
    # trois estrades, avec une ardoise peinte de une, deux et trois marques
    p = bois('estrade', (.44, .29, .16), (.58, .41, .24))
    for i, (x, y) in enumerate(PLACES):
        b = M(); [b.box((x - .98 + j * .28, y, .20), (.25, 1.7, .05), p) for j in range(8)]; [b.box((x, y + u * .7, .10), (2.2, .14, .15), p) for u in (-1, 0, 1)]; b.obj('estrade', bevel=.008)
        b = M(); b.tube([(x + 1.32, y + 1.1, 0), (x + 1.32, y + 1.1, 1.15)], .04, p, 8); b.box((x + 1.32, y + 1.05, 1.1), (.52, .05, .42), mat('ardoise', (.035, .04, .042), .8)); [b.box((x + 1.32 + (j - i / 2) * .12, y + 1.02, 1.1), (.045, .02, .24), bl) for j in range(i + 1)]; b.obj('panneau')
    fence([(-17.6, -3.0), (-18.4, 6), (-17.4, 14.2), (-11, 15.4), (-3.0, 15.5), (2.2, 15.4)], False, 1.1, 2)
    # à gauche : un puits, des tonneaux, une charrette de bûches
    PX, PY = -14.4, 12.2; pi = pierre('p_puits', (.44, .41, .36), (.58, .54, .47)); b = M(); b.lathe([(.80, 0), (1.05, 0), (1.05, .85), (.80, .85), (.80, .1)], pi, 30, Matrix.Translation((PX, PY, 0))); b.lathe([(.001, .5), (.80, .5)], mat('eau_p', (.02, .06, .08), .05), 24, Matrix.Translation((PX, PY, 0))); [b.tube([(PX + u * .92, PY, .8), (PX + u * .92, PY, 2.3)], .06, p, 8) for u in (-1, 1)]; b.tube([(PX - .95, PY, 1.8), (PX + .95, PY, 1.8)], .08, p, 10)
    to = mat('ardoise_t', (.10, .12, .15), .7, (.17, .19, .22), 8, .4, 20) if not Hv else mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25); [b.box((PX, PY + u * .42, 2.42), (2.5, 1.05, .06), to, rx=-u * .6) for u in (-1, 1)]; b.obj('puits')
    for x, y, r in ((-10.6, 13.4, .42), (-9.6, 13.7, .42), (-10.0, 12.6, .38)):
        b = M(); b.lathe([(.001, 0), (r * .82, 0), (r, .5), (r * .82, 1.0), (.001, .98)], p, 24, Matrix.Translation((x, y, 0))); [b.lathe([(r * q + .005, z - .03), (r * q + .015, z), (r * q + .005, z + .03)], fonte(), 24, Matrix.Translation((x, y, 0))) for z, q in ((.2, .90), (.8, .90))]; b.obj('tonneau')
    ec = mat('ecorce_b', (.16, .10, .06), .9, (.28, .19, .12), 9, .6); co = mat('coupe', (.60, .42, .24), .8, (.72, .54, .33), 20); b = M()
    for j in range(4):
        for i in range(9 - j): x, z = -6.6 + i * .34 + j * .17, .17 + j * .29; b.tube([(x, 13.2, z), (x, 14.4, z)], .165, ec, 12); b.lathe([(.001, 0), (.15, 0)], co, 14, Matrix.Translation((x, 13.195, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    b.obj('buches')
    s.render.image_settings.quality = 96; camera((-1, -20, 28), (-1, 7, 0), 33); decouper('cour' if k == 'ete' else 'cour-' + k, {}, [], {f'place{i}': (x, y, .23) for i, (x, y) in enumerate(PLACES)}, (), ())
if __name__ == '__main__':
    for q in QUOI: n, _, k = q.partition('@'); globals()[n](k or 'ete')
