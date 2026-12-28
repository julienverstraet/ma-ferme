"""Icônes des nouveaux lieux et de leurs outils, prises dans les scènes de jeu_lieux.py et jeu_lieux2.py. Usage : python icones_lieux.py <dossier> [noms]"""
import sys, os
SORTIE = os.path.abspath(sys.argv[1]); VOULUS = sys.argv[2].split(',') if len(sys.argv) > 2 else []
os.makedirs(SORTIE, exist_ok=True); sys.argv = [sys.argv[0], '/tmp/icones-lieux', '1600', '40', 'aucun', 'aucun']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import decoupe, jeu_lieux as A, jeu_lieux2 as B
from ferme_lib import *
class Assez(Exception): pass
VU = {}
def prendre(f, J, *a, **k): VU['J'] = J; raise Assez
A.decouper = B.decouper = prendre

def cadrer(nom, garder, d):
    """garder(objet, nom de la pièce) : vrai pour ce que montre l'icône."""
    s = bpy.context.scene; piece = {q: n for n, L in VU.get('J', {}).items() for o in L for q in [o, *o.children_recursive]}; bpy.context.view_layer.update()
    for o in list(s.objects):
        if o.type == 'MESH':
            if garder(o.name.split('.')[0], piece.get(o), o): o.hide_render = False
            else: o.hide_render = True
        elif o.type in ('LIGHT', 'CAMERA'): o.hide_render = True
    s.render.resolution_x = s.render.resolution_y = 288; s.cycles.samples = 40; s.view_settings.exposure = 0; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    light(48, -40, 2.7, .16)
    pts = [o.matrix_world @ v.co for o in s.objects if o.type == 'MESH' and not o.hide_render for v in o.data.vertices]
    if not pts: raise SystemExit(f'{nom} : rien à montrer')
    lo = V([min(p[i] for p in pts) for i in range(3)]); hi = V([max(p[i] for p in pts) for i in range(3)]); c = (lo + hi) / 2
    cam = camera(c + V(d).normalized() * 40, c, 50); cam.data.type = 'ORTHO'; bpy.context.view_layer.update()
    q = [cam.matrix_world.inverted() @ p for p in pts]; X = [p.x for p in q]; Y = [p.y for p in q]
    cam.data.ortho_scale = max(max(X) - min(X), max(Y) - min(Y)) * 1.06; cam.location += cam.matrix_world.to_3x3() @ V(((max(X) + min(X)) / 2, (max(Y) + min(Y)) / 2, 0)); render(f'{SORTIE}/{nom}.png')

def scene(f, k='ete'):
    def faire():
        try: f(k)
        except Assez: pass
    return faire
noms = lambda *L: lambda n, p, o: n in L and p is None
pieces = lambda *L: lambda n, p, o: p in L
deux = lambda f, g: lambda *a: f(*a) or g(*a)
D = (-.45, -1, .5); FACE = (-.12, -1, .18)
def panneau():
    """Le tableau des missions : une planche, trois papiers et leurs punaises."""
    reset(40, 288, 288); VU.clear(); b = M(); w = decoupe.bois('tableau', (.42, .26, .13), (.55, .37, .20)); pa = mat('papier', (.86, .82, .70), .9); r = mat('punaise', (.62, .06, .04), .4, coat=.4); e = mat('encre', (.10, .16, .10), .9)
    b.box((0, 0, 1.0), (1.5, .08, 1.0), w); [b.box((x, .02, .75), (.12, .10, 1.6), w) for x in (-.72, .72)]; b.box((0, 0, 1.56), (1.75, .22, .08), w)
    for x, z, a in ((-.42, 1.05, .06), (.03, .95, -.05), (.46, 1.06, .04)):
        b.box((x, -.05, z), (.36, .01, .50), pa, ry=a); b.ball((x, -.07, z + .19), .032, r, 14); [b.box((x, -.057, z + .06 - i * .09), (.22, .004, .026), e, ry=a) for i in range(3)]
    b.obj('panneau')
def cuillere():
    reset(40, 288, 288); VU.clear(); b = M(); w = decoupe.bois('cuillere', (.42, .24, .10), (.56, .35, .17)); b.tube([(-.34, 0, -.34), (-.05, 0, -.05), (.10, 0, .10)], .022, w, 14); b.lathe([(.001, -.05), (.07, -.035), (.115, .0), (.125, .03), (.112, .032), (.07, -.005), (.001, -.018)], w, 36, Matrix.Translation((.17, 0, .17)) @ Matrix.Rotation(math.radians(-45), 4, 'Y') @ Matrix.Rotation(math.radians(62), 4, 'X') @ Matrix.Diagonal((1.25, 1, 1, 1))); b.obj('cuillere')
def boite_a_outils():
    reset(40, 288, 288); VU.clear(); b = M(); r = mat('boite_r', (.55, .04, .03), .35, (.66, .07, .05), 6, coat=.5); a = mat('acier_b', (.55, .58, .60), .3, metal=.9); n = mat('noir_b', (.03, .03, .035), .5)
    b.box((0, 0, .17), (.80, .36, .34), r); b.box((0, 0, .35), (.84, .40, .03), n); [b.box((x, -.19, .30), (.07, .03, .10), a) for x in (-.24, .24)]; b.tube([(-.20, 0, .36), (-.20, 0, .50), (.20, 0, .50), (.20, 0, .36)], .022, n, 12)
    b.tube([(-.36, -.10, .36), (-.44, -.12, .62)], .02, a, 10); b.lathe([(.022, -.012), (.05, -.012), (.05, .012), (.022, .012)], a, 6, Matrix.Translation((-.45, -.12, .66)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); b.tube([(.34, -.05, .36), (.40, -.05, .54)], .014, a, 10); b.tube([(.40, -.05, .52), (.45, -.05, .70)], .032, mat('manche_j', (.72, .42, .03), .4, coat=.4), 12); b.obj('boite', bevel=.012)
def echarpe(nom, c, c2):
    """Une écharpe tricotée, pliée sur une barrière : deux pans, des côtes et des franges."""
    def faire():
        reset(40, 288, 288); VU.clear(); b = M(); m = mat('laine_' + nom, c, .95, c2, 60, .6, 160); n = 13
        for y, x0, bas in ((-.07, -.13, -1.02), (.05, .06, -.78)):
            for i in range(n):
                x = x0 + i * .026 - .10; P = [(x, y * (1 if z < -.08 else .6), z + .012 * math.sin(i * .8)) for z in (0, -.08, -.3, -.55, bas)]; b.tube(P, .0165, m, 8)
                if i % 2 == 0: b.tube([(x, y, bas), (x + R.uniform(-.012, .012), y - .01, bas - .08), (x + R.uniform(-.02, .02), y, bas - .15)], .009, m, 5)
            [b.box((x0 + .056, y - .018, z), (.34, .006, .05), mat('raie_' + nom, tuple(min(1, v * .5 + .42) for v in c), .95, None, 60, .5, 160)) for z in (bas + .10, bas + .22)]
        for i in range(n): x = -.13 + i * .026 - .10; b.tube([(x, -.045, -.01), (x + .05, -.02, .035), (x + .12, .02, .035), (x + .19, .03, -.01)], .0165, m, 8)
        b.obj('echarpe')
    return faire
ETAL = lambda n, p, o: min((o.matrix_world @ V(c)).x for c in o.bound_box) > 13 and max((o.matrix_world @ V(c)).x for c in o.bound_box) < 16.2 and max((o.matrix_world @ V(c)).z for c in o.bound_box) < 3 and min((o.matrix_world @ V(c)).y for c in o.bound_box) > 7.5 and max((o.matrix_world @ V(c)).y for c in o.bound_box) < 11.2 and n not in ('herbe', 'herbe_c', 'arbre', 'haie', 'chemin', 'pre')
GRANGE = lambda n, p, o: max((o.matrix_world @ V(c)).x for c in o.bound_box) < -4.5 and min((o.matrix_world @ V(c)).x for c in o.bound_box) > -12.6 and min((o.matrix_world @ V(c)).y for c in o.bound_box) > 14.8 and max((o.matrix_world @ V(c)).y for c in o.bound_box) < 20.4 and n not in ('arbre', 'haie', 'herbe', 'herbe_c')
L = {**{f'echarpe-{n}': (echarpe(n, c, d), noms('echarpe'), FACE) for n, c, d in (('rouge', (.50, .03, .03), (.62, .07, .05)), ('bleu', (.04, .14, .42), (.08, .22, .54)), ('jaune', (.72, .42, .03), (.82, .55, .08)))},
     'l-missions': (panneau, noms('panneau'), FACE), 'l-moulin': (scene(B.route), noms('moulin'), (-.25, -1, .22)), 'l-marche': (scene(B.route), ETAL, D), 'l-hangar': (scene(B.route), GRANGE, D),
     'l-cuisine': (scene(A.cuisine), deux(noms('marmite'), pieces('louche', 'soupe')), D), 'l-louche': (cuillere, noms('cuillere'), FACE), 'l-cruche': (scene(A.cuisine), pieces('cruche'), D), 'l-pate': (scene(A.cuisine), lambda n, p, o: p == 'b-pate' or n == 'saladier', D),
     'l-fromagerie': (scene(A.fromagerie), deux(noms('chaudron'), pieces('lait2')), D), 'l-baratte': (scene(A.fromagerie), deux(noms('baratte', 'mecanisme'), pieces('tour0', 'creme2')), D), 'l-moule': (scene(A.fromagerie), pieces('moule0', 'rempli0'), D),
     'l-verger': (scene(B.verger), lambda n, p, o: n in ('pommier', 'feuillage') or bool(p and p.startswith('pomme')), FACE), 'l-tuteur': (scene(B.verger, 'printemps'), pieces('plante', 'tuteur', 'lien'), FACE),
     'l-rucher': (scene(B.rucher), lambda n, p, o: (n == 'ruche' or p == 'toitpose' or n == 'toit') and -2.6 < (o.matrix_world @ V(o.bound_box[0])).x and max((o.matrix_world @ V(c)).y for c in o.bound_box) < 1.2, D), 'l-enfumoir': (scene(B.rucher), pieces('enfumoir'), (.2, -1, .3)), 'l-cadre': (scene(B.rucher), pieces('leve0'), FACE),
     'l-serre': (scene(B.serre), pieces('range0'), D), 'l-terreau': (scene(B.serre), pieces('pelle'), D),
     'l-goupille': (scene(B.hangar), pieces('goupille'), D), 'l-tuyau': (scene(B.hangar), pieces('flexibles'), D),
     'l-mecanique': (boite_a_outils, noms('boite'), D), 'l-roue': (scene(B.mecanique), pieces('neuve'), FACE), 'l-cric': (scene(B.mecanique), pieces('cric1'), D), 'l-cle': (scene(B.mecanique), pieces('cle'), D), 'l-pompe': (scene(B.mecanique), pieces('pompe0'), D)}
if __name__ == '__main__':
    for n, (f, g, d) in L.items():
        if VOULUS and n not in VOULUS: continue
        VU.clear(); f(); cadrer(n, g, d)
