"""Rendus des saisons -> images WebP du jeu et js/morceaux-saisons.js. Ne refait que ce qui est présent.
Usage : python preparer_saisons.py <dossier Farm> <rendus>...   (rendus de scenes.py ferme, jeu_potager, jeu_champs, jeu_etable et jeu_hiver)"""
import sys, os, json, math
import cv2, numpy as np
from PIL import Image, ImageFilter, ImageChops, ImageDraw, ImageEnhance
F, R = sys.argv[1], sys.argv[2:]; D = f'{F}/images'; V = f'{D}/decors/4x3'; os.makedirs(f'{D}/hiver', exist_ok=True)
COL, LIG = 16, 12; CADRE = (.17, .25, .71, .46)      # mêmes valeurs dans js/sauvegarde.js (FROTTE) et js/champs.js
def trouver(n): return next((f'{r}/{n}' for r in R if os.path.exists(f'{r}/{n}')), None)
def ouvrir(n): p = trouver(n + '.jpg'); return Image.open(p).convert('RGB') if p else None
def decor(source, cible, q=86):
    im = ouvrir(source)
    if im: im.save(f'{V}/{cible}.webp', quality=q, method=5)
    else: print('absent :', source)
    return im
for k in ('printemps', 'automne', 'hiver'): decor(f'ferme-{k}', f'ferme-{k}'); 
for k in ('printemps', 'automne'): decor(f'potager-{k}', f'potager-{k}'); decor(f'fond-{k}', f'champs-{k}')

# --- champs de maïs ---
def pixel(x, y, z, W, H, C):
    n = math.hypot(C['vise'] - C['y'], C['z']); ay, az = (C['vise'] - C['y']) / n, C['z'] / n; vy, vz = y - C['y'], C['z'] - z; d = vy * ay + vz * az; f = C['focale'] / 36
    return (.5 + (x - C['x']) / d * f) * W, (.5 - (vy * az - vz * ay) / d * f * 4 / 3) * H
def couper(im, n, q=84):
    W, H = im.size; x, y, w, h = CADRE; im.crop((round(x * W), round(y * H), round((x + w) * W), round((y + h) * H))).save(f'{D}/champs/{n}.webp', quality=q, method=5)
def masque(im, bord, flou):
    C = json.load(open(trouver('champs.json'))); W, H = im.size; m = Image.new('L', im.size, 0); a, p = C['largeur'] / 2 - bord, C['profondeur'] - bord
    ImageDraw.Draw(m).polygon([pixel(x, y, 0, W, H, C) for x, y in ((-a, bord), (a, bord), (a, p), (-a, p))], fill=255); return m.filter(ImageFilter.GaussianBlur(flou)) if flou else m
for n in ('mais-pousse', 'mais-vert', 'mais-mur'):
    im = ouvrir(n)
    if im is None: print('absent :', n); continue
    couper(im, n)
    if n == 'mais-pousse':      # terre arrosée : plus sombre, dans le champ seulement
        couper(Image.composite(ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(.62)).enhance(1.2), im, masque(im, 0, im.width / 500)), 'mais-mouille')
    if n == 'mais-mur':         # les tiges vues de côté, au bord d'un passage
        W, H = im.size; g = ImageEnhance.Brightness(Image.blend(im, im.resize((W, H // 24)).resize((W, H), Image.BICUBIC), .7)).enhance(.5); g.putalpha(masque(im, .1, 0)); couper(g, 'mais-cote', 72)

# --- morceaux qui s'effacent ou s'ajoutent ---
def difference(im, fond, seuil, k):
    r, g, b = ImageChops.difference(im, fond).split(); m = ImageChops.lighter(ImageChops.lighter(r, g), b).filter(ImageFilter.MedianFilter(5)).point([255 if v > seuil else 0 for v in range(256)]).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.GaussianBlur(2.2))
    c = Image.new('L', im.size, 0); ImageDraw.Draw(c).rectangle((5, 5, im.width - 6, im.height - 6), fill=255); im = im.copy(); im.putalpha(ImageChops.multiply(m, c.filter(ImageFilter.GaussianBlur(2)))); return im
def cases(im, laine):
    a = im.split()[3]
    if laine: a = ImageChops.multiply(a, im.convert('L').point([255 if v > 125 else 0 for v in range(256)]))
    return [i for i, v in enumerate(a.resize((COL, LIG), Image.BOX).tobytes()) if v > 255 * .35]
def poser(nom, source, fond, P, cible, seuil=10, k=5, frotte=None):
    im = ouvrir(source); W, H = fond.size; x, y = round(P[source][0] * W), round(P[source][1] * H); im = difference(im, fond.crop((x, y, x + im.width, y + im.height)), seuil, k)
    b = im.split()[3].getbbox(); im = im.crop(b); x += b[0]; y += b[1]; im.save(f'{D}/{cible}.webp', quality=88, method=5); d = dict(pos=[round(v, 4) for v in (x / W, y / H, im.width / W, im.height / H)])
    if frotte is not None: d['cases'] = cases(im, frotte)
    if frotte is False:      # contour lumineux autour de l'engin sale, dans un repère de 1000 x 750
        p = np.argwhere(np.asarray(im)[..., 3] > 128)[:, ::-1].astype(np.int32); q = cv2.approxPolyDP(cv2.convexHull(p), 6, True)[:, 0]; c = q.mean(0); q = c + (q - c) * 1.05
        d['bord'] = 'M' + ' '.join(f"{(d['pos'][0] + a / im.width * d['pos'][2]) * 1000:.0f} {(d['pos'][1] + b / im.height * d['pos'][3]) * 750:.0f}" for a, b in q) + 'Z'
    J[nom] = d
S = {'hiver': {}}
decor('pre-hiver-decor', 'pre-hiver', 87)      # les autres saisons du pré viennent de preparer_objets.py
J = S['hiver']; fond = decor('hangar-decor', 'lavage', 87)      # « cour » est la cour de la grange (jeu_cour.py) : ne pas réutiliser ce nom
if fond:
    P = json.load(open(trouver('hangar.json')))['morceaux']
    for i, n in enumerate(('sale-tracteur', 'sale-moissonneuse')): poser(f'sale{i}', n, fond, P, f'hiver/sale{i}', 26, 5, False)
fond = decor('graines-decor', 'graines', 87)
if fond:
    import cv2, numpy as np      # les deux montants noirs sous la fenêtre : on y prolonge les planches voisines
    b = np.array(fond); W_ = b.shape[1]; z = b[int(.19 * b.shape[0]):int(.2675 * b.shape[0])]; sombre = cv2.dilate((z.max(2) < 30).astype(np.uint8), np.ones((9, 9), np.uint8)); z[:] = cv2.inpaint(z, sombre, 7, cv2.INPAINT_TELEA); fond = Image.fromarray(b); fond.save(f'{D}/decors/4x3/graines.webp', quality=87, method=5)
    for g in ('citrouille', 'carotte', 'mais', 'salade', 'tomate'):
        p = trouver(f'loupe-{g}.jpg')
        if p: im = Image.open(p).convert('RGB'); q = im.height; im.crop(((im.width - q) // 2, 0, (im.width + q) // 2, q)).resize((360, 360), Image.LANCZOS).save(f'{D}/hiver/loupe-{g}.webp', quality=86, method=5)
    j = json.load(open(trouver('graines.json'))); W, H = fond.size
    for n in j['morceaux']:
        poser(n, n, fond, j['morceaux'], f'hiver/{n}'); g = n[5:]; x, y = j['points']['bol-' + g]; r = .034 * W      # une poignée, prise au milieu du tas
        im = fond.crop((round(x * W - r), round(y * H - r * .62), round(x * W + r), round(y * H + r * .62))); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((im.width * .12, im.height * .14, im.width * .88, im.height * .86), fill=255); im.putalpha(m.filter(ImageFilter.GaussianBlur(im.width * .03))); im.save(f'{D}/hiver/poignee-{g}.webp', quality=90, method=5)
    J['points'] = j['points']; J['sachet'] = [j['sachet'][0], j['sachet'][1], j['sachet'][2] - j['sachet'][0], j['sachet'][3] - j['sachet'][1]]
for q in ('debout', 'picore'):
    p = trouver(f'poussin-{q}.png')
    if p: Image.open(p).save(f'{D}/poulailler/poussin-{q}.webp', quality=90, method=5)
for i in (1, 2):
    p = trouver(f'avatar{i}.png')
    if p: Image.open(p).save(f'{D}/avatars/avatar{i}.png')
if S['hiver'] and os.path.exists(f'{F}/js/morceaux-saisons.js'):      # un seul des deux rendus : garder l'autre tel quel
    import re
    S['hiver'] = {**{n: json.loads(v) for n, v in re.findall(r"^    '([^']+)': (.+),$", open(f'{F}/js/morceaux-saisons.js').read(), re.M)}, **S['hiver']}
if S['hiver'].get('points') and 'sale0' in S['hiver']:
    lignes = lambda M: ''.join(f"    '{n}': {json.dumps(v)},\n" for n, v in M.items())
    with open(f'{F}/js/morceaux-saisons.js', 'w') as f:
        f.write("/* Fichier écrit par outils/blender/preparer_saisons.py : ne pas le modifier à la main. Même forme que js/morceaux.js. */\n(function () {\n  'use strict';\n  window.Morceaux.hiver = {\n" + lignes(S['hiver']) + "  };\n})();\n")
    print('morceaux-saisons.js écrit')
