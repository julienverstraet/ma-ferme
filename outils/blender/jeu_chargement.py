"""La remorque vue d'en haut, à charger case par case : 3 colonnes × 2 rangées, porte ouverte à gauche.
Usage : python jeu_chargement.py <dossier des rendus> [largeur] [échantillons]
La caméra n'a pas de perspective : une même découpe se pose sur n'importe quelle case. Écrit lieu-chargement.json (cases : caseCR, attente : solN)."""
from decoupe import *
from ferme_lib import wheel

CASE = 1.10; X0, Y0, Z = -.55, -1.10, .92      # coin arrière gauche du plateau
centre = lambda c, r, l=1, h=1: (X0 + (c + l / 2) * CASE, Y0 + (r + h / 2) * CASE, Z + .04)

def plateau():
    v = mat('outil_vert', (.03, .22, .06), .35, coat=.5); bo = mat('plateau', (.40, .25, .12), .75, (.52, .34, .18), 4, .4, 40); j = mat('jaune', (.8, .48, .03), .35, coat=.4); b = M(); w = M(); L, P = 3 * CASE, 2 * CASE; cx, cy = X0 + L / 2, Y0 + P / 2
    for i in range(10): b.box((cx, Y0 + (i + .5) * P / 10, Z), (L + .1, P / 10 - .014, .07), bo)
    cl = mat('repere', (.80, .70, .48), .7)      # un trait peint entre les cases
    for i in (1, 2): b.box((X0 + i * CASE, cy, Z + .037), (.026, P, .006), cl)
    b.box((cx, cy, Z + .037), (L, .026, .006), cl)
    for s in (-1, 1): b.box((cx, cy + s * (P / 2 + .07), Z + .10), (L + .20, .07, .34), v)
    b.box((X0 + L + .08, cy, Z + .16), (.07, P + .2, .46), v)
    for i in range(6): b.box((X0 - .16 - i * .105, cy, Z - .10 - i * .13), (.085, P - .06, .05), bo)      # la porte, baissée comme une rampe
    for s in (-1, 1): b.box((X0 - .42, cy + s * (P / 2 - .06), Z - .44), (.86, .06, .06), v, rot=None) if False else None
    for s in (-1, 1):
        for x in (cx - .55, cx + .65): wheel(w, (x, cy + s * (P / 2 + .24), .42), .42, .26, j, 16)
        w.tube([(X0 - .06, cy + s * (P / 2 - .05), Z), (X0 - .72, cy + s * (P / 2 - .05), Z - .80)], .03, v, 8)
        w.tube([(X0 + L + .08, cy + s * .7, Z - .1), (X0 + L + 1.25, cy, Z - .35)], .05, v, 10)
    o = b.obj('plateau', bevel=.010); w.obj('train'); return o

def remplie(quoi):
    """Une cagette pleine, ou la caisse d'œufs sur sa paille."""
    L = [add(cagette(.98, .94, .30), 'cagette')]; h = .20; R.seed(len(quoi))
    if quoi == 'carottes':
        for i in range(26): o = add(carrot(True), 'c', (R.uniform(-.30, .30), -.36 + (i % 9) * .088, h + .03 * (i // 9)), 0, 1.5); o.rotation_euler = (0, R.uniform(-.1, .1), (0 if i % 2 else math.pi) + R.uniform(-.2, .2)); L.append(o)
    elif quoi == 'salades': L += [add(lettuce(), 's', (x * .30, y * .29, h - .04), x * 2 + y, .92) for x in (-1, 0, 1) for y in (-1, 0, 1)]
    elif quoi == 'tomates':
        b = M(); r = mat('tomate', (.62, .02, .01), .22, (.75, .05, .015), 5, coat=.5); g = mat('fane', (.08, .27, .03), .55)
        for z in range(2):
            for x in range(6 - z):
                for y in range(6 - z):
                    p = V(((x - (5 - z) / 2) * .150 + R.uniform(-.01, .01), (y - (5 - z) / 2) * .145 + R.uniform(-.01, .01), h - .04 + z * .10)); b.ball(tuple(p), .074, r, 20, (1, 1, .86))
                    for i in range(5): a = i * 1.257 + x + y; b.raw([tuple(p + V(q)) for q in ((0, 0, .066), (math.cos(a - .3) * .026, math.sin(a - .3) * .026, .069), (math.cos(a) * .056, math.sin(a) * .056, .056), (math.cos(a + .3) * .026, math.sin(a + .3) * .026, .069))], [(0, 1, 2, 3)], g)
        L.append(b.obj('tomates'))
    else:
        L.append(scatter(straw(60, .42), [(R.uniform(-.40, .40), R.uniform(-.38, .38), h - .05, R.uniform(.5, .8)) for _ in range(240)], tilt=.35))
        for i in range(25): o = add(egg('ab'[i % 2], ((.72, .45, .29), (.84, .74, .60))[i % 2]), 'o', ((i % 5 - 2) * .165 + R.uniform(-.012, .012), (i // 5 - 2) * .160 + R.uniform(-.012, .012), h + .03), 0, 1.75); o.rotation_euler = (1.35, .2, i * 2.1); L.append(o)
    return L

def porter(objets, loc, tour=0, taille=(1, 1, 1)):      # tout déplacer ensemble
    r = bpy.data.objects.new('porteur', None); bpy.context.collection.objects.link(r)
    for o in objets: o.parent = r
    r.location = loc; r.rotation_euler.z = tour; r.scale = taille; return objets

s = depart(-.80); J = {}; S = SAISON['ete']; light(52, -48, S['sun'], .30, S['col'])
te = mat('cour_t', (.23, .165, .10), .95, (.33, .25, .16), 4, .8, 30); grid(14, 11, .07, lambda x, y: .014 * noise.noise(V((x * 2, y * 2, 0))), te, (0, 0, 0), 'cour')
R.seed(3); P = []
while len(P) < 26000:
    x, y = R.uniform(-5.4, 5.4), R.uniform(-4.2, 4.2); d = max(abs(x) / 4.15, abs(y - .1) / 2.75) + .16 * noise.noise(V((x * 1.1, y * 1.1, 2)))
    if d > 1: P.append((x, y, .01, R.uniform(.07, .15)))
scatter(tuft(herbe(S, 'ete'), 20, 1, .05, .6, .8), P, 'herbe', .1); st = straw(60, .42)
scatter(st, [(R.uniform(-4, .2), R.uniform(-2, 2.1), .02, R.uniform(.5, .9)) for _ in range(130)], tilt=.12)
b = M(); ca = mat('caillou', (.36, .33, .29), .85, (.50, .47, .42), 6)
for _ in range(90): b.ball((R.uniform(-4.4, 4.4), R.uniform(-2.8, 2.8), .01), R.uniform(.012, .035), ca, 8, (1.2, 1, .6))
b.obj('cailloux'); plateau()
for n in ('carottes', 'salades', 'tomates', 'oeufs'): J[n] = porter(remplie(n), centre(1, 0))
botte_de_paille(J, 0, 0, 0, 1.68, 'botteh'); J['botteh'] = porter(J['botteh'], (*centre(0, 0, 2)[:2], Z + .04), 0, (1, .86, .62))
botte_de_paille(J, 0, 0, 0, 1.68, 'bottev'); J['bottev'] = porter(J['bottev'], (*centre(1, 0, 1, 2)[:2], Z + .04), math.pi / 2, (1, .86, .62))
camera((-.35, -3.9, 8.2), (-.35, .12, .4), 35); c = s.camera.data; c.type = 'ORTHO'; c.ortho_scale = 8.6
pts = {f'case{c_}{r}': centre(c_, r) for c_ in range(3) for r in range(2)}; pts.update(demi=(centre(0, 0)[0] + CASE / 2, *centre(0, 0)[1:]), haut=(centre(0, 0)[0], centre(0, 0)[1] + CASE / 2, centre(0, 0)[2]))
for i, (x, y) in enumerate(((-2.95, 1.35), (-3.75, .05), (-2.45, .05), (-3.75, -1.25), (-2.45, -1.25))): pts[f'sol{i}'] = (x, y, .3)
decouper('chargement', J, [(n,) for n in J], pts, ['carottes', 'botteh'], ())
