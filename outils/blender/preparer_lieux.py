"""Rendus de jeu_amis.py et jeu_lieux.py -> décors, images/lieux/, icônes des produits et js/lieux-morceaux.js, js/betes-lieux.js.
Usage : python preparer_lieux.py <rendus> <dossier Farm> [dossier de icones_lieux.py]. Un lieu dont le fichier lieu-<nom>.json manque garde ce qui avait été préparé avant."""
import sys, os, json, io, base64, glob
import cv2, numpy as np
from PIL import Image
S, F = sys.argv[1:3]; IC = sys.argv[3] if len(sys.argv) > 3 else None; D = f'{F}/images'
sys.argv = [sys.argv[0], '/nulle-part', '/tmp/prep-vide']; os.makedirs('/tmp/prep-vide/js', exist_ok=True); os.makedirs('/tmp/prep-vide/images', exist_ok=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from preparer_objets import nettoyer, contour, cases, separer, rogner, ecrire_bete      # sans rendus, ce module n'écrit rien dans le jeu
ANIMAUX = {'poney': ['bete', 'boue'], 'chevre': ['bete', 'boue'], 'lapins': ['bete0', 'bete1', 'bete2'], 'oies': ['bete0', 'bete1']}
def lire_js(nom, debut):
    f = f'{F}/js/{nom}.js'
    if not os.path.exists(f): return {}
    t = open(f).read(); return json.loads(t[t.index(debut) + len(debut):].rstrip().rstrip(';'))
J, B = lire_js('lieux-morceaux', 'window.LieuxMorceaux = '), {}
if os.path.exists(f'{F}/js/betes-lieux.js'):
    t = open(f'{F}/js/betes-lieux.js').read(); d = 'Object.assign(window.Betes, '; B = json.loads(t[t.index(d) + len(d):].rstrip()[:-2])
def sans_ombre(im):
    a = np.asarray(im).copy(); a[a[..., :3].max(2) < 14, 3] = 0; q = Image.fromarray(a); b = q.getbbox(); return q.crop(b) if b else q
def vignette(im, chemin, t=256):
    im = sans_ombre(im); b = im.getchannel('A').point(lambda v: 255 * (v > 110)).getbbox(); im = im.crop((max(0, b[0] - 6), max(0, b[1] - 6), min(im.width, b[2] + 6), min(im.height, b[3] + 6))) if b else im; im.thumbnail((t, t), Image.LANCZOS); o = Image.new('RGBA', (t, t)); o.paste(im, ((t - im.width) // 2, (t - im.height) // 2)); o.save(chemin)
def devant(im, pos, autre, po):
    """La botte de paille est en partie cachée par la botte de foin : son contour ne garde que ce qu'on voit."""
    a = np.asarray(im).copy(); m = np.zeros((1200, 1600), np.uint8); x, y = round(po[0] * 1600), round(po[1] * 1200); b = np.asarray(autre)[..., 3]; m[y:y + b.shape[0], x:x + b.shape[1]] = b
    x, y = round(pos[0] * 1600), round(pos[1] * 1200); v = (a[..., 3] > 128) & (m[y:y + a.shape[0], x:x + a.shape[1]] < 128); v = cv2.morphologyEx(v.astype(np.uint8), cv2.MORPH_OPEN, np.ones((25, 25), np.uint8))
    n, l, st, _ = cv2.connectedComponentsWithStats(v); a[..., 3] = (l == 1 + st[1:, 4].argmax()) * 255; return Image.fromarray(a)
# Un objet caché derrière un autre est déplacé : { lieu: { pièce ou point: (à droite, vers le bas) } }.
# Images de l'objet dans la main (sans son ombre) : seulement pour les pièces que l'on prend (objets sans « tenu », cibles des étapes « cueillir »).
TENUS = set('biberon boite graines attente boule0 boule2 c1 c3 c5 c7 cle cricsol cruche cuillere enfumoir fromage0 fromage1 fromage2 goupille grain leg0 leg1 leg2 levain leve0 leve1 leve2 louche motte oeuf0 oeuf1 pain panier pelle piquet plume0 plume1 plume2 plume3 pomme0 pomme1 pomme2 pomme3 pomme4 pomme5 pomme6 pomme7 pot pot-farine presure range0 range1 range2 range3 rayonvide sac0 sac1 sac2 sachet scion seau seau2 sel toit usee'.split())
DECALE = {'poney': {n: (.245, -.012) for n in ('crotte0', 'paille0', 'sale0')}, **{v: {'pomme1': (0, .025), 'pomme3': (.012, .052), 'pomme6': (0, .035), 'pomme7': (-.172, .1)} for v in ('verger-ete', 'verger-automne')}}      # pommes : sinon cachées par la consigne sur téléphone
for f in sorted(glob.glob(f'{S}/lieu-*.json')):
    nom = os.path.basename(f)[5:-5]; P = json.load(open(f)); [v.__setitem__(slice(0, 2), [v[0] + DECALE[nom][n][0], v[1] + DECALE[nom][n][1]]) for q in ('pos', 'points') for n, v in P[q].items() if n in DECALE.get(nom, {})]; O = f'{D}/lieux/{nom}'; os.makedirs(O, exist_ok=True); pieces = {}
    for n, pos in P['pos'].items():
        im = nettoyer(Image.open(f'{S}/{nom}--{n}.png')); q = pieces[n] = dict(pos=[round(v, 4) for v in pos])
        if n == 'boue':
            v = np.asarray(nettoyer(Image.open(f'{S}/{nom}--bete.png'))).astype(int); pv = P['pos']['bete']; W, H = 1600, 1200
            b = np.asarray(im).copy(); dx, dy = round((pos[0] - pv[0]) * W), round((pos[1] - pv[1]) * H); w = np.zeros(b.shape[:2], np.uint8)
            y0, x0 = max(0, -dy), max(0, -dx); y1, x1 = min(b.shape[0], v.shape[0] - dy), min(b.shape[1], v.shape[1] - dx)
            e = np.abs(v[y0 + dy:y1 + dy, x0 + dx:x1 + dx, :3] - b[y0:y1, x0:x1, :3]).max(2); w[y0:y1, x0:x1] = (cv2.medianBlur(e.clip(0, 255).astype(np.uint8), 5) > 26) * 255
            w = cv2.GaussianBlur(cv2.dilate(w, np.ones((5, 5), np.uint8)), (0, 0), 2); b[..., 3] = np.minimum(b[..., 3], w); im = Image.fromarray(b); q['cases'] = cases(im, False)
        elif n == 'ballot' and 'foinbotte' in P['pos'] and nom in ('poney', 'chevre'): q['bord'] = contour(devant(im, pos, Image.open(f'{S}/{nom}--foinbotte.png'), P['pos']['foinbotte']), pos)
        else: q['bord'] = contour(im, pos)
        if n in ANIMAUX.get(nom.split('-')[0], []):      # les quatre saisons
            k = f"{S}/{nom}--{'bete' if n == 'boue' else n}-masque.png"; ombre = None
            if os.path.exists(k): im, ombre = (rogner(im, Image.open(k)), None) if n == 'boue' else separer(Image.open(f'{S}/{nom}--{n}.png'), Image.open(k))
            ecrire_bete(B, f'images/lieux/{nom}/{n}.webp', im, ombre)
        else:
            im.save(f'{O}/{n}.webp', quality=86, method=5); t = sans_ombre(im); q['tenu'] = dict(l=round(t.width / im.width * pos[2], 4), k=round(t.height / t.width, 4))
            r = min(1, 420 / max(t.size)); n in TENUS and t.resize((max(1, round(t.width * r)), max(1, round(t.height * r))), Image.LANCZOS).save(f'{O}/tenu-{n}.webp', quality=86, method=5)
    J[nom] = dict(pieces=pieces, points={k: [round(q, 4) for q in v] for k, v in P['points'].items()})
for f, n in (('compost--fumier0', 'd-fumier'), ('compost--panier', 'd-feuilles'), ('chargement--oeufs', 'l-remorque')):      # icônes prises dans une découpe
    if os.path.exists(f'{S}/{f}.png'): vignette(nettoyer(Image.open(f'{S}/{f}.png')), f'{D}/icones/{n}.png')
for f in glob.glob(f'{S}/*-vide.jpg'): Image.open(f).convert('RGB').save(f'{D}/decors/4x3/{os.path.basename(f)[:-9]}.webp', quality=86, method=5)
for f in glob.glob(f'{S}/denree--*.png'): vignette(Image.open(f).convert('RGBA'), f'{D}/icones/d-{os.path.basename(f)[8:-4]}.png')
for f in (glob.glob(f'{IC}/l-*.png') + glob.glob(f'{IC}/echarpe-*.png')) if IC else []: vignette(Image.open(f).convert('RGBA'), f'{D}/icones/{os.path.basename(f)}')
with open(f'{F}/js/lieux-morceaux.js', 'w') as f:
    f.write('/* Fichier écrit par outils/blender/preparer_lieux.py : ne pas le modifier à la main.\n   pieces : pos [x, y, largeur, hauteur] en fraction du décor, bord (repère 1000 x 750), tenu (l : largeur en main, k : hauteur / largeur), cases de boue. points : repères utiles. */\nwindow.LieuxMorceaux = ' + json.dumps(J, separators=(',', ':')).replace('},"', '},\n"') + ';\n')
with open(f'{F}/js/betes-lieux.js', 'w') as f:
    f.write('/* Fichier écrit par outils/blender/preparer_lieux.py : les nouveaux animaux (js/marionnettes.js). Ne pas le modifier à la main. */\nObject.assign(window.Betes, ' + json.dumps(B, indent=0) + ');\n')
