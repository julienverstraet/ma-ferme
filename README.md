# Ma ferme

Un jeu de ferme calme, en français, pour les enfants à partir de 6 ans qui savent déjà lire.

![La ferme vue d'en haut, au printemps](images/decors/4x3/ferme-printemps.webp)

L'enfant choisit son fermier, donne un nom à ses animaux et s'occupe de sa ferme à son rythme. Il n'y a ni chronomètre, ni partie perdue, ni punition. Aucun animal ne tombe malade, et la saison change seulement quand l'enfant le demande.

## Dans le jeu

- **Les animaux** : vaches, moutons, poules et canards, puis lapins, oies, chèvre, poney et chat à débloquer. L'enfant nomme chacun à la première rencontre.
- **Les petits** : de temps en temps, un veau, un agneau ou un poussin naît. Il faut le nourrir et jouer avec lui jusqu'à ce qu'il soit grand.
- **Les cultures** : un potager de six bacs, trois champs, un tracteur et une moissonneuse à conduire du doigt.
- **Les autres lieux** : moulin, cuisine, fromagerie, marché, verger, rucher, serre, compost, hangar, atelier mécanique et cour de la grange.
- **Les quatre saisons**, chacune avec ses travaux.
- **La maison**, où l'on entre pour jouer : mémoire, puzzle, mots à écrire et trois en ligne.
- **Des projets à inventer** : préparer un marché ou composer sa commande, décorer son étal au village, faire la fête avec les voisins, tricoter un bonnet que son fermier portera, comparer deux vues de sa ferme pour en faire une devinette.
- **Des missions facultatives**, des enquêtes de plus en plus difficiles, un chien de berger et un album photo.
- **Des découvertes** : une devinette ou un « Le savais-tu ? » après chaque atelier, à retrouver dans le carnet du fermier.

Les consignes et les devinettes peuvent être écoutées, avec la voix française de l'appareil.

## Jouer

Sur l'écran d'accueil, cherche l'épouvantail souriant dans le champ de blé, avec « Ma ferme » sous le dessin. Dans les favoris du navigateur, tu reconnaîtras son chapeau de paille et son sourire.

- **En ligne** : <https://julienverstraet.github.io/ma-ferme/>
- **Sur un ordinateur** : télécharger le dossier complet, puis ouvrir `index.html` d'un double-clic. Il n'y a rien à installer.
- **Sur iPhone ou iPad** : ouvrir l'adresse en ligne dans Safari, puis choisir « Partager » et « Sur l'écran d'accueil ». Le jeu s'ouvre alors en plein écran, et il fonctionne sans connexion une fois chargé : la première fois, laisser le jeu ouvert quelques minutes en Wi-Fi (environ 55 Mo).

Le jeu se joue à l'horizontale, au doigt ou à la souris.

## Vie privée

Il n'y a ni compte, ni publicité, ni achat. Le prénom, les noms des animaux et la partie restent sur l'appareil : le jeu ne les envoie nulle part.

La partie est gardée par le navigateur, qui peut l'effacer. La page « Parents » permet d'enregistrer un fichier de secours, à reprendre sur le même appareil ou sur un autre.

## Technique

Le jeu est écrit en HTML, CSS et JavaScript, sans bibliothèque ni étape de construction. Les décors et les objets sont des images calculées avec Blender. Les fermiers, les animaux et les illustrations des cartes ont été créés avec GPT (Codex). Les engins et quelques animaux sont animés en WebGL.

| Dossier ou fichier | Contenu |
| --- | --- |
| `index.html` | La page du jeu |
| `js/` | Le code, avec un fichier par atelier |
| `css/` | L'habillage |
| `images/` | Les décors, les animaux, les objets et les icônes |
| `polices/` | La police Andika et sa licence |
| `sw.js`, `fichiers.js` | Le jeu sans connexion |
| `docs/` | Le plan, le journal partagé, les audits et les planches |
| `outils/` | Les scripts Blender, la préparation des images et la publication |
| `tests/` | Les tests automatiques : `node --test` |
| `AGENTS.md`, `CLAUDE.md` | Les règles suivies par Codex et Claude |

Pour participer ou reprendre le projet, commencer par `AGENTS.md`, puis `docs/PLAN.md` et `docs/JOURNAL.md`.

## Auteurs

Un projet de **Julien Verstraet**, réalisé avec l'aide de **GPT (Codex, d'OpenAI)** et de **Claude (d'Anthropic)**.

## Licence

Le jeu est publié sous [licence MIT](LICENSE), © 2026 Julien Verstraet. Chacun peut l'utiliser, le modifier et le partager, à condition de conserver la mention de l'auteur et le texte de la licence.

Les fermiers, les portraits d'animaux et les cartes illustrées sont des images générées par IA avec Codex (OpenAI), puis découpées et animées par Claude.

Les éléments suivants viennent d'autres auteurs et gardent leurs propres conditions :

- **Police** : [Andika](https://software.sil.org/andika/), © SIL International, sous [licence SIL Open Font 1.1](polices/LICENCE-OFL.txt).
- **Mains du jeu**, et visages de départ gardés dans `outils/blender/` : créés à partir des modèles du projet [MakeHuman](http://www.makehumancommunity.org/), dans le domaine public (CC0).
- **Sons** : enregistrements de Freesound dans le domaine public (CC0), pris dans la collection [ESC-50](https://github.com/karolpiczak/ESC-50) et raccourcis.

| Son | Auteur | Source |
| --- | --- | --- |
| Coq | JarredGibb | [233160](https://freesound.org/s/233160/) |
| Poule | musicradiocreative | [197103](https://freesound.org/s/197103/) |
| Vache | felix.blume | [163727](https://freesound.org/s/163727/) |
| Mouton | odilonmarcenaro | [121951](https://freesound.org/s/121951/) |
| Chien | InDaHouse20 | [114587](https://freesound.org/s/114587/) |
| Oiseaux | keweldog | [181132](https://freesound.org/s/181132/) |
| Plouf | Adam_N | [164594](https://freesound.org/s/164594/) |
| Eau | vibe_crc | [51433](https://freesound.org/s/51433/) |
| Moteur | ibirdfilm | [128160](https://freesound.org/s/128160/) |
| Vent | klangfabrik | [117504](https://freesound.org/s/117504/) |
