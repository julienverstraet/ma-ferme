"""Rendus de jeu_recompenses.py -> images du jeu.  Usage : python preparer_recompenses.py <dossier des rendus> <dossier du jeu>
Peut être relancé : les engins bleus et l'arrosoir de cuivre sont refaits à partir des images rouges et vertes du jeu."""
import colorsys, glob, json, os, sys
import numpy as np
from PIL import Image
R, J = sys.argv[1], sys.argv[2]; IM = f'{J}/images'
os.makedirs(f'{IM}/recompenses', exist_ok=True)
def teinter(im, choix, change):
    """Change la couleur des seuls points choisis. choix(t, s, v) -> 0 à 1 ; change(t, s, v) -> t, s, v, avec t de 0 à 1."""
    a = np.asarray(im.convert('RGBA')); hsv = np.asarray(im.convert('RGB').convert('HSV')).astype(np.float32) / 255; t, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = choix(t, s, v)[..., None]; n = np.stack([np.clip(x * np.ones_like(t), 0, 1) for x in change(t, s, v)], -1)
    n = np.asarray(Image.fromarray((n * 255).astype(np.uint8), 'HSV').convert('RGB')).astype(np.float32); o = a.copy(); o[..., :3] = a[..., :3] * (1 - m) + n * m
    return Image.fromarray(o, 'RGBA')
def bleu(im):
    # Vers le rose (reflets du ciel), même une couleur pâle appartient au tracteur ; vers l'orange, c'est vite du bois ou de la terre.
    rouge = lambda t, s, v: np.where(t > .5, np.clip((t - .86) / .03, 0, 1) * np.clip((s - .16) / .10, 0, 1), np.maximum(np.clip((.045 - t) / .015, 0, 1) * np.clip((s - .42) / .12, 0, 1), np.clip((.05 - t) / .012, 0, 1) * np.clip((s - .16) / .08, 0, 1) * np.clip((v - .68) / .05, 0, 1))) * np.clip((v - .08) / .08, 0, 1)
    return teinter(im, rouge, lambda t, s, v: (.585, np.clip(s * .7 + .22, 0, 1), v * .92))
def ecrire(im, nom, q=86):
    im.save(f'{IM}/{nom}.webp', quality=q, method=6, alpha_quality=90)

M = {}
for s in ('ferme', 'pre'):
    M[s] = json.load(open(f'{R}/{s}-plus.json'))
    for n, v in M[s].items():
        im = Image.open(f'{R}/{s}-plus-{n}.png').convert('RGBA'); ecrire(im.resize((round(v['pos'][2] * 2000), round(v['pos'][3] * 1500)), Image.LANCZOS) if im.width > v['pos'][2] * 2000 else im, f'recompenses/{s}-{n}')
# Tracteur bleu là où il est dessiné dans un décor : la vue de printemps, et la cour en hiver.
for nom, dec, (x, y, l, k) in (('tracteur-ferme', 'ferme-printemps', (1080, 355, 130, 80)), ('tracteur-cour', 'lavage', (40, 360, 665, 510))):
    d = Image.open(f'{IM}/decors/4x3/{dec}.webp'); W, H = d.size; c = bleu(d.crop((x, y, x + l, y + k))); ecrire(c.convert('RGB'), f'recompenses/{nom}', 90); M[nom] = {'pos': [x / W, y / H, l / W, k / H]}
ecrire(bleu(Image.open(f'{IM}/hiver/sale0.webp')), 'hiver/sale0-bleu')
for f in glob.glob(f'{R}/*.png'):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA')
    if n.startswith('i-'): im.thumbnail((256, 256), Image.LANCZOS); im.save(f'{IM}/icones/{n[2:]}.png')
    elif n.split('-')[0] in ('fraise', 'radis', 'pois', 'tournesol', 'r'): ecrire(im, f'potager/{n}')
# La grande charrue : deux charrues côte à côte. (L'icône tracteur-bleu.png vient d'une ancienne planche d'images : ne pas l'effacer.)
c = Image.open(f'{IM}/icones/charrue.png').convert('RGBA'); c = c.crop(c.getbbox()); c.thumbnail((190, 190), Image.LANCZOS); o = Image.new('RGBA', (256, 256))
for x, y in ((256 - c.width - 2, 20), (2, 236 - c.height)): o.alpha_composite(c, (x, y))
o.save(f'{IM}/icones/grande-charrue.png')
# Arrosoir de cuivre
a = Image.open(f'{IM}/icones/arrosoir.png'); teinter(a, lambda t, s, v: np.ones_like(t), lambda t, s, v: (.058, .62 + .15 * (1 - v), np.clip(v * 1.12 + .06, 0, 1))).save(f'{IM}/icones/grand-arrosoir.png')
# Icônes de l'application : la grange du jeu, sur fond d'herbe, sans transparence.
m = Image.open(f'{IM}/icones/maison.png').convert('RGBA')
for t in (180, 192, 512):
    f = Image.new('RGBA', (t, t), (185, 213, 143, 255)); i = m.resize((round(t * .74),) * 2, Image.LANCZOS); f.alpha_composite(i, (round(t * .13), round(t * .12))); f.convert('RGB').save(f'{IM}/icones/application-{t}.png')
open(f'{J}/js/morceaux-recompenses.js', 'w').write('/* Place des récompenses dans les décors, en fraction du décor. Écrit par outils/blender/preparer_recompenses.py : ne pas modifier à la main. */\nwindow.MorceauxRecompenses = ' + json.dumps(M, separators=(', ', ': ')) + ';\n')
