"""Le coin du compost : fumier, brouette, composteur en bois et deux bacs du jardin.
Usage : python jeu_compost.py <dossier des rendus> [largeur] [échantillons] [compost@printemps,compost@ete,compost@automne,compost@hiver] [découpes]
Une seule série de découpes (été) sert à toutes les saisons ; les autres saisons ne refont que le décor vide."""
from decoupe import *

from jeu_amis import brouettes

from jeu_lieux2 import pousse

def motte(m, l, p, h, n, graine, brins=None, cube=0.):
    """Un tas irrégulier, avec ses mottes ; brins : matière des brins de paille mêlés. cube : tient entre des planches."""
    R.seed(graine); b = M(); nx = 40; f = lambda u, v: max(0, 1 - (abs(u) ** (2 + cube * 6) + abs(v) ** (2 + cube * 6))) ** (.8 - .5 * cube); v = []; q = []
    for j in range(nx + 1):
        for i in range(nx + 1): u, w = 2 * i / nx - 1, 2 * j / nx - 1; k = f(u, w); v.append((u * l, w * p, h * k * (1 + .16 * noise.noise(V((u * 2.4, w * 2.4, graine)))) + .035 * k * noise.noise(V((u * 9, w * 9, graine)))))
    q = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nx) for i in range(nx) if f(2 * (i + .5) / nx - 1, 2 * (j + .5) / nx - 1) > .001]; b.raw(v, q, m, True)
    for _ in range(n):
        u, w = R.uniform(-.92, .92), R.uniform(-.92, .92); k = f(u, w)
        if k > .02: b.ball((u * l, w * p, h * k + .004), R.uniform(.010, .030), m, 7, (1.3, 1, .75))
    if brins:
        for _ in range(n):
            u, w = R.uniform(-.9, .9), R.uniform(-.9, .9); k = f(u, w)
            if k > .02: a = R.uniform(0, 6.28); d = R.uniform(.05, .11); c = V((u * l, w * p, h * k + .012)); e = V((math.cos(a) * d, math.sin(a) * d, R.uniform(-.02, .035))); b.tube([tuple(c - e), tuple(c + e)], .0045, brins, 5)
    return b.mesh('motte')

def compost(k):
    s = depart(-.5); J = {}; Hv = k == 'hiver'; pature(k, 6.8, 30000, ((0, .1, 1.95), (1.75, .15, 1.45), (-1.75, .15, 1.45)), 9, -4.6); s.view_settings.exposure = -.5 if not Hv else -.8
    terre = mat('cour_t', (.20, .145, .095), .95, (.30, .23, .155), 5, .8, 30); grid(6.4, 4.2, .045, lambda x, y: .045 + .010 * noise.noise(V((x * 2, y * 2, 0))) - .9 * max(0, (abs(x) / 2.95) ** 3 + (abs(y) / 1.78) ** 3 + .16 * noise.noise(V((x * 1.6, y * 1.6, 4))) + .05 * noise.noise(V((x * 7, y * 7, 4))) - 1), terre, (0, .15, 0), 'sol_c')
    fu = mat('fumier', (.105, .062, .028), .95, (.20, .125, .055), 11, .9, 46); pl = mat('paille_f', (.60, .44, .17), .8, (.72, .55, .24), 12); mur = mat('compost_m', (.040, .023, .012), .95, (.080, .050, .028), 18, .9, 60); mel = mat('compost_f', (.075, .044, .022), .95, (.14, .085, .042), 14, .9, 50)
    fe = [mat('feuille%d' % i, c, .7) for i, c in enumerate(((.55, .20, .04), (.62, .38, .07), (.36, .15, .05), (.48, .32, .10)))]
    # fumier : trois tas serrés
    for i, (x, y, l, h) in enumerate(((-2.02, 1.00, .46, .46), (-1.52, .72, .42, .38), (-2.12, .42, .40, .32))): J[f'fumier{i}'] = [add(motte(fu, l, l * .85, h, 170, i + 2, pl), 'fumier', (x, y, .015), i)]
    brouettes(J, -1.12, -.72, .25, .86)
    # composteur : trois côtés pleins, deux planches basses devant
    w = bois('planche_c', (.36, .23, .12), (.50, .34, .19)); CX, CY, L, PR, HT = .02, .92, 1.36, 1.0, .86; b = M()
    for z in range(5):
        for t in (-1, 1): b.box((t * L / 2, 0, .10 + z * .175), (.035, PR, .145), w)
        b.box((0, PR / 2, .10 + z * .175), (L, .035, .145), w)
        if z < 2: b.box((0, -PR / 2, .10 + z * .175), (L, .035, .145), w)
    for sx in (-1, 1):
        for sy in (-1, 1): b.box((sx * (L / 2 - .05), sy * (PR / 2 - .05), .46), (.09, .09, .94), w)
    b.obj('composteur', (CX, CY, 0), bevel=.007); dedans = lambda m, h, n, g, br=None: add(motte(m, L / 2 - .03, PR / 2 - .03, h, n, g, br, 1.), 'dedans', (CX, CY, .02))
    J['tasc'] = [dedans(fu, .46, 420, 8, pl)]
    def seches(h, n, g):
        R.seed(g); b = M()
        for _ in range(n):
            u, v = R.uniform(-.88, .88), R.uniform(-.86, .86); a = R.uniform(0, 6.28); t = R.uniform(.035, .062); c = V((CX + u * L / 2, CY + v * PR / 2, .02 + h * max(0, 1 - abs(u) ** 8 - abs(v) ** 8) ** .3 + R.uniform(.01, .06))); X = V((math.cos(a), math.sin(a), R.uniform(-.5, .5))).normalized(); Y = X.cross(V((R.uniform(-.4, .4), R.uniform(-.4, .4), 1))).normalized()
            b.raw([tuple(c - X * t), tuple(c - X * t * .2 + Y * t * .55), tuple(c + X * t), tuple(c - X * t * .2 - Y * t * .55), tuple(c + V((0, 0, .008)))], [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], R.choice(fe), True)
        return b.obj('seches')
    J['feuillesc'] = [seches(.48, 620, 5)]
    for i in range(3): J[f'melange{i}'] = [dedans(mel if i else fu, .52 - .02 * i, 420, 20 + i, pl if i < 2 else None), seches(.50 - .02 * i, (260, 120, 45)[i], 30 + i)]
    J['mur2'] = [dedans(mur, .42, 520, 41)]; J['mur1'] = [dedans(mur, .30, 520, 42)]; J['mur0'] = [dedans(mur, .17, 520, 43)]
    # ver de terre, panier de feuilles, arrosoir, pelle, seau
    b = M(); b.tube(curve([(-.10, 0, .012), (-.05, .03, .02), (0, -.01, .014), (.05, .025, .02), (.10, 0, .012)]), .011, mat('ver', (.52, .22, .18), .45, (.62, .30, .25), 40, coat=.4), 10); J['ver'] = [b.obj('ver', (.30, .52, .44), .4, 1.2)]
    PX, PY = .26, -.90; pa = add(panier(), 'panier', (PX, PY, 0), 0, 1.25); R.seed(9); b = M()
    for _ in range(170):
        a, r = R.uniform(0, 6.28), .24 * math.sqrt(R.random()); t = R.uniform(.035, .055); c = V((r * 1.12 * math.cos(a), r * math.sin(a), .235 + .07 * (1 - r / .24) + R.uniform(-.015, .02))); q = R.uniform(0, 6.28); X = V((math.cos(q), math.sin(q), R.uniform(-.5, .5))).normalized(); Y = X.cross(V((R.uniform(-.4, .4), R.uniform(-.4, .4), 1))).normalized()
        b.raw([tuple(c - X * t), tuple(c + Y * t * .55), tuple(c + X * t), tuple(c - Y * t * .55), tuple(c + V((0, 0, .008)))], [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], R.choice(fe), True)
    J['panier'] = [pa, b.obj('feuilles', (PX, PY, 0), 0, 1.25)]
    J['pelle'] = [pose(pelle(), 'pelle', (-.86, 1.18, .30), 0, 1.25, (0, -.42, 1.25))]
    J['arrosoir'] = [add(watering_can(), 'arrosoir', (1.06, -.70, 0), 2.7, 1.)]
    SX, SY = 1.02, .30
    for i in range(3): J[f'seau{i}'] = [add(bucket(), 'seau', (SX, SY, 0), .3, .95)] + ([add(motte(mur, .125, .125, .05 + .05 * i, 60, 50 + i), 'c', (SX, SY, .12 + .07 * i))] if i else [])
    # deux bacs : petites plantes, puis grandes et fleuries
    te = soil('terre_b'); ri = soil('terre_riche', True)
    for i, (x, y) in enumerate(((1.84, 1.02), (1.90, -.42))):
        LB, WB = .98, .78; bed(LB, WB, (x, y, 0), .30); h = .30 * .86
        for n, m in (('riche', ri),): J[f'{n}{i}'] = [grid(LB - .08, WB - .08, .035, lambda X, Y: h + .022 + .03 * noise.noise(V((X * 7, Y * 7, 1))), m, (x, y, 0), 'riche')]
        P = [(x + sx * .27, y + sy * .20) for sx in (-1, 0, 1) for sy in (-1, 1)]; J[f'petit{i}'] = [add(lettuce('c', (.30, .42, .12), (.44, .54, .20)) if i else pousse(.7), 'p', (px, py, h), n * 1.3, .52 if i else 1.25) for n, (px, py) in enumerate(P)]
        J[f'grand{i}'] = [add(lettuce() if i else pousse(1), 'g', (px, py, h + .02), n * 1.3, 1.02 if i else 2.9) for n, (px, py) in enumerate(P)]
    camera((0, -5.15, 2.25), (0, .30, .52), 35)
    pts = dict(brouette=(-1.12, -.72, .55), composteur=(CX, CY - .1, .56), panier=(PX, PY, .3), pelle=(-.86, 1.1, .8), arrosoir=(1.06, -.70, .25), seau=(SX, SY, .28), bac0=(1.84, 1.02, .34), bac1=(1.90, -.42, .34), mur0=(CX - .28, CY - .2, .44), mur1=(CX + .28, CY - .2, .44))
    decouper('compost' + ('' if k == 'ete' else '-' + k), J, [(n,) for n in J], pts, ['fumier0', 'fumier1', 'fumier2', 'brouette1', 'mur2', 'ver', 'panier', 'pelle', 'arrosoir', 'seau2', 'petit0', 'grand1', 'riche1'], ())

if __name__ == '__main__':
    for q in QUOI or ['compost']: n, _, k = q.partition('@'); compost(k or 'ete')
