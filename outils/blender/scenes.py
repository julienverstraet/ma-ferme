"""Scènes du jeu. Usage : python scenes.py <scene> <sortie.jpg> [largeur] [échantillons] [saison]
scènes : ferme, traite, poulailler, potager, labour, moisson   saisons : printemps, ete, automne, hiver"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from animaux import cow, hen, sheep, duck
from engins import tractor, combine
N = noise.noise

SAISON = {
 'printemps': dict(g=((.10, .24, .035), (.20, .36, .06)), f=((.10, .27, .03), (.22, .42, .07)), sun=4.0, el=42, col=(1, .95, .87)),
 'ete':       dict(g=((.13, .23, .035), (.27, .34, .07)), f=((.05, .17, .02), (.12, .28, .04)), sun=4.6, el=50, col=(1, .93, .80)),
 'automne':   dict(g=((.17, .20, .05), (.31, .28, .09)), f=((.42, .13, .02), (.62, .32, .04)), sun=3.8, el=27, col=(1, .83, .62)),
 'hiver':     dict(g=((.80, .84, .92), (.88, .91, .96)), f=((.10, .16, .06), (.2, .25, .1)), sun=3.0, el=24, col=(1, .90, .80)),
}

def herbe(S, k): return mat('herbe' + k, S['g'][0], .7, S['g'][1], 3, trans=.35, rnd=.22)
def feuille(S, k): return mat('feuille' + k, S['f'][0], .55, S['f'][1], 1.5, trans=.35, rnd=.2)
def inr(x, y, r): return r[0] <= x <= r[2] and r[1] <= y <= r[3]

# ================================================================ vue globale
def ferme(k='printemps'):
    S = SAISON[k]; W = k == 'hiver'
    light(S['el'], -48, S['sun'], .30, S['col'])
    champs = [(15, 13, 47, 25), (15, -1, 47, 11), (15, -15, 47, -3)]
    def path_d(x, y):   # distance au réseau de chemins
        segs = [((-13, -60), (-12, -12)), ((-12, -12), (-10, 6)), ((-10, 6), (12.6, 6)), ((12.6, 28), (12.6, -40)), ((-10, 6), (-22, 9)), ((-12, -8), (-19, -6))]
        d = 99
        for (a, b), (c, e) in segs:
            vx, vy = c - a, e - b; t = max(0, min(1, ((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy))); d = min(d, math.hypot(x - a - t * vx, y - b - t * vy))
        return d + .5 * N(V((x * .5, y * .5, 0)))
    pond = (6.3, -16.3); pdist = lambda x, y: math.hypot((x - pond[0]) / 1.02, y - pond[1]) + .5 * N(V((x * .4, y * .4, 9)))
    rive = lambda x, y: x < pond[0] and abs(math.atan2(y - pond[1], pond[0] - x) + .45) < .42      # berge en pente douce, sans pierres, pour les canards
    def H(x, y):
        h = .12 * N(V((x * .12, y * .12, 0)))
        if y > 32: h += (y - 32) ** 1.25 * .10 * (1 + .55 * N(V((x * .018, y * .018, 4))))
        q = pdist(x, y)
        if q < 4.5: h -= min(1.1, (4.5 - q) * (.55 if not rive(x, y) else .22))
        return h
    ground = mat('sol' + k, S['g'][0], .9, S['g'][1], .35, .3, 9)
    grid(330, 250, 1.0, lambda x, y: H(x, y + 72), ground, (0, 72, 0), 'terrain')
    grid(110, 75, .33, lambda x, y: H(x, y - 5) + .01, ground, (0, -5, 0), 'terrain2')
    # chemins : graviers posés
    gm = mat('chemin' + k, (.38, .29, .19) if not W else (.62, .60, .60), .95, (.52, .42, .30) if not W else (.8, .82, .87), 3, .6, 20)
    vs, fs, ix = [], [], {}
    st = .15
    for i in range(int(66 / st)):
        for j in range(int(75 / st)):
            x, y = -36 + i * st, -45 + j * st
            if path_d(x, y) < 1.75:
                q = []
                for dx, dy in ((0, 0), (1, 0), (1, 1), (0, 1)):
                    c = (i + dx, j + dy)
                    if c not in ix:
                        ix[c] = len(vs); X, Y = -36 + c[0] * st, -45 + c[1] * st; vs.append((X, Y, H(X, Y) + .055 - .16 * max(0, path_d(X, Y) - .95)))
                    q.append(ix[c])
                fs.append(q)
    me = bpy.data.meshes.new('chemin'); me.from_pydata(vs, [], fs); me.materials.append(gm); add(me, 'chemin')
    # étang
    wm = mat('eau' + k, (.02, .07, .07), .03, spec=1, coat=1) if not W else mat('glace', (.30, .46, .58), .15, (.48, .62, .72), 1.5, coat=.6)
    M().lathe([(.001, -.42), (5.6, -.42)], wm, 48).obj('eau', (*pond, 0))
    stone = mat('pierre', (.30, .28, .25), .85, (.46, .43, .38), 4, .7, 14, rnd=.2); rk = M(); rk.ball((0, 0, 0), 1, stone, 12, (1, .8, .6)); rk = rk.mesh()
    P = []
    for i in range(90):
        a = R.uniform(0, 6.28); r = 4.1 + R.uniform(-.1, .1)
        x, y = pond[0] + 1.02 * r * math.cos(a), pond[1] + r * math.sin(a); 
        if not rive(x, y): P.append((x, y, H(x, y) + .05, R.uniform(.12, .42)))
    scatter(rk, P, 'pierres', .5)
    # champs
    ter = soil('terre' + k); sm = mat('terre_neige', (.32, .25, .20), .9, (.82, .85, .92), 2.2, .6, 12)
    etat = {'printemps': ('labour', 'pousse', 'pousse'), 'ete': ('ble', 'ble', 'mais'), 'automne': ('chaume', 'labour', 'chaume'), 'hiver': ('neige', 'neige', 'neige')}[k]
    for f, e in zip(champs, etat):
        cx, cy = (f[0] + f[2]) / 2, (f[1] + f[3]) / 2; w, d = f[2] - f[0], f[3] - f[1]
        grid(w, d, .14, lambda x, y: .16 + .09 * math.sin(y * 2 * math.pi / .72) + .05 * N(V((x * 3, y * 3, 1))), sm if e == 'neige' else ter, (cx, cy, 0), 'champ')
        if e == 'pousse':
            g = tuft(mat('pousse', (.13, .36, .04), .5, (.25, .50, .08), 5, trans=.4, rnd=.2), 9, .5, .05, .2, .8)
            scatter(g, [(f[0] + i * .3 + R.uniform(-.06, .06), f[1] + .54 + j * .72, .2, R.uniform(.55, .95)) for i in range(int(w / .3)) for j in range(int((d - .4) / .72))])
        if e in ('ble', 'chaume'):
            t = wheat(mat('tige_ble', (.60, .42, .12), .6, (.74, .55, .20), 4, trans=.3, rnd=.2), mat('epi', (.66, .42, .10), .6, (.82, .58, .2), 9, rnd=.2), 12) if e == 'ble' else tuft(mat('chaume', (.55, .40, .15), .8, (.72, .56, .27), 5, rnd=.25), 14, .3, .02, .3, .15, 1)
            q = .42 if e == 'ble' else .4
            scatter(t, [(f[0] + .2 + i * q + R.uniform(-.14, .14), f[1] + .2 + j * q + R.uniform(-.14, .14), .1, R.uniform(.95, 1.2)) for i in range(int(w / q)) for j in range(int(d / q))], tilt=.08)
        if e == 'mais':
            t = corn()
            scatter(t, [(f[0] + .3 + i * .45, f[1] + .54 + j * .72, .15, R.uniform(1.1, 1.5)) for i in range(int(w / .45)) for j in range(int((d - .4) / .72))])
        if e == 'chaume':
            sw = mat('botte', (.62, .44, .16), .85, (.80, .62, .28), 9, 1, 40); bb = M(); T = Matrix.Rotation(math.pi / 2, 4, 'X')
            bb.lathe([(.001, -.6), (.68, -.6), (.75, -.5), (.75, .5), (.68, .6), (.001, .6)], sw, 28, T); bb = bb.mesh()
            for i in range(9): add(bb, 'botte', (f[0] + 3 + (i % 5) * 6 + R.uniform(-1, 1), f[1] + 3 + (i // 5) * 5.5 + R.uniform(-1, 1), .8), R.uniform(-.6, .6))
    # bâtiments
    red = planks('bardage_rouge', (.34, .035, .022), (.44, .06, .035)); white = mat('blanc', (.78, .76, .70), .5)
    def grange(b):
        for s in (-1, 1): b.box((s * 1.05, -5.06, 1.65), (2.0, .1, 3.2), red)
        for x in (-2.1, 0, 2.1): b.box((x, -5.13, 1.65), (.16, .06, 3.3), white)
        for s in (-1, 1):
            b.box((s * 1.05, -5.13, 1.65), (.13, .05, 3.75), white, ry=.53); b.box((s * 1.05, -5.13, 1.65), (.13, .05, 3.75), white, ry=-.53)
            b.box((s * 1.05, -5.13, .1), (2, .06, .14), white)
        b.box((0, -5.13, 3.28), (4.3, .07, .16), white)
        for x in (-5, 5): window(b, x, -5.02, 1.9, 1.3, 1.2, white)
        for x in (-7.5, 7.5):
            for y in (-5, 5): b.box((x, y, 2.1), (.22, .22, 4.2), white)
        window(b, 7.52, 0, 5.2, 1.4, 1.5, white, axis='x'); window(b, 7.52, -2.6, 2, 1.2, 1.2, white, axis='x'); window(b, 7.52, 2.6, 2, 1.2, 1.2, white, axis='x')
    building(15, 10, 4.2, 3.6, red, 'ardoise', (.5, 15.5, 0), 0, W, grange)
    crepi = mat('crepi', (.70, .60, .45), .9, (.78, .69, .54), 3, .35, 40); blue = planks('volet', (.05, .15, .24), (.07, .2, .3), .1)
    def maison(b):
        for x in (-3.3, 3.3): window(b, x, -4.02, 1.7, 1.15, 1.35, white, blue)
        for x in (-3.3, 0, 3.3): window(b, x, -4.02, 4.2, 1.0, 1.15, white, blue)
        window(b, 5.52, 0, 1.7, 1.15, 1.3, white, axis='x'); window(b, 5.52, 0, 4.4, 1.0, 1.1, white, axis='x')
        b.box((0, -4.05, 1.15), (1.15, .1, 2.3), blue); b.box((0, -4.4, .1), (1.9, 1, .2), stone); b.box((3.4, .4, 8.1), (.9, .9, 2.2), mat('brique', (.36, .13, .08), .85, (.46, .2, .12), 8, .6, 20))
        b.box((3.4, .4, 9.25), (1.1, 1.1, .14), stone)
        tiles(b, -1.3, 1.3, -5.5, 2.55, -3.95, 3.1, roof_mats('terre'))
        for x in (-1.15, 1.15): b.box((x, -5.3, 1.3), (.12, .12, 2.6), white)
    building(11, 8, 5.4, 3, crepi, 'terre', (-23.5, 16.5, 0), .12, W, maison)
    silo = mat('silo', (.55, .57, .58), .35, (.64, .66, .67), 3, metal=.75); b = M(); pr = []
    for i in range(40): pr.append((1.75 + (.035 if i % 2 else 0), i * .2))
    b.lathe(pr + [(1.8, 7.9), (1.2, 8.7), (.3, 9.2), (.001, 9.25)], silo, 40); b.obj('silo', (10.7, 17.5, 0))
    hw = planks('bois_poulailler', (.36, .20, .09), (.48, .29, .14), .14)
    def cabane(b):
        b.box((-.6, -1.32, .85), (.7, .06, 1.3), mat('sombre', (.02, .015, .015), .5)); window(b, .75, -1.27, 1.25, .7, .6, white)
        b.box((-.6, -2.0, .12), (.6, 1.5, .05), hw, rx=.2)
    building(3.6, 2.5, 1.9, 1.05, hw, 'terre', (-23.5, -4.2, .1), .15, W, cabane)
    fence([(-28.5, -10), (-18, -10), (-18, -7.4)], h=.95, gap=1.5); fence([(-18, -4.6), (-18, -.5), (-28.5, -.5), (-28.5, -10)], h=.95, gap=1.5)
    hs = [hen(), hen((.70, .66, .58), (.80, .77, .70), (.5, .48, .44), tag='b'), hen(peck=True), hen((.05, .045, .045), (.10, .085, .07), tag='n', peck=True)]
    for i, (x, y) in enumerate([(-20.5, -7), (-22.4, -8.2), (-25, -8.5), (-26.6, -6.6), (-20, -3.4), (-19.4, -8.8), (-23.6, -7), (-26.8, -8.9), (-21.2, -5.4)]): add(hs[i % 4], 'poule', (x, y, .05), R.uniform(0, 6.28), 1.75)
    # pré
    pre = (-7.5, -6.5, 10.6, 4); fence([(pre[0], pre[1]), (pre[2], pre[1]), (pre[2], pre[3]), (pre[0], pre[3])], True, 1.25, 2.3)
    cs = [cow(.3, detail=0), cow(2.1, graze=True, detail=0), cow(4.4, True, detail=0), cow(1.2, True, True, 0)]
    if not W:   # en hiver, vaches et moutons sont à l'étable
      for c, x, y, a in ((0, -4, 1.4, -.35), (1, .2, -2.8, 3.6), (2, 3.6, 1.8, -2.6), (3, 7.4, -2.6, -.5)): add(cs[c], 'vache', (x, y, .05), a, 1.12)
    sh = sheep()
    for x, y, a in () if W else ((-4.8, -3.8, .6), (-3, -4.6, 2.2), (6.8, 1.6, -.4), (3.4, -4.6, .1)): add(sh, 'mouton', (x, y, .05), a, 1.05)
    b = M(); b.box((0, 0, .3), (2.2, .75, .6), mat('bac', (.34, .20, .10), .75, (.50, .32, .18), 4, .4, 40)); b.box((0, 0, .59), (2.05, .6, .04), wm); b.obj('abreuvoir', (8.8, 2.6, 0), .1)
    # potager
    X0, Y0 = -2.4, -13.6
    veg = {}
    if not W:
        veg = {'l': (lettuce(), .42, 1.5), 'l2': (lettuce('r', (.22, .05, .05), (.36, .16, .09)), .42, 1.5), 'c': (carrot(), .24, 1.5), 't': (tomato_plant(), .62, 1.1), 'p': (big_leaf_plant(), .55, 1.35)}
    rows = {'printemps': 'lclpll', 'ete': 'tclptl', 'automne': 'pcplcp', 'hiver': '......'}[k]; pk = pumpkin()
    for i in range(6):
        cx, cy = X0 - 4.4 + (i % 3) * 3.5 - 1.3, Y0 - (i // 3) * 3; bed(3, 1.8, (cx, cy, 0), .4)
        c = rows[i]
        if c == '.':
            M().box((0, 0, 0), (2.9, 1.7, .14), mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25)).obj('n', (cx, cy, .4), bevel=.05); continue
        g, q, s = veg[c]; nx, ny = int(2.7 / q), int(1.55 / q)
        for a in range(nx):
            for e in range(ny):
                gg = veg['l2'][0] if c == 'l' and e % 2 else g
                add(gg, 'plant', (cx - 1.35 + (a + .5) * 2.7 / nx, cy - .75 + (e + .5) * 1.5 / ny, .36), R.uniform(0, 6), s * R.uniform(.85, 1.1))
        if c == 'p' and k != 'printemps':
            for _ in range(5): add(pk, 'c', (cx + R.uniform(-1.2, 1.2), cy + R.uniform(-.65, .65), .36), R.uniform(0, 6), R.uniform(1, 1.6))
    if not W: add(watering_can(), 'arrosoir', (-3.7, -18.6, 0), .6, 1.9)
    # canards : sur l'eau en belle saison, sur la berge en hiver
    cn = [duck(True, True), duck(False, True), duck(True), duck(False)]
    if not W:
        for c, x, y, a in ((0, 5.6, -15.4, -.4), (1, 6.9, -14.9, -.7), (0, 7.9, -17.6, 2.7), (1, 5.4, -17.7, .5)): add(cn[c], 'canard', (x, y, -.42), a, 2.0)
        cc = duck(False, True)
        for i in range(4): add(cc, 'caneton', (4.75 - i * .42, -17.95 + .12 * (i % 2) - i * .10, -.42), .45, .95)
    for c, x, y, a in ((2, 2.2, -18.9, .7), (3, 1.3, -17.9, .3)): add(cn[c], 'canard', (x, y, H(x, y)), a, 2.0)
    # engins
    tr = tractor()
    if k in ('printemps', 'automne'): y = 19.5 if k == 'printemps' else 5.2; add(tr, 't', (27, y, .2), .0, 1.12); add(plough(), 't', (27, y, .2), 0, 1.12)
    elif k == 'ete': add(combine(), 't', (31, 1.6, .12), math.pi, 1.05); add(tr, 't', (13, 1.5, 0), 1.6, 1.08)
    else: add(tr, 't', (6.3, 8.2, 0), -.4, 1.08)
    # arbres
    fm = feuille(S, k); ap = mat('pomme', (.60, .03, .015), .3, coat=.3)
    ts = [tree(fm, 7, 11000, W, None, .135, i) for i in (1, 2, 5)]; fr = tree(fm, 5, 8000, W, ap if k in ('ete', 'automne') else (mat('fleur', (.85, .62, .66), .7) if k == 'printemps' else None), .105, 3)
    for x, y, s in ((-31, 24, 1.25), (-14, 25.5, 1.3), (-33, 9, 1.1), (-31.5, -12.5, .95), (13.4, 29, 1.25), (-5, 28, 1.3), (6, 28.5, 1.15), (-36, 17, 1.3), (-35, -2, 1.1), (50, 20, 1.2), (51, 4, 1.2), (-19, -20, .9)): add(R.choice(ts), 'arbre', (x, y, H(x, y)), R.uniform(0, 6), s)
    for x, y in ((-15.6, 10.6), (-13.8, 14.8), (-31, 3.5), (-33.5, -7)): add(fr, 'pommier', (x, y, 0), R.uniform(0, 6), 1)
    far = [tree(fm, 7, 3600, W, None, .27, i) for i in (7, 8, 9)]
    P = [[], [], []]
    for _ in range(1500):
        x, y = R.uniform(-135, 135), R.uniform(36, 150)
        if N(V((x * .03, y * .035, 2))) > .02 or 36 < y < 40: P[R.randrange(3)].append((x, y, H(x, y) - .2, R.uniform(.8, 1.35)))
    for t, p in zip(far, P): scatter(t, p, 'foret')
    bs = bush(fm if not W else mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25))
    P = []
    for f in champs: P += [(x + R.uniform(-.2, .2), f[3] + 1 + R.uniform(-.2, .2), 0, R.uniform(.9, 1.4)) for x in [15 + i * .75 for i in range(44)]]
    P += [(-29.8 + i * .9, 11.2 - i * .02, 0, R.uniform(.8, 1.1)) for i in range(0)]
    scatter(bs, P, 'haie')
    # herbe et fleurs
    fr_ = lambda x, y: (path_d(x, y) > 1.45 and not any(inr(x, y, (f[0] - .2, f[1] - .2, f[2] + .2, f[3] + .2)) for f in champs) and pdist(x, y) > 4.2 and not inr(x, y, (-7, 10.4, 8, 20.6)) and not inr(x, y, (-29.5, 12, -17.5, 21))
         and not inr(x, y, (-25.4, -5.7, -21.6, -2.7)) and not (inr(x, y, (X0 - 7.4, Y0 - 4.1, X0 + 3.4, Y0 + 1)) and any(abs(x - (X0 - 5.7 + a * 3.5)) < 1.6 and abs(y - (Y0 - e * 3)) < 1 for a in range(3) for e in range(2))))
    if not W:
        P = []
        while len(P) < 60000:
            x, y = R.uniform(-48, 52), R.uniform(-36, 36); 
            if y < -20 and abs(x) > 30: continue
            if fr_(x, y): P.append((x, y, H(x, y), (R.uniform(.12, .22) if inr(x, y, pre) else R.uniform(.18, .42) * (1 + .7 * N(V((x * .3, y * .3, 0)))))))
        scatter(tuft(herbe(S, k), 20, 1, .05, .6, .8), P, 'herbe', .1)
        for c, n in (((.85, .80, .70), 420), ((.85, .55, .03), 520), ((.62, .06, .05), 260 if k != 'automne' else 0)):
            b = M(); cm = mat(f'fl{c}', c, .6)
            for i in range(6): a = i * 1.047; b.raw([(0, 0, 1), (math.cos(a - .4) * .3, math.sin(a - .4) * .3, 1.04), (math.cos(a) * .42, math.sin(a) * .42, 1.0), (math.cos(a + .4) * .3, math.sin(a + .4) * .3, 1.04)], [(0, 1, 2, 3)], cm)
            b.ball((0, 0, 1.03), .1, mat('coeur', (.8, .45, .02), .7), 8); fl = b.mesh(); P = []
            while len(P) < n:
                x, y = R.uniform(-40, 14), R.uniform(-30, 12)
                if fr_(x, y) and N(V((x * .25, y * .25, c[1] * 9))) > .08: P.append((x, y, H(x, y), R.uniform(.22, .36)))
            if P: scatter(fl, P, 'fleurs', .3)
    camera((-1, -60, 34), (4.6, 0.6, 0), 34.5)

# ================================================================ étable : la traite
def traite(k='printemps', jeu=False):
    """jeu : étable jouable ; rend les objets qui changent, rangés par nom (voir jeu_etable.py)."""
    J = {}
    light(32, 58, 7.5, .5, (1, .84, .60), angle=1)
    wood = planks('bois_etable', (.30, .17, .08), (.42, .26, .13), .2); beam = mat('poutre', (.20, .115, .06), .8, (.30, .19, .10), 5, .6, 30)
    fl = mat('dalle', (.33, .27, .2), .9, (.44, .37, .28), 3, .6, 18); grid(14, 12, .1, lambda x, y: .01 * N(V((x * 5, y * 5, 0))), fl, (0, 0, 0))
    b = M(); b.box((0, 3.2, 2), (12, .12, 4.4), wood); b.box((-5, 0, 2), (.12, 8, 4.4), wood)
    # mur droit avec grande ouverture lumineuse
    b.box((4.3, 2.6, 2), (.12, 1.3, 4.4), wood); b.box((4.3, 0, 3.5), (.12, 6, 1.4), wood); b.box((4.3, -3.4, 2), (.12, 2.2, 4.4), wood); b.box((4.28, .0, .3), (.14, 4, .6), wood)
    for x in (-3.4, .0, 3.4): b.box((x, 3.05, 2.1), (.24, .24, 4.4), beam)
    b.box((0, 3.05, 3.1), (12, .22, .26), beam); b.obj('murs')
    b = M(); b.box((0, 1.6, 4.25), (12, 4.2, .1), wood); b.obj('plafond')
    r = M(); 
    for z in (.55, .95, 1.35): r.box((0, 2.0, z), (7.4, .07, .16), beam)
    for x in (-3.6, -1.8, 0, 1.8, 3.6): r.box((x, 2.0, .8), (.16, .16, 1.6), beam)
    r.obj('stalle', bevel=.01)
    for n, kw in (('vache', {}),) + ((('mange', dict(penche=.62)), ('boue', dict(boue=True))) if jeu else ()):
        o = add(cow(.3, **kw), n, (-.25, .55, .025), .10, 1.12); fur(o, .010, 20000, 32, (-.009, 0, -.007)); J[n] = [o]
    ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30); s = M(); s.lathe([(.001, .40), (.19, .40), (.2, .42), (.2, .45), (.19, .46), (.001, .46)], ml, 32)
    for i in range(3): a = i * 2.094 + .4; s.tube([(.10 * math.cos(a), .1 * math.sin(a), .42), (.17 * math.cos(a), .17 * math.sin(a), 0)], [.026, .02], ml, 10)
    s.obj('tabouret', (-1.15, -1.15, 0) if not jeu else (-1.0, -.35, 0))
    if not jeu: add(bucket(True), 'seau', (-.62, .30, .02), .5, 1.15)
    else:
        blanc = mat('lait', (.88, .86, .80), .25, sss=.3)
        for n in range(4):
            q = M(); z0 = (.05, .11, .19, .27)[n]; q.lathe([(.001, z0), (.12 + z0 * .15, z0), (.122 + z0 * .15, z0 + .003)], blanc, 36); g = [add(bucket(), 'seau', (-.62, .30, .02), .5, 1.15)]
            if n: g.append(add(q.mesh(), 'lait', (-.62, .30, .02), 0, 1.15))
            J[f'seau{n}'] = g
    z = mat('zinc', (.42, .47, .47), .35, (.55, .60, .60), 14, metal=.85); c = M(); c.lathe([(.001, 0), (.19, 0), (.2, .02), (.2, .52), (.19, .58), (.12, .68), (.12, .76), (.15, .78), (.15, .82), (.10, .84), (.03, .86), (.001, .86)], z, 36)
    for s_ in (-1, 1): c.tube([(s_ * .19, 0, .56), (s_ * .27, 0, .6), (s_ * .26, 0, .7), (s_ * .13, 0, .72)], .012, z, 8)
    c = c.mesh('bidon')
    if not jeu: add(c, 'bidon', (1.75, -.9, 0), .4, .95); add(c, 'bidon', (2.25, -.55, 0), 1.2, .95)
    else:      # bidon ouvert, son couvercle posé contre lui, et une bassine pour l'eau
        q = M(); q.lathe([(.001, 0), (.19, 0), (.2, .02), (.2, .50), (.19, .56), (.135, .66), (.135, .74), (.155, .76), (.145, .765), (.12, .74), (.12, .66), (.17, .55), (.18, .04), (.001, .03)], z, 40)
        for s_ in (-1, 1): q.tube([(s_ * .19, 0, .54), (s_ * .27, 0, .58), (s_ * .26, 0, .68), (s_ * .145, 0, .70)], .012, z, 8)
        BX = (.62, -.80, 0); q.obj('bidon', BX, .4); q = M(); q.lathe([(.001, .71), (.119, .71), (.12, .715)], blanc, 32); J['bidon1'] = [q.obj('lait_bidon', BX)]
        q = M(); q.lathe([(.001, 0), (.38, 0), (.40, .02), (.44, .30), (.455, .31), (.45, .32), (.42, .305), (.385, .03), (.001, .03)], z, 48); q.obj('bassine', (1.78, -.72, .01))
        q = M(); q.lathe([(.001, .25), (.41, .25), (.411, .252)], mat('eau_b', (.10, .20, .22), .03, spec=1, coat=1), 48); J['eau'] = [q.obj('eau', (1.78, -.72, .01))]
    # mangeoire et foin
    m = M(); st = straw(40, .3)
    if not jeu:
        m.box((2.75, .85, .55), (.7, 1.7, .08), ml)
        for d in (-.35, .35): m.box((2.75 + d, .85, .72), (.06, 1.7, .4), ml)
        for y in (.0, 1.7): m.box((2.75, y, .5), (.7, .07, .95), ml)
        scatter(st, [(2.75 + R.uniform(-.27, .27), .85 + R.uniform(-.75, .75), .62 + R.uniform(0, .3), R.uniform(.7, 1.2)) for _ in range(420)], tilt=.5)
    else:
        cx, cy = 1.72, .62; m.box((cx, cy, .36), (1.4, .62, .06), ml)
        for d in (-.31, .31): m.box((cx, cy + d, .50), (1.4, .05, .34), ml)
        for d in (-.70, .70): m.box((cx + d, cy, .36), (.06, .70, .70), ml)
        fo = straw(40, .3).copy(); fo.materials.clear(); fo.materials.append(mat('foin', (.30, .36, .10), .7, (.52, .50, .20), 20, rnd=.25))
        for n, (nb, z0, dz) in enumerate(((120, .42, .10), (150, .50, .16), (190, .60, .26))): J[f'foin{n + 1}'] = [scatter(fo, [(cx + R.uniform(-.58, .58) * (1 - n * .08), cy + R.uniform(-.24, .24), z0 + R.uniform(0, dz), R.uniform(.55, .95)) for _ in range(nb)], tilt=.5)]
    m.obj('mangeoire', bevel=.01)
    P = [(R.gauss(-.2, 1.8), R.gauss(.9, .9), .015, R.uniform(.7, 1.5)) for _ in range(2600)]; scatter(st, [p for p in P if p[1] < 3], 'litiere', .15)
    sw = mat('botte', (.62, .44, .16), .85, (.80, .62, .28), 9, 1, 40); b = M()
    for x, y, zz, a in ((-3.3, 1.0, .3, .1), (-3.25, 1.05, .9, -.05), (-3.2, -.2, .3, -.12)): b.box((x, y, zz), (1.2, .7, .58), sw, rz=a)
    b.obj('ballots', bevel=.03)
    scatter(st, [(-3.25 + R.uniform(-.6, .6), 1.03 + R.uniform(-.35, .35), 1.2, R.uniform(.4, .8)) for _ in range(160)] + [(-3.25 + R.uniform(-.6, .6), R.uniform(.6, .7), R.uniform(.05, 1.2), .6) for _ in range(130)] + [(-3.2 + R.uniform(-.6, .6), -.2 + R.uniform(-.35, .35), .6, R.uniform(.4, .8)) for _ in range(120)], tilt=.8)
    add(hen(), 'poule', (-2.0, -.75, 0), -.35, 1.25) if not jeu else None
    l = bpy.data.lights.new('doux', 'AREA'); l.energy = 95; l.size = 5; l.color = (1, .92, .8); o = add(l, 'doux', (-1.5, -5, 3.6)); o.rotation_euler = (math.radians(58), 0, -.2)
    camera((.15, -6.1, 1.75), (-.05, .5, .92), 38, 5.6)
    return J

# ================================================================ pré
ETANG = (2.35, .75, 2.05, 1.75)      # centre et rayons
MOUTONS = ((-2.95, .75, .30), (-.55, 2.35, -2.85), (-1.05, -1.75, .10))      # x, y, angle
def pre(k='ete', creux=()):
    W = k == 'hiver'
    """Le pré jouable : trois moutons à tondre près de l'étang. Rend les moutons tondus et les moutons en laine."""
    S = SAISON[k]; light(46, -52, S['sun'], .34, S['col']); ex, ey, rx, ry = ETANG
    dist = lambda x, y: math.hypot((x - ex) / rx, (y - ey) / ry) + .07 * N(V((x * 1.1, y * 1.1, 9)))
    def H(x, y):
        q = dist(x, y); h = .03 * N(V((x * .5, y * .5, 0))) + max(0, y - 14) ** 1.2 * .10
        return h - min(.6, max(0, 1.12 - q) * 1.3)
    gm = mat('sol' + k, tuple(v * (1 if W else .6) for v in S['g'][0]), .9, tuple(v * (1 if W else .7) for v in S['g'][1]), .8, .3, 9); vase = mat('berge', (.20, .14, .08), .9, (.32, .24, .15), 5, .5, 20) if not W else mat('berge', (.62, .64, .68), .9, (.84, .87, .92), 5, .5, 20)
    grid(120, 90, .9, lambda x, y: H(x, y + 38) - .02 if y + 38 > 6 else -1.5, gm, (0, 38, 0)); o = grid(18, 14, .07, lambda x, y: H(x, y + 1), gm, (0, 1, 0), 'pre'); o.data.materials.append(vase)
    for p in o.data.polygons: c = p.center; p.material_index = 1 if dist(c.x, c.y + 1) < 1.08 else 0
    if W:      # la glace laisse un trou d'eau, que les canards gardent ouvert en nageant
        b = M(); vs = []; n = 72; r1 = lambda a: .60 + .03 * math.sin(a * 5) + .02 * math.sin(a * 9 + 1)
        for i in range(n): a = i / n * 2 * math.pi; vs += [(ex + math.cos(a) * rx * r1(a), ey + math.sin(a) * ry * r1(a), z) for z in (-.16, -.085)] + [(ex + math.cos(a) * rx * 1.3, ey + math.sin(a) * ry * 1.3, -.08)]
        b.raw(vs, [(3 * i + j, 3 * ((i + 1) % n) + j, 3 * ((i + 1) % n) + j + 1, 3 * i + j + 1) for i in range(n) for j in (0, 1)], mat('glace', (.30, .46, .58), .15, (.48, .62, .72), 1.5, coat=.6)); b.obj('glace')
    w = mat('eau' + k, (.03, .085, .075), .04, spec=1, coat=1, bump=.05, bscale=3); q = M(); q.box((ex, ey, -.13), (2 * rx + 1.2, 2 * ry + 1.2, .01), w); q.obj('eau')
    stone = mat('pierre', (.30, .28, .25), .85, (.46, .43, .38), 4, .7, 14, rnd=.2); rk = M(); rk.ball((0, 0, 0), 1, stone, 14, (1, .8, .6)); P = []
    for i in range(70):
        a = R.uniform(0, 6.283); x, y = ex + math.cos(a) * rx * 1.07, ey + math.sin(a) * ry * 1.07
        if not 2.6 < a < 4.1: P.append((x + R.uniform(-.1, .1), y + R.uniform(-.1, .1), H(x, y) + .01, R.uniform(.05, .16)))
    scatter(rk.mesh(), P, 'pierres', .5)
    jonc = tuft(mat('jonc', (.10, .24, .05), .6, (.22, .36, .10), 4, trans=.3, rnd=.2), 26, 1.0, .018, .14, .3, 4)
    for x, y, s in ((ex + 1.3, ey + 1.65, .9), (ex + .8, ey + 1.85, .75), (ex + 1.85, ey + 1.05, .8)): add(jonc, 'jonc', (x, y, -.15), R.uniform(0, 6), s)
    P = []; mou = [(x, y) for x, y, _ in MOUTONS]
    while len(P) < (48000 if not W else 0):
        x, y = R.uniform(-9, 9), R.uniform(-5.2, 12)
        if dist(x, y) > 1.13: P.append((x, y, H(x, y), R.uniform(.05, .13) * (1.5 if N(V((x * .8, y * .8, 0))) > .2 else 1)))
    if W:      # quelques brins dépassent de la neige
        while len(P) < 260:
            x, y = R.uniform(-9, 9), R.uniform(-5.2, 6)
            if dist(x, y) > 1.2 and N(V((x * .5, y * .5, 3))) > .05: P.append((x, y, H(x, y) - .02, R.uniform(.10, .18)))
    P = [p for p in P if all(math.hypot(p[0] - x, p[1] - y) > r for x, y, r in creux)]      # creux : l'herbe ne pousse pas à travers un panier ou une bassine
    scatter(tuft(herbe(S, k) if not W else mat('brin', (.42, .34, .17), .8, (.58, .48, .27), 5, rnd=.2), 20 if not W else 7, 1, .05, .6, .8), P, 'herbe', .1)
    fence([(-9, 6.2), (9, 6.2)], False, 1.15, 2.0); fm = feuille(S, k); far = [tree(fm, 7, 9000, W, None, .16, i) for i in (7, 8)]
    for i in range(11): add(far[i % 2], 'arbre', (-16 + i * 3.3 + R.uniform(-.8, .8), 14 + R.uniform(-1, 3), 0), R.uniform(0, 6), R.uniform(.8, 1.1))
    bu = bush(fm if not W else mat('neige', (.86, .89, .95), .6, (.92, .94, .98), 3, .25), .8, 1500, .1)
    for i in range(12): add(bu, 'haie', (-11 + i * 2 + R.uniform(-.4, .4), 8 + R.uniform(-.3, .3), .3), R.uniform(0, 6), R.uniform(.7, 1.1))
    J = {}
    for n, l in (('tondu', 0), ('laine', 1.45)):
        me = sheep(l)
        for i, (x, y, a) in enumerate(MOUTONS): J[f'{n}{i}'] = [add(me, n, (x, y, H(x, y) - .01), a, 1.5)]
    camera((0, -9.2, 5.0), (0, 1.25, .25), 38); return J

# ================================================================ poulailler
def poulailler(k='printemps'):
    light(36, 42, 5.2, .3, (1, .86, .64)); S = SAISON[k]
    wood = planks('bois_pou', (.34, .20, .10), (.47, .30, .16), .14); ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30)
    grid(9, 7, .05, lambda x, y: .02 * N(V((x * 3, y * 3, 0))) + .008 * N(V((x * 16, y * 16, 0))), soil(), (0, 0, 0))
    b = M(); b.box((0, 1.22, 1.4), (8, .08, 3), wood); b.obj('mur')
    # casiers de ponte
    c = M(); 
    for i in range(4): c.box((-1.23 + i * .82, .9, .82), (.04, .58, .62), ml)
    for z in (.52, 1.13): c.box((0, .88, z), (2.54, .66, .04), ml)
    c.box((0, .61, .57), (2.5, .03, .08), ml); c.box((0, 1.17, .82), (2.5, .03, .6), wood)
    for x in (-1.1, 1.1): c.box((x, .9, .25), (.08, .5, .5), ml)
    c.box((0, .84, 1.24), (2.75, .85, .05), roof_mats('bois')[0], rx=.16); c.obj('casiers', bevel=.006)
    st = straw(34, .16)
    scatter(st, [(-.82 + i * .82 + R.uniform(-.34, .34), .88 + R.uniform(-.24, .24), .55 + .09 * R.random() + .05 * (abs(R.uniform(-1, 1))), R.uniform(.6, 1)) for i in range(3) for _ in range(150)], tilt=.35)
    scatter(st, [(R.gauss(0, 1.7), R.gauss(.1, .7), .02, R.uniform(.6, 1.3)) for _ in range(1500)], tilt=.12)
    e1, e2 = egg(), egg('c', (.82, .72, .58))
    for x, y in ((-.90, .74), (-.78, .72), (-.84, .82), (-.70, .80)): add(R.choice((e1, e2)), 'oeuf', (x, y - .02, .70), 0, 1.6).rotation_euler = (1.4, R.uniform(-.3, .3), R.uniform(0, 6))
    add(hen(sit=True), 'poule', (.02, .84, .60), -1.15, 1.25)
    for x, y in ((.78, .73), (.90, .75)): add(R.choice((e1, e2)), 'oeuf', (x, y - .02, .70), 0, 1.6).rotation_euler = (1.4, .2, R.uniform(0, 6))
    H1, H2, H3, H4 = hen(), hen((.70, .66, .58), (.82, .79, .72), (.5, .48, .44), tag='b'), hen(peck=True), hen((.05, .045, .045), (.12, .10, .08), tag='n', peck=True)
    add(H2, 'p', (-1.42, -.15, .0), -.35, 1.45); add(H3, 'p', (.55, -.30, .0), -2.75, 1.45); add(H4, 'p', (1.62, .05, 0), 3.5, 1.45); add(H1, 'p', (2.0, .75, 0), -2.3, 1.4)
    # panier
    w = mat('osier', (.38, .21, .09), .7, (.55, .34, .16), 30, 1, 70); b = M(); T = None
    for i in range(9): r = .20 + .055 * math.sin(i / 9 * 1.9); b.tube([(r * math.cos(t) * 1.15, r * math.sin(t), .02 + i * .021) for t in [2 * math.pi * j / 36 for j in range(37)]], .0135, w, 8, False)
    for j in range(26): t = 2 * math.pi * j / 26; b.tube([((.20 + .055 * math.sin(q * 1.9)) * math.cos(t) * 1.15, (.20 + .055 * math.sin(q * 1.9)) * math.sin(t), .01 + q * .195) for q in (0, .5, 1)], .009, w, 6, False)
    b.lathe([(.001, .015), (.2, .015)], w, 30); b.tube([(math.cos(t) * .28, 0, .19 + math.sin(t) * .27) for t in [math.pi * j / 18 for j in range(19)]], .015, w, 10); b.obj('panier', (-.42, -.85, 0), .35)
    scatter(st, [(-.42 + R.uniform(-.15, .15), -.85 + R.uniform(-.13, .13), .07, .6) for _ in range(40)], tilt=.3)
    for i in range(9): a = i * 2.4; r = .045 * math.sqrt(i); add(R.choice((e1, e2)), 'oeuf', (-.42 + r * math.cos(a), -.85 + r * math.sin(a), .16 - r * .12), 0, 1.35).rotation_euler = (1.3, R.uniform(-.4, .4), R.uniform(0, 6))
    # grains et gamelle
    gr = M(); gr.ball((0, 0, 0), .009, mat('grain', (.72, .45, .12), .6, (.85, .6, .2), 60), 8, (1.3, 1, .8)); scatter(gr.mesh(), [(R.gauss(.75, .42), R.gauss(-.62, .14), .022, R.uniform(.8, 1.3)) for _ in range(520)], tilt=.4)
    b = M(); z = mat('zinc', (.42, .47, .47), .35, (.55, .60, .60), 14, metal=.85); b.lathe([(.001, .02), (.17, .02), (.2, .09), (.21, .09), (.18, 0), (.001, 0)], z, 32); b.lathe([(.001, .07), (.185, .07)], mat('eau_g', (.03, .08, .09), .03, spec=1, coat=1), 32); b.obj('g', (1.35, -.72, .0))
    g = tuft(herbe(S, k), 20, 1, .04, .5, .7); scatter(g, [(R.uniform(-3.4, 3.4), R.uniform(-1.75, -1.15), 0, R.uniform(.06, .17)) for _ in range(420 if k != 'hiver' else 70)] + [(R.choice((-1, 1)) * R.uniform(1.9, 3.4), R.uniform(-1.4, 1.1), 0, R.uniform(.06, .16)) for _ in range(260)], tilt=.1)
    camera((.08, -3.9, 1.45), (.08, .3, .57), 35, 6.3)

def poulailler_jeu(k='printemps', robe={}):
    """Le même poulailler, objets séparés, pour que l'enfant agisse dessus. Rend {nom: [objets]}."""
    J = {}
    light(36, 42, 5.2, .3, (1, .86, .64)); S = SAISON[k]
    wood = planks('bois_pou', (.34, .20, .10), (.47, .30, .16), .14); ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30)
    grid(9, 7, .05, lambda x, y: .02 * N(V((x * 3, y * 3, 0))) + .008 * N(V((x * 16, y * 16, 0))), soil(), (0, 0, 0))
    b = M(); b.box((0, 1.22, 1.4), (8, .08, 3), wood); b.obj('mur')
    # casiers de ponte
    c = M(); 
    for i in range(4): c.box((-1.23 + i * .82, .9, .82), (.04, .58, .62), ml)
    for z in (.52, 1.13): c.box((0, .88, z), (2.54, .66, .04), ml)
    c.box((0, .61, .57), (2.5, .03, .08), ml); c.box((0, 1.17, .82), (2.5, .03, .6), wood)
    for x in (-1.1, 1.1): c.box((x, .9, .25), (.08, .5, .5), ml)
    c.box((0, .84, 1.24), (2.75, .85, .05), roof_mats('bois')[0], rx=.16); c.obj('casiers', bevel=.006)
    st = straw(34, .16); vieux = straw(30, .13); vm = mat('paille_vieille', (.20, .125, .055), .85, (.33, .22, .10), 20, rnd=.2); vieux.materials[0] = vm
    nid = lambda i, n, h: [(-.82 + i * .82 + R.uniform(-.34, .34), .88 + R.uniform(-.24, .24), .55 + h * R.random(), R.uniform(.6, 1)) for _ in range(n)]
    for i in range(3): J[f'vieux{i}'] = [scatter(vieux, nid(i, 60, .03), tilt=.2)]; J[f'frais{i}'] = [scatter(st, nid(i, 190, .13), tilt=.35)]
    scatter(st, [(R.gauss(0, 1.7), R.gauss(.1, .7), .02, R.uniform(.6, 1.3)) for _ in range(1500)], tilt=.12)
    e1, e2 = egg(), egg('c', (.82, .72, .58))
    for n, x in enumerate((-.95, -.69, -.13, .15, .69, .95)): o = add((e1, e2)[n % 2], 'oeuf', (x, .70, .635), 0, 1.75); o.rotation_euler = (1.4, .25 * (-1) ** n, n * 1.3); J[f'oeuf{n}'] = [o]
    J['couveuse'] = [add(hen(sit=True, tag='q', **robe), 'poule', (.02, .84, .60), -1.15, 1.25)]
    # panier
    w = mat('osier', (.38, .21, .09), .7, (.55, .34, .16), 30, 1, 70); b = M(); T = None
    for i in range(9): r = .20 + .055 * math.sin(i / 9 * 1.9); b.tube([(r * math.cos(t) * 1.15, r * math.sin(t), .02 + i * .021) for t in [2 * math.pi * j / 36 for j in range(37)]], .0135, w, 8, False)
    for j in range(26): t = 2 * math.pi * j / 26; b.tube([((.20 + .055 * math.sin(q * 1.9)) * math.cos(t) * 1.15, (.20 + .055 * math.sin(q * 1.9)) * math.sin(t), .01 + q * .195) for q in (0, .5, 1)], .009, w, 6, False)
    b.lathe([(.001, .015), (.2, .015)], w, 30); b.tube([(math.cos(t) * .28, 0, .19 + math.sin(t) * .27) for t in [math.pi * j / 18 for j in range(19)]], .015, w, 10); J['panier'] = [b.obj('panier', (-.42, -.85, 0), .35), scatter(st, [(-.42 + R.uniform(-.15, .15), -.85 + R.uniform(-.13, .13), .07, .6) for _ in range(40)], tilt=.3)]      # séparé du décor : il s'y voyait en double quand on déplaçait celui du jeu
    for i, (x, y, z) in enumerate(((-.09, -.05, .11), (.03, -.08, .11), (.10, .03, .11), (-.03, .05, .11), (-.02, -.03, .165), (.06, -.02, .165))): o = add((e1, e2)[i % 2], 'oeuf', (-.42 + x, -.85 + y, z), 0, 1.5); o.rotation_euler = (1.3, .3 * (-1) ** i, i * 1.7); J[f'panier{i}'] = [o]
    # grains et gamelle
    b = M(); z = mat('zinc', (.42, .47, .47), .35, (.55, .60, .60), 14, metal=.85); b.lathe([(.001, .02), (.17, .02), (.2, .09), (.21, .09), (.18, 0), (.001, 0)], z, 32); b.obj('g', (1.35, -.72, .0), 0, 1.25)
    for n, h, c, ru in (('propre', .078, (.03, .10, .12), .03), ('sale', .045, (.085, .065, .025), .25)): b = M(); b.lathe([(.001, h), (.172 + h * .17, h)], mat('eau_' + n, c, ru, spec=1, coat=1), 40); J[n] = [b.obj('eau_' + n, (1.35, -.72, 0), 0, 1.25)]
    J['sale'].append(scatter(vieux, [(1.35 + R.uniform(-.12, .12), -.72 + R.uniform(-.12, .12), .06, .35) for _ in range(5)]))
    g = tuft(herbe(S, k), 20, 1, .04, .5, .7); scatter(g, [(R.uniform(-3.4, 3.4), R.uniform(-1.75, -1.15), 0, R.uniform(.06, .17)) for _ in range(420 if k != 'hiver' else 70)] + [(R.choice((-1, 1)) * R.uniform(1.9, 3.4), R.uniform(-1.4, 1.1), 0, R.uniform(.06, .16)) for _ in range(260)], tilt=.1)
    if k == 'hiver':      # dehors, la neige est tombée : devant la paille, sur les côtés et sur le toit des nids
        ne = mat('neige_p', (.80, .84, .92), .75, (.90, .93, .98), .8, .3, 12)
        def tapis(x, y): n = N(V((x * 1.5, y * 1.5, 7))); return min(.15, max((-1.02 - y + .13 * n) * .42, (abs(x) - 2.15 + .25 * n) * .22)) * (1 + .22 * n) + .010 * N(V((x * 7, y * 7, 2))) - .012
        grid(9, 7, .03, tapis, ne, (0, 0, .02), 'neige')
        def toit(x, y): u, v = 1 - abs(x / 1.44) ** 8, 1 - abs(y / .47) ** 6; return .085 * max(0, u * v) ** .35 * (1 + .28 * N(V((x * 2.2, y * 2.2, 5)))) - .006
        o = grid(2.88, .94, .025, toit, ne, (0, .84, 1.262), 'neige_toit'); (o or bpy.context.scene.objects['neige_toit']).rotation_euler.x = .16
    camera((.08, -3.9, 1.45), (.08, .3, .57), 35, 9)
    return J


# ================================================================ potager
# potager du jeu : centre des bacs, longueur, cagette, caméra
LBAC = 2.25; BACS = [(-2.5, -.95), (0, -.95), (2.5, -.95), (-2.5, 1.45), (0, 1.45), (2.5, 1.45)]; CAGETTE = (0, -2.25, .04); CAM_POTAGER = ((-.2, -7.6, 5.7), (-.2, .02, .1), 32.5, 11)

def cultures(let, ler, car):
    z = .30
    for i in range(6):
        for j in range(3): add(let if j != 1 else ler, 's', (-3.05 - 1.08 + i * .43, -1.0 - .47 + j * .47, z), R.uniform(0, 6), R.uniform(1.0, 1.22) * (1 if i < 5 else .6))
    for i in range(12):
        for j in range(4): 
            if (i, j) not in ((3, 0), (4, 0)): add(R.choice(car), 'c', (-1.13 + i * .205, -1.0 - .52 + j * .35, z + .02), R.uniform(0, 6), R.uniform(.95, 1.2))
    for i, (dx, a) in enumerate(((-.46, .2), (-.30, .35), (-.38, .1))): add(car[i], 'c', (dx - .05, -2.02 + i * .05, .10), a + 1.2, 1.35).rotation_euler = (0, 1.45, a - 1.7)
    seedl = leafy(mat('semis', (.13, .36, .05), .5, (.24, .5, .1), 9, trans=.35), 4, .06, .018, .8, .8).mesh()   # bac tout juste semé
    for i in range(9):
        for j in range(4): add(seedl, 'x', (3.05 - 1.06 + i * .265, -1.0 - .5 + j * .33, z + .01), R.uniform(0, 6), R.uniform(.8, 1.3))
    tp = [tomato_plant() for _ in range(3)]
    for i in range(5):
        for j in range(2): add(tp[(i + j) % 3], 't', (-3.05 - 1.0 + i * .5, 1.5 - .33 + j * .66, z), R.uniform(0, 6), 1.02)
    bl = [big_leaf_plant() for _ in range(2)]; pk = pumpkin()
    for i in range(7): add(bl[i % 2], 'f', (R.uniform(-1, 1), 1.5 + R.uniform(-.45, .55), z), R.uniform(0, 6), R.uniform(.9, 1.15))
    for x, y, s in ((-.75, 1.0, 1.25), (.1, .95, 1.5), (.85, 1.05, 1.1), (-.35, 1.6, 1.1)): add(pk, 'c', (x, y, z), R.uniform(0, 6), s)
    mz = [corn() for _ in range(3)]
    for i in range(6):
        for j in range(3): add(mz[(i + j) % 3], 'm', (3.05 - 1.05 + i * .42, 1.5 - .45 + j * .45, z), R.uniform(0, 6), R.uniform(.88, 1.05))

def potager(k='ete', jeu=False):
    """jeu=True : bacs vides et cagette vide, cadrage du jeu ; les plantes sont des images à part (jeu_potager.py)."""
    S = SAISON[k]; light(44, -55, 4.6, .32, S['col'])
    gm = mat('sol' + k, S['g'][0], .9, S['g'][1], 1, .4, 12); grid(60, 60, .25, lambda x, y: .03 * N(V((x, y, 0))) + max(0, y - 12) * .08, gm, (0, 14, 0))
    pm = mat('gravier', (.42, .34, .24), .95, (.60, .50, .37), 14, 1, 45); grid(9.6, 6.4, .05, lambda x, y: .035 + .012 * N(V((x * 18, y * 18, 0))), pm, (0, .6, 0))
    let, ler, car = lettuce(), lettuce('r', (.22, .05, .05), (.36, .16, .09)), [carrot() for _ in range(3)]
    beds = BACS if jeu else [(-3.05, -1.0), (0, -1.0), (3.05, -1.0), (-3.05, 1.5), (0, 1.5), (3.05, 1.5)]
    for x, y in beds: bed(LBAC if jeu else 2.6, 1.5, (x, y, .02), .34)
    if not jeu: cultures(let, ler, car)
    # l'arrosoir n'est pas dans le décor : c'est un outil que l'enfant déplace
    ml = mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5, .3, 30); b = M()   # cagette de récolte
    for s in (-1, 1):
        for h in (.07, .19): b.box((0, s * .24, h), (.8, .02, .09), ml); b.box((s * .4, 0, h), (.02, .48, .09), ml)
        for t in (-1, 1): b.box((s * .38, t * .22, .14), (.04, .04, .28), ml)
    b.box((0, 0, .02), (.8, .48, .02), ml); b.obj('cagette', CAGETTE if jeu else (-1.75, -2.35, .04), 0 if jeu else .15)
    if not jeu:
        cp = carrot(True)
        for i in range(9): add(cp, 'c', (-1.95 + i * .035, -2.42 + R.uniform(-.06, .1), .17 + R.uniform(0, .06)), 0, 1.1).rotation_euler = (R.uniform(-.2, .2), 1.5, R.uniform(-.3, .3) + 1.6)
        tm = M(); tm.ball((0, 0, 0), .05, mat('tomate', (.62, .02, .01), .22, (.75, .05, .015), 5, coat=.5), 18, (1, 1, .85)); tm = tm.mesh()
        for i in range(16): add(tm, 't', (-1.60 + R.uniform(-.13, .2), -2.33 + R.uniform(-.15, .15), .12 + R.uniform(0, .1)), 0, R.uniform(.85, 1.1))
    fence([(-7, 4.4), (7, 4.4)], h=1.0, gap=1.6); hw = planks('bois_poulailler', (.36, .20, .09), (.48, .29, .14), .14); white = mat('blanc', (.78, .76, .70), .5)
    def cab(b): b.box((-.5, -1.03, .95), (.85, .06, 1.85), planks('volet', (.05, .15, .24), (.07, .2, .3), .1)); window(b, .75, -1.02, 1.3, .7, .7, white)
    building(2.9, 2, 2.1, .9, hw, 'terre', (5.6, 6.6, .2), -.12, False, cab)
    fm = feuille(S, k); t1 = tree(fm, 6, 6000, False, mat('pomme', (.6, .03, .015), .3, coat=.3) if k != 'printemps' else mat('fleur', (.85, .62, .66), .7), .15, 3)
    for x, y, s in ((-7.5, 8, 1), (-2.4, 10, 1.05), (10.5, 9.5, 1.1), (-13, 12, 1.2), (3, 14, 1.2), (-6.5, 16, 1.3), (16, 14, 1.2)): add(t1, 'a', (x, y, max(0, y - 26) * .08), R.uniform(0, 6), s)
    bs = bush(fm); scatter(bs, [(-30 + i * .9, 17 + R.uniform(-.5, .5), 0, R.uniform(1.5, 3)) for i in range(68)], 'haie')
    P = []
    while len(P) < 26000:
        x, y = R.uniform(-13, 13), R.uniform(-4.2, 15)
        if abs(x) < 4.9 and -2.7 < y < 3.9: continue
        P.append((x, y, 0, R.uniform(.09, .24)))
    scatter(tuft(herbe(S, k), 20, 1, .035, .5, .8), P, 'herbe', .1)
    camera(*CAM_POTAGER) if jeu else camera((.1, -6.9, 3.8), (0, .5, .42), 29.5, 9)

# ================================================================ champs
def fond_champ(S, k, y=26):
    gm = mat('sol' + k, S['g'][0], .9, S['g'][1], .4, .3, 9); H = lambda x, Y: max(0, Y - y - 4) ** 1.2 * .10 * (1 + .5 * N(V((x * .02, Y * .02, 3))))
    grid(320, 190, 1.2, lambda x, Y: H(x, Y + 60) - .02, gm, (0, 60, 0)); fm = feuille(S, k)
    far = [tree(fm, 7, 6500, False, None, .20, i) for i in (7, 8, 9)]; P = [[], [], []]
    for i in range(46): P[i % 3].append((-60 + i * 2.7 + R.uniform(-1, 1), y + 3 + R.uniform(-.8, 1.4), 0, R.uniform(.65, 1.15)))
    for _ in range(900):
        x, Y = R.uniform(-120, 120), R.uniform(y + 12, 145)
        if N(V((x * .03, Y * .035, 2))) > .03: P[R.randrange(3)].append((x, Y, H(x, Y) - .2, R.uniform(.8, 1.3)))
    for t, p in zip(far, P): scatter(t, p, 'arbres')
    P = []
    while len(P) < 24000:
        x, Y = R.uniform(-45, 45), R.uniform(-13, y + 6)
        if not inr(x, Y, (-60, -5.4, 60, y)): P.append((x, Y, 0, R.uniform(.2, .5)))
    scatter(tuft(herbe(S, k), 20, 1, .05, .6, .8), P, 'herbe', .1)

def labour(k='printemps'):
    S = SAISON[k]; light(34, -58, 4.4, .3, (1, .92, .80)); fond_champ(S, k)
    # y < 4 : déjà labouré ; au-delà : chaume à retourner, sillon en cours derrière le tracteur
    tx, ty = 2.2, 4.6
    fait = lambda x, y: y < ty - 1.0 or (y < ty + 1.0 and x < tx - 3.2)
    def h(x, y):
        y += 10.3
        if fait(x, y): return .06 + .30 * abs(math.sin(y * math.pi / .95)) + .09 * N(V((x * 2.2, y * 2.2, 0))) + .05 * N(V((x * 8, y * 8, 0)))
        return .12 + .02 * N(V((x * 2, y * 2, 0)))
    grid(90, 31.4, .085, h, soil('terre_lab'), (0, 10.3, 0), 'champ')
    st = tuft(mat('chaume', (.55, .40, .15), .8, (.72, .56, .27), 5, rnd=.25), 15, .34, .016, .3, .15, 1); P = []
    for i in range(300):
        for j in range(95):
            x, y = -44 + i * .295 + R.uniform(-.05, .05), -5.2 + j * .33 + R.uniform(-.04, .04)
            if y < 25.8 and not fait(x + .2, y - .1) and not (abs(y - ty) < 1.1 and x < tx - 1.5): P.append((x, y, .11, R.uniform(.8, 1.15)))
    scatter(st, P, 'chaume', .1)
    add(tractor(), 't', (tx, ty, .13), 0, 1.15); add(plough(), 'c', (tx, ty, .10), 0, 1.15)
    camera((5.6, -12.5, 7.6), (1.6, 4.9, .7), 36)

def moisson(k='ete'):
    S = SAISON[k]; light(36, -60, 4.7, .3, (1, .90, .74)); fond_champ(S, k)
    tx, ty = -1.5, 4.0; fait = lambda x, y: y < ty - 2.2 or (y < ty + 2.25 and x < tx + 4.1)
    grid(90, 31.4, .15, lambda x, y: .10 + .03 * N(V((x * 2, y * 2, 0))), soil('terre_lab'), (0, 10.3, 0), 'champ')
    st = tuft(mat('chaume', (.60, .44, .17), .8, (.76, .60, .30), 5, rnd=.25), 15, .28, .016, .3, .15, 1)
    wh = [wheat(mat('tige_ble', (.60, .42, .12), .6, (.74, .55, .20), 4, trans=.3, rnd=.2), mat('epi', (.68, .43, .10), .6, (.84, .60, .2), 9, rnd=.2), 13) for _ in range(2)]
    A, B = [], [[], []]
    for i in range(350):
        for j in range(122):
            x, y = -44 + i * .255 + R.uniform(-.08, .08), -5.2 + j * .255 + R.uniform(-.08, .08)
            if y > 25.8: continue
            if fait(x, y): A.append((x, y, .1, R.uniform(.8, 1.15)))
            else: B[(i + j) % 2].append((x, y, .08, R.uniform(.95, 1.18)))
    scatter(st, A, 'chaume', .1)
    for w, p in zip(wh, B): scatter(w, p, 'ble', .07)
    add(combine(), 'm', (tx, ty, .1), 0, 1.05)
    s2 = straw(40, .5); scatter(s2, [(R.uniform(-40, tx - 3), ty + R.gauss(0, .5), .2 + R.uniform(0, .15), R.uniform(.8, 1.5)) for _ in range(2200)], 'andain', .4)
    sw = mat('botte', (.62, .44, .16), .85, (.80, .62, .28), 9, 1, 40); bb = M(); bb.lathe([(.001, -.6), (.68, -.6), (.75, -.5), (.75, .5), (.68, .6), (.001, .6)], sw, 32, Matrix.Rotation(math.pi / 2, 4, 'X')); bb = bb.mesh()
    for x, y, a in ((-9.5, -1.6, .5), (8.6, -2.4, -.4), (-3.2, -3.1, 1.1)): add(bb, 'b', (x, y, .82), a)
    camera((5.8, -13, 8), (1.2, 4.6, .9), 36)

if __name__ == '__main__':
    n, out = sys.argv[1], sys.argv[2]; w = int(sys.argv[3]) if len(sys.argv) > 3 else 1600; sp = int(sys.argv[4]) if len(sys.argv) > 4 else 80
    reset(sp, w, int(sys.argv[6]) if len(sys.argv) > 6 else w * 9 // 16); f = globals()[n]; f(sys.argv[5]) if len(sys.argv) > 5 else f(); render(os.path.abspath(out))
