"""Deux décors vides où l'on construit : l'enclos des moutons et l'eau du jardin. Même caméra que les champs. Les pièces 3D sont dans jeu_construire3d.py.
Usage : python jeu_construire.py <dossier des rendus> [largeur] [échantillons] enclos@ete,eau@printemps…
Quadrillage : 6 × 3 cases de 3,5 m, coin gauche devant en (-11.5, 0), recopié dans js/construire.js."""
from jeu_lieux2 import *
C, X0, Y0 = 3.5, -11.5, 0.
def fond_(k, dans, expo=-.1):
    s = depart(expo); S = SAISON[k]; Hv = k == 'hiver'; light(sun=4.6, sky=.32, col=S['col'], elev=44, azim=-55); R.seed(31)
    gm = mat('sol_' + k, S['g'][0], .9, S['g'][1], .4, .3, 9); grid(160, 120, 1, lambda x, y: max(0, y + 40 - 24) ** 1.2 * .08 - .05, gm, (0, 40, 0)); Q = []
    while len(Q) < 26000:
        x, y = R.uniform(-31, 29), R.uniform(-9, 24); d = dans(x, y)
        if d > 0: Q.append((x, y, 0, R.uniform(.10, .26) * (1.4 if N(V((x * .4, y * .4, 0))) > .15 else 1) * min(1, .35 + d * .5)))
    scatter(tuft(herbe(S, k), 20, 1, .05, .6, .8), Q, 'herbe', .1); fm = feuille(S, k); far = [tree(fm, 6, 7000, Hv, None, .2, i) for i in (7, 8)]
    for i, (x, y, z) in enumerate([(-33 + i * 4, 25.5, .9) for i in range(17)] + [(-19.5, 14.5, .85), (-20.5, -2.5, .62), (17.8, 15.2, .8)]): add(far[i % 2], 'arbre', (x + R.uniform(-.6, .6), y, 0), i * 1.7, z)
    if not Hv: bu = bush(fm, .8, 1500, .1); [add(bu, 'haie', (-31 + i * 3.2, 21.4, .4), i, 1.1) for i in range(20)]
    s.render.image_settings.quality = 96; return s, S, Hv, fm
rect = lambda x, y, m: max(X0 - m - x, x - X0 - 6 * C - m, Y0 - m - y, y - Y0 - 3 * C - m)
def enclos(k):
    """Un pré tondu ras au milieu, une petite bergerie au fond à gauche."""
    s, S, Hv, fm = fond_(k, lambda x, y: rect(x, y, .5) + .35 * N(V((x * .5, y * .5, 1))) if not (-13.5 < x < -3 and 12 < y < 18) else 0)
    p = [tuple(v * q for v in S['g'][1]) for q in (.62, .85)]; ras = mat('ras_' + k, p[0], .95, p[1], .9, .5, 26) if not Hv else mat('neige_p', (.80, .83, .90), .7, (.90, .92, .97), 2, .3)
    grid(6 * C + 1.6, 3 * C + 1.6, .12, lambda x, y: .035 + .02 * N(V((x, y, 0))) - .4 * max(0, max(abs(x) - 3 * C - .2, abs(y) - 1.5 * C - .2)), ras, (X0 + 3 * C, Y0 + 1.5 * C, 0), 'ras')
    if not Hv: scatter(tuft(herbe(S, k), 14, 1, .05, .6, .8), [(R.uniform(X0 - .4, X0 + 6 * C + .4), R.uniform(Y0 - .4, Y0 + 3 * C + .4), .03, R.uniform(.035, .075)) for _ in range(9000)], 'ras', .1)
    building(6.4, 4.2, 2.2, 1.7, mat('mur_pierre', (.42, .37, .30), .9, (.56, .50, .41), 6, .6, 12), 'ardoise', (-8.5, 15.6, 0), 0, Hv); b = M(); b.box((-8.5, 13.46, .95), (2.0, .06, 1.9), mat('noir_g', (.012, .010, .008), 1)); w = bois('porte_b', (.36, .22, .11), (.48, .32, .18)); [b.box((-8.5 + u * 1.08, 13.40, .95), (.16, .12, 2.0), w) for u in (-1, 1)]; b.box((-8.5, 13.40, 1.98), (2.32, .12, .16), w); b.obj('porte')
    st = straw(40, .3); scatter(st, [(-8.5 + R.uniform(-1.1, 1.1), 13.3 - R.random() * .8, .05 + R.random() * .06, R.uniform(.5, .9)) for _ in range(160)], tilt=.6)
    if not Hv:      # un tas de barrières prêtes à servir, contre la bergerie
        b = M(); [b.box((-2.6 + R.uniform(-.1, .1), 13.6 + i * .10, .12 + i * .13), (3.0, .5, .09), w) for i in range(5)]; b.obj('reserve_bois')
    fence([(-22, 19.5), (20, 19.5)], False, 1.1, 2.2)
    camera((-1, -20, 28), (-1, 7, 0), 33); decouper('enclos' if k == 'ete' else 'enclos-' + k, {}, [], {}, (), ())
def eau(k):
    """Un jardin : récupérateur d'eau à gauche, deux grands bacs à droite, et la terre où l'on pose les tuyaux."""
    s, S, Hv, fm = fond_(k, lambda x, y: min(rect(x, y, 1.0), math.hypot(x + 14.3, y - 5.25) - 3.0, max(abs(x - 12.4) - 2.6, abs(y - 5.25) - 6.6)) + .35 * N(V((x * .5, y * .5, 1))))
    te = mat('terre_j', (.25, .175, .11), .95, (.35, .26, .165), 1.6, .6, 14); fx = lambda x, y: .05 + .022 * N(V((x * 1.1, y * 1.1, 0))) - .5 * max(0, max(abs(x) - 14.2, abs(y) - 6.6 - .5 * N(V((x * .4, 3, 0)))))
    grid(30.5, 15.5, .12, fx, te, (-.4, 5.25, 0), 'terre')
    p = bois('planche_j', (.44, .29, .16), (.58, .41, .24)); fe = zinc(); pl = mat('cuve', (.05, .22, .12), .35, (.07, .28, .16), 4, coat=.3)
    X, Y = -14.0, 5.25; b = M(); [b.box((X + u * .8, Y + v * .8, .45), (.22, .22, .9), p) for u in (-1, 1) for v in (-1, 1)]; b.box((X, Y, .92), (2.3, 2.3, .14), p); b.obj('socle', bevel=.01)
    b = M(); b.lathe([(.001, .99), (1.02, .99), (1.10, 1.1), (1.10, 1.7), (1.14, 1.75), (1.10, 1.8), (1.10, 2.5), (1.14, 2.55), (1.10, 2.6), (1.10, 3.2), (1.0, 3.32), (.001, 3.36)], pl, 48, Matrix.Translation((X, Y, 0))); b.obj('cuve')
    b = M(); b.tube([(X + 1.0, Y, 1.25), (X + 1.45, Y, 1.25), (X + 1.62, Y, 1.05), (X + 1.62, Y, .55), (X + 1.85, Y, .32), (X0 + .1, Y, .32)], .24, fe, 16); b.ball((X + 1.35, Y, 1.42), .20, mat('robinet', (.60, .05, .03), .4), 14, (1.5, .5, .5)); b.obj('robinet')
    b = M(); b.lathe([(.001, 3.30), (.62, 3.30)], mat('eau_c', (.03, .10, .12), .05), 30, Matrix.Translation((X, Y, .07))); b.obj('eau_cuve')
    sa = mat('salade_j', (.16, .36, .05), .5, (.30, .50, .11), 12, .3, trans=.3)
    for j, y in enumerate((Y0 + 2.5 * C, Y0 + .5 * C)):
        bed(3.0, 3.3, (12.6, y, 0), .85); b = M(); b.tube([(X0 + 6 * C - .05, y, .32), (X0 + 6 * C + .55, y, .32), (X0 + 6 * C + .75, y, .55), (X0 + 6 * C + .75, y, 1.1), (X0 + 6 * C + 1.3, y, 1.25)], .22, fe, 14); b.obj('arrivee')
    fence([(-22, 19.5), (20, 19.5)], False, 1.1, 2.2); add(tree(fm, 6, 7000, Hv, None, .2, 9), 'arbre', (-17.5, 12.5, 0), .4, .8)
    camera((-1, -20, 28), (-1, 7, 0), 33); decouper('eau' if k == 'ete' else 'eau-' + k, {}, [], {f'bac{i}': (12.6, y, .8) for i, y in enumerate((Y0 + 2.5 * C, Y0 + .5 * C))}, (), ())
if __name__ == '__main__':
    for q in QUOI: n, _, k = q.partition('@'); globals()[n](k or 'ete')
