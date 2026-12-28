"""Le chargeur du tracteur en 3D (bras, fourche, botte) : js/chargeur-donnees.js. Usage : python jeu_chargeur3d.py <dossier du jeu>
Bras : origine sur le pivot, bout du bras en (2.42, 0, -1.22). Fourche : origine au bout du bras, pointes en x = 1.25. Botte : origine sous la botte, au milieu, sur ses deux cales."""
import sys, os, json
J = sys.argv[1]; T = '/tmp/chargeur3d'; os.makedirs(f'{T}/js', exist_ok=True); sys.argv = ['jeu_engins3d.py', T, 'rien']
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jeu_engins3d.py')).read()
i = src.index("open(f'{J}/js/engins-donnees.js'"); G = dict(__name__='x', __file__=os.path.abspath(__file__)); exec(compile(src[:i], 'jeu_engins3d.py', 'exec'), G)
from ferme_lib import *
import random, math
ro = lambda: mat('bras_r', (.45, .02, .015), .35, coat=.4); ac = lambda: mat('acier', (.55, .54, .52), .28, metal=1); no = lambda: mat('chassis', (.03, .03, .032), .5)
def bras():
    b = M(); m = ro(); a = ac(); n = no()
    for s in (-1, 1):
        y = s * .62; b.tube([(0, y, 0), (1.15, y, .02), (1.75, y, -.42), (2.42, y, -1.22)], .085, m, 10); b.tube([(0, y, 0), (0, y, -.02)], .13, n, 14)
        b.tube([(.10, y, -.62), (.95, y, -.10)], .055, n, 10); b.tube([(.95, y, -.10), (1.30, y, -.02)], .032, a, 10); b.ball((2.42, y, -1.22), .10, n, 14)
    b.tube([(1.75, -.62, -.42), (1.75, .62, -.42)], .055, m, 10); b.tube([(2.42, -.62, -1.22), (2.42, .62, -1.22)], .05, a, 10); return b.mesh('bras')
def fourche():
    b = M(); m = ro(); a = ac(); n = no()
    b.box((.10, 0, .10), (.07, 1.40, .09), m); b.box((.10, 0, .62), (.07, 1.40, .09), m); [b.box((.10, y, .36), (.06, .07, .50), m) for y in (-.66, -.22, .22, .66)]
    for y in (-.42, .42): b.box((.16, y, .20), (.05, .12, .46), n); b.raw([(.13, y - .06, -.02), (.13, y + .06, -.02), (1.25, y + .035, -.02), (1.25, y - .035, -.02), (.13, y - .06, .05), (.13, y + .06, .05), (1.25, y + .035, .0), (1.25, y - .035, .0)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], a)
    return b.mesh('fourche')
def botte():
    """Botte rectangulaire en brins de paille, deux ficelles, posée sur deux cales."""
    R = random.Random(4); b = M(); bo = mat('cale', (.30, .19, .10), .8); L = [mat('paille%d' % i, c, .9) for i, c in enumerate(((.62, .44, .15), (.74, .55, .22), (.52, .36, .11), (.80, .62, .28)))]; f = mat('ficelle', (.10, .24, .42), .7)
    for s in (-1, 1): b.box((0, s * .74, .09), (1.02, .13, .18), bo)
    X, Y, Z = .54, .86, .92; b.box((0, 0, .18 + Z / 2), (2 * X - .05, 2 * Y - .05, Z - .05), L[2])
    for _ in range(1500):
        k = R.choice((0, 1, 2, 2, 3)); u, v = R.uniform(-1, 1), R.uniform(-1, 1); l = R.uniform(.10, .26); w = .012
        if k < 2: s = 1 if k else -1; c = V((u * (X - .02), s * Y, .18 + (v + 1) / 2 * Z)); d = V((R.uniform(-1, 1), 0, R.uniform(-.5, .5))); n = V((0, s, 0))
        elif k == 2: c = V((u * X, v * Y, .18 + Z)); d = V((R.uniform(-1, 1), R.uniform(-1, 1), 0)); n = V((0, 0, 1))
        else: s = R.choice((-1, 1)); c = V((s * X, u * (Y - .02), .18 + (v + 1) / 2 * Z)); d = V((0, R.uniform(-1, 1), R.uniform(-.4, .4))); n = V((s, 0, 0))
        d = d.normalized() * l / 2; o = d.cross(n).normalized() * w; e = n * R.uniform(.0, .03); b.raw([tuple(c - d - o), tuple(c - d + o), tuple(c + d + o + e), tuple(c + d - o + e)], [(0, 1, 2, 3)], R.choice(L))
    for y in (-.42, .42): t = .012; b.tube([(-X - t, y, .18 - t), (X + t, y, .18 - t), (X + t, y, .18 + Z + t), (-X - t, y, .18 + Z + t), (-X - t, y, .18 - t)], .014, f, 6)
    return b.mesh('botte')
D = dict(pieces={n: G['exporter'](n, g) for n, g in (('bras', bras), ('fourche', fourche), ('botte', botte))}, roues=[])
open(f'{J}/js/chargeur-donnees.js', 'w').write('/* Le chargeur, sa fourche et la botte en 3D, écrits par outils/blender/jeu_chargeur3d.py : ne pas modifier à la main. */\nwindow.EnginsDonnees.chargeur = ' + json.dumps(D, separators=(',', ':')) + ';\n')
