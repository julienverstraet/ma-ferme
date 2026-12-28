"""Rendus de jeu_etable.py -> images WebP du jeu (images/etable, images/pre, décors) et js/morceaux.js.
Usage : python preparer_etable.py <rendus> <dossier Farm>"""
import sys, os, json
from PIL import Image, ImageFilter, ImageChops, ImageDraw
S, F = sys.argv[1:3]; D = f'{F}/images'; J = {}
COL, LIG = 16, 12      # cases à frotter : mêmes valeurs dans js/sauvegarde.js (FROTTE)
def ouvrir(n): return Image.open(f'{S}/{n}.jpg').convert('RGB')
def boite(p, W, H): x, y, l, h = p; a, b = round(x * W), round(y * H); return a, b, a + round(l * W), b + round(h * H)
def difference(im, fond, seuil, large, k=5):
    """Ne garde que ce qui change par rapport au fond, avec un bord doux."""
    d = ImageChops.difference(im, fond); r, g, b = d.split(); m = ImageChops.lighter(ImageChops.lighter(r, g), b).filter(ImageFilter.MedianFilter(5))
    m = m.point([255 if v > seuil else 0 for v in range(256)]).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.GaussianBlur(large))
    bord = Image.new('L', im.size, 0); ImageDraw.Draw(bord).rectangle((5, 5, im.width - 6, im.height - 6), fill=255); im = im.copy(); im.putalpha(ImageChops.multiply(m, bord.filter(ImageFilter.GaussianBlur(2)))); return im
def cases(im, laine, seuil=.35):
    a = im.split()[3]
    if laine: a = ImageChops.multiply(a, im.convert('L').point([255 if v > 125 else 0 for v in range(256)]))      # la laine, pas son ombre
    a = a.resize((COL, LIG), Image.BOX); return [i for i, v in enumerate(a.tobytes()) if v > 255 * seuil]
for scene in ('etable', 'pre'):
    if not os.path.exists(f'{S}/{scene}.json'): continue
    O = f'{D}/{scene}'; os.makedirs(O, exist_ok=True); decor = ouvrir(f'{scene}-decor'); W, H = decor.size; decor.save(f'{D}/decors/4x3/{scene}.webp', quality=87, method=5); P = json.load(open(f'{S}/{scene}.json'))['morceaux']; J[scene] = {}
    plein = decor.copy()
    if scene == 'etable': plein.paste(ouvrir('foin3'), boite(P['foin3'], W, H)[:2])
    for n, pos in P.items():
        im = ouvrir(n); b = boite(pos, W, H); b = (b[0], b[1], b[0] + im.width, b[1] + im.height); fond = (plein if n == 'mange' else decor).crop(b)
        im = difference(im, fond, 26 if n == 'boue' else 10, 2.2, 7 if n.startswith('laine') else 5)
        if n == 'mange':      # la patte avant ne bouge pas : on garde celle du décor
            m = Image.new('L', im.size, 255); ImageDraw.Draw(m).rectangle((0, round(.52 * H) - b[1], round(.59 * W) - b[0], im.height), fill=0); im.putalpha(ImageChops.multiply(im.split()[3], m.filter(ImageFilter.GaussianBlur(4))))
        im.save(f'{O}/{n}.webp', quality=88, method=5)
        J[scene][n] = dict(pos=[round(v, 4) for v in (b[0] / W, b[1] / H, im.width / W, im.height / H)])
        if n == 'boue' or n.startswith('laine'): J[scene][n]['cases'] = cases(im, n != 'boue')
if len(J) == 2:
    with open(f'{F}/js/morceaux.js', 'w') as f:
        f.write("/* Fichier écrit par outils/blender/preparer_etable.py : ne pas le modifier à la main.\n   pos : [x, y, largeur, hauteur] en fraction du décor. cases : cases (16 × 12) où il y a de la boue ou de la laine. */\nwindow.Morceaux = {\n")
        for s, M in J.items(): f.write(f'  {s}: {{\n' + ''.join(f"    '{n}': {json.dumps(v)},\n" for n, v in M.items()) + '  },\n')
        f.write('};\n')
for n in ('colvert-nage', 'colvert-plonge', 'cane-nage', 'cane-plonge', 'caneton-nage'):
    if os.path.exists(f'{S}/{n}.png'): Image.open(f'{S}/{n}.png').resize((320, 320), Image.LANCZOS).save(f'{D}/pre/{n}.webp', quality=90, method=5)
