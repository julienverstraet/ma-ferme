"""La remorque du village, vue de côté, et ce que l'on y charge (js/village.js). Chaque caisse est seule sur fond transparent, avec son ombre.
Usage : python jeu_caisses.py <dossier des rendus> [largeur] [échantillons] [x] [noms | decor | -decor]
Écrit caisses-vide.jpg, caisses--<objet>.png et lieu-caisses.json. Mise en page pour le jeu : preparer_village.py."""
from decoupe import *
import objets_gagnes as G
from jeu_lieux2 import bouteille, JUS, MIEL, pomme, miche_, pot_miel
Z = .86      # hauteur du plateau
s = depart(-.95); J = {}; R.seed(4); pature('ete', 6.0, 30000, [(0, -.4, 3.9)]); terre_battue(0, -.5, 4.3)
b = M(); v = mat('outil_vert', (.03, .22, .06), .35, coat=.5); bo = mat('plateau', (.40, .25, .12), .75, (.52, .34, .18), 4, .4, 40); j = mat('jaune', (.8, .48, .03), .35, coat=.4); fe = fonte()
for i in range(7): b.box((0, -.72 + i * .24, Z - .04), (3.7, .23, .07), bo)
b.box((0, -.86, Z - .06), (3.76, .05, .17), v); b.box((0, .86, Z + .16), (3.76, .05, .56), v); b.box((-1.88, 0, Z + .16), (.06, 1.72, .56), v)
for x in (-1.2, 0, 1.2): b.box((x, .82, Z + .16), (.07, .05, .60), v)
for i in range(6): b.box((1.99 + i * .135, 0, Z - .08 - i * .118), (.125, 1.6, .05), bo)      # la porte, baissée comme une rampe
for y in (-.78, .78): b.tube([(1.90, y, Z - .05), (2.74, y, Z - .78)], .03, v, 8)
b.tube([(-1.9, 0, Z - .12), (-3.1, 0, Z - .30)], .05, v, 10); b.tube([(-2.9, 0, Z - .28), (-2.9, 0, .02)], .035, fe, 10); b.lathe([(.001, 0), (.12, 0), (.12, .03), (.001, .03)], fe, 20, Matrix.Translation((-2.9, 0, 0))); b.ball((-3.1, 0, Z - .28), .075, fe, 16)
b.obj('remorque', bevel=.008); w = M()
for x in (-.48, .48):
    for y in (-.80, .80): wheel(w, (x, y, .40), .40, .26, j, 16)
w.obj('roues')
ca = lambda n, *a: mat(n, *a); lin = lambda c: G.tissu(c)
def osier(k=1.25): return add(panier(1, False), 'osier', (0, 0, 0), 0, k)
def linge(c, c2, r=.24, z=.20, k=1.):      # un linge à carreaux, rabattu sur le bord
    b = M(); n = 14; q = 2 * r / n
    for i in range(n):
        for l in range(n):
            x, y = -r + (i + .5) * q, -r + (l + .5) * q; d = math.hypot(x / 1.15, y)
            if d < r * 1.02: b.box((x * k, y * k, z + .02 * math.sin(i * 1.1) * math.cos(l * .9) - .25 * max(0, d - r * .80)), (q * k * 1.03, q * k * 1.03, .012), G.tissu(c if (i + l) % 2 else c2))
    return b.obj('linge')
def pain():
    L = [osier()]; m = miche_(); return L + [add(m, 'm', (x, y, z), a, .95) for x, y, z, a in ((-.13, .06, .13, .5), (.14, .05, .13, 2.2), (0, -.10, .15, .1))]
def miel(): c = cagette(.72, .5, .26); return [add(c, 'c'), add(pot_miel(), 'p', (-.17, -.03, .05), 0, 1.75), add(pot_miel(), 'p', (.17, -.03, .05), 0, 1.75), linge('jaune', 'blanc', .24, .10)]
def nappe():
    b = M(); [b.box((0, 0, .20 + i * .045), (.40 - i * .01, .28, .042), G.tissu('rouge')) for i in range(3)]; [b.box((-.15 + k * .10, 0, .20 + i * .045), (.05, .284, .044), G.tissu('blanc')) for i in range(3) for k in range(4)]; return [osier(), b.obj('plis', bevel=.012)]
def jus():
    b = M(); m = bois('casier', (.50, .32, .16), (.64, .45, .25)); l, p = .62, .42
    for z in (.06, .20, .34): [b.box((0, s_ * p / 2, z), (l, .025, .07), m) for s_ in (-1, 1)]; [b.box((s_ * l / 2, 0, z), (.025, p, .07), m) for s_ in (-1, 1)]
    b.box((0, 0, .02), (l, p, .03), m); b.box((0, 0, .18), (.02, p, .32), m); b.box((0, 0, .18), (l, .02, .32), m); [b.box((s_ * (l / 2 - .01), t * (p / 2 - .01), .20), (.05, .05, .40), m) for s_ in (-1, 1) for t in (-1, 1)]
    q = bouteille(JUS()); return [b.obj('casier', bevel=.004)] + [add(q, 'b', (x, y, .035), 0, 1.45) for x in (-.15, .15) for y in (-.10, .10)]
def pommes(): p = pomme(r=.085); return [osier()] + [add(p, 'p', (x, y, z), a, 1) for a, (x, y, z) in enumerate([(-.18, .06, .20), (0, .10, .21), (.18, .06, .20), (-.10, -.08, .22), (.10, -.09, .22), (0, 0, .30), (.24, -.05, .20), (-.25, -.05, .20)])]
def meule_f(z=.02, x=0, k=1.5):
    b = M(); cr = mat('croute_f', (.86, .80, .62), .85, (.92, .88, .74), 14, .5, 50); b.lathe([(.001, 0), (.112, 0), (.122, .02), (.122, .085), (.110, .10), (.001, .102)], cr, 44); return b.obj('f', (x, 0, z), 0, k) if False else add(b.mesh('f'), 'f', (x, -.02, z), 0, k)
def painfromage(): return [osier()] + [add(miche_(), 'm', (-.12, .06, .14), .6, .95), meule_f(.18, .16, 1.15)]
def corbeille(): return [add(panier(1.15), 'c', (0, 0, 0), .1, 1.2), linge('rouge', 'blanc', .22, .235, 1.1)]
def beurre():
    b = M(); m = mat('beurre', (.92, .74, .32), .45, (.95, .80, .42), 6, .1, 30, sss=.2); [b.box((x, -.02, .13), (.24, .17, .14), m) for x in (-.16, .16)]; return [add(cagette(.72, .5, .26), 'c'), b.obj('beurre', bevel=.012), linge('bleu', 'blanc', .24, .055)]
def fromage(): return [osier()] + [meule_f(.12, -.13, 1.15), meule_f(.14, .14, 1.15), meule_f(.24, 0, 1.15)]
def soupe():
    b = M(); g = mat('email_r', (.60, .08, .05), .25, (.68, .12, .07), 6, coat=.6); b.lathe([(.001, 0), (.25, 0), (.275, .03), (.275, .30), (.262, .31), (.262, .34), (.20, .38), (.04, .405), (.001, .405)], g, 48); b.ball((0, 0, .43), .038, fe, 14); [b.tube([(s_ * .27, -.07, .24), (s_ * .35, -.06, .25), (s_ * .35, .06, .25), (s_ * .27, .07, .24)], .018, fe, 8) for s_ in (-1, 1)]; return [b.obj('pot')]
def lourde():
    b = M(); m = bois('lourd', (.38, .23, .12), (.52, .34, .19)); l, p, h = .86, .62, .54
    for i in range(5): [b.box((0, s_ * p / 2, .06 + i * .108), (l, .03, .100), m) for s_ in (-1, 1)]; [b.box((s_ * l / 2, 0, .06 + i * .108), (.03, p, .100), m) for s_ in (-1, 1)]
    for s_ in (-1, 1): [b.box((s_ * (l / 2 - .05), t * (p / 2 + .02), h / 2), (.09, .025, h), bois('lourd_c', (.30, .17, .08), (.42, .26, .13))) for t in (-1, 1)]
    b.box((0, 0, h + .01), (l + .03, p + .03, .04), m); [b.box((x, 0, h + .035), (.05, p + .05, .012), fe) for x in (-.26, .26)]; [b.box((x, -p / 2 - .035, h / 2), (.05, .012, h), fe) for x in (-.26, .26)]; [b.tube([(s_ * (l / 2 + .02), -.09, .36), (s_ * (l / 2 + .07), -.07, .31), (s_ * (l / 2 + .07), .07, .31), (s_ * (l / 2 + .02), .09, .36)], .014, toile_(), 8) for s_ in (-1, 1)]; return [b.obj('caisse', bevel=.004)]
O = dict(pain=pain, miel=miel, nappe=nappe, jus=jus, pomme=pommes, painfromage=painfromage, corbeille=corbeille, beurre=beurre, fromage=fromage, soupe=soupe, lourde=lourde)
for n, f in O.items():
    R.seed(len(n)); r = bpy.data.objects.new('porteur', None); bpy.context.collection.objects.link(r); L = f()
    for o in L: o.parent = r
    r.location = (0, -.10, Z); J[n] = [r]
camera((0, -8.6, 2.5), (0, 0, .98), 40)
E0 = {'fond': (-1.16, -.10, Z), 'milieu': (0, -.10, Z), 'porte': (1.16, -.10, Z), 'bas-g': (-.72, -.10, Z), 'bas-d': (.72, -.10, Z), 'sol0': (-1.75, -2.05, .04), 'sol1': (0, -2.15, .04), 'sol2': (1.75, -2.05, .04), 'ref': (0, -.10, Z), 'metre0': (-.5, -.10, Z), 'metre1': (.5, -.10, Z), 'metre2': (-.5, -2.1, .04), 'metre3': (.5, -2.1, .04), 'haut0': (0, -.10, Z), 'haut1': (0, -.10, Z + 1)}
class Tout(list):
    pass
# les objets sont portés par un point vide : on donne à decouper tous leurs enfants
J = {n: [o for o in L[0].children_recursive] for n, L in J.items()}
decouper('caisses', J, [(n,) for n in J], E0, ['lourde'] if not ESSAI or len(sys.argv) < 7 else list(J))
