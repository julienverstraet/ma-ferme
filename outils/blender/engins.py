"""Engins : tracteur et moissonneuse détaillés. Avant : +X. Unités : mètres."""
from ferme_lib import *
from ferme_lib import _merge

def roue(b, c, r, w, rim, lugs=22, boulons=8):
    """Pneu à crampons, jante creuse à voile percé, moyeu et boulons."""
    wheel(b, c, r, w, rim, lugs); st = mat('acier', (.55, .54, .52), .28, metal=1); blk = mat('chassis', (.03, .03, .032), .5); T = Matrix.Translation(c) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    for s in (-1, 1):
        S = T @ Matrix.Diagonal((1, 1, s, 1))
        b.lathe([(r * .575, w * .44), (r * .60, w * .475), (r * .565, w * .49), (r * .545, w * .45)], rim, 40, S)
        b.lathe([(r * .15, w * .30), (r * .15, w * .42), (r * .11, w * .46), (.001, w * .46)], rim, 20, S)
        for i in range(boulons): a = 2 * math.pi * i / boulons; b.lathe([(r * .026, w * .1), (r * .026, w * .34), (.001, w * .345)], st, 6, S @ Matrix.Translation((math.cos(a) * r * .215, math.sin(a) * r * .215, 0)))
        for i in range(boulons): a = 2 * math.pi * (i + .5) / boulons; b.lathe([(r * .05, w * .165), (r * .05, w * .222), (.001, w * .222)], blk, 12, S @ Matrix.Translation((math.cos(a) * r * .40, math.sin(a) * r * .40, 0)))

def plaque(b, pr, y, e, m):
    """Panneau vertical (profil x, z) d'épaisseur e."""
    k = len(pr); b.raw([(x, y - e / 2, z) for x, z in pr] + [(x, y + e / 2, z) for x, z in pr], [tuple(range(k)), tuple(reversed(range(k, 2 * k)))] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)], m)

def verin(w, p, q, r, blk, st):
    p, q = V(p), V(q); w.tube([p, p.lerp(q, .58)], r, blk, 12); w.tube([p.lerp(q, .55), q], r * .55, st, 10)

def main_courante(w, pts, m, r=.016): w.tube(curve(pts, 5), r, m, 8)

def grille(b, x0, x1, y, z0, z1, n, m, fond):
    b.box(((x0 + x1) / 2, y, (z0 + z1) / 2), (x1 - x0, .012, z1 - z0), fond); s = 1 if y > 0 else -1
    for i in range(n): b.box(((x0 + x1) / 2, y + s * .012, z0 + (i + .5) * (z1 - z0) / n), (x1 - x0, .018, (z1 - z0) / n * .45), m, rx=s * .5)

def siege(b, x, z, blk):
    b.box((x, 0, z), (.46, .48, .12), blk); b.box((x - .22, 0, z + .34), (.12, .46, .62), blk, ry=-.12); b.box((x, 0, z - .2), (.2, .2, .35), blk)

def volant(w, c, r, blk): 
    T = Matrix.Translation(c) @ Matrix.Rotation(-.6, 4, 'Y'); w.tube([T @ V((math.cos(t) * r, math.sin(t) * r, 0)) for t in [2 * math.pi * i / 28 for i in range(29)]], .016, blk, 8, False)
    for a in (0, 2.09, 4.19): w.tube([T @ V((0, 0, 0)), T @ V((math.cos(a) * r, math.sin(a) * r, 0))], .012, blk, 6)
    w.tube([T @ V((0, 0, 0)), T @ V((0, 0, -.45))], .025, blk, 8)

def vitre_claire():
    if 'vitre_claire' in MATS: return MATS['vitre_claire']
    m = bpy.data.materials.new('vitre_claire'); m.use_nodes = True; n, L = m.node_tree.nodes, m.node_tree.links
    t = n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.55, .68, .70, 1); g = n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .04; x = n.new('ShaderNodeMixShader'); f = n.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.6
    L.new(f.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], n.get('Material Output').inputs[0]); MATS['vitre_claire'] = m; return m

def tractor(col=(.50, .016, .012)):
    red = mat('carrosserie', col, .28, spec=.6, coat=.8); blk = mat('chassis', (.03, .03, .032), .5); gr = mat('fonte', (.09, .09, .095), .5, (.13, .13, .135), 12, .15, 60); rim = mat('jante', (.78, .74, .62), .35, coat=.3); gl = vitre_claire(); st = mat('acier', (.55, .54, .52), .28, metal=1)
    chrome = mat('chrome', (.6, .6, .6), .2, metal=1); lamp = mat('phare', (.95, .93, .8), .1, coat=1); orange = mat('gyro', (.9, .3, .02), .2, coat=1); rl = mat('feu_rouge', (.5, .01, .01), .2, coat=1); wh = mat('bande', (.80, .78, .72), .35, coat=.5); b = M(); w = M()
    for s in (-1, 1): roue(w, (-.75, s * .82, .85), .85, .46, rim, 22, 10); roue(w, (1.35, s * .70, .52), .52, .32, rim, 18, 8)
    # moteur et ponts
    b.box((.55, 0, .80), (2.2, .40, .36), gr); b.box((.55, 0, 1.02), (1.5, .50, .16), gr); b.box((1.35, 0, .55), (.18, 1.15, .15), gr); b.box((-.75, 0, .85), (.34, 1.35, .28), gr)
    for i in range(6): w.tube([(.35 + i * .13, -.24, .96), (.35 + i * .13, -.30, 1.0), (.35 + i * .13, -.30, 1.10)], .016, st, 8)
    w.tube([(.30, .27, .86), (1.1, .27, .86)], .07, blk, 14); b.box((.35, -.33, .74), (.55, .20, .28), blk); b.box((.35, .36, .72), (.55, .22, .30), blk)
    # capot en tôle galbée
    prof = [(.06, 1.08, 1.60, .35), (.6, 1.08, 1.585, .35), (1.15, 1.07, 1.53, .345), (1.55, 1.05, 1.45, .33), (1.74, 1.02, 1.37, .30), (1.80, 1.0, 1.28, .27)]; vs = []
    for x, z0, z1, hw in prof: vs += [(x, -hw, z0), (x, -hw, z1 - .14), (x, -hw * .90, z1 - .05), (x, -hw * .60, z1), (x, hw * .60, z1), (x, hw * .90, z1 - .05), (x, hw, z1 - .14), (x, hw, z0)]
    b.raw(vs, [(i * 8 + k, i * 8 + k + 1, (i + 1) * 8 + k + 1, (i + 1) * 8 + k) for i in range(5) for k in range(7)] + [tuple(range(40, 48)), tuple(reversed(range(8)))], red)
    b.box((1.80, 0, 1.12), (.05, .42, .24), blk); b.box((1.76, 0, .86), (.14, .44, .22), blk)
    for k in range(7): b.box((1.832, 0, 1.03 + k * .032), (.018, .40, .010), chrome)
    for k in range(5): b.box((1.93, -.20 + k * .10, .72), (.24, .085, .26), gr)                 # masses avant
    b.box((1.84, 0, .72), (.12, .3, .10), blk)
    for s in (-1, 1):
        b.box((1.835, s * .155, 1.285), (.03, .15, .06), lamp); b.box((1.50, s * .335, 1.19), (.10, .02, .05), orange)
        grille(b, .78, 1.42, s * .352, 1.12, 1.32, 7, blk, gr); b.box((.42, s * .355, 1.36), (.62, .010, .045), wh); b.box((.42, s * .355, 1.30), (.62, .010, .018), blk); b.box((.42, s * .352, 1.18), (.05, .02, .02), chrome)
        # garde-boue arrondi, à bord épais
        a = [(-.75 + .97 * math.cos(t), .85 + .97 * math.sin(t)) for t in [math.radians(18 + i * 8) for i in range(19)]]; N = 19; vv = [(x, s * y, z) for x, z in a for y in (.52, 1.08)] + [(x, s * y, z + .035) for x, z in a for y in (.52, 1.08)]; o = 2 * N
        b.raw(vv, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(N - 1)] + [(o + 2 * i, o + 2 * i + 2, o + 2 * i + 3, o + 2 * i + 1) for i in range(N - 1)] + [(2 * i + 1, o + 2 * i + 1, o + 2 * i + 3, 2 * i + 3) for i in range(N - 1)] + [(2 * i, 2 * i + 2, o + 2 * i + 2, o + 2 * i) for i in range(N - 1)], red, True)
        w.tube([(x, s * 1.085, z + .02) for x, z in a], .020, blk, 8); b.box((-1.68, s * .85, 1.22), (.04, .20, .09), rl); b.box((-1.69, s * .70, 1.22), (.04, .07, .09), orange)
        for x, z in ((-1.74, .95),): b.box((x, s * .8, z), (.02, .3, .02), blk)
        for i in range(3): b.box((.20, s * (.68 + i * .03), .92 - i * .24), (.38, .24, .035), blk); b.box((.02, s * .60, .80), (.03, .04, .62), blk) if i == 0 else None
        main_courante(w, [(.13, s * .64, 1.15), (.16, s * .72, 1.35), (.14, s * .72, 1.85), (.10, s * .60, 2.0)], blk)
        w.tube([(.10, s * .54, 2.38), (.24, s * .78, 2.36), (.24, s * .82, 2.24)], .014, blk, 8); b.box((.25, s * .82, 2.08), (.045, .19, .30), blk); b.box((.223, s * .82, 2.08), (.008, .16, .26), chrome)
        verin(w, (1.25, s * .12, .50), (1.35, s * .48, .50), .032, blk, st); w.tube([(-1.05, s * .22, .62), (-1.75, s * .34, .55)], .030, blk, 10); w.tube([(-1.05, s * .26, 1.05), (-1.50, s * .30, .98), (-1.55, s * .32, .60)], .022, blk, 8)
        for x in (.12, -.95): b.box((x, s * .40, 2.545), (.06, .16, .08), lamp); b.box((x - .035 * (1 if x > 0 else -1), s * .40, 2.545), (.05, .19, .11), blk)
    # cabine
    for s in (-1, 1): w.tube([(.13, s * .50, 1.22), (.05, s * .50, 2.55)], .036, blk, 10); w.tube([(-1.04, s * .50, 1.22), (-1.10, s * .50, 2.55)], .036, blk, 10); w.tube([(-.52, s * .515, 1.25), (-.56, s * .515, 2.55)], .024, blk, 8)
    b.box((-.48, 0, 1.18), (1.24, 1.04, .14), blk); b.box((-.5, 0, 2.60), (1.46, 1.24, .07), blk); b.box((-.5, 0, 2.675), (1.40, 1.20, .09), red); b.box((-.5, 0, 2.735), (1.05, .90, .06), red); siege(b, -.62, 1.48, blk); volant(w, (-.16, 0, 1.80), .19, blk); b.box((.02, 0, 1.44), (.14, .70, .42), blk)
    b.box((.09, 0, 1.92), (.008, .94, 1.24), gl, ry=-.06); b.box((-1.075, 0, 1.95), (.008, .94, 1.15), gl)
    for s in (-1, 1): b.box((-.48, s * .515, 1.90), (1.08, .008, 1.26), gl); b.box((-.44, s * .535, 1.72), (.12, .025, .03), chrome)
    w.tube([(.10, .05, 1.36), (.09, -.12, 1.75), (.075, -.18, 1.98)], .009, blk, 6)                # essuie-glace
    w.tube([(.42, -.26, 1.5), (.42, -.26, 2.25), (.40, -.26, 2.36), (.34, -.26, 2.42)], .036, chrome, 14); w.tube([(.42, -.26, 1.60), (.42, -.26, 1.98)], .062, blk, 16); w.tube([(.75, .22, 1.52), (.75, .22, 1.78)], .035, blk, 12); w.lathe([(.001, 0), (.075, .0), (.08, .05), (.06, .09), (.001, .10)], blk, 16, Matrix.Translation((.75, .22, 1.77)))
    b.lathe([(.055, 0), (.055, .1), (.03, .13), (.001, .13)], orange, 14, Matrix.Translation((-.98, .42, 2.76))); w.tube([(-.2, -.42, 2.74), (-.26, -.42, 3.12)], .006, blk, 6); b.box((-1.2, 0, .62), (.3, .12, .10), blk); w.tube([(-1.0, 0, .75), (-1.55, 0, .74)], .035, st, 12)
    return _merge(b, w, 'tracteur')

def helice(b, y0, y1, c, r0, r1, pas, m, sens=1, n=18):
    """Vis d'Archimède le long de Y."""
    k = max(4, int(abs(y1 - y0) / pas * n)); vs = []
    for i in range(k + 1): t = sens * 2 * math.pi * i / n; y = y0 + (y1 - y0) * i / k; vs += [(c[0] + r * math.cos(t), y, c[1] + r * math.sin(t)) for r in (r0, r1)]
    b.raw(vs, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], m, True)

def rabatteur(w, HY, c, rd, blk):
    """Le grand moulinet qui couche les épis ; il tourne pendant la moisson."""
    r_ = .50; w.tube([(c[0], -HY + .1, c[1]), (c[0], HY - .1, c[1])], .055, rd, 14); ys = [-2.18, -1.10, 0, 1.10, 2.18]
    for y in ys:
        w.tube([(c[0] + r_ * .72 * math.cos(t), y, c[1] + r_ * .72 * math.sin(t)) for t in [2 * math.pi * k / 30 for k in range(31)]], .011, rd, 6, False)
        for i in range(6): a = i * math.pi / 3 + .2; w.tube([(c[0], y, c[1]), (c[0] + r_ * math.cos(a), y, c[1] + r_ * math.sin(a))], .014, rd, 6)
    for i in range(6):
        a = i * math.pi / 3 + .2; x, z = c[0] + r_ * math.cos(a), c[1] + r_ * math.sin(a); w.tube([(x, -HY + .12, z), (x, HY - .12, z)], .024, rd, 8)
        for j in range(34): y = -HY + .18 + j * (2 * HY - .36) / 33; w.tube([(x, y, z), (x - .015, y, z - .10), (x + .03, y, z - .23)], .0055, blk, 4, False)

def combine(reel=True):
    g = mat('moissonneuse', (.62, .36, .015), .3, (.66, .39, .02), 1.2, spec=.6, coat=.8); g2 = mat('moissonneuse_ombre', (.40, .22, .01), .45); blk = mat('chassis', (.03, .03, .032), .5); gr = mat('fonte', (.09, .09, .095), .5, (.13, .13, .135), 12, .15, 60); rim = mat('jante_r', (.45, .02, .015), .35, coat=.4)
    st = mat('acier', (.55, .54, .52), .28, metal=1); chrome = mat('chrome', (.6, .6, .6), .2, metal=1); rd = mat('rabatteur', (.5, .02, .015), .35, coat=.4); wh = mat('bande', (.80, .78, .72), .35, coat=.5); lamp = mat('phare', (.95, .93, .8), .1, coat=1); orange = mat('gyro', (.9, .3, .02), .2, coat=1); rl = mat('feu_rouge', (.5, .01, .01), .2, coat=1); gl = vitre_claire(); b = M(); w = M()
    for s in (-1, 1): roue(w, (.9, s * 1.17, .9), .9, .60, rim, 24, 12); roue(w, (-2.15, s * .98, .56), .56, .38, rim, 18, 8)
    b.box((.9, 0, .9), (.36, 1.9, .34), gr); b.box((-2.15, 0, .58), (.2, 1.6, .16), gr); b.box((-.6, 0, .80), (3.2, 1.0, .30), gr)
    # caisse centrale et capots latéraux en plusieurs panneaux
    core = [(1.0, .85), (1.0, 2.25), (.1, 2.62), (-2.25, 2.62), (-3.0, 2.15), (-3.05, 1.35), (-2.5, .90)]; plaque(b, core, 0, 1.76, g2)
    for s in (-1, 1):
        y = s * .915
        for pr in ([(.98, 1.88), (.98, 2.24), (.12, 2.58), (-.10, 2.58), (-.10, 1.30), (.25, 1.30), (.55, 1.72)], [(-.13, 1.02), (-.13, 2.58), (-1.32, 2.58), (-1.32, 1.02)], [(-1.35, 1.02), (-1.35, 2.58), (-2.22, 2.58), (-2.42, 2.46), (-2.42, 1.20), (-2.0, 1.20), (-1.86, 1.02)], [(-2.45, 1.26), (-2.45, 2.44), (-2.98, 2.10), (-3.03, 1.38), (-2.82, 1.22)]): plaque(b, pr, y, .07, g)
        b.box((-.78, y + s * .040, 1.50), (2.1, .012, .10), rd); b.box((-.78, y + s * .040, 1.405), (2.1, .012, .035), wh); grille(b, -1.22, -.24, y + s * .042, 1.72, 2.36, 12, gr, blk)
        if s < 0:   # tamis rotatif du moteur
            T = Matrix.Translation((-1.88, y - .035, 2.02)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); w.lathe([(.33, 0), (.36, .03), (.33, .06), (.30, .05), (.001, .05)], blk, 40, T); w.lathe([(.05, .05), (.05, .08), (.001, .085)], st, 16, T)
            for i in range(4): w.box((0, 0, .062), (.60, .022, .012), gr, T=T @ Matrix.Rotation(i * math.pi / 4, 4, 'Z'))
            for r_ in (.12, .2, .27): w.tube([T @ V((math.cos(t) * r_, math.sin(t) * r_, .058)) for t in [2 * math.pi * i / 36 for i in range(37)]], .006, st, 6, False)
        else: grille(b, -2.2, -1.5, y + .042, 1.75, 2.36, 10, gr, blk)
        for x, z in ((-.20, 1.15), (-1.40, 1.15), (.20, 2.05)): b.box((x, y + s * .045, z), (.12, .03, .035), blk)
        for x in (-.05, -.13, -1.35, -2.44): b.box((x, y + s * .037, 2.50), (.05, .02, .07), chrome)
        b.box((-2.92, y + s * .02, 1.95), (.05, .06, .22), rl); b.box((-2.90, y + s * .02, 1.75), (.05, .06, .10), orange); b.box((-.65, y + s * .042, 1.13), (.10, .01, .05), orange)
        # carter et courroie visibles sous les capots
        for x, z, r_ in ((-.35, .98, .17), (-1.15, .95, .24), (-1.65, 1.02, .12)): w.lathe([(r_, 0), (r_ * .88, .03), (r_, .06), (.001, .06)], st if r_ > .15 else gr, 26, Matrix.Translation((x, s * .86, z)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X'))
        w.tube([(-.35, s * .90, 1.14), (-1.15, s * .90, 1.18), (-1.65, s * .90, 1.13)], .014, blk, 6); w.tube([(-.35, s * .90, .81), (-1.15, s * .90, .72), (-1.65, s * .90, .90)], .014, blk, 6)
    # trémie ouverte, pleine de grain
    x0, x1, hy = -1.95, -.25, .80
    for x in (x0, x1): b.box((x, 0, 2.84), (.04, 1.6, .42), g, ry=(-.18 if x == x0 else .18))
    for s in (-1, 1): b.box(((x0 + x1) / 2, s * hy, 2.84), (1.74, .04, .42), g, rx=-s * .18); b.box(((x0 + x1) / 2, s * (hy + .045), 3.045), (1.90, .06, .05), blk)
    for x in (x0 - .045, x1 + .045): b.box((x, 0, 3.045), (.06, 1.70, .05), blk)
    gn = mat('grain', (.72, .45, .12), .8, (.85, .6, .2), 60, .5); vs = [(x0 + (x1 - x0) * i / 16, -hy + 2 * hy * j / 14, 2.84 + .26 * math.exp(-((i / 8 - 1) ** 2 + (j / 7 - 1) ** 2) * 1.6) + R.uniform(-.008, .008)) for i in range(17) for j in range(15)]; w.raw(vs, [(i * 15 + j, (i + 1) * 15 + j, (i + 1) * 15 + j + 1, i * 15 + j + 1) for i in range(16) for j in range(14)], gn, True)
    # capot moteur, échappement, garde-corps
    b.box((-2.42, 0, 2.66), (.62, 1.45, .22), g); grille(b, -2.68, -2.16, -.735, 2.60, 2.74, 4, gr, blk); w.tube([(-2.35, .48, 2.72), (-2.35, .48, 3.20), (-2.40, .48, 3.32), (-2.48, .48, 3.38)], .055, chrome, 14); w.tube([(-2.35, .48, 2.76), (-2.35, .48, 3.05)], .085, blk, 16)
    for y in (-.62, .62): main_courante(w, [(-2.72, y, 2.60), (-2.74, y, 2.95), (-2.62, y, 3.05), (-2.12, y, 3.05), (-2.05, y, 2.9)], blk)
    # vis de vidange repliée
    w.tube([(-.42, .98, 1.9), (-.42, 1.0, 2.95), (-.50, 1.02, 3.16), (-.72, 1.05, 3.24)], .165, g, 20); w.lathe([(.19, 0), (.19, .09)], blk, 22, Matrix.Translation((-.42, 1.0, 2.62))); w.tube([(-.72, 1.05, 3.24), (-3.55, 1.12, 3.36)], .15, g, 22)
    for x in (-.80, -1.75, -2.70, -3.50): f = (x + .72) / -2.83; w.tube([(x + .03, 1.05 + .07 * f, 3.24 + .12 * f), (x - .03, 1.05 + .07 * f, 3.243 + .12 * f)], .172, blk if x in (-.80, -3.50) else st, 22)
    w.tube([(-3.52, 1.12, 3.36), (-3.72, 1.13, 3.33), (-3.82, 1.13, 3.14)], [.155, .16, .14], blk, 18); b.box((-2.75, 1.0, 2.96), (.08, .3, .06), blk); b.box((-2.75, .92, 2.78), (.08, .06, .40), blk)
    # broyeur et éparpilleur de paille
    b.box((-3.10, 0, 1.12), (.42, 1.55, .46), g, ry=-.35); b.box((-3.24, 0, .86), (.55, 1.5, .05), blk, ry=-.45)
    for i in range(9): b.box((-3.34, -.68 + i * .17, .80), (.46, .012, .13), st, ry=-.45)
    b.box((-3.02, 0, 1.75), (.03, 1.3, .55), g2); b.box((-3.045, 0, 1.62), (.02, .52, .12), wh)
    # cabine vitrée
    cx0, cx1 = 1.06, 2.12; b.box((1.55, 0, 1.52), (1.22, 1.50, .16), g); b.box((1.55, 0, 1.42), (1.10, 1.3, .08), blk)
    fr = [(cx1 - .16, 1.60), (cx1 + .04, 2.05), (cx1 + .02, 2.55), (cx1 - .10, 3.0)]
    for s in (-1, 1):
        w.tube(curve([(x, s * .64, z) for x, z in fr]), .034, blk, 10); w.tube([(cx0, s * .66, 1.58), (cx0 + .02, s * .66, 3.0)], .042, blk, 10); w.tube([(1.52, s * .665, 1.6), (1.50, s * .665, 3.0)], .022, blk, 8)
        pr = [(cx0, 1.62), (cx1 - .16, 1.62)] + fr[1:] + [(cx0 + .02, 3.0)]; k = len(pr); w.raw([(x, s * .665, z) for x, z in pr], [tuple(range(k))], gl); b.box((1.44, s * .69, 2.20), (.13, .03, .035), chrome)
        w.tube([(cx1 - .04, s * .66, 2.95), (cx1 + .16, s * .98, 2.98), (cx1 + .16, s * 1.04, 2.86)], .015, blk, 8); b.box((cx1 + .17, s * 1.04, 2.64), (.05, .20, .40), blk); b.box((cx1 + .143, s * 1.04, 2.64), (.008, .17, .35), chrome)
    cf = curve([(x, 0, z) for x, z in fr], 6); w.raw([(p.x + .035 * (1 - abs(y) ** 2 / .4), y, p.z) for p in cf for y in (-.63, -.32, 0, .32, .63)], [(i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5) for i in range(len(cf) - 1) for j in range(4)], gl, True)
    b.box((cx0, 0, 2.05), (.04, 1.25, .95), blk); b.box((1.58, 0, 3.05), (1.34, 1.52, .08), blk); b.box((1.55, 0, 3.135), (1.26, 1.44, .10), g); b.box((1.48, 0, 3.20), (.90, 1.0, .06), g)
    siege(b, 1.36, 1.90, blk); volant(w, (1.80, 0, 2.16), .18, blk); b.box((1.62, -.34, 2.02), (.34, .10, .08), blk); b.box((1.86, -.40, 2.28), (.05, .24, .18), blk)
    for y in (-.56, -.36, .36, .56): b.box((2.245, y, 3.055), (.05, .13, .075), lamp); b.box((2.215, y, 3.055), (.05, .16, .10), blk)
    b.lathe([(.06, 0), (.06, .11), (.03, .14), (.001, .14)], orange, 14, Matrix.Translation((1.15, -.52, 3.19))); w.tube([(1.2, .5, 3.18), (1.12, .5, 3.65)], .007, blk, 6); w.tube([(2.12, .02, 1.68), (2.24, -.2, 2.05), (2.22, -.28, 2.35)], .010, blk, 6)
    # échelle et plate-forme, côté visible
    b.box((1.50, -.98, 1.57), (.95, .58, .05), gr)
    for i in range(5): b.box((1.90 + .055 * i, -1.36, 1.42 - i * .24), (.10, .46, .035), blk)
    for y in (-1.13, -1.59): b.box((2.02, y, .94), (.05, .035, 1.28), g, ry=-.225)
    main_courante(w, [(1.05, -1.26, 1.60), (1.05, -1.26, 2.30), (1.20, -1.26, 2.42), (1.62, -1.26, 2.42), (1.74, -1.26, 2.30), (1.74, -1.26, 1.60)], g, .02); w.tube([(1.05, -1.26, 2.0), (1.74, -1.26, 2.0)], .016, g, 8); main_courante(w, [(1.88, -1.62, 1.55), (1.80, -1.62, 2.25), (1.90, -1.62, 2.32), (2.02, -1.62, 2.1), (2.16, -1.62, .95)], g, .018)
    w.lathe([(.001, 0), (.07, 0), (.07, .32), (.045, .36), (.02, .40), (.001, .40)], rl, 16, Matrix.Translation((1.20, -.80, 1.60)))      # extincteur
    # convoyeur
    vs = [(1.15, 1.42), (1.35, 1.50), (3.02, .86), (3.02, .34), (2.7, .34), (1.15, .88)]; plaque(b, vs, 0, .92, g)
    for s in (-1, 1): b.box((2.15, s * .475, .92), (1.35, .02, .07), blk, ry=.37); b.box((2.0, s * .47, .78), (.7, .02, .16), g2, ry=.37); verin(w, (1.15, s * .42, .62), (2.55, s * .50, .42), .05, blk, chrome)
    for z in (0, .05): w.tube([(1.3, -.52, 1.30 + z), (2.2, -.53, 1.02 + z), (2.95, -.55, .98 + z)], .014, blk, 6)
    # barre de coupe : tablier, vis, lame, diviseurs
    HY = 2.35; b.box((3.02, 0, .62), (.07, 2 * HY, .84), g); b.box((3.05, 0, 1.07), (.12, 2 * HY, .09), blk); b.box((3.44, 0, .17), (.86, 2 * HY, .04), g2)
    for i in range(9): b.box((2.965, -2.1 + i * .525, .62), (.05, .05, .78), g2)
    for s in (-1, 1):
        plaque(b, [(2.98, .14), (2.98, 1.06), (3.30, 1.02), (3.78, .62), (4.62, .16), (4.55, .10)], s * HY, .07, g); w.tube([(3.86, s * HY, .56), (4.35, s * HY, .34), (4.86, s * HY, .10)], [.075, .06, .012], rd, 14); b.box((3.12, s * (HY + .045), .80), (.12, .02, .16), orange); b.box((3.45, s * (HY + .042), .52), (.5, .012, .07), wh); b.box((3.35, s * (HY + .06), .34), (.42, .06, .22), blk)
        w.tube([(3.38, s * .04, .46), (3.38, s * 2.3, .46)], .115, st, 20); helice(w, s * 2.3, s * .35, (3.38, .46), .11, .235, .42, st, s)
    for i in range(14): a = i * 2.4; w.tube([(3.38, -.32 + i * .049, .46), (3.38 + .23 * math.cos(a), -.32 + i * .049, .46 + .23 * math.sin(a))], .008, chrome, 6)
    b.box((3.90, 0, .165), (.08, 2 * HY - .08, .03), blk)
    for i in range(60): y = -HY + .08 + i * (2 * HY - .16) / 59; w.raw([(3.90, y - .022, .18), (3.90, y + .022, .18), (4.07, y, .165), (3.90, y, .205)], [(0, 1, 2), (0, 2, 3), (1, 3, 2)], st)
    c = (3.86, .98)
    if reel: rabatteur(w, HY, c, rd, blk)
    for s in (-1, 1): b.box((3.45, s * (HY - .045), 1.05), (1.0, .05, .08), blk, ry=.10); verin(w, (3.10, s * (HY - .05), .78), (3.62, s * (HY - .05), 1.0), .032, blk, chrome); w.lathe([(.12, 0), (.13, .03), (.12, .05), (.001, .05)], blk, 20, Matrix.Translation((c[0], s * (HY - .06), c[1])) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    return _merge(b, w, 'moissonneuse')
