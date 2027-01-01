"""Un aperçu minuscule et flou de chaque décor, montré pendant que la vraie image arrive : jamais d'écran vert, même sur une connexion lente.
js/apercus.js : la ferme aux quatre saisons, avec le premier écran. js/apercus-lieux.js : tous les autres décors, juste après (js/suite.js).
À relancer quand un décor de images/decors/4x3/ change : python3 outils/apercus.py"""
import base64, io, json, pathlib
from PIL import Image, ImageFilter

racine = pathlib.Path(__file__).resolve().parent.parent
def apercu(p):
    im = Image.open(p).convert('RGB').resize((128, 96), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8)); o = io.BytesIO(); im.save(o, 'WEBP', quality=38, method=6); return base64.b64encode(o.getvalue()).decode()
tous = {p.stem: apercu(p) for p in sorted((racine / 'images/decors/4x3').glob('*.webp'))}
ferme = [n for n in tous if n == 'ferme' or n.startswith('ferme-')]
NOTE = '/* Aperçus flous des décors, écrits par outils/apercus.py : ne pas modifier à la main. */\n'
def ecrire(nom, noms):
    (racine / 'js' / nom).write_text(f'{NOTE}window.Apercus = Object.assign(window.Apercus || {{}}, {json.dumps({n: tous[n] for n in noms}, indent=0)});\n', encoding='utf-8', newline='\n'); print(nom, len(noms), (racine / 'js' / nom).stat().st_size)
ecrire('apercus.js', ferme); ecrire('apercus-lieux.js', [n for n in tous if n not in ferme])
