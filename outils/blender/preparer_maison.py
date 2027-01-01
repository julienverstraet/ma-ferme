"""La pièce de la maison. Python du système (Pillow).
Avant le rendu  : python3 preparer_maison.py textures <dossier>   → images collées sur les cartes, les photos, le puzzle et le damier
Après le rendu  : python3 preparer_maison.py <dossier>            → images/decors/4x3/maison.webp (fenêtre transparente) ; les places des objets s'affichent"""
import os, sys, json
from PIL import Image, ImageDraw
F = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); I = F + '/images/'
def ico(n, t): im = Image.open(f'{I}icones/{n}.' + ('webp' if n[:2] in ('d-', 'l-', 'e-') else 'png')).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((t, t), Image.LANCZOS); return im
def coller(fond, im, x, y): fond.alpha_composite(im, (round(x - im.width / 2), round(y - im.height / 2)))
def textures(D):
    os.makedirs(D, exist_ok=True)
    for n, c in dict(vache=(214, 232, 206), mouton=(206, 224, 240), poule=(250, 234, 196), canard=(214, 236, 240), lapin=(244, 226, 220)).items():      # photo au bord blanc, et carte
        q = Image.new('RGBA', (400, 460), (250, 248, 242, 255)); ImageDraw.Draw(q).rectangle((24, 24, 376, 372), fill=(*c, 255)); coller(q, ico(n, 320), 200, 200); q.convert('RGB').save(f'{D}/photo-{n}.png')
        q = Image.new('RGBA', (360, 480), (252, 250, 244, 255)); d = ImageDraw.Draw(q); d.rounded_rectangle((18, 18, 342, 462), 30, fill=(*c, 255)); coller(q, ico(n, 290), 180, 240); q.convert('RGB').save(f'{D}/carte-{n}.png')
    q = Image.new('RGB', (360, 480), (46, 96, 66)); d = ImageDraw.Draw(q)
    for i in range(-12, 24): d.line((i * 40, 0, i * 40 + 480, 480), fill=(66, 124, 86), width=9); d.line((i * 40, 480, i * 40 + 480, 0), fill=(66, 124, 86), width=9)
    d.rounded_rectangle((8, 8, 352, 472), 26, outline=(246, 242, 228), width=16); q.save(D + '/dos.png')
    q = Image.open(I + 'decors/4x3/ferme.webp').convert('RGB').resize((1200, 900)); d = ImageDraw.Draw(q)
    for x in (0, 1, 2): 
        for y in (0, 1, 2):
            if (x, y) in ((2, 0), (1, 2)): d.rectangle((x * 400, y * 300, x * 400 + 400, y * 300 + 300), fill=(196, 160, 112))
    for i in (1, 2): d.line((i * 400, 0, i * 400, 900), fill=(60, 48, 34), width=7); d.line((0, i * 300, 1200, i * 300), fill=(60, 48, 34), width=7)
    for cx, cy, s in ((400, 150, 1), (800, 450, -1), (400, 450, -1), (800, 750, 1)): d.ellipse((cx - 38 + 26 * s, cy - 38, cx + 38 + 26 * s, cy + 38), outline=(60, 48, 34), width=7)
    q.save(D + '/puzzle.png')
    q = Image.new('RGBA', (900, 900), (214, 178, 126, 255)); d = ImageDraw.Draw(q)
    for i in range(3):
        for j in range(3): d.rounded_rectangle((i * 290 + 25, j * 290 + 25, i * 290 + 295, j * 290 + 295), 34, fill=(236, 210, 166, 255), outline=(120, 82, 44, 255), width=7)
    for n, i, j in (('poule', 0, 0), ('poule', 1, 1), ('vache', 2, 0), ('vache', 0, 2), ('poule', 2, 2)): coller(q, ico(n, 215), i * 290 + 160, j * 290 + 160)
    q.convert('RGB').save(D + '/damier.png')
def fin(D):
    im = Image.open(D + '/maison.png').convert('RGBA').resize((1600, 1200), Image.LANCZOS); im.save(I + 'decors/4x3/maison.webp', quality=86, method=5, alpha_quality=90); print(os.path.getsize(I + 'decors/4x3/maison.webp') // 1024, 'Ko'); print(open(D + '/maison.json').read())
if sys.argv[1] == 'textures': textures(sys.argv[2])
else: fin(sys.argv[1])
