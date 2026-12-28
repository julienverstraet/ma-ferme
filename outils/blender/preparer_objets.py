"""Rendus de jeu_etable2.py -> images WebP du jeu (étable, pré, poulailler, potager), décors sans animaux et js/morceaux.js.
Usage : python preparer_objets.py <rendus> <dossier Farm> [ancien dossier des laines]"""
import sys, os, json, io, base64
import cv2, numpy as np
from PIL import Image, ImageFilter, ImageDraw
S, F = sys.argv[1:3]; D = f'{F}/images'
COL, LIG = 16, 12      # cases à frotter : mêmes valeurs dans js/sauvegarde.js (FROTTE)
def nettoyer(im):
    """Enlève le voile très léger que l'ombre laisse dans tout le cadre, et adoucit le bord."""
    a = np.asarray(im.convert('RGBA')).copy(); v = a[..., 3].astype(np.float32); ombre = a[..., :3].max(2) < 12
    v = np.where(ombre, np.clip((v - 20) * 255 / 235, 0, 255), v); h, l = v.shape; b = np.minimum.outer(np.minimum(np.arange(h), np.arange(h)[::-1]), np.full(l, 999)); c = np.minimum(np.arange(l), np.arange(l)[::-1]); m = np.clip(np.minimum(b, c[None]) / 12, 0, 1)
    a[..., 3] = np.where(ombre, v * m, v).astype(np.uint8); return Image.fromarray(a)
def separer(brut, masque):
    """Animal animé : l'animal seul, puis son ombre seule, qui restera sur le décor. masque : rendu de masques.py. Sous l'animal, l'ombre est complétée par celle d'à côté."""
    a = np.asarray(brut.convert('RGBA')).astype(np.float32); m = np.asarray(masque.convert('RGBA'))[..., 3].astype(np.float32) / 255; al = a[..., 3] / 255
    sur = (m > .6).astype(np.float32); lin = (a[..., :3] / 255) ** 2.2 * (al / np.maximum(m, .6))[..., None] * sur[..., None]; pris = sur.copy(); c = lin.copy()
    for r in (1, 2, 4, 8, 16):      # le bord prend la couleur du pelage voisin, jamais celle de l'ombre
        f = cv2.GaussianBlur(sur, (0, 0), r); g = cv2.GaussianBlur(lin, (0, 0), r) / np.maximum(f, 1e-6)[..., None]; n = (pris == 0) & (f > .02); c[n] = g[n]; pris[n] = 1
    corps = np.dstack([np.clip(c, 0, 1) ** (1 / 2.2) * 255, m * 255]).round().astype(np.uint8)
    libre = (cv2.dilate(m, np.ones((5, 5), np.uint8)) < .02).astype(np.float32); o = np.where(libre > 0, al, 0); pris = libre.copy(); ombre = o.copy()
    for r in (2, 4, 8, 16, 32, 64, 128):
        f = cv2.GaussianBlur(libre, (0, 0), r); g = cv2.GaussianBlur(o, (0, 0), r) / np.maximum(f, 1e-6); n = (pris == 0) & (f > .08); ombre[n] = g[n]; pris[n] = 1
    t = cv2.GaussianBlur(ombre, (0, 0), 2.5); ombre = np.where(libre > 0, ombre, t)
    z = np.zeros((*ombre.shape, 4), np.uint8); z[..., 3] = np.clip(ombre * 255, 0, 255); return Image.fromarray(corps), nettoyer(Image.fromarray(z))
def ecrire_bete(B, cle, im, ombre=None, q=86):
    """Dans un fichier JavaScript, car WebGL refuse les images ouvertes d'un double-clic. L'ombre s'appelle comme l'animal, avec « -ombre »."""
    for nom, i in ((cle, im), (cle.replace('.webp', '-ombre.webp'), ombre)):
        if i is None: continue
        t = io.BytesIO(); i.save(t, 'WEBP', quality=q, method=5); B[nom] = 'data:image/webp;base64,' + base64.b64encode(t.getvalue()).decode()
def rogner(im, masque):
    """Boue et laine : rien en dehors de l'animal."""
    b = np.asarray(im).copy(); m = np.asarray(masque.convert('RGBA'))[..., 3]; q = min(b.shape[0], m.shape[0]), min(b.shape[1], m.shape[1]); b[:q[0], :q[1], 3] = np.minimum(b[:q[0], :q[1], 3], m[:q[0], :q[1]]); return Image.fromarray(b)
def contour(im, pos, gros=5):
    """Tracé du bord de l'objet, sans son ombre, dans un repère de 1000 x 750."""
    a = np.asarray(im); m = ((a[..., 3] > 110) & (a[..., :3].max(2) > 14)).astype(np.uint8) * 255; m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); p = 24
    m = cv2.copyMakeBorder(m, p, p, p, p, cv2.BORDER_CONSTANT); m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * gros + 1,) * 2)); m = cv2.GaussianBlur(m, (0, 0), 4); L = cv2.findContours((m > 127).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]
    aire = max((cv2.contourArea(c) for c in L), default=0); d = ''
    for c in L:
        if cv2.contourArea(c) < aire * .12: continue
        q = cv2.approxPolyDP(c, 1.2, True)[:, 0]; d += 'M' + ' '.join(f'{(pos[0] + (x - p) / a.shape[1] * pos[2]) * 1000:.0f} {(pos[1] + (y - p) / a.shape[0] * pos[3]) * 750:.0f}' for x, y in q) + 'Z'
    return d
def cases(im, laine, seuil=.35):
    a = np.asarray(im); m = a[..., 3].astype(np.float32); m[a[..., :3].max(2) < (125 if laine else 14)] = 0
    m = cv2.resize(m, (COL, LIG), interpolation=cv2.INTER_AREA).ravel(); return [int(i) for i, v in enumerate(m) if v > 255 * seuil]
J = {}; BETES = {}
def scene(fichier, dossier, cle, decor=None, noms=lambda n: n):
    f = f'{S}/decoupes-{fichier}.json'
    if not os.path.exists(f): return
    P = json.load(open(f)); O = f'{D}/{dossier}'; os.makedirs(O, exist_ok=True); K = J.setdefault(cle, {}); T = J.setdefault(cle + 'Points', {}); T.update({k: [round(q, 4) for q in v] for k, v in P['points'].items()})
    if decor: Image.open(f'{S}/{fichier}-vide.jpg').convert('RGB').save(f'{D}/decors/4x3/{decor}.webp', quality=87, method=5)
    for n, pos in P['pos'].items():
        if n in ('rateau', 'c-rateau'): continue      # remplacé par la petite pelle
        im = nettoyer(Image.open(f'{S}/{n}.png')); m = noms(n)
        if m == 'boue':      # seulement la boue : ce qui diffère de la vache propre
            v = np.asarray(nettoyer(Image.open(f'{S}/vache.png'))).astype(int); b = np.asarray(im).copy(); q = min(v.shape[0], b.shape[0]), min(v.shape[1], b.shape[1]); e = np.abs(v[:q[0], :q[1], :3] - b[:q[0], :q[1], :3]).max(2); w = np.zeros(b.shape[:2], np.uint8); w[:q[0], :q[1]] = (cv2.medianBlur(e.clip(0, 255).astype(np.uint8), 5) > 26) * 255
            w = cv2.GaussianBlur(cv2.dilate(w, np.ones((5, 5), np.uint8)), (0, 0), 2); b[..., 3] = np.minimum(b[..., 3], w); im = Image.fromarray(b)
        if 'laine' in m and m[0] != 'a':      # (en automne, le mouton entier) la laine seulement : la tête et les pattes sont déjà sur le mouton tondu
            b = np.asarray(im).copy(); w = cv2.morphologyEx((b[..., :3].max(2) > 95).astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)); w = cv2.GaussianBlur(cv2.dilate(w, np.ones((5, 5), np.uint8)), (0, 0), 1.5); b[..., 3] = np.minimum(b[..., 3], w); im = Image.fromarray(b)
        if m in ('vache', 'boue') or m.split('-')[-1][:-1] in ('laine', 'tondu'):      # animaux animés : dans un fichier JavaScript, car WebGL refuse les images ouvertes d'un double-clic
            k = f"{S}/{'vache' if m == 'boue' else n}-masque.png"; ombre = None      # masques.py ; sans lui, l'ombre bouge avec l'animal
            if os.path.exists(k): im, ombre = (rogner(im, Image.open(k)), None) if m == 'boue' or ('laine' in m and m[0] != 'a') else separer(Image.open(f'{S}/{n}.png'), Image.open(k))
            ecrire_bete(BETES, f'images/{dossier}/{m}.webp', im, ombre)
        else: im.save(f'{O}/{m}.webp', quality=88, method=5)
        K[m] = dict(pos=[round(v, 4) for v in pos])
        if m == 'boue' or 'laine' in m: K[m]['cases'] = cases(im, m != 'boue')
        else: K[m]['bord'] = contour(im, pos)
scene('etable', 'etable', 'etable', 'etable')
def seau_entier(n):
    """Le tabouret cache un côté du seau : ailleurs qu'à sa place, on remplace ce côté par l'autre, en miroir."""
    a = np.asarray(nettoyer(Image.open(f'{S}/{n}.png'))).copy(); plein = (a[..., 3] > 200) & (a[..., :3].max(2) > 40)
    y0 = int(np.argmax(plein.sum(1) > 40)); r = max(range(y0, y0 + 14), key=lambda y: plein[y].sum()); x = np.flatnonzero(plein[r]); c = (x[0] + x[-1]) / 2
    h, l = plein.shape; g = np.arange(int(c)); m = np.clip((2 * c - g).round().astype(int), 0, l - 1); t = y0 + 24; a[t:, :int(c)] = a[t:][:, m]      # sous le bord seulement
    ferme = Image.fromarray(a); a = a.copy(); a[a[..., :3].max(2) < 40, 3] = 0; a[:, :max(0, x[0] - 3)] = 0; a[:, x[-1] + 4:] = 0; a = a[y0 - 2:]
    bas = np.flatnonzero((a[..., 3] > 200).sum(1) > 40)[-1] - 7; gx = np.flatnonzero(a[bas - 8, :, 3] > 200); g0, g1 = gx[0], gx[-1]      # fond arrondi, sans les brins de paille
    for x_ in range(a.shape[1]):
        u = (x_ - (g0 + g1) / 2) / ((g1 - g0) / 2); lim = int(bas + 5 * np.sqrt(max(0, 1 - u * u)))
        a[lim:, x_, 3] = 0
        if abs(u) < .97: v = a[bas - 12:lim, x_]; trou = v[:, 3] < 200; v[trou] = a[bas - 14, x_]
    im = Image.fromarray(a); return ferme, im.crop(im.getbbox())
if os.path.exists(f'{S}/decoupes-etable.json'):
    ferme, vide = seau_entier('seau0'); ferme.save(f'{D}/etable/seau-attend.webp', quality=88, method=5); vide.save(f'{D}/etable/seau-vide.webp', quality=88, method=5)
    J['etable']['seau-attend'] = dict(pos=J['etable']['seau0']['pos'], bord=contour(ferme, J['etable']['seau0']['pos'])); seau_entier('seau3')[1].save(f'{D}/etable/seau-plein.webp', quality=88, method=5); print(vide.size)
if os.path.exists(f'{S}/decoupes-etable.json'):      # portrait de Marguerite : sa tête devant le mur de l'étable
    x, y = json.load(open(f'{S}/decoupes-etable.json'))['pos']['vache'][:2]; im = Image.open(f'{S}/etable-vide.jpg').convert('RGBA'); W, H = im.size; im.alpha_composite(nettoyer(Image.open(f'{S}/vache.png')), (round(x * W), round(y * H)))
    im.crop((round(.590 * W), round(.278 * H), round(.775 * W), round(.278 * H + .185 * W))).convert('RGB').resize((240, 240), Image.LANCZOS).save(f'{D}/portraits/marguerite.webp', quality=88, method=5)
scene('pre', 'pre', 'pre', 'pre'); scene('pre-printemps', 'pre', 'pre', 'pre-printemps'); scene('pre-automne', 'pre', 'pre', 'pre-automne')
scene('objets-pre', 'pre', 'pre', None, lambda n: n[2:]); scene('objets-poulailler', 'poulailler', 'poulailler', None, lambda n: n[2:]); scene('objets-potager', 'potager', 'potager', None, lambda n: n[2:])
for n in ('herbe', 'r-herbe'):
    if os.path.exists(f'{S}/{n}.png'): Image.open(f'{S}/{n}.png').save(f'{D}/potager/{n}.webp', quality=90, method=5)
for src, nom in (('g-sachets', 'sachets'), ('herbe', 'herbe'), ('c-botte', 'paille'), ('p-grain', 'seau-grain')):
    if os.path.exists(f'{S}/{src}.png'):
        a = np.asarray(nettoyer(Image.open(f'{S}/{src}.png'))).copy(); a[a[..., :3].max(2) < 14, 3] = 0; im = Image.fromarray(a); im = im.crop(im.getbbox()); im.thumbnail((256, 256), Image.LANCZOS); o = Image.new('RGBA', (256, 256)); o.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2)); o.save(f'{D}/icones/{nom}.png')
# une brassée à tenir dans la main : le haut du tas de foin, ou la paille étalée
for src, nom in (('tasfoin', 'brassee-foin'), ('paille0', 'brassee-paille')):
    if os.path.exists(f'{S}/{src}.png'):
        a = np.asarray(nettoyer(Image.open(f'{S}/{src}.png'))).copy(); a[a[..., :3].max(2) < 14, 3] = 0; im = Image.fromarray(a); im = im.crop(im.getbbox())
        if src == 'paille0':      # une seule couche est trop fine pour une brassée : on en empile quatre
            w, k = im.size; pile = Image.new('RGBA', (w, k * 2))
            for n, (dx, y, t, e) in enumerate(((0, .72, 0, .94), (.04, .50, 5, .90), (-.03, .28, -6, .80), (.02, .10, 4, .62))):
                q = im.transpose(Image.FLIP_LEFT_RIGHT) if n % 2 else im; q = q.resize((int(w * e), int(k * e * 1.25))).rotate(t, expand=True, resample=Image.BICUBIC)
                pile.alpha_composite(q, (max(0, min(w - q.width, int((w - q.width) / 2 + dx * w))), int(y * k)))
            im = pile.crop(pile.getbbox())
        else:      # le tas est coupé par le bord de l'image : son bon côté, en miroir, remplace le côté coupé
            w, k = im.size; bon = im.crop((int(w * .42), 0, w, k)); im = Image.new('RGBA', (int(bon.width * 1.7), k)); im.alpha_composite(bon.transpose(Image.FLIP_LEFT_RIGHT)); im.alpha_composite(bon, (im.width - bon.width, 0))
        im.thumbnail((320, 320), Image.LANCZOS); im.save(f'{D}/icones/{nom}.png')
for n in ('rateau', 'brouette'):
    if os.path.exists(f'{S}/i-{n}.png'):
        im = Image.open(f'{S}/i-{n}.png'); im = im.crop(im.getbbox()); im.save(f'{D}/icones/{n}-main.png')
        if n == 'rateau': im = im.crop((0, im.height * 11 // 20, im.width, im.height)).rotate(-28, expand=True, resample=Image.BICUBIC); im = im.crop(im.getbbox())
        im.thumbnail((256, 256), Image.LANCZOS); o = Image.new('RGBA', (256, 256)); o.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2)); o.save(f'{D}/icones/{n}.png')
# la petite pelle, vide puis chargée : même cadre pour les deux, afin que la main ne bouge pas
if os.path.exists(f'{S}/i-pelle0.png'):
    b = Image.open(f'{S}/i-pelle0.png').getbbox()
    for n, nom in enumerate(('pelle-main', 'pelle-pleine')):
        im = Image.open(f'{S}/i-pelle{n}.png').crop(b); im.thumbnail((420, 420), Image.LANCZOS); im.save(f'{D}/icones/{nom}.png')
        if not n: im.thumbnail((256, 256), Image.LANCZOS); o = Image.new('RGBA', (256, 256)); o.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2)); o.save(f'{D}/icones/pelle.png')
# portraits des animaux gagnés : devant le pré, un peu flou
for n in ('lapin', 'oie', 'chevre', 'poney'):
    if os.path.exists(f'{S}/t-{n}.png'):
        fond = Image.open(f'{D}/decors/4x3/pre.webp').convert('RGB'); W, H = fond.size; fond = fond.crop((round(.34 * W), round(.10 * H), round(.70 * W), round(.10 * H) + round(.36 * W))).resize((480, 480), Image.LANCZOS).filter(ImageFilter.GaussianBlur(9)).convert('RGBA')
        im = Image.open(f'{S}/t-{n}.png').convert('RGBA').resize((480, 480), Image.LANCZOS); fond.alpha_composite(im); fond.convert('RGB').resize((240, 240), Image.LANCZOS).save(f'{D}/portraits/{n}.webp', quality=88, method=5)
with open(f'{F}/js/morceaux.js', 'w') as f:
    f.write("/* Fichier écrit par outils/blender/preparer_objets.py : ne pas le modifier à la main.\n   pos : [x, y, largeur, hauteur] en fraction du décor. cases : cases (16 x 12) où il y a de la boue ou de la laine.\n   bord : tracé du contour lumineux, dans un repère de 1000 x 750. Points : repères utiles, en fraction du décor. */\nwindow.Morceaux = {\n")
    for s, M in J.items(): f.write(f'  {s}: {{\n' + ''.join(f"    '{n}': {json.dumps(v)},\n" for n, v in M.items()) + '  },\n')
    f.write('};\n')
with open(f'{F}/js/betes-donnees.js', 'w') as f:
    f.write('/* Fichier écrit par outils/blender/preparer_objets.py : les animaux animés (js/marionnettes.js). Ne pas le modifier à la main. */\nwindow.Betes = ' + json.dumps(BETES, indent=0) + ';\n')
