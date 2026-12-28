"""Rendus de jeu_poulailler.py -> images WebP du jeu (images/poulailler) et portraits des poules.
Usage : python preparer_poulailler.py <dossier des rendus> <dossier Farm/images>"""
import sys, os, json
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S, D = sys.argv[1], sys.argv[2]; O = f'{D}/poulailler'; os.makedirs(O, exist_ok=True)
POS = json.load(open(f'{S}/positions.json')); decor = Image.open(f'{S}/decor.jpg').convert('RGB'); W, H = decor.size
def ecrire(im, nom, q=86): im.save(f'{O}/{nom}.webp', quality=q, method=5)
decor.save(f'{D}/decors/4x3/poulailler.webp', quality=86, method=5)

def bords(taille, b):
    """Masque opaque au centre, fondu sur les bords."""
    m = Image.new('L', taille, 0); ImageDraw.Draw(m).rectangle((b, b, taille[0] - b - 1, taille[1] - b - 1), fill=255)
    return m.filter(ImageFilter.GaussianBlur(b / 2))
for n in [f'paille{i}' for i in range(3)] + [f'oeuf{i}' for i in range(6)] + ['couveuse']:
    m = Image.open(f'{S}/{n}.jpg').convert('RGB'); m.putalpha(bords(m.size, max(2, W // 320))); ecrire(m, n, 90)

"""Panier et gamelle : découpés à leur contour, car les poules passent derrière. Points en fraction du décor."""
def trait(points, plein=True, ep=0):
    k = 2; m = Image.new('L', (W * k, H * k), 0); d = ImageDraw.Draw(m); q = [(x * W * k, y * H * k) for x, y in points]
    d.polygon(q, fill=255) if plein else d.line(q, fill=255, width=round(ep * W * k), joint='curve')
    return m.resize((W, H), Image.LANCZOS)
import math
def ovale(cx, cy, rx, ry, a0=0, a1=360, n=60): return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
corps = trait(ovale(.3495, .748, .092, .050, 180, 360) + [(.4395, .765), (.432, .795), (.420, .817)] + ovale(.349, .812, .071, .025, 0, 180) + [(.268, .795), (.2585, .765)])
anse = trait(ovale(.349, .738, .083, .100, 180, 360), False, .0125)
panier = ImageChops.lighter(corps, anse).filter(ImageFilter.GaussianBlur(W / 1600)); gamelle = trait(ovale(.867, .7625, .0815, .0495)).filter(ImageFilter.GaussianBlur(W / 1600))
def objet(nom, masque, boite, morceau=None):
    im = decor.copy()
    if morceau: x, y = POS[morceau][:2]; im.paste(Image.open(f'{S}/{morceau}.jpg').convert('RGB'), (round(x * W), round(y * H)))
    im.putalpha(masque); x, y, l, h = boite; ecrire(im.crop((round(x * W), round(y * H), round((x + l) * W), round((y + h) * H))), nom, 88)
PANIER, EAU = (.24, .62, .22, .24), (.77, .69, .2, .14)   # mêmes valeurs dans js/poulailler.js
for i in range(7): objet(f'panier{i}', panier, PANIER, f'panier{i}' if i else None)
objet('eau-sale', gamelle, EAU); objet('eau-vide', gamelle, EAU, 'eau-vide'); objet('eau-propre', gamelle, EAU, 'eau-propre')

"""Poules : l'ombre touche le bord gauche de l'image, on l'estompe."""
for n in ('caramel', 'plume', 'reglisse', 'noisette', 'rubis'):
    for p in ('debout', 'pas1', 'pas2', 'picore'):
        f = f'{S}/{n}-{p}.png'
        im = Image.open(f).convert('RGBA'); t = im.width; g = Image.new('L', (t, 1)); g.putdata([min(255, round(255 * min(x, t - 1 - x) / (t * .09))) for x in range(t)]); g = g.resize((t, t))
        m = Image.new('L', (t, t), 255); m.paste(g, (0, 0)); haut = Image.new('L', (t, t), 0); ImageDraw.Draw(haut).rectangle((0, 0, t, t * .6), fill=255)
        im.putalpha(ImageChops.multiply(im.split()[3], ImageChops.lighter(m, haut))); ecrire(im, f'{n}-{p}', 88)
        if p == 'debout':
            t = im.width; c = im.crop(tuple(round(v * t) for v in (.44, .06, .92, .54))).resize((240, 240), Image.LANCZOS)
            fond = Image.new('RGB', (240, 240), (228, 238, 219)); fond.paste(c, (0, 0), c); fond.save(f'{D}/portraits/{n}.webp', quality=88)
im = Image.open(f'{S}/oeuf-a.png').convert('RGBA'); ecrire(im, 'oeuf', 90)
