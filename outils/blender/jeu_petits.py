"""Deux petits décors : le box des petits (paille, biberon, brosse, ballon) et le perron de la maison pour le chat (gamelle, eau, brosse, pelote).
Usage : python jeu_petits.py <dossier des rendus> [largeur] [échantillons] [petits,chat] [découpes]. Une largeur sous 1000 donne une image d'essai complète.
Les animaux viennent des images de Codex (docs/animaux-realistes) : outils/animaux_codex.py les pose dans ces décors."""
from decoupe import *

def biberon(t=1.):
    b = M(); v = mat('verre_b', (.80, .84, .86), .08, coat=1); la = mat('lait_b', (.90, .88, .82), .3, sss=.2); ba = mat('bague', (.80, .10, .06), .35, coat=.4); te = mat('tetine', (.70, .36, .12), .45, sss=.2)
    b.lathe([(.001, 0), (.092, 0), (.105, .015), (.105, .30), (.100, .33), (.07, .37), (.066, .385), (.001, .385)], la, 40); b.lathe([(.1058, .33), (.1062, .34), (.072, .378), (.070, .40)], v, 40)
    for i in range(5): b.lathe([(.1055, .06 + i * .055), (.1075, .062 + i * .055), (.1055, .066 + i * .055)], mat('trait', (.20, .38, .62), .4), 40)
    b.lathe([(.078, .375), (.082, .38), (.082, .43), (.070, .438), (.001, .438)], ba, 40); b.lathe([(.062, .436), (.050, .455), (.024, .475), (.021, .52), (.028, .545), (.020, .572), (.001, .578)], te, 30); return b.mesh('biberon')
def brosse_douce():
    b = M(); w = bois('brosse_b', (.46, .24, .09), (.58, .33, .14)); s = mat('soie', (.66, .56, .38), .85, (.78, .68, .48), 40)
    b.box((0, 0, .075), (.34, .16, .05), w); b.box((.27, 0, .085), (.24, .06, .035), w)
    for i in range(17):
        for j in range(8): b.tube([(-.15 + i * .0188, -.063 + j * .018, .055), (-.15 + i * .0188 + R.uniform(-.006, .006), -.063 + j * .018 + R.uniform(-.006, .006), 0)], [.0062, .0042], s, 5, False)
    return b.mesh('brosse')
def pelote(c=(.16, .34, .66)):
    b = M(); m = mat('laine_p', c, .95, tuple(min(1, k * 1.5 + .05) for k in c), 60, .6, 140); b.ball((0, 0, .16), .148, m, 26)
    for i in range(34):
        q = Matrix.Rotation(R.uniform(0, 3.14), 4, 'Z') @ Matrix.Rotation(R.uniform(0, 3.14), 4, 'X'); d = R.uniform(-.06, .06); r = math.sqrt(.152 ** 2 - d * d)
        b.tube([tuple(V((0, 0, .16)) + q @ V((r * math.cos(a), r * math.sin(a), d))) for a in [2 * math.pi * k / 26 for k in range(27)]], .0085, m, 6, False)
    b.tube(curve([(.10, -.10, .06), (.24, -.16, .012), (.36, -.05, .012), (.50, -.12, .012), (.62, -.04, .012)], 8), .0085, m, 6); return b.mesh('pelote')
def ballon():
    b = M(); A_, B_ = mat('ballon_r', (.78, .07, .04), .3, coat=.6), mat('ballon_b', (.90, .87, .78), .3, coat=.6); n, m = 48, 24
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        for j in range(m):
            p0, p1 = math.pi * j / m, math.pi * (j + 1) / m; f = lambda a, p: (.2 * math.sin(p) * math.cos(a), .2 * math.sin(p) * math.sin(a), .2 + .2 * math.cos(p)); b.raw([f(a0, p0), f(a1, p0), f(a1, p1), f(a0, p1)], [(0, 3, 2, 1)], A_ if (i // 8) % 2 else B_, True)
    return b.mesh('ballon')
def gamelle(m): return bol(.24, .12, m)
def grains(loc, n, r=.19, z0=.05, c=(.72, .45, .12), c2=(.85, .6, .2), t=.014, forme=(1.3, 1, .8), tag='grain'):
    q = M(); g = mat(tag, c, .7, c2, 60); R.seed(n)
    for i in range(90 + 120 * n): a = R.uniform(0, 6.283); k = r * math.sqrt(R.random()) * (.72 + .09 * n); q.ball((math.cos(a) * k, math.sin(a) * k, z0 + n * .018 + R.random() * .014 - k * k * .5), t, g, 7, forme)
    return q.obj('grains', loc)

def petits(k):
    """Un box clair et douillet, avec une petite fenêtre. Le petit se tient au milieu."""
    depart(-.95); light(36, 48, 5.0, .34, (1, .86, .66), angle=1); J = {}
    wood = planks('bois_box', (.40, .24, .12), (.54, .35, .19), .2); beam = mat('poutre', (.20, .115, .06), .8, (.30, .19, .10), 5, .6, 30); chaux = mat('chaux', (.66, .61, .52), .9, (.78, .73, .64), 2.5, .5, 18)
    grid(12, 10, .1, lambda x, y: .01 * N(V((x * 5, y * 5, 0))), mat('terre_b', (.33, .25, .17), .95, (.44, .34, .23), 3, .6, 18), (0, 0, 0))
    mur_perce(-5, 5, 1.0, 4.2, (-1.35, 2.25, 1.15, .95), 2.3, chaux, .14); b = M(); b.box((0, 2.28, .5), (10, .14, 1.05), wood); b.box((0, 2.20, 1.04), (10, .10, .09), beam)
    b.box((-3.3, .3, 2), (.12, 4, 4.4), chaux); b.box((3.3, .3, .55), (.12, 4, 1.1), wood); b.box((3.3, .3, 1.12), (.16, 4, .09), beam); b.obj('murs'); b = M()
    for x in (-3.1, .3, 3.1): b.box((x, 2.14, 2.1), (.18, .18, 4.4), beam)
    b.box((0, 2.12, 3.15), (10, .18, .20), beam); [b.box((-1.35 + dx, 2.20, 2.25), (.06, .1, .95), beam) for dx in (-.58, 0, .58)]; [b.box((-1.35, 2.20, 2.25 + dz), (1.22, .12, .07), beam) for dz in (-.49, .49)]; b.obj('charpente', bevel=.01); dehors('printemps', 10, -.6)
    cu = mat('cuir', (.20, .075, .025), .45, (.28, .12, .045), 20, .2, 60, coat=.2); b = M()      # une guirlande de fanions sur la poutre
    for i, c in enumerate(((.80, .12, .07), (.92, .70, .16), (.20, .45, .62), (.34, .55, .22), (.80, .12, .07), (.92, .70, .16), (.20, .45, .62))):
        x = .62 + i * .32; z = 2.62 - .10 * math.sin(math.pi * (i + .5) / 7); b.raw([(x - .11, 2.02, z), (x + .11, 2.02, z), (x, 2.0, z - .24)], [(0, 1, 2)], mat(f'fanion{i % 4}', c, .9))
    b.tube(curve([(.42, 2.02, 2.66), (1.0, 2.02, 2.56), (1.6, 2.02, 2.51), (2.2, 2.02, 2.56), (2.85, 2.02, 2.66)], 6), .010, mat('corde', (.55, .42, .24), .9), 6); b.obj('guirlande')
    st = straw(40, .3); scatter(st, [(R.uniform(-3, 3), R.uniform(.9, 2.1), .015, R.uniform(.6, 1.2)) for _ in range(700)], 'litiere', .15)
    LIT = [(-.92, .12), (.02, -.22), (.95, .15)]
    for i, (x, y) in enumerate(LIT): R.seed(40 + i); J[f'paille{i}'] = [scatter(st, [(x + R.gauss(0, .34), y + R.gauss(0, .20), .03 + R.random() * .07, R.uniform(.6, 1.1)) for _ in range(330)], tilt=.45)]
    botte_de_paille(J, -2.35, .75, .10, .95)
    ml = bois(); b = M(); b.box((2.02, .62, .30), (.95, .60, .06), ml)      # une caisse retournée sert d'étagère
    for s in (-1, 1): b.box((2.02, .62 + s * .28, .16), (.95, .04, .26), ml)
    for s in (-1, 1): b.box((2.02 + s * .455, .62, .16), (.04, .60, .26), ml)
    b.obj('caisse', bevel=.006)
    J['biberon'] = [pose(biberon(), 'biberon', (1.78, .60, .33), .3, 1.15)]; J['brosse'] = [pose(brosse_douce(), 'brosse', (2.18, .50, .33), .35, 1.05)]; J['ballon'] = [pose(ballon(), 'ballon', (-1.72, -.82, .0), .5, 1.05, (.5, .3, .4))]
    G = (.95, -.98, .02); add(gamelle(gres('gamelle', (.18, .34, .44), (.24, .42, .52))), 'gamelle', G, 0, 1.15)
    for n in (1, 2, 3): J[f'grain{n}'] = [grains(G, n)]
    ca = carrot(True); lt = lettuce(); J['mange0'] = [pose(ca, 'c', (G[0] - .06, G[1] - .04, .12), 0, .95, (0, 1.45, .5))]; J['mange1'] = [pose(ca, 'c', (G[0] + .08, G[1] + .05, .14), 0, .95, (0, 1.4, -.5))]; J['mange2'] = [add(lt, 's', (G[0] + .02, G[1] - .08, .10), 1, .78)]
    seau_g_(J, 'graines', (1.80, -.72, .02), .5, 1.10); L0 = (1.80, -.72, .02); J['legumes'] = [add(panier(), 'panier', L0, .3, 1.)] + [pose(ca, 'c', (L0[0] + dx, L0[1] + dy, .20), 0, .95, (0, 1.2, a)) for dx, dy, a in ((-.08, 0, .3), (.03, -.05, 1.2), (.06, .06, 2.4))] + [add(lt, 's', (L0[0] - .02, L0[1] + .07, .17), 0, .72)]
    lampe((-1.2, -4.5, 3.4), 80, 5, (0, .4, .8)); camera((0, -5.2, 1.62), (0, .4, .86), 38, 6)
    decouper('petits', J, [(n,) for n in ('paille0', 'paille1', 'paille2', 'ballot', 'biberon', 'brosse', 'ballon', 'grain1', 'grain2', 'grain3', 'mange0', 'mange1', 'mange2', 'graines', 'legumes')],
        dict(sol=(0, 0, 0), sol_g=(-1, 0, 0), sol_d=(1, 0, 0), gamelle=(G[0], G[1], .12), **{f'lit{i}': (x, y, .05) for i, (x, y) in enumerate(LIT)}, botte=(-2.35, .7, .5)), ['paille0', 'paille1', 'paille2', 'ballot', 'biberon', 'brosse', 'ballon', 'grain3', 'graines'], ('ballot',))

def seau_g_(J, nom, loc, a, t):
    b = M(); g = mat('grain', (.72, .45, .12), .6, (.85, .6, .2), 60); b.lathe([(.001, .20), (.10, .195), (.142, .18)], g, 36)
    for i in range(420): q = R.uniform(0, 6.283); r = .14 * math.sqrt(R.random()); b.ball((math.cos(q) * r, math.sin(q) * r, .20 - r * .11), .009, g, 6, (1.3, 1, .8))
    J[nom] = [add(bucket(), 'seau', loc, a, t), add(b.mesh('grains'), 'g', loc, a, t)]

def chat(k):
    """Le perron de la maison : la porte bleue, une fenêtre à volets, des dalles, un coussin. Le chat est assis au milieu."""
    depart(-1.0); light(42, -46, 4.6, .30, (1, .90, .72)); J = {}
    mur = mat('crepi', (.70, .62, .50), .92, (.80, .73, .61), 3, .6, 22); bleu = mat('volet_b', (.10, .30, .46), .5, (.14, .36, .52), 6); pi = pierre(); bl = mat('blanc', (.78, .76, .70), .5)
    b = M(); b.box((0, 2.1, 2.2), (12, .2, 4.4), mur); b.box((0, 1.98, .20), (12, .10, .42), pi); b.box((.95, 1.985, 1.95), (1.05, .03, 1.05), mat('vitre_c', (.05, .08, .10), .08, coat=1))
    for d in (-1, 1): b.raw([(.95 + d * .52, 1.95, 2.46), (.95 + d * .16, 1.95, 2.46), (.95 + d * .40, 1.95, 1.62), (.95 + d * .52, 1.95, 1.62)], [(0, 1, 2, 3), (3, 2, 1, 0)], mat('rideau', (.80, .76, .66), .9))
    for dx in (-.525, 0, .525): b.box((.95 + dx, 1.93, 1.95), (.07, .08, 1.12), bl)
    for dz in (-.525, 0, .525): b.box((.95, 1.922, 1.95 + dz), (1.125, .08, .066), bl)
    for d in (-1, 1):
        for i in range(3): b.box((.95 + d * (.66 + i * .145), 1.92, 1.95), (.138, .05, 1.16), bleu)
        for z in (-.40, .40): b.box((.95 + d * .80, 1.885, 1.95 + z), (.40, .03, .08), bleu)
    b.obj('mur')
    b = M(); b.box((-1.9, 1.96, 1.35), (1.22, .12, 2.7), bl)      # la porte
    for i in range(5): b.box((-2.32 + i * .21, 1.89, 1.32), (.20, .07, 2.52), bleu)
    for z in (.45, 2.15): b.box((-1.9, 1.85, z), (1.04, .04, .12), bleu)
    b.ball((-1.50, 1.82, 1.25), .045, mat('laiton', (.75, .52, .18), .25, metal=.95), 16); b.box((-1.9, 1.62, .07), (1.6, .62, .14), pi); b.obj('porte', bevel=.008)
    b = M(); R.seed(3); da = mat('dalle_p', (.42, .37, .30), .9, (.58, .53, .45), 2.2, .5, 16, rnd=.25); xs = [-4.2]
    for r in range(6):
        x = -4.4 + (r % 2) * .35; y = 1.35 - r * .72
        while x < 4.4: w = R.uniform(.75, 1.15); b.box((x + w / 2, y, .0), (w - .045, .675, .06 + R.random() * .012), da); x += w
    b.obj('dalles', bevel=.012); grid(16, 14, .2, lambda x, y: 0, mat('joint', (.24, .22, .15), .95, (.20, .28, .10), 3, .5, 12), (0, 0, 0))
    herb = tuft(mat('brin', (.14, .30, .05), .6, (.26, .42, .10), 4, trans=.3, rnd=.2), 14, .16, .012, .06, .4, 3); scatter(herb, [(R.uniform(-3, 3), 1.70 + R.uniform(-.05, .15), .0, R.uniform(.7, 1.3)) for _ in range(60)] + [(R.uniform(-3.4, 3.4), 1.35 - .36 - r * .72, .01, R.uniform(.3, .6)) for r in range(5) for _ in range(9)], 'herbes', .2)
    # deux pots de géraniums et une jardinière
    te = gres('terre_cuite', (.55, .24, .12), (.66, .32, .18)); fe = mat('feuille_g', (.08, .24, .05), .6, (.16, .36, .09), 5, trans=.2); ro = mat('petale', (.80, .06, .08), .6, (.90, .16, .18), 9)
    for x, y, t in ((-2.85, 1.45, 1.), (2.75, 1.50, 1.15)):
        b = M(); b.lathe([(.001, 0), (.15, 0), (.21, .28), (.235, .28), (.235, .34), (.20, .34), (.19, .28), (.001, .28)], te, 36); b.obj('pot', (x, y, .03), 0, t); b = M(); leaf_ball(b, (0, 0, .50), .29, 420, fe, .075); [b.ball((R.gauss(0, .16), R.gauss(0, .14), .62 + R.uniform(-.04, .14)), .05, ro, 10, (1, 1, .8)) for _ in range(26)]; b.obj('fleurs', (x, y, .03), 0, t)
    b = M(); b.box((.95, 1.80, 1.28), (1.15, .22, .18), te); [leaf_ball(b, (.95 + d, 1.76, 1.44), .17, 110, fe, .07) for d in (-.42, -.21, 0, .21, .42)]; [b.ball((.95 + R.uniform(-.5, .5), 1.72 + R.gauss(0, .06), 1.50 + R.uniform(-.03, .08)), .042, ro, 10, (1, 1, .8)) for _ in range(34)]; b.obj('jardiniere')
    # le coussin rayé du chat
    b = M(); c1, c2 = mat('coussin_a', (.62, .52, .36), .95, (.70, .60, .44), 40, .4, 90), mat('coussin_b', (.16, .28, .18), .95, (.22, .36, .24), 40, .4, 90); n = 30
    f = lambda u, v: (u * .70, v * .46, .02 + .20 * (max(0, 1 - abs(u) ** 3) * max(0, 1 - abs(v) ** 3)) ** .5)
    for i in range(n):
        for j in range(20): u0, u1, v0, v1 = -1 + 2 * i / n, -1 + 2 * (i + 1) / n, -1 + j / 10, -1 + (j + 1) / 10; b.raw([f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)], [(0, 1, 2, 3)], c1 if (i // 3) % 2 else c2, True)
    b.obj('coussin', (0, -.02, .02), .06, 1.15)
    G, E = (1.22, -.86, .035), (.52, -1.20, .035); add(gamelle(gres('gamelle_c', (.62, .20, .10), (.72, .28, .16))), 'gamelle', G, 0, 1.0); add(gamelle(blanc('bol_c', (.78, .80, .80))), 'bol', E, 0, .95)
    for n in (1, 2, 3): J[f'croq{n}'] = [grains(G, n, .175, .045, (.36, .17, .06), (.50, .26, .11), .019, (1, 1, .7), 'croquette')]
    q = M(); q.lathe([(.001, .085), (.205, .085)], eau_(), 40); J['eau'] = [q.obj('eau', E)]
    b = M(); ca = mat('carton', (.80, .58, .20), .8, (.88, .68, .30), 20); b.box((0, 0, .26), (.36, .20, .52), ca); b.box((0, -.101, .28), (.26, .004, .26), mat('carton_b', (.90, .86, .74), .8)); o = mat('dessin_c', (.70, .30, .08), .8); b.ball((0, -.104, .25), .075, o, 20, (1, .04, .85))
    for s in (-1, 1): b.raw([(s * .070, -.106, .29), (s * .025, -.106, .32), (s * .062, -.106, .375)], [(0, 1, 2), (2, 1, 0)], o)
    b.box((0, 0, .53), (.30, .14, .03), mat('ouvert_c', (.30, .15, .05), .9)); J['boite'] = [b.obj('boite', (1.98, .30, .03), -.18, 1.1, bevel=.006)]
    J['cruche'] = [add(cruche(eau_(), gres('gres_c', (.30, .38, .42), (.40, .48, .52))), 'cruche', (-1.95, -.05, .03), .5, 1.35)]
    J['brosse'] = [pose(brosse_douce(), 'brosse', (1.80, -.42, .035), .45, 1.0)]; J['pelote'] = [pose(pelote(), 'pelote', (-1.55, -.98, .03), .2, .98)]
    camera((0, -4.7, 1.72), (0, .35, .74), 37, 7)
    decouper('chat', J, [(n,) for n in ('croq1', 'croq2', 'croq3', 'eau', 'boite', 'cruche', 'brosse', 'pelote')], dict(sol=(0, -.02, .20), sol_g=(-1, -.02, .20), sol_d=(1, -.02, .20), gamelle=(G[0], G[1], .10), bol=(E[0], E[1], .08), pelote=(-1.55, -.98, .15), arrive=(-.85, -1.05, .15)), ['croq3', 'eau', 'boite', 'cruche', 'brosse', 'pelote'])

if __name__ == '__main__':
    for q in QUOI or ['petits', 'chat']: globals()[q]('ete')
