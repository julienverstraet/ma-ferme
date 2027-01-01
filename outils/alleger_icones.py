"""Les icônes de la réserve (d-…), des lieux (l-…) et des mots (e-…) pèsent lourd en PNG : on les garde en WebP transparent.
À lancer après un script de outils/blender qui en a dessiné de nouvelles : python3 outils/alleger_icones.py (demande Pillow).
Le nom ne change pas, seulement la fin ; js/interface.js (cheminIcone) sait laquelle demander."""
import glob, os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'icones')
avant = apres = 0
for p in sorted(glob.glob(os.path.join(D, '[del]-*.png'))):
    q = p[:-4] + '.webp'; Image.open(p).convert('RGBA').save(q, 'webp', quality=90, method=5, alpha_quality=100)
    avant += os.path.getsize(p); apres += os.path.getsize(q); os.remove(p)
print(f'{avant // 1024} Ko -> {apres // 1024} Ko')
