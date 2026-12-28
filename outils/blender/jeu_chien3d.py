"""Le chien de berger en 3D, en quatre morceaux articulés et trois robes : js/chien-donnees.js. Usage : python jeu_chien3d.py <dossier du jeu> [image d'essai]
Avant vers +x, sol à z = 0. Pivots (tête, queue, pattes) recopiés dans js/chien.js : PIVOTS."""
import sys, os, json
J = sys.argv[1]; ESSAI = sys.argv[2] if len(sys.argv) > 2 else None; T = '/tmp/construire3d'; os.makedirs(f'{T}/js', exist_ok=True); sys.argv = ['jeu_engins3d.py', T, 'rien']
ICI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(ICI, 'jeu_engins3d.py')).read()
i = src.index("open(f'{J}/js/engins-donnees.js'"); G = dict(__name__='x', __file__=os.path.abspath(__file__)); exec(compile(src[:i], 'jeu_engins3d.py', 'exec'), G)
from ferme_lib import *
from animaux import loft, fondre, oreille
ROBES = dict(noir=((.022, .021, .022), (.78, .75, .69)), brun=((.20, .085, .035), (.80, .75, .66)), fauve=((.50, .27, .09), (.76, .62, .42)))
TETE, QUEUE, AV, AR = (.33, 0, .60), (-.33, 0, .50), (.23, .085, .36), (-.23, .085, .36)
def deux(tag): a, b = ROBES[tag]; return mat('poil_' + tag, a, .75), mat('blanc_' + tag, b, .8)
def finir(o, tris, bruit=.012, ech=.05):
    if bruit: d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('w', 'CLOUDS'); t.noise_scale = ech; d.texture = t; d.strength = bruit; d.mid_level = .5; apply(o)
    m = o.modifiers.new('m', 'DECIMATE'); m.ratio = min(1, tris / max(1, len(o.data.polygons) * 2)); apply(o); return o
def peindre(o, blanc, test):
    o.data.materials.append(blanc); k = len(o.data.materials) - 1
    for p in o.data.polygons:
        if test(p.center): p.material_index = k
    return o
def corps(tag):
    p, w = deux(tag); b = M()
    loft(b, [(-.36, 0, .47, .04, .05, .05), (-.32, 0, .455, .10, .095, .11), (-.18, 0, .440, .112, .100, .100), (0, 0, .435, .115, .105, .110), (.14, 0, .430, .132, .112, .148), (.25, 0, .45, .13, .115, .15), (.32, 0, .51, .09, .09, .11), (.37, 0, .57, .06, .07, .08)], p, 26)
    for s in (-1, 1): b.ball((-.23, s * .085, .40), .092, p, 16, (1.05, .72, 1.25)); b.ball((.22, s * .085, .39), .080, p, 16, (1., .7, 1.25))
    o = fondre(b, 'corps', .014, 3); peindre(o, w, lambda c: c.x > .235 + .02 * math.sin(c.z * 40) or (c.z < .335 and abs(c.y) < .07)); return finir(o, 2600)
def tete(tag):
    p, w = deux(tag); b = M(); x, _, z = TETE; q = lambda *s: (s[0] - x, s[1], s[2] - z, *s[3:])
    loft(b, [q(.33, 0, .60, .07, .07, .075), q(.40, 0, .665, .085, .078, .085), q(.47, 0, .685, .080, .070, .070), q(.53, 0, .665, .052, .045, .045), q(.60, 0, .648, .038, .034, .034), q(.635, 0, .642, .024, .024, .024), q(.645, 0, .642, .008, .008, .008)], p, 24)
    o = fondre(b, 'tete', .009, 3); peindre(o, w, lambda c: c.x > .20 + .8 * abs(c.y) + .02 * math.sin(c.z * 30) or (c.x > .10 and abs(c.y) < .016) or c.z < .01 and c.x < .12); finir(o, 1900, .005, .03)
    n = mat('truffe', (.012, .010, .010), .3); oe = mat('oeil_c', (.05, .022, .008), .1); b = M(); b.ball((.645 - x, 0, .655 - z), .017, n, 12, (.8, 1.1, .85))
    for s in (-1, 1):
        b.ball((.515 - x, s * .042, .702 - z), .0135, oe, 10); b.ball((.525 - x, s * .046, .707 - z), .0042, mat('eclat', (1, 1, 1), .1), 6)
        R3 = [(.420, .052, .738, .034), (.408, .070, .775, .033), (.412, .086, .806, .026), (.436, .102, .816, .018), (.462, .112, .800, .004)]      # oreille à demi tombante : elle monte, puis sa pointe retombe
        v = [(a - x + e * w_ * .75, s * (c + e * w_ * -.45 + ep), d - z) for a, c, d, w_ in R3 for ep in (0, .010) for e in (-1, 0, 1)]
        b.raw(v, [f for i in range(4) for k in (0, 1) for j in (0, 1) for f in [(i * 6 + k * 3 + j, i * 6 + k * 3 + j + 1, i * 6 + k * 3 + j + 7, i * 6 + k * 3 + j + 6)]] + [(i * 6 + j, i * 6 + 3 + j, i * 6 + 9 + j, i * 6 + 6 + j) for i in range(4) for j in (0, 2)], p, True)
    r = mat('collier_c', (.62, .04, .03), .5); b.lathe([(.082, -.013), (.088, 0), (.082, .013)], r, 24, Matrix.Translation((.012, 0, .012)) @ Matrix.Rotation(.85, 4, 'Y')); return join([o, b.obj()], 'tete')
def queue(tag):
    p, w = deux(tag); b = M(); loft(b, [(.03, 0, 0, .03, .03, .035), (-.06, 0, -.03, .034, .034, .04), (-.16, 0, -.075, .045, .040, .05), (-.26, 0, -.085, .042, .036, .045), (-.34, 0, -.06, .024, .022, .025), (-.37, 0, -.045, .006, .006, .006)], p, 16)
    o = fondre(b, 'queue', .010, 2); peindre(o, w, lambda c: c.x < -.25 + .02 * math.sin(c.z * 60)); return finir(o, 700)
def patte(tag):
    p, w = deux(tag); b = M(); b.tube([(0, 0, .02), (.008, 0, -.10), (-.004, 0, -.19), (.0, 0, -.31), (.004, 0, -.338)], [.052, .040, .027, .023, .027], p, 14); b.ball((.022, 0, -.342), .030, p, 14, (1.35, .95, .62))
    o = fondre(b, 'patte', .008, 2); peindre(o, w, lambda c: c.z < -.17); return finir(o, 520, .003)
def maille(faire, tag):
    """Le maillage seul : les objets de travail sont effacés, sinon ils feraient de l'ombre."""
    avant = set(bpy.data.objects); d = faire(tag); d = apply(d).data.copy() if hasattr(d, 'modifiers') else d
    for o in [o for o in bpy.data.objects if o not in avant]: bpy.data.objects.remove(o)
    return d
faire = {f'{n}_{t}': (lambda g=g, t=t: maille(g, t)) for t in ROBES for n, g in dict(corps=corps, tete=tete, queue=queue, patte=patte).items()}
def balle(): b = M(); b.ball((0, 0, .09), .09, mat('balle', (.80, .10, .04), .35), 20); b.lathe([(.0905, .082), (.0915, .09), (.0905, .098)], mat('balle_t', (.9, .86, .74), .4), 24); return b.mesh('balle')
faire['balle'] = balle
if ESSAI:
    s = reset(24, 900, 420); light(48, -40, 2.6, .2); grid(9, 9, .5, lambda x, y: 0, mat('herbe', (.16, .30, .06), .9), (0, 0, 0))
    for k, t in enumerate(ROBES):
        y = (1 - k) * 1.15
        for n, L in (('corps', [((0, 0, 0), 0)]), ('tete', [(TETE, 0)]), ('queue', [(QUEUE, 0)]), ('patte', [((x, sg * yy, z), a) for (x, yy, z), a in ((AV, 0), (AR, 0)) for sg in (-1, 1)])):
            for l, a in L: add(faire[f'{n}_{t}'](), n, (l[0] + y, l[1], l[2]))
    camera((1.2, -4.4, 1.5), (0, 0, .38), 62); render(ESSAI); sys.exit()
D = dict(pieces={n: G['exporter'](n, g) for n, g in faire.items()}, roues=[])
open(f'{J}/js/chien-donnees.js', 'w').write('/* Le chien de berger en 3D, écrit par outils/blender/jeu_chien3d.py : ne pas modifier à la main. */\nwindow.EnginsDonnees.chien = ' + json.dumps(D, separators=(',', ':')) + ';\n')
