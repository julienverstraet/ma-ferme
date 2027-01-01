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
def semer_fleurs(k, places):
    """Marguerites, pissenlits et coquelicots en petits groupes. Rien en hiver."""
    teintes = dict(printemps=[(.86, .84, .80), (.85, .62, .03), (.55, .35, .75)], ete=[(.86, .84, .80), (.72, .03, .015), (.85, .62, .03)], automne=[(.86, .84, .80), (.60, .30, .62)], hiver=[])[k]
    tige = mat('tige', (.10, .25, .04), .6, trans=.3); coeur = mat('coeur_j', (.80, .52, .03), .6)
    for i, c in enumerate(teintes):
        pe = mat(f'petale{i}', c, .5, trans=.3); b = M()
        for q in range(5):
            a = q * 1.256 + .3; x, y, z = .16 * math.cos(a) * (q > 0), .16 * math.sin(a) * (q > 0), R.uniform(.24, .36); b.tube([(x * .6, y * .6, 0), (x, y, z)], .006, tige, 4); b.ball((x, y, z + .012), .022, coeur, 8, (1, 1, .6))
            for g in range(9): t = g * .698; b.ball((x + .052 * math.cos(t), y + .052 * math.sin(t), z + .006), .030, pe, 6, (1, 1, .28))
        scatter(b.mesh(f'fleur{i}'), [(x + R.gauss(0, 1.15), y + R.gauss(0, .75), 0, R.uniform(.55, .95)) for n, (x, y) in enumerate(places) if n % len(teintes) == i for _ in range(11)], f'fleurs{i}', .15)
def roche(x, y, r, Hv):
    b = M(); m = mat('roche_p', (.115, .108, .095), .95, (.22, .205, .18), 3, .9, 9)
    for i in range(3 if r > .35 else 1): a = i * 2.3 + x; b.ball((x + (i > 0) * r * .95 * math.cos(a), y + (i > 0) * r * .7 * math.sin(a), r * (.28 if i else .38)), r * (1 if i == 0 else R.uniform(.35, .55)), m, 14, (1.25, .95, .72))
    if Hv: b.ball((x, y, r * .72), r * .82, mat('neige_r', (.86, .89, .95), .6, (.92, .94, .98), 3, .25), 14, (1.25, .95, .5))
    o = b.obj('roche'); d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('r', 'CLOUDS'); t.noise_scale = .5; d.texture = t; d.strength = .16 * r; d.mid_level = .5
def bergerie(k, x, y, Hv):
    """Petite bergerie en pierres posées une à une, encadrement de bois et lucarne à foin."""
    L, P, HM = 7.0, 4.4, 2.35
    for i, f in enumerate((.8, 1, 1.2)): mat(f'toit_terre{i}', (.17 * f, .058 * f, .030 * f), .85, (.25 * f, .095 * f, .050 * f), 6, .4, 30)      # tuiles plus sombres que celles de la ferme
    building(L, P, HM, 1.9, mat('mur_pierre', (.12, .10, .075), .95, (.18, .155, .12), 6, .6, 12), 'terre', (x, y, 0), 0, Hv)
    b = [M() for _ in range(3)]; ms = [mat(f'moellon{i}', c, .9, d, 5, .6, 14) for i, (c, d) in enumerate((((.20, .155, .10), (.30, .245, .165)), ((.145, .125, .10), (.225, .20, .165)), ((.25, .19, .115), (.36, .285, .18))))]
    def rang(f, l, libre):
        z = .02
        while z < HM - .05:
            hh = min(R.uniform(.19, .30), HM - z); u = -l / 2
            while u < l / 2 - .05:
                w = min(R.uniform(.26, .58), l / 2 - u); c = u + w / 2
                if libre(c, z + hh / 2, w): f(c, z + hh / 2, w, hh, R.randrange(3))
                u += w
            z += hh
    yf = y - P / 2; rang(lambda c, z, w, hh, i: b[i].box((x + c, yf - .03, z), (w - .035, .13 + R.uniform(0, .05), hh - .035), ms[i]), L, lambda c, z, w: abs(c) > 1.12 + w / 2 or z > 2.02)
    for s_ in (-1, 1): rang(lambda c, z, w, hh, i: b[i].box((x + s_ * (L / 2 + .03), y + c, z), (.13 + R.uniform(0, .05), w - .035, hh - .035), ms[i]), P, lambda c, z, w: True)
    for q in b: q.obj('moellons', bevel=.03)
    w = bois('porte_b', (.34, .20, .10), (.47, .30, .17)); b = M(); b.box((x, yf - .03, .98), (2.1, .06, 1.96), mat('noir_g', (.014, .011, .008), 1)); b.obj('dedans'); b = M()
    for u in (-1, 1): b.box((x + u * 1.12, yf - .12, 1.0), (.20, .22, 2.0), w)
    b.box((x, yf - .13, 2.08), (2.7, .24, .22), w); [b.box((x + 1.62 + (i - 2) * .19, yf - .22, 1.0), (.18, .05, 1.85), w) for i in range(5)]; [b.box((x + 1.62, yf - .27, z), (.95, .05, .14), w) for z in (.45, 1.55)]; b.obj('porte', bevel=.012)
    st = straw(40, .3); scatter(st, [(x + R.uniform(-1.2, 1.2), yf - .1 - R.random() ** 1.5 * 1.5, .04 + R.random() * .06, R.uniform(.5, .9)) for _ in range(260)], 'paille', .6)
def enclos(k):
    """Un vrai pré : herbe serrée, broutée plus court là où vivent les moutons, chemin de terre, bergerie de pierres, fleurs, rochers et bois coupé."""
    s = depart(-.25); S = SAISON[k]; Hv = k == 'hiver'; light(sun=4.6, sky=.34, col=S['col'], elev=44, azim=-55); R.seed(31)
    nx = lambda x, y, f, g=0.: N(V((x * f, y * f, g)))
    ras_ = lambda x, y: rect(x, y, .5) + 1.1 * nx(x, y, .45, 1) + .4 * nx(x, y, 1.3, 4)      # < 0 : brouté court
    axe = lambda x: 12.35 + .55 * math.sin(x * .33 + .6) + .25 * nx(x, 0, .7)
    def terre_(x, y): a = abs(y - axe(x)) - .95 - .30 * nx(x, y, .9, 7); return min(a, max(abs(x + 8.5) - 1.5 - .3 * nx(x, y, .8, 3), 12 - y, y - 13.6))      # < 0 : chemin
    gm = mat('sol_' + k, *([(.80, .84, .92), .8, (.90, .93, .98)] if Hv else [tuple(v * .75 for v in S['g'][0]), .95, tuple(v * .8 for v in S['g'][1])]), .5, .4, 9)
    grid(160, 120, 1, lambda x, y: max(0, y + 40 - 24) ** 1.2 * .08 - .05, gm, (0, 40, 0)); te = mat('chemin_' + k, *([(.66, .66, .68), .9, (.80, .82, .88)] if Hv else [(.145, .095, .052), .95, (.235, .165, .10)]), 1.3, .7, 11)
    grid(46, 5.6, .10, lambda x, y: .045 + .03 * nx(x, y, 1.6) - .05 * math.exp(-((y + 13 - axe(x) - .45) / .16) ** 2) - .05 * math.exp(-((y + 13 - axe(x) + .45) / .16) ** 2) - .45 * max(0, terre_(x, y + 13) + .05), te, (0, 13, 0), 'chemin')
    bati = lambda x, y: -12.3 < x < -4.7 and 13.5 < y < 18.2
    H1, H2, H3 = [], [], []
    while len(H1) + len(H2) + len(H3) < (95000 if not Hv else 9000):
        x, y = R.uniform(-22, 20), R.uniform(-8, 22)
        if bati(x, y): continue
        d, t = ras_(x, y), terre_(x, y)
        if t < .05 and R.random() > .012: continue
        haut = min(1, max(0, d * .55 + .1)); force = .115 + haut * (.13 + .10 * max(0, nx(x, y, .3, 2) + .2)) + .08 * max(0, 1 - abs(t - .2) * 2.5) * (y > 11)
        (H1 if nx(x, y, .22, 9) + R.uniform(-.35, .35) < .12 else H2).append((x, y, 0, force * R.uniform(.75, 1.3)))
        if haut > .7 and R.random() < .02: H3.append((x, y, 0, R.uniform(.35, .55)))
    g0, g1 = S['g']; h1 = mat('h1' + k, *([(.42, .42, .26), .8, (.60, .58, .42)] if Hv else [g0, .7, g1]), 3, trans=.35, rnd=.25); h2 = mat('h2' + k, *([(.50, .47, .32), .8, (.66, .62, .46)] if Hv else [tuple(a * .8 + b * .35 for a, b in zip(g1, (.30, .26, .08))), .75, tuple(a * 1.0 + b * .25 for a, b in zip(g1, (.40, .34, .12)))]), 3, trans=.35, rnd=.25)
    scatter(tuft(h1, 30, 1, .045, .75, .9), H1, 'herbe1', .12); scatter(tuft(h2, 26, 1, .045, .75, .9), H2, 'herbe2', .12); scatter(tuft(h1, 12, 1, .020, .22, .5, 4), H3, 'hautes', .1)
    fm = feuille(S, k); verg = [tree(fm, 6, 15000, Hv, mat('fruit_p', (.62, .04, .02), .35, coat=.3) if k == 'automne' else None, .125, i) for i in (7, 8)]; bu = bush(fm, .95, 3600, .075)
    for i in range(15): add(verg[i % 2], 'arbre', (-30 + i * 4.3 + R.uniform(-.8, .8), 25 + R.uniform(0, 1.6), 0), i * 1.7, R.uniform(.82, 1.05))
    for i, (x, y, z) in enumerate([(-17.6, 15.0, .88), (13.6, 16.4, .95), (8.6, 19.2, .74)]): add(verg[i % 2], 'arbre', (x, y, 0), i * 2.1 + .5, z)
    if not Hv: [add(bu, 'haie', (-26 + i * 1.75 + R.uniform(-.2, .2), 20.9 + R.uniform(-.2, .2), .1), i * 1.3, R.uniform(.75, 1.15)) for i in range(28)]; [add(bu, 'buisson', (x, y, .05), x, z) for x, y, z in ((-15.6, 11.0, .95), (-16.6, 9.6, .7), (13.4, 9.2, .9), (14.0, 1.2, .8), (-14.4, -2.2, .75))]
    fence([(-24, 19.3), (22, 19.3)], False, 1.15, 2.2); bergerie(k, -8.5, 15.9, Hv)
    w = bois('porte_b', (.34, .20, .10), (.47, .30, .17)); ro = mat('rondin', (.30, .20, .12), .85, (.42, .30, .19), 8, .6, 20); bt = mat('bout_r', (.62, .46, .28), .7, (.72, .56, .36), 12); b = M()      # rondins et barrières prêtes à servir
    for i, (v, z) in enumerate(((-.34, .17), (0, .17), (.34, .17), (-.17, .46), (.17, .46), (0, .75))): L = 1.15 + R.uniform(-.06, .06); b.tube([(-2.4 - L, 14.4 + v, z), (-2.4 + L, 14.4 + v, z)], .165, ro, 14); [b.lathe([(.001, 0), (.158, 0)], bt, 14, Matrix.Translation((-2.4 + u * (L + .004), 14.4 + v, z)) @ Matrix.Rotation(u * math.pi / 2, 4, 'Y')) for u in (-1, 1)]
    for u in (-.9, .9):
        for v in (-.62, .62): b.box((-2.4 + u, 14.4 + v, .45), (.08, .08, .9), w)
    b.obj('rondins')
    b = M(); pa = mat('foin_b', (.33, .22, .065), .9, (.47, .34, .125), 26, .9, 60)      # deux bottes rondes
    for x, y, a in ((2.4, 15.0, .25), (4.35, 15.5, -.2)): T = Matrix.Translation((x, y, .78)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X'); b.lathe([(.001, -.7), (.35, -.72), (.70, -.70), (.80, -.60), (.80, .60), (.70, .70), (.35, .72), (.001, .7)], pa, 36, T)
    b.obj('bottes'); scatter(straw(40, .3), [(R.uniform(1.4, 5.3), R.uniform(13.9, 16.4), R.uniform(.02, .06), R.uniform(.5, .9)) for _ in range(150)] + [(x + R.uniform(-.7, .7), y + R.uniform(-.8, .8), 1.5 - .5 * abs(R.uniform(-.7, .7)), .7) for x, y in ((2.4, 15.0), (4.35, 15.5)) for _ in range(30)], 'foin', .7)
    for x, y, r in ((-14.4, 5.6, .55), (-14.9, 1.4, .32), (12.2, 5.0, .48), (12.6, 11.0, .38), (-13.2, -1.6, .42), (8.2, -2.4, .36), (11.6, -1.2, .6), (.6, 13.9, .24), (-5.2, -2.6, .26)): roche(x, y, r, Hv)
    semer_fleurs(k, [(-14.0, 7.6), (-13.8, 3.4), (11.6, 7.6), (11.8, 2.6), (-9.5, -1.6), (-3.2, -2.0), (3.2, -1.7), (9.9, -1.8), (-15.0, 12.0), (7.4, 14.6), (10.4, 13.9), (-13.6, 13.8), (-.4, -2.9), (13.0, 7.0), (-12.6, .2), (6.0, 17.6)])
    camera((-1, -20, 28), (-1, 7, 0), 44); decouper('enclos' if k == 'ete' else 'enclos-' + k, {}, [], {}, (), ())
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
