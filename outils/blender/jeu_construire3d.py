"""Pièces à construire en 3D (barrières, portail, tuyaux, mouton, abreuvoir) : js/construire-donnees.js. Usage : python jeu_construire3d.py <dossier du jeu>
Une case fait 2.6 m. Barrière et portail : le long de x, de 0 à 2.6. Tuyaux : au centre de la case, ouverts aux bords. Vantail : gond à l'origine."""
import sys, os, json
J = sys.argv[1]; T = '/tmp/construire3d'; os.makedirs(f'{T}/js', exist_ok=True); sys.argv = ['jeu_engins3d.py', T, 'rien']
ICI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(ICI, 'jeu_engins3d.py')).read()
i = src.index("open(f'{J}/js/engins-donnees.js'"); G = dict(__name__='x', __file__=os.path.abspath(__file__)); exec(compile(src[:i], 'jeu_engins3d.py', 'exec'), G)
from ferme_lib import *
from animaux import sheep
C = 2.6; w = lambda: mat('bois_b', (.36, .22, .115), .75); w2 = lambda: mat('bois_c', (.50, .335, .19), .75); fe = lambda: mat('fer_b', (.07, .07, .075), .4)
ALEA = random.Random(5); va = lambda d: ALEA.uniform(-d, d)
def poteau(b, x, h=1.25):
    """Pieu fendu, un peu penché, taillé en pointe douce."""
    a, c = va(.02), va(.02); b.tube([(x, 0, 0), (x + a * .4, c * .4, h * .4), (x + a, c, h - .06)], [.105, .094, .088], w(), 11); b.lathe([(.001, .085), (.045, .07), (.088, 0)], w2(), 11, Matrix.Translation((x + a, c, h - .06)))
def planche(b, x0, x1, z0, z1, m, h=.15, e=.05, y=0.):
    """Planche irrégulière : bords ondulés, arêtes cassées, plus claire sur le dessus."""
    n = 9; P = [(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n + va(.008), h * (1 + va(.10)) / 2, y + va(.006)) for i in range(n + 1)]; v, f = [], []
    for x, z, q, yy in P: v += [(x, yy + u * e, z + t * q) for u, t in ((-.5, -.82), (-.5, .82), (-.30, 1), (.30, 1), (.5, .82), (.5, -.82), (.30, -1), (-.30, -1))]
    for i in range(n): f += [(i * 8 + k, i * 8 + (k + 1) % 8, i * 8 + 8 + (k + 1) % 8, i * 8 + 8 + k) for k in range(8)]
    b.raw(v, f + [tuple(range(8)), tuple(range(n * 8, n * 8 + 8))[::-1]], m)
def clou(b, x, z, y=-.032): b.ball((x, y, z), .016, fe(), 6, (1, .6, 1))
def barriere():
    b = M(); poteau(b, 0); poteau(b, C)
    for z in (.34, .69, 1.04):
        planche(b, -.06, C + .06, z + va(.02), z + va(.02), w2()); [clou(b, x, z + d) for x in (.0, C) for d in (-.035, .035)]
    return b.mesh('barriere')
def portail():
    b = M(); poteau(b, 0, 1.55); poteau(b, C, 1.55); return b.mesh('portail')
def vantail():
    b = M(); ro = mat('rouge_v', (.42, .035, .02), .5); L = C - .28
    for z in (.26, .50, .76, 1.04): planche(b, .14, .14 + L, z, z, ro, .12, .045)
    for x in (.19, .09 + L): b.box((x, -.005, .65), (.12, .085, .98), ro)
    planche(b, .22, .06 + L, .26, 1.02, ro, .10, .03, -.045)
    for z in (.36, .96): b.box((.24, -.055, z), (.44, .02, .06), fe()); b.ball((.03, 0, z), .045, fe(), 10)
    [clou(b, x, z, -.052) for x in (.19, .09 + L) for z in (.26, .50, .76, 1.04)]; b.box((L + .04, -.06, .80), (.20, .04, .05), fe()); b.ball((L - .04, -.09, .80), .03, fe(), 8); return b.mesh('vantail')
Z = .24; R0 = .20
def tuyau(cotes):
    b = M(); v = mat('tuyau', (.045, .22, .50), .35); q = mat('joint', (.55, .60, .62), .35, metal=.5)
    D = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    if len(cotes) == 2 and (cotes[0] + 1) % 4 == cotes[1]:
        a, c = D[cotes[0]], D[cotes[1]]; p = [(a[0] * C / 2, a[1] * C / 2, Z), (a[0] * .75, a[1] * .75, Z)] + [(a[0] * .75 * (1 - math.sin(t)) + c[0] * .75 * (1 - math.cos(t)), a[1] * .75 * (1 - math.sin(t)) + c[1] * .75 * (1 - math.cos(t)), Z) for t in [math.pi / 2 * k / 10 for k in range(1, 10)]] + [(c[0] * .75, c[1] * .75, Z), (c[0] * C / 2, c[1] * C / 2, Z)]
        b.tube(p, R0, v, 14)
    else:
        for k in cotes: b.tube([(0, 0, Z), (D[k][0] * C / 2, D[k][1] * C / 2, Z)], R0, v, 14)
        if len(cotes) > 2: b.ball((0, 0, Z), .31, v, 18)
    for k in cotes:
        x, y = D[k]; b.tube([(x * (C / 2 - .26), y * (C / 2 - .26), Z), (x * (C / 2 - .01), y * (C / 2 - .01), Z)], R0 + .065, q, 16)
    return b.mesh('tuyau')
def mouton():
    d = sheep(1.1); o = d if hasattr(d, 'modifiers') else add(d, 'mouton'); apply(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 15000 / max(1, len(o.data.polygons) * 2)); apply(o)
    for p in o.data.polygons: p.use_smooth = True
    return o.data.copy()
def bassin():
    """Auge de pierre taillée : bord arrondi, coins usés, eau un peu plus basse et mousse au pied."""
    b = M(); pi = mat('auge_p', (.30, .275, .235), .9); L, P, H, E = .98, .46, .48, .13; n = 44; v, f = [], []
    def tour(l, p, z, d=0.): return [((abs(c) ** .42) * math.copysign(l, c) + va(d), (abs(s_) ** .42) * math.copysign(p, s_) + va(d), z + va(d)) for c, s_ in ((math.cos(2 * math.pi * i / n + .05), math.sin(2 * math.pi * i / n + .05)) for i in range(n))]
    for a in (tour(L * .97, P * .95, 0), tour(L * .985, P * .97, H * .4, .006), tour(L, P, H * .86, .006), tour(L - .02, P - .02, H, .004), tour(L - E * .7, P - E * .7, H + .004, .004), tour(L - E, P - E, H - .04, .004), tour(L - E - .03, P - E - .03, .10)): v += a
    for k in range(6): f += [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for i in range(n)]
    b.raw(v, f, pi, True); q = tour(L - E, P - E, H - .10); b.raw(q, [tuple(range(n))], mat('eau_a', (.055, .17, .21), .04)); return b.mesh('abreuvoir')
def pierre_():
    b = M(); m = mat('roche', (.34, .33, .31), .85); [b.ball((x, y, z), r, m, 18, (1.2, 1, .72)) for x, y, z, r in ((-.15, .05, .22), (.38, -.18, .14), (.12, .38, .12))] if False else None
    for x, y, z, r in ((-.15, .05, .24, .58), (.48, -.22, .16, .34), (.22, .46, .12, .28)): b.ball((x, y, z), r, m, 18, (1.2, 1, .72))
    return b.mesh('pierre')
def salade(): d = lettuce(); o = d if hasattr(d, 'modifiers') else add(d, 'salade'); apply(o); return o.data.copy()
D = dict(pieces={n: G['exporter'](n, g) for n, g in dict(barriere=barriere, portail=portail, vantail=vantail, droit=lambda: tuyau([0, 2]), coude=lambda: tuyau([0, 1]), te=lambda: tuyau([0, 1, 3]), mouton=mouton, abreuvoir=bassin, pierre=pierre_, salade=salade).items()}, roues=[])
open(f'{J}/js/construire-donnees.js', 'w').write('/* Barrières, tuyaux et mouton en 3D, écrits par outils/blender/jeu_construire3d.py : ne pas modifier à la main. */\nwindow.EnginsDonnees.construire = ' + json.dumps(D, separators=(',', ':')) + ';\n')
