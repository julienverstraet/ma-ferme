"""Le chat et le chien qui mangent : une vraie pose « tête dans la gamelle », tirée de l'image assise de Codex (docs/animaux-realistes/poses).
Le corps est plié par points, la tête est détachée, tournée et posée au bout du cou : elle bouge seule dans le jeu (js/repas.js).
Usage : python3 preparer_repas.py <docs/animaux-realistes> <dossier Farm>
Écrit images/petits/repas-<animal>-<robe>-corps.webp, -tete.webp et repas-<animal>-boue.webp, puis affiche les mesures recopiées dans js/repas.js."""
import sys, os, json
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import betes_communes as bc
S, F = sys.argv[1:3]; bc.regler(S, F)
G, H, W = 1000, 1050, 1200      # l'image assise est agrandie à 1000 × 1000 ; la pose tient dans 1200 × 1050
FIN = .60                       # taille des images écrites

def pelage(robe):
    """La fonction de preparer_petits.py, sans lancer le reste du script."""
    t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'preparer_petits.py')).read(); i = t.index('def pelage('); j = t.index('\nB, J = ', i); d = dict(np=np, cv2=cv2); exec(t[i:j], d); return lambda a: d['pelage'](a, robe)
def charge(n):
    """Image entière, avec la place de l'animal rogné dedans (fraction)."""
    im = Image.open(f'{S}/poses/{n}.webp').convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); return np.asarray(im).copy(), b
def grand(a):
    a = np.asarray(Image.fromarray(a).resize((G, G), Image.LANCZOS)).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; return a
def poly(p, s): m = np.zeros((G, G), np.uint8); cv2.fillPoly(m, [np.array(p, np.int32)], 255); return (cv2.GaussianBlur(m, (0, 0), s).astype(np.float32) / 255)[..., None]
def plier(im, src, dst, pas=10, al=1.3):
    """Déformation rigide par points : pour chaque point d'arrivée, d'où vient-il ?"""
    p, q = np.array(dst, np.float64), np.array(src, np.float64); gy, gx = np.mgrid[0:H + pas:pas, 0:W + pas:pas]; v = np.stack([gx, gy], -1).reshape(-1, 2).astype(np.float64)
    w = 1 / (((v[:, None] - p[None]) ** 2).sum(2) + 1e-6) ** al; ws = w.sum(1, keepdims=True); ps, qs = w @ p / ws, w @ q / ws; ph, qh = p[None] - ps[:, None], q[None] - qs[:, None]
    a = (w[..., None] * (ph * qh)).sum((1, 2)); b = (w * (ph[..., 0] * qh[..., 1] - ph[..., 1] * qh[..., 0])).sum(1); n = np.hypot(a, b) + 1e-9; c, s = a / n, b / n; u = v - ps
    r = (np.stack([c * u[:, 0] - s * u[:, 1], s * u[:, 0] + c * u[:, 1]], 1) + qs).reshape(gy.shape + (2,)).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); f = cv2.remap(r, xx / pas, yy / pas, cv2.INTER_LINEAR); return cv2.remap(im, f[..., 0], f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
def tourner(im, pivot, arrivee, angle, ky=1):
    t = np.radians(angle); A = np.array([[np.cos(t), -np.sin(t) * ky], [np.sin(t), np.cos(t) * ky]]); b = np.array(arrivee) - A @ np.array(pivot); return cv2.warpAffine(im, np.float32(np.c_[A, b]), (W, H), flags=cv2.INTER_LINEAR)
def paupiere(a, cx, cy, rx, ry, angle, dy, trait):
    """Ferme un œil : le poil du dessous le couvre, un trait courbe dessine les cils."""
    m = np.zeros((G, G), np.uint8); cv2.ellipse(m, (cx, cy), (rx, ry), angle, 0, 360, 255, -1); m = (cv2.GaussianBlur(m, (0, 0), 2.5).astype(np.float32) / 255)[..., None]; a = a * (1 - m) + np.roll(a, dy, 0) * m
    l = np.zeros((G, G), np.uint8); cv2.ellipse(l, (cx, cy - int(ry * .25)), (int(rx * .95), int(ry * .75)), angle, 12, 168, 255, 3, cv2.LINE_AA); l = (cv2.GaussianBlur(l, (0, 0), 1.1).astype(np.float32) / 255 * .75)[..., None]
    a[..., :3] = a[..., :3] * (1 - l) + np.array(trait, np.float32) * l; return a
def dos(p):
    """La ligne du dos et de la nuque, avec un bord de poils."""
    x = np.arange(W); y = cv2.GaussianBlur(np.interp(x, *zip(*p))[None].astype(np.float32), (0, 0), 22)[0]; return np.clip((np.arange(H)[:, None] - (y + 1.8 * np.sin(x * .9) + 1.2 * np.sin(x * .37 + 1))[None]) / 7 + .5, 0, 1).astype(np.float32)[..., None]

CHAT = dict(yeux=[(613, 200, 31, 21, -8, 40), (714, 183, 25, 22, -14, 42)], trait=(70, 32, 14),
    tete=[(470, 0), (800, 0), (815, 285), (752, 300), (700, 322), (640, 326), (575, 314), (530, 296), (494, 276), (470, 150)], flou=9,
    sans=[(400, 0), (860, 0), (860, 300), (740, 322), (640, 334), (560, 322), (505, 310), (470, 325), (440, 300)],
    points=[((230, 900), (230, 900)), ((330, 970), (330, 970)), ((420, 970), (420, 970)), ((520, 950), (520, 950)), ((620, 920), (620, 920)), ((600, 895), (602, 896)), ((240, 700), (240, 715)), ((300, 560), (320, 590)), ((300, 780), (300, 790)), ((430, 680), (440, 720)), ((440, 860), (440, 865)), ((400, 430), (445, 525)), ((455, 358), (540, 525)), ((500, 312), (630, 565)), ((600, 340), (700, 665)), ((745, 325), (785, 745)), ((765, 430), (780, 800)), ((560, 500), (615, 680)), ((700, 560), (720, 810)), ((560, 660), (585, 770)), ((660, 680), (672, 815))]
    + [((x, y), (x + 14, y + 4)) for x, y in ((575, 865), (640, 860), (610, 850), (660, 870), (705, 865), (685, 840), (700, 890))],
    dos=[(0, 560), (330, 560), (395, 512), (440, 494), (490, 500), (560, 526), (640, 560), (720, 600), (790, 660), (900, 700), (1200, 720)],
    pose=dict(pivot=(640, 300), arrivee=(790, 835), angle=20, ky=.90), cadre=(195, 475, 1005, 1015), cou=(740, 700), museau=(852, 850), sol=930)
CHIEN = dict(yeux=[(734, 182, 27, 17, 4, 30)], trait=(50, 30, 18),
    tete=[(560, 0), (1000, 0), (1000, 290), (800, 287), (790, 300), (740, 318), (690, 312), (640, 300), (585, 296), (560, 280)], flou=8,
    sans=[(500, 0), (1000, 0), (1000, 290), (800, 287), (720, 300), (660, 292), (600, 285), (560, 285), (530, 270)],
    points=[((60, 850), (60, 850)), ((180, 810), (180, 810)), ((285, 800), (285, 800)), ((290, 720), (290, 720)), ((330, 620), (335, 640)), ((420, 480), (440, 545)), ((520, 360), (560, 515)), ((560, 325), (625, 540)), ((590, 292), (680, 585)), ((690, 300), (760, 640)), ((790, 330), (815, 715)), ((795, 480), (795, 775)), ((740, 590), (740, 800)), ((640, 560), (655, 715)), ((560, 560), (575, 655)), ((500, 680), (500, 700)), ((420, 650), (425, 670)), ((330, 860), (330, 860)), ((560, 890), (560, 890)), ((480, 870), (480, 870)), ((640, 700), (662, 795)), ((730, 700), (748, 800))]
    + [((x, y), (x + 22, y)) for x, y in ((650, 870), (690, 890), (735, 890), (665, 840), (750, 850), (790, 865), (810, 850), (735, 815))],
    dos=[(0, 700), (300, 640), (380, 600), (440, 568), (500, 554), (570, 552), (640, 560), (720, 585), (780, 610), (860, 690), (1200, 760)],
    pose=dict(pivot=(680, 280), arrivee=(790, 690), angle=56), cadre=(45, 470, 1055, 930), cou=(745, 655), museau=(918, 815), sol=890)

def corps(a, o): S_, D = zip(*o['points']); return plier(a * (1 - poly(o['sans'], o['flou'])), S_, D) * dos(o['dos'])
def ecrire(a, o, nom):
    x0, y0, x1, y1 = o['cadre']; a = a[y0:y1, x0:x1]; a = cv2.resize(a, None, fx=FIN, fy=FIN, interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3)
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{F}/images/petits/repas-{nom}.webp', quality=86, method=5)
def animal(nom, o, robes, place, graine):
    a, b = next(iter(robes.values())); H0, L0 = a.shape[:2]; q, place['c'] = bc.cadre(a[b[1]:b[3], b[0]:b[2]]); g, t = place['c'][:2]
    m = np.asarray(bc.boue(q, place, graine, True)); plein = np.zeros_like(a); plein[b[1]:b[3], b[0]:b[2]] = m[t:t + b[3] - b[1], g:g + b[2] - b[0]]; ecrire(corps(grand(plein), o), o, f'{nom}-boue')
    for r, (im, _) in robes.items():
        x = grand(im)
        for e in o['yeux']: x = paupiere(x, *e, o['trait'])
        ecrire(corps(x, o), o, f'{nom}-{r}-corps'); ecrire(tourner(x * poly(o['tete'], 5), **o['pose']), o, f'{nom}-{r}-tete')
    # Mesures dans le décor 4:3, l'animal étant à sa place assise.
    e = place['l'] / (b[2] - b[0]) * L0 / G; ox = place['x'] - place['l'] / 2 - b[0] / L0 * G * e; oy = place['y'] - b[3] / H0 * G * e * 4 / 3; pt = lambda x, y: [round(ox + x * e, 4), round(oy + y * e * 4 / 3, 4)]
    x0, y0, x1, y1 = o['cadre']; print(nom, json.dumps(dict(pos=[*pt(x0, y0), round((x1 - x0) * e, 4), round((y1 - y0) * e * 4 / 3, 4)], cou=[round((o['cou'][0] - x0) / (x1 - x0), 3), round((o['cou'][1] - y0) / (y1 - y0), 3)], museau=pt(*o['museau']), sol=round((o['sol'] - y0) / (y1 - y0), 3))))

a, b = charge('chat'); animal('chat', CHAT, {r: (pelage(r)(a), b) for r in ('roux', 'gris', 'noir', 'brun')}, dict(l=.19, x=.49, y=.745, boue=(.06, .36, .72, .86)), 31)
animal('niche', CHIEN, {r: charge(f'chien-{r}') for r in ('noir', 'brun', 'fauve')}, dict(l=.29, x=.45, y=.765, boue=(.10, .40, .72, .96)), 41)
