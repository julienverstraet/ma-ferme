"""Le tricot : bonnets à colorier, rouet, et les quatre fermiers sans leur chapeau de paille. Python du système (Pillow, OpenCV).
python3 preparer_bonnet.py <dossier de jeu_bonnet.py>   → js/tricot-donnees.js, images/tricot/*.webp
Les bonnets et les fermiers sont écrits en data: dans un fichier JavaScript : le jeu lit leurs pixels, même ouvert d'un double-clic.
Un bonnet = l'image grise (le tricot et ses ombres) et sa carte : rouge = hauteur, vert = 85 revers, 170 corps, 255 pompon."""
import base64, io, json, os, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; F = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); I = F + '/images/'
def uri(im, q=84, sans_perte=False): o = io.BytesIO(); im.save(o, 'WEBP', quality=q, method=6, lossless=sans_perte); return 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
# --- les fermiers : on efface le chapeau (1 et 2) et le haut des cheveux, sous le bonnet. bas : bord du bonnet ; x, l : milieu et largeur de la tête ; cotes : ce qui reste du chapeau sur les côtés
TETES = {1: dict(bas=226, x=325, l=322, cotes=[[(0, 0), (178, 0), (178, 222), (166, 240), (160, 262), (0, 275)], [(640, 0), (452, 0), (458, 224), (478, 244), (484, 262), (640, 270)]]),
         2: dict(bas=219, x=318, l=326, cotes=[[(0, 0), (176, 0), (176, 218), (166, 250), (178, 292), (0, 330)], [(640, 0), (458, 0), (456, 218), (466, 252), (470, 280), (640, 320)]]),
         3: dict(bas=200, x=314, l=320, cotes=[]), 4: dict(bas=189, x=318, l=308, cotes=[])}
T = 480; tetes = {}
for n, t in TETES.items():
    im = Image.open(f'{I}avatars/avatar{n}.webp').convert('RGBA'); a = im.getchannel('A'); m = Image.new('L', im.size, 255); d = ImageDraw.Draw(m); d.rectangle((0, 0, 640, t['bas'] - 24), fill=0)
    for p in t['cotes']: d.polygon(p, fill=0)
    m = m.filter(ImageFilter.GaussianBlur(2.2)); im.putalpha(Image.fromarray((np.asarray(a, float) * np.asarray(m, float) / 255).astype('uint8')))
    k = .86; f = Image.new('RGBA', (640, 640)); s = im.resize((round(640 * k),) * 2, Image.LANCZOS); f.alpha_composite(s, (round(320 - 320 * k), 640 - s.height))      # un peu plus petit : il faut de la place pour le pompon
    tetes[n] = dict(src=uri(f.resize((T, T), Image.LANCZOS)), x=round((320 + (t['x'] - 320) * k) / 640, 4), y=round((640 - (640 - t['bas']) * k) / 640, 4), l=round(t['l'] * k / 640, 4))
bonnets = {}
for f in ('rond', 'long', 'oreilles'):
    for p in ('', '-pompon'):
        g = Image.open(f'{D}/bonnet-{f}{p}.png').convert('RGBA'); c = Image.open(f'{D}/bonnet-{f}{p}-carte.png').convert('RGBA'); gr = np.asarray(g.convert('RGB').convert('L'), float); al = np.asarray(g.getchannel('A'))
        v = gr[al > 200]; lo, hi = np.percentile(v, 2), np.percentile(v, 98); gr = np.clip((gr - lo) / (hi - lo), 0, 1) * 190 + 50; ca = np.asarray(c)
        # une seule image : rouge = gris du tricot, vert = zone, bleu = hauteur. Petite, et lue d'un coup.
        zone = np.where(ca[..., 1] > 212, 255, np.where(ca[..., 1] > 128, 170, 85)); q = np.dstack([gr, zone, ca[..., 0], al]).astype('uint8'); w = Image.fromarray(q, 'RGBA')
        # bords : le contour de la carte est plus étroit, on étend les zones
        vide = (ca[..., 3] < 128) & (al > 0)
        if vide.any():
            dedans = ca[..., 3] >= 128; _, et = cv2.distanceTransformWithLabels((~dedans).astype('uint8'), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); n = np.zeros(et.max() + 1, int); n[et[dedans]] = np.flatnonzero(dedans); i = n[et]
            q[..., 1] = zone.ravel()[i]; q[..., 2] = ca[..., 0].ravel()[i]; w = Image.fromarray(q, 'RGBA')
        bonnets[f + p] = w
LARGE = 362 / 480; json_b = {n: uri(w.resize((400, 400), Image.NEAREST), sans_perte=True) for n, w in bonnets.items()}
bas = {f: round(y / 480, 4) for f, y in dict(rond=369, long=394, oreilles=0).items()}; bas['oreilles'] = round(323 / 480, 4)
os.makedirs(I + 'tricot', exist_ok=True)
for n in ('rouet', 'rouet-roue', 'laine-brute', 'brin', 'bobine-0', 'bobine-1', 'bobine-2', 'bobine-3'): Image.open(f'{D}/{n}.png').save(f'{I}tricot/{n}.webp', quality=86, method=6)
t = '/* Bonnets et fermiers à habiller, écrits par outils/blender/preparer_bonnet.py : ne pas modifier à la main. */\nwindow.TricotDonnees = ' + json.dumps(dict(tetes=tetes, bonnets=json_b, bas=bas, large=round(LARGE, 4)), ensure_ascii=False, indent=0) + ';\n'
open(F + '/js/tricot-donnees.js', 'w', encoding='utf-8', newline='\n').write(t); print(len(t) // 1024, 'Ko', {k: len(v) // 1024 for k, v in json_b.items()}, {k: len(v['src']) // 1024 for k, v in tetes.items()})
# --- l'illustration de « Mes projets »
def colorier(w, bandes, revers, pompon):
    q = np.asarray(w).astype(float); z, g, hh = q[..., 1], q[..., 0] / 240, q[..., 2]; co = (z > 128) & (z < 212) & (q[..., 3] > 0); h0, h1 = hh[co].min(), hh[co].max(); i = np.clip(((hh - h0) / (h1 - h0 + 1) * len(bandes)).astype(int), 0, len(bandes) - 1)
    c = np.array(bandes, float)[i]; c[z <= 128] = revers; c[z > 212] = pompon; return Image.fromarray(np.dstack([np.clip(c * (.34 + .74 * g)[..., None] + np.maximum(0, g - .78)[..., None] * 70, 0, 255), q[..., 3]]).astype('uint8'), 'RGBA')
W, H = 1260, 840; v = Image.open(I + 'decors/4x3/maison.webp').convert('RGBA'); d = Image.open(I + 'decors/4x3/ferme.webp').convert('RGBA').resize(v.size); d.alpha_composite(v); d = d.convert('RGB'); d = d.resize((W, round(d.height * W / d.width))).crop((0, 0, W, H)).filter(ImageFilter.GaussianBlur(9)).convert('RGBA')
t = tetes[2]; av = Image.open(io.BytesIO(base64.b64decode(t['src'].split(',')[1]))).convert('RGBA').resize((820, 820), Image.LANCZOS); l = round(t['l'] * 1.07 / LARGE * 820); b = colorier(bonnets['rond-pompon'], [(201, 54, 44), (60, 111, 176)] * 3, (234, 223, 201), (201, 54, 44)).resize((l, l), Image.LANCZOS)
d.alpha_composite(av, (30, 20)); d.alpha_composite(b, (round(30 + t['x'] * 820 - l / 2), max(0, round(20 + t['y'] * 820 - bas['rond'] * l))))
for n, x, y, k in (('laine-brute', 790, 560, 330), ('bobine-3', 860, 330, 290)): q = Image.open(f'{I}tricot/{n}.webp').convert('RGBA'); q = q.crop(q.getbbox()); q = q.resize((k, round(q.height * k / q.width)), Image.LANCZOS); d.alpha_composite(q, (x, y))
d.convert('RGB').resize((420, 280), Image.LANCZOS).save(I + 'cartes/projet-bonnet.webp', quality=84, method=6)
