"""La place du village et l'étal de l'enfant (js/village.js) : le décor, puis chaque objet à installer, seul sur fond transparent avec son ombre.
Usage : python jeu_village.py <dossier des rendus> [largeur] [échantillons] [x] [noms | decor | -decor]
Écrit village-vide.jpg, village--<objet>.png et lieu-village.json. Mise en page pour le jeu : preparer_village.py."""
from decoupe import *
import objets_gagnes as G
from jeu_lieux2 import MIEL, bouteille, JUS
T_, R_ = Matrix.Translation, Matrix.Rotation
TOP, LONG, PROF = .95, 3.3, .78      # le comptoir : hauteur, longueur, profondeur
VX, VZ = 1.72, 2.42                  # poteaux

def raye(b, ms, n, x0, x1, y0, z0, y1, z1, chute=.24):
    """Toile tendue de (y0, z0) devant à (y1, z1) derrière, avec son bord festonné."""
    for i in range(n):
        a, c = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; m = ms[i % len(ms)]
        P = lambda t: (y0 + (y1 - y0) * t, z0 + (z1 - z0) * t - .07 * math.sin(math.pi * t))
        for k in range(8): (ya, za), (yb, zb) = P(k / 8), P((k + 1) / 8); b.raw([(a, ya, za), (c, ya, za), (c, yb, zb), (a, yb, zb)], [(0, 1, 2, 3)], m, True)
        q = [(a + (c - a) * j / 8, y0 - .012, z0 - chute - .065 * math.sin(math.pi * j / 8)) for j in range(9)]; b.raw([(a, y0 - .012, z0)] + q + [(c, y0 - .012, z0)], [tuple(range(11))], m)
def vache(b, T, k=1.):
    """Tête de vache en bois découpé et peint."""
    bl = mat('peint_bl', (.84, .80, .70), .55, (.88, .84, .76), 8, .1, 30); no = mat('peint_no', (.030, .026, .024), .5); ro = mat('peint_ro', (.80, .42, .36), .55); co = mat('corne', (.66, .54, .34), .6)
    f = lambda pts, e, m, y: b.raw([T @ V((x * k, y - e, z * k)) for x, z in pts] + [T @ V((x * k, y, z * k)) for x, z in pts], [tuple(range(len(pts)))] + [(i, i + len(pts), (i + 1) % len(pts) + len(pts), (i + 1) % len(pts)) for i in range(len(pts))], m)
    ov = lambda cx, cz, rx, rz, n=36, a=0: [(cx + rx * math.cos(t) * math.cos(a) - rz * math.sin(t) * math.sin(a), cz + rx * math.cos(t) * math.sin(a) + rz * math.sin(t) * math.cos(a)) for t in [2 * math.pi * i / n for i in range(n)]]
    for s in (-1, 1): f(ov(s * .30, .12, .13, .065, 24, s * -.35), .03, no, 0); f(ov(s * .30, .115, .075, .034, 20, s * -.35), .012, ro, -.032); f([(s * .10, .24), (s * .17, .36), (s * .21, .37), (s * .19, .25)][::s], .03, co, .002)
    f(ov(0, 0, .215, .29), .04, bl, -.005); f(ov(-.11, .13, .095, .13, 28, .3), .012, no, -.046); f(ov(0, -.20, .17, .125), .03, ro, -.046)
    for s in (-1, 1): f(ov(s * .085, .07, .030, .038, 18), .012, no, -.06); f(ov(s * .077, .083, .010, .012, 10), .01, bl, -.073); f(ov(s * .06, -.20, .022, .032, 16), .012, mat('naseau', (.42, .16, .14), .6), -.077)
def enseigne(b, T, l, h, c, c2):
    """Planche suspendue, avec son cadre."""
    b.box((0, 0, 0), (l, .05, h), mat('ens_' + c2, *(((.14, .30, .33), .6, (.19, .37, .40), 5, .2, 30) if c2 == 'bleu' else ((.50, .31, .15), .6, (.64, .43, .23), 5, .35, 30))), T=T)
    for s in (-1, 1): b.box((0, -.012, s * h / 2), (l + .08, .09, .06), bois('ens_c', (.32, .19, .09), (.45, .29, .15)), T=T); b.box((s * l / 2, -.012, 0), (.06, .09, h + .06), bois('ens_c'), T=T)

s = depart(-1.0); J = {}; S = SAISON['ete']; light(43, -42, 4.8, .42, (1, .92, .80)); R.seed(11)
# --- la place : pavés en rangs, trottoir, maisons, arbres, fontaine au fond
gr = pierre('paves_v', (.255, .215, .165), (.40, .34, .265)); b = M()
for i in range(40):
    for j in range(38): b.box((-8.6 + i * .44 + (j % 2) * .22 + R.uniform(-.012, .012), -4.6 + j * .30, -.06 + R.uniform(-.006, .006)), (.415, .275, .12), gr, rz=R.uniform(-.02, .02))
b.obj('paves', bevel=.022); b = M(); b.box((0, 2, -.09), (60, 40, .06), mat('joint', (.15, .135, .11), .95, (.21, .19, .16), 6)); b.obj('joint')
tr = pierre('trottoir', (.42, .39, .34), (.52, .49, .43)); b = M(); [b.box((-9 + i * 1.02, 7.0, .03), (1.0, .9, .18), tr) for i in range(19)]; b.obj('trottoir', bevel=.02)
CR = [(.56, .41, .26), (.55, .49, .40), (.52, .30, .20), (.50, .47, .30), (.47, .42, .40)]; VO = [(.08, .22, .32), (.10, .26, .11), (.38, .09, .06), (.14, .24, .30), (.32, .20, .09)]
cr = [mat('crepi_v%d' % i, c, .92, tuple(v * 1.14 for v in c), 3, .4, 18) for i, c in enumerate(CR)]; tu = mat('tuile_v', (.38, .13, .06), .85, (.52, .22, .11), 6, .4, 20); so = pierre('soub', (.30, .27, .23), (.40, .37, .32)); px = mat('porte_v', (.26, .14, .07), .6, (.36, .21, .11), 6, .2, 20)
for i, (x, w, h) in enumerate(((-7.9, 3.7, 3.5), (-4.0, 4.0, 4.1), (.15, 4.2, 3.6), (4.25, 3.9, 4.3), (8.1, 3.8, 3.5))):
    b = M(); y = 7.6; b.box((x, y + 1.8, h / 2), (w, 3.6, h), cr[i]); b.box((x, y + .01, .22), (w, .06, .44), so); vm = mat('volet_v%d' % i, VO[i], .6)
    for u in (-1, 1): window(b, x + u * w * .25, y - .02, h * .74, .78, 1.0, None, vm)
    window(b, x - w * .24, y - .02, 1.28, .95, 1.15, None, vm); b.box((x + w * .23, y - .02, 1.06), (.96, .08, 1.96), px); b.box((x + w * .23, y - .05, 1.5), (.62, .04, .62), glass()); b.ball((x + w * .23 - .36, y - .09, 1.02), .035, fonte(), 10)
    b.raw([(x - w / 2 - .1, y - .40, h - .02), (x + w / 2 + .1, y - .40, h - .02), (x + w / 2 + .1, y + 1.75, h + 1.17), (x - w / 2 - .1, y + 1.75, h + 1.17)], [(0, 1, 2, 3)], tu)
    for p in range(8):
        for q in range(round(w / .24)): b.box((x - w / 2 - .12 + .12 + q * .24 + (p % 2) * .06, y - .26 + p * .28, h + .04 + p * .155), (.215, .33, .035), tu, rx=.50)
    b.box((x - w * .3, y + 1.2, h + 1.15), (.5, .5, 1.1), cr[(i + 1) % 5])
    for u in (-1, 0, 1): leaf_ball(b, (x - w * .24 + u * .3, y - .2, .66), .15, 70, G.vert(), .07, 1); G.fleur(b, (x - w * .24 + u * .3, y - .36, .74), .085, ('rouge', 'rose', 'jaune')[u + 1])
    b.box((x - w * .24, y - .18, .56), (1.05, .22, .16), bois()); b.obj('maison')
t = tree(feuille(S, 'ete'), 5, 7000, False, None, .15, 5)
for x, y, k in ((-4.9, 4.9, .78), (5.0, 5.1, .80)): add(t, 'arbre', (x, y, 0), x, k)
for x in (-4.9, 5.0): b = M(); b.lathe([(.55, 0), (.62, 0), (.62, .16), (.52, .16)], so, 30, T_((x, 5.0, 0))); b.obj('tour')
add(G.fontaine(), 'fontaine', (0, 4.6, 0), 0, .78)
# fanions au-dessus de la place
b = M(); cs = ['rouge', 'jaune', 'bleu', 'blanc', 'vert']
for (xa, za, ya), (xb, zb, yb), f in (((-6.2, 4.1, 5.6), (6.2, 4.2, 5.8), 1.0),):
    P = [V((xa + (xb - xa) * t, ya + (yb - ya) * t, za + (zb - za) * t - f * 4 * t * (1 - t) * .5)) for t in [i / 52 for i in range(53)]]; b.tube(P, .012, G.blanc(), 5)
    for i in range(1, 51, 2): p = P[i]; u = R.uniform(-.06, .06); b.raw([p + V((-.10, 0, 0)), p + V((.10, 0, 0)), p + V((0, u, -.26))], [(0, 1, 2)], G.tissu(cs[i // 2 % 5]))
b.obj('fanions')
# --- l'étal de départ : un comptoir de planches et une toile écrue
cl = bois('etal', (.44, .28, .14), (.58, .40, .22)); fo = bois('etal_f', (.30, .18, .09), (.42, .27, .145)); b = M()
for i in range(5): b.box((0, -PROF / 2 + PROF * (i + .5) / 5, TOP - .025), (LONG, PROF / 5 - .008, .05), cl)
for i in range(13): b.box((-LONG / 2 + .15 + i * (LONG - .3) / 12, -PROF / 2 + .07, .47), ((LONG - .3) / 12 - .012, .035, .84), cl if i % 2 else fo)
for x in (-1, 1): b.box((x * (LONG / 2 - .1), 0, .46), (.07, PROF - .12, .90), fo)
b.box((0, -PROF / 2 + .045, .84), (LONG - .1, .03, .10), fo); b.obj('comptoir', bevel=.006); b = M(); b.box((0, .32, .30), (LONG - .3, .05, .5), fo)
for x in (-VX, VX): b.tube([(x, -.42, 0), (x, -.42, VZ)], .045, fo, 12); b.tube([(x, .62, 0), (x, .62, VZ + .36)], .045, fo, 12); b.tube([(x, -.42, VZ), (x, .62, VZ + .36)], .035, fo, 10)
b.tube([(-VX - .12, -.42, VZ), (VX + .12, -.42, VZ)], .045, fo, 12); b.tube([(-VX - .12, .62, VZ + .36), (VX + .12, .62, VZ + .36)], .045, fo, 12); b.obj('cadre')
ec = mat('ecru', (.66, .58, .44), .9, (.74, .66, .52), 9, .3, 70); b = M(); raye(b, [ec], 9, -VX - .2, VX + .2, -.62, VZ + .05, .70, VZ + .44); b.obj('toile')
# --- ce que l'enfant gagne ou installe
b = M(); m = bois('pres', (.50, .32, .16), (.64, .45, .25))      # présentoir : deux étages inclinés
for k, (y, z) in enumerate(((-.10, .10), (.14, .34))):
    b.box((0, y, z), (.94, .26, .025), m, rx=.22); b.box((0, y - .125, z + .005), (.94, .02, .08), m)
for x in (-.48, .48): b.box((x, .02, .27), (.03, .52, .54), m); b.ball((x, -.22, .56), .030, m, 12)
b.box((0, .28, .27), (.96, .025, .54), m); J['presentoir'] = [b.obj('pres', (-.95, .02, TOP), bevel=.004)]
b = M(); n = 22; car = [G.tissu('rouge'), G.tissu('blanc')]; k2 = 1.9 / n                     # nappe à carreaux, au milieu du comptoir
for i in range(n):
    for j in range(8): b.box((-.95 + (i + .5) * k2, -PROF / 2 - .004 + (j + .5) * k2, TOP + .006), (k2, k2, .006), car[(i + j) % 2])
    for j in range(5): w = .022 * math.sin(i * 1.3) * (j / 5); w2 = .022 * math.sin((i + 1) * 1.3) * (j / 5); z = TOP + .006 - j * k2; v = .022 * math.sin(i * 1.3) * ((j + 1) / 5); v2 = .022 * math.sin((i + 1) * 1.3) * ((j + 1) / 5); b.raw([(-.95 + i * k2, -PROF / 2 - .012 - w, z), (-.95 + (i + 1) * k2, -PROF / 2 - .012 - w2, z), (-.95 + (i + 1) * k2, -PROF / 2 - .012 - v2, z - k2), (-.95 + i * k2, -PROF / 2 - .012 - v, z - k2)], [(0, 1, 2, 3)], car[(i + j + 1) % 2], True)
J['nappe'] = [b.obj('nappe')]
b = M(); ca = bois('ard', (.42, .25, .12), (.55, .36, .19)); ar = mat('ardoise_v', (.030, .036, .038), .85)          # ardoise sur pied, avec une pomme à la craie
Tq = T_((0, 0, .62)) @ R_(-.16, 4, 'X'); b.box((0, 0, 0), (.66, .035, .92), ar, T=Tq)
for s_ in (-1, 1): b.box((s_ * .34, 0, -.05), (.06, .055, 1.12), ca, T=Tq); b.box((0, 0, s_ * .46), (.66, .055, .06), ca, T=Tq); b.box((s_ * .34, .30, .50), (.05, .045, 1.05), ca, rx=.20)
cr_ = lambda c: mat('craie_' + c, dict(r=(.80, .16, .12), v=(.35, .62, .26), b=(.82, .80, .74))[c], .95); pf = lambda t: (.17 * math.sin(t) * (1 + .10 * math.cos(2 * t)), .15 * math.cos(t) - .035 * math.exp(-8 * (math.sin(t / 2)) ** 2) + .012 * math.cos(3 * t))
b.raw([Tq @ V((x, -.0205, z - .02)) for x, z in [pf(i / 48 * 6.283) for i in range(48)]], [tuple(range(47, -1, -1))], cr_('r')); b.tube([Tq @ V(p) for p in ((0, -.022, .10), (.015, -.022, .17), (.05, -.022, .22))], .010, cr_('b'), 6); b.raw([Tq @ V((.03 + .13 * t, -.022, .17 + .05 * math.sin(3.14 * t) * u + .05 * t)) for t, u in [(i / 8, 1) for i in range(9)] + [(i / 8, -1) for i in range(7, 0, -1)]], [tuple(range(15, -1, -1))], cr_('v'))
for i in range(3): b.box((0, -.0205, -.27 - i * .055), (.34 - i * .08, .004, .012), cr_('b'), T=Tq)
J['ardoise'] = [b.obj('ardoise', (2.75, .55, 0), -.14)]
b = M(); pn = panier(1.15); J['corbeille'] = [add(pn, 'corbeille', (.98, 0, TOP), .1, .98)]; b = M()                       # corbeille de pique-nique garnie
for i in range(9):
    for j in range(5): b.box((-.17 + i * .042, -.16 + j * .042, .215 + .012 * math.sin(i * 1.4 + j)), (.0425, .0425, .01), car[(i + j) % 2], rx=.1 * math.sin(i), ry=.12 * math.cos(j))
J['corbeille'].append(b.obj('linge', (.98, 0, TOP), .1)); q = bouteille(JUS()); J['corbeille'].append(add(q, 'jus', (1.10, .09, TOP + .10), 0, .95))
b = M(); enseigne(b, T_((0, 0, 0)), .98, .74, '', 'bleu'); vache(b, T_((0, -.045, -.03)), .92); [b.box((x, .03, -.50), (.05, .05, .42), fo) for x in (-.32, .32)]; J['enseigne'] = [b.obj('enseigne', (-.92, -.60, VZ + .62), bevel=.004)]
b = M(); fe = fonte(); b.lathe([(.001, .25), (.20, .26), (.30, .36), (.33, .52), (.30, .66), (.325, .70), (.30, .72), (.275, .69), (.30, .54), (.001, .50)], fe, 40); b.lathe([(.001, .645), (.288, .645)], mat('soupe_v', (.70, .30, .06), .25, (.80, .42, .10), 7, .1, 20, coat=.5), 36)      # marmite sur son trépied, et un banc
for a in (0, 2.1, 4.2): b.tube([(.24 * math.cos(a), .24 * math.sin(a), .34), (.36 * math.cos(a), .36 * math.sin(a), 0)], .022, fe, 8)
[b.ball((.13 * math.cos(a), .13 * math.sin(a), .65), .035, mat('leg%d' % i, c, .5), 10, (1, 1, .5)) for i, (a, c) in enumerate(((.4, (.82, .30, .04)), (2.0, (.20, .42, .08)), (3.3, (.82, .30, .04)), (5.0, (.66, .05, .03))))]
b.tube([(.10, .02, .62), (.22, -.10, 1.02)], .014, bois(), 8); bu = mat('buche', (.20, .12, .07), .9, (.32, .20, .12), 9, .8); [b.tube([(-.24 * math.cos(a), -.24 * math.sin(a), .05), (.24 * math.cos(a), .24 * math.sin(a), .07)], .045, bu, 9) for a in (.2, 1.3, 2.3)]
b.box((.02, -.62, .40), (1.05, .30, .05), cl); [b.box((.02 + x, -.62, .19), (.06, .24, .38), fo) for x in (-.40, .40)]; J['marmite'] = [b.obj('marmite', (-2.72, .62, 0), bevel=.004)]
b = M(); m = bois('jard', (.46, .27, .13), (.60, .39, .21))                                                         # jardinière
for i in range(3): [b.box((0, y, .13 + i * .145), (1.02, .035, .135), m) for y in (-.19, .19)]; [b.box((x, 0, .13 + i * .145), (.035, .38, .135), m) for x in (-.51, .51)]
for x in (-.49, .49): [b.box((x, y, .25), (.06, .06, .52), fo) for y in (-.19, .19)]
b.box((0, 0, .44), (.98, .34, .04), mat('terreau', (.07, .045, .025), .95, (.13, .085, .05), 20, .8, 40)); G.touffes(b, 0, 0, .50, .42, .12, 16, ['rouge', 'jaune', 'rose', 'blanc', 'violet'], .095); [leaf_ball(b, (x, 0, .55), .17, 110, G.vert(), .08, .9) for x in (-.36, -.12, .12, .36)]; J['jardiniere'] = [b.obj('jard', (2.75, .55, 0), bevel=.003)]
b = M(); enseigne(b, T_((0, 0, 0)), 1.18, .62, '', 'bois'); ble = mat('dore', (.72, .46, .10), .45, (.82, .58, .18), 9, .2, 30, metal=.2)      # panneau sculpté : deux épis et un soleil
for s_ in (-1, 1):
    P = curve([(s_ * .10, -.045, -.22), (s_ * .26, -.045, -.10), (s_ * .36, -.045, .06), (s_ * .40, -.045, .20)]); b.tube(P, .012, ble, 8)
    for i in range(2, len(P) - 1, 1): p = P[i]; [b.ball((p[0] + u * .035, -.05, p[2] + .01), .026, ble, 10, (.62, .55, 1.25)) for u in (-1, 1)]
b.lathe([(.001, -.02), (.12, -.015), (.13, .01), (.001, .012)], ble, 30, T_((0, -.04, .03)) @ R_(-math.pi / 2, 4, 'X')); [b.box((.19 * math.cos(a), -.045, .03 + .19 * math.sin(a)), (.085, .02, .026), ble, ry=-a) for a in [i * math.pi / 6 for i in range(12)]]; [b.box((x, .03, -.44), (.05, .05, .42), fo) for x in (-.42, .42)]; J['panneau'] = [b.obj('panneau', (-.92, -.60, VZ + .56), bevel=.004)]
b = M(); raye(b, [G.tissu('rouge'), G.tissu('blanc')], 13, -VX - .26, VX + .26, -.68, VZ + .09, .76, VZ + .49, .27); J['auvent'] = [b.obj('auvent')]
b = M(); m = bois('meuble', (.38, .22, .11), (.51, .32, .17)); b.box((0, .0, .03), (1.0, .42, .06), m); [b.box((x, 0, .70), (.04, .42, 1.34), m) for x in (-.48, .48)]; [b.box((0, 0, z), (.94, .40, .03), cl) for z in (.42, .80, 1.18)]; b.box((0, .20, .70), (.96, .02, 1.34), fo); b.box((0, 0, 1.39), (1.10, .48, .04), m)      # second meuble, garni de pots et de paniers
[b.raw([(x0, -.245, 1.37), (x1, -.245, 1.37), ((x0 + x1) / 2, -.245, 1.27)], [(0, 1, 2)], G.tissu('bleu' if i % 2 else 'blanc')) for i, (x0, x1) in enumerate([(-.55 + j * .11, -.44 + j * .11) for j in range(10)])]
o = b.obj('meuble', (2.75, .62, 0), -.05, bevel=.004); J['meuble'] = [o]; bo = [bocal(MIEL(), .07, .16, mat('capsule%d' % i, c, .4, coat=.4)) for i, c in enumerate(((.62, .10, .06), (.10, .26, .45), (.72, .50, .06)))]
for z in (.435, .815): J['meuble'] += [add(bo[(i + round(z * 10)) % 3], 'pot', (2.75 - .33 + i * .165, .58, z), 0, 1.25) for i in range(5)]
J['meuble'] += [add(panier(1, False), 'petit', (2.52, .58, 1.195), 0, .62), add(panier(1, False), 'petit', (2.98, .58, 1.195), .4, .62)]
camera((0, -7.4, 1.95), (0, 0, 1.42), 34)
E0 = {'toit-g': (-.92, -.60, VZ + .30), 'toit-d': (.92, -.60, VZ + .30), 'comptoir-g': (-.95, .02, TOP), 'comptoir-d': (.95, .02, TOP), 'sol-g': (-2.72, .58, 0), 'sol-d': (2.75, .58, 0), 'sol-ag': (-2.30, -1.35, 0), 'sol-ad': (2.30, -1.35, 0), 'milieu': (0, -1.45, 0), 'centre': (0, -.10, TOP), 'metre0': (-.5, .58, 0), 'metre1': (.5, .58, 0), 'metre2': (-.5, -1.35, 0), 'metre3': (.5, -1.35, 0)}
E0.update({'ref-' + n: tuple(J[n][0].location) for n in J})
decouper('village', J, [(n,) for n in J], E0, ['presentoir', 'nappe', 'corbeille', 'enseigne', 'marmite', 'ardoise'] if not ESSAI or len(sys.argv) < 7 else list(J))
