"""Petits objets des enquêtes, sur fond transparent : images/icones/e-*.png. Usage : python jeu_enquetes.py <dossier du jeu> [noms]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
F = os.path.abspath(sys.argv[1]); SEULS = sys.argv[2].split(',') if len(sys.argv) > 2 else []
bo = lambda: mat('bois_e', (.24, .125, .055), .6, (.38, .215, .105), 5, .5, 30, coat=.15); fe = lambda: mat('laiton', (.55, .38, .13), .32, (.66, .48, .20), 10, metal=.9); ac = lambda: mat('fer_e', (.10, .10, .105), .4, metal=.8)
def cle():
    b = M(); m = fe(); b.tube([(.46, 0, .05), (-.62, 0, .05)], .05, m, 14); b.tube([(.72 + .25 * math.cos(t), .25 * math.sin(t), .05) for t in [6.283 * i / 30 for i in range(31)]], .055, m, 12)
    for x, r in ((.40, .085), (.30, .07), (-.30, .065)): b.lathe([(.05, -.03), (r, -.03), (r, .03), (.05, .03)], m, 16, Matrix.Translation((x, 0, .05)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
    b.box((-.52, -.15, .05), (.09, .24, .06), m); b.box((-.38, -.13, .05), (.09, .19, .06), m); b.box((-.45, -.21, .05), (.20, .06, .06), m); return b
def tarte():
    b = M(); pa = mat('pate', (.52, .28, .09), .6, (.68, .42, .17), 12, .4, 30); po = mat('pommes_t', (.72, .42, .10), .35, (.84, .58, .20), 10, coat=.5); pl = mat('plat', (.72, .74, .74), .3, coat=.5); n = 40; manque = .95; a0 = -1.2; L = [a0 + manque / 2 + (6.283 - manque) * i / n for i in range(n + 1)]
    b.lathe([(.001, 0), (.80, 0), (.90, .05), (.86, .06), (.001, .03)], pl, 48)
    for z, r, m, h in ((.03, .70, pa, .13), (.16, .64, po, .03)):
        v = [(0, 0, z), (0, 0, z + h)] + [(r * math.cos(a), r * math.sin(a), q) for a in L for q in (z, z + h)]; f = [(2 + 2 * i, 4 + 2 * i, 5 + 2 * i, 3 + 2 * i) for i in range(n)] + [(1, 3 + 2 * i, 5 + 2 * i) for i in range(n)] + [(0, 2, 3, 1), (0, 1, 3 + 2 * n, 2 + 2 * n)]; b.raw(v, f, m)
    b.tube([(.69 * math.cos(a), .69 * math.sin(a), .17) for a in L], [.055 + .012 * (i % 2) for i in range(n + 1)], pa, 10)
    for r, k in ((.52, 19), (.30, 11)):
        for i in range(k): a = a0 + manque / 2 + .14 + (6.283 - manque - .28) * i / (k - 1); b.ball((r * math.cos(a), r * math.sin(a), .20), .105, po, 12, (1.15, .8, .28))
    for i in range(12): a = a0 + R.uniform(-.35, .35); r = R.uniform(.2, .75); b.ball((r * math.cos(a), r * math.sin(a), .055), R.uniform(.012, .026), pa, 6)
    return b
def chapeau():
    b = M(); pa = mat('paille_ch', (.58, .40, .14), .8, (.76, .57, .25), 22, .8, 60); ru = mat('ruban', (.55, .05, .04), .6); P = [(.001, .46), (.20, .455), (.31, .40), (.345, .20), (.36, .08), (.55, .045), (.78, .06), (.86, .09), (.85, .07), (.55, .02), (.33, .03)]; b.lathe(P, pa, 64)
    for r, z in [(.36 + .05 * i, .072 - .02 * math.sin(i / 10 * 3.1)) for i in range(11)]: b.tube([(r * math.cos(t), r * math.sin(t), z) for t in [6.283 * i / 48 for i in range(49)]], .014, pa, 5)
    for i in range(7): r = .345 - .006 * i; z = .19 + i * .03; b.tube([(r * math.cos(t), r * math.sin(t), z) for t in [6.283 * k / 48 for k in range(49)]], .014, pa, 5)
    b.lathe([(.365, .09), (.362, .19), (.35, .19), (.35, .09)], ru, 64); return b
def coffre(ouvert=False):
    b = M(); w, m = bo(), fe(); L, P, H = 1.5, .95, .62
    for i in range(4): b.box((0, -P / 2, .09 + i * .155), (L, .05, .15), w); b.box((0, P / 2, .09 + i * .155), (L, .05, .15), w); [b.box((s * L / 2, 0, .09 + i * .155), (.05, P, .15), w) for s in (-1, 1)]
    b.box((0, 0, .04), (L, P, .05), w); z = H + .02; A = -1.25 if ouvert else 0; T = Matrix.Translation((0, P / 2, z)) @ Matrix.Rotation(A, 4, 'X') @ Matrix.Translation((0, -P / 2, 0)); n = 9; q = lambda i, r: (-r * math.cos(math.pi * i / n), r * .78 * math.sin(math.pi * i / n))
    for i in range(n): (y, h), (u, k) = q(i, P / 2), q(i + 1, P / 2); (c, d), (e, g) = q(i, P / 2 - .05), q(i + 1, P / 2 - .05); b.raw([(s * L / 2, a, t) for s in (-1, 1) for a, t in ((y, h), (u, k), (e, g), (c, d))], [(0, 1, 5, 4), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5), (0, 3, 2, 1), (4, 5, 6, 7)], w, False, T)
    for s in (-1, 1): v = [(s * L / 2 * .97, 0, 0)] + [(s * L / 2 * .97, *q(i, P / 2 - .03)) for i in range(n + 1)]; b.raw(v, [(0, i, i + 1) for i in range(1, n + 1)], w, False, T)
    for x in (-.5, .5):
        b.box((x, -P / 2 - .03, H / 2 + .01), (.10, .03, H), m); b.tube([T @ V((x, *q(i / 2, P / 2 + .012))) for i in range(2 * n + 1)], .035, m, 6); [b.ball((x, -P / 2 - .05, .1 + i * .2), .022, m, 8) for i in range(3)]
    for s in (-1, 1): [b.box((s * (L / 2 - .05), -P / 2 - .03, zz), (.16, .03, .10), m) for zz in (.06, H - .06)]
    if ouvert:
        or_ = mat('pieces', (.80, .50, .08), .25, (.90, .64, .16), 8, metal=.8); b.box((0, 0, H - .16), (L - .1, P - .1, .05), mat('fond_c', (.12, .05, .03), .9))
        for _ in range(150): x, y = R.uniform(-.62, .62), R.uniform(-.36, .36); b.lathe([(.001, -.012), (.085, -.012), (.085, .012), (.001, .012)], or_, 16, Matrix.Translation((x, y, H - .12 + .20 * (1 - (x / .7) ** 2) * R.random() + .05)) @ Matrix.Rotation(R.uniform(-.7, .7), 4, 'X') @ Matrix.Rotation(R.uniform(-.7, .7), 4, 'Y'))
        for x, y, c in ((-.35, -.1, (.70, .03, .03)), (.25, -.18, (.03, .18, .60)), (.05, .12, (.03, .42, .12)), (.48, .05, (.70, .03, .03))): b.ball((x, y, H + .12), .075, mat(f'bille{c[0]}{c[1]}', c, .05, coat=1), 16)
    else:
        b.box((0, -P / 2 - .06, H - .06), (.46, .06, .24), ac())
        for i in (-1, 0, 1): b.lathe([(.001, 0), (.062, 0), (.062, .03), (.001, .03)], mat('roulette', (.80, .78, .72), .3), 18, Matrix.Translation((i * .14, -P / 2 - .09, H - .06)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    return b
def fonce(o):
    """Couleurs plus franches : les icônes sont vues petites, sur un fond clair."""
    from PIL import Image, ImageEnhance
    a = o.getchannel('A'); c = ImageEnhance.Color(o.convert('RGB').point([round(255 * (v / 255) ** 1.5) for v in range(256)] * 3)).enhance(1.35); c.putalpha(a); return c
L = {'e-cle': (cle, (0, -2.6, 3.0), (.1, 0, 0), .5), 'e-tarte': (tarte, (0, -3.2, 2.6), (0, 0, .06), 0), 'e-chapeau': (chapeau, (0, -3.4, 2.0), (0, 0, .2), 0), 'e-coffre': (coffre, (0, -4.2, 2.1), (0, 0, .48), .38), 'e-coffre-ouvert': (lambda: coffre(True), (0, -4.2, 2.1), (0, .1, .62), .38)}
for nom, (faire, oeil, vise, rot) in L.items():
    if SEULS and nom not in SEULS: continue
    R.seed(4); s = reset(64, 560, 560); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; light(46, -42, 3.6, .55); faire().obj(nom, (0, 0, 0), rot, bevel=.008 if 'coffre' in nom else 0)
    camera(oeil, vise, 62); render(f'/tmp/{nom}.png')
    from PIL import Image, ImageEnhance
    im = Image.open(f'/tmp/{nom}.png'); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox()); im.thumbnail((240, 240), Image.LANCZOS); o = Image.new('RGBA', (256, 256)); o.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2)); fonce(o).save(f'{F}/images/icones/{nom}.png', optimize=True)
