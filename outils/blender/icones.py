"""Icônes du jeu : chaque objet sur fond transparent. Usage : python icones.py <dossier>"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ferme_lib as F
from ferme_lib import *
from animaux import cow, hen, duck, sheep
from engins import tractor, combine
out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True)

def prise(nom, f, d=(-.55, -1, .55)):
    s = reset(40, 288, 288); light(48, -40, 2.7, .16); s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; f(); bpy.context.view_layer.update()
    pts = [o.matrix_world @ v.co for o in bpy.context.scene.objects if o.type == 'MESH' for v in o.data.vertices]
    lo = V([min(p[i] for p in pts) for i in range(3)]); hi = V([max(p[i] for p in pts) for i in range(3)]); c = (lo + hi) / 2
    cam = camera(c + V(d).normalized() * 40, c, 50); cam.data.type = 'ORTHO'; bpy.context.view_layer.update()
    q = [cam.matrix_world.inverted() @ p for p in pts]; X = [p.x for p in q]; Y = [p.y for p in q]
    cam.data.ortho_scale = max(max(X) - min(X), max(Y) - min(Y)) * 1.06
    cam.location += cam.matrix_world.to_3x3() @ V(((max(X) + min(X)) / 2, (max(Y) + min(Y)) / 2, 0)); render(f'{out}/{nom}.png')

def outil(f): return lambda: add(f(), 'o')
def foin():
    st = straw(60, .5)
    for i in range(70): a = i * 2.4; r = .035 * math.sqrt(i); add(st, 's', (r * math.cos(a), r * math.sin(a), .32 - r * .9 + R.uniform(-.03, .03)), a, .9).rotation_euler = (R.uniform(-.5, .5), R.uniform(-.5, .5), a)
def oeufs():
    for i, (x, y) in enumerate(((-.03, 0), (.03, .005), (0, -.035))): add(egg('ab'[i % 2], ((.72, .45, .29), (.82, .72, .58))[i % 2]), 'o', (x, y, .025)).rotation_euler = (1.35, .2, i * 2)
def carottes():
    for i in range(3): add(carrot(True), 'c', (i * .05, 0, 0)).rotation_euler = (0, .25 * (i - 1), i)
def tomates():
    b = M(); r = mat('tomate', (.62, .02, .01), .22, (.75, .05, .015), 5, coat=.5); g = mat('fane', (.08, .27, .03), .55)
    b.ball((0, 0, 0), .05, r, 28, (1, 1, .85))
    for i in range(5): a = i * 1.257; b.raw([(0, 0, .043), (math.cos(a - .3) * .02, math.sin(a - .3) * .02, .046), (math.cos(a) * .042, math.sin(a) * .042, .036), (math.cos(a + .3) * .02, math.sin(a + .3) * .02, .046)], [(0, 1, 2, 3)], g)
    b.tube([(0, 0, .04), (.004, 0, .062)], .004, g, 8); b.obj()
def grain():
    b = M(); g = mat('grain', (.72, .45, .12), .6, (.85, .6, .2), 60)
    b.lathe([(.001, 0), (.10, 0), (.15, .06), (.16, .1), (.15, .1), (.1, .02), (.001, .02)], mat('bois_clair', (.48, .30, .15), .6, (.60, .40, .21), 5), 36); b.lathe([(.001, .12), (.08, .11), (.145, .085)], g, 30)
    for i in range(420): a = i * 2.4; r = .142 * math.sqrt(i / 420); b.ball((r * math.cos(a), r * math.sin(a), .122 - r * .22), .009, g, 8, (1.4, 1, .8))
    b.obj()
def brosse():
    b = M(); w = mat('bois_clair', (.48, .30, .15), .5, (.60, .40, .21), 5); h = mat('crin', (.10, .06, .03), .8)
    b.box((0, 0, .06), (.22, .09, .03), w)
    for i in range(22):
        for j in range(9): x, y = -.1 + i * .0095, -.036 + j * .009; b.tube([(x, y, .05), (x + R.uniform(-.005, .005), y + R.uniform(-.004, .004), 0)], .0022, h, 5, False)
    b.obj(bevel=.012)
def attele(f): return lambda: (add(tractor(), 't'), add(f(), 'o'))
def maison():
    crepi = mat('crepi', (.70, .60, .45), .9, (.78, .69, .54), 3, .35, 40); blue = planks('volet', (.05, .15, .24), (.07, .2, .3), .1); white = mat('blanc', (.78, .76, .70), .5)
    def ext(b):
        for x in (-1.9, 1.9): window(b, x, -2.52, 1.5, 1.1, 1.3, white, blue)
        b.box((0, -2.55, 1.1), (1.1, .1, 2.2), blue); window(b, 3.02, 0, 1.5, 1.1, 1.3, white, axis='x'); b.box((1.6, .3, 5.0), (.7, .7, 1.6), mat('brique', (.36, .13, .08), .85, (.46, .2, .12), 8, .6, 20))
    building(6, 5, 3, 2.1, crepi, 'terre', (0, 0, 0), 0, False, ext)
def etang():
    b = M(); b.lathe([(.001, 0), (.52, 0)], mat('eau_i', (.03, .16, .24), .05, spec=1, coat=1), 48, Matrix.Translation((.02, 0, 0))); b.obj(); add(duck(True, True), 'c')
def mouton(): add(sheep(1.3), 'm')
def tondeuse():
    b = M(); c = mat('coque', (.62, .07, .05), .35, coat=.4); g = mat('gris', (.10, .10, .11), .5); a = mat('acier', (.60, .62, .64), .25, metal=.9)
    b.lathe([(.001, -.15), (.022, -.149), (.030, -.13), (.033, -.04), (.028, .02), (.030, .07), (.026, .085), (.001, .086)], c, 32, Matrix.Rotation(math.pi / 2, 4, 'Y')); b.lathe([(.0335, -.10), (.0345, -.09), (.0345, -.05), (.0335, -.04)], g, 32, Matrix.Rotation(math.pi / 2, 4, 'Y'))
    b.box((.10, 0, -.006), (.05, .05, .016), a); b.box((.135, 0, -.012), (.03, .072, .008), a)
    for i in range(10): b.box((.165, -.0325 + i * .0072, -.012), (.034, .0036, .006), a)
    o = b.obj(bevel=.002); o.scale = (1, 1.75, 1.75)
L = {'maison': maison, 'vache': outil(lambda: cow(.3)), 'poule': outil(hen), 'canard': etang, 'seau': outil(lambda: bucket(True)), 'arrosoir': outil(watering_can), 'foin': foin, 'brosse': brosse, 'grain': grain, 'oeufs': oeufs, 'carotte': carottes, 'salade': outil(lettuce), 'tomate': tomates, 'citrouille': outil(pumpkin),
     'charrue': attele(plough), 'semoir': attele(seeder), 'citerne': attele(tanker), 'moissonneuse': outil(combine), 'seau-vide': outil(lambda: bucket()), 'mouton': mouton, 'tondeuse': tondeuse}
for n in (sys.argv[2:] or L): prise(n, L[n], (.75, -1, .55) if n in ('charrue', 'semoir', 'citerne', 'moissonneuse', 'maison', 'vache', 'poule', 'canard', 'mouton') else (-.55, -1, .55))
