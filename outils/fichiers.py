"""Liste les fichiers du jeu dans fichiers.js, pour qu'il marche sans internet une fois installé, même dans un lieu jamais ouvert.
Chaque fichier a son empreinte : sw.js ne retélécharge que ce qui a changé.
Les images .jpg sont d'anciens rendus que le jeu n'utilise plus : elles ne comptent pas.
À relancer après tout changement dans css, js, images ou polices : python3 outils/fichiers.py (le test « fichiers » le rappelle)."""
import hashlib, json, pathlib

racine = pathlib.Path(__file__).resolve().parent.parent
L = sorted(p for d in ('css', 'images', 'js', 'polices') for p in (racine / d).rglob('*') if p.is_file() and p.suffix != '.jpg') + [racine / 'index.html', racine / 'manifest.webmanifest']
noms = [p.relative_to(racine).as_posix() for p in L]
empreinte, une = hashlib.sha256(), []
for nom, p in zip(noms, L):
    h = hashlib.sha256(p.read_bytes())
    empreinte.update(nom.encode() + b'\0' + h.digest())
    une.append(h.hexdigest()[:16])
texte = f"/* Écrit par outils/fichiers.py : ne pas modifier à la main. */\nself.EDITION = '{empreinte.hexdigest()[:12]}';\nself.FICHIERS = {json.dumps(noms, ensure_ascii=False, indent=0)};\nself.EMPREINTES = {json.dumps(une, indent=0)};\n"
(racine / 'fichiers.js').write_text(texte, encoding='utf-8', newline='\n')
print(len(noms), 'fichiers,', sum(p.stat().st_size for p in L) // 1024, 'Ko')
