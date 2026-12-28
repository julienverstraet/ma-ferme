"""Assemble la marche des poules et du poussin : images/poulailler/<nom>-marche.webp, onze images sur quatre colonnes et trois lignes.
0 à 7 : les huit moments du pas ; 8 et 9 : le bec descend ; 10 : de face, pour le demi-tour.
Usage : python3 preparer_poules.py <rendus de jeu_poulailler.py> <dossier du jeu>. À lancer après preparer_grands.py, qui refait le poussin debout."""
import sys, numpy as np, cv2
from PIL import Image
R, F = sys.argv[1:3]; D = f'{F}/images/poulailler'; ORDRE = [f'marche{i}' for i in range(8)] + ['baisse1', 'baisse2', 'tourne']
def bande(images, t, nom, q):
    o = Image.new('RGBA', (4 * t, 3 * t))
    for i, im in enumerate(images): o.paste(im.resize((t, t), Image.LANCZOS), (i % 4 * t, i // 4 * t))
    o.save(f'{D}/{nom}-marche.webp', quality=q, method=6)
for nom in ('caramel', 'plume', 'reglisse', 'noisette', 'rubis'):
    bande([Image.open(f'{R}/{nom}-{k}.png').convert('RGBA') for k in ORDRE], 400, nom, 84)
# Le poussin de Codex n'a qu'une image : ses deux pattes sont découpées et bougent l'une après l'autre.
a = np.asarray(Image.open(f'{D}/poussin-debout.webp').convert('RGBA')); T = a.shape[0]; Y, X = np.mgrid[0:T, 0:T].astype(np.float32)
ys, xs = np.where(a[..., 3] > 200); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); hh, ll = y1 - y0, x1 - x0; hanche = y0 + hh * .74; mil = x0 + ll * .50
corps = a.copy(); corps[int(hanche + hh * .055):, :, 3] = 0
ombre = a.copy(); ombre[a[..., 3] > 170] = 0; ombre[:int(hanche)] = 0      # l'ombre ronde reste au sol
sol = np.zeros_like(a); m = np.zeros((T, T), np.uint8); cv2.ellipse(m, (int(.47 * T), int(.838 * T)), (int(ll * .42), int(hh * .06)), 0, 0, 360, 150, -1); sol[..., :3] = (22, 15, 8); sol[..., 3] = cv2.GaussianBlur(m, (0, 0), 3.5)
nettes = a.copy(); r, v, b = [a[..., i].astype(int) for i in range(3)]; nettes[(r < 120) | (r - b < 45)] = 0; nettes[:int(hanche)] = 0
def patte(derriere, phase):
    q = nettes.copy(); q[(X >= mil) if derriere else (X < mil)] = 0; v = (phase - .6) / .4; A = ll * .13
    dx = A * (1 - 2 * phase / .6) if v < 0 else -A * np.cos(np.pi * v); leve = 0 if v < 0 else hh * .07 * np.sin(np.pi * v); k = np.clip((Y - hanche) / (hh * .24), 0, 1)
    return Image.fromarray(cv2.remap(q, (X - dx * k).astype(np.float32), (Y + leve * k).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT))
def pose(p1, p2, angle=0, dy=0, large=1):
    o = Image.fromarray(sol); o.alpha_composite(patte(True, p1)); o.alpha_composite(patte(False, p2)); c = Image.fromarray(corps).rotate(-angle, center=(x0 + ll * .46, hanche - hh * .10), resample=Image.BICUBIC, translate=(0, dy)); o.alpha_composite(c)
    if large < 1: l = round(T * large); q = o.resize((l, T), Image.LANCZOS); o = Image.new('RGBA', (T, T)); o.paste(q, (round(.47 * T * (1 - large)), 0))
    return o
L = [pose(i / 8, (i / 8 + .5) % 1, 2 * np.sin(i / 8 * 4 * np.pi), round(1.2 * np.cos(i / 8 * 4 * np.pi))) for i in range(8)] + [pose(.3, .3, 22, 2), pose(.3, .3, 42, 4), pose(.3, .3, 0, 0, .55)]
bande(L, T, 'poussin', 88)
