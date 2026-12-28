"""Rendus de jeu_potager.py et de mains.py -> images WebP du jeu (images/potager, images/mains).
Usage : python preparer_potager.py <rendus du potager> <rendus des mains> <dossier Farm/images>"""
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S, M, D = sys.argv[1:4]; O = f'{D}/potager'; os.makedirs(O, exist_ok=True); os.makedirs(f'{D}/mains', exist_ok=True)
J = json.load(open(f'{S}/potager.json')); W = Image.open(f'{S}/potager-decor.jpg').width; H = W * 3 // 4
Image.open(f'{S}/potager-decor.jpg').convert('RGB').save(f'{D}/decors/4x3/potager.webp', quality=86, method=5)
mouille = Image.open(f'{S}/potager-mouille.jpg').convert('RGB')
for i, b in enumerate(J['bacs']):      # terre mouillée d'un bac, découpée à son contour
    q = [(x * W, y * H) for x, y in b['coins']]; m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(q, fill=255); m = m.filter(ImageFilter.GaussianBlur(W / 500))
    x0, x1, y0, y1 = min(p[0] for p in q), max(p[0] for p in q), min(p[1] for p in q), max(p[1] for p in q); boite = tuple(round(v) for v in (x0 - W / 160, y0 - W / 160, x1 + W / 160, y1 + W / 160))
    im = mouille.copy(); im.putalpha(m); im.crop(boite).save(f'{O}/mouille{i}.webp', quality=82, method=5)
    print('mouille', i, [round(v, 4) for v in (boite[0] / W, boite[1] / H, (boite[2] - boite[0]) / W, (boite[3] - boite[1]) / H)])
def bord(t, part, gauche=True, droite=True, haut=True, bas=True):
    """Fondu vers le bord de l'image : ni ombre ni manche coupée net."""
    g = Image.new('L', (t, t)); g.putdata([round(255 * min(1, min((x if gauche else t, t - 1 - x if droite else t, y if haut else t, t - 1 - y if bas else t)) / (t * part))) for y in range(t) for x in range(t)]); return g
for f in sorted(glob.glob(f'{S}/*.png')):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA')
    if not n.startswith('r-'): im.putalpha(ImageChops.multiply(im.split()[3], bord(im.width, .07, haut=False)))
    im.save(f'{O}/{n}.webp', quality=88, method=5)
for f in sorted(glob.glob(f'{M}/main*.png')):
    im = Image.open(f).convert('RGBA'); im.putalpha(ImageChops.multiply(im.split()[3], bord(im.width, .14, gauche=False, haut=False))); im.save(f'{D}/mains/{os.path.basename(f)[:-4]}.webp', quality=88, method=5)
