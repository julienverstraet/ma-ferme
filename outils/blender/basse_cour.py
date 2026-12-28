"""Animaux débloqués par les récompenses : oie, lapin, chèvre, poney. Avant : +X. Unités : mètres."""
from ferme_lib import *
from animaux import loft, fondre, oreille, Plumes, plume_mat

def _patte(b, x, y, h, r, m, sabot, arriere=False):
    """Patte à trois segments, genou marqué, sabot sombre. h : hauteur du haut de la patte ; r : épaisseur."""
    g = -.10 * h if arriere else .015 * h
    loft(b, [(x, y * .55, h * 1.32, r * .9, r * 1.2, r * 1.2), (x, y * .86, h * 1.08, r * 1.8, r * 2.5, r * 2.5), (x, y, h * .93, r * 1.9, r * 2.4, r * 2.4), (x + (.03 * h if arriere else 0), y, h * .74, r * 1.55, r * 1.9, r * 1.9), (x + g, y, h * .50, r * 1.02, r * 1.15, r * 1.15), (x + g, y, h * .44, r * 1.08, r * 1.2, r * 1.2),
             (x + g * .75, y, h * .36, r * .78, r * .85, r * .85), (x + g * .5, y, h * .17, r * .72, r * .8, r * .8), (x + g * .5 + .01, y, h * .10, r * .95, r * 1.02, r * 1.02), (x + g * .5 + .025 * h, y, h * .05, r * .9, r, r)], m, 18)
    sabot.lathe([(.001, 0), (r * 1.45, 0), (r * 1.32, h * .03), (r * 1.02, h * .085), (.001, h * .09)], m if sabot is b else mat('sabot', (.045, .034, .026), .45, (.09, .07, .05), 14), 18, Matrix.Translation((x + g * .5 + .03 * h, y, 0)))

def _yeux(b, hc, d, u, L, t, o, y, r):
    dk = mat('oeil', (.012, .008, .006), .04, spec=1, coat=1); rim = mat('paupiere', (.03, .022, .018), .6)
    for s in (-1, 1):
        e = hc + d * L * t + u * o + V((0, s * y, 0)); b.ball(tuple(e), r, dk, 20, (1.15, .75, .95)); b.ball(tuple(e + u * r * .9 + V((0, s * r * .45, 0)) - d * r * .2), r * .18, mat('reflet', (1, 1, 1), .3), 8)
        b.tube(curve([e - d * r * 1.35, e + u * r * .95 + V((0, s * r * .55, 0)), e + d * r * 1.35 - u * r * .1]), r * .22, rim, 8)

def _meches(b, base, dirs, n, L, m, ep=.006, tombe=.5, large=.02):
    """Crin : mèches souples qui partent de la ligne base et tombent."""
    c = curve(base, 8)
    for i in range(n):
        p = c[min(len(c) - 1, int(R.random() * len(c)))] + V((R.uniform(-.012, .012), R.uniform(-large, large), R.uniform(-.008, .008))); d = V(dirs) + V((R.uniform(-.3, .3), R.uniform(-.25, .25), R.uniform(-.1, .2))); l = L * R.uniform(.7, 1.15)
        q = p + d.normalized() * l * .35; e = q + V((R.uniform(-.02, .02) * 2, d.y * l * .2, -l * tombe)); b.tube(curve([p, q, e, e + V((R.uniform(-.015, .015), 0, -l * .25))], 3), [ep * (1 - .8 * (k / 9) ** 1.5) for k in range(10)], m, 5, False)

def pony():
    """Poney alezan à crins clairs, environ 1,10 m au garrot."""
    robe = mat('alezan', (.30, .10, .032), .55, (.40, .16, .055), 3.5, .10, 90); crin = mat('crin', (.74, .60, .38), .6, (.86, .74, .52), 30, rnd=.2); nez = mat('nez_poney', (.10, .06, .05), .6, (.20, .12, .10), 12); blanc = mat('balzane', (.82, .79, .73), .7)
    b = M(); sab = M()
    loft(b, [(-.64, 0, .84, .04, .08, .10), (-.60, 0, .85, .13, .14, .20), (-.46, 0, .84, .205, .20, .27), (-.20, 0, .79, .235, .205, .265), (.08, 0, .77, .245, .215, .265), (.30, 0, .80, .215, .25, .27), (.45, 0, .83, .15, .20, .24), (.53, 0, .84, .05, .10, .12)], robe, 34)
    for s in (-1, 1):
        b.ball((-.44, s * .115, .84), .15, robe, 24, (1.15, .72, 1.25)); b.ball((.33, s * .115, .78), .13, robe, 22, (1, .62, 1.45))
        _patte(b, .37, s * .125, .62, .038, robe, sab); _patte(b, -.47, s * .125, .66, .041, robe, sab, True)
    loft(b, [(.10, 0, .80, .10, .12, .16), (.27, 0, .92, .13, .18, .24), (.44, 0, 1.05, .098, .15, .185), (.56, 0, 1.19, .078, .115, .14), (.63, 0, 1.30, .066, .08, .10), (.655, 0, 1.345, .05, .04, .06)], robe, 28)
    hc, mz = V((.665, 0, 1.335)), V((.965, 0, 1.045)); d = (mz - hc).normalized(); u = V((-d.z, 0, d.x)); u = u if u.x > 0 else -u; L = (mz - hc).length
    S = lambda t, r, f, g: (*(hc + d * L * t), r, g, f) if d.cross(V((0, 1, 0))).dot(u) < 0 else (*(hc + d * L * t), r, f, g)
    loft(b, [S(-.12, .035, .03, .03), S(-.03, .068, .058, .08), S(.14, .080, .062, .118), S(.32, .076, .060, .112), S(.52, .056, .052, .078), S(.72, .047, .044, .056), S(.88, .054, .046, .058), S(1.0, .050, .036, .050), S(1.06, .028, .016, .022)], robe, 28)
    o = fondre(b, 'poney', .0125, 9); o.data.materials.append(nez); o.data.materials.append(blanc)
    for p in o.data.polygons:
        c = p.center; t = (c - hc).dot(d) / L; h = (c - hc).dot(u)
        if t > .84 and c.x > .8: p.material_index = 1
        elif c.x > .62 and .02 < t < .8 and h > .025 and abs(c.y) < .020 + .008 * math.sin(t * 9): p.material_index = 2      # liste blanche
        elif c.z < .17: p.material_index = 2
    b = sab; _yeux(b, hc, d, u, L, .27, .022, .074, .0165)
    for s in (-1, 1):
        q = hc - d * L * .02 + V((0, s * .042, .025)); oreille(b, q, s, robe, mat('oreille_poney', (.30, .16, .11), .8), .125, .030, dn=-2.6, fw=.25)
        n = hc + d * L * .97 + u * .020 + V((0, s * .036, 0)); b.ball(tuple(n), .0105, mat('sombre', (.02, .015, .015), .5), 12, (1, .5, 1.3))
    b.tube(curve([hc + d * L * .90 - u * .042 + V((0, -.047, 0)), hc + d * L * 1.045 - u * .024, hc + d * L * .90 - u * .042 + V((0, .047, 0))]), .003, mat('sombre', (.02, .015, .015), .5), 6)
    _meches(b, [(.24, 0, 1.115), (.40, 0, 1.215), (.53, 0, 1.325), (.63, 0, 1.415)], (-.25, -.85, .35), 420, .23, crin, .0075, .85, .014)
    _meches(b, [(.63, 0, 1.42), (.68, 0, 1.40)], (.75, 0, .35), 90, .17, crin, .006, .8, .03)
    t = [(-.60, 0, .97), (-.68, 0, .95), (-.72, 0, .82)]; b.tube(curve(t, 5), [.05, .05, .048, .046, .044, .042, .04, .036, .032, .028, .02], crin, 12)
    for i in range(300):
        a = i * 2.4; r = .045 * math.sqrt(R.random()); q = V((-.655 - R.random() * .05, 0, .96 - R.random() * .16)) + V((math.cos(a) * r * .6, math.sin(a) * r, 0)); l = R.uniform(.42, .62)
        b.tube(curve([q, q + V((-.05, math.sin(a) * .02, -l * .4)), q + V((-.035, math.sin(a) * .035, -l * .8)), q + V((-.01, math.sin(a) * .02, -l))], 3), [.008 * (1 - .8 * (k / 9) ** 2) for k in range(10)], crin, 5, False)
    return join([o, b.obj()], 'poney')

def goat():
    """Chèvre blanche et brune, cornes recourbées et barbiche."""
    m = mat('chevre', (.66, .60, .50), .85, (.78, .73, .64), 9, .5, 140); br = mat('chevre_brun', (.22, .10, .045), .8, (.32, .16, .07), 9, .5, 140); corne = mat('corne_ch', (.22, .17, .12), .5, (.36, .29, .21), 9, .5, 70); poil = mat('barbiche', (.72, .67, .57), .8, rnd=.1); b = M(); sab = M()
    loft(b, [(-.46, 0, .58, .04, .06, .07), (-.42, 0, .575, .10, .11, .14), (-.28, 0, .56, .15, .135, .185), (-.05, 0, .54, .178, .15, .21), (.14, 0, .55, .165, .15, .19), (.29, 0, .58, .12, .14, .17), (.36, 0, .60, .04, .06, .08)], m, 30)
    for s in (-1, 1):
        b.ball((-.31, s * .075, .56), .10, m, 20, (1.1, .72, 1.3)); b.ball((.21, s * .075, .54), .09, m, 20, (1, .6, 1.45)); _patte(b, .235, s * .085, .44, .025, m, sab); _patte(b, -.325, s * .09, .46, .027, m, sab, True)
    loft(b, [(.02, 0, .57, .06, .07, .10), (.17, 0, .64, .082, .105, .15), (.29, 0, .73, .062, .09, .11), (.365, 0, .82, .052, .066, .08), (.40, 0, .87, .045, .045, .05)], m, 24)
    hc, mz = V((.40, 0, .885)), V((.595, 0, .755)); d = (mz - hc).normalized(); u = V((-d.z, 0, d.x)); u = u if u.x > 0 else -u; L = (mz - hc).length; inv = d.cross(V((0, 1, 0))).dot(u) < 0
    S = lambda t, r, f, g: (*(hc + d * L * t), r, *((g, f) if inv else (f, g)))
    loft(b, [S(-.16, .025, .02, .02), S(-.04, .052, .044, .055), S(.18, .058, .048, .072), S(.40, .050, .042, .062), S(.65, .037, .034, .043), S(.86, .036, .031, .038), S(1.0, .030, .022, .028), S(1.07, .014, .010, .012)], m, 24)
    o = fondre(b, 'chevre', .0095, 7); o.data.materials.append(br)
    for p in o.data.polygons:
        c = p.center; t = (c - hc).dot(d) / L; h = (c - hc).dot(u); w = .05 * noise.noise(c * 7)
        if (c.x + w < -.12 and c.z > .36) or (c.z > .74 and c.x > .34 and .02 < t < .95 and abs(c.y) > .024 + .012 * t): p.material_index = 1
    b = sab; _yeux(b, hc, d, u, L, .30, .020, .053, .0125)
    for s in (-1, 1):
        oreille(b, hc - d * L * .02 + u * .012 + V((0, s * .044, .005)), s, br, mat('oreille_int', (.50, .28, .23), .7, (.62, .42, .36), 20), .135, .030, dn=.30, fw=-.12)
        q = hc - d * L * .02 + u * .040 + V((0, s * .024, 0)); c = curve([q, q + V((-.025, s * .012, .075)), q + V((-.085, s * .030, .125)), q + V((-.155, s * .050, .125)), q + V((-.20, s * .066, .085))], 6); b.tube(c, [.0185 * (1 - (i / (len(c) - 1)) ** 1.5) + .0025 for i in range(len(c))], corne, 14)
        for i in range(2, len(c) - 5, 2): b.ball(tuple(c[i]), .0185 * (1 - (i / (len(c) - 1)) ** 1.5) + .0045, corne, 12, (1, 1, .5))
        n = hc + d * L * .985 + u * .012 + V((0, s * .021, 0)); b.ball(tuple(n), .0065, mat('sombre', (.02, .015, .015), .5), 10, (1.3, .6, .9))
    b.tube(curve([hc + d * L * .86 - u * .026 + V((0, -.031, 0)), hc + d * L * 1.03 - u * .012, hc + d * L * .86 - u * .026 + V((0, .031, 0))]), .0022, mat('sombre', (.02, .015, .015), .5), 6)
    p0 = hc + d * L * .78 - u * .036
    for i in range(70): q = p0 + V((R.uniform(-.022, .022), R.uniform(-.014, .014), 0)); b.tube([q, q + V((.004, 0, -.05)), q + V((-.006, R.uniform(-.01, .01), -R.uniform(.09, .14)))], [.0045, .004, .0008], poil, 5, False)
    for i in range(90): a = R.uniform(-.5, .5); q = V((-.45, a * .04, .64)); l = R.uniform(.09, .15); b.tube([q, q + V((-.05, a * .05, l * .7)), q + V((-.085, a * .08, l))], [.010, .008, .0012], br if i % 3 else poil, 5, False)
    return join([o, b.obj()], 'chevre')

def rabbit(col=(.34, .22, .13), col2=(.48, .34, .22), tag='b', mange=False):
    """Lapin assis. mange : tête baissée vers l'herbe."""
    m = mat('lapin' + tag, col, .95, col2, 26, .7, 160); cl = mat('lapin_clair' + tag, tuple(min(.86, c * 1.6 + .22) for c in col2), .95, bump=.6, bscale=160); ro = mat('oreille_int', (.50, .28, .23), .7, (.62, .42, .36), 20); b = M()
    loft(b, [(-.165, 0, .10, .02, .03, .03), (-.14, 0, .105, .070, .070, .075), (-.07, 0, .118, .096, .090, .100), (.01, 0, .112, .084, .078, .092), (.075, 0, .108, .062, .060, .072), (.115, 0, .112, .025, .03, .03)], m, 28)
    for s in (-1, 1): b.ball((-.085, s * .062, .075), .070, m, 20, (1.15, .62, 1.0)); b.ball((-.045, s * .078, .020), .024, m, 14, (2.3, .8, .75)); b.tube([(.075, s * .036, .085), (.10, s * .036, .015)], [.026, .017], m, 14); b.ball((.112, s * .036, .013), .016, m, 12, (1.7, .85, .75))
    h = V((.155, 0, .175)) if not mange else V((.185, 0, .090)); b.ball(tuple(h), .054, m, 24, (1.18, .92, .98)); b.ball(tuple(h + V((.046, 0, -.012))), .032, m, 18, (1.05, .95, .88)); b.ball(tuple((h + V((.08, 0, .13))) / 2), .052, m, 18)
    for s in (-1, 1): b.ball(tuple(h + V((.022, s * .030, -.012))), .028, m, 14)
    o = fondre(b, 'lapin', .0065, 5); o.data.materials.append(cl)
    for p in o.data.polygons:
        c = p.center; q = c - h
        if (c.z < .055 and c.x < .1 and abs(c.y) < .06) or (q.length < .10 and (q.x > .050 and q.z < .004 or q.z < -.040)): p.material_index = 1
    b = M(); dk = mat('oeil', (.012, .008, .006), .04, spec=1, coat=1); b.ball((-.178, 0, .115), .034, cl, 18, (.9, 1, 1))
    for i in range(160): a = V((R.gauss(-.4, 1), R.gauss(0, 1), R.gauss(.1, 1))).normalized(); p = V((-.178, 0, .115)) + a * .030; b.tube([p, p + a * .014], [.004, .0006], cl, 4, False)
    for s in (-1, 1):
        e = h + V((.024, s * .0455, .012)); b.ball(tuple(e), .0105, dk, 18, (1, .62, 1)); b.ball(tuple(e + V((.002, s * .006, .005))), .0024, mat('reflet', (1, 1, 1), .3), 8)
        q = h + V((-.018, s * .020, .040)); inc = V((-.32, s * .16, 1)) if not mange else V((-.9, s * .22, .55)); inc.normalize(); face = V((1, 0, .3)); face = (face - inc * face.dot(inc)).normalized(); w = inc.cross(face)
        for mt, off, sc in ((m, -.004, 1), (ro, .0015, .78)):
            vs = []
            for i in range(11):
                t = i / 10; ww = .0245 * sc * math.sin(math.pi * min(1, .20 + t * .80)) ** .7 + .0008
                for j in range(7): g = j / 3 - 1; vs.append(q + inc * .125 * (t * sc + (1 - sc) * .4) + w * ww * g + face * (off + .012 * g * g))
            b.raw(vs, [(i * 7 + j, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7) for i in range(10) for j in range(6)], mt, True)
        for i in range(4): p = h + V((.064, s * .016, -.010 + i * .003)); b.tube([p, p + V((.012, s * .045, .012 - i * .010))], [.0007, .0003], mat('moustache', (.8, .78, .72), .5), 4, False)
    b.ball(tuple(h + V((.0795, 0, -.002))), .0075, mat('nez_lapin', (.55, .25, .22), .5), 12, (.7, 1.1, .7)); return join([o, b.obj()], 'lapin')

def goose(nage=False, peck=False):
    """Oie blanche. nage : posée sur l'eau (z = 0 au niveau de l'eau)."""
    dz = -.17 if nage else 0; corps = (.78, .76, .70); body = mat('oie', corps, .75, (.86, .84, .79), 18); P = Plumes(); pm = plume_mat('oie_p', corps, (.92, .91, .87), (.62, .60, .55)); b = M()
    loft(b, [(-.40, 0, .40 + dz, .012, .012, .012), (-.33, 0, .37 + dz, .075, .045, .055), (-.20, 0, .325 + dz, .140, .105, .125), (-.02, 0, .30 + dz, .160, .130, .145), (.14, 0, .315 + dz, .130, .120, .130), (.235, 0, .35 + dz, .070, .075, .085), (.265, 0, .365 + dz, .015, .02, .02)], body, 28)
    cou = [(.13, 0, .38 + dz, .085, .080, .085), (.215, 0, .48 + dz, .054, .055, .055), (.235, 0, .60 + dz, .041, .043, .043), (.235, 0, .72 + dz, .037, .040, .040), (.255, 0, .785 + dz, .036, .038, .038)]; hd = V((.285, 0, .80 + dz))
    if peck: cou = [(.13, 0, .37, .085, .080, .085), (.27, 0, .40, .054, .055, .055), (.37, 0, .31, .041, .043, .043), (.43, 0, .19, .037, .040, .040), (.45, 0, .13, .036, .038, .038)]; hd = V((.465, 0, .105))
    loft(b, cou, body, 22); f = V((1, 0, -.12)).normalized() if not peck else V((.45, 0, -1)).normalized(); b.ball(tuple(hd), .047, body, 24, (1.12, .80, .92)); o = fondre(b, 'oie', .0105, 5)
    P.cover(o, pm, 2600, .060, (-1, 0, -.04), .46, .07, lambda p: p.x < .16 and p.z > .20 + dz)
    for s in (-1, 1):
        nn = V((-.05, s, .45)).normalized(); W = lambda x, z, off: V((x, s * (math.sqrt(max(.02, 1 - ((x + .03) / .42) ** 2)) * .150 + off), z + dz))
        for cnt, x0, x1, z0, z1, L, w, of in ((8, -.16, .0, .345, .395, .22, .13, .004), (9, -.10, .04, .340, .400, .12, .22, .012), (10, -.04, .10, .345, .410, .09, .28, .018)):
            for i in range(cnt): t = i / (cnt - 1); d = V((-1, -s * .14 * t, .05 + .12 * t)).normalized(); P.add(W(x1 + (x0 - x1) * t, z0 + (z1 - z0) * t, of - t * .012), d, (nn - d * nn.dot(d)).normalized(), L * R.uniform(.94, 1.05), w, pm, .05)
    for i in range(9): t = i / 4 - 1; d = V((-1, t * .35, .28)).normalized(); nn = V((.2, t * .4, 1)); P.add(V((-.33, t * .05, .395 + dz)), d, (nn - d * nn.dot(d)).normalized(), .12, .24, pm, .1)
    b = M(); bk = mat('bec_oie', (.86, .32, .03), .35, coat=.25); dk = mat('oeil', (.012, .008, .006), .04, spec=1, coat=1); u = f.cross(V((0, 1, 0))); u = u if u.z > 0 or (peck and u.x > 0) else -u
    q = [hd + f * a + u * z for a, z in ((.036, .004), (.062, -.002), (.092, -.012), (.108, -.018))]; b.tube(q, [.027, .021, .014, .005], bk, 16); b.tube([p - u * .012 for p in q[:3]], [.018, .014, .007], bk, 12)
    for s in (-1, 1):
        e = hd + f * .014 + u * .010 + V((0, s * .036, 0)); b.ball(tuple(e), .0085, bk, 14, (1.1, .5, 1.1)); b.ball(tuple(e + V((0, s * .0020, 0))), .0062, dk, 14, (1, .6, 1))
        if not nage:
            x = -.01; b.tube([(x, s * .07, .20), (x + .01, s * .07, .10), (x, s * .07, .016)], [.017, .012, .013], bk, 12); pts = [V((x - .018, s * .07, .010))] + [V((x + .105 * math.cos(a), s * .07 + .105 * math.sin(a), .004)) for a in (-.55, 0, .55)]; b.raw(pts, [(0, 1, 2), (0, 2, 3)], bk)
            for i in (1, 2, 3): b.tube([pts[0], pts[i]], [.009, .004], bk, 6)
    return join([o, P.obj(), b.obj()], 'oie')
