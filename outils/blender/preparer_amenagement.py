"""Images des objets à poser (js/amenager.js) : retire le voile d'ombre, met à la bonne taille, repeint la grange, écrit js/amenagement-morceaux.js.
Usage : python3 preparer_amenagement.py <dossier des rendus> <dossier du jeu>
        python3 preparer_amenagement.py --ecureuil <dossier du jeu> pour actualiser le placement seul."""
import sys, os, json, glob
from pathlib import Path

def ecrire(fichier, scene):
    # Illustration indépendante des rendus Blender. Garder les deux WebP (vignette et arbre).
    # 182 × 216 px à 1,5 fois la taille du décor, pied entre les racines.
    cadre = [.3763, .55459, .07583, .12]
    scene['objets']['ecureuil'] = dict(pos=cadre, pied=[.4113, .66709], corps=cadre)
    debut = """/* Fichier écrit par outils/blender/preparer_amenagement.py : ne pas le modifier à la main.
   pos [x, y, largeur, hauteur], pied et corps en fraction du décor, à l'endroit où l'objet a été calculé. */
window.MorceauxAmenagement = """
    fichier.write_text(debut + json.dumps(scene, separators=(',', ':')) + ';\n', encoding='utf-8', newline='\n')

if sys.argv[1] == '--ecureuil':
    fichier = Path(sys.argv[2]) / 'js/amenagement-morceaux.js'
    donnees = fichier.read_text(encoding='utf-8').split('window.MorceauxAmenagement = ')[1]
    ecrire(fichier, json.loads(donnees.strip().removesuffix(';')))
    sys.exit()

import numpy as np
from PIL import Image, ImageFilter
S, F = (os.path.abspath(p) for p in sys.argv[1:3]); O = f'{F}/images/amenagement'; os.makedirs(O, exist_ok=True); P = json.load(open(f'{S}/amenagement.json')); J = {}
W, H = 1600, 1200
GAGNES = 'fanions arche piquenique charrette tipi balancoire bassin pigeonnier fontaine eolienne kiosque cabane montgolfiere'.split()      # aussi montrés en grand dans « Mes surprises »
for n, p in P.items():
    im = Image.open(f'{S}/amenagement-{n}.png').convert('RGBA'); a = np.asarray(im).astype(np.float32); A = a[..., 3]; A = np.clip((A - 26) * 255 / 229, 0, 255); a[..., 3] = A; im = Image.fromarray(a.astype(np.uint8))      # l'ombre très légère du ciel dessinait un rectangle
    b = im.getchannel('A').point(lambda v: 255 * (v > 5)).getbbox(); w, h = im.size; x, y, l, k = p['pos']; im = im.crop(b); pos = [x + b[0] / w * l, y + b[1] / h * k, (b[2] - b[0]) / w * l, (b[3] - b[1]) / h * k]
    im = im.resize((max(1, round(pos[2] * W * 1.5)), max(1, round(pos[3] * H * 1.5))), Image.LANCZOS); im.save(f'{O}/{n}.webp', quality=86, method=5); J[n] = dict(pos=[round(v, 5) for v in pos], pied=p['pied'], corps=p['corps'])
    base = n[:-4] if n.endswith('-ete') else n
    if '-' not in base:      # vignette de la liste : l'objet sans son ombre portée
        q = np.asarray(im).copy(); q[..., 3] = np.where(q[..., 3] > 215, 255, np.clip((q[..., 3].astype(int) - 165) * 5, 0, 255)); v = Image.fromarray(q); b = v.getchannel('A').point(lambda t: 255 * (t > 120)).getbbox(); v = v.crop(b); v.thumbnail((300, 260) if base in GAGNES else (150, 120), Image.LANCZOS); v.save(f'{O}/i-{base}.webp', quality=88)
# la grange repeinte : seulement les planches rouges du mur
X0, Y0, X1, Y1 = 530, 415, 866, 522; TEINTES = {'bleu': (.56, .62, .92), 'vert': (.36, .55, .80), 'jaune': (.115, .82, 1.45)}
import colorsys
for s in ('printemps', 'ete', 'automne', 'hiver'):
    d = np.asarray(Image.open(f"{F}/images/decors/4x3/ferme{'' if s == 'ete' else '-' + s}.webp").convert('RGB').crop((X0, Y0, X1, Y1))).astype(np.float32) / 255
    r, g, b = d[..., 0], d[..., 1], d[..., 2]; mx, mn = d.max(-1), d.min(-1); sat = (mx - mn) / np.maximum(mx, 1e-3); rouge = np.clip((sat - .40) / .18, 0, 1) * (r > g * 1.45) * (r > b * 1.45) * (np.abs(g - b) < .22)
    m = Image.fromarray((rouge * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7))
    for nom, (t, st, vt) in TEINTES.items():
        v = np.clip(mx * vt, 0, 1); q = np.clip(sat * st, 0, 1); c = np.array(colorsys.hsv_to_rgb(t, 1, 1)); rgb = v[..., None] * (1 - q[..., None] * (1 - c)); im = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).convert('RGBA'); im.putalpha(m); im.save(f'{O}/grange-{nom}-{s}.webp', quality=88, method=5)
v = Image.open(f'{F}/images/decors/4x3/ferme.webp').convert('RGB').crop((534, 318, 864, 520)); v.thumbnail((180, 120), Image.LANCZOS); v.save(f'{O}/grange-choix.webp', quality=88)
ecrire(Path(F) / 'js/amenagement-morceaux.js', dict(grange=[X0 / W, Y0 / H, (X1 - X0) / W, (Y1 - Y0) / H], objets=J))
print(len(J), 'objets')
