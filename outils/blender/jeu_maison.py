"""La pièce à vivre de la maison : la version dessinée de l'onglet « La maison » (js/maison.js).
Usage : python3 preparer_maison.py textures /tmp/tex ; python jeu_maison.py <dossier> [largeur] [échantillons] ; python3 preparer_maison.py <dossier>
La vitre est transparente : le jeu met derrière la ferme de la saison en cours. Écrit maison.png et maison.json (place des objets, en fraction de l'image)."""
from decoupe import *
from jeu_enquetes import chapeau
T = os.environ.get('TEX', '/tmp/tex'); J = {}
def image_sur(nom, l, h, loc, rx=0., rz=0., brut=.55):
    """Un rectangle portant une image, face vers -Y quand rx = 0. loc : milieu du bas."""
    me = bpy.data.meshes.new(nom); me.from_pydata([(-l / 2, 0, 0), (l / 2, 0, 0), (l / 2, 0, h), (-l / 2, 0, h)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{T}/{nom}.png', check_existing=True); nt.links.new(t.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = brut
    me.materials.append(m); o = add(me, nom, loc); o.rotation_euler = (rx, 0, rz); return o
def lettre(c, loc, t, m, rx=math.pi / 2, rz=0):
    cu = bpy.data.curves.new('l' + c, 'FONT'); cu.body = c; cu.size = t; cu.extrude = .004; cu.align_x = cu.align_y = 'CENTER'; cu.offset = .004; cu.materials.append(m); o = add(cu, 'lettre', loc); o.rotation_euler = (rx, 0, rz); return o
def livre(b, x, y, z, e, h, p, m, page, a=0.):
    b.box((x, y, z + h / 2), (e, p, h), m, ry=a); b.box((x, y - .004, z + h / 2), (e - .012, p, h - .014), page, ry=a)

s = depart(-.45); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
ch = bois('chene', (.33, .19, .09), (.48, .30, .15)); cl = bois('clair', (.52, .36, .20), (.66, .48, .29)); bl = mat('peint', (.80, .77, .69), .5, (.86, .83, .76), 5, .1, 20)
mur = mat('chaux_m', (.70, .60, .46), .9, (.80, .71, .57), 2.2, .3, 18); bas = mat('lambris', (.21, .33, .31), .6, (.27, .40, .37), 4, .25, 26); po = mat('poutre', (.20, .115, .06), .8, (.30, .19, .10), 5, .6, 30); fe = fonte()
light(34, -32, 4.2, .55, (1, .90, .76)); Y = 2.0; FEN = (-.30, 1.72, 1.15, 1.12); mur_perce(-4.2, 4.2, .9, 3.3, FEN, Y + .06, mur, .12); fenetre_jour(*FEN, y=Y)
b = M()
for i in range(44): b.box((-4.1 + i * .19, Y - .01, .47), (.18, .03, .94), bas)
b.box((0, Y + .04, .47), (8.4, .05, .96), po); b.box((0, Y - .03, .955), (8.4, .08, .05), bas); b.box((0, Y - .035, .06), (8.4, .06, .12), bas); b.obj('lambris', bevel=.004)
b = M(); so = [bois(f'sol{i}', c, tuple(v * 1.25 for v in c), 4) for i, c in enumerate(((.30, .17, .085), (.34, .20, .10), (.27, .15, .075)))]; R.seed(3)
for i in range(46):
    y = -4.6 + i * .15; x = -4.2 - R.random() * 1.4
    while x < 4.2: l = R.uniform(1.2, 2.0); b.box((x + l / 2, y, -.015), (l - .006, .144, .03), so[R.randrange(3)]); x += l
b.obj('plancher', bevel=.002); b = M(); b.box((0, 0, 3.14), (8.4, 9, .05), mur)
for x in (-2.6, -.87, .87, 2.6): b.box((x, 0, 3.02), (.17, 6, .2), po)
b.box((0, Y - .1, 2.98), (8.4, .18, .2), po); b.obj('plafond', bevel=.01)
for sx in (-1, 1): b = M(); b.box((sx * 3.32, 0, 1.6), (.1, 9, 3.4), mur); b.obj('cote')
# rideaux
ri = mat('rideau', (.58, .13, .09), .9, (.70, .20, .14), 30, .3, 80, trans=.15)
for sx in (-1, 1):
    v = []; n = 46; x0 = FEN[0] + sx * (FEN[2] / 2 + .17)
    for j in range(9):
        z = 2.42 - 1.42 * j / 8; r = 1 - .45 * math.sin(math.pi * min(1, j / 6.5)) ** 2
        for i in range(n): u = i / (n - 1) - .5; v.append((x0 + sx * .05 * (1 - r) + u * .34 * r, Y - .12 - .035 * math.sin(u * 42), z))
    b = M(); b.raw(v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(8) for i in range(n - 1)], ri, True); b.obj('rideau')
b = M(); b.tube([(FEN[0] - .95, Y - .12, 2.44), (FEN[0] + .95, Y - .12, 2.44)], .018, fe, 10); [b.ball((FEN[0] + k * .96, Y - .12, 2.44), .035, fe, 12) for k in (-1, 1)]; b.obj('tringle')
# pot de fleurs au bord de la fenêtre
b = M(); b.lathe([(.001, 0), (.06, 0), (.085, .13), (.095, .13), (.095, .155), (.07, .155), (.001, .13)], gres('terrecuite', (.50, .20, .10), (.60, .27, .15)), 24); fl = mat('feuilles_p', (.08, .22, .04), .5, (.16, .36, .08), 5, trans=.3); R.seed(8)
for i in range(60): a = R.uniform(0, 6.3); r = R.uniform(.02, .13); b.ball((math.cos(a) * r, math.sin(a) * r * .6, .17 + R.random() * .13), R.uniform(.014, .026), (fl, fl, mat('fleur_p', (.80, .12, .20), .5))[i % 3], 8)
b.obj('pot', (FEN[0] + .36, Y - .10, FEN[1] - FEN[3] / 2 - .02))
# commode, avec la petite ferme en bois dessus
X, D = -2.18, Y - .30; b = M(); b.box((X, D, .42), (1.02, .46, .80), bl); b.box((X, D - .01, .845), (1.10, .52, .045), cl)
for i in range(3): b.box((X, D - .235, .17 + i * .26), (.92, .02, .23), bl); [b.ball((X + k * .22, D - .26, .17 + i * .26), .020, cuivre(), 10) for k in (-1, 1)]
b.obj('commode', bevel=.008); Z = .87; b = M(); b.box((X, D - .03, Z + .012), (.94, .40, .024), mat('herbe_j', (.16, .34, .07), .8, (.24, .44, .12), 30, .3, 60)); b.obj('socle', bevel=.01)
ro, to = mat('rouge_j', (.52, .05, .03), .45, coat=.3), mat('toit_j', (.16, .22, .30), .5); b = M(); hx, hy, hz, rz_ = .19, .11, .16, .11; q = [(-hx, -hy, 0), (hx, -hy, 0), (hx, hy, 0), (-hx, hy, 0), (-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz), (-hx, 0, hz + rz_), (hx, 0, hz + rz_)]
b.raw(q, [(0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 9, 5), (3, 0, 4, 8, 7)], ro); [b.box((0, k * .068, hz + .062), (.43, .175, .016), to, rx=-k * .785) for k in (-1, 1)]; b.box((0, -hy - .004, .06), (.11, .012, .12), bl); b.tube([(-.05, -hy - .012, .005), (.05, -hy - .012, .115)], .006, ro, 6); b.tube([(.05, -hy - .012, .005), (-.05, -hy - .012, .115)], .006, ro, 6); b.lathe([(.001, 0), (.045, 0), (.045, .25), (.03, .28), (.001, .295)], zinc(), 20, Matrix.Translation((.27, .03, 0))); b.obj('grange_j', (X - .16, D + .02, Z + .024), .12)
b = M(); R.seed(5)
for x, y, h in ((.34, .09, .25), (.41, -.03, .18), (-.42, .10, .22)): b.tube([(x, y, 0), (x, y, h * .5)], .012, po, 6); [b.ball((x + R.uniform(-.03, .03), y + R.uniform(-.03, .03), h * .62 + R.uniform(-.03, .05)), .05, fl, 12) for _ in range(6)]
for i in range(7): b.box((.10 + i * .055, -.15, .035), (.012, .010, .07), bl)
for zz in (.025, .052): b.box((.265, -.15, zz), (.36, .008, .010), bl)
b.obj('decor_j', (X, D - .03, Z + .024)); [image_sur('photo-vache', .001, .001, (0, 50, 0))]
# miroir ovale
b = M(); MI = (X, Y - .03, 1.74); E = [(.27 * math.cos(t), .36 * math.sin(t)) for t in [6.2832 * i / 48 for i in range(49)]]; b.tube([(x, 0, z) for x, z in E], .030, mat('dore', (.50, .33, .10), .35, (.62, .43, .16), 20, metal=.8), 12); b.raw([(x * .97, .012, z * .97) for x, z in E[:-1]], [tuple(range(48))], mat('glace', (.62, .74, .78), .25)); b.obj('miroir', MI)
# patère : chapeau de paille, veste bleue, bottes
PX = -1.32; b = M(); b.box((PX, Y - .02, 2.02), (.62, .04, .11), cl); [b.tube([(PX + k * .17, Y - .04, 2.0), (PX + k * .17, Y - .12, 2.0), (PX + k * .17, Y - .14, 2.045)], .011, fe, 8) for k in (-1, 1)]; b.obj('patere', bevel=.006)
o = add(chapeau().mesh('chapeau'), 'chapeau', (PX - .16, Y - .10, 1.93), 0, .27); o.rotation_euler = (1.25, .12, 0)
jn = mat('jean', (.07, .14, .28), .9, (.12, .21, .38), 40, .5, 120); v = []; n = 40
for j, (z, w, d) in enumerate(((0, .03, .03), (-.05, .09, .05), (-.11, .17, .07), (-.30, .165, .075), (-.52, .175, .08), (-.68, .185, .08))):
    for i in range(n): t = 6.2832 * i / n; v.append((w * math.cos(t), d * math.sin(t) * (1 + .12 * math.cos(7 * t)) - .02, z))
b = M(); b.raw(v, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(5) for i in range(n)], jn, True); [b.tube(curve([(k * .12, -.02, -.08), (k * .20, -.03, -.22), (k * .215, -.04, -.50)]), [.045] * len(curve([(0, 0, 0), (1, 0, 0), (2, 0, 0)])), jn, 14) for k in (-1, 1)]; b.tube([(0, -.10, -.10), (0, -.115, -.66)], .006, mat('fil', (.72, .50, .20), .6), 6); [b.ball((.012, -.118, -.16 - .12 * i), .012, cuivre(), 10) for i in range(5)]; b.obj('veste', (PX + .17, Y - .13, 2.0))
bo = mat('botte', (.06, .20, .09), .35, (.09, .26, .12), 6, coat=.4)
CB = curve([(0, 0, .44), (0, 0, .25), (0, -.005, .10), (0, -.06, .055), (0, -.16, .05)])
for k in (0, 1): b = M(); b.tube(CB, [.086 - .020 * i / len(CB) for i in range(len(CB))], bo, 20); b.box((0, -.07, .012), (.15, .30, .024), mat('semelle', (.50, .42, .28), .7)); b.obj('botte', (PX - .13 + k * .2, Y - .25, 0), .15 - .25 * k)
# tableau de liège avec les photos des animaux
LX, LZ, LW, LH = 1.02, 1.74, .98, .92; b = M(); li = mat('liege_t', (.42, .25, .12), .95, (.56, .37, .20), 40, .6, 90); b.box((LX, Y - .01, LZ), (LW, .02, LH), li); [b.box((LX + k * LW / 2, Y - .02, LZ), (.05, .05, LH + .05), cl) for k in (-1, 1)]; [b.box((LX, Y - .02, LZ + k * LH / 2), (LW + .05, .05, .05), cl) for k in (-1, 1)]; b.obj('tableau', bevel=.006); b = M()
for i, (n, x, z, a) in enumerate((('vache', -.24, .02, .06), ('poule', .22, .03, -.07), ('mouton', -.22, -.41, -.05), ('canard', .24, -.40, .05))):
    o = image_sur('photo-' + n, .335, .385, (LX + x, Y - .035, LZ + z)); o.rotation_euler = (0, a, 0); b.ball((LX + x + a * .37, Y - .05, LZ + z + .365), .016, (ro, mat('bleu_p', (.04, .20, .55), .3))[i % 2], 12)
b.obj('punaises')
# bibliothèque
BX, BW, BD = 2.26, 1.06, .36; YB = Y - BD / 2; b = M(); [b.box((BX + k * BW / 2, YB, 1.0), (.045, BD, 2.0), cl) for k in (-1, 1)]; NIV = (.06, .50, .95, 1.45, 1.98); [b.box((BX, YB, z), (BW, BD, .04), cl) for z in NIV]; b.box((BX, Y - .01, 1.0), (BW, .02, 2.0), ch); b.obj('biblio', bevel=.006)
pg = mat('pages', (.84, .80, .68), .9); TL = [mat(f'livre{i}', c, .6, tuple(min(1, v * 1.3) for v in c), 20, .2, 60) for i, c in enumerate(((.45, .07, .05), (.06, .18, .36), (.55, .34, .07), (.10, .28, .14), (.34, .16, .30), (.60, .52, .40), (.08, .30, .34)))]; R.seed(11); b = M()
def rangee(x0, x1, z):
    x = x0
    while x < x1 - .05: e = R.uniform(.03, .062); livre(b, x + e / 2, YB - .02, z + .02, e, R.uniform(.27, .36), .25, TL[R.randrange(7)], pg); x += e + .003
rangee(BX - .48, BX + .48, NIV[0]); rangee(BX - .48, BX - .02, NIV[1]); rangee(BX + .16, BX + .49, NIV[2]); rangee(BX - .49, BX - .22, NIV[3]); b.obj('livres', bevel=.003)
pa = b = M(); panm = cl
# le carnet : gros livre vert posé de face, avec une feuille dorée
CA = (BX - .18, YB - .10, NIV[2] + .02); b = M(); b.box((0, .02, .185), (.30, .05, .37), TL[3]); b.box((.008, .02, .185), (.298, .036, .352), pg); b.box((0, -.007, .185), (.30, .008, .37), mat('carnet', (.06, .26, .11), .5, (.10, .33, .15), 20, .3, 60)); do = mat('dorure', (.75, .52, .14), .3, metal=.9)
b.raw([(0, -.013, .09), (.055, -.013, .17), (.05, -.013, .24), (0, -.013, .31), (-.05, -.013, .24), (-.055, -.013, .17)], [tuple(range(6))], do); [b.box((0, -.013, z), (.25, .004, .007), do) for z in (.03, .34)]; o = b.obj('carnet', CA, 0, 1, .003); o.rotation_euler = (-.10, 0, 0)
# l'album et l'appareil photo
AL = (BX + .14, YB - .06, NIV[3] + .02); b = M(); b.box((.04, .06, .15), (.34, .05, .30), TL[0], rx=-.08); b.obj('album', AL, 0, 1, .004); o = image_sur('photo-lapin', .17, .195, (AL[0] + .05, AL[1] + .012, AL[2] + .055), -.08); b = M(); gr = mat('cuir', (.045, .16, .15), .5, (.07, .21, .20), 40, .4, 120); b.box((0, 0, .055), (.17, .07, .11), gr); b.box((0, 0, .112), (.165, .065, .014), zinc()); b.box((0, 0, .13), (.05, .05, .03), zinc()); [b.lathe(p, m, 28, Matrix.Translation((0, -.03, .055)) @ Matrix.Rotation(math.pi / 2, 4, 'X')) for p, m in (([(.001, 0), (.042, 0), (.042, .05), (.034, .055), (.030, .03), (.001, .03)], fe), ([(.001, .034), (.030, .034)], mat('lentille_a', (.02, .03, .06), .03, coat=1)))]; b.obj('appareil', (AL[0] - .13, AL[1] - .08, AL[2]), .25, 1.05, .006)
# le cadeau, tout en haut
CX = BX - .02; b = M(); ja = mat('papier', (.80, .55, .05), .5, (.88, .63, .09), 3, .1, 10); rb = mat('ruban_c', (.55, .03, .04), .45, (.66, .06, .07), 40, .2, 100); b.box((0, 0, .15), (.42, .30, .30), ja); b.box((0, 0, .15), (.06, .306, .306), rb); b.box((0, 0, .15), (.426, .06, .306), rb); [b.tube(curve([(0, 0, .31), (k * .07, -.01, .40), (k * .16, -.01, .39), (k * .13, 0, .32), (0, 0, .31)]), .020, rb, 10) for k in (-1, 1)]; b.ball((0, 0, .32), .035, rb, 14); b.obj('cadeau', (CX, YB, NIV[4] + .02), .18, 1, .004)
# la table et les jeux
TY, TZ = -.62, .78; ta = mat('table_m', (.36, .20, .09), .45, (.50, .31, .16), 1.6, .25, 34, coat=.2); b = M(); [b.box((0, TY - .47 + .157 * (i + .5) - .0, TZ - .03), (2.95, .150, .06), ta) for i in range(6)]; b.box((0, TY - .42, TZ - .12), (2.7, .04, .12), ta); [b.box((kx * 1.34, TY + ky * .38, TZ / 2 - .03), (.09, .09, TZ - .06), ta) for kx in (-1, 1) for ky in (-1, 1)]; b.obj('table', bevel=.01)
carton = mat('carton', (.88, .86, .80), .8)
def carte(n, x, y, a, debout=None):
    if debout is None: o = image_sur(n, .155, .205, (x, TY + y, TZ + .004), -math.pi / 2 + .001, a)
    else: o = image_sur(n, .185, .245, (x, TY + y, TZ + .002), -debout, a)
    return o
M0 = -1.10
for i in range(4): carte('dos', M0 - .30 + i * .19, -.43, .05 * (-1) ** i)
for i, n in enumerate(('dos', 'dos', 'dos', 'dos')): carte(n, M0 - .27 + i * .19, -.19, -.04 * (-1) ** i)
b = M(); b.box((M0 + .01, TY + .27, TZ + .055), (.60, .03, .11), cl, rx=-.1); b.obj('porte_cartes', bevel=.006)
for i, n in enumerate(('carte-vache', 'carte-poule', 'carte-vache')): carte(n, M0 - .19 + i * .2, .20, 0, .22)
def chevalet(n, x, l, h, inc=.62, ep=.03):
    """Un plateau de bois incliné qui porte l'image d'un jeu."""
    b = M(); Q = Matrix.Translation((x, TY - .18, TZ + .012)) @ Matrix.Rotation(-inc, 4, 'X'); b.box((0, .022, h / 2), (l + .07, ep, h + .07), ch, 0, Q); b.box((0, .0, -.012), (l + .07, .06, .03), ch, 0, Q); b.box((0, .20, h * .42), (.06, .02, h * .9), ch, rx=.9, T=Q); b.obj('chevalet', bevel=.006); o = image_sur(n, l, h, (0, 0, 0)); o.matrix_world = Q @ Matrix.Translation((0, .004, .006)); return Q
chevalet('puzzle', -.37, .60, .45); b = M(); R.seed(2)
for x, y, a in ((-.60, -.36, .4), (-.20, -.38, 1.1)): b.box((x, TY + y, TZ + .008), (.14, .10, .016), (mat('pc1', (.24, .42, .12), .6), mat('pc2', (.42, .16, .10), .6))[x > -.4], rz=a); b.lathe([(.001, 0), (.022, 0), (.022, .016), (.001, .016)], (mat('pc1', (.24, .42, .12), .6), mat('pc2', (.42, .16, .10), .6))[x > -.4], 16, Matrix.Translation((x + .078 * math.cos(a), TY + y + .078 * math.sin(a), TZ)))
b.obj('pieces', bevel=.002)
# les cubes à lettres
TE = [mat(f'encre{i}', c, .5) for i, c in enumerate(((.55, .05, .04), (.04, .18, .50), (.06, .32, .10), (.60, .30, .02)))]
def cube(c, x, y, z, a, k):
    b = M(); t = .155; b.box((0, 0, t / 2), (t, t, t), cl); b.box((0, -t / 2 - .001, t / 2), (t * .84, .004, t * .84), carton); b.obj('cube', (x, TY + y, TZ + z), a, 1, .010); lettre(c, (x + math.sin(a) * (t / 2 + .005), TY + y - math.cos(a) * (t / 2 + .005), TZ + z + t / 2), .15, TE[k], math.pi / 2, a)
for i, c in enumerate('MOTS'): cube(c, .235 + i * .172, -.10 - .01 * (i % 2), 0, (.05, -.06, .04, -.03)[i], i)
for i, c in enumerate('ABC'): cube(c, .315 + i * .17, -.08, .156, (-.07, .05, -.04)[i], (i + 2) % 4)
cube('E', .10, -.36, 0, .45, 1)
chevalet('damier', 1.17, .50, .50); b = M(); [b.lathe([(.001, 0), (.052, 0), (.055, .006), (.055, .018), (.050, .024), (.001, .024)], (ro, mat('bleu_p', (.04, .20, .55), .3))[i % 2], 28, Matrix.Translation((.98 + i * .13, TY - .36 - .03 * (i % 2), TZ))) for i in range(4)]; b.obj('pions')
# tapis et panier du chat, à droite devant la bibliothèque
b = M(); tp = [mat(f'tapis{i}', c, .95, tuple(min(1, v * 1.25) for v in c), 60, .6, 150) for i, c in enumerate(((.46, .12, .08), (.72, .62, .44), (.14, .26, .32)))]; [b.lathe([(r0, .012), (r1, .012)], tp[i % 3], 64, Matrix.Translation((.2, .55, 0)) @ Matrix.Diagonal((1.25, 1, 1, 1))) for i, (r0, r1) in enumerate(((.001, .30), (.30, .42), (.42, .58), (.58, .74), (.74, .84), (.84, 1.05)))]; b.obj('tapis')
PC = (.20, .28, .012); b = M(); os_ = mat('osier', (.42, .25, .11), .8, (.58, .38, .19), 30, .8, 90)
for i in range(9): r = .30 + .022 * i - (.02 if i == 8 else 0); b.tube([(r * math.cos(t), r * .78 * math.sin(t), .02 + i * .022) for t in [6.2832 * k / 40 for k in range(41)]], .016, os_, 7)
b.lathe([(.001, .06), (.25, .065), (.33, .09), (.38, .13)], mat('coussin', (.60, .50, .36), .95, (.72, .62, .46), 30, .4, 80), 40, Matrix.Diagonal((1, .78, 1, 1))); b.obj('panier_chat', PC)
# lumière : le jour par la fenêtre, une lampe chaude, un grand reflet doux devant
lampe((0, -4.4, 3.0), 95, 3.6, (0, 1.2, 1.0), (1, .94, .85)); lampe((-2.2, -1.2, 2.9), 26, 1.4, (-1.6, 1.8, 1.2), (1, .86, .66)); lampe((2.4, -1.2, 2.9), 26, 1.4, (1.9, 1.8, 1.2), (1, .86, .66))
camera((0, -4.75, 1.98), (0, 1.0, 1.12), 41); bpy.context.view_layer.update()
def pt(p): q = world_to_camera_view(s, s.camera, V(p)); return [round(q.x, 4), round(1 - q.y, 4)]
def cadre(x0, x1, y, z0, z1): a, c = pt((x0, y, z1)), pt((x1, y, z0)); return [a[0], a[1], round(c[0] - a[0], 4), round(c[1] - a[1], 4)]
P = dict(vitre=cadre(FEN[0] - FEN[2] / 2, FEN[0] + FEN[2] / 2, Y, FEN[1] - FEN[3] / 2, FEN[1] + FEN[3] / 2), miroir=cadre(X - .27, X + .27, Y - .03, MI[2] - .36, MI[2] + .36), fermier=cadre(PX - .34, PX + .40, Y - .1, 1.28, 2.10), tableau=cadre(LX - LW / 2, LX + LW / 2, Y, LZ - LH / 2, LZ + LH / 2), carnet=cadre(CA[0] - .17, CA[0] + .17, CA[1], CA[2], CA[2] + .37), album=cadre(AL[0] - .24, AL[0] + .24, AL[1], AL[2], AL[2] + .31), cadeau=cadre(CX - .24, CX + .24, YB - .15, NIV[4], NIV[4] + .44),
    ferme=cadre(X - .5, X + .5, D - .2, Z, Z + .36), memoire=cadre(M0 - .40, M0 + .38, TY - .2, TZ - .09, TZ + .36), puzzle=cadre(-.71, -.03, TY - .1, TZ - .07, TZ + .42), mots=cadre(.12, .84, TY - .18, TZ - .07, TZ + .33), ligne=cadre(.88, 1.46, TY - .1, TZ - .07, TZ + .46), chat=cadre(PC[0] - .48, PC[0] + .48, PC[1], 0, .5))
json.dump(P, open(OUT + '/maison.json', 'w')); render(OUT + '/maison.png'); print(P)
