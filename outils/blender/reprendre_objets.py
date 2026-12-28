"""Remplace quelques découpes de jeu_etable2.py sans refaire toute la scène : image, place et contour dans js/morceaux.js.
Usage : python3 reprendre_objets.py <rendus> <dossier Farm> <scène> <fichier decoupes> <rendu=nom> [...]
Exemple : python3 reprendre_objets.py rendus . poulailler objets-poulailler c-pelle=pelle c-panier0=panier0"""
import sys, os, re, json
import numpy as np
from PIL import Image
S, F, scene, fichier, *noms = sys.argv[1:]
sys.argv = [sys.argv[0], '/nulle-part', '/tmp/prep-vide']; [os.makedirs(f'/tmp/prep-vide/{d}', exist_ok=True) for d in ('js', 'images')]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from preparer_objets import nettoyer, contour      # sans rendus, ce module n'écrit rien dans le jeu
P = json.load(open(f'{S}/decoupes-{fichier}.json'))['pos']; js = f'{F}/js/morceaux.js'; t = open(js).read()
d = t.index(f'\n  {scene}: {{\n'); f = t.index('\n  },\n', d); bloc = t[d:f]
for n in noms:
    rendu, nom = n.split('='); im = nettoyer(Image.open(f'{S}/{rendu}.png')); x, y, l, k = P[rendu]; w, h = im.size
    a = np.asarray(im)[..., 3] > 10; X, Y = np.flatnonzero(a.sum(0) > 1), np.flatnonzero(a.sum(1) > 1); b = (max(0, X[0] - 4), max(0, Y[0] - 4), min(w, X[-1] + 5), min(h, Y[-1] + 5))
    im = im.crop(b); pos = [x + b[0] / w * l, y + b[1] / h * k, (b[2] - b[0]) / w * l, (b[3] - b[1]) / h * k]; im.save(f'{F}/images/{scene}/{nom}.webp', quality=88, method=6)
    ligne = f"    '{nom}': {json.dumps(dict(pos=[round(v, 4) for v in pos], bord=contour(im, pos)))},"; m = re.search(rf"^    '{re.escape(nom)}': .*$", bloc, re.M)
    bloc = bloc.replace(m.group(0), ligne) if m else bloc + '\n' + ligne
    print(nom, im.size, [round(v, 4) for v in pos])
open(js, 'w').write(t[:d] + bloc + t[f:])
