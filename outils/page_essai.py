"""Prépare la page d'essai en ligne : elle accepte 512 fichiers au plus, et le jeu en a plus du double.

    python3 outils/page_essai.py <dossier de sortie>

Les petites images de `images/lieux/`, `images/amenagement/`, `images/potager/`, `images/hiver/`, `images/village/`, `images/tricot/`, `images/recompenses/`, `images/mains/` et `images/cartes/` y sont regroupées, un paquet par dossier
(`paquets/….js`), chargé quand on ouvre le lieu. Le jeu lui-même ne change pas : seul l'`index.html` de la
page d'essai charge en plus `paquets/lire.js`, qui remplace le chemin d'une image par son contenu.
"""
import base64, json, pathlib, shutil, sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
LIRE = """/* Page d'essai seulement (écrit par outils/page_essai.py) : les images des lieux sont lues dans des paquets. */
(() => {
  'use strict';
  const DOSSIER = /^images\\/(lieux\\/[^/]+|amenagement|potager|hiver|village|tricot|recompenses|mains|cartes\\/lieux|cartes)\\/(.+)$/, CONNUS = new Set(LISTE), pleins = {}, attentes = {}, voulus = new WeakMap();
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), attribut = Element.prototype.setAttribute, lire = Element.prototype.getAttribute;
  window.Paquet = (dossier, images) => { pleins[dossier] = images; };
  const charger = (d) => attentes[d] || (attentes[d] = new Promise((fini) => {
    const s = document.createElement('script'); s.src = `paquets/${d.replace('/', '-')}.js`; s.onload = s.onerror = fini; document.head.append(s);
  }));
  function poser(im, u) {
    const m = DOSSIER.exec(u); voulus.set(im, u);
    if (!m || !CONNUS.has(m[1])) { src.set.call(im, u); return; }
    const mettre = () => { const contenu = pleins[m[1]] && pleins[m[1]][m[2]]; src.set.call(im, contenu ? `data:image/webp;base64,${contenu}` : u); };
    if (pleins[m[1]]) mettre(); else charger(m[1]).then(() => { if (voulus.get(im) === u) mettre(); });
  }
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(u) { poser(this, String(u)); } });
  HTMLImageElement.prototype.setAttribute = function (k, v) { if (k === 'src') poser(this, String(v)); else attribut.call(this, k, v); };
  HTMLImageElement.prototype.getAttribute = function (k) { return k === 'src' && voulus.has(this) ? voulus.get(this) : lire.call(this, k); }; // l'album note le chemin
})();
"""


def main(sortie):
    sortie = pathlib.Path(sortie)
    if sortie.exists():
        sys.exit(f"{sortie} existe déjà : choisis un dossier neuf.")
    (sortie / 'paquets').mkdir(parents=True)
    dossiers = {}
    for x in sorted((RACINE / 'images').rglob('*')):
        if not x.is_file():
            continue
        c = x.relative_to(RACINE / 'images')
        if c.parts[0] in ('lieux', 'amenagement', 'potager', 'hiver', 'village', 'tricot', 'recompenses', 'mains', 'cartes') and x.suffix == '.webp':
            dossiers.setdefault(c.parent.as_posix(), {})[c.name] = base64.b64encode(x.read_bytes()).decode()
        else:
            (sortie / 'images' / c).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(x, sortie / 'images' / c)
    for d, images in dossiers.items():
        (sortie / 'paquets' / (d.replace('/', '-') + '.js')).write_text(f'window.Paquet({json.dumps(d)}, {json.dumps(images, indent=0)});\n')
    (sortie / 'paquets/lire.js').write_text(LIRE.replace('LISTE', json.dumps(sorted(dossiers))))
    for d in ('css', 'js', 'polices'):
        shutil.copytree(RACINE / d, sortie / d)
    page = (RACINE / 'index.html').read_text()
    repere = '<script src="js/donnees.js"></script>'
    assert page.count(repere) == 1
    (sortie / 'index.html').write_text(page.replace(repere, '<script src="paquets/lire.js"></script>\n' + repere))
    print(sum(1 for x in sortie.rglob('*') if x.is_file()), 'fichiers')


if __name__ == '__main__':
    main(sys.argv[1])
