"""Fonctions communes à preparer_petits.py et preparer_grands.py : une image d'animal détourée -> image, ombre, boue et place dans le décor 4:3.
Avant de s'en servir : regler(<docs/animaux-realistes>, <dossier Farm>)."""
import io, os, base64
import cv2, numpy as np
from PIL import Image
S = F = None
def regler(source, ferme):
    global S, F; S, F = source, ferme
MARGE = (.10, .16, .10, .07)      # gauche, haut, droite, bas : la place des mouvements et de l'ombre
def rogne(src):
    im = Image.open(os.path.join(S, f'{src}.webp')).convert('RGBA'); a = np.asarray(im).copy(); b = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); return a[b[1]:b[3], b[0]:b[2]]
def cadre(a, m=MARGE):
    h, l = a.shape[:2]; g, t, d, b = round(m[0] * l), round(m[1] * h), round(m[2] * l), round(m[3] * h); q = np.zeros((h + t + b, l + g + d, 4), np.uint8); q[t:t + h, g:g + l] = a; return q, (g, t, l, h)
def place(q, o):
    """Du dessin vers le décor 4:3 : position du cadre entier, et conversion d'un point de l'animal."""
    H, W = q.shape[:2]; g, t, l, h = o['c']; e = o['l'] / l; x0 = o['x'] - o['l'] / 2; y0 = o['y'] - h * e * 4 / 3
    pos = [x0 - g * e, y0 - t * e * 4 / 3, W * e, H * e * 4 / 3]; return [round(v, 4) for v in pos], lambda p: [round(x0 + p[0] * o['l'], 4), round(y0 + p[1] * h * e * 4 / 3, 4)]
def couper(q, o):
    """La queue (tracé « coupe ») découpée à part, posée derrière le corps : elle bouge sans entraîner la patte. Rend (corps, queue)."""
    g, t, l, h = o['c']; z = np.zeros(q.shape[:2], np.uint8); cv2.fillPoly(z, [np.array([(g + u * l, t + v * h) for u, v in o['coupe']], np.int32)], 255)
    queue, corps = q.copy(), q.copy(); queue[..., 3] = np.minimum(q[..., 3], cv2.GaussianBlur(cv2.dilate(z, np.ones((7, 7), np.uint8)), (0, 0), 1)); corps[..., 3] = np.minimum(q[..., 3], 255 - cv2.GaussianBlur(z, (0, 0), .8)); return corps, queue
def ombre(q, o):
    """Une ombre douce sous le ventre, plus foncée sous chaque patte."""
    H, W = q.shape[:2]; g, t, l, h = o['c']; al = q[..., 3].astype(np.float32) / 255; bas = t + h; m = np.zeros((H, W), np.float32)
    cv2.ellipse(m, (int(g + l * .47), int(bas - h * .035)), (int(l * .47), int(h * .055)), 0, 0, 360, .42, -1); m = cv2.GaussianBlur(m, (0, 0), h * .030)
    p = np.zeros((H, W), np.float32); z = al[int(bas - h * .10):bas].max(0) > .5; k = int(h * .05); lignes = [np.flatnonzero(al[:, x] > .5) for x in range(W)]
    for x in np.flatnonzero(z): y = lignes[x][-1]; p[max(0, y - k // 2):min(H, y + k // 2 + 2), x] = .75
    m = np.maximum(m, cv2.GaussianBlur(p, (0, 0), h * .012)); m[-3:] *= .4; m[:, :3] = 0; m[:, -3:] = 0
    im = np.zeros((H, W, 4), np.uint8); im[..., :3] = (22, 15, 8); im[..., 3] = (np.clip(m, 0, 1) * 200).astype(np.uint8); return Image.fromarray(im)
def boue(q, o, graine, chat=False):
    H, W = q.shape[:2]; g, t, l, h = o['c']; x0, y0, x1, y1 = o['boue']; al = q[..., 3].astype(np.float32) / 255; R = np.random.default_rng(graine)
    bruit = lambda s: (lambda b: (b - b.mean()) / b.std())(cv2.GaussianBlur(R.standard_normal((H, W)).astype(np.float32), (0, 0), s * l))
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); u, v = (x - g) / l, (y - t) / h; bord = lambda a, b, c, d=.06: np.clip((a - b) / d, 0, 1) * np.clip((c - a) / .06, 0, 1)
    f = bruit(.055) + .45 * bruit(.014) + .16 * bruit(.005) - 1.6 * (1 - np.clip((v - y0 + .06) / .24, 0, 1)); m = np.clip((f - (.55 if chat else .30)) / .28, 0, 1) * bord(u, x0, x1) * (v < y1) * cv2.erode(al, np.ones((3, 3)))
    gr = np.clip(.5 + .16 * bruit(.012) + .22 * bruit(.004), 0, 1)[..., None]; c = (1 - gr) * np.array((62, 38, 18)) + gr * np.array((128, 88, 50)); lum = q[..., :3].mean(2, keepdims=True) / 255; c = c * (.72 + .45 * lum)
    im = np.zeros((H, W, 4), np.uint8); im[..., :3] = c.clip(0, 255); im[..., 3] = (m * (225 if not chat else 205)).astype(np.uint8); return Image.fromarray(im)
def data(im, q=86):
    t = io.BytesIO(); im.save(t, 'WEBP', quality=q, method=5); return 'data:image/webp;base64,' + base64.b64encode(t.getvalue()).decode()
def icone(a, nom):
    im = Image.fromarray(a); im.thumbnail((244, 244), Image.LANCZOS); f = Image.new('RGBA', (256, 256)); f.paste(im, ((256 - im.width) // 2, 256 - 6 - im.height), im); f.save(f'{F}/images/icones/{nom}.png')
