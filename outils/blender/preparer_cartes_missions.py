"""Les illustrations des missions 29 à 48 : un morceau de décor, un peu flou, et les objets du jeu posés devant avec leur ombre.
Python du système (Pillow). Écrit images/cartes/<mission>.webp en 420 x 280. Les 28 premières cartes viennent de Codex et ne sont pas touchées."""
import os
from PIL import Image, ImageFilter, ImageChops
F = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); I = F + '/images/icones/'; W, H = 1260, 840
# mission : décor, (gauche, haut, largeur) du morceau en fraction du décor, flou, [(image, centre x, bas y, hauteur ou largeur)] en fraction de la carte
TABLE, PRE = ('cuisine', (.02, .30, .96), 5), ('enclos', (.06, .10, .88), 4)
C = {
    'crepes': (*TABLE, [('d-farine', .20, .90, .62), ('d-lait', .47, .84, .56), ('d-oeufs', .76, .93, .44)]),
    'petit-dejeuner': (*TABLE, [('d-lait', .18, .86, .58), ('d-pain', .48, .90, .42), ('d-beurre', .81, .94, .27)]),
    'grande-salade': ('potager', (.05, .25, .9), 5, [('carotte', .17, .92, .58), ('salade', .50, .95, .62), ('tomate', .83, .92, .52)]),
    'eau-jardin': ('potager', (.10, .28, .8), 6, [('l-tuyaux', .36, .95, .78), ('arrosoir', .78, .92, .56)]),
    'terre-noire': ('compost', (.06, .28, .88), 5, [('d-compost', .36, .95, .62), ('pelle', .76, .96, .74)]),
    'baratte': ('fromagerie', (.0, .28, .9), 5, [('l-baratte', .32, .95, .84), ('d-beurre', .70, .92, .46)]),
    'enclos-neuf': (*PRE, [('mouton', .27, .95, .56), ('l-enclos', .70, .93, .62)]),
    'remorque-rangee': ('hangar', (.02, .20, .9), 5, [('l-remorque', .50, .95, .82)]),
    'bottes-cour': ('cour', (.20, .10, .8), 4, [('paille', .24, .94, .52), ('tracteur-bleu', .68, .95, .66)]),
    'potager-genereux': ('potager', (.05, .25, .9), 5, [('tomate', .17, .84, .40), ('carotte', .83, .86, .42), ('brouette', .50, .97, .68)]),
    'detective': ('verger-ete', (.0, .28, .95), 5, [('l-enquetes', .30, .94, .78), ('poule', .74, .95, .60)]),
    'berger': (*PRE, [('chien-noir', .28, .96, .72), ('mouton', .58, .82, .38), ('mouton', .82, .90, .46)]),
    'soin-chien': ('enclos', (.30, .08, .66), 5, [('chien-noir', .42, .97, .84), ('croquettes', .80, .95, .36)]),
    'trois-clients': ('marche', (.0, .10, 1.), 3, [('carotte', .18, .95, .44), ('d-pomme', .50, .96, .36), ('d-fromage', .81, .95, .38)]),
    'tour-animaux': ('pre', (.0, .22, .95), 4, [('vache', .30, .93, .74), ('mouton', .68, .90, .50), ('poule', .89, .97, .38)]),
    'mais-dore': ('champs-automne', (.10, .12, .8), 4, [('moissonneuse', .36, .93, .74), ('d-mais', .80, .95, .52)]),
    'citrouilles': ('verger-automne', (.0, .28, .95), 5, [('citrouille', .32, .96, .64), ('d-soupe', .74, .95, .46)]),
    'tarte-pommes': (*TABLE, [('d-farine', .17, .84, .50), ('e-tarte', .50, .93, .50), ('d-pomme', .84, .96, .30)]),
    'grande-tournee': ('route', (.10, .02, .9), 3, [('tracteur-bleu', .36, .80, .62), ('d-ble', .20, .97, .34), ('paille', .52, .97, .30), ('carotte', .82, .96, .50)]),
    'buffet-village': ('marche', (.0, .10, 1.), 4, [('d-jus', .15, .92, .62), ('d-pain', .43, .96, .42), ('d-fromage', .71, .95, .40), ('d-miel', .91, .92, .36)]),
}
def objet(nom, taille):
    im = Image.open(next(p for p in (I + nom + '.webp', I + nom + '.png') if os.path.exists(p))).convert('RGBA'); im = im.crop(im.getbbox()); k = min(taille * H / im.height, .62 * W / im.width)
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
def carte(nom):
    decor, (x, y, l), flou, L = C[nom]; d = Image.open(f'{F}/images/decors/4x3/{decor}.webp').convert('RGB'); w, h = d.size; cw = l * w; ch = cw * H / W; y0 = min(y * h, h - ch)
    fond = d.crop((round(x * w), round(y0), round(x * w + cw), round(y0 + ch))).resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(flou)).convert('RGBA')
    for n, cx, bas, t in L:
        im = objet(n, t); px, py = round(cx * W - im.width / 2), round(bas * H - im.height); a = im.getchannel('A')
        o = Image.new('L', (W, H)); plat = a.resize((im.width, max(8, round(im.height * .20))), Image.LANCZOS); o.paste(plat, (px + round(im.width * .05), py + im.height - round(plat.height * .72))); o = o.filter(ImageFilter.GaussianBlur(13)).point(lambda v: round(v * .62))
        fond.paste(Image.new('RGBA', (W, H), (24, 20, 14, 255)), (0, 0), o); fond.alpha_composite(im, (max(0, px), max(0, py)), (max(0, -px), max(0, -py)))
    fond.convert('RGB').resize((420, 280), Image.LANCZOS).save(f'{F}/images/cartes/{nom}.webp', quality=84, method=5)
for n in C: carte(n)
print(len(C), 'cartes')
