"""Outils tenus par la main, vides puis pleins : petite pelle (farine, terreau) et louche en bois (soupe, caillé).
Usage : python jeu_outils_pleins.py <dossier Farm>. Écrit images/icones/main-<outil>-<contenu>.webp, toutes au même cadrage.
Manche à gauche, creux à droite : la main les penche vers la droite pour verser."""
import sys, os
FERME = os.path.abspath(sys.argv[1]); SORTIE = '/tmp/outils-pleins'; os.makedirs(SORTIE, exist_ok=True)
sys.argv = [sys.argv[0], '/tmp/icones-lieux', '1600', '40', 'aucun', 'aucun']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import decoupe, jeu_lieux as A
from ferme_lib import *
from PIL import Image

def terreau(): return mat('terreau_o', (.035, .022, .014), .95, (.08, .05, .03), 30, .9, 90)
def monticule(b, m, lx, ly, h, centre, n=26):
    """Un petit tas bosselé, posé dans le creux."""
    g = [[None] * (n + 1) for _ in range(n + 1)]
    v = []; f = []
    for i in range(n + 1):
        for j in range(n + 1):
            x, y = i / n * 2 - 1, j / n * 2 - 1; r = max(0, 1 - (abs(x) ** 3 + abs(y) ** 3)); z = h * (r ** .55) * (1 + .16 * math.sin(x * 5 + y * 3) + .10 * math.sin(y * 9 - x * 4)) + R.uniform(-.002, .002) * (r > 0)
            v.append((centre[0] + x * lx, centre[1] + y * ly, centre[2] + z)); g[i][j] = len(v) - 1
    f = [(g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]) for i in range(n) for j in range(n)]; b.raw(v, f, m, True)
def louche(contenu=None, morceaux=()):
    b = M(); w = decoupe.bois('louche_o', (.42, .24, .10), (.56, .35, .17))
    b.tube([(-.62, 0, .16), (-.40, 0, .13), (-.18, 0, .085), (-.08, 0, .055)], .020, w, 14)
    b.lathe([(.001, -.085), (.06, -.075), (.105, -.035), (.122, .03), (.112, .034), (.092, -.02), (.05, -.055), (.001, -.062)], w, 40)
    if contenu: b.lathe([(.001, .018), (.108, .014)], contenu, 40)
    for (x, y), c in morceaux: b.box((x, y, .022), (.034, .034, .026), c, rz=x * 20)
    return b.mesh('louche')
def creux(contenu=None):
    me = A.pelle_a_main(); b = M()
    if contenu: monticule(b, contenu, .080, .058, .042, (-.092, 0, .036))
    return me, (b.mesh('tas') if contenu else None)
def rendre(nom, objets, d, large):
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = 520, 260; s.cycles.samples = 48; s.view_settings.exposure = 0; s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; light(48, -40, 2.7, .16)
    cam = camera(V((0, 0, 0)) + V(d).normalized() * 40, V((0, 0, 0)), 50); cam.data.type = 'ORTHO'; cam.data.ortho_scale = large; cam.location += V(objets[1]); render(f'{SORTIE}/{nom}.png')
def scene(maillages, tourne, ech=1):
    reset(48, 520, 260)
    for i, me in enumerate(m for m in maillages() if m): add(me, f'o{i}', (0, 0, 0), tourne, ech)

carotte, tomate, vert = [lambda n=n, c=c: mat(n, c, .4, coat=.4) for n, c in (('carotte_o', (.78, .24, .02)), ('tomate_o', (.55, .04, .02)), ('vert_o', (.18, .38, .05)))]
ESSAIS = {
    'pelle-vide': lambda: scene(lambda: creux(), math.pi), 'pelle-farine': lambda: scene(lambda: creux(decoupe.farine()), math.pi), 'pelle-terre': lambda: scene(lambda: creux(terreau()), math.pi),
    'louche-vide': lambda: scene(lambda: [louche()], 0), 'louche-soupe': lambda: scene(lambda: [louche(mat('soupe_o', (.62, .24, .05), .25, coat=.6), [((-.04, -.03), carotte()), ((.045, .01), vert()), ((.0, .05), tomate()), ((.03, -.055), carotte())])], 0),
    'louche-caille': lambda: scene(lambda: [louche(mat('caille_o', (.86, .84, .76), .5, coat=.3), [((x, y), mat('grain_o', (.90, .88, .82), .5, coat=.2)) for x, y in ((-.05, -.03), (.045, .01), (.0, .05), (.03, -.055), (-.01, -.01), (-.055, .035))])], 0)}
def boites():
    lo = [9] * 3; hi = [-9] * 3
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            for v in o.data.vertices:
                p = o.matrix_world @ v.co; lo = [min(a, c) for a, c in zip(lo, p)]; hi = [max(a, c) for a, c in zip(hi, p)]
    return lo, hi
VUES = {}
for nom, faire in ESSAIS.items():
    faire(); bpy.context.view_layer.update(); lo, hi = VUES.setdefault(nom.split('-')[0], boites())      # la vue du vide sert aux pleins
    c = [(a + b) / 2 for a, b in zip(lo, hi)]; rendre(nom, (None, c), (-.10, -1, .62), (hi[0] - lo[0]) * 1.10)
# Même cadre pour le vide et les pleins d'un même outil.
for outil in ('pelle', 'louche'):
    L = [n for n in ESSAIS if n.startswith(outil)]; im = {n: Image.open(f'{SORTIE}/{n}.png').convert('RGBA') for n in L}
    b = [i.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox() for i in im.values()]; b = (min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b))
    for n, i in im.items(): i = i.crop(b); i.save(f'{FERME}/images/icones/main-{n}.webp', quality=90, method=6); print(n, i.size)
