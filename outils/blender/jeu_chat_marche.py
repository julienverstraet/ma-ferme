"""Le chat qui se promène sur la vue de la ferme : huit pas, sous trois angles, pour chaque pelage. Usage : python jeu_chat_marche.py <dossier de sortie> [essai]
Sortie : marche-<pelage>.png, huit images de 240 x 180 côte à côte, tête à droite, sur trois lignes : de profil, quand il descend vers nous, quand il s'éloigne."""
import sys, os
O = sys.argv[1]; ESSAI = len(sys.argv) > 2; os.makedirs(O, exist_ok=True); sys.argv = sys.argv[:1]
from ferme_lib import *
from animaux import loft, fondre
from PIL import Image
# clair, rayures, blanc
ROBES = dict(roux=((.62, .20, .045), (.36, .085, .016)), gris=((.30, .32, .35), (.10, .11, .13)), noir=((.020, .020, .022), (.034, .033, .036)), brun=((.24, .15, .085), (.085, .045, .022)))
def paint(o, regles):
    for m, test in regles:
        o.data.materials.append(m); k = len(o.data.materials) - 1
        for p in o.data.polygons:
            if test(p.center): p.material_index = k
    return o
def morceaux(tag):
    a, b_ = ROBES[tag]; p, r, w = mat('poil_' + tag, a, .8), mat('raie_' + tag, b_, .8), mat('blanc_c', (.80, .77, .71), .8); raie = lambda k, s=0: (lambda c: math.sin(c.x * k + s + 3 * abs(c.y) - c.z * 9) > .35)
    b = M(); loft(b, [(-.25, 0, .272, .03, .035, .035), (-.21, 0, .27, .062, .062, .066), (-.10, 0, .268, .066, .064, .070), (.02, 0, .262, .064, .060, .070), (.13, 0, .268, .070, .058, .074), (.20, 0, .285, .054, .048, .062), (.25, 0, .315, .040, .040, .045)], p, 24)
    for s in (-1, 1): b.ball((-.165, s * .040, .235), .062, p, 14, (1.05, .62, 1.2)); b.ball((.14, s * .038, .24), .050, p, 14, (1., .62, 1.2))
    corps = paint(fondre(b, 'corps', .010, 2), [(r, raie(88)), (w, lambda c: c.x > .15 and c.z < .27 or c.z < .205 and abs(c.x) < .16)])
    b = M(); b.ball((.035, 0, .03), .070, p, 20, (1.0, .98, .92)); b.ball((.088, 0, .010), .034, p, 16, (1.0, 1.15, .8)); tete = paint(fondre(b, 'tete', .007, 2), [(r, lambda c: c.z > .045 and math.sin(c.y * 150) > .5), (w, lambda c: c.x > .080 and c.z < .028 or c.z < -.018)]); n, oe = mat('nez_c', (.72, .28, .26), .4), mat('oeil_ch', (.30, .36, .04), .15); b = M(); b.ball((.121, 0, .018), .0085, n, 10, (.7, 1.2, .8))
    for s in (-1, 1):
        b.ball((.088, s * .036, .044), .0125, oe, 12, (.7, 1, 1)); b.ball((.0955, s * .0385, .044), .006, mat('pupille', (.004, .004, .004), .1), 8)
        v = [(.040, s * .016, .080), (.022, s * .064, .062), (.005, s * .036, .070), (.018, s * .054, .124)]; b.raw(v, [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], p); b.raw([(.043, s * .026, .084), (.031, s * .056, .074), (.025, s * .051, .112)], [(0, 1, 2), (2, 1, 0)], mat('dedans_o', (.55, .30, .26), .8))
        for d in (-.010, 0, .010): b.tube([(.108, s * .018, .010), (.118, s * .085, .008 + d * 2.4)], .0011, w, 4)
    tete = join([tete, b.obj()], 'tete')
    def patte(av):
        b = M(); P = [(0, 0, .02), (.004, 0, -.075), (-.004, 0, -.14), (.002, 0, -.205)] if av else [(0, 0, .02), (.016, 0, -.065), (-.030, 0, -.125), (-.008, 0, -.205)]
        b.tube(P, [.034, .026, .017, .018] if av else [.044, .032, .016, .017], p, 14); b.ball((.012, 0, -.212), .021, p, 12, (1.35, .9, .6)); return paint(fondre(b, 'patte', .006, 2), [(r, lambda c: c.z > -.15 and math.sin(c.z * 130) > .4), (w, lambda c: c.z < -.165)])
    return corps, tete, patte(True), patte(False), p, r
def queue(p, r, t):
    b = M(); c = curve([(0, 0, 0), (-.07, 0, .015), (-.14, .02 * t, .07), (-.165, .04 * t, .15), (-.15, .05 * t, .215), (-.115, .055 * t, .245)], 6); n = len(c); b.tube(c, [.021 - .006 * i / n for i in range(n)], p, 14); return paint(fondre(b, 'queue', .006, 2), [(r, lambda q: math.sin((q.z - q.x) * 95) > .35)])
s = reset(24, 240, 180); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; light(48, -30, 2.3, .20, (1, .93, .82))
def pose(d, nom, loc, rot=0):
    o = add(d, nom, loc)
    if rot: o.rotation_euler = rot
    return o
N = 2 if ESSAI else 8
for tag in (['roux'] if ESSAI else ROBES):
    corps, tete, pa, pr, p, r = morceaux(tag); L = [[], []]
    objets = [q for q in (corps, tete, pa, pr) if hasattr(q, 'data')]; corps, tete, pa, pr = [getattr(q, 'data', q).copy() for q in (corps, tete, pa, pr)]
    for o in objets: bpy.data.objects.remove(o)
    bande = Image.new('RGBA', (240 * N, 540))
    for i in range(N):
        k = 2 * math.pi * i / 8; T = []; z = .006 * math.cos(2 * k)
        T.append(pose(corps, 'c', (0, 0, z))); T.append(pose(tete, 't', (.225, 0, .325 + z + .003 * math.sin(2 * k)), (0, .06, 0))); qu = queue(p, r, math.sin(k)); qu.location = (-.235, 0, .285 + z); T.append(qu)
        # pas à quatre temps : arrière gauche, avant gauche, arrière droit, avant droit
        for d, x, y, dec in ((pr, -.165, -.040, 0), (pa, .145, -.036, .25), (pr, -.165, .040, .5), (pa, .145, .036, .75)): u = (i / 8 + dec) % 1; appui = u < .62; a = (.42 - .84 * u / .62) if appui else (-.42 + .84 * (u - .62) / .38); T.append(pose(d, 'p', (x, y, .222 + (0 if appui else .022 * math.sin(math.pi * (u - .62) / .38))), (0, -a, 0)))
        for j, (cx, cy) in enumerate(((-.02, -3.2), (2.70, -1.72), (-2.70, -1.72))):
            camera((cx, cy, 1.05), (-.02, 0, .262), 78); s.camera.data.type = 'ORTHO'; s.camera.data.ortho_scale = .92; f = f'{O}/pas.png'; render(f); bande.paste(Image.open(f).convert('RGBA').resize((240, 180)), (240 * i, 180 * j))
        for o in T: bpy.data.objects.remove(o)
    bande.save(f'{O}/marche-{tag}.png')
