"""Les grands objets à gagner avec des paniers, puis à poser dans la ferme (js/recompenses.js, js/amenager.js). Calculés par jeu_amenagement.py.
Chaque fonction rend un maillage posé au sol, à z = 0, l'avant vers -y. GAGNES : nom -> (fonction, agrandissement)."""
from ferme_lib import *
T_, R_ = Matrix.Translation, Matrix.Rotation
bois = lambda: mat('bois_g', (.33, .20, .105), .75, (.47, .31, .175), 5, .5, 30)
clair = lambda: mat('bois_cl', (.52, .36, .20), .7, (.66, .48, .29), 6, .4, 30)
pierre = lambda: mat('pierre_g', (.30, .275, .235), .9, (.46, .43, .37), 4, .7, 14)
fer = lambda: mat('fer_g', (.035, .038, .042), .45, metal=.5)
blanc = lambda: mat('blanc_g', (.74, .71, .64), .55, (.82, .79, .72), 6, .1, 20)
eau = lambda: mat('eau_g', (.045, .125, .13), .05, (.07, .17, .165), 3, spec=.8)
vert = lambda: mat('feuille_g', (.07, .22, .035), .55, (.17, .37, .07), 4, trans=.3, rnd=.2)
TONS = dict(rouge=(.66, .035, .025), jaune=(.84, .55, .04), bleu=(.05, .20, .55), vert=(.10, .36, .10), rose=(.80, .25, .38), blanc=(.84, .82, .76), orange=(.82, .27, .03), violet=(.34, .13, .50))
tissu = lambda c: mat('tissu_' + c, TONS[c], .8, tuple(min(.95, v * 1.25 + .02) for v in TONS[c]), 20, .15, 60)
petale = lambda c: mat('petale_' + c, TONS[c], .55, trans=.25)
def fleur(b, p, r, c):
    p = V(p); d = V((R.uniform(-.4, .4), -.6, .7)).normalized(); a = d.orthogonal().normalized(); e = d.cross(a)
    for i in range(6): t = i * 1.047; o = (a * math.cos(t) + e * math.sin(t)); s = (a * -math.sin(t) + e * math.cos(t)) * r * .42; b.raw([p, p + o * r * .6 + s, p + o * r + d * r * .1, p + o * r * .6 - s], [(0, 1, 2, 3)], petale(c), True)
    b.ball(tuple(p + d * r * .1), r * .28, mat('coeur_g', (.80, .50, .04), .7), 8)
def touffes(b, x, y, z, l, p, n, cs, r=.10):
    for _ in range(n * 3): c = V((x + R.uniform(-l, l), y + R.uniform(-p, p), z + R.uniform(-.02, .12))); d = V((R.gauss(0, 1), R.gauss(0, 1), R.uniform(.3, 1.2))).normalized() * .13; o = V((-d.y, d.x, 0)).normalized() * .035; b.raw([c, c + d * .5 + o, c + d, c + d * .5 - o], [(0, 1, 2, 3)], vert(), True)
    for i in range(n): fleur(b, (x + R.uniform(-l, l), y + R.uniform(-p, p), z + R.uniform(.10, .22)), r * R.uniform(.8, 1.15), cs[i % len(cs)])
def dalle(b, r, z=.06, n=26, m=None): b.lathe([(.001, 0), (r, 0), (r, z * .8), (r - .03, z), (.001, z)], m or pierre(), n)

def fanions():
    """Deux mâts et trois cordes de petits drapeaux."""
    b = M(); cs = ['rouge', 'jaune', 'bleu', 'blanc', 'vert', 'orange']
    for x in (-2.1, 2.1): b.tube([(x, 0, 0), (x, 0, 2.7)], [.06, .045], blanc(), 12); b.ball((x, 0, 2.76), .09, tissu('jaune'), 12); b.lathe([(.001, .2), (.17, .16), (.2, 0), (.001, 0)], pierre(), 14, T_((x, 0, 0)))
    for k, (z, f) in enumerate(((2.6, .42), (1.95, .30))):
        P = [V((-2.1 + 4.2 * t, 0, z - f * 4 * t * (1 - t))) for t in [i / 20 for i in range(21)]]; b.tube(P, .012, blanc(), 5)
        for i in range(9): p = P[2 + i * 2]; w, h, c = .155, .40, tissu(cs[(i + k * 2) % 6]); u = R.uniform(-.10, .10); b.raw([p + V((-w, 0, 0)), p + V((w, 0, 0)), p + V((w * .5, u * .5, -h * .5)), p + V((0, u, -h)), p + V((-w * .5, u * .5, -h * .5))], [(0, 1, 2, 3, 4)], c)
    return b.mesh('fanions')
def arche():
    """Arche de bois couverte de roses."""
    b = M(); w = blanc()
    for y in (-.28, .28):
        b.tube([(-.95, y, 0), (-.95, y, 1.65)] + [(-.95 * math.cos(t), y, 1.65 + .75 * math.sin(t)) for t in [math.pi * i / 14 for i in range(1, 14)]] + [(.95, y, 1.65), (.95, y, 0)], .045, w, 8)
    for s in (-1, 1): [b.box((s * .95, 0, .25 + i * .28), (.04, .56, .04), w) for i in range(6)]
    for i in range(1, 9): t = math.pi * i / 9; b.box((-.95 * math.cos(t), 0, 1.65 + .75 * math.sin(t)), (.04, .6, .04), w)
    P = [(s * .95, .2 + i * .13) for s in (-1, 1) for i in range(11)] + [(-.95 * math.cos(t), 1.65 + .75 * math.sin(t)) for t in [math.pi * i / 20 for i in range(21)]]
    for x, z in P: leaf_ball(b, (x, 0, z), .22, 46, vert(), .085, 1); [fleur(b, (x + R.uniform(-.2, .2), R.uniform(-.34, -.20), z + R.uniform(-.16, .18)), R.uniform(.085, .125), R.choice(['rose', 'rose', 'rouge', 'blanc'])) for _ in range(3)]
    return b.mesh('arche')
def piquenique():
    """Table de pique-nique, nappe à carreaux, panier et parasol."""
    b = M(); w = clair(); z = .74
    for i in range(5): b.box((0, -.34 + i * .17, z), (2.0, .155, .05), w)
    for s in (-1, 1):
        [b.box((0, s * (.72 + j * .16), .44), (2.0, .145, .05), w) for j in (0, 1)]
        for x in (-.72, .72): b.box((x, s * .44, .37), (.09, .07, .86), w, rx=s * .48)
    for x in (-.72, .72): b.box((x, 0, .40), (.07, 1.75, .09), w); b.box((x, 0, .69), (.07, .8, .08), w)
    for i in range(10):
        for j in range(6): b.box((-.675 + i * .15, -.375 + j * .15, z + .032), (.15, .15, .008), tissu('rouge' if (i + j) % 2 else 'blanc'))
    for i in range(10): b.box((-.675 + i * .15, -.455, z - .05), (.15, .01, .16), tissu('rouge' if i % 2 else 'blanc'))
    b.tube([(0, 0, 0), (0, 0, 2.55)], .035, blanc(), 10)
    n = 16
    for i in range(n):
        a, c = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; r, zt, zb = 1.45, 2.55, 2.0; m = tissu('jaune' if i % 2 else 'blanc'); q = lambda t, k: (r * k * math.cos(t), r * k * math.sin(t), zt + (zb - zt) * k ** 1.5)
        for k in range(4): b.raw([q(a, k / 4), q(c, k / 4), q(c, (k + 1) / 4), q(a, (k + 1) / 4)], [(0, 1, 2, 3)], m, True)
        b.raw([q(a, 1), q(c, 1), (r * math.cos(c), r * math.sin(c), zb - .14), (r * math.cos(a), r * math.sin(a), zb - .14)], [(0, 1, 2, 3)], m)
    b.ball((0, 0, 2.6), .06, tissu('jaune'), 10)
    pn = mat('osier', (.42, .26, .11), .8, (.60, .40, .20), 30, .9, 60); b.lathe([(.001, 0), (.15, 0), (.20, .20), (.17, .20), (.13, .03), (.001, .03)], pn, 18, T_((.55, -.12, z + .03))); [b.ball((.55 + u, -.12 + v, z + .22), .07, tissu(c), 12) for u, v, c in ((-.07, 0, 'rouge'), (.07, .03, 'vert'), (0, -.07, 'orange'))]
    b.lathe([(.001, 0), (.16, .015), (.17, .03), (.001, .02)], blanc(), 20, T_((-.45, -.18, z + .035))); b.ball((-.45, -.18, z + .09), .10, mat('tarte', (.62, .33, .08), .6), 14, (1, 1, .5)); return b.mesh('piquenique')
def charrette():
    """Petite charrette peinte en bleu, pleine de fleurs."""
    b = M(); w = mat('bleu_ch', (.07, .22, .40), .6, (.12, .30, .50), 6, .3, 30); bo = bois()
    for s in (-1, 1): b.box((0, s * .44, .86), (1.7, .05, .36), w)
    for s in (-1, 1): b.box((s * .85, 0, .86), (.05, .92, .36), w)
    b.box((0, 0, .70), (1.7, .9, .05), bo); b.box((0, 0, .90), (1.6, .8, .2), soil())
    for s in (-1, 1): b.tube([(-.8, s * .34, .66), (-1.75, s * .30, .60), (-2.05, s * .28, .70)], .035, bo, 8); b.tube([(-1.1, s * .34, .62), (-1.1, s * .34, 0)], .03, bo, 8)
    for s in (-1, 1):
        T = T_((.15, s * .56, .46)) @ R_(math.pi / 2, 4, 'X'); b.lathe([(.40, -.035), (.46, -.035), (.46, .035), (.40, .035), (.40, -.035)], bo, 32, T); b.lathe([(.001, -.07), (.08, -.07), (.08, .07), (.001, .07)], bo, 14, T)
        for i in range(10): a = i * .628; b.tube([T @ V((.07 * math.cos(a), .07 * math.sin(a), 0)), T @ V((.41 * math.cos(a), .41 * math.sin(a), 0))], .018, clair(), 6)
    touffes(b, 0, 0, 1.02, .74, .36, 62, ['rose', 'jaune', 'blanc', 'violet', 'rouge'], .12); return b.mesh('charrette')
def tipi():
    """Tipi de toile, perches de bois et tapis devant l'entrée."""
    b = M(); h, r, n = 2.55, 1.25, 20; t0 = -math.pi / 2
    def p(a, k): return (r * (1 - k) * math.cos(a) * (1 + .03 * math.cos(a * 5)), r * (1 - k) * math.sin(a) * (1 + .03 * math.cos(a * 5)), h * k)
    for i in range(n):
        a, c = t0 + 2 * math.pi * i / n, t0 + 2 * math.pi * (i + 1) / n
        for j in range(10):
            k, l = j / 11, (j + 1) / 11
            if (i == 0 or i == n - 1) and j < 6: continue
            b.raw([p(a, k), p(c, k), p(c, l), p(a, l)], [(0, 1, 2, 3)], tissu('orange') if j in (1,) else tissu('bleu') if j == 2 else mat('toile', (.72, .62, .45), .9, (.82, .73, .56), 14, .2, 50), True)
    for s in (-1, 1): a = t0 + s * 2 * math.pi / n; b.raw([p(a, 0), p(a, 6 / 11), tuple(v * 1.0 for v in (s * .05 + p(a, 6 / 11)[0], p(a, 6 / 11)[1] - .02, p(a, 6 / 11)[2])), (p(a, 0)[0] + s * .42, p(a, 0)[1] - .16, .01), ], [(0, 1, 2, 3)], mat('toile', (.72, .62, .45)))
    b.raw([(-.5, -.55, .02), (.5, -.55, .02), (.3, -.4, 1.4), (-.3, -.4, 1.4)], [(0, 1, 2, 3)], mat('dedans', (.05, .035, .025), 1))
    for i in range(7): a = 2 * math.pi * i / 7 + .2; d = V((math.cos(a), math.sin(a), 0)); b.tube([d * r * 1.02, V((0, 0, h * .97)) - d * .02, V((0, 0, h * 1.02)) - d * .28 + V((0, 0, .34))], [.035, .03, .024], clair(), 7)
    for j, c in enumerate(('rouge', 'jaune', 'bleu', 'jaune', 'rouge')): b.box((0, -1.42 - j * .13, .02), (.95, .13, .03), tissu(c))
    return b.mesh('tipi')
def balancoire():
    """Portique à deux balançoires."""
    b = M(); w = clair(); H = 2.35
    for x in (-1.55, 1.55):
        for s in (-1, 1): b.tube([(x + math.copysign(.12, x), s * .85, 0), (x, 0, H)], .065, w, 10)
        b.tube([(x + math.copysign(.06, x), -.45, 1.1), (x + math.copysign(.06, x), .45, 1.1)], .045, w, 8)
    b.tube([(-1.75, 0, H), (1.75, 0, H)], .075, w, 12); co = mat('corde', (.55, .43, .26), .9)
    for x, y, c in ((-.72, -.34, 'rouge'), (.72, .22, 'bleu')):
        for s in (-.22, .22): b.tube([(x + s, 0, H), (x + s, y, .56)], .016, co, 6); b.lathe([(.055, -.03), (.055, .03)], fer(), 10, T_((x + s, 0, H)))
        b.box((x, y, .55), (.56, .24, .045), tissu(c))
    return b.mesh('balancoire')
def bassin():
    """Petit bassin rond, nénuphars, roseaux et grenouille."""
    b = M(); m = pierre()
    for i in range(22): a = i * .2856; b.ball((1.42 * math.cos(a), 1.10 * math.sin(a), .07), R.uniform(.17, .23), m, 12, (1.15, 1, .72))
    b.lathe([(.001, .09), (1.38, .09)], eau(), 40, Matrix.Diagonal((1, .775, 1, 1))); nf = mat('nenu', (.06, .24, .06), .45, (.13, .36, .10), 6)
    for x, y, r in ((-.55, -.25, .26), (.15, -.50, .22), (.62, -.05, .28), (-.15, .22, .24), (-.92, .12, .19), (.35, .45, .20)):
        v = [(x, y, .11)] + [(x + r * math.cos(a), y + r * .8 * math.sin(a), .115) for a in [.35 + i * (2 * math.pi - .7) / 18 for i in range(19)]]; b.raw(v, [(0, i, i + 1) for i in range(1, 19)], nf, True)
    for x, y, c in ((-.5, -.2, 'rose'), (.66, .0, 'blanc'), (-.13, .25, 'rose')):
        for k, (n, r, z) in enumerate(((8, .17, .05), (6, .11, .11))):
            for i in range(n): a = i * 6.283 / n + k * .4; d = V((math.cos(a), math.sin(a), 0)); o = V((-d.y, d.x, 0)) * r * .30; q = V((x, y, .12)); b.raw([q, q + d * r * .6 + o + V((0, 0, z * .6)), q + d * r + V((0, 0, z * 1.6)), q + d * r * .6 - o + V((0, 0, z * .6))], [(0, 1, 2, 3)], petale(c), True)
        b.ball((x, y, .17), .035, tissu('jaune'), 8)
    for i in range(16): x, y = 1.0 + R.uniform(-.25, .3), .72 + R.uniform(-.15, .2); z = R.uniform(.9, 1.5); b.tube([(x, y, 0), (x + .03, y, z)], .014, vert(), 5); b.tube([(x + .03, y, z - .02), (x + .03, y, z + .24)], .038, mat('massette', (.16, .075, .03), .9), 8)
    for i in range(30): x, y = 1.0 + R.uniform(-.35, .4), .72 + R.uniform(-.2, .25); z = R.uniform(.5, 1.1); u = R.uniform(-.3, .3); b.raw([(x - .025, y, 0), (x + .025, y, 0), (x + u * .5 + .015, y, z * .7), (x + u, y, z)], [(0, 1, 2, 3)], vert(), True)
    g = mat('grenouille', (.13, .40, .05), .35, (.24, .55, .10), 20, coat=.3); c = V((.62, -.10, .17)); b.ball(tuple(c), .10, g, 16, (1, 1.15, .75)); b.ball(tuple(c + V((0, -.09, .05))), .075, g, 14, (1.1, 1, .75)); [(b.ball(tuple(c + V((s * .045, -.10, .105))), .027, g, 10), b.ball(tuple(c + V((s * .050, -.12, .112))), .014, mat('oeil_g', (.01, .01, .01), .1), 8), b.ball(tuple(c + V((s * .10, .02, -.03))), .055, g, 10, (.8, 1.4, .7))) for s in (-1, 1)]
    return b.mesh('bassin')
def pigeonnier():
    """Petite tour de bois à étages, toit pointu et trois pigeons."""
    b = M(); w = blanc(); to = mat('ardoise_g', (.10, .115, .14), .7, (.17, .19, .22), 8, .4, 20)
    b.tube([(0, 0, 0), (0, 0, 1.5)], .11, bois(), 12); [b.tube([(0, 0, 1.05), (.34 * math.cos(a), .34 * math.sin(a), 1.5)], .035, bois(), 8) for a in (.78, 2.35, 3.93, 5.5)]; b.lathe([(.001, 0), (.28, 0), (.22, .14), (.12, .18)], pierre(), 16)
    t8 = R_(math.pi / 8, 4, 'Z')
    for k in range(2):
        z = 1.5 + k * .62; b.lathe([(.001, z), (.60, z), (.60, z + .05), (.44, z + .05), (.44, z + .60), (.001, z + .60)], w, 8, t8)
        for i in range(8):
            a = i * math.pi / 4; T = R_(a, 4, 'Z') @ T_((.411, 0, z + .28)) @ R_(math.pi / 2, 4, 'Y'); b.lathe([(.001, 0), (.10, 0)], mat('trou', (.02, .014, .01), 1), 16, T); b.lathe([(.10, -.006), (.125, .006), (.10, .012)], bois(), 16, T)
    b.lathe([(.62, 2.72), (.66, 2.76), (.30, 3.20), (.03, 3.62), (.001, 3.62)], to, 8, t8); b.ball((0, 0, 3.66), .05, fer(), 10)
    for (x, y, z, a), c in zip(((.10, -.56, 1.64, -.3), (-.40, -.34, 2.26, 2.4), (.02, .0, 3.78, .2)), ((.78, .77, .75), (.34, .37, .44), (.80, .79, .77))):
        m = mat(f'pigeon{c[0]}', c, .7); T = T_((x, y, z)) @ R_(a, 4, 'Z'); q = lambda u, v, t: tuple(T @ V((u, v, t))); b.ball(q(0, 0, 0), .085, m, 14, (1.35, .9, .95)); b.ball(q(.10, 0, .10), .05, m, 12); b.tube([q(.06, 0, .03), q(.10, 0, .09)], [.06, .045], m, 10); b.tube([q(-.08, 0, .0), q(-.24, 0, -.03)], [.05, .03], m, 8); b.tube([q(.145, 0, .10), q(.18, 0, .09)], [.014, .003], tissu('orange'), 6); [b.ball(q(.125, s * .035, .115), .009, mat('oeil_g', (.01, .01, .01), .1), 6) for s in (-1, 1)]
    return b.mesh('pigeonnier')
def fontaine():
    """Fontaine de pierre à deux vasques, l'eau qui retombe."""
    b = M(); p = pierre(); b.lathe([(.001, 0), (1.35, 0), (1.35, .10), (1.25, .14), (1.25, .46), (1.34, .50), (1.34, .58), (1.10, .58), (1.10, .22), (.001, .22)], p, 40)
    b.lathe([(.001, .48), (1.10, .48)], eau(), 40); b.lathe([(.26, .2), (.20, .42), (.13, .55), (.12, .95), (.18, 1.02), (.62, 1.16), (.68, 1.26), (.60, 1.26), (.16, 1.14), (.09, 1.2), (.08, 1.55), (.13, 1.60), (.33, 1.70), (.36, 1.77), (.30, 1.77), (.10, 1.70), (.05, 1.85), (.09, 1.95), (.001, 2.06)], p, 32)
    b.lathe([(.14, 1.225), (.62, 1.225)], eau(), 32); b.lathe([(.08, 1.745), (.31, 1.745)], eau(), 24); j = mat('jet', (.72, .86, .92), .05, trans=.6, spec=.8)
    for r, z0, z1, n in ((.36, 1.76, 1.24, 12), (.69, 1.25, .50, 20)):
        for i in range(n): a = i * 6.283 / n + R.uniform(-.06, .06); P = [((r + .22 * t) * math.cos(a), (r + .22 * t) * math.sin(a), z0 + .05 * t - (z0 + .05 - z1) * t * t) for t in [k / 6 for k in range(7)]]; b.tube(P, [.016, .018, .02, .02, .018, .016, .012], j, 6)
    for i in range(50): a, r = R.uniform(0, 6.28), R.choice([.58, .91]) + R.uniform(-.06, .06); b.ball((r * math.cos(a), r * math.sin(a), .49 if r > .7 else 1.235), R.uniform(.015, .035), j, 6)
    return b.mesh('fontaine')
def eolienne():
    """Éolienne de ferme, qui pompe l'eau : tour de fer et roue à pales."""
    b = M(); f = mat('galva', (.40, .43, .45), .4, (.52, .55, .57), 12, metal=.5); H = 4.2
    P = lambda s, t, z: V((s * (.80 - .62 * z / H), t * (.80 - .62 * z / H), z))
    for s in (-1, 1):
        for t in (-1, 1): b.tube([P(s, t, 0), P(s, t, H)], .040, f, 8)
    for i in range(5):
        z, y = i * H / 5, (i + 1) * H / 5
        for (a, c), (d, e) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): b.tube([P(a, c, y), P(d, e, y)], .022, f, 6); b.tube([P(a, c, z), P(d, e, y)], .014, f, 5); b.tube([P(d, e, z), P(a, c, y)], .014, f, 5)
    b.box((0, 0, H + .02), (.62, .62, .05), bois()); b.tube([(0, .1, H), (0, .1, H + .42)], .06, f, 10); T = T_((0, -.30, H + .42)) @ R_(.25, 4, 'Z') @ R_(math.pi / 2, 4, 'X'); b.tube([T @ V((0, 0, .12)), T @ V((0, 0, -.9))], .045, f, 10)
    for i in range(18):
        a = i * 6.283 / 18; d = V((math.cos(a), math.sin(a), 0)); o = V((-d.y, d.x, 0)); q = lambda r, w, z: T @ (d * r + o * w + V((0, 0, z))); b.raw([q(.26, -.035, .02), q(.26, .035, -.03), q(1.02, .135, -.07), q(1.02, -.135, .05)], [(0, 1, 2, 3)], tissu('rouge') if i % 3 == 0 else blanc())
    for r in (.26, .72): b.tube([T @ V((r * math.cos(t), r * math.sin(t), 0)) for t in [6.283 * i / 36 for i in range(37)]], .014, f, 5)
    b.ball(tuple(T @ V((0, 0, .06))), .10, f, 12); q = lambda u, z: T @ V((0, z, -u)); b.raw([q(.85, -.05), q(.95, -.30), q(1.5, -.34), q(1.5, .34), q(.95, .30), q(.85, .05)], [(0, 1, 2, 3, 4, 5)], tissu('rouge'))
    b.tube([(0, 0, H), (0, 0, .5)], .02, f, 6); b.lathe([(.001, 0), (.24, 0), (.24, .5), (.20, .5), (.20, .42), (.001, .42)], bois(), 18); return b.mesh('eolienne')
def kiosque():
    """Kiosque blanc à huit côtés, toit pointu, bancs et guirlande."""
    b = M(); w = blanc(); to = mat('toit_k', (.07, .22, .20), .6, (.12, .32, .28), 6, .4, 24); t8 = R_(math.pi / 8, 4, 'Z'); r = 1.55
    b.lathe([(.001, 0), (1.85, 0), (1.85, .16), (1.75, .16), (1.75, .30), (.001, .30)], pierre(), 8, t8); b.lathe([(.001, .31), (1.70, .31)], clair(), 8, t8); [b.box((0, -1.95 - i * .22, .16 - i * .09), (.9, .28, .12), pierre()) for i in range(2)]
    K = [(r * math.cos(a), r * math.sin(a)) for a in [math.pi / 8 + i * math.pi / 4 for i in range(8)]]
    for i, (x, y) in enumerate(K):
        b.tube([(x, y, .3), (x, y, 2.35)], .06, w, 10); u, v = K[(i + 1) % 8]; m = ((x + u) / 2, (y + v) / 2); a = math.atan2(v - y, u - x); L = math.hypot(u - x, v - y); b.box((*m, 2.28), (L, .07, .14), w, rz=a)
        for e, s in ((x, 1), (u, -1)): pass
        if i != 5:
            b.box((*m, 1.05), (L, .06, .07), w, rz=a); b.box((*m, .48), (L, .05, .05), w, rz=a); [b.box((x + (u - x) * t, y + (v - y) * t, .76), (.035, .035, .54), w) for t in (.2, .4, .6, .8)]
        P = [(x + (u - x) * t, y + (v - y) * t, 2.18 - .22 * 4 * t * (1 - t)) for t in [k / 8 for k in range(9)]]; b.tube(P, .010, fer(), 4)
        for k in (2, 4, 6): l = mat('ampoule', (1, .70, .30), .3); q = l.node_tree.nodes.get('Principled BSDF'); q.inputs['Emission Color'].default_value = (1, .62, .22, 1); q.inputs['Emission Strength'].default_value = 1.6; b.ball((P[k][0], P[k][1], P[k][2] - .05), .045, l, 8)
    for i in range(12): t, u = i / 12, (i + 1) / 12; f = lambda q: (1.97 * (1 - q), 2.34 + 1.02 * q ** .92); (ra, za), (rb, zb) = f(t), f(u); b.lathe([(ra + .03, za), (ra + .03, za + .035), (rb, zb + .05)], to, 8, t8)      # rangs de tuiles
    for i in range(8): a = math.pi / 8 + i * math.pi / 4; b.tube([(2.0 * math.cos(a), 2.0 * math.sin(a), 2.39), (1.05 * math.cos(a), 1.05 * math.sin(a), 2.92), (.03 * math.cos(a), .03 * math.sin(a), 3.44)], .035, w, 6)
    b.lathe([(.001, 3.36), (.07, 3.38), (.05, 3.52), (.09, 3.60), (.001, 3.74)], w, 12); return b.mesh('kiosque')
def cabane():
    """Cabane dans un arbre : plateforme, petite maison, échelle et toboggan."""
    b = M(); ec = mat('ecorce', (.13, .085, .055), .9, (.24, .17, .12), 9, .8); w = clair(); bo = bois(); to = mat('toit_cab', (.42, .10, .05), .75, (.58, .18, .09), 6, .4, 20); f = vert()
    b.tube([(0, .35, 0), (.04, .38, 1.0), (-.05, .45, 2.2), (.05, .6, 3.4), (0, .6, 4.1)], [.40, .30, .27, .22, .12], ec, 14); [b.tube([(0, .36, .25), (.75 * math.cos(a), .36 + .6 * math.sin(a), .0)], [.2, .05], ec, 8) for a in (.3, 1.7, 3.2, 4.4, 5.4)]
    for p, q in (((0, .5, 2.6), (-1.1, .9, 3.9)), ((0, .55, 3.0), (1.2, .9, 4.1)), ((0, .6, 3.3), (.2, 1.3, 4.5))): b.tube([p, tuple((a + c) / 2 + .05 for a, c in zip(p, q)), q], [.15, .10, .05], ec, 9)
    for c, r in (((-1.25, .95, 4.1), .85), ((1.3, .9, 4.2), .9), ((.1, 1.2, 4.75), 1.05), ((-.5, .5, 4.75), .8), ((.75, .5, 4.9), .75)): leaf_ball(b, c, r, 1500, f, .13, .8)
    z = 1.75; [b.box((-1.05 + i * .21, -.05, z), (.195, 2.0, .06), w) for i in range(11)]; [b.tube([(x, y, 0), (x, y, z)], .065, bo, 10) for x in (-1.0, 1.0) for y in (-.92, .8)]; [b.box((0, y, z - .08), (2.25, .10, .10), bo) for y in (-.85, .75)]
    X, Y, L, P, H = -.18, .15, 1.45, 1.05, 1.05; y0 = Y - P / 2
    for i in range(7):
        u = X - L / 2 + .10 + i * .207
        if i not in (4, 5): b.box((u, y0, z + H / 2), (.195, .05, H), w)
        else: b.box((u, y0, z + H * .90), (.195, .05, H * .2), w)
        b.box((u, Y + P / 2, z + H / 2), (.195, .05, H), w)
    for s in (-1, 1): [b.box((X + s * L / 2, y0 + .09 + i * .175, z + H / 2 + .05), (.05, .165, H + .1), w) for i in range(6)]
    b.box((X + .30, y0 + .04, z + .42), (.42, .03, .84), mat('dedans', (.05, .035, .025), 1)); b.box((X - .35, y0 - .03, z + .60), (.34, .03, .34), mat('vitre_c', (.35, .55, .65), .1, spec=.8)); [b.box((X - .35 + u, y0 - .05, z + .60 + v), d, tissu('blanc')) for u, v, d in ((0, .18, (.42, .03, .05)), (0, -.18, (.42, .05, .05)), (-.18, 0, (.05, .03, .36)), (.18, 0, (.05, .03, .36)), (0, 0, (.03, .03, .34)))]
    for s in (-1, 1):
        for r in range(5): t = r / 5; b.box((X, Y + s * (.74 - t * .66), z + H - .07 + t * .56), (L + .36, .19, .045), to, rx=-s * .72)
    for x in (-1.05, -.55, .1, .62): b.box((x, -1.0, z + .28), (.05, .05, .52), bo)
    b.box((-.22, -1.0, z + .52), (1.75, .05, .06), bo); b.box((-.22, -1.0, z + .28), (1.75, .04, .05), bo)
    s = [(1.10, -.55, z + .02), (1.45, -.60, z - .05), (2.15, -.72, .75), (2.65, -.80, .28), (3.05, -.86, .20)]; v, fc = [], []
    for x, y, h in s: v += [(x, y - .27, h + .15), (x, y - .25, h), (x, y + .25, h), (x, y + .27, h + .15)]
    for i in range(4): fc += [(i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4) for k in range(3)]
    b.raw(v, fc, tissu('jaune'), True); b.box((2.72, -.81, .12), (.06, .46, .24), bo)
    for s in (-1, 1): b.tube([(-.95 + s * .20 - .1, -1.55, 0), (-.95 + s * .20, -1.02, z + .35)], .03, bo, 7)
    for i in range(6): t = (i + .6) / 7; b.tube([(-1.17 + .1 * t, -1.55 + .5 * t, t * (z + .2)), (-.83 + .1 * t, -1.55 + .5 * t, t * (z + .2))], .022, bo, 6)
    return b.mesh('cabane')
def montgolfiere():
    """Montgolfière à rayures, nacelle d'osier retenue par des cordes."""
    b = M(); cs = ['rouge', 'jaune', 'orange', 'blanc', 'bleu', 'blanc', 'orange', 'jaune']; n = 48; z0 = 1.55; prof = [(.34, 0), (.48, .22), (.82, .70), (1.18, 1.25), (1.42, 1.80), (1.48, 2.25), (1.38, 2.72), (1.10, 3.14), (.66, 3.42), (.22, 3.54), (.001, 3.56)]
    for i in range(n):
        m = tissu(cs[(i // 3) % 8]); a, c = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; g = lambda t: 1 + .022 * abs(math.sin(t * 8))
        for (r, z), (q, y) in zip(prof, prof[1:]): mm = tissu('bleu') if 1.80 <= z < 2.25 and (i // 3) % 2 == 0 else m; b.raw([(r * g(a) * math.cos(a), r * g(a) * math.sin(a), z0 + z), (r * g(c) * math.cos(c), r * g(c) * math.sin(c), z0 + z), (q * g(c) * math.cos(c), q * g(c) * math.sin(c), z0 + y), (q * g(a) * math.cos(a), q * g(a) * math.sin(a), z0 + y)], [(0, 1, 2, 3)], mm, True)
    os_ = mat('osier', (.42, .26, .11), .8, (.60, .40, .20), 30, .9, 60); b.box((0, 0, .46), (.72, .62, .60), os_); b.box((0, 0, .78), (.80, .70, .07), mat('cuir', (.22, .09, .03), .6)); b.box((0, 0, .765), (.60, .50, .06), mat('dedans', (.05, .035, .025), 1))
    for s in (-1, 1):
        for t in (-1, 1): b.tube([(s * .34, t * .29, .78), (s * .24, t * .24, z0 + .04)], .014, fer(), 6); b.tube([(s * .36, t * .31, .74), (s * 1.25, t * .95, 0)], .012, mat('corde', (.55, .43, .26), .9), 5); b.ball((s * .40, t * .34, .48), .085, mat('sable', (.60, .48, .30), .9), 10, (1, 1, 1.4)); b.tube([(s * 1.25, t * .95, 0), (s * 1.28, t * .98, .22)], .03, bois(), 6)
    fl = mat('flamme_m', (1, .55, .15), .4); q = fl.node_tree.nodes.get('Principled BSDF'); q.inputs['Emission Color'].default_value = (1, .45, .10, 1); q.inputs['Emission Strength'].default_value = 4; b.tube([(0, 0, 1.25), (0, 0, 1.42), (0, 0, 1.66)], [.05, .07, .005], fl, 8); b.box((0, 0, 1.22), (.30, .06, .05), fer()); return b.mesh('montgolfiere')
GAGNES = {'fanions': (fanions, 1.35), 'arche': (arche, 1.55), 'piquenique': (piquenique, 1.35), 'charrette': (charrette, 1.6), 'tipi': (tipi, 1.4), 'balancoire': (balancoire, 1.35), 'bassin': (bassin, 1.5), 'pigeonnier': (pigeonnier, 1.25), 'fontaine': (fontaine, 1.45), 'eolienne': (eolienne, 1.15), 'kiosque': (kiosque, 1.3), 'cabane': (cabane, 1.25), 'montgolfiere': (montgolfiere, 1.35)}
if __name__ == '__main__':      # essai : python objets_gagnes.py <image> [largeur] [noms]
    import sys
    L = sys.argv[3].split(',') if len(sys.argv) > 3 else list(GAGNES); s = reset(20, int(sys.argv[2]), int(sys.argv[2]) * 3 // 4); light(44, -48, 4.4, .30); g = M(); g.box((0, 0, -.01), (160, 160, .02), mat('s', (.13, .20, .05))); g.obj('sol'); n = 5 if len(L) > 6 else 3
    for i, k in enumerate(L): add(GAGNES[k][0](), k, ((i % n - (n - 1) / 2) * 5.4, -(i // n) * 7.5 + 7, 0), 0, GAGNES[k][1])
    camera((0, -44, 27) if n == 5 else (0, -30, 19), (0, 0, 1.2) if n == 5 else (0, 4, 1.2), 50); render(sys.argv[1])
