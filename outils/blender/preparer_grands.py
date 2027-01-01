"""Images de Codex (docs/animaux-realistes/poses) -> animaux des ateliers : js/betes-grandes.js, canards et poussin.
Usage : python3 preparer_grands.py <docs/animaux-realistes> <dossier Farm>. À lancer après preparer_objets.py et preparer_lieux.py : les anciens animaux sont retirés de leurs fichiers.
Les cinq poules gardent leurs quatre poses de jeu_poulailler.py, comme le demande docs/FERMIERS-ANIMAUX-CLAUDE-CODE.md."""
import sys, os, json
import cv2, numpy as np
from PIL import Image
S, F = sys.argv[1:3]
sys.argv = [sys.argv[0], '/nulle-part', '/tmp/prep-vide']; os.makedirs('/tmp/prep-vide/js', exist_ok=True); os.makedirs('/tmp/prep-vide/images', exist_ok=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from preparer_objets import cases, contour
import betes_communes
from betes_communes import rogne, cadre, couper, place, ombre, boue, data, icone
betes_communes.regler(S, F)
# coupe : tracé de la queue, posée derrière le corps ; elle bouge ainsi sans entraîner la patte. l : largeur dans le décor ; x : milieu ; y : sol. Points en fraction de l'animal rogné. e : demi-largeur de chaque os (fraction de l'animal). dos : l'animal regarde à gauche.
VACHE = dict(src='marguerite', l=.43, x=.508, y=.735, cou=((.66, .38), (.84, .15)), tete=((.79, .16), (.97, .34)), oreille=((.785, .135), (.71, .125)), machoire=((.89, .31), (.97, .355)), queue=((.095, .27), (.03, .79)), corps=(.42, .42), nez=(.96, .34),
    pis=(.265, .69), tetine0=(.245, .735), tetine1=(.285, .725), e=dict(cou=.28, tete=.17, oreille=.035, machoire=.05, queue=.05), boue=(.09, .34, .66, .97),
    coupe=((.10, .23), (.115, .265), (.09, .30), (.079, .35), (.077, .45), (.079, .50), (.077, .60), (.075, .70), (.072, .82), (0, .85), (0, .20)))
PONEY = dict(src='poney', l=.40, x=.525, y=.69, cou=((.62, .46), (.83, .17)), tete=((.80, .16), (.97, .39)), oreille=((.785, .09), (.785, .01)), queue=((.17, .34), (.08, .86)), corps=(.42, .48), dos=(.42, .32), nez=(.965, .38), flanc=(.42, .50),
    sabot0=(.62, .95), sabot1=(.19, .95), sabot2=(.72, .94), sabot3=(.315, .93), e=dict(cou=.32, tete=.18, oreille=.05, queue=.085), boue=(.17, .36, .72, .96),
    coupe=((.20, .305), (.19, .325), (.17, .36), (.152, .42), (.144, .48), (.152, .55), (.167, .60), (.167, .66), (.156, .72), (.151, .80), (.146, .88), (.10, .98), (0, .98), (0, .26)))
CHEVRE = dict(src='chevre', l=.335, x=.463, y=.665, cou=((.66, .43), (.81, .20)), tete=((.765, .20), (.97, .35)), oreille=((.735, .205), (.645, .215)), queue=((.115, .43), (.05, .26)), corps=(.42, .48), nez=(.97, .35), flanc=(.42, .50), pis=(.355, .735),
    e=dict(cou=.30, tete=.24, oreille=.05, queue=.10), boue=(.06, .38, .70, .97))
LAPINS = [dict(src='lapin-broute', l=.200, x=.340, y=.625, cou=((.52, .72), (.92, .78)), oreille=((.76, .46), (.62, .05)), corps=(.36, .60), nez=(.95, .92), e=dict(cou=.42, oreille=.14)),
    dict(src='lapin', robe='blanc', l=.190, x=.540, y=.695, cou=((.58, .66), (.88, .44)), oreille=((.755, .34), (.72, .04)), corps=(.38, .65), nez=(.94, .52), e=dict(cou=.30, oreille=.15)),
    dict(src='lapin', robe='noir', l=.118, x=.314, y=.492, cou=((.58, .66), (.88, .44)), oreille=((.755, .34), (.72, .04)), corps=(.38, .65), nez=(.94, .52), e=dict(cou=.30, oreille=.15))]
OIE = dict(src='oie', cou=((.76, .52), (.76, .10)), tete=((.77, .10), (.98, .12)), queue=((.17, .56), (.01, .58)), corps=(.52, .60), bec=(.985, .12), e=dict(cou=.22, tete=.18, queue=.12))
OIES = [dict(OIE, l=.208, x=.418, y=.598), dict(OIE, l=.203, x=.636, y=.608, dos=True)]
MOUTON = dict(src='mouton-tondu', cou=((.70, .36), (.89, .09)), corps=(.42, .42), e=dict(cou=.19))
MOUTONS = [dict(MOUTON, l=.195, x=.227, y=.573), dict(MOUTON, l=.165, x=.437, y=.483, dos=True), dict(MOUTON, l=.245, x=.392, y=.757)]
B, G = {}, {}
def points(o, pt, noms):
    m = (lambda p: (1 - p[0], p[1])) if o.get('dos') is True else (lambda p: p); r = {}
    for n in noms:
        if n not in o or o[n] is True: continue
        v = o[n]
        if isinstance(v[0], tuple): r[n + '0'], r[n + '1'] = pt(m(v[0])), pt(m(v[1]))
        else: r[n] = pt(m(v))
    return r
NOMS = 'cou tete oreille machoire queue corps dos nez flanc pis tetine0 tetine1 bec sabot0 sabot1 sabot2 sabot3'.split()
def poser(a, o, cle, sale=None, graine=1, m=betes_communes.MARGE):
    """Écrit l'image, l'ombre et la boue ; rend la place, le contour, les repères et les demi-largeurs des os."""
    if o.get('dos') is True: a = a[:, ::-1]
    q, o['c'] = cadre(a, m); pos, pt = place(q, o); im = Image.fromarray(q); corps = q.copy()
    if 'coupe' in o:
        corps, queue = couper(q, o); B[cle + '-queue.webp'] = data(Image.fromarray(queue), 88)
    B[cle + '.webp'] = data(Image.fromarray(corps), 88); B[cle + '-ombre.webp'] = data(ombre(q, o), 70)
    r = dict(pos=pos, bord=contour(im, pos), points=points(o, pt, NOMS), os={k: round(v * o['l'], 4) for k, v in o['e'].items()})
    if sale: b = boue(q, o, graine); B[sale + '.webp'] = data(b, 80); r['boue'] = cases(b, False, .20)
    return r
def teindre(a, robe):
    """Le même lapin en blanc ou en noir : le nez, l'intérieur des oreilles et les yeux gardent leur couleur."""
    if not robe: return a
    c = a[..., :3].astype(np.float32); l = c @ np.array((.35, .5, .15), np.float32); r, g, b = c[..., 0], c[..., 1], c[..., 2]; h = a.shape[0]; y = np.mgrid[0:h, 0:a.shape[1]][0] / h
    rose = np.clip((r - g - 34) / 22, 0, 1) * np.clip((.60 - y) / .04, 0, 1); rose = cv2.GaussianBlur(rose, (0, 0), 1.2); d = cv2.GaussianBlur(l, (0, 0), 14)
    n = {'blanc': 228 + (l - d) * .55 + (d - 140) * .30, 'noir': 50 + (l - d) * .75 + (d - 140) * .22}[robe]; oeil = np.clip((62 - l) / 20, 0, 1) * (y > .36) * (y < .60) if robe == 'blanc' else np.zeros_like(l); n = np.clip(n, 12, 250)
    t = n[..., None] * np.array({'blanc': (1, .985, .955), 'noir': (1, .98, .97)}[robe]); w = np.maximum(rose, oeil)[..., None]; q = a.copy(); q[..., :3] = (t * (1 - w) + c * (1 if robe == 'blanc' else .82) * w).clip(0, 255).astype(np.uint8); return q
def avec_pis(a):
    """La chèvre de Codex n'a pas de pis : on lui en donne un, pris sur la vache, derrière la patte."""
    v = rogne('poses/marguerite'); h, l = v.shape[:2]; p = v[int(.60 * h):int(.745 * h), int(.187 * l):int(.33 * l)].copy(); hh, ll = p.shape[:2]; c = p[..., :3].astype(int); y, x = np.mgrid[0:hh, 0:ll]
    rose = (c[..., 0] - c[..., 1] > 30) & (c[..., 0] > 120) & (p[..., 3] > 120); m = cv2.morphologyEx(rose.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))); n, e, st, _ = cv2.connectedComponentsWithStats(m); m = (e == 1 + st[1:, 4].argmax()).astype(np.float32); p[..., 3] = (cv2.GaussianBlur(m, (0, 0), 1.2) * 255).astype(np.uint8)
    ys, xs = np.nonzero(m); p = p[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; H, L = a.shape[:2]; w = int(.125 * L); p = cv2.resize(p, (w, int(p.shape[0] * w / p.shape[1] * 1.12)), interpolation=cv2.INTER_AREA); x0, y0 = int(.292 * L), int(.765 * H) - p.shape[0]
    q = np.zeros_like(a); q[y0:y0 + p.shape[0], x0:x0 + w] = p; q[..., :3] = (q[..., :3] * .96).astype(np.uint8); A = a[..., 3:] / 255.; k = A + q[..., 3:] / 255. * (1 - A); r = a.copy(); r[..., :3] = ((a[..., :3] * A + q[..., :3] * (q[..., 3:] / 255.) * (1 - A)) / np.maximum(k, 1e-3)).clip(0, 255).astype(np.uint8); r[..., 3:] = (k * 255).astype(np.uint8); return r
def toison(nu):
    """La laine du mouton entier, déformée pour habiller le mouton tondu : la tête et les pattes restent celles du dessous."""
    m = rogne('poses/mouton'); hm, lm = m.shape[:2]
    noir = ((m[..., :3].max(2) < 100) & (m[..., 3] > 60)).astype(np.uint8); noir[int(.34 * hm):] = 0; noir = cv2.dilate(cv2.morphologyEx(noir, cv2.MORPH_CLOSE, np.ones((25, 25))), np.ones((9, 9))); z = cv2.GaussianBlur(noir.astype(np.float32), (0, 0), 2.5)[..., None]
    m[..., :3] = (m[..., :3] * (1 - z) + np.roll(m[..., :3], (-int(.33 * hm), int(.32 * lm)), (0, 1)) * z).astype(np.uint8)      # la tête du mouton entier devient de la laine : celle du mouton tondu passera devant
    h, l = nu.shape[:2]; c = m[..., :3].astype(int); clair = ((c.max(2) > 105) & (c[..., 0] - c[..., 2] > 14) & (m[..., 3] > 128)).astype(np.uint8)
    clair = cv2.morphologyEx(cv2.morphologyEx(clair, cv2.MORPH_CLOSE, np.ones((9, 9))), cv2.MORPH_OPEN, np.ones((11, 11))); n, e, st, _ = cv2.connectedComponentsWithStats(clair); clair = (e == 1 + st[1:, 4].argmax()).astype(np.float32)
    P = [((25, 780), (331, 768)), ((38, 835), (335, 832)), ((60, 725), (348, 718)), ((130, 712), (440, 708)), ((185, 695), (512, 700)), ((225, 673), (553, 668)), ((252, 690), (566, 684)), ((258, 780), (557, 772)), ((262, 745), (566, 730)), ((240, 838), (545, 836)), ((130, 850), (440, 838)), ((200, 848), (510, 846)), ((60, 848), (362, 848)), ((90, 780), (400, 772)), ((150, 780), (460, 770)), ((210, 780), (515, 766))]
    src = np.array([((a - 25) / 268, (b - 673) / 242) for (a, b), _ in P]); dst = np.array([((a - 340) / 281, (b - 668) / 243) for _, (a, b) in P]); g = .06      # repères sur la planche, ramenés à chaque animal rogné
    U = lambda d2: np.where(d2 > 0, d2 * np.log(np.maximum(d2, 1e-12)), 0); K = U(((dst[:, None] - dst[None]) ** 2).sum(2)); N = len(dst); A = np.zeros((N + 3, N + 3)); A[:N, :N] = K + np.eye(N) * 1e-3; A[:N, N] = 1; A[:N, N + 1:] = dst; A[N, :N] = 1; A[N + 1:, :N] = dst.T
    w = np.linalg.solve(A, np.vstack([src, np.zeros((3, 2))])); H, L = int(h * (1 + 2 * g)), int(l * (1 + 2 * g)); y, x = np.mgrid[0:H, 0:L]; q = np.stack([(x / l - g).ravel(), (y / h - g).ravel()], 1); s = sum(U(((q - dst[i]) ** 2).sum(1))[:, None] * w[i] for i in range(N)) + w[N] + q @ w[N + 1:]
    X, Y = (s[:, 0] * lm).reshape(H, L).astype(np.float32), (s[:, 1] * hm).reshape(H, L).astype(np.float32); r = cv2.remap(m, X, Y, cv2.INTER_LINEAR, borderValue=0); al = cv2.remap(cv2.GaussianBlur(clair, (0, 0), 1.0), X, Y, cv2.INTER_LINEAR, borderValue=0); r[..., 3] = (np.clip(al * 1.5 - .25, 0, 1) * r[..., 3]).astype(np.uint8); return r, g
# --- La vache, le poney et la chèvre, propres puis couverts de boue ---
a = rogne('poses/marguerite'); G['vache'] = poser(a, VACHE, 'images/etable/vache', 'images/etable/boue', 5)
G['poney'] = {'': poser(rogne('poses/poney'), PONEY, 'images/lieux/poney/bete', 'images/lieux/poney/boue', 6)}
G['chevre'] = {'': poser(avec_pis(rogne('poses/chevre')), CHEVRE, 'images/lieux/chevre/bete', 'images/lieux/chevre/boue', 7)}
G['lapins'] = {str(i): poser(teindre(rogne('poses/' + o['src']), o.get('robe')), o, f'images/lieux/lapins/bete{i}') for i, o in enumerate(LAPINS)}
G['oies'] = {str(i): poser(rogne('poses/oie'), o, f'images/lieux/oies/bete{i}') for i, o in enumerate(OIES)}
# --- Les moutons : un seul corps tondu, et sa laine par-dessus. En automne, la laine a repoussé : corps et laine sur la même image. ---
nu = rogne('poses/mouton-tondu'); L_, g = toison(nu); H, L = L_.shape[:2]; h, l = nu.shape[:2]; G['moutons'] = []
base = np.zeros_like(L_); y0, x0 = int(h * g), int(l * g); base[y0:y0 + h, x0:x0 + l] = nu; k = L_[..., 3:] / 255.; tete = ((base[..., :3].max(2) < 92) & (base[..., 3] > 60)).astype(np.uint8); tete[int(H * .5):] = 0; pres = cv2.dilate((base[..., 3] > 60).astype(np.uint8), np.ones((31, 31))); pres[int(H * .36):] = 1; L_[..., 3] = (L_[..., 3] * cv2.GaussianBlur(pres.astype(np.float32), (0, 0), 1.2)).astype(np.uint8); pend = np.zeros((H, L), np.uint8); cv2.fillPoly(pend, [np.array([(.845 * L, .235 * H), (L, .235 * H), (L, .5 * H), (.875 * L, .5 * H), (.80 * L, .29 * H)], np.int32)], 1); L_[..., 3][pend > 0] = 0; tete = cv2.GaussianBlur(cv2.morphologyEx(tete, cv2.MORPH_CLOSE, np.ones((7, 7))).astype(np.float32), (0, 0), 1.2); L_[..., 3] = (L_[..., 3] * (1 - np.clip(tete * 1.4, 0, 1))).astype(np.uint8); k = L_[..., 3:] / 255.      # la tête et l'oreille noires restent devant la laine
tout = base.copy(); al = np.maximum(base[..., 3:] / 255., k); tout[..., :3] = (base[..., :3] * (1 - k) + L_[..., :3] * k).astype(np.uint8); tout[..., 3:] = (al * 255).astype(np.uint8)
for i, o in enumerate(MOUTONS):
    f = (lambda v: v[:, ::-1]) if o.get('dos') else (lambda v: v); o['c'] = (x0 if not o.get('dos') else L - l - x0, y0, l, h); q = f(base).copy(); pos, pt = place(q, o); lisse = f(L_).copy(); im = Image.fromarray(q)
    if i < 2: n = f'images/pre/%s{i}'; B[n % 'tondu' + '.webp'], B[n % 'laine' + '.webp'], B[n % 'a-laine' + '.webp'] = data(im, 88), data(Image.fromarray(lisse), 88), data(Image.fromarray(f(tout).copy()), 88); B[n % 'tondu' + '-ombre.webp'] = data(ombre(q, o), 70)
    G['moutons'].append(dict(pos=pos, bord=contour(Image.fromarray(f(tout).copy()), pos), points=points(o, pt, NOMS), os={k: round(v * o['l'], 4) for k, v in o['e'].items()}, laine=cases(Image.fromarray(lisse), True), sens=-1 if o.get('dos') else 1))
# --- Les canards : ils nagent, ou plongent la tête sous l'eau, la queue en l'air ---
def carre(a, x, bas, l, t=320, fond=.035):
    """Pose l'animal dans un carré : milieu x, bas, largeur l (fractions). Le bas se fond dans l'eau."""
    e = l * t / a.shape[1]; r = cv2.resize(a, (round(a.shape[1] * e), round(a.shape[0] * e)), interpolation=cv2.INTER_AREA); q = np.zeros((t, t, 4), np.uint8); x0, y0 = round(x * t - r.shape[1] / 2), round(bas * t) - r.shape[0]; q[y0:y0 + r.shape[0], x0:x0 + r.shape[1]] = r
    if fond: v = np.clip((bas * t - np.arange(t)) / (fond * t), 0, 1); q[..., 3] = (q[..., 3] * v[:, None]).astype(np.uint8)
    return q
for n, l in (('colvert', .82), ('cane', .80), ('caneton', .78)):
    a = rogne('poses/' + n); Image.fromarray(carre(a, .49, .70, l)).save(f'{F}/images/pre/{n}-nage.webp', quality=88, method=5)
    if n == 'caneton': continue
    im = Image.fromarray(a).rotate(-74, expand=True, resample=Image.BICUBIC); b = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); r = np.asarray(im)[b[1]:b[3], b[0]:b[2]]; r = r[:int(r.shape[0] * .50)]; xs = np.flatnonzero(r[..., 3].max(0) > 40); r = r[:, xs[0]:xs[-1] + 1]
    Image.fromarray(carre(r, .56, .70, l * r.shape[1] / a.shape[1])).save(f'{F}/images/pre/{n}-plonge.webp', quality=88, method=5)
# --- Au pré et sur la carte : les animaux gagnés, à la place et à la taille des anciens. (image, milieu, sol, hauteur, tourné vers la gauche), en fraction de l'image ---
AMIS = {'pre-poney': (609, 340, [('poney', .30, .86, .80, True)]), 'pre-chevre': (334, 253, [('chevre', .43, .87, .82, True)]), 'pre-lapins': (410, 232, [('brun', .24, .50, .48, False), ('blanc', .37, .88, .50, True)]), 'pre-oies': (637, 280, [('oie', .22, .80, .72, False), ('oie', .57, .86, .72, True)]),
    'ferme-poney': (302, 158, [('poney', .30, .84, .82, False)]), 'ferme-chevre': (250, 150, [('chevre', .32, .84, .80, False)]), 'ferme-lapins': (332, 152, [('noir', .46, .44, .40, True), ('brun', .22, .62, .48, False), ('blanc', .42, .86, .48, True)]), 'ferme-oies': (312, 182, [('oie', .20, .62, .60, False), ('oie', .42, .86, .60, True)])}
SRC = {'poney': rogne('poses/poney'), 'chevre': avec_pis(rogne('poses/chevre')), 'brun': rogne('poses/lapin-broute'), 'blanc': teindre(rogne('poses/lapin'), 'blanc'), 'noir': teindre(rogne('poses/lapin'), 'noir'), 'oie': rogne('poses/oie')}
for n, (W, H, liste) in AMIS.items():
    toile = Image.new('RGBA', (W, H))
    for src, x, y, k, gauche in liste:
        a = SRC[src]; a = a[:, ::-1] if gauche else a; e = k * H / a.shape[0]; q, c = cadre(cv2.resize(a, None, fx=e, fy=e, interpolation=cv2.INTER_AREA)); p = (round(x * W - c[0] - c[2] / 2), round(y * H - c[1] - c[3])); om = Image.new('RGBA', (W, H)); om.paste(ombre(q, dict(c=c)), p); toile.alpha_composite(om); om = Image.new('RGBA', (W, H)); om.paste(Image.fromarray(q), p); toile.alpha_composite(om)
    toile.save(f'{F}/images/recompenses/{n}.webp', quality=88, method=5)
for nom, a in (('vache', rogne('poses/marguerite')), ('mouton', rogne('poses/mouton')), ('poney', SRC['poney']), ('chevre', SRC['chevre']), ('lapin', rogne('poses/lapin')), ('oie', SRC['oie']), ('canard', rogne('poses/colvert')), ('poule', rogne('poses/rubis'))): icone(a, nom)
# La laine coupée prend la couleur crème des moutons.
for n in [f'{F}/images/pre/{x}.webp' for x in ('toison', 'panier1', 'panier2', 'panier3')] + [f'{F}/images/icones/d-laine.webp']:
    a = np.asarray(Image.open(n).convert('RGBA')).copy(); c = a[..., :3].astype(np.float32); w = (np.clip((c.min(2) - 95) / 50, 0, 1) * np.clip((38 - (c.max(2) - c.min(2))) / 14, 0, 1))[..., None]; clair = (w[..., 0] > .5) & (a[..., 3] > 200)
    if not clair.any() or (c[..., 2][clair] / c[..., 0][clair]).mean() < .88: continue      # déjà crème
    a[..., :3] = (c * (1 - w) + c * np.array((1, .92, .80)) * w).clip(0, 255).astype(np.uint8); im = Image.fromarray(a); im.save(n) if n.endswith('png') else im.save(n, quality=88, method=5)
# --- Trois cartes de plus, dans l'esprit des illustrations de Codex : « Les animaux » tant que le poney et la chèvre ne sont pas gagnés, le chat et les petits. ---
# décor, coin et largeur du cadre (fraction du décor), puis (image, milieu, sol, hauteur, tourné vers la gauche) dans un cadre de 840 x 560
SCENES = {'animaux-depart': ('pre-printemps', .02, .13, .60, [('poses/mouton', 250, 470, 330, False), ('petits/agneau', 452, 520, 215, True), ('poses/chien-brun', 675, 530, 390, True)]),
    'ami-chat': ('chat', .28, .28, .62, [('poses/chat', 340, 500, 400, False)]), 'un-petit': ('petits', .18, .22, .62, [('petits/veau', 330, 490, 350, False), ('petits/agneau', 610, 515, 235, True)])}
# Les soins du chat et du chien, sur le perron, dans la robe choisie. Le chat vient de preparer_petits.py, déjà teint.
SCENES.update({f'lieux/chat-{r}': ('chat', .28, .28, .62, [(f'{F}/images/petits/chat-{r}', 340, 500, 400, False)]) for r in ('roux', 'gris', 'noir', 'brun')})
SCENES.update({f'lieux/niche-{r}': ('chat', .22, .26, .66, [(f'poses/chien-{r}', 400, 500, 410, True)]) for r in ('noir', 'brun', 'fauve')})
os.makedirs(f'{F}/images/cartes/lieux', exist_ok=True)
for nom, (decor, x0, y0, l, liste) in SCENES.items():
    fond = Image.open(f'{F}/images/decors/4x3/{decor}.webp').convert('RGBA'); W, H = fond.size; x, y = int(x0 * W), int(y0 * H); fond = fond.crop((x, y, x + int(l * W), y + int(l * W * 2 / 3))).resize((840, 560), Image.LANCZOS)
    for src, x, sol_, k, gauche in liste:
        a = rogne(src); a = a[:, ::-1] if gauche else a; e = k / a.shape[0]; q, c = cadre(cv2.resize(a, None, fx=e, fy=e, interpolation=cv2.INTER_CUBIC if e > 1 else cv2.INTER_AREA))
        for im in (ombre(q, dict(c=c)), Image.fromarray(q)): t = Image.new('RGBA', fond.size); t.paste(im, (int(x - c[0] - c[2] / 2), int(sol_ - c[1] - c[3]))); fond.alpha_composite(t)
    fond.convert('RGB').resize((420, 280), Image.LANCZOS).save(f'{F}/images/cartes/{nom}.webp', quality=84, method=5)
# --- Le poussin : debout, et il picore (sa marche : preparer_poules.py) ---
a = rogne('poses/poussin'); h, l = a.shape[:2]; T = 192; e = .62 * T / h; Q = np.zeros((T, T, 4), np.uint8); r = cv2.resize(a, (round(l * e), round(h * e)), interpolation=cv2.INTER_AREA); hh, ll = r.shape[:2]; x0, y0 = round(.47 * T - ll * .52), round(.850 * T) - hh; Q[y0:y0 + hh, x0:x0 + ll] = r
Y, X = np.mgrid[0:T, 0:T].astype(np.float32); hanche = y0 + hh * .74; mil = x0 + ll * .50; pattes = Q.copy(); pattes[:int(hanche), :, 3] = 0; corps = Q.copy(); corps[int(hanche + hh * .055):, :, 3] = 0
sol = np.zeros((T, T, 4), np.uint8); m = np.zeros((T, T), np.uint8); cv2.ellipse(m, (int(.47 * T), int(.838 * T)), (int(ll * .42), int(hh * .06)), 0, 0, 360, 150, -1); sol[..., :3] = (22, 15, 8); sol[..., 3] = cv2.GaussianBlur(m, (0, 0), 3.5)
def pas(d): return cv2.remap(pattes, X - np.where(X < mil, d, -d).astype(np.float32) * np.clip((Y - hanche) / (hh * .26), 0, 1) * ll * .10, Y, cv2.INTER_LINEAR)
def baisse(angle): return np.asarray(Image.fromarray(corps).rotate(-angle, center=(x0 + ll * .46, hanche - hh * .10), resample=Image.BICUBIC, translate=(0, round(hh * .05)) if angle else (0, 0)))
for n, d, an in (('debout', 0, 0), ('picore', 0, 58)):
    o = Image.fromarray(sol); o.alpha_composite(Image.fromarray(pas(d))); o.alpha_composite(Image.fromarray(baisse(an))); o.save(f'{F}/images/poulailler/poussin-{n}.webp', quality=88, method=5)
# --- Les anciens animaux quittent leurs fichiers ; les saisons et le printemps reprennent les mêmes images ---
def alleger(fichier):
    f = f'{F}/js/{fichier}.js'; t = open(f).read(); d = 'Object.assign(window.Betes, ' if 'Object.assign(window.Betes, ' in t else 'window.Betes = '; i = t.index(d) + len(d); q, fin = json.JSONDecoder().raw_decode(t[i:]); avant = len(t)
    q = {k: v for k, v in q.items() if not k.startswith(('images/etable/vache', 'images/etable/boue', 'images/pre/')) and not k.split('/')[2].split('-')[0] in ('poney', 'chevre', 'lapins', 'oies')}; open(f, 'w').write(t[:i] + json.dumps(q, indent=0) + t[i + fin:]); print(fichier, avant // 1000, '->', os.path.getsize(f) // 1000, 'ko', list(q)[:4])
alleger('betes-donnees'); alleger('betes-lieux')
SUITE = '''
/* Les nouveaux animaux prennent la place des anciens dans les repères des décors, en toute saison. */
(function () {
  const B = window.Betes, G = window.BetesGrandes, M = window.Morceaux, L = window.LieuxMorceaux;
  /* Les images arrivent plus tard (js/suite.js) : on recopie leurs noms à ce moment-là. Les places, elles, sont connues tout de suite. */
  const images = (fn) => (window.Suite ? window.Suite.apres('betes-grandes-images', fn) : fn());
  Object.assign(M.etable.vache, { pos: G.vache.pos, bord: G.vache.bord }); Object.assign(M.etable.boue, { pos: G.vache.pos, cases: G.vache.boue });
  const moutons = () => { for (const n of ['tondu0', 'laine0', 'a-laine0', 'tondu0-ombre']) B[`images/pre/${n.replace('0', '2')}.webp`] = B[`images/pre/${n}.webp`];
    G.moutons.forEach((m, i) => { B[`images/pre/a-laine${i}-ombre.webp`] = B[`images/pre/p-tondu${i}-ombre.webp`] = B[`images/pre/tondu${i}-ombre.webp`]; for (const n of ['tondu', 'laine']) B[`images/pre/p-${n}${i}.webp`] = B[`images/pre/${n}${i}.webp`]; }); };
  const copies = [moutons]; 
  G.moutons.forEach((m, i) => {
    for (const a of ['', 'p-']) { M.pre[a + 'tondu' + i] = { pos: m.pos, bord: m.bord }; M.pre[a + 'laine' + i] = { pos: m.pos, cases: m.laine }; } M.pre['a-laine' + i] = { pos: m.pos, cases: m.laine };
  });
  for (const nom of ['poney', 'chevre', 'lapins', 'oies']) for (const scene of Object.keys(L).filter((s) => s.split('-')[0] === nom)) for (const [n, g] of Object.entries(G[nom])) {
    const s = `images/lieux/${scene}/`, d = `images/lieux/${nom}/`, P = L[scene].points; copies.push(() => { for (const f of [`bete${n}`, `bete${n}-ombre`, `bete${n}-queue`, 'boue']) if (B[`${d}${f}.webp`]) B[`${s}${f}.webp`] = B[`${d}${f}.webp`]; });
    L[scene].pieces['bete' + n] = { pos: g.pos, bord: g.bord }; if (g.boue) L[scene].pieces.boue = { pos: g.pos, cases: g.boue };
    for (const [p, v] of Object.entries(g.points)) P[(nom === 'lapins' ? p.replace('oreille', 'or') : p) + (n && '-' + n)] = v;
  }
  images(() => copies.forEach((fn) => fn()));
})();
'''
with open(f'{F}/js/betes-grandes-images.js', 'w') as f:      # les images à part : js/suite.js les charge après le premier écran
    f.write("/* Les images de js/betes-grandes.js, à part : elles pèsent lourd et n'arrivent qu'après le premier écran (js/suite.js). Écrit par le même script, ne pas le modifier à la main. */\n" + 'Object.assign(window.Betes, ' + json.dumps(B, indent=0) + ');\n')
with open(f'{F}/js/betes-grandes.js', 'w') as f:
    f.write('/* Fichier écrit par outils/blender/preparer_grands.py : la vache, les moutons, le poney, la chèvre, les lapins et les oies, d\'après les images de Codex. Ne pas le modifier à la main.\n   BetesGrandes : place, contour, repères des os et demi-largeurs (os), cases de boue ou de laine. */\n')
    f.write('window.BetesGrandes = ' + json.dumps(G) + ';' + SUITE)
print({k: len(v) // 1000 for k, v in B.items()}, os.path.getsize(f'{F}/js/betes-grandes.js') // 1000, 'ko'); print(G['vache']['points'], G['chevre']['']['points']['pis'])
