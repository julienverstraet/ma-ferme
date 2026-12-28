"""Rendus de jeu_champs.py -> images WebP du jeu (images/champs et images/decors/4x3/champs.webp).
Usage : python preparer_champs.py <rendus> <dossier Farm/images>"""
import sys, os, json, math, glob
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance
S, D = sys.argv[1:3]; O = f'{D}/champs'; os.makedirs(O, exist_ok=True); C = json.load(open(f'{S}/champs.json'))
CADRE = (.17, .25, .71, .46)                              # même cadre dans js/champs.js
def pixel(x, y, z, W, H):
    n = math.hypot(C['vise'] - C['y'], C['z']); ay, az = (C['vise'] - C['y']) / n, C['z'] / n; vy, vz = y - C['y'], C['z'] - z; d = vy * ay + vz * az; f = C['focale'] / 36
    return (.5 + (x - C['x']) / d * f) * W, (.5 - (vy * az - vz * ay) / d * f * 4 / 3) * H
def ouvrir(n): return Image.open(f'{S}/{n}.jpg').convert('RGB')
def couper(im, n, q=84):
    W, H = im.size; x, y, w, h = CADRE; im.crop((round(x * W), round(y * H), round((x + w) * W), round((y + h) * H))).save(f'{O}/{n}.webp', quality=q, method=5)
for n in ('chaume', 'laboure', 'seme', 'pousse', 'vert', 'ble'):
    if os.path.exists(f'{S}/{n}.jpg'): couper(ouvrir(n), n)
if os.path.exists(f'{S}/chaume.jpg'): ouvrir('chaume').save(f'{D}/decors/4x3/champs.webp', quality=86, method=5)
if os.path.exists(f'{S}/seme.jpg'):      # terre arrosée : plus sombre, dans le champ seulement
    im = ouvrir('seme'); W, H = im.size; m = Image.new('L', im.size, 0); a, p = C['largeur'] / 2, C['profondeur']
    ImageDraw.Draw(m).polygon([pixel(x, y, .05, W, H) for x, y in ((-a, 0), (a, 0), (a, p), (-a, p))], fill=255)
    couper(Image.composite(ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(.55)).enhance(1.15), im, m.filter(ImageFilter.GaussianBlur(W / 500))), 'mouille')
if os.path.exists(f'{S}/ble.jpg'):       # le blé vu de côté, au bord d'un passage : épis étirés vers le bas et assombris
    im = ouvrir('ble'); W, H = im.size; g = Image.blend(im, im.resize((W, H // 24)).resize((W, H), Image.BICUBIC), .7); g = ImageEnhance.Brightness(g).enhance(.52)
    m = Image.new('L', im.size, 0); a, p = C['largeur'] / 2 - .1, C['profondeur'] - .1      # seulement là où il y a du blé
    ImageDraw.Draw(m).polygon([pixel(x, y, 0, W, H) for x, y in ((-a, .1), (a, .1), (a, p), (-a, p))], fill=255)
    g.putalpha(m); couper(g, 'ble-cote', 72)
def net(im, t=9, bord=.05):
    """Retire le voile gris du sol, puis fond le bord de l'image."""
    im = im.convert('RGBA'); w = im.width; k = w * bord; g = Image.new('L', (w, w)); g.putdata([round(255 * min(1, min(x, y, w - 1 - x, w - 1 - y) / k)) for y in range(w) for x in range(w)])
    a = im.split()[3].point([round(max(0, v - t) * 255 / (255 - t)) for v in range(256)]); im.putalpha(ImageChops.multiply(a, g)); return im
for f in glob.glob(f'{S}/remorque-*.png') + glob.glob(f'{S}/botte-*.png'): net(Image.open(f)).save(f'{O}/{os.path.basename(f)[:-4]}.webp', quality=88, method=5)
