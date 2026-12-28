"""Les nouveaux lieux : moulin, cuisine, fromagerie, marché, verger, rucher, serre, hangar, atelier mécanique, et la route des livraisons.
Usage : python jeu_lieux.py <dossier des rendus> [largeur] [échantillons] [lieux] [découpes]      (verger@hiver : décor d'une autre saison)
Une largeur sous 1000 donne une image d'essai complète. Écrit lieu-<nom>.json : place de chaque découpe et des points utiles."""
from decoupe import *
CAM_T = ((0, -3.75, 1.95), (0, .12, .30), 38)      # vue commune des plans de travail : dessus de table à z = 0

def piece(mur, fen=(-1.35, 1.15, 1.0, 1.05), jour='ete', c=None, y=1.3, sun=(36, -38, 4.6, .42, (1, .90, .76)), l=5.2, prof=1.35):
    """Une pièce : mur du fond avec une fenêtre, plan de travail en bois."""
    light(*sun); mur_perce(-3.4, 3.4, -1.1, 3.0, fen, y, mur, .12); fenetre_jour(*fen, y=y - .03); dehors(jour, 7, -1.6); table(l, prof + 1.75, -.85, 10, c); lampe((.6, -3.4, 3.2), 62, 3.4); camera(*CAM_T)
def disque(m, r, z, sy=1.): b = M(); b.lathe([(.001, z), (r, z)], m, 40, Matrix.Diagonal((1, sy, 1, 1))); return b.mesh('surface')
def tas(m, r, h, n=0, tag='tas', grain=.014):
    """Petit tas arrondi, avec des grains si n > 0."""
    b = M(); b.lathe([(.001, h), (r * .35, h * .93), (r * .7, h * .55), (r, 0)], m, 30)
    for i in range(n): a = R.uniform(0, 6.283); q = r * math.sqrt(R.random()); b.ball((math.cos(a) * q, math.sin(a) * q, h * (1 - (q / r) ** 1.7) + .004), grain, m, 7, (1.35, 1, .8))
    return b.mesh(tag)
GRAIN = lambda: mat('grain', (.72, .45, .12), .6, (.85, .6, .2), 60)
def pelle_a_main(contenu=None):
    """Petite pelle de cuisine en bois, creuse, manche vers +X."""
    b = M(); m = bois('pelle_b', (.50, .31, .16), (.62, .42, .23)); v = []; n = 12
    for i in range(n + 1):
        x = -.17 + .17 * i / n
        for j in range(9): a = math.pi * (j / 8); v.append((x, -.065 * math.cos(a), .055 - .055 * math.sin(a) * (1 if i < n else .2)))
    b.raw(v, [(i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9) for i in range(n) for j in range(8)], m, True); b.raw([(x * .985, y * .93, z + .007) for x, y, z in v], [(i * 9 + j + 9, i * 9 + j + 10, i * 9 + j + 1, i * 9 + j) for i in range(n) for j in range(8)], m, True)
    b.tube([(-.005, 0, .03), (.06, 0, .035), (.17, 0, .055)], [.020, .017, .019], m, 12)
    if contenu: b.raw([(-.155, -.052, .05), (-.02, -.055, .05), (-.02, .055, .05), (-.155, .052, .05), (-.09, 0, .095)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], contenu, True)
    return b.mesh('pelle_a_main')

# ================================================================ moulin
def moulin(k):
    depart(-.72); J = {}; pm = pierre('pierre_moulin', (.42, .38, .32), (.58, .53, .45)); pou = mat('poutre', (.20, .115, .06), .8, (.30, .19, .10), 5, .6, 30); ch = bois('chene', (.34, .20, .095), (.48, .30, .15))
    light(38, -42, 5.2, .42, (1, .88, .72)); mur_perce(-4, 4, 0, 4, (-1.75, 1.95, .95, 1.15), 1.75, pm, .16); fenetre_jour(-1.75, 1.95, .95, 1.15, 1.72); dehors('ete', 8, -.8)
    b = M()
    for i in range(14): b.box((-3.9 + i * .6, .3, -.03), (.585, 4.4, .06), ch)
    b.obj('plancher', bevel=.006); b = M(); b.box((0, 1.62, 3.0), (8, .2, .22), pou)
    for x in (-2.75, 2.75): b.box((x, 1.62, 1.5), (.2, .2, 3), pou)
    b.obj('charpente', bevel=.01)
    # la meule sur son bâti, la trémie au-dessus
    b = M(); my = .55
    for sx in (-1, 1):
        for sy in (-1, 1): b.box((sx * .62, my + sy * .52, .28), (.14, .14, .56), pou)
    b.box((0, my, .56), (1.62, 1.35, .10), ch); b.obj('bati', bevel=.012); gr = mat('meule', (.40, .37, .32), .92, (.55, .51, .45), 9, .9, 30); b = M(); b.lathe([(.001, .61), (.60, .61), (.61, .63), (.61, .80), (.60, .82), (.001, .82)], gr, 60, Matrix.Translation((0, my, 0))); b.lathe([(.001, .84), (.56, .84), (.575, .86), (.575, 1.00), (.55, 1.02), (.10, 1.02), (.08, .98), (.001, .98)], gr, 60, Matrix.Translation((0, my, 0)))
    fe = fonte()
    for z in (.70, .93): b.lathe([(.612 if z < .8 else .578, z - .025), (.620 if z < .8 else .586, z - .02), (.620 if z < .8 else .586, z + .02), (.612 if z < .8 else .578, z + .025)], fe, 60, Matrix.Translation((0, my, 0)))
    b.obj('meules'); b = M(); T0, T1, TZ0, TZ1 = .13, .44, 1.10, 1.58      # trémie : quatre planches en pente
    q = lambda r, z: [(-r, my - r, z), (r, my - r, z), (r, my + r, z), (-r, my + r, z)]; v = q(T0, TZ0) + q(T1, TZ1) + q(T0 * .85, TZ0 + .01) + q(T1 * .93, TZ1)
    b.raw(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (9, 8, 12, 13), (10, 9, 13, 14), (11, 10, 14, 15), (8, 11, 15, 12), (4, 5, 13, 12), (5, 6, 14, 13), (6, 7, 15, 14), (7, 4, 12, 15)], ch)
    for s in (-1, 1): b.box((s * .50, my, .98 + .16), (.07, .07, .90), pou); b.box((s * .47, my, 1.50), (.10, .60, .06), pou)
    b.obj('tremie', bevel=.004); g = GRAIN()
    for n in range(3):
        z = TZ0 + (TZ1 - TZ0) * (.45, .68, .90)[n]; r = (T0 + (T1 - T0) * (z - TZ0) / (TZ1 - TZ0)) * .90; q2 = M(); R.seed(4); q2.box((0, my, z), (2 * r, 2 * r, .01), g)
        for i in range(500): q2.ball((R.uniform(-r, r), my + R.uniform(-r, r), z + .01 + R.random() * .02), .017, g, 7, (1.35, 1, .8))
        J[f'ble{n + 1}'] = [q2.obj('ble')]
    # la goulotte et le bac à farine
    b = M(); b.box((0, my - .70, .66), (.22, .28, .02), ch, rx=.55)
    for s in (-1, 1): b.box((s * .11, my - .70, .69), (.02, .28, .09), ch, rx=.55)
    BX = (0, -.52); b.box((BX[0], BX[1], .03), (.86, .60, .05), ch)
    for s in (-1, 1): b.box((BX[0], BX[1] + s * .30, .19), (.90, .035, .36), ch); b.box((BX[0] + s * .435, BX[1], .19), (.035, .60, .36), ch)
    b.obj('bac', bevel=.006); fa = farine()
    for n in range(3):
        h = (.10, .19, .28)[n]; o = grid(.83, .56, .03, lambda x, y: h - .03 + .09 * math.exp(-((x / .26) ** 2 + ((y - .06) / .2) ** 2)) + .008 * N(V((x * 9, y * 9, n))), fa, (BX[0], BX[1], 0), 'farine'); J[f'farine{n + 1}'] = [o]
    b = M(); b.raw([(-.05, my - .80, .64), (.05, my - .80, .64), (.07, BX[1] + .08, .20), (-.07, BX[1] + .08, .20)], [(0, 1, 2, 3)], mat('chute', (.90, .87, .79), 1, trans=.3)); J['chute'] = [b.obj('chute')]
    # la roue à manivelle, à droite, reliée à la meule par un arbre
    b = M(); WX = (1.30, .10, .98); b.tube([(.55, my, .93), (1.22, my, .98), (1.30, my, .98)], .032, fe, 12); b.tube([(1.30, my, .98), (1.30, WX[1], .98)], .032, fe, 12); b.box((1.30, .48, .50), (.14, .14, 1.0), pou); b.box((1.30, .48, .05), (.44, .44, .08), pou); b.obj('arbre', bevel=.006)
    manivelles(J, WX, .33, 8, None, .42)
    # sacs de blé à gauche ; sac vide à droite, qui se remplit
    for i, (x, y, a, t) in enumerate(((-1.55, .55, .2, 1.12), (-2.05, .15, 1.1, 1.05), (-1.32, -.05, 2.2, 1.0))): J[f'sac{i}'] = [add(sac(1, True, g), 'sac', (x, y, 0), a, t)]
    SX = (1.42, -.78, 0); jb = ('lin', (.70, .62, .46), (.82, .75, .60))
    for n in range(4): J[f'plein{n}'] = [add(sac((.30, .55, .80, 1.0)[n], True, fa if n else None, 'lin' if toile_(*jb) else ''), 'sac', SX, .3, 1.0)]
    J['ferme'] = [add(sac(1.0, False, None, 'lin'), 'sac', SX, .3, 1.0)]
    J['pelle'] = [pose(pelle_a_main(), 'pelle', (-.72, -.98, .03), 2.6, 2.1)]
    camera((0, -4.9, 2.25), (0, .30, .78), 37)
    pts = dict(tremie=(0, my, 1.52), bac=(BX[0], BX[1], .25), roue=WX, sac=(SX[0], SX[1], .62), meule=(0, my, 1.02), chute0=(0, my - .82, .64), chute1=(0, BX[1] + .05, .25), pelle=(-.72, -.98, .06), **{f's{i}': (x, y, .78) for i, (x, y) in enumerate(((-1.55, .55), (-2.05, .15), (-1.32, -.05)))}, roue_r=(WX[0] + .42, WX[1], WX[2]))
    decouper('moulin', J, [(f'ble{n}',) for n in (1, 2, 3)] + [(f'farine{n}',) for n in (1, 2, 3)] + [('chute',), ('ferme',), ('pelle',)] + [(f'tour{i}',) for i in range(8)] + [(f'sac{i}',) for i in range(3)] + [(f'plein{i}',) for i in range(4)], pts, ['ble2', 'farine2', 'chute', 'pelle', 'tour1', 'sac0', 'sac1', 'sac2', 'plein1'], ())

# ================================================================ cuisine
def cuisine(k):
    depart(-.80); J = {}; chaux = mat('chaux', (.66, .60, .50), .9, (.78, .72, .62), 2.5, .4, 18); piece(chaux, (-1.62, 1.22, .92, .95)); bq = [mat(f'brique{i}', c, .85, tuple(v * 1.25 for v in c), 12, .5, 40) for i, c in enumerate(((.42, .15, .08), (.50, .20, .11), (.36, .13, .075)))]; jo = mat('joint', (.55, .50, .43), .95, bump=.4, bscale=40); fe = fonte()
    # four à pain dans le mur, à droite
    OX, OZ, r = 1.18, .62, .44; b = M(); briques(b, .42, 1.98, .02, 1.72, 1.16, bq, jo); o = b.obj('four_mur'); noir = mat('suie', (.012, .010, .009), .95)
    b = M(); n = 22; arc = [(OX - r, .32)] + [(OX + r * math.cos(math.pi - math.pi * i / n), .32 + .34 + (r * .9) * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(OX + r, .32)]; m_ = len(arc)
    b.raw([(x, 1.075, z) for x, z in arc], [tuple(range(m_))], noir); b.box((OX, 1.03, .30), (1.12, .26, .055), pierre()); br = mat('braise', (.9, .22, .03), .6); p = br.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = (1, .30, .05, 1); p.inputs['Emission Strength'].default_value = 5
    R.seed(3)
    for i in range(26): b.ball((OX + R.uniform(-.34, .34), 1.06, .345 + R.random() * .05), R.uniform(.022, .04), br if i % 3 else noir, 8, (1.3, .4, .8))
    b.obj('four'); b = M()
    for i in range(15): a = math.pi * (i + .5) / 15; b.box((OX + (r + .055) * math.cos(a), 1.06, .66 + (r * .9 + .055) * math.sin(a)), (.115, .09, .078), bq[i % 3], ry=-(a - 0)); 
    b.obj('arche', bevel=.004)
    # cuisinière et marmite, à gauche sur le plan
    MX, MY = -1.28, .32; b = M(); b.box((MX, MY, .07), (.74, .58, .14), fe); b.lathe([(.001, .15), (.25, .15), (.26, .165), (.001, .165)], mat('plaque', (.05, .05, .052), .4, metal=.7), 40, Matrix.Translation((MX, MY, 0)))
    for i in range(4): b.lathe([(.001, 0), (.024, 0), (.024, .025), (.001, .03)], mat('bouton', (.62, .10, .06), .4, coat=.3), 16, Matrix.Translation((MX - .24 + i * .16, MY - .30, .08)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    b.obj('cuisiniere', bevel=.01); em = mat('marmite', (.10, .22, .33), .25, (.13, .27, .40), 3, coat=.6); b = M(); T = Matrix.Translation((MX, MY, .165)); b.lathe([(.001, 0), (.22, 0), (.245, .025), (.255, .24), (.268, .25), (.262, .262), (.240, .25), (.228, .04), (.001, .025)], em, 56, T)
    for s in (-1, 1): b.tube(curve([(MX + s * .25, MY - .07, .36), (MX + s * .325, MY - .05, .365), (MX + s * .325, MY + .05, .365), (MX + s * .25, MY + .07, .36)]), .014, em, 10)
    b.obj('marmite'); bouillon = mat('bouillon', (.62, .32, .08), .15, (.72, .42, .12), 5, coat=.5); J['eaum'] = [add(disque(eau_(), .235, .33), 'eau', (MX, MY, 0))]; b = M(); b.lathe([(.001, .355), (.237, .355)], bouillon, 40); R.seed(6)
    for i in range(26): a = R.uniform(0, 6.283); q = .20 * math.sqrt(R.random()); b.box((math.cos(a) * q, math.sin(a) * q, .36), (.045, .035, .025), (mat('dé_c', (.85, .27, .03), .5), mat('dé_v', (.25, .45, .08), .5), mat('dé_r', (.66, .06, .03), .4))[i % 3], rz=a)
    J['soupe'] = [b.obj('soupe', (MX, MY, 0))]; b = M(); lo = bois('louche', (.44, .27, .13), (.56, .37, .20)); b.tube([(0, 0, 0), (.10, -.10, .42), (.13, -.13, .52)], [.017, .015, .018], lo, 10); J['louche'] = [b.obj('louche', (MX - .02, MY, .33))]
    # saladier, farine, eau, levain
    BX, BY = -.18, -.12; sal = gres('saladier', (.66, .58, .44), (.76, .69, .55)); add(bol(.33, .22, sal), 'saladier', (BX, BY, 0)); fa = farine(); pa = mat('pate', (.78, .66, .47), .75, (.86, .76, .58), 5, .12, 12, sss=.15); cr = mat('croute', (.42, .18, .05), .7, (.68, .38, .13), 4, .5, 22)
    J['b-farine'] = [add(tas(fa, .24, .11), 'f', (BX, BY, .06))]; J['b-eau'] = [add(tas(fa, .24, .10), 'f', (BX, BY, .06)), add(disque(eau_(), .14, .155), 'e', (BX, BY, 0))]
    b = M(); R.seed(9)
    for i in range(22): a = R.uniform(0, 6.283); q = .17 * math.sqrt(R.random()); b.ball((math.cos(a) * q, math.sin(a) * q, .11 + R.random() * .05), R.uniform(.05, .085), pa, 14, (1.2, 1, .7))
    J['b-pate'] = [b.obj('pate', (BX, BY, 0))]
    def miche(m, t=1., grigne=False):
        b = M(); b.ball((0, 0, .085), .17, m, 44, (1.15, .95, .58))
        if grigne:
            for s in (-1, 0, 1): b.tube(curve([(s * .085 - .03, -.105, .128), (s * .085, 0, .181 if not s else .170), (s * .085 + .03, .105, .128)]), .0085, mat('grigne', (.84, .70, .46), .8), 8)
        return b.mesh('miche')
    PX, PY = .55, -.18; b = M(); b.box((PX, PY, .018), (.66, .46, .036), bois('planche_p', (.55, .36, .19), (.68, .47, .27))); b.obj('planche', bevel=.01)
    J['boule0'] = [pose(miche(pa), 'p', (PX - .02, PY, .03), .3, (1.1, .9, .75))]; J['boule1'] = [pose(miche(pa), 'p', (PX, PY, .03), .1, (.95, 1.1, .85))]; J['boule2'] = [pose(miche(pa, 1, True), 'p', (PX, PY, .03), 0, (1.05, 1.0, 1.0))]
    FO = (OX, .98, .33); J['four0'] = [pose(miche(pa, 1, True), 'p', FO, 0, .92)]; J['four1'] = [pose(miche(cr, 1, True), 'p', FO, 0, (1.0, 1.0, 1.15))]; J['pain'] = [pose(miche(cr, 1, True), 'p', (PX, PY, .03), 0, (1.12, 1.05, 1.22))]
    J['pot-farine'] = [add(sac(.35, True, fa, 'lin') if toile_('lin', (.70, .62, .46), (.82, .75, .60)) else None, 's', (-.62, .38, 0), .2, .82)]
    J['cruche'] = [add(cruche(eau_()), 'c', (.18, .42, 0), -.5, .98)]; b = M(); J['levain'] = [add(bocal(mat('levain', (.80, .72, .56), .9, (.88, .82, .68), 20, .5, 60), .07, .15, None, .8), 'l', (.52, .40, 0))]
    # légumes de la soupe dans une cagette, bols pour servir
    CX, CY = -.98, -.42; add(cagette(.72, .34, .17), 'cagette', (CX, CY, 0)); bs = bol(.13, .085, gres('bolserv', (.62, .30, .16), (.72, .40, .24))); add(bs, 'bol', (1.12, -.20, .0)); add(bs, 'bol', (1.42, -.02, .0)); add(bs, 'bol', (1.47, -.36, .0))
    for i, (x, y) in enumerate(((1.12, -.20), (1.42, -.02), (1.47, -.36))): J[f'servi{i}'] = [add(disque(bouillon, .118, .070), 's', (x, y, 0))]
    b = etagere(1.05, None, 1.42); b.obj('etagere', (-.45, 1.08, 0)); add(bocal(GRAIN(), .07, .17, mat('liege', (.45, .30, .18), .9)), 'b', (-.80, 1.06, 1.445)); add(bocal(mat('lentille', (.30, .14, .05), .7, (.42, .22, .09), 60), .07, .15, mat('liege', (.45, .30, .18), .9)), 'b', (-.60, 1.06, 1.445)); add(bol(.12, .08, em), 'b', (-.30, 1.05, 1.445))
    camera(*CAM_T); pts = dict(bol=(BX, BY, .20), planche=(PX, PY, .08), four=FO, marmite=(MX, MY, .42), farine=(-.62, .38, .34), cruche=(.18, .42, .36), levain=(.52, .40, .12), cagette=(CX, CY, .12), **{f'leg{i}': (CX - .27 + .18 * i, CY - .02, .13) for i in range(4)}, **{f'bol{i}': (x, y, .08) for i, (x, y) in enumerate(((1.12, -.20), (1.42, -.02), (1.47, -.36)))}, louche=(MX + .09, MY - .13, .82), remous=(MX, MY, .36))
    decouper('cuisine', J, [(n,) for n in J], pts, ['eaum', 'louche', 'b-farine', 'boule2', 'four1', 'pot-farine', 'cruche', 'levain', 'servi0'], ())

# ================================================================ fromagerie
def fromagerie(k):
    depart(-.80); J = {}; piece(pierre('pierre_f', (.44, .43, .40), (.60, .58, .54)), (1.55, 1.22, .85, .9)); cu = cuivre(); ch = bois('chene', (.34, .20, .095), (.48, .30, .15)); lait = mat('lait', (.88, .86, .80), .25, sss=.3); fe = fonte(); beurre = mat('beurre', (.92, .74, .32), .45, (.95, .80, .42), 6, .1, 30, sss=.2); frais = mat('caille', (.90, .88, .82), .6, (.94, .93, .88), 9, .3, 30, sss=.2)
    # bidon de lait
    q = M(); q.lathe([(.001, 0), (.17, 0), (.18, .02), (.18, .40), (.17, .45), (.12, .53), (.12, .60), (.14, .62), (.13, .625), (.108, .60), (.108, .53), (.15, .44), (.16, .03), (.001, .02)], zinc(), 40)
    for s in (-1, 1): q.tube([(s * .175, 0, .43), (s * .24, 0, .47), (s * .23, 0, .55), (s * .13, 0, .57)], .011, zinc(), 8)
    q.obj('bidon', (-1.72, .34, 0), .3); add(disque(lait, .11, .56), 'l', (-1.72, .34, 0)); pot = mat('email_p', (.80, .80, .76), .25, coat=.5); J['pot'] = [add(cruche(lait, pot), 'pot', (-1.36, -.22, 0), .5, .92)]
    # baratte à manivelle : bocal de verre, couvercle et mécanisme
    BX, BY = -.72, .22; v = mat('verre', (.80, .86, .86), .05, spec=1, coat=1); v.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1; v.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.10; b = M(); b.lathe([(.001, 0), (.19, 0), (.205, .02), (.205, .40), (.17, .47), (.17, .50), (.165, .50)], v, 48); J['bocal'] = [b.obj('baratte', (BX, BY, 0))]; J['bocal'][0].visible_shadow = False; add(disque(blanc(), .186, .012), 'fond', (BX, BY, 0))
    b = M(); ro = mat('laque_r', (.50, .05, .035), .35, coat=.5); b.lathe([(.001, .53), (.175, .53), (.18, .50), (.18, .47)], ro, 48); b.box((0, 0, .60), (.10, .16, .15), ro); b.tube([(0, 0, .55), (0, 0, .08)], .012, fe, 8); b.lathe([(.001, .08), (.012, .08)], fe, 8); b.box((0, 0, .17), (.27, .02, .12), ch); b.obj('mecanisme', (BX, BY, 0), .15, bevel=.004)
    manivelles(J, (BX, BY - .10, .62), .22, 8, ro)
    for n in (1, 2): J[f'creme{n}'] = [add(bpy_cyl(lait, .198, .02, .15 * n + .02), 'c', (BX, BY, 0))]
    b = M(); b.lathe([(.001, .02), (.198, .02), (.198, .20), (.001, .20)], mat('babeurre', (.80, .78, .70), .2, sss=.2), 40); R.seed(4)
    for i in range(24): a = R.uniform(0, 6.283); r = .13 * math.sqrt(R.random()); b.ball((math.cos(a) * r, math.sin(a) * r, .20 + R.random() * .06), R.uniform(.03, .055), beurre, 12)
    J['grumeaux'] = [b.obj('g', (BX, BY, 0))]
    # planche, motte et moule à beurre
    PX, PY = -.42, -.40; b = M(); b.box((PX, PY, .015), (.52, .34, .03), bois('planche_p', (.55, .36, .19), (.68, .47, .27))); b.obj('planche', bevel=.008); b = M(); R.seed(8)
    for i in range(9): b.ball((R.uniform(-.07, .07), R.uniform(-.05, .05), .05 + R.random() * .05), R.uniform(.05, .07), beurre, 14)
    J['motte'] = [b.obj('motte', (PX, PY, .03))]; b = M(); b.box((0, 0, .055), (.27, .15, .11), beurre)
    for i in range(5): b.box((-.10 + i * .05, 0, .112), (.022, .13, .010), beurre)
    J['plaque'] = [b.obj('plaque', (PX, PY, .03), .05, bevel=.010)]
    # chaudron de cuivre sur trépied
    KX, KY = .28, .30; b = M(); T = Matrix.Translation((KX, KY, .10)); b.lathe([(.001, 0), (.16, .01), (.26, .07), (.30, .18), (.30, .29), (.325, .30), (.325, .312), (.292, .305), (.288, .18), (.24, .08), (.001, .03)], cu, 60, T)
    for a in range(3): t = a * 2.094 + .5; b.tube([(KX + .20 * math.cos(t), KY + .20 * math.sin(t), .14), (KX + .27 * math.cos(t), KY + .27 * math.sin(t), 0)], .016, fe, 8)
    b.tube([(KX + .31 * math.cos(math.pi * i / 16), KY + .02, .40 + .30 * math.sin(math.pi * i / 16)) for i in range(17)], .012, fe, 8); b.obj('chaudron')
    for n in (1, 2): J[f'lait{n}'] = [add(disque(lait, (.27, .287)[n - 1], (.24, .335)[n - 1]), 'l', (KX, KY, 0))]
    b = M(); b.lathe([(.001, .335), (.287, .335)], mat('petitlait', (.78, .78, .58), .12, coat=.5), 40); R.seed(5)
    for i in range(46): a = R.uniform(0, 6.283); r = .23 * math.sqrt(R.random()); b.box((math.cos(a) * r, math.sin(a) * r, .34), (R.uniform(.04, .07), R.uniform(.03, .06), .03), frais, rz=a)
    J['caille'] = [b.obj('caille', (KX, KY, 0), bevel=.006)]; b = M(); lo = bois('louche', (.44, .27, .13), (.56, .37, .20)); b.tube([(0, 0, 0), (.10, -.10, .38), (.13, -.13, .47)], [.018, .016, .019], lo, 10); J['cuillere'] = [b.obj('cuillere', (KX - .02, KY, .32))]
    b = M(); b.lathe([(.001, 0), (.035, 0), (.037, .09), (.016, .12), (.016, .15), (.001, .152)], mat('flacon', (.20, .10, .04), .1, coat=.8), 24); b.box((0, -.0365, .05), (.045, .004, .05), mat('papier', (.86, .82, .70), .7)); J['presure'] = [b.obj('presure', (.82, .42, 0), .2, 1.5)]
    # trois moules percés sur un égouttoir
    b = M(); EX = (.72, 1.08, 1.44); EY = -.30
    for i in range(9): b.box((1.08, EY - .20 + i * .05, .035), (1.16, .022, .02), ch)
    for s in (-1, 1): b.box((1.08 + s * .54, EY, .015), (.04, .46, .03), ch)
    b.obj('egouttoir', bevel=.003); mo = M(); mo.lathe([(.001, 0), (.125, 0), (.138, .15), (.146, .155), (.140, .16), (.128, .15), (.116, .012), (.001, .012)], pot, 44)
    for z in (.04, .075, .11):
        for i in range(18): a = i * .349 + z * 5; r = .1265 + z * .085; mo.ball((r * math.cos(a), r * math.sin(a), z), .0075, mat('trou', (.03, .03, .03), .9), 8)
    mo = mo.mesh('moule'); from_ = M(); cro = mat('croute_f', (.86, .80, .62), .85, (.92, .88, .74), 14, .5, 50); from_.lathe([(.001, 0), (.112, 0), (.122, .02), (.122, .085), (.110, .10), (.001, .102)], cro, 44); from_ = from_.mesh('fromage')
    for i, x in enumerate(EX): J[f'moule{i}'] = [add(mo, 'moule', (x, EY, .045), i)]; b = M(); b.lathe([(.001, .165), (.06, .160), (.128, .145)], frais, 36); J[f'rempli{i}'] = [b.obj('c', (x, EY, .045))]; J[f'fromage{i}'] = [add(from_, 'f', (x, EY, .045), i, 1.08)]
    b = M(); b.lathe([(.001, 0), (.09, 0), (.10, .07), (.092, .072), (.082, .02), (.001, .02)], bois('sel_b', (.50, .30, .15), (.60, .40, .22)), 30); b.lathe([(.001, .062), (.05, .058), (.088, .045)], mat('sel', (.90, .90, .88), .8, bump=.6, bscale=90), 30); J['sel'] = [b.obj('sel', (1.62, .22, 0), 0, 1.25)]
    b = etagere(2.3, None, .80); b.box((0, 0, 1.30), (2.3, .30, .045), bois('etagere')); b.obj('etagere', (-.45, 1.06, 0)); affine = M(); aff = mat('croute_v', (.70, .50, .24), .85, (.82, .64, .36), 10, .6, 40); affine.lathe([(.001, 0), (.128, 0), (.14, .02), (.14, .09), (.125, .11), (.001, .112)], aff, 40); affine = affine.mesh('affine')
    for i, (x, z) in enumerate(((-1.40, .825), (-1.10, .825), (-1.10, .938), (-1.30, 1.325), (-.98, 1.325), (-.66, 1.325), (.35, 1.325))): add(affine if i % 3 else from_, 'f', (x, 1.04, z), i)
    RX = (-.62, -.30, .02)
    for i, x in enumerate(RX): J[f'range{i}'] = [add(from_, 'f', (x, 1.02, .825), i, 1.08)]
    camera(*CAM_T); pts = dict(baratte=(BX, BY, .52), roue=(BX, BY - .10, .62), roue_r=(BX + .22, BY - .10, .62), planche=(PX, PY, .08), chaudron=(KX, KY, .40), remous=(KX, KY, .36), pot=(-1.36, -.22, .30), presure=(.82, .42, .16), sel=(1.62, .22, .10), cuillere=(KX + .09, KY - .12, .72), **{f'moule{i}': (x, EY, .20) for i, x in enumerate(EX)}, **{f'range{i}': (x, 1.0, .90) for i, x in enumerate(RX)})
    decouper('fromagerie', J, [(n, [n, 'bocal'] if n in ('creme1', 'creme2', 'grumeaux') else [n]) for n in J if n != 'bocal'], pts, ['bocal', 'pot', 'tour1', 'creme2', 'motte', 'caille', 'cuillere', 'presure', 'moule0', 'moule1', 'moule2', 'rempli0', 'sel', 'range0'], ('bocal',))
def bpy_cyl(m, r, z0, z1): b = M(); b.lathe([(.001, z0), (r, z0), (r, z1), (.001, z1)], m, 40); return b.mesh('cyl')

if __name__ == '__main__':
    import jeu_lieux2 as L2
    TOUS = dict(moulin=moulin, cuisine=cuisine, fromagerie=fromagerie, **{n: getattr(L2, n) for n in L2.LIEUX})
    for q in QUOI or TOUS: n, _, k = q.partition('@'); TOUS[n](k or 'ete')
