"""Pièces à construire en 3D (barrières, portail, tuyaux, mouton, abreuvoir) : js/construire-donnees.js. Usage : python jeu_construire3d.py <dossier du jeu>
Une case fait 2.6 m. Barrière et portail : le long de x, de 0 à 2.6. Tuyaux : au centre de la case, ouverts aux bords. Vantail : gond à l'origine."""
import sys, os, json
J = sys.argv[1]; T = '/tmp/construire3d'; os.makedirs(f'{T}/js', exist_ok=True); sys.argv = ['jeu_engins3d.py', T, 'rien']
ICI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(ICI, 'jeu_engins3d.py')).read()
i = src.index("open(f'{J}/js/engins-donnees.js'"); G = dict(__name__='x', __file__=os.path.abspath(__file__)); exec(compile(src[:i], 'jeu_engins3d.py', 'exec'), G)
from ferme_lib import *
from animaux import sheep
C = 2.6; w = lambda: mat('bois_b', (.50, .33, .18), .6); w2 = lambda: mat('bois_c', (.62, .44, .26), .6); fe = lambda: mat('fer_b', (.10, .10, .11), .4)
def poteau(b, x, h=1.25): b.tube([(x, 0, 0), (x, 0, h)], .085, w(), 10); b.lathe([(.001, h + .05), (.06, h + .03), (.088, h - .01)], w2(), 10, Matrix.Translation((x, 0, 0)))
def barriere():
    b = M(); poteau(b, 0); poteau(b, C)
    for z in (.36, .70, 1.04): b.box((C / 2, 0, z), (C, .055, .14), w2())
    return b.mesh('barriere')
def portail():
    b = M(); poteau(b, 0, 1.5); poteau(b, C, 1.5); return b.mesh('portail')
def vantail():
    b = M(); ro = mat('rouge_v', (.55, .05, .03), .45); L = C - .28
    for z in (.30, .66, 1.02): b.box((.14 + L / 2, 0, z), (L, .05, .13), ro)
    for x in (.18, .10 + L): b.box((x, 0, .66), (.10, .07, .92), ro)
    b.tube([(.18, -.045, .28), (.10 + L, -.045, 1.02)], .04, ro, 6); b.box((L + .02, -.06, .84), (.16, .05, .06), fe()); return b.mesh('vantail')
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
    d = sheep(1.); o = d if hasattr(d, 'modifiers') else add(d, 'mouton'); apply(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 9000 / max(1, len(o.data.polygons) * 2)); apply(o); return o.data.copy()
def bassin():
    b = M(); pi = mat('auge_p', (.40, .38, .34), .8); L, P, H = .95, .42, .46
    for s in (-1, 1): b.box((0, s * P, H / 2), (2 * L, .10, H), pi); b.box((s * L, 0, H / 2), (.10, 2 * P + .10, H), pi)
    b.box((0, 0, H - .10), (2 * L - .1, 2 * P - .1, .02), mat('eau_a', (.09, .28, .36), .05)); return b.mesh('abreuvoir')
def pierre_():
    b = M(); m = mat('roche', (.34, .33, .31), .85); [b.ball((x, y, z), r, m, 18, (1.2, 1, .72)) for x, y, z, r in ((-.15, .05, .22), (.38, -.18, .14), (.12, .38, .12))] if False else None
    for x, y, z, r in ((-.15, .05, .24, .58), (.48, -.22, .16, .34), (.22, .46, .12, .28)): b.ball((x, y, z), r, m, 18, (1.2, 1, .72))
    return b.mesh('pierre')
def salade(): d = lettuce(); o = d if hasattr(d, 'modifiers') else add(d, 'salade'); apply(o); return o.data.copy()
D = dict(pieces={n: G['exporter'](n, g) for n, g in dict(barriere=barriere, portail=portail, vantail=vantail, droit=lambda: tuyau([0, 2]), coude=lambda: tuyau([0, 1]), te=lambda: tuyau([0, 1, 3]), mouton=mouton, abreuvoir=bassin, pierre=pierre_, salade=salade).items()}, roues=[])
open(f'{J}/js/construire-donnees.js', 'w').write('/* Barrières, tuyaux et mouton en 3D, écrits par outils/blender/jeu_construire3d.py : ne pas modifier à la main. */\nwindow.EnginsDonnees.construire = ' + json.dumps(D, separators=(',', ':')) + ';\n')
