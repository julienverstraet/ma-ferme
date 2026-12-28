"""Objets portés par la main : on leur rend ce qui manquait quand ils étaient cachés par une feuille, une planche ou un brin d'herbe.
À lancer après preparer_lieux.py. Usage : python3 preparer_tenus.py <dossier du jeu>"""
import sys, os, glob
import cv2, numpy as np
from PIL import Image
L = os.path.abspath(sys.argv[1]) + '/images/lieux'
def lire(f): return cv2.cvtColor(np.asarray(Image.open(f).convert('RGBA')), cv2.COLOR_RGBA2BGRA)
def ecrire(f, im): Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA)).save(f, quality=90, method=6, exact=True); print(os.path.relpath(f, L))
def boucher(f, haut):
    """Remplit les trous fermés, sous la ligne « haut » (fraction) : au-dessus, le vide sous une anse reste vide."""
    im = lire(f); vide = (im[..., 3] < 200).astype(np.uint8); n, marques, infos, centres = cv2.connectedComponentsWithStats(vide, connectivity=4); m = np.zeros(vide.shape, np.uint8)
    for i in range(1, n):
        x, y, l, h, aire = infos[i]
        if x > 0 and y > 0 and x + l < vide.shape[1] and y + h < vide.shape[0] and centres[i][1] > haut * vide.shape[0] and aire > 3: m[marques == i] = 255
    if not m.any(): return
    m = cv2.dilate(m, np.ones((3, 3), np.uint8)); im[..., :3] = cv2.inpaint(im[..., :3], m, 5, cv2.INPAINT_TELEA); im[m > 0, 3] = 255; ecrire(f, im)
boucher(f'{L}/compost/tenu-panier.webp', .45); boucher(f'{L}/marche/tenu-panier.webp', .2)
for f in sorted(glob.glob(f'{L}/rucher/tenu-leve?.webp')) + [f'{L}/rucher/tenu-rayonvide.webp']: boucher(f, 0)
# Une pomme entière pour toutes : chacune garde la taille de son image.
for d in ('verger-ete', 'verger-automne'):
    p = Image.open(f'{L}/{d}/tenu-pomme5.webp').convert('RGBA')
    for f in sorted(glob.glob(f'{L}/{d}/tenu-c*.webp') + glob.glob(f'{L}/{d}/tenu-pomme*.webp')):
        im = Image.open(f).convert('RGBA'); a = np.asarray(im)[..., 3]; k = min(im.width / p.width, im.height / p.height); q = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        if f.endswith('tenu-pomme5.webp'): continue
        o = Image.new('RGBA', im.size); o.paste(q, ((im.width - q.width) // 2, im.height - q.height))
        if os.path.basename(f).startswith('tenu-c'): r, v, b, t = o.split(); o = Image.merge('RGBA', (r.point(lambda x: min(255, round(x * 1.22 + 8))), v, b.point(lambda x: min(255, x + 14)), t))      # dans la cagette, au soleil, les pommes sont plus rouges
        if np.abs(np.asarray(o)[..., 3].astype(int) - a).mean() > 3: o.save(f, quality=92, method=6); print(os.path.relpath(f, L))
# Les œufs des oies flottaient au-dessus du plancher : leur ombre est ramenée dessous. Une seule fois : l'ancienne ombre se reconnaît, loin à droite.
for d in ('oies', 'oies-automne', 'oies-hiver'):
    for n in (0, 1):
        f = f'{L}/{d}/oeuf{n}.webp'; im = lire(f); oeuf = ((im[..., 3] > 60) & (im[..., :3].min(2) > 70)).astype(np.uint8); k, marques, infos, _ = cv2.connectedComponentsWithStats(oeuf); i = 1 + infos[1:, 4].argmax(); x, y, l, h, _ = infos[i]
        if im[y + h + 2:, x + l + 10:, 3].max() < 60: continue
        m = np.where(marques == i, im[..., 3], 0).astype(np.float32) / 255; o = np.zeros(m.shape, np.float32); cv2.ellipse(o, (int(x + l * .62), y + h - 3), (int(l * .62), max(3, int(l * .15))), 0, 0, 360, .62, -1); o = cv2.GaussianBlur(o, (0, 0), 2.2)
        t = m + o * (1 - m); im[..., :3] = np.where(m[..., None] > 0, im[..., :3] * (m / np.maximum(t, .01))[..., None], (12, 18, 26)).astype(np.uint8); im[..., 3] = (t * 255).astype(np.uint8); ecrire(f, im)
# Quelques brins d'herbe perçaient encore le fond de la bassine du pré : ils sont effacés. Rien ne change si le fond est déjà net.
f = f'{L}/../pre/auge.webp'; im = lire(f); h, l = im.shape[:2]; y, x = np.mgrid[:h, :l]; fond = (((x - .487 * l) / (.315 * l)) ** 2 + ((y - .34 * h) / (.25 * h)) ** 2 < 1) & (y > .2 * h)
brins = ((im[..., 3] < 250) | (cv2.absdiff(im[..., :3], cv2.medianBlur(im[..., :3], 21)).max(2) > 9)) & fond
if ((im[..., 3] < 250) & fond).any(): im[..., :3] = cv2.inpaint(im[..., :3], cv2.dilate(brins.astype(np.uint8) * 255, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA); im[fond, 3] = 255; ecrire(f, im)
# L'ombre du bac vert des lapins s'arrêtait droit, au bord de l'image : son bout est arrondi. Une seule fois : le bord droit de l'ombre est alors presque vide.
for f in sorted(glob.glob(f'{L}/lapins*/bac?.webp')):
    im = lire(f); h, l = im.shape[:2]; y, x = np.mgrid[:h, :l]; ombre = (im[..., 3] > 90) & (x > .94 * l) & (x < .96 * l)
    if ombre.sum() < .14 * h * .02 * l: continue
    ys = np.nonzero(((im[..., 3] > 90) & (np.abs(x - .86 * l) < 2)).any(1))[0]; cy, ry = (ys[0] + ys[-1]) / 2, (ys[-1] - ys[0]) / 2 + 3
    r = np.sqrt((np.maximum(x - .84 * l, 0) / (.125 * l)) ** 2 + (np.where(x > .84 * l, y - cy, 0) / (ry * 1.02)) ** 2)
    im[..., 3] = (im[..., 3] * np.clip((1.02 - r) / .10, 0, 1)).astype(np.uint8); ecrire(f, im)
# L'herbe poussait à travers la bassine et l'auge des oies : leur fond vient de l'image d'hiver, sans herbe, remise à la lumière de la saison. Rien ne change une fois fait.
D = f'{L}/../decors/4x3'; lu = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(np.float32); hiver = lu(f'{D}/oies-hiver.webp')
for s in ('', '-automne'):
    f = f'{D}/oies{s}.webp'; im = lu(f); fait = False
    for forme, clair in (('bassine', (75, 762, 215, 785)), ('auge', (850, 772, 1010, 812))):
        z = np.zeros(im.shape[:2], np.uint8)
        if forme == 'bassine': cv2.ellipse(z, (156, 802), (104, 41), -13, 0, 360, 255, -1)
        else: cv2.fillPoly(z, [np.array([(840, 769), (1185, 766), (1209, 817), (840, 817)])], 255)
        x0, y0, x1, y1 = clair; c = z[y0:y1, x0:x1] > 0; net = hiver * (np.median(im[y0:y1, x0:x1][c], 0) / np.median(hiver[y0:y1, x0:x1][c], 0))
        vert = im[..., 1] - im[..., 2] > 2
        if forme == 'auge': vert = np.full(z.shape, np.abs(im - cv2.blur(im, (9, 9)))[795:813, 1050:1180].mean() > 5)
        if (vert & (z > 0)).sum() < 150: continue
        m = (z > 0) & (vert | (cv2.blur(net, (3, 3)).mean(2) - im.mean(2) > 22)); m = cv2.dilate(m.astype(np.uint8) * 255, np.ones((7, 7), np.uint8)) & z
        t = (cv2.GaussianBlur(m, (0, 0), 1.6).astype(np.float32) / 255)[..., None]; im = im * (1 - t) + net * t; fait = True
    if fait: Image.fromarray(im.clip(0, 255).astype(np.uint8)).save(f, quality=90, method=6); print(os.path.relpath(f, L))
# Les mêmes brins dépassaient de l'eau sale.
for d in ('oies', 'oies-automne'):
    f = f'{L}/{d}/sale.webp'; im = lire(f); c = im[..., :3].astype(np.float32); plein = cv2.morphologyEx((im[..., 3] > 128).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); dedans = cv2.erode(plein, np.ones((5, 5), np.uint8)) > 0
    trous = dedans & (im[..., 3] < 240); m = trous | (dedans & (c.max(2) - cv2.medianBlur(im[..., :3], 13).max(2) > 9)) | (dedans & (c[..., 1] > c[..., 0]) & (np.abs(c - cv2.medianBlur(im[..., :3], 13)).max(2) > 9))
    if m.sum() > 100: im[..., :3] = cv2.inpaint(im[..., :3], cv2.dilate(m.astype(np.uint8) * 255, np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA); im[dedans, 3] = 255; ecrire(f, im)
