"""Efface les petits carrés noirs laissés au croisement de deux poutres (faces confondues au rendu) : on y recopie le bois d'à côté.
À relancer après un nouveau rendu du hangar, de la mécanique ou des oies : python3 outils/blender/effacer_carres.py"""
import pathlib, sys
import cv2, numpy as np
D = pathlib.Path(__file__).resolve().parents[2] / 'images/decors/4x3'
for nom in sys.argv[1:] or ['hangar', 'mecanique', 'oies', 'oies-automne', 'oies-hiver', 'oies-printemps']:
    p = D / f'{nom}.webp'
    if not p.exists(): continue
    im = cv2.imread(str(p)); H, W = im.shape[:2]; noir = (im.max(2) < 14).astype(np.uint8); n, _, st, _ = cv2.connectedComponentsWithStats(noir); faits = 0
    for x, y, w, h, a in st[1:]:
        if not (16 <= w <= 48 and 16 <= h <= 48 and .7 < w / h < 1.4 and a > .8 * w * h): continue
        x0, y0, x1, y1 = max(0, x - 3), max(0, y - 3), min(W, x + w + 3), min(H, y + h + 3); l = x1 - x0
        # le bois voisin, sur la même poutre : le côté dont la couleur ressemble le plus au poteau d'en dessous (ni neige, ni herbe)
        voisins = [(xs, im[y0:y1, xs:xs + l]) for xs in (x0 - l - 4, x1 + 4) if xs >= 0 and xs + l <= W]
        poteau = im[min(H - 1, y1 + 4):y1 + 24, x0 + 4:x1 - 4].reshape(-1, 3).mean(0)
        xs, bois = min(voisins, key=lambda v: float(np.abs(v[1].reshape(-1, 3).mean(0) - poteau).sum() + v[1].std()))
        masque = np.zeros((y1 - y0, l), np.float32); masque[2:-2 if y1 < H else None, 2:-2] = 1; masque = cv2.GaussianBlur(masque, (3, 3), 0)[..., None]
        im[y0:y1, x0:x1] = (im[y0:y1, x0:x1] * (1 - masque) + bois[:, ::-1] * masque).astype(np.uint8); faits += 1
    if faits: cv2.imwrite(str(p), im, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(nom, faits)
