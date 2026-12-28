"""Icônes du chien de berger, assis, une par robe. Usage : python icones_chien.py <dossier des icônes>"""
import sys, os, math
SORTIE = os.path.abspath(sys.argv[1]); ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI); os.makedirs(SORTIE, exist_ok=True)
sys.argv = ['jeu_chien3d.py', '/tmp/icones-ext']; os.makedirs('/tmp/icones-ext/js', exist_ok=True); src = open(os.path.join(ICI, 'jeu_chien3d.py')).read(); G = dict(__name__='x', __file__=os.path.join(ICI, 'jeu_chien3d.py')); exec(compile(src[:src.index('if ESSAI:')], 'jeu_chien3d.py', 'exec'), G)
from ferme_lib import *
from PIL import Image
RY = lambda a: Matrix.Rotation(a, 4, 'Y'); D = lambda *p: Matrix.Translation(p)
for robe in G['ROBES']:
    s = reset(64, 512, 512); s.render.film_transparent = True; light(48, -30, 2.7, .16); A = .62; corps = D(0, 0, -.085) @ D(-.23, 0, .36) @ RY(-A) @ D(.23, 0, -.36)      # les mêmes pivots que js/chien.js, assis
    def poser(n, M_): o = add(G['faire'][f'{n}_{robe}'](), n); o.matrix_world = M_
    poser('corps', corps); poser('tete', corps @ D(*G['TETE']) @ RY(.52) @ Matrix.Rotation(-.35, 4, 'Z')); poser('queue', corps @ D(*G['QUEUE']) @ RY(.38))
    for sg in (-1, 1): poser('patte', corps @ D(.23, sg * .085, .36) @ RY(.62)); poser('patte', D(-.13, sg * .105, .255) @ RY(-1.15))
    camera((1.35, -2.6, 1.15), (.0, 0, .36), 75); s.view_settings.exposure = -.3 if robe != 'noir' else .1; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; f = f'{SORTIE}/chien-{robe}.png'; s.render.filepath = f; bpy.ops.render.render(write_still=True)
    im = Image.open(f); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox()); im.thumbnail((250, 250), Image.LANCZOS); q = Image.new('RGBA', (256, 256)); q.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2)); q.save(f)
