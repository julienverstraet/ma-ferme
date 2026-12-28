"""Images des devinettes : images/icones/loup.png, tiré du chien assis de Codex (docs/animaux-realistes/poses/chien-fauve.webp), cane.png et caneton.png.
Usage : python3 preparer_devinettes.py <docs/animaux-realistes> <dossier Farm>. Pelage gris au dos sombre, oreilles droites, ni collier ni liste blanche."""
import sys, cv2, numpy as np
from PIL import Image
K, HAUT = 4, 24      # travail quatre fois plus grand, avec de la place au-dessus pour les oreilles
R = np.random.default_rng(4); P = lambda *q: (np.array(q, np.float32) + (0, HAUT)) * K
a = Image.open(f'{sys.argv[1]}/poses/chien-fauve.webp').convert('RGBA'); w, h = a.size
f = Image.new('RGBA', (w, h + HAUT)); f.paste(a, (0, HAUT)); im = np.asarray(f.resize((w * K, (h + HAUT) * K), Image.LANCZOS)).astype(np.float32); H, W = im.shape[:2]; y, x = np.mgrid[:H, :W].astype(np.float32); X, Y = x / K, y / K - HAUT
c, t = im[..., :3], im[..., 3] / 255
def flou(m, s): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s * K)
def forme(pts, s=.8): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [pts.astype(np.int32)], 255); return flou(m, s) / 255
def courbe(*pts):      # contour lisse passant par les points
    p = np.array(pts, np.float32); s = []
    for i in range(len(p) - 1):
        a0, b, d, e = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for u in np.linspace(0, 1, 10, endpoint=False): s.append(.5 * (2 * b + (d - a0) * u + (2 * a0 - 5 * b + 4 * d - e) * u ** 2 + (3 * b - a0 - 3 * d + e) * u ** 3))
    return P(*s, p[-1])
def poils(im, zone, n, sens, L, tons, ep=1, force=.6):
    """Des poils courts, tirés au hasard dans une zone ; sens(x, y) donne leur direction en degrés."""
    ys, xs = np.nonzero(zone > .5); toile = im.copy()
    for i in R.integers(0, len(xs), n):
        q, r = float(xs[i]), float(ys[i]); an = np.radians(sens(q / K, r / K - HAUT) + R.normal(0, 9)); l = L * K * R.uniform(.6, 1.2); g = tons[R.integers(len(tons))]
        cv2.line(toile, (int(q), int(r)), (int(q + np.cos(an) * l), int(r + np.sin(an) * l)), [float(v) for v in g], ep, cv2.LINE_AA)
    return im * (1 - force) + toile * force
# 1. Du fauve au gris : la lumière de chaque poil est gardée.
lum = c @ np.array((.30, .59, .11), np.float32); fauve = np.clip((c.max(2) - c.min(2) - 38) / 40, 0, 1); rouge = np.clip((c[..., 0] - 1.75 * c[..., 1] - 6) / 30, 0, 1); sombre = np.clip((95 - lum) / 45, 0, 1)
gris = lum[..., None] * np.array((.80, .77, .735), np.float32); blanc = lum[..., None] * np.array((.94, .905, .85), np.float32)
g = flou(fauve, .5)[..., None]; q = blanc * (1 - g) + gris * g
# 2. Le manteau sombre : dos, nuque, dessus de la queue et son bout.
bord = flou(t, 14); dos = np.clip((.97 - bord) / .36, 0, 1) * (X < 235) * (Y > 95) * np.clip((215 - X - (Y - 100) * .55 + 40) / 30, 0, 1)
queue = flou((Y > 240) * np.clip((62 - X) / 12, 0, 1), 3)[..., None]; q = q * (1 - queue) + gris * .78 * queue; bout = np.clip((60 - X) / 46, 0, 1) * (Y > 240); q *= ((1 - .62 * flou(np.clip(dos, 0, 1), 4)) * (1 - .62 * flou(bout, 3)))[..., None]
# 3. Le collier disparaît sous le poil du cou.
col = forme(courbe((201, 97), (206, 99), (216, 108), (232, 117), (250, 123), (262, 122), (260, 130), (246, 133), (226, 129), (210, 121), (201, 110), (201, 97)), 1.2); col = np.clip(col * 1.3, 0, 1)[..., None]
fond = np.array((176, 168, 156), np.float32) * (1 - .34 * np.clip((222 - X) / 24, 0, 1))[..., None]; q = q * (1 - col) + fond * col
q = poils(q, col[..., 0] * t, 1500, lambda u, v: 62 + (u - 230) * .5, 7, [(206, 198, 186), (150, 142, 131), (184, 176, 164), (122, 115, 106)], 2, .62)
# 4. Le front : la liste blanche devient grise, le chanfrein reste clair.
liste = forme(courbe((247, 38), (256, 39), (268, 48), (277, 62), (283, 68), (281, 78), (274, 74), (266, 60), (256, 46), (247, 38)), 1.6)[..., None]; q = q * (1 - liste * .62) + np.array((120, 113, 104), np.float32) * liste * .62
nez = forme(courbe((272, 66), (283, 66), (296, 73), (292, 80), (280, 80), (272, 66)), 2.5)[..., None]; q *= 1 - .24 * nez
front = forme(courbe((228, 52), (240, 40), (262, 40), (276, 52), (282, 64), (268, 62), (254, 58), (238, 62), (228, 52)), 3)[..., None]; q *= 1 - .34 * front
q = poils(q, np.maximum(liste, front)[..., 0] * t, 900, lambda u, v: 205 - (u - 240) * .6, 5, [(150, 142, 132), (92, 86, 80), (176, 168, 156), (70, 66, 62)], 1, .5)
# Joue et sourcil clairs : le masque du loup.
for pts, k in ((courbe((226, 92), (240, 84), (262, 84), (270, 90), (256, 99), (238, 103), (226, 92)), .42), (courbe((252, 57), (258, 53), (264, 56), (262, 59), (254, 60), (252, 57)), .55)): m = forme(pts, 2.2)[..., None] * k; q = q * (1 - m) + np.array((214, 206, 193), np.float32) * m
# L'œil d'ambre et la truffe gardent leurs couleurs.
oeil = forme(P((250, 63), (256, 59), (262, 60), (264, 64), (258, 69), (251, 66)), .5)[..., None]; ambre = np.clip(c * np.array((1.18, 1.08, .72), np.float32) + (10, 6, 0), 0, 255); q = q * (1 - oeil) + ambre * oeil
# 5. Les oreilles pliées sont remplacées par deux oreilles droites.
efface = np.clip(1 - forme(P((196, -24), (285, -24), (285, 26), (271, 41), (258, 40), (243, 40), (236, 38), (222, 47), (207, 47), (199, 42), (196, 20)), .5) * 1.0, 0, 1); t = t * efface
def oreille(q, t, dehors, dedans, sens):
    m = forme(dehors, .45); base = np.array((112, 105, 97), np.float32) * (1 - .35 * np.clip((30 - Y) / 45, 0, 1))[..., None]; q = q * (1 - m[..., None]) + base * m[..., None]; t = np.maximum(t, m)
    q = poils(q, m, 1500, sens, 6, [(142, 134, 124), (84, 78, 72), (120, 112, 103), (60, 56, 53)], 2, .6)
    d = forme(dedans, 1.1)[..., None] * m[..., None]; q = q * (1 - d) + (np.array((150, 128, 116), np.float32) * (1 - .45 * np.clip((Y - 12) / 34, 0, 1))[..., None]) * d
    return poils(q, d[..., 0], 420, sens, 9, [(206, 197, 184), (178, 167, 154), (120, 104, 95)], 2, .6), t
q, t = oreille(q, t, courbe((233, 45), (238, 32), (248, 17), (260, 6), (264, 5), (269, 15), (272, 30), (273, 46), (262, 50), (246, 49), (233, 45)), courbe((262, 42), (260, 28), (263, 14), (268, 26), (270, 42), (262, 42)), lambda u, v: -72)
q, t = oreille(q, t, courbe((197, 57), (195, 40), (197, 21), (202, 5), (206, 1), (212, 4), (225, 17), (236, 31), (243, 44), (233, 55), (214, 63), (197, 57)), courbe((205, 50), (203, 34), (207, 13), (219, 24), (229, 38), (229, 47), (216, 55), (205, 50)), lambda u, v: -98 + (u - 205) * .9)
# Le poil recouvre le pied des oreilles.
pied = forme(courbe((199, 52), (212, 58), (230, 52), (240, 42), (256, 43), (270, 42), (270, 50), (252, 52), (236, 58), (216, 68), (199, 62), (199, 52)), 1)
q = poils(q, pied * t, 1100, lambda u, v: -115 + (u - 200) * .5, 8, [(134, 126, 116), (96, 90, 83), (160, 152, 141)], 2, .7)
s = np.dstack([q.clip(0, 255), t * 255]).astype(np.uint8); s = Image.fromarray(s); b = s.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); s = s.crop(b)
k = 244 / max(s.size); s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS); o = Image.new('RGBA', (256, 256)); o.paste(s, ((256 - s.width) // 2, 250 - s.height)); o.save(f'{sys.argv[2]}/images/icones/loup.png', optimize=True); print('loup.png')
for n in ('cane', 'caneton'):
    s = Image.open(f'{sys.argv[1]}/poses/{n}.webp').convert('RGBA'); s = s.crop(s.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); k = 244 / max(s.size); s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    o = Image.new('RGBA', (256, 256)); o.paste(s, ((256 - s.width) // 2, 250 - s.height)); o.save(f'{sys.argv[2]}/images/icones/{n}.png', optimize=True); print(f'{n}.png')
