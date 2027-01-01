"""Le chien et le chat debout, de profil, en morceaux : tirés des mêmes images assises de Codex (docs/animaux-realistes/poses), pour que le pelage reste celui que l'enfant a choisi.
Le tronc est déplié par points ; la tête, la queue et les segments de pattes sont découpés avec un bord doux. js/debout.js les assemble et les articule.
Usage : python3 preparer_debout.py <docs/animaux-realistes> <dossier Farm>
Écrit images/petits/debout-<animal>-<robe>.webp (une planche par pelage) et js/debout-donnees.js (place de chaque morceau et de ses articulations)."""
import sys, os, json
import cv2, numpy as np
from PIL import Image
S, F = sys.argv[1:3]; ICI = os.path.dirname(os.path.abspath(__file__)); W, H, FIN = 900, 760, .62
def pelage(robe):
    t = open(os.path.join(ICI, 'preparer_petits.py')).read(); i = t.index('def pelage('); j = t.index('\nB, J = ', i); d = dict(np=np, cv2=cv2); exec(t[i:j], d); return lambda a: d['pelage'](a, robe)
def source(a, e, ou, b=None):
    """L'animal assis, agrandi, sa boîte posée en « ou » : tous les points ci-dessous sont dans ce repère. Couleurs prémultipliées."""
    im = Image.fromarray(a); b = b or im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); im = im.crop(b); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS)
    f = Image.new('RGBA', (W, H)); f.paste(im, ou); x = np.asarray(f).astype(np.float32).copy(); x[..., :3] *= x[..., 3:] / 255; return x
def masque(p, s): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(p, np.int32)], 255, cv2.LINE_AA); return (cv2.GaussianBlur(m, (0, 0), s).astype(np.float32) / 255)[..., None]
def plier(im, src, dst, pas=6, al=1.4):
    p, q = np.array(dst, np.float64), np.array(src, np.float64); gy, gx = np.mgrid[0:H + pas:pas, 0:W + pas:pas]; v = np.stack([gx, gy], -1).reshape(-1, 2).astype(np.float64)
    w = 1 / (((v[:, None] - p[None]) ** 2).sum(2) + 1e-6) ** al; ws = w.sum(1, keepdims=True); ps, qs = w @ p / ws, w @ q / ws; ph, qh = p[None] - ps[:, None], q[None] - qs[:, None]
    # similitude locale : le pelage tourne et grandit, sans s'écraser
    mu = (w * (ph ** 2).sum(2)).sum(1) + 1e-9; a = (w[..., None] * (ph * qh)).sum((1, 2)) / mu; b = (w * (ph[..., 0] * qh[..., 1] - ph[..., 1] * qh[..., 0])).sum(1) / mu; u = v - ps
    r = (np.stack([a * u[:, 0] - b * u[:, 1], b * u[:, 0] + a * u[:, 1]], 1) + qs).reshape(gy.shape + (2,)).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); f = cv2.remap(r, xx / pas, yy / pas, cv2.INTER_LINEAR); return cv2.remap(im, f[..., 0], f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
def bord(a, p, s=7):
    """Silhouette d'arrivée du tronc, avec un bord irrégulier comme des poils."""
    m = np.zeros((H, W), np.uint8); q = np.array(p, np.float64); n = len(q); t = np.linspace(0, n, 400, endpoint=False); k = np.floor(t).astype(int); u = (t - k)[:, None]; P = [q[(k + d) % n] for d in (-1, 0, 1, 2)]
    c = .5 * (2 * P[1] + (P[2] - P[0]) * u + (2 * P[0] - 5 * P[1] + 4 * P[2] - P[3]) * u ** 2 + (3 * P[1] - P[0] - 3 * P[2] + P[3]) * u ** 3); g = cv2.GaussianBlur(np.random.RandomState(7).randn(1, 400), (0, 0), 1.1)[0] * 5; d = np.roll(c, -1, 0) - np.roll(c, 1, 0); d /= np.hypot(*d.T)[:, None] + 1e-6; c += np.stack([d[:, 1], -d[:, 0]], 1) * g[:, None]
    cv2.fillPoly(m, [c.astype(np.int32)], 255, cv2.LINE_AA); return a * (cv2.GaussianBlur(m, (0, 0), 2.2).astype(np.float32) / 255)[..., None]

# Chaque morceau : contour dans l'image assise, flou du bord, et les deux articulations (a, b).
CHIEN = dict(e=1.973, ou=(57, 97), points=[((222, 600), (238, 335)), ((240, 530), (262, 285)), ((275, 470), (320, 262)), ((330, 408), (420, 258)), ((380, 348), (520, 250)), ((408, 303), (600, 222)), ((470, 320), (660, 262)), ((568, 335), (742, 322)), ((566, 410), (712, 392)), ((530, 468), (655, 438)), ((480, 480), (590, 436)), ((425, 490), (510, 424)), ((380, 515), (430, 408)), ((330, 540), (350, 398)), ((300, 600), (290, 400)), ((260, 640), (252, 392))],
    tronc=[(212, 640), (215, 560), (240, 490), (330, 395), (398, 314), (440, 322), (500, 338), (580, 336), (580, 430), (530, 490), (470, 500), (415, 505), (385, 540), (345, 640), (290, 660)], fin=[(244, 340), (262, 290), (330, 262), (430, 260), (520, 250), (596, 224), (640, 206), (700, 232), (738, 310), (716, 388), (660, 434), (590, 436), (500, 420), (420, 400), (340, 398), (270, 402)],
    morceaux=dict(tete=([(405, 60), (600, 60), (640, 215), (632, 262), (570, 268), (556, 300), (530, 330), (480, 322), (430, 300), (400, 282)], 3, (470, 300), (590, 235)), machoire=([(530, 251), (612, 251), (606, 263), (560, 266), (528, 262)], 1.5, (532, 252), (610, 252)),
        queue=([(50, 590), (120, 592), (232, 585), (236, 668), (120, 678), (50, 670)], 4, (222, 628), (66, 642)), cuisse=([(222, 575), (262, 520), (320, 504), (364, 522), (380, 556), (350, 606), (300, 650), (240, 655)], 7, (262, 602), (362, 552)),
        bras=([(385, 400), (450, 395), (480, 455), (482, 530), (440, 530), (405, 495)], 8, (432, 415), (446, 512)), avant=([(405, 478), (486, 478), (488, 560), (484, 612), (452, 622), (432, 560)], 5, (446, 492), (468, 606)), pied=([(448, 585), (486, 580), (494, 630), (538, 668), (540, 696), (478, 698), (456, 650)], 3, (468, 600), (492, 684))))
CHAT = dict(e=1.581, ou=(35, 96), points=[((45, 590), (200, 352)), ((52, 510), (222, 300)), ((75, 440), (290, 272)), ((110, 385), (370, 268)), ((150, 340), (450, 268)), ((188, 305), (530, 258)), ((260, 300), (600, 282)), ((372, 320), (668, 330)), ((366, 400), (640, 392)), ((330, 465), (590, 425)), ((262, 480), (530, 424)), ((205, 490), (460, 420)), ((185, 530), (390, 418)), ((190, 590), (300, 414)), ((130, 600), (240, 408))],
    tronc=[(36, 640), (40, 520), (60, 440), (130, 335), (190, 285), (230, 285), (380, 285), (385, 400), (345, 490), (280, 500), (215, 500), (205, 560), (205, 610), (130, 615), (70, 605)], fin=[(206, 352), (222, 304), (290, 274), (370, 269), (450, 268), (520, 256), (580, 244), (640, 276), (664, 336), (640, 392), (590, 424), (520, 422), (440, 416), (360, 416), (290, 418), (228, 404)],
    morceaux=dict(tete=([(180, 60), (400, 60), (395, 245), (372, 280), (330, 293), (280, 292), (230, 285), (190, 262)], 3, (250, 262), (350, 250)), queue=([(34, 600), (60, 596), (130, 625), (230, 632), (300, 638), (296, 680), (210, 702), (90, 690), (40, 655)], 2.5, (56, 628), (280, 660)),
        cuisse=([(48, 560), (70, 480), (130, 445), (185, 455), (212, 500), (210, 560), (170, 608), (90, 606)], 9, (95, 570), (190, 500)), bras=([(150, 360), (225, 350), (275, 420), (285, 500), (235, 500), (190, 440)], 9, (205, 385), (248, 482)),
        avant=([(208, 455), (275, 455), (282, 540), (280, 610), (240, 612), (222, 540)], 5, (244, 470), (262, 596)), pied=([(236, 580), (280, 578), (296, 604), (300, 636), (286, 646), (246, 640), (238, 615)], 2.5, (260, 585), (278, 638))))

def planche(a, o, nom, b=None, places=None):
    x = source(a, o['e'], o['ou'], b); L = {}
    t = bord(plier(x * masque(o['tronc'], 4), *zip(*o['points'])), o['fin']); L['tronc'] = (t, (300, 325), (590, 325))
    for n, (p, s, a1, b1) in o['morceaux'].items(): L[n] = (x * masque(p, s), a1, b1)
    P, pos, boites, xx, yy, haut = Image.new('RGBA', (1024, 512)), {}, {}, 2, 2, 0
    for n, (im, a1, b1) in sorted(L.items()):
        ys, xs = np.where(im[..., 3] > 3) if not places else (0, 0); x0, y0, x1, y1 = boites[n] = places[n] if places else (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); c = cv2.resize(im[y0:y1, x0:x1], None, fx=FIN, fy=FIN, interpolation=cv2.INTER_AREA); c[..., :3] /= np.maximum(c[..., 3:] / 255, 1e-3); q = Image.fromarray(c.clip(0, 255).astype(np.uint8))
        if xx + q.width > 1022: xx, yy, haut = 2, yy + haut + 3, 0
        P.paste(q, (xx, yy)); pos[n] = [xx, yy, q.width, q.height] + [round(float(v) * FIN, 1) for v in (a1[0] - x0, a1[1] - y0, b1[0] - x0, b1[1] - y0)]; xx += q.width + 3; haut = max(haut, q.height)
    P = P.crop((0, 0, 1024, yy + haut + 2)); P.save(f'{F}/images/petits/debout-{nom}.webp', quality=88, method=6); return pos, boites
ouvrir = lambda n: np.asarray(Image.open(f'{S}/poses/{n}.webp').convert('RGBA')).copy(); bbox = lambda a: Image.fromarray(a).getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()
def sale(a, place, graine):
    """La boue, à la même place que sur l'animal assis (preparer_petits.py)."""
    sys.path.insert(0, ICI); import betes_communes as bc; bc.regler(S, F); b = bbox(a); q, place['c'] = bc.cadre(a[b[1]:b[3], b[0]:b[2]]); g, t = place['c'][:2]
    m = np.asarray(bc.boue(q, place, graine, True)); x = np.zeros_like(a); x[b[1]:b[3], b[0]:b[2]] = m[t:t + b[3] - b[1], g:g + b[2] - b[0]]; return x
def animal(q):
    """Une planche ; la première de chaque animal fixe la place des morceaux, pour que tous les pelages partagent les mêmes mesures."""
    nom, robe, places = q; o = CHIEN if nom == 'niche' else CHAT; a = ouvrir(f'chien-{robe if robe != "boue" else "noir"}' if nom == 'niche' else 'chat'); b = bbox(a)
    if robe == 'boue': a = sale(a, dict(l=.29, x=.45, y=.765, boue=(.10, .40, .72, .96)) if nom == 'niche' else dict(l=.19, x=.49, y=.745, boue=(.06, .36, .72, .86)), 41 if nom == 'niche' else 31)
    elif nom == 'chat': a = pelage(robe)(a)
    return planche(a, o, f'{nom}-{robe}', b, places)
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(3) as T:
        (n0, b0), (c0, b1) = T.map(animal, [('niche', 'noir', None), ('chat', 'roux', None)]); T.map(animal, [('niche', r, b0) for r in ('brun', 'fauve', 'boue')] + [('chat', r, b1) for r in ('gris', 'noir', 'brun', 'boue')])
    open(f'{F}/js/debout-donnees.js', 'w').write("/* Fichier écrit par outils/blender/preparer_debout.py : morceaux du chien et du chat debout [x, y, largeur, hauteur, articulation a, articulation b]. Ne pas le modifier à la main. */\nwindow.DeboutDonnees = " + json.dumps(dict(echelle=FIN, niche=n0, chat=c0), separators=(',', ':')) + ';\n')
