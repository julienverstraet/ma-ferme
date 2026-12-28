"""Barrières posées devant le veau et le poulain, et étable sans tabouret (il se trouvait dans les pattes de la vache) :
le décor, l'ombre de la brouette qui tombait dessus, et le seau dont il cachait un côté.
À lancer après preparer_objets.py et preparer_lieux.py. Usage : python3 preparer_barrieres.py <dossier du jeu>
Chaque barrière est découpée dans le décor : lisses, poteaux et ce qui se trouve devant (mangeoire, tapis, bottes)."""
import sys, os
import cv2, numpy as np
from PIL import Image, ImageDraw
F = os.path.abspath(sys.argv[1]); D = f'{F}/images/decors/4x3'

def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def decouper(decor, sortie, cadre, formes):
    """cadre : x0, y0, x1, y1 dans le décor 1600 x 1200. Les bords sont adoucis sur un pixel."""
    a = Image.open(f'{D}/{decor}.webp').convert('RGB'); m = Image.new('L', (a.width * 4, a.height * 4)); d = ImageDraw.Draw(m)
    for q in formes: d.polygon([(x * 4, y * 4) for x, y in q], fill=255)
    a.putalpha(m.resize(a.size, Image.LANCZOS)); a.crop(cadre).save(f'{F}/images/{sortie}.webp', quality=88, method=6, exact=True); print(sortie, [round(v, 4) for v in (cadre[0] / 1600, cadre[1] / 1200, (cadre[2] - cadre[0]) / 1600, (cadre[3] - cadre[1]) / 1200)])

E = lambda *p: [(1050 + x / 2.7273, 380 + y / 2.7273) for x, y in p]      # relevé sur un agrandissement du décor
decouper('etable', 'etable/barriere', (1120, 410, 1600, 820), [E((0, 207), (1500, 207), (1500, 298), (0, 298)), E((0, 435), (1500, 435), (1500, 526), (0, 526)), E((0, 660), (1500, 662), (1500, 757), (0, 757)),
    E((357, 107), (462, 107), (446, 740), (343, 740)), E((1394, 107), (1500, 107), (1500, 1000), (1468, 993), (1349, 975)), E((0, 700), (60, 728), (925, 728), (930, 703), (1115, 777), (1108, 1042), (1098, 1190), (935, 1140), (903, 1130), (903, 1042), (0, 1042))])
P = lambda *p: [(x / 2, 300 + y / 2) for x, y in p]
decouper('poney', 'lieux/poney/barriere', (0, 400, 700, 800), [P((130, 308), (1400, 308), (1400, 375), (130, 375)), P((140, 472), (1400, 474), (1400, 541), (140, 540)), P((150, 636), (1400, 638), (1400, 705), (150, 704)),
    P((107, 239), (196, 239), (216, 700), (127, 700)), P((851, 239), (930, 239), (944, 870), (868, 870)), P((481, 293), (850, 293), (857, 485), (488, 485)), P((0, 688), (120, 676), (190, 668), (560, 668), (598, 688), (562, 726), (557, 1000), (0, 1000))])

# Le tabouret est remplacé par la paille voisine, raccordée sans couture. Une seule fois : le décor déjà repris est reconnu à la couleur du siège.
f = f'{D}/etable.webp'; a = cv2.cvtColor(np.asarray(Image.open(f).convert('RGB')), cv2.COLOR_RGB2BGR); x, y, l, h = 500, 742, 150, 166
if a[768:788, 540:612].std() < 24:
    m = np.zeros((h, l), np.uint8); cv2.rectangle(m, (6, 6), (l - 6, h - 6), 255, -1); q = a[y:y + h, 665:665 + l].copy()
    a = cv2.seamlessClone(q, a, m, (x + l // 2, y + h // 2), cv2.NORMAL_CLONE); Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB)).save(f, quality=90, method=6); print('tabouret retiré')

# L'ombre de la brouette gardait la forme du tabouret : on la reconstruit avec l'ombre voisine. Une seule fois : reconnu au siège, plus sombre que ce qui l'entoure.
def lire(nom): return cv2.imread(f'{F}/images/etable/{nom}.webp', cv2.IMREAD_UNCHANGED)
def ecrire(nom, im): Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)).save(f'{F}/images/etable/{nom}.webp', quality=90, method=6)
for n in range(4):
    im = lire(f'brouette{n}'); al = im[..., 3]
    if al[60:70, 530:590].mean() < 45: continue
    m = np.zeros(al.shape, np.uint8); cv2.ellipse(m, (560, 58), (57, 24), 0, 0, 360, 255, -1)
    for p, q in (((537, 70), (535, 135)), ((558, 70), (558, 135)), ((599, 68), (613, 155))): cv2.line(m, p, q, 255, 24)
    objet = cv2.dilate(cv2.morphologyEx((al > 225).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), np.ones((5, 5), np.uint8)); m[objet > 0] = 0
    source = al.copy(); source[objet > 0] = 0; douce = cv2.inpaint(cv2.GaussianBlur(np.where(m > 0, 0, source).astype(np.uint8), (0, 0), 1), cv2.dilate(m | objet * 255, np.ones((3, 3), np.uint8)), 6, cv2.INPAINT_TELEA)
    bord = cv2.GaussianBlur(m, (0, 0), 2).astype(np.float32) / 255; bord[objet > 0] = 0; im[..., 3] = np.where(m > 0, douce, al * (1 - bord) + douce * bord).astype(np.uint8); im[m > 0, :3] = 0
    ecrire(f'brouette{n}', im); print('ombre reprise', n)
# Le côté du seau caché par le tabouret : l'autre côté, en miroir.
for n in range(4):
    im = lire(f'seau{n}'); plein = im[..., 3] > 200; r = max(range(28, 45), key=lambda y: plein[y].sum()); x = np.flatnonzero(plein[r]); c = (x[0] + x[-1]) / 2; g = np.arange(int(c)); t = r + 10
    if plein[75, x[0] + 8:x[0] + 28].mean() > .8: continue
    im[t:, :int(c)] = im[t:][:, np.clip((2 * c - g).round().astype(int), 0, im.shape[1] - 1)]; ecrire(f'seau{n}', im); print('seau entier', n)
# La paille étalée s'arrêtait net de chaque côté d'un pied du tabouret : la fente est comblée avec les brins juste à droite.
im = lire('paille1'); m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [np.array([(279, 156), (294, 156), (301, 196), (285, 196)])], 255)
if im[165:190, 288:293, 3].mean() < 40: q = np.roll(im, -20, 1); im[m > 0] = q[m > 0]; ecrire('paille1', im); print('paille comblée')
# Un reste d'ombre du bidon, au bord d'un tas déplacé depuis.
im = lire('crotte1')
if im[:, 236:, 3].max() > 8: im[:, 236:, 3] = 0; ecrire('crotte1', im); print('ombre du bidon retirée')
# Ombres d'anciens voisins, imprimées sur les bottes de paille sous le foin et à gauche de la pelle.
im = lire('tasfoin'); g = np.clip((np.arange(im.shape[0]) - 246) / 10, 0, 1)[:, None]; sombre = im[..., :3].max(2) < 60
if im[270:390, 50:110, 3].mean() > 8: im[..., 3] = np.where(sombre, im[..., 3] * (1 - g), im[..., 3]).astype(np.uint8); ecrire('tasfoin', im); print('ombre retirée sous le foin')
im = lire('pelle')
if im[190:330, 20:150, 3].max() > 60: im[..., 3] = (im[..., 3] * np.clip((np.arange(im.shape[1]) - 158) / 24, 0, 1)[None]).astype(np.uint8); ecrire('pelle', im); print('ombre retirée à gauche de la pelle')
