"""Les soins des nouveaux animaux : le box du poney, l'abri de la chèvre, le clapier des lapins et la mare des oies.
Usage : python jeu_amis.py <dossier des rendus> [largeur] [échantillons] [poney,chevre,lapins,oies] [découpes]
Un nom suivi de « @automne » refait seulement le décor dans une autre saison. Une largeur sous 1000 donne une image d'essai complète."""
from decoupe import *
from basse_cour import pony, goat, rabbit, goose

def seau_g(J, nom, loc, a=.5, t=1.2):
    b = M(); g = mat('grain', (.72, .45, .12), .6, (.85, .6, .2), 60); b.lathe([(.001, .20), (.10, .195), (.142, .18)], g, 36)
    for i in range(420): q = R.uniform(0, 6.283); r = .14 * math.sqrt(R.random()); b.ball((math.cos(q) * r, math.sin(q) * r, .20 - r * .11), .009, g, 6, (1.3, 1, .8))
    J[nom] = [add(bucket(), 'seau', loc, a, t), add(b.mesh('grains'), 'g', loc, a, t)]
def bac_a_eau(J, loc, t=1.):
    q = M(); q.lathe([(.001, 0), (.38, 0), (.40, .02), (.44, .30), (.455, .31), (.45, .32), (.42, .305), (.385, .03), (.001, .03)], zinc(), 48); q.obj('bassine', loc, 0, t); q = M(); q.lathe([(.001, .25), (.41, .25), (.411, .252)], eau_(), 48); J['eau'] = [q.obj('eau', loc, 0, t)]
def mangeoire(J, cx, cy, l=1.4, haut=.36, nb=(120, 150, 190)):
    ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30); m = M(); m.box((cx, cy, haut), (l, .62, .06), ml)
    for d in (-.31, .31): m.box((cx, cy + d, haut + .14), (l, .05, .34), ml)
    for d in (-l / 2, l / 2): m.box((cx + d, cy, haut), (.06, .70, .70), ml)
    m.obj('mangeoire', bevel=.01); fo = foin_mat()
    for n, (k, z0, dz) in enumerate(zip(nb, (.06, .14, .24), (.10, .16, .26))): J[f'foin{n + 1}'] = [scatter(fo, [(cx + R.uniform(-.58, .58) * l / 1.4 * (1 - n * .08), cy + R.uniform(-.24, .24), haut + z0 + R.uniform(0, dz), R.uniform(.55, .95)) for _ in range(k)], tilt=.5)]
def au_sol(J, L, t=1.25, paille=150):
    st = straw(40, .3)
    for i, (x, y) in enumerate(L):
        J[f'crotte{i}'] = [add(crottin(i), 'crottin', (x, y, .02), i, t)]; R.seed(60 + i); J[f'paille{i}'] = [scatter(st, [(x + R.gauss(0, .20), y + R.gauss(0, .13), .03 + R.random() * .06, R.uniform(.6, 1.1)) for _ in range(paille)], tilt=.45)]
def brouettes(J, x, y, a=.25, t=.82):
    for n in range(4):
        J[f'brouette{n}'] = poser_brouette(n, (x, y, 0), a)
        for o in J[f'brouette{n}']: o.scale = (t,) * 3
GRANDS = lambda J: [(n,) for n in ('eau', 'ballot', 'foinbotte', 'pelle', 'brosse', 'arrosoir') if n in J] + [(f'foin{n}', [f'foin{i}' for i in range(1, n + 1)]) for n in (1, 2, 3)] + [(f'{g}{i}',) for g in ('crotte', 'paille') for i in range(3)] + [(f'brouette{n}',) for n in range(4)]
def grand_animal(J, nom, f, loc, a, t, poil=.010, n=16000):
    me = f(); o = add(me, nom, loc, a, t); fur(o, poil, n, 28, (-.009, 0, -.007)); p = add(me.copy(), nom + '_boue', loc, a, t); salir(p, haut=1.15 if nom == 'poney' else .78, bas=.17, seuil=.53, ech=4.2 if nom == 'poney' else 6.5); fur(p, poil, n, 28, (-.009, 0, -.007)); J['bete'] = [o]; J['boue'] = [p]
    T = Matrix.Translation(loc) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(t, 4); return lambda x, z, y=0: tuple(T @ V((x, y, z)))
BETE = (.03, .10, .04, .06)

def poney(k):
    """Une écurie claire, la porte ouverte sur le pré ; le poney regarde sa mangeoire, à droite."""
    depart(-.30); light(34, 52, 6.6, .5, (1, .87, .68), angle=1); J = {}
    chaux = mat('chaux', (.62, .58, .50), .9, (.74, .70, .62), 2.5, .5, 18); wood = planks('bois_ecurie', (.17, .26, .27), (.25, .36, .36), .2); beam = mat('poutre', (.20, .115, .06), .8, (.30, .19, .10), 5, .6, 30)
    grid(14, 12, .1, lambda x, y: .01 * N(V((x * 5, y * 5, 0))), mat('dalle', (.33, .27, .2), .9, (.44, .37, .28), 3, .6, 18), (0, 0, 0))
    mur_perce(-6, 6, 1.35, 4.4, (-1.95, 2.35, 1.5, 1.05), 3.2, chaux, .14); b = M(); b.box((0, 3.18, .68), (12, .14, 1.4), wood); b.box((0, 3.10, 1.38), (12, .10, .09), beam); b.box((-5, 0, 2), (.12, 8, 4.4), chaux)
    b.box((4.3, 2.6, 2), (.12, 1.3, 4.4), chaux); b.box((4.3, 0, 3.6), (.12, 6, 1.3), chaux); b.box((4.3, -3.4, 2), (.12, 2.2, 4.4), chaux); b.box((4.28, 0, .45), (.10, 4, .9), wood); b.obj('murs'); b = M()
    for x in (-3.4, -.1, 3.4): b.box((x, 3.02, 2.1), (.22, .22, 4.4), beam)
    b.box((0, 3.0, 3.35), (12, .22, .24), beam)
    for dx in (-.77, 0, .77): b.box((-1.95 + dx, 3.10, 2.35), (.07, .1, 1.1), beam)
    for dz in (-.55, .55): b.box((-1.95, 3.10, 2.35 + dz), (1.62, .12, .08), beam)
    b.obj('charpente', bevel=.01); dehors('ete', 10, -.6)
    # crochets : le licol, une couverture pliée sur la cloison
    cu = mat('cuir', (.20, .075, .025), .45, (.28, .12, .045), 20, .2, 60, coat=.2); lai = mat('laiton', (.75, .52, .18), .25, metal=.95); b = M()
    for x in (2.05, 2.45): b.tube(curve([(x, 3.08, 2.36), (x, 2.93, 2.33), (x, 2.90, 2.44)]), .022, lai, 10)
    for r, z, e in ((.24, 2.06, 1.15), (.15, 1.78, .8)): b.tube([(2.05 + r * math.sin(q), 2.93 - .02 * math.cos(q), z + r * e * math.cos(q)) for q in [2 * math.pi * i / 30 for i in range(31)]], .020, cu, 8)
    for s in (-1, 1): b.tube([(2.05 + s * .15, 2.92, 1.83), (2.05 + s * .23, 2.93, 2.10)], .018, cu, 8)
    b.tube(curve([(2.45, 2.92, 2.36), (2.52, 2.90, 1.9), (2.40, 2.91, 1.6), (2.48, 2.90, 2.0), (2.43, 2.92, 2.34)], 6), .016, mat('corde', (.55, .42, .24), .9, (.68, .54, .34), 60, .5), 8); b.obj('licol')
    r = M()
    for z in (.55, .95, 1.35): r.box((0, 2.0, z), (7.4, .07, .16), beam)
    for x in (-3.6, -1.8, 0, 1.8, 3.6): r.box((x, 2.0, .8), (.16, .16, 1.6), beam)
    r.obj('stalle', bevel=.01); b = M(); co = mat('couverture', (.42, .055, .05), .95, (.50, .08, .07), 30, .5, 90); cr = mat('couverture_b', (.80, .74, .60), .95, (.86, .81, .68), 30, .5, 90)
    for i in range(7): x = -2.72 + i * .13; b.box((x, 1.955, 1.24), (.13, .02, .46), co if i not in (1, 5) else cr); b.box((x, 2.0, 1.45), (.13, .13, .02), co if i not in (1, 5) else cr)
    b.obj('couverture', bevel=.008)
    L = grand_animal(J, 'poney', pony, (-.12, .55, .025), .10, 1.52); mangeoire(J, 1.95, .62); bac_a_eau(J, (1.95, -.80, .01)); SALE = [(-1.85, .75), (.10, -.40), (-.45, -1.05)]; au_sol(J, SALE); brouettes(J, -1.35, -1.22)
    botte_de_paille(J, -3.0, .95, .08); botte_de_paille(J, -3.0, -.12, -.1, 1., 'foinbotte', True)
    P = [(R.gauss(-.2, 1.8), R.gauss(.9, .9), .015, R.uniform(.7, 1.5)) for _ in range(2200)]; scatter(straw(40, .3), [p for p in P if p[1] < 3], 'litiere', .15)
    J['pelle'] = [pose(pelle(), 'pelle', (-2.15, 1.35, .30), 0, 1.3, (0, -.62, 1.15))]; J['brosse'] = [pose(brosse(), 'brosse', (2.52, 1.84, 1.02), 0, 1.85, (1.45, 0, 0))]; J['arrosoir'] = [add(watering_can(), 'arrosoir', (1.20, -1.18, 0), 2.7, 1.)]
    lampe((-1.5, -5, 3.6), 95, 5, (0, .6, .9)); camera((.15, -6.1, 1.75), (-.05, .5, .92), 38, 5.6)
    pts = dict(cou0=L(.30, .92), cou1=L(.665, 1.40), tete0=L(.63, 1.33), tete1=L(.97, 1.04), oreille0=L(.64, 1.37), oreille1=L(.60, 1.50), queue0=L(-.62, .97), queue1=L(-.70, .40), corps=L(-.02, .82), dos=L(-.02, 1.08), nez=L(.96, 1.08), flanc=L(-.05, .75, -.24),
        mangeoire=(1.95, .62, .62), bassine=(1.95, -.80, .28), brouette=(-1.35, -1.22, .6), botte=(-3.0, .8, .60), foin=(-3.0, -.3, .60), **{f'sale{i}': (x, y, .05) for i, (x, y) in enumerate(SALE)}, **{f'sabot{i}': L(x, .05, y) for i, (x, y) in enumerate(((.40, -.12), (-.50, -.12), (.40, .12), (-.50, .12)))})
    decouper('poney', J, [('bete', ('bete',), BETE), ('boue', ('boue',), BETE)] + GRANDS(J), pts, ['bete', 'eau', 'foin1', 'foin2', 'foin3', 'ballot', 'foinbotte', 'pelle', 'brosse', 'arrosoir', 'crotte0', 'crotte1', 'crotte2', 'brouette1'], ('ballot', 'foinbotte'))

def chevre(k):
    """Un abri de bois au bord du pré, et un rocher pour grimper. La chèvre attend devant sa mangeoire."""
    depart(); J = {}; S = pature(k, 7.6, 40000, ((-.2, .1, 2.75), (-2.9, .3, 1.0))); terre_battue(-.2, .1, 2.7); Hv = k == 'hiver'
    wood = planks('bois_abri', (.42, .25, .12), (.56, .36, .19), .2); beam = mat('poutre', (.20, .115, .06), .8, (.30, .19, .10), 5, .6, 30); b = M(); b.box((-.9, 2.9, 1.15), (4.6, .08, 2.3), wood); b.box((-3.2, 2.2, 1.15), (.08, 1.5, 2.3), wood); b.box((1.4, 2.2, 1.15), (.08, 1.5, 2.3), wood)
    for x in (-3.2, -.9, 1.4): b.box((x, 1.45, 1.12), (.14, .14, 2.25), beam)
    b.box((-.9, 1.42, 2.25), (4.9, .16, .16), beam); b.obj('abri'); b = M(); tiles(b, -3.75, 1.95, .95, 2.15, 3.2, 2.72, roof_mats('bois'), .42); b.obj('toit')
    if Hv: b = M(); b.box((-.9, 2.05, 2.62), (5.7, 2.3, .16), mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25), rx=.25); b.obj('neige_toit', bevel=.06)
    st = straw(40, .3); scatter(st, [(R.uniform(-3.0, 1.2), R.uniform(1.5, 2.8), .05, R.uniform(.7, 1.4)) for _ in range(900)], 'litiere', .2)
    ro = mat('rocher', (.15, .14, .125), .9, (.26, .24, .21), 2.2, .9, 9); b = M(); q = M()
    for x, y, z, r, s in ((3.05, 2.6, .18, .95, (1.25, 1, .62)), (3.65, 3.1, .45, .80, (1.1, 1, .85)), (2.45, 3.2, .1, .55, (1.2, 1, .7))): q.ball((x, y, z), r, ro, 30, s)
    o = q.obj('rocher')
    for v in o.data.vertices: v.co += V((N(v.co * 1.3), N(v.co * 1.3 + V((9, 0, 0))), N(v.co * 1.3 + V((0, 9, 0))))) * .22
    L = grand_animal(J, 'chevre', goat, (-.35, .35, .03), .10, 2.15, .012, 14000); mangeoire(J, 1.72, .48, 1.4, .34); bac_a_eau(J, (1.80, -.98, .02)); SALE = [(-2.0, .55), (.05, -.62), (-.75, -1.25)]; au_sol(J, SALE, 1.0); brouettes(J, -1.60, -1.42)
    botte_de_paille(J, -3.0, .70, .1); botte_de_paille(J, -3.05, -.42, -.12, 1., 'foinbotte', True)
    J['pelle'] = [pose(pelle(), 'pelle', (-2.30, 1.35, .30), 0, 1.3, (0, -.62, 1.15))]; J['brosse'] = [pose(brosse(), 'brosse', (1.40, 1.30, 1.45), 0, 1.75, (1.45, 0, 0))]; J['arrosoir'] = [add(watering_can(), 'arrosoir', (1.02, -1.42, .02), 2.7, 1.)]
    camera((.05, -6.5, 2.35), (-.05, .5, .82), 38)
    for n in ('bete', 'boue'):      # la mamelle
        q = M(); ro = mat('mamelle', (.62, .36, .30), .7, (.72, .47, .40), 14, sss=.1); q.ball((-.17, 0, .385), .078, ro, 22, (1.1, .95, .9))
        for s in (-1, 1): q.tube([(-.165, s * .032, .335), (-.160, s * .036, .275)], [.020, .011], ro, 12)
        J[n].append(q.obj('mamelle', (-.35, .35, .03), .10, 2.15))
    # le seau à lait et le pis
    blanc_ = mat('lait', (.88, .86, .80), .25, sss=.3); SX = L(-.12, .02, -.04)
    for n in range(4):
        q = M(); z0 = (.05, .11, .19, .27)[n]; q.lathe([(.001, z0), (.12 + z0 * .15, z0), (.122 + z0 * .15, z0 + .003)], blanc_, 36); loc = (SX[0] - .02, SX[1] + .02, .04); g = [add(bucket(), 'seau', loc, .5, 1.05)]
        if n: g.append(add(q.mesh(), 'lait', loc, 0, 1.05))
        J[f'seau{n}'] = g
    pts = dict(cou0=L(.17, .64), cou1=L(.40, .90), tete0=L(.39, .89), tete1=L(.60, .755), oreille0=L(.385, .90, -.044), oreille1=L(.40, .85, -.18), queue0=L(-.44, .63), queue1=L(-.53, .76), corps=L(-.02, .56), nez=L(.60, .77), flanc=L(-.05, .52, -.17), pis=L(-.17, .33, -.02), seau=tuple(V(J['seau0'][0].location) + V((0, 0, .32))),
        mangeoire=(1.72, .48, .60), bassine=(1.80, -.98, .28), brouette=(-1.60, -1.42, .6), botte=(-3.0, .55, .60), foin=(-3.05, -.6, .60), **{f'sale{i}': (x, y, .05) for i, (x, y) in enumerate(SALE)})
    decouper('chevre' + ('' if k == 'ete' else '-' + k), J, [('bete', ('bete',), BETE), ('boue', ('boue',), BETE)] + GRANDS(J) + [(f'seau{n}',) for n in range(4)], pts, ['bete', 'eau', 'foin1', 'foin2', 'foin3', 'ballot', 'foinbotte', 'pelle', 'brosse', 'arrosoir', 'crotte0', 'crotte1', 'crotte2', 'brouette1', 'seau0'], ('ballot', 'foinbotte'))

def lapins(k):
    """Un clapier de bois ouvert sur un petit enclos d'herbe. Trois lapins, grands à l'image."""
    depart(); J = {}; S = pature(k, 7.6, 40000, ((.1, -.15, 1.75),), 9, -3.2); terre_battue(.1, -.15, 1.7, .03); Hv = k == 'hiver'
    wood = planks('bois_clapier', (.36, .22, .11), (.50, .32, .17), .16); ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30); X0, X1, Y0, Y1, Z0, ZH = -1.75, .55, .75, 1.75, .10, 1.02
    b = M(); b.box(((X0 + X1) / 2, (Y0 + Y1) / 2, Z0), (X1 - X0, Y1 - Y0, .06), ml); b.box(((X0 + X1) / 2, Y1, .58), (X1 - X0, .05, .96), wood)
    for x in (X0, -.62, X1): b.box((x, (Y0 + Y1) / 2, .56), (.05, Y1 - Y0, .92), wood if x != -.62 else ml); b.box((x, Y0, .52), (.09, .09, 1.02), ml)
    b.box(((X0 + X1) / 2, Y0 - .01, Z0 + .03), (X1 - X0, .05, .12), ml); b.box(((X0 + X1) / 2, Y0 - .01, ZH), (X1 - X0, .06, .09), ml); b.obj('clapier', bevel=.006)
    b = M(); tiles(b, X0 - .2, X1 + .2, Y0 - .38, .98, Y1 + .22, 1.38, roof_mats('terre'), .30); b.obj('toit')
    if Hv: b = M(); b.box(((X0 + X1) / 2, 1.18, 1.27), (2.7, 1.65, .12), mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25), rx=.24); b.obj('neige_toit', bevel=.05)
    # une planche en pente pour descendre
    b = M(); b.box((-.05, .42, .10), (.42, .70, .03), ml, rx=.16)
    for i in range(4): b.box((-.05, .18 + i * .16, .085 + i * .026), (.40, .025, .03), ml)
    b.obj('rampe'); fence([(-2.9, 2.5), (3.1, 2.5)], False, .62, .8, 3); fence([(2.25, 2.5), (2.55, -1.9)], False, .62, .8, 3)
    fo = foin_mat(); st = straw(34, .16)
    for i, x in enumerate((-1.18, -.04)):      # paille dans les deux chambres
        R.seed(20 + i); J[f'paille{i}'] = [scatter(st, [(x + R.uniform(-.48, .48), R.uniform(.82, 1.65), .14 + R.random() * .12, R.uniform(.8, 1.3)) for _ in range(330)], tilt=.35)]
    # râtelier à foin contre le clapier, à droite
    b = M(); rx, ry = 1.08, 1.05
    for s in (-1, 1): b.box((rx + s * .40, ry + .22, .42), (.06, .06, .84), ml)
    b.box((rx, ry + .24, .50), (.80, .03, .60), wood); b.box((rx, ry - .04, .26), (.80, .30, .03), ml)
    for i in range(8): x = rx - .35 + i * .10; b.tube([(x, ry - .17, .28), (x, ry - .24, .74)], .012, ml, 8)
    b.box((rx, ry - .24, .75), (.84, .035, .04), ml); b.obj('ratelier', bevel=.004)
    for n, (nb, z0, dz) in enumerate(((90, .30, .12), (120, .40, .20), (150, .54, .26))): J[f'foin{n + 1}'] = [scatter(fo, [(rx + R.uniform(-.34, .34), ry + R.uniform(-.17, .10), z0 + R.uniform(0, dz), R.uniform(.35, .6)) for _ in range(nb)], tilt=.6)]
    G = (1.12, -.36, .02); add(bol(.27, .13, gres('gamelle', (.36, .16, .08), (.48, .23, .12))), 'gamelle', G, 0, 1.0); ca = carrot(True); lt = lettuce()
    J['mange0'] = [pose(ca, 'c', (G[0] - .06, G[1] - .04, .13), 0, 1.0, (0, 1.45, .5))]; J['mange1'] = [pose(ca, 'c', (G[0] + .08, G[1] + .05, .15), 0, 1.0, (0, 1.4, -.5))]; J['mange2'] = [add(lt, 's', (G[0] + .02, G[1] - .08, .10), 1, .82)]
    E = (.72, -1.02, .02); q = M(); q.lathe([(.001, 0), (.20, 0), (.225, .10), (.235, .11), (.215, .112), (.185, .03), (.001, .03)], zinc(), 40); q.obj('ecuelle', E); q = M(); q.lathe([(.001, .085), (.205, .085)], eau_(), 40); J['eau'] = [q.obj('eau', E)]
    for i, (x, y) in enumerate(((-1.62, -.12), (-.70, -.78), (.62, -.20))):      # petites crottes rondes
        b = M(); R.seed(5 + i); m = mat('fumier', (.075, .045, .022), .75, (.14, .09, .045), 14, .8, 40)
        for j in range(26): a = R.uniform(0, 6.283); r = .15 * math.sqrt(R.random()); b.ball((math.cos(a) * r, math.sin(a) * r * .7, .022 + (.03 if r < .07 else 0)), .021, m, 10, (1.1, 1, .9))
        J[f'crotte{i}'] = [b.obj('crottes', (x, y, .035))]
    for n in range(4): J[f'bac{n}'] = [add(bac(n), 'bac', (-1.55, -.95, .03), .3, 1.12)]
    J['pelle'] = [pose(pelle(), 'pelle', (-2.05, .10, .26), 0, .92, (0, -.62, 1.15))]; botte_de_paille(J, -2.35, 1.05, .15, .68); botte_de_paille(J, 1.95, 1.75, -.12, .62, 'foinbotte', True); J['arrosoir'] = [add(watering_can(), 'arrosoir', (1.30, -1.20, .03), 2.8, .80)]
    J['brosse'] = [pose(brosse(), 'brosse', (-1.75, .70, .72), 0, 1.0, (1.45, 0, 0))]
    c = panier(); J['legumes'] = [add(c, 'panier', (1.74, -.72, .03), .3, .95)] + [pose(ca, 'c', (1.74 + dx, -.72 + dy, .20), 0, .95, (0, 1.2, a)) for dx, dy, a in ((-.08, 0, .3), (.03, -.05, 1.2), (.06, .06, 2.4))] + [add(lt, 's', (1.72, -.65, .17), 0, .72)]
    robes = (((.34, .22, .13), (.48, .34, .22), 'b'), ((.60, .57, .52), (.75, .72, .66), 'g'), ((.05, .045, .042), (.10, .09, .085), 'n')); pts = {}
    for i, (loc, a, t, m) in enumerate((((-.62, -.10, .035), -.25, 2.05, False), ((.12, -.58, .035), .15, 1.85, False), ((-1.12, .98, .17), -.45, 1.75, False))):
        o = add(rabbit(*robes[i], m), 'lapin', loc, a, t); fur(o, .012, 9000, 24, (-.008, 0, -.004)); J[f'bete{i}'] = [o]; T = Matrix.Translation(loc) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(t, 4); L = lambda x, z, y=0: tuple(T @ V((x, y, z)))
        pts.update({f'cou0-{i}': L(.06, .11), f'cou1-{i}': L(.20, .19), f'or0-{i}': L(.137, .215), f'or1-{i}': L(.10, .34), f'corps-{i}': L(-.03, .11), f'nez-{i}': L(.235, .173)})
    camera((.05, -4.35, 1.95), (.02, .10, .40), 34, 9)
    pts.update(gamelle=(G[0], G[1], .15), ecuelle=(E[0], E[1], .09), bac=(-1.55, -.95, .22), botte=(-2.35, .95, .42), foin=(1.95, 1.62, .38), ratelier=(rx, ry - .1, .6), nid0=(-1.18, 1.1, .2), nid1=(-.04, 1.1, .2), panier=(1.74, -.72, .25), **{f'sale{i}': p for i, p in enumerate(((-1.62, -.12, .05), (-.70, -.78, .05), (.62, -.20, .05)))})
    decouper('lapins' + ('' if k == 'ete' else '-' + k), J, [(f'bete{i}', (f'bete{i}',), (.02, .05, .02, .02)) for i in range(3)] + [(n,) for n in ('paille0', 'paille1', 'mange0', 'mange1', 'mange2', 'eau', 'crotte0', 'crotte1', 'crotte2', 'bac0', 'bac1', 'bac2', 'bac3', 'pelle', 'ballot', 'foinbotte', 'arrosoir', 'legumes', 'brosse')] + [(f'foin{n}', [f'foin{i}' for i in range(1, n + 1)]) for n in (1, 2, 3)], pts,
        ['bete0', 'bete1', 'bete2', 'paille0', 'foin1', 'foin2', 'mange0', 'mange1', 'mange2', 'eau', 'crotte0', 'crotte1', 'crotte2', 'bac1', 'pelle', 'ballot', 'foinbotte', 'arrosoir', 'legumes', 'brosse'], ('ballot', 'foinbotte', 'legumes'))

def oies(k):
    """Le bord de l'étang, une petite cabane sur la berge, et deux oies blanches."""
    depart(); J = {}; ex, ey, rx, ry = 2.6, 1.55, 2.35, 1.35; dist = lambda x, y: math.hypot((x - ex) / rx, (y - ey) / ry) + .05 * N(V((x * 1.1, y * 1.1, 9))); Hv = k == 'hiver'
    S = pature(k, 7.6, 40000, ((ex, ey, 2.75), (-.6, -.2, 1.5)), 9, -3.6); pre_ = bpy.data.objects['pre']
    for v in pre_.data.vertices:
        x, y = v.co.x, v.co.y + 1; v.co.z -= min(.6, max(0, 1.14 - dist(x, y)) * 1.3)
    pre_.data.materials.append(mat('berge', (.20, .14, .08), .9, (.32, .24, .15), 5, .5, 20) if not Hv else mat('berge', (.62, .64, .68), .9, (.84, .87, .92), 5, .5, 20))
    for p in pre_.data.polygons: p.material_index = 1 if dist(p.center.x, p.center.y + 1) < 1.10 else 0
    q = M(); q.box((ex, ey, -.12), (2 * rx + 1, 2 * ry + 1, .01), mat('eau' + k, (.03, .085, .075), .04, spec=1, coat=1, bump=.05, bscale=3) if not Hv else mat('glace', (.30, .46, .58), .15, (.48, .62, .72), 1.5, coat=.6)); q.obj('eau_etang')
    rk = M(); rk.ball((0, 0, 0), 1, mat('pierre', (.30, .28, .25), .85, (.46, .43, .38), 4, .7, 14, rnd=.2), 14, (1, .8, .6)); P = []
    for i in range(80):
        a = R.uniform(0, 6.283)
        if not 2.7 < a < 4.5: x, y = ex + math.cos(a) * rx * 1.08, ey + math.sin(a) * ry * 1.10; P.append((x, y, .0, R.uniform(.05, .15)))
    scatter(rk.mesh(), P, 'pierres', .5); jonc = tuft(mat('jonc', (.10, .24, .05), .6, (.22, .36, .10), 4, trans=.3, rnd=.2), 26, 1.0, .018, .14, .3, 4)
    for x, y, s in ((ex - 1.1, ey + 1.35, .95), (ex - .5, ey + 1.5, .8), (ex + 1.5, ey + 1.2, .9), (ex + .9, ey + 1.45, .75)): add(jonc, 'jonc', (x, y, -.12), R.uniform(0, 6), s)
    terre_battue(-.6, -.2, 1.45, .03); wood = planks('bois_cabane', (.36, .10, .07), (.46, .15, .10), .16); ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30); cx, cy = -1.75, 1.35
    b = M()      # cabane rouge, entrée ronde en haut, grande ouverte
    b.box((cx, cy + .55, .55), (1.5, .05, 1.1), wood); b.box((cx - .75, cy, .55), (.05, 1.1, 1.1), wood); b.box((cx + .75, cy, .55), (.05, 1.1, 1.1), wood); b.box((cx, cy, .06), (1.5, 1.1, .06), ml); b.box((cx, cy - .55, .10), (1.5, .05, .12), ml)
    for s in (-1, 1): b.box((cx + s * .70, cy - .56, .55), (.10, .07, 1.1), ml)
    b.box((cx, cy - .56, 1.04), (1.5, .07, .16), ml); b.raw([(cx - .75, cy + y, 1.1) for y in (-.55, .55)] + [(cx + .75, cy + y, 1.1) for y in (-.55, .55)] + [(cx, cy - .55, 1.62), (cx, cy + .55, 1.62)], [(0, 2, 4), (3, 1, 5)], wood); b.obj('cabane', bevel=.005); b = M()
    for s in (-1, 1): tiles(b, -.75, .75, .98, 1.02, 0, 1.68, roof_mats('ardoise'), .30, Matrix.Translation((cx, cy, 0)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Z'))
    b.obj('toit')
    if Hv: b = M(); [b.box((cx + s * .47, cy, 1.42), (1.13, 1.55, .10), mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25), ry=s * .62) for s in (-1, 1)]; b.obj('neige_toit', bevel=.04)
    st = straw(34, .16)
    for i, x in enumerate((-.36, .32)): R.seed(30 + i); J[f'paille{i}'] = [scatter(st, [(cx + x + R.uniform(-.32, .32), cy + R.uniform(-.48, .42), .11 + R.random() * .12, R.uniform(.8, 1.3)) for _ in range(300)], tilt=.35)]
    oe = egg('oie', (.84, .81, .72)); J['oeuf0'] = [pose(oe, 'o', (cx - .22, cy - .28, .24), 0, 3.0, (1.35, .2, .4))]; J['oeuf1'] = [pose(oe, 'o', (cx + .30, cy - .24, .24), 0, 3.0, (1.4, -.3, 1.4))]
    ml2 = bois(); b = M(); ax, ay = .62, -1.02; b.box((ax, ay, .05), (1.15, .34, .03), ml2)      # auge à grain
    for s in (-1, 1): b.box((ax, ay + s * .18, .12), (1.15, .03, .17), ml2, rx=-s * .25); b.box((ax + s * .575, ay, .11), (.03, .42, .19), ml2)
    b.obj('auge', bevel=.004); g = mat('grain', (.72, .45, .12), .6, (.85, .6, .2), 60)
    for n in range(3):
        q = M(); R.seed(8)
        for i in range(260 + 160 * n): q.ball((ax + R.uniform(-.53, .53), ay + R.uniform(-.13, .13), .075 + n * .028 + R.random() * .02), .015, g, 7, (1.3, 1, .8))
        J[f'grain{n + 1}'] = [q.obj('grains')]
    B = (-2.05, -1.02, .02); q = M(); q.lathe([(.001, 0), (.27, 0), (.29, .16), (.305, .17), (.29, .172), (.26, .03), (.001, .03)], zinc(), 44); q.obj('bassine', B)
    for n, h, c, ru in (('propre', .135, (.03, .10, .12), .03), ('sale', .10, (.085, .065, .025), .25)): q = M(); q.lathe([(.001, h), (.27, h)], mat('eau_' + n, c, ru, spec=1, coat=1), 40); J[n] = [q.obj('eau_' + n, B)]
    # plumes tombées dans l'herbe
    pl = mat('plume_oie', (.80, .79, .74), .7, (.90, .89, .85), 20)
    for i, (x, y, a) in enumerate(((-.75, -.72, .4), (.10, -.52, 2.2), (-1.62, -.38, 1.2), (1.42, -.42, -.5))):
        v = []; n = 14
        for j in range(n + 1): t = j / n; w = .055 * math.sin(math.pi * min(1, .08 + t * .92)) ** .6; z = .05 + .05 * (2 * t - 1) ** 2; v += [(-.20 + .40 * t, -w, z + .012), (-.20 + .40 * t, 0, z), (-.20 + .40 * t, w, z + .012)]
        q = M(); q.raw(v, [(3 * j + e, 3 * j + e + 1, 3 * j + e + 4, 3 * j + e + 3) for j in range(n) for e in (0, 1)], pl, True); q.tube([(-.30, 0, .10), (-.18, 0, .085), (.10, 0, .055)], [.007, .006, .002], mat('rachis', (.72, .66, .52), .5), 6); J[f'plume{i}'] = [q.obj('plume', (x, y, .03), a)]
    for n in range(3):
        J[f'panier{n}'] = [add(panier(), 'panier', (-.72, -1.52, .03), .35, 1.0)] + [pose(oe, 'o', (-.72 + dx, -1.52 + .02, .12), 0, 2.6, (1.35, .3, dx * 9)) for dx in (-.09, .09)[:n]]
    seau_g(J, 'grain', (1.60, -1.05, .03), .5, 1.15); J['arrosoir'] = [add(watering_can(), 'arrosoir', (-1.42, -1.36, .03), .35, .95)]; botte_de_paille(J, -3.05, .55, .2, .85)
    pts = {}
    for i, (loc, a, t, f) in enumerate((((-.55, .30, .035), -.30, 1.75, lambda: goose()), ((.75, .10, .035), 2.95, 1.62, lambda: goose()))):
        J[f'bete{i}'] = [add(f(), 'oie', loc, a, t)]; T = Matrix.Translation(loc) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(t, 4); L = lambda x, z, y=0: tuple(T @ V((x, y, z)))
        pts.update({f'cou0-{i}': L(.17, .40), f'cou1-{i}': L(.25, .80), f'tete0-{i}': L(.255, .77), f'tete1-{i}': L(.39, .775), f'queue0-{i}': L(-.28, .37), f'queue1-{i}': L(-.45, .43), f'corps-{i}': L(-.03, .31), f'bec-{i}': L(.39, .78)})
    camera((-.10, -5.3, 2.35), (-.05, .15, .42), 34.5)
    pts.update(auge=(ax, ay, .14), bassine=(B[0], B[1], .14), botte=(-3.05, .45, .52), nid0=(cx - .36, cy - .1, .2), nid1=(cx + .32, cy - .1, .2), panier=(-.72, -1.52, .22), seau=(1.6, -1.05, .3), etang=(2.2, 1.0, -.1), oeuf0=(cx - .22, cy - .28, .24), oeuf1=(cx + .30, cy - .24, .24), **{f'plume{i}': (x, y, .06) for i, (x, y) in enumerate(((-.75, -.72), (.10, -.52), (-1.62, -.38), (1.42, -.42)))})
    decouper('oies' + ('' if k == 'ete' else '-' + k), J, [(f'bete{i}', (f'bete{i}',), (.03, .05, .03, .03)) for i in range(2)] + [(n,) for n in ('paille0', 'paille1', 'oeuf0', 'oeuf1', 'grain1', 'grain2', 'grain3', 'propre', 'sale', 'plume0', 'plume1', 'plume2', 'plume3', 'panier0', 'panier1', 'panier2', 'grain', 'arrosoir', 'ballot')], pts,
        ['bete0', 'bete1', 'paille0', 'oeuf0', 'oeuf1', 'grain2', 'sale', 'plume0', 'plume1', 'plume2', 'plume3', 'panier1', 'grain', 'arrosoir', 'ballot'], ('ballot',))

if __name__ == '__main__':
    for q in QUOI or ['poney', 'chevre', 'lapins', 'oies']: n, _, k = q.partition('@'); globals()[n](k or 'ete')
