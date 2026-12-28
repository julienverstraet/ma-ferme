"""Icônes de la cour, des tuyaux et de l'enclos, prises dans les pièces 3D du jeu. Usage : python icones_extensions.py <dossier des icônes>"""
import sys, os, math
SORTIE = os.path.abspath(sys.argv[1]); ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI); os.makedirs(SORTIE, exist_ok=True)
def charger(f, fin):
    sys.argv = [f, '/tmp/icones-ext']; src = open(os.path.join(ICI, f)).read(); G = dict(__name__='x', __file__=os.path.join(ICI, f)); exec(compile(src[:src.index(fin)], f, 'exec'), G); return G
def scene(nom, objets, cible, oeil, lens=62):
    from ferme_lib import reset, light, V, bpy, add
    s = reset(48, 288, 288); s.render.film_transparent = True; light(48, -40, 2.7, .16)
    for faire, x, y, z, a in objets(): add(faire, 'o', (x, y, z), a)
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; c.lens = lens; t = V(cible); o.location = t + V(oeil); o.rotation_euler = (t - o.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.exposure = -.35; s.render.filepath = f'{SORTIE}/{nom}.png'; bpy.ops.render.render(write_still=True)
    from PIL import Image
    im = Image.open(f'{SORTIE}/{nom}.png'); b = im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox(); im = im.crop(b); im = im.resize([max(1, round(v * 250 / max(im.size))) for v in im.size], Image.LANCZOS); q = Image.new('RGBA', (256, 256)); q.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2)); q.save(f'{SORTIE}/{nom}.png')
F = charger('jeu_chargeur3d.py', 'D = dict(pieces'); C = charger('jeu_construire3d.py', 'D = dict(pieces')
scene('l-fourche', lambda: [(F['fourche'](), -.75, 0, .02, 0), (F['botte'](), 0, 0, .12, 0)], (-.05, 0, .55), (-3.2, -4.4, 2.6))
scene('l-tuyaux', lambda: [(C['tuyau']([0, 1]), 0, 0, 0, math.pi), (C['tuyau']([0, 1, 3]), 0, -2.6, 0, 0)], (0, -1.3, .2), (-2.5, -6.5, 6.5), 46)
scene('l-enclos', lambda: [(C['barriere'](), -1.3, 1.1, 0, 0), (C['barriere'](), -1.3, -1.5, 0, math.pi / 2), (C['mouton'](), .15, -.2, 0, -.5)], (0, 0, .6), (2.6, -6.5, 3.4), 60)
