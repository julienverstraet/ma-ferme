"""Images du poulailler jouable : le décor vide, les morceaux qui changent (nids, œufs, eau) et les poules animées.
Usage : python jeu_poulailler.py <dossier de sortie> [largeur] [échantillons] [decor|fond|poules] [robes] [poses]
Les images de la marche et du bec qui descend passent ensuite par preparer_poules.py.
Écrit aussi positions.json : place de chaque morceau, en fraction du décor 4:3."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from scenes import poulailler_jeu
from animaux import hen
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 56; QUOI, _, SAISON_P = (sys.argv[4] if len(sys.argv) > 4 else 'tout').partition('@')      # fond@hiver : le décor sous la neige

ROBES = {'caramel': dict(col=(.46, .19, .055), col2=(.62, .33, .12), tail=(.20, .07, .02)), 'plume': dict(col=(.70, .66, .58), col2=(.82, .79, .72), tail=(.5, .48, .44)),
         'reglisse': dict(col=(.05, .045, .045), col2=(.12, .10, .08)), 'noisette': dict(col=(.125, .055, .028), col2=(.21, .105, .05), tail=(.06, .03, .018)), 'rubis': dict(col=(.33, .062, .018), col2=(.52, .16, .045), tail=(.02, .014, .012))}

def decor():
    reset(SP, W, W * 3 // 4); J = poulailler_jeu(SAISON_P or 'printemps', robe=ROBES['caramel']); s = bpy.context.scene; P = {}; s.render.image_settings.quality = 96
    def voir(*noms):
        for n, L in J.items():
            for o in L:
                for q in [o, *o.children]: q.hide_render = n not in noms
    vieux = ('vieux0', 'vieux1', 'vieux2')
    voir(*vieux, 'sale'); render(f'{OUT}/decor.png')      # sans le panier : il vient de jeu_etable2.py, avec son ombre
    if QUOI == 'fond': return
    def morceau(nom, boite, *noms):
        (x0, x1), (y0, y1), (z0, z1) = boite; q = [world_to_camera_view(s, s.camera, V((x, y, z))) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
        a, b, c, d = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q); H = W * 3 // 4; a, b, c, d = round(a * W), round(b * W), round(c * H), round(d * H)
        s.render.use_border = s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = a / W, b / W, c / H, d / H
        voir(*noms); render(f'{OUT}/{nom}.png'); P[nom] = [a / W, 1 - d / H, (b - a) / W, (d - c) / H]
    for i in range(3):
        x = -.82 + i * .82; morceau(f'paille{i}', ((x - .39, x + .39), (.60, .60), (.50, .90)), *[f'vieux{j}' for j in range(3) if j != i], f'frais{i}', 'sale')
    for i, x in enumerate((-.95, -.69, -.13, .15, .69, .95)): morceau(f'oeuf{i}', ((x - .115, x + .115), (.68, .68), (.565, .735)), *vieux, 'sale', f'oeuf{i}')
    morceau('couveuse', ((-.39, .39), (.60, .60), (.52, 1.12)), *vieux, 'sale', 'couveuse')
    for n, v in (('eau-vide', ()), ('eau-propre', ('propre',))): morceau(n, ((1.04, 1.66), (-1.0, -.44), (0, .13)), *vieux, *v)
    json.dump({k: [round(a, 5) for a in v] for k, v in P.items()}, open(f'{OUT}/positions.json', 'w'), indent=1)

POSES = [('debout', {}), ('picore', dict(peck=1)), ('baisse1', dict(peck=.35)), ('baisse2', dict(peck=.7)), *[(f'marche{i}', dict(phase=i / 8)) for i in range(8)], ('tourne', dict(phase=.3))]
def poules():
    for nom, robe in ROBES.items():
        if len(sys.argv) > 5 and nom not in sys.argv[5].split(','): continue
        for pose, kw in POSES:
            if len(sys.argv) > 6 and pose not in sys.argv[6].split(','): continue
            t = 512 * W // 1600; s = reset(max(24, SP // 2 + 8), t, t); light(36, 42, 5.2, .3, (1, .86, .64)); s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
            add(hen(tag=nom[0], **robe, **kw), 'p', (0, 0, 0), -1.45 if pose == 'tourne' else -.38); sol = M(); sol.box((0, 0, -.01), (3, 3, .02), mat('s', (.4, .3, .2))); sol.obj('sol').is_shadow_catcher = True
            camera((.02, -3.9, 1.12), (.02, 0, .245), 192); render(f'{OUT}/{nom}-{pose}.png')
    for n, c in () if len(sys.argv) > 5 else (('oeuf-a', {}), ('oeuf-b', dict(tag='c', col=(.82, .72, .58)))):
        reset(40, 128, 128); light(36, 42, 5.2, .3, (1, .86, .64)); s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
        add(egg(**c), 'o').rotation_euler = (1.4, .3, .5); camera((0, -1, .25), (0, 0, 0), 520); render(f'{OUT}/{n}.png')
if QUOI in ('tout', 'decor', 'fond'): decor()
if QUOI in ('tout', 'poules'): poules()
