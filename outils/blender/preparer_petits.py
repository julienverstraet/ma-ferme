"""Images de Codex (docs/animaux-realistes) -> petits, chat et chien à soigner : js/betes-petits.js et images/petits/, icônes petit-*.png, chat-*.png.
Usage : python3 preparer_petits.py <docs/animaux-realistes> <dossier Farm> [dossier de jeu_chat_marche.py]. Le décor et les accessoires viennent de jeu_petits.py, puis de preparer_lieux.py."""
import sys, os, json
import cv2, numpy as np
from PIL import Image
S, F = sys.argv[1:3]; MARCHE = sys.argv[3] if len(sys.argv) > 3 else None
sys.argv = [sys.argv[0], '/nulle-part', '/tmp/prep-vide']; os.makedirs('/tmp/prep-vide/js', exist_ok=True); os.makedirs('/tmp/prep-vide/images', exist_ok=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from preparer_objets import cases
import betes_communes
from betes_communes import rogne, cadre, couper, place, ombre, boue, data, icone
betes_communes.regler(S, F)
# coupe : tracé de la queue, posée derrière le corps (poser aussi queueSeule : js/petits.js). l : largeur dans le décor ; x : milieu ; y : sol ; points en fraction de l'animal rogné : [pivot, bout] ; e : demi-largeur de chaque os (fraction de l'animal)
PETITS = {
    'veau': dict(src='petits/veau', l=.365, x=.47, y=.775, cou=((.68, .40), (.84, .16)), tete=((.75, .23), (.96, .30)), oreille=((.70, .13), (.61, .11)), queue=((.10, .24), (.03, .58)), corps=(.36, .42), nez=(.955, .32), e=dict(cou=.29, tete=.19, oreille=.07, queue=.06), boue=(.04, .40, .70, .98),
        coupe=((0.136, 0.191), (0.136, 0.212), (0.104, 0.252), (0.082, 0.302), (0.075, 0.342), (0.077, 0.391), (0.077, 0.437), (0.071, 0.498), (0.069, 0.554), (0.057, 0.622), (-0.005, 0.625), (-0.005, 0.191))),
    'poulain': dict(src='petits/poulain', l=.345, x=.47, y=.785, cou=((.66, .42), (.80, .13)), tete=((.74, .15), (.94, .37)), oreille=((.76, .10), (.755, .01)), queue=((.14, .34), (.04, .55)), corps=(.38, .45), nez=(.965, .38), e=dict(cou=.25, tete=.17, oreille=.05, queue=.08), boue=(.05, .42, .76, .98),
        coupe=((0.176, 0.295), (0.173, 0.315), (0.141, 0.351), (0.124, 0.413), (0.124, 0.469), (0.105, 0.511), (0.060, 0.590), (-0.020, 0.590), (-0.020, 0.295))),
    'agneau': dict(src='petits/agneau', l=.30, x=.48, y=.775, cou=((.70, .44), (.80, .16)), tete=((.72, .18), (.91, .31)), oreille=((.67, .18), (.53, .20)), corps=(.38, .48), nez=(.90, .32), e=dict(cou=.20, tete=.20, oreille=.05), boue=(.02, .36, .74, .98)),
    'chevreau': dict(src='petits/chevreau', l=.325, x=.48, y=.775, cou=((.64, .42), (.76, .15)), tete=((.70, .16), (.90, .28)), oreille=((.66, .11), (.56, .22)), queue=((.11, .36), (.06, .18)), corps=(.38, .45), nez=(.89, .27), e=dict(cou=.28, tete=.18, oreille=.07, queue=.08), boue=(.04, .38, .74, .98)),
    'lapereau': dict(src='petits/lapereau', l=.235, x=.52, y=.785, cou=((.55, .56), (.88, .47)), oreille=((.66, .34), (.55, .06)), queue=((.12, .86), (.02, .86)), corps=(.35, .65), nez=(.95, .51), e=dict(cou=.30, oreille=.13, queue=.06)),
    'oison': dict(src='petits/oison', l=.21, x=.52, y=.785, cou=((.72, .52), (.73, .10)), tete=((.72, .11), (.97, .15)), queue=((.16, .60), (.01, .57)), corps=(.60, .62), nez=(.97, .15), e=dict(cou=.26, tete=.14, queue=.08)),
    'poussin': dict(src='poses/poussin', l=.165, x=.54, y=.785, cou=((.60, .36), (.72, .10)), queue=((.14, .45), (.02, .47)), corps=(.55, .50), nez=(.97, .20), e=dict(cou=.42, queue=.10)),
}
CHAT = dict(src='poses/chat', l=.19, x=.49, y=.745, cou=((.70, .36), (.72, .05)), oreille=((.53, .11), (.48, .05)), queue=((.52, .955), (.72, .965)), corps=(.45, .62), nez=(.85, .26), e=dict(cou=.48, oreille=.08, queue=.05), boue=(.06, .36, .72, .86))
CHIEN = dict(l=.29, x=.45, y=.765, cou=((.74, .36), (.77, .08)), tete=((.72, .27), (.98, .22)), oreille=((.71, .12), (.66, .02)), queue=((.28, .88), (.03, .90)), corps=(.50, .60), nez=(.975, .22), e=dict(cou=.34, tete=.20, oreille=.07, queue=.07), boue=(.10, .40, .72, .96))

def pelage(a, robe):
    """Une seule base de chat, trois autres pelages : seul le roux est repeint ; le blanc, le nez et les yeux gardent leur couleur."""
    if robe == 'roux': return a
    r = {'gris': (1., 1.02, (.96, 1, 1.06)), 'noir': (1.15, .30, (1, .98, 1)), 'brun': (1.1, .68, (1.16, .96, .78))}[robe]
    c = a[..., :3].astype(np.float32); M, m = c.max(2), c.min(2); d = np.maximum(M - m, 1e-3); s = d / np.maximum(M, 1); R_, G_, B_ = c[..., 0], c[..., 1], c[..., 2]
    t = np.where(M == R_, ((G_ - B_) / d) % 6, np.where(M == G_, (B_ - R_) / d + 2, (R_ - G_) / d + 4)) * 60; w = np.clip((s - .12) / .20, 0, 1); w[(t > 50) & (t < 300)] = 0
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; y = y / a.shape[0]; x = x / a.shape[1]
    w[(y > .16) & (y < .23) & (x > .62) & (t > 38) & (t < 170) & (s > .3)] = 0      # les yeux
    nez = np.exp(-(((x - .845) / .045) ** 2 + ((y - .252) / .016) ** 2)); w = cv2.GaussianBlur(w * (1 - np.clip(nez * 1.4, 0, 1)), (0, 0), .8)
    l = .45 * R_ + .45 * G_ + .10 * B_; L = np.clip((128 + (l - 128) * r[0]) * r[1], 0, 255); q = a.copy(); q[..., :3] = (c * (1 - w[..., None]) + np.minimum(255, L[..., None] * np.array(r[2])) * w[..., None]).clip(0, 255).astype(np.uint8)
    return q
B, J = {}, {}; os.makedirs(f'{F}/images/petits', exist_ok=True)
def scene(nom, a, o, robes=None, graine=1):
    q, o['c'] = cadre(a); pos, pt = place(q, o); P = dict(pos=pos); pieces = {'bete': P}; pts = {}
    for n, (p, b) in ((n, o[n]) for n in ('cou', 'tete', 'oreille', 'queue') if n in o): pts[n + '0'], pts[n + '1'] = pt(p), pt(b)
    pts['corps'], pts['nez'] = pt(o['corps']), pt(o['nez']); K = f'images/lieux/{nom}/'
    if 'coupe' in o: corps, queue = couper(q, o); B[f'{K}bete.webp'], B[f'{K}bete-queue.webp'] = data(Image.fromarray(corps), 88), data(Image.fromarray(queue), 88)
    for r, im in {} if 'coupe' in o else (robes or {'': a}).items(): B[f'{K}bete{"-" + r if r else ""}.webp'] = data(Image.fromarray(cadre(im)[0]), 88)
    B[f'{K}bete-ombre.webp'] = data(ombre(q, o), 70)
    if 'boue' in o: b = boue(q, o, graine, robes is not None); B[f'{K}boue.webp'] = data(b, 80); pieces['boue'] = dict(pos=pos, cases=cases(b, False, .20))
    J[nom] = dict(pieces=pieces, points=pts, os={k: round(v * o['l'], 4) for k, v in o['e'].items()})
for i, (n, o) in enumerate(PETITS.items()):
    a = rogne(o['src']); scene(f'petits-{n}', a, o, graine=10 + i); icone(a, f'petit-{n}')
    Image.fromarray(a).save(f'{F}/images/petits/{n}.webp', quality=88, method=5)
a = rogne(CHAT['src']); robes = {r: pelage(a, r) for r in ('roux', 'gris', 'noir', 'brun')}; scene('chat', a, CHAT, robes, 31)
for r, im in robes.items(): icone(im, f'chat-{r}'); Image.fromarray(im).save(f'{F}/images/petits/chat-{r}.webp', quality=88, method=5)
robes = {r: rogne(f'poses/chien-{r}') for r in ('noir', 'brun', 'fauve')}; h = min(v.shape[0] for v in robes.values()); l = min(v.shape[1] for v in robes.values()); robes = {r: v[:h, :l] for r, v in robes.items()}; scene('niche', robes['noir'], CHIEN, robes, 41); [icone(im, f'chien-{r}') for r, im in robes.items()]
# Le chat qui marche : huit pas côte à côte, sur trois lignes (profil, vers nous, de dos). Le gris du rendu tire sur le bleu : on le réchauffe.
for r in ('roux', 'gris', 'noir', 'brun') if MARCHE else ():
    m = np.asarray(Image.open(f'{MARCHE}/marche-{r}.png').convert('RGBA')).astype(np.float32); m[..., :3] *= (1.10, 1.0, .84) if r in ('gris', 'noir') else (1.04, 1, .95); Image.fromarray(m.clip(0, 255).astype(np.uint8)).resize((1280, 360), Image.LANCZOS).save(f'{F}/images/petits/marche-{r}.webp', quality=88, method=5)
# Icônes des accessoires, et la boîte du chien : une patte à la place de la tête de chat.
L = f'{F}/images/lieux'
def objet(src, nom):
    im = Image.open(src).convert('RGBA'); a = np.asarray(im).copy(); a[a[..., :3].max(2) < 14, 3] = 0; b = Image.fromarray(a).getchannel('A').point(lambda v: 255 * (v > 110)).getbbox(); icone(a[b[1]:b[3], b[0]:b[2]], nom)
for src, nom in (('petits/biberon', 'biberon'), ('petits/ballon', 'ballon'), ('chat/pelote', 'pelote'), ('chat/boite', 'croquettes')):
    if os.path.exists(f'{L}/{src}.webp'): objet(f'{L}/{src}.webp', nom)
for n in ('boite', 'tenu-boite'):
    if not os.path.exists(f'{L}/chat/{n}.webp'): continue
    a = np.asarray(Image.open(f'{L}/chat/{n}.webp').convert('RGBA')).copy(); c = a[..., :3].astype(int); h, l = a.shape[:2]; y, x = np.mgrid[0:h, 0:l]
    blanc = (c.min(2) > 150) & (c.max(2) - c.min(2) < 75) & (a[..., 3] > 200); ys, xs = np.nonzero(blanc & (y > h * .2)); x0, x1, y0, y1 = np.percentile(xs, 3), np.percentile(xs, 97), np.percentile(ys, 3), np.percentile(ys, 97); cx, cy, u = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0)
    dans = (x > x0) & (x < x1) & (y > y0) & (y < y1); f = np.median(a[blanc][:, :3], 0); tete = dans & ~blanc & (a[..., 3] > 200); tete = cv2.dilate(tete.astype(np.uint8), np.ones((5, 5))) > 0; a[tete, :3] = f
    p = np.zeros((h * 4, l * 4), np.uint8)
    for dx, dy, rx, ry in ((0, .10, .17, .14), (-.21, -.07, .065, .085), (-.075, -.17, .065, .09), (.075, -.17, .065, .09), (.21, -.07, .065, .085)): cv2.ellipse(p, (int((cx + dx * u) * 4), int((cy + dy * u) * 4)), (int(rx * u * 4), int(ry * u * 4)), 0, 0, 360, 255, -1)
    p = cv2.resize(p, (l, h), interpolation=cv2.INTER_AREA)[..., None] / 255; a[..., :3] = (a[..., :3] * (1 - p) + np.array((120, 62, 30)) * p).astype(np.uint8); os.makedirs(f'{L}/niche', exist_ok=True); Image.fromarray(a).save(f'{L}/niche/{n}.webp', quality=88, method=5)
with open(f'{F}/js/betes-petits-images.js', 'w') as f:      # les images à part : js/suite.js les charge après le premier écran
    f.write("/* Les images de js/betes-petits.js, à part : elles pèsent lourd et n'arrivent qu'après le premier écran (js/suite.js). Écrit par le même script, ne pas le modifier à la main. */\n" + 'Object.assign(window.Betes, ' + json.dumps(B, indent=0) + ');\n')
with open(f'{F}/js/betes-petits.js', 'w') as f:
    f.write('/* Fichier écrit par outils/blender/preparer_petits.py : les petits, le chat et le chien à soigner, d\'après les images de Codex. Ne pas le modifier à la main.\n   BetesPetits : place dans le décor, repères des os (cou, tête, oreille, queue) et leur demi-largeur (os). */\n')
    f.write('window.BetesPetits = ' + json.dumps(J, indent=0) + ';\n')
print({k: len(v) // 1000 for k, v in B.items()}, os.path.getsize(f'{F}/js/betes-petits.js') // 1000, 'ko')
