"""Deux cartes de lieux sans illustration de Codex : la cour (tracteur à fourche) et la remorque à ranger.
L'engin et son ombre sont calculés en 3D, puis posés sur une illustration de Codex rendue floue.
Usage : python cartes_machines.py <dossier du jeu> [échantillons]"""
import sys, os, math
from PIL import Image, ImageEnhance, ImageFilter
ICI = os.path.dirname(os.path.abspath(__file__)); F = os.path.abspath(sys.argv[1]); N = int(sys.argv[2]) if len(sys.argv) > 2 else 96; sys.path.insert(0, ICI)

def charger(f, fin):
    sys.argv = [f, '/tmp/cartes-machines']; src = open(os.path.join(ICI, f)).read(); G = dict(__name__='x', __file__=os.path.join(ICI, f)); exec(compile(src[:src.index(fin)], f, 'exec'), G); return G

def carte(nom, fond, poser, cible, oeil, lens):
    from ferme_lib import reset, light, V, bpy
    s = reset(N, 840, 560); s.render.film_transparent = True; light(44, -52, 2.5, .16); poser()
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.is_shadow_catcher = True
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; c.lens = lens; t = V(cible); o.location = t + V(oeil); o.rotation_euler = (t - o.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = f'/tmp/carte-{nom}.png'; bpy.ops.render.render(write_still=True)
    q = Image.open(f'{F}/docs/cartes-illustrees/lieux/{fond}.webp').convert('RGB').resize((840, 560), Image.LANCZOS).filter(ImageFilter.GaussianBlur(9)).convert('RGBA'); e = Image.open(f'/tmp/carte-{nom}.png').convert('RGBA'); a = e.getchannel('A'); e = ImageEnhance.Color(e.convert('RGB')).enhance(1.3); e.putalpha(a); q.alpha_composite(e)
    q.convert('RGB').resize((420, 280), Image.LANCZOS).save(f'{F}/images/cartes/lieux/{nom}.webp', quality=82, method=6)

def cour():
    G = charger('jeu_chargeur3d.py', 'D = dict(pieces'); from ferme_lib import add; import engins, ferme_lib
    def poser():
        engins.roue = G['G']['vraie_roue']; engins.wheel = ferme_lib.wheel = G['G']['vraie_wheel']      # le chargeur retire les roues, on les remet
        px, pz = .55, 1.62; add(engins.tractor(), 't')
        add(G['bras'](), 'b', (px, 0, pz)); add(G['fourche'](), 'f', (px + 2.42, 0, pz - 1.22)); add(G['botte'](), 'p', (px + 2.42 + .80, 0, pz - 1.22 - .02))
    return poser

def remorque():
    G = charger('jeu_chargement.py', 's = depart(')
    def poser():
        c, Z = G['centre'], G['Z']; G['plateau']()
        for n, x, y in (('carottes', 1, 0), ('oeufs', 2, 0), ('salades', 1, 1), ('tomates', 2, 1)): G['porter'](G['remplie'](n), c(x, y))
        J = {}; G['botte_de_paille'](J, 0, 0, 0, 1.68, 'b'); G['porter'](J['b'], (*c(0, 0, 1, 2)[:2], Z + .04), math.pi / 2, (1, .86, .62))
    return poser

carte('cour', 'maison', cour(), (1.35, 0, 1.25), (6.0, -8.6, 2.0), 44)
carte('remorque', 'verger', remorque(), (1.2, 0, 1.0), (-2.6, -5.6, 3.4), 42)
