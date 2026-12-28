"""Images de l'étable et du pré jouables : décors, morceaux qui changent, canards.
Usage : python jeu_etable.py <dossier des rendus> [largeur] [échantillons] [etable,pre,pre-printemps,pre-automne,pre-hiver,canards]
Écrit aussi etable.json et pre.json : place de chaque morceau, en fraction du décor 4:3."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
import scenes
from scenes import traite, pre, SAISON, MOUTONS, ETANG
from animaux import duck
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 56; H = W * 3 // 4
QUOI = sys.argv[4].split(',') if len(sys.argv) > 4 else ['etable', 'pre', 'canards']

def voir(J, *noms):
    for n, L in J.items():
        for o in L:
            for q in [o, *o.children]: q.hide_render = n not in noms
def morceaux(J, fond, liste, fichier, points):
    s = bpy.context.scene; bpy.context.view_layer.update(); P = {}
    def pt(p): q = world_to_camera_view(s, s.camera, V(p)); return [round(q.x, 5), round(1 - q.y, 5)]
    voir(J, *fond); render(f'{OUT}/{fichier}-decor.jpg')
    for nom, (x0, y0, x1, y1), noms in liste:      # cadre en fraction du décor, y vers le bas
        a, b, c, d = round(x0 * W), round(x1 * W), round((1 - y1) * H), round((1 - y0) * H)
        s.render.use_border = s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = a / W, b / W, c / H, d / H
        voir(J, *noms); render(f'{OUT}/{nom}.jpg'); P[nom] = [round(v, 5) for v in (a / W, 1 - d / H, (b - a) / W, (d - c) / H)]
    json.dump(dict(morceaux=P, points={k: pt(v) for k, v in points.items()}), open(f'{OUT}/{fichier}.json', 'w'), indent=1)

def etable():
    reset(SP, W, H); J = traite('printemps', True); bpy.context.scene.render.image_settings.quality = 96
    F = ('vache', 'seau0'); f3 = ('foin1', 'foin2', 'foin3')
    morceaux(J, F, [('boue', (.26, .34, .62, .72), ('boue', 'seau0'))] + [(f'foin{i}', (.62, .42, .95, .74), (*F, *f3[:i])) for i in (1, 2, 3)] + [('mange', (.55, .28, .95, .74), ('mange', 'seau0', *f3)),
        ('eau', (.74, .66, .98, .84), (*F, 'eau'))] + [(f'seau{i}', (.36, .58, .46, .71), ('vache', f'seau{i}')) for i in (1, 2, 3)] + [('seau-absent', (.36, .58, .46, .71), ('vache',)), ('bidon1', (.55, .52, .68, .68), (*F, 'bidon1'))],
        'etable', dict(pis=(-.25 - .38 * 1.12, .55 - .08, .56), seau=(-.62, .30, .30), bidon=(.62, -.80, .74), mangeoire=(1.72, .62, .60), bassine=(1.78, -.72, .28), bale=(-3.2, .3, .9)))

def jeu_pre(k='ete'):
    """été et printemps : moutons à tondre. automne : moutons en laine. hiver : pré enneigé, moutons à l'abri."""
    nom = 'pre' if k == 'ete' else 'pre-' + k
    reset(SP, W, H); J = pre(k); s = bpy.context.scene; s.render.image_settings.quality = 96; bpy.context.view_layer.update(); tond = [f'tondu{i}' for i in range(3)]; L = []; ex, ey, rx, ry = ETANG
    if k == 'hiver': s.view_settings.exposure = -.6
    if k in ('automne', 'hiver'): voir(J, *([f'laine{i}' for i in range(3)] if k == 'automne' else [])); render(f'{OUT}/{nom}-decor.jpg'); return
    for i in range(3):
        o = J[f'laine{i}'][0]; q = [world_to_camera_view(s, s.camera, o.matrix_world @ V(c)) for c in o.bound_box]; m = .025
        L.append((f'laine{i}' if k == 'ete' else f'p-laine{i}', (max(0, min(p.x for p in q) - m), 1 - max(p.y for p in q) - m, max(p.x for p in q) + m * 2, 1 - min(p.y for p in q) + m), [t for t in tond if t != f'tondu{i}'] + [f'laine{i}']))
    morceaux(J, tond, L, nom, {**{f'mouton{i}': (x, y, .8) for i, (x, y, a) in enumerate(MOUTONS)}, 'etang': (ex, ey, -.13), 'gauche': (ex - rx, ey, -.13), 'droite': (ex + rx, ey, -.13), 'fond': (ex, ey + ry, -.13), 'devant': (ex, ey - ry, -.13)})

def canards():
    for n, m, e in (('colvert', True, 1), ('cane', False, 1), ('caneton', False, .5)):
        for pose in ('nage', 'plonge')[:1 if n == 'caneton' else 2]:
            t = 400 * W // 1600; s = reset(max(32, SP), t, t); S = SAISON['ete']; light(46, -52, S['sun'], .34, S['col']); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
            if n == 'caneton':      # une boule de duvet jaune, le dos et la calotte bruns
                q = M(); du = mat('duvet', (.80, .47, .04), .9, (.88, .60, .10), 18, .6, 60, sss=.1); br = mat('duvet_brun', (.20, .13, .06), .9, (.32, .21, .10), 20, .6, 60); bc = mat('bec_petit', (.30, .17, .08), .5); oe = mat('oeil_petit', (.006, .006, .006), .05, coat=1)
                q.ball((-.02, 0, .06), .15, du, 28, (1.30, .92, .82)); q.ball((-.06, 0, .105), .125, br, 24, (1.28, .84, .72)); q.ball((-.215, 0, .13), .045, br, 12, (1.3, .8, .7)); q.ball((.115, 0, .15), .075, du, 18, (.9, .85, 1.2))
                q.ball((.155, 0, .255), .088, du, 24, (1.05, .92, .98)); q.ball((.145, 0, .283), .078, br, 20, (1.02, .84, .88)); q.ball((.262, 0, .238), .040, bc, 14, (1.35, .78, .36))
                for s_ in (-1, 1): q.ball((.198, s_ * .071, .270), .0125, oe, 10); q.ball((-.03, s_ * .128, .085), .07, br, 14, (1.35, .30, .70))
                o = add(q.mesh(), 'c', (0, 0, 0), 0, 1)
            else: o = add(duck(m, True), 'c', (0, 0, 0), 0, 1)
            o.rotation_euler = (0, 0, -.25) if pose == 'nage' else (0, 1.15, -.25)
            if pose == 'plonge': o.location = (.05, 0, -.03)
            g = M(); g.box((0, 0, -.005), (4, 4, .01), mat('x', (.1, .1, .1))); g = g.obj('surface'); g.is_holdout = True
            d = 12; a = math.radians(24); camera((0, -d * math.cos(a), .12 + d * math.sin(a)), (0, 0, .12), 36 * d / .72); render(f'{OUT}/{n}-{pose}.png')
if 'etable' in QUOI: etable()
if 'pre' in QUOI: jeu_pre()
for k in ('printemps', 'automne', 'hiver'):
    if 'pre-' + k in QUOI: jeu_pre(k)
if 'canards' in QUOI: canards()
