"""Le dessus de la table, vu d'en haut : le fond des jeux de la maison (js/maison.js). Usage : python jeu_table.py <dossier> [largeur] [échantillons]
Ensuite : images/decors/4x3/table.webp (1600 x 1200)."""
from decoupe import *
depart(-1.15); light(44, -40, 2.2, .22, (1, .92, .80)); ta = [mat(f't{i}', c, .5, tuple(v * 1.28 for v in c), 1.5, .25, 30, spec=.15) for i, c in enumerate(((.40, .235, .115), (.44, .26, .13), (.37, .215, .105)))]; b = M(); R.seed(6)
for i in range(13): b.box((0, -1.8 + i * .30, 0), (5.2, .294, .05), ta[i % 3])
b.obj('planches', bevel=.006)
lampe((-1.6, -1.8, 3.2), 26, 2.2); camera((0, -.001, 4.4), (0, 0, 0), 50); render(OUT + '/table.jpg')
