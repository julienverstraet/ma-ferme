"""La place du village et l'étal. Python du système (Pillow).
python3 preparer_village.py <dossier de jeu_village.py> <dossier de jeu_caisses.py>   → images/decors/4x3/village.webp, images/village/*.webp, js/village-morceaux.js
et les illustrations de « Mes projets » : images/cartes/projet-*.webp et images/cartes/village-*.webp (420 x 280)."""
import json, os, sys
from PIL import Image, ImageChops, ImageEnhance, ImageFilter
D, D2 = sys.argv[1:3]; F = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); I = F + '/images/'
ton = lambda im: ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.07)).enhance(1.10)
fond = ton(Image.open(D + '/village-vide.jpg').convert('RGB')); fond.save(I + 'decors/4x3/village.webp', quality=84, method=6)
J = json.load(open(D + '/lieu-village.json')); pos, pts = J['pos'], J['points']; os.makedirs(I + 'village', exist_ok=True); im = {}
for n in pos:
    q = Image.open(f'{D}/village--{n}.png').convert('RGBA'); a = q.getchannel('A'); q = ton(q.convert('RGB')); q.putalpha(a); im[n] = q; q.save(f'{I}village/{n}.webp', quality=86, method=6, alpha_quality=92)
metre = lambda a, b: pts[b][0] - pts[a][0]
k = {'loin': metre('metre0', 'metre1'), 'pres': metre('metre2', 'metre3')}
t = {p: round(k['pres'] / k['loin'], 4) if p in ('sol-ag', 'sol-ad') else 1 for p in pts if not p.startswith(('ref-', 'metre'))}
json_ = dict(pos=pos, points={p: v for p, v in pts.items() if not p.startswith(('ref-', 'metre'))}, ref={p[4:]: v for p, v in pts.items() if p.startswith('ref-')}, taille=t)
# --- la remorque et ses caisses
Q = json.load(open(D2 + '/lieu-caisses.json')); pq = Q['points']; ton(Image.open(D2 + '/caisses-vide.jpg').convert('RGB')).save(I + 'decors/4x3/village-remorque.webp', quality=84, method=6)
for n in Q['pos']: q = Image.open(f'{D2}/caisses--{n}.png').convert('RGBA'); q.save(f'{I}village/caisse-{n}.webp', quality=86, method=6, alpha_quality=92)
m = lambda a, b: pq[b][0] - pq[a][0]; json_['caisses'] = dict(pos=Q['pos'], points={p: pq[p] for p in ('fond', 'milieu', 'porte', 'bas-g', 'bas-d', 'sol0', 'sol1', 'sol2')}, ref=pq['ref'], sol=round(m('metre2', 'metre3') / m('metre0', 'metre1'), 4), metre=round(pq['haut0'][1] - pq['haut1'][1], 5))
open(F + '/js/village-morceaux.js', 'w', encoding='utf-8', newline='\n').write('/* Places des objets de l’étal, écrites par outils/blender/preparer_village.py : ne pas modifier à la main. */\nwindow.VillageMorceaux = ' + json.dumps(json_) + ';\n')
# --- les cartes
W, H = 1260, 840
def scene(noms, cadre=(.13, .18, .74)):
    d = fond.convert('RGBA')
    for n in noms: x, y = pos[n][0] * 1600, pos[n][1] * 1200; d.alpha_composite(im[n], (round(x), round(y)))
    x, y, l = cadre; w = l * 1600; return d.crop((round(x * 1600), round(y * 1200), round(x * 1600 + w), round(y * 1200 + w * H / W))).resize((W, H), Image.LANCZOS)
def poser(d, nom, cx, bas, t):
    q = Image.open(I + nom).convert('RGBA'); q = q.crop(q.getbbox()); g = min(t * H / q.height, .5 * W / q.width); q = q.resize((round(q.width * g), round(q.height * g)), Image.LANCZOS); px, py = round(cx * W - q.width / 2), round(bas * H - q.height); a = q.getchannel('A')
    o = Image.new('L', (W, H)); p = a.resize((q.width, max(8, round(q.height * .18)))); o.paste(p, (px, py + q.height - round(p.height * .7))); o = o.filter(ImageFilter.GaussianBlur(11)).point(lambda v: round(v * .5)); d.paste(Image.new('RGBA', (W, H), (24, 20, 14, 255)), (0, 0), o); d.alpha_composite(q, (px, py))
def garder(d, nom): d.convert('RGB').resize((420, 280), Image.LANCZOS).save(f'{I}cartes/{nom}.webp', quality=84, method=6)
garder(scene(['auvent', 'presentoir', 'corbeille', 'marmite', 'jardiniere', 'panneau'], (.06, .09, .88)), 'projet-village')
for n, (obj, L) in dict(boulangerie=(['presentoir'], [('icones/d-pain.webp', .60, .60, .20), ('icones/d-pain.webp', .76, .60, .20)]), gouter=(['nappe'], [('icones/d-pain.webp', .38, .60, .20), ('icones/d-miel.webp', .62, .60, .24)]), jus=(['ardoise'], [('icones/d-jus.webp', .36, .60, .30), ('icones/d-jus.webp', .48, .60, .30), ('icones/d-pomme.webp', .64, .60, .16)]),
        piquenique=(['corbeille'], [('icones/d-pain.webp', .30, .60, .20), ('icones/d-fromage.webp', .46, .60, .18)]), cremerie=(['enseigne'], [('icones/d-beurre.webp', .46, .60, .15), ('icones/d-fromage.webp', .66, .60, .18)]), soupe=(['marmite'], [('icones/d-soupe.webp', .50, .60, .19), ('icones/d-soupe.webp', .70, .60, .19)])).items():
    c = {'ardoise': (.30, .22, .66), 'marmite': (.04, .22, .70), 'enseigne': (.20, .08, .74)}.get(obj[0], (.20, .20, .62)); d = scene(obj, c); f = lambda x: (x * .62 + .20 - c[0]) / c[2]
    for nom, x, bas, t in L: poser(d, nom, f(x), (.597 - c[1]) * 1200 / (c[2] * 1600 * H / W), t * .62 / c[2])
    garder(d, 'village-' + n)
garder(scene(['jardiniere', 'enseigne'], (.10, .09, .86)), 'village-etal')
# l'album vivant : la même vue, avant et après
d = Image.open(I + 'decors/4x3/table.webp').convert('RGB'); d = d.resize((W, round(d.height * W / d.width))).crop((0, 0, W, H)).convert('RGBA'); v = Image.open(I + 'decors/4x3/ferme.webp').convert('RGB'); w, h = v.size
def vue(avec):
    q = v.copy().convert('RGBA')
    if avec:
        from re import search
        t = open(F + '/js/amenagement-morceaux.js', encoding='utf-8').read(); g = search(r'"?grange"?:\s*\[([^\]]+)\]', t); gx, gy, gl, gk = [float(z) for z in g[1].split(',')]; b = Image.open(I + 'amenagement/grange-bleu-ete.webp').convert('RGBA').resize((round(gl * w), round(gk * h))); q.alpha_composite(b, (round(gx * w), round(gy * h))); c = (gx + gl / 2, gy + gk / 2)
        vue.c = c
    cx, cy = vue.c; l = .40 * w; x = max(0, min(w - l, cx * w - l / 2)); y = max(0, min(h - l * .75, cy * h - l * .40)); return q.crop((round(x), round(y), round(x + l), round(y + l * .75))).resize((500, 375), Image.LANCZOS)
apres = vue(True); avant = vue(False)
for q, x, y, r in ((avant, 60, 190, 5), (apres, 640, 170, -5)):
    c = Image.new('RGBA', (550, 470), (252, 250, 244, 255)); c.paste(q, (25, 25)); c = c.rotate(r, expand=True, resample=Image.BICUBIC); o = Image.new('RGBA', (W, H)); o.paste((20, 14, 8, 130), (x + 10, y + 18), c.getchannel('A')); d.alpha_composite(o.filter(ImageFilter.GaussianBlur(14))); d.alpha_composite(c, (x, y))
garder(d, 'projet-album')
print({n: os.path.getsize(f'{I}village/{n}.webp') // 1024 for n in pos}, os.path.getsize(I + 'decors/4x3/village.webp') // 1024)
