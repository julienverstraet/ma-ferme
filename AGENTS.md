# Jeu de la ferme : règles communes à Claude et Codex

Jeu calme pour un enfant de 6 ans qui lit déjà. Répondre à Julien en français, en le tutoyant.
À lire avant de travailler : `docs/PLAN.md` (le jeu), puis `docs/JOURNAL.md` (où on en est).

## Organisation
- Un seul assistant par module à la fois. Avant de commencer, inscrire son nom dans « En cours » du journal.
- À la fin, compléter le journal : ce qui est fait, ce qui reste, les pièges rencontrés.
- Avant de remplacer des fichiers, en garder une copie datée dans `outils/versions/` (jamais envoyée en ligne). Garder les deux dernières, mettre les plus anciennes à la Corbeille.
- Une décision de Julien s'inscrit dans « Décisions » du journal. Si elle modifie le jeu, corriger aussi le plan.
- Julien a validé le plan et les planches le 27 décembre 2026. Suivre les étapes du plan dans l'ordre, une version jouable à chaque fois.

## Le jeu
- Aucun chronomètre, aucune partie perdue, aucune punition. Rien ne meurt, rien ne tombe malade.
- La saison change seulement quand l'enfant le demande.
- Consignes : une phrase courte, en 24 px au moins sur tablette. Boutons de 60 px au moins.
- Chaque bouton associe une petite icône à son texte.
- Tactile d'abord, à l'horizontale ; la souris doit aussi fonctionner. Tests sur iPhone, iPad et PC.
- Chaque consigne et chaque devinette a son bouton d'écoute (voix de synthèse française).
- Après chaque atelier : une découverte, en devinette ou en « Le savais-tu ? ». Environ douze par atelier, sans répétition avant la fin de la série, rangées dans le carnet du fermier. Vérifier chaque fait et noter sa source.
- L'enfant choisit son avatar, son prénom et le nom des animaux. Afficher ces noms en texte simple, jamais en HTML. Rien n'est envoyé sur Internet.
- Les récoltes débloquent des décorations, du matériel, des légumes et des animaux.

## Technique
- HTML, CSS et JavaScript sans bibliothèque ; `canvas` 2D pour les champs et les petits effets.
- Le jeu doit s'ouvrir d'un double-clic sur `index.html`, sans serveur : scripts classiques seulement, pas de module ES ni de `fetch` vers un fichier local.
- `js/donnees.js` : animaux, saisons, lieux de la vue d'ensemble. `js/sauvegarde.js` : format et relecture. `js/voix.js` : lecture à voix haute, après `js/prononcer.js` qui écrit les mots difficiles comme ils se disent. `js/interface.js` : outils partagés (`h()`, icônes, boutons, écoute). `js/decouvertes.js` : découvertes et leurs sources, écran devinette. `js/atelier.js` : ce que les ateliers partagent (consigne, barre d'outils, main de l'enfant, `prises()` pour les objets à prendre, `lueurs()` pour les contours, niveaux d'aide, eau, lait, `frotter()` pour brosser ou tondre). `js/marionnettes.js` : animaux articulés (cou, tête, queue), en WebGL, à plat si l'appareil le refuse. `js/engins3d.js` et `js/conduite.js` : engins, et conduite vers le point montré par le doigt. `js/recompenses.js`, `js/sons.js`, `js/plein-ecran.js` : surprises, bruits, plein écran. `js/poulailler.js`, `js/potager.js`, `js/champs.js`, `js/etable.js` et `js/pre.js` : un fichier par atelier. `js/morceaux.js` et `js/betes-donnees.js` : place et contour des images, animaux articulés, écrits par `preparer_objets.py`. `js/saisons.js` : page des saisons, pétales, feuilles et neige. `js/hiver.js` : les deux ateliers de l'hiver, laver les engins (à la place des champs) et ranger les graines (à la place du potager). `js/morceaux-saisons.js` : écrit par `preparer_saisons.py`. `js/jeu.js` : écrans et navigation. `css/jeu.css` : tout l'habillage.
- Dimensions en `calc(var(--u) * n)` : `n` est la taille sur la planche 1280 × 720.
- Décors du jeu : `images/decors/4x3/` (1600 × 1200). Un écran large rogne le haut et le bas ; garder l'essentiel dans la bande centrale.
- Dans les phrases, `{marguerite}` est remplacé par le nom choisi. Construire l'écran avec `h()`, jamais avec `innerHTML`.
- Nouveaux lieux et soins aux animaux gagnés : une description dans `js/lieux.js` ou `js/amis.js`, jouée par `js/parcours.js` (mode d'emploi en tête du fichier). Positions des images dans `js/lieux-morceaux.js`, écrit par `preparer_lieux.py`. Marché : `js/marche.js` ; livraisons : `js/route.js` ; stocks : `js/reserve.js` ; missions : `js/missions.js`.
- Réserve : un gain et une dépense se notent ensemble, dans `finirLieu()`, une seule fois. Un ingrédient prêté ne donne pas de panier. Une livraison non plus : elle ne fait que compter (`compter()`).
- Un nouvel atelier d'un autre genre : un fichier `js/<atelier>.js` qui rend `ecran(jeu)` et `resume(état)`, sa série dans `SERIES`, son nom dans `ATELIERS` de `js/sauvegarde.js` et de `js/jeu.js`.
- Extensions : la cour et sa fourche (`js/fourche.js` calcule, `js/cour.js` dessine, engin 3D dans `js/chargeur-donnees.js`), les constructions sur quadrillage (`js/reseau.js` calcule, `js/construire.js` dessine, pièces 3D dans `js/construire-donnees.js`), la météo (`js/meteo.js`, ordre du temps dans `CIELS` de `js/sauvegarde.js`). Les fichiers `*-donnees.js` sont écrits par Blender : ne pas les modifier à la main.
- Autres extensions : remorque (`js/remorque.js`, règles dans `js/reseau.js`), chien (`js/troupeau.js` calcule, `js/chien.js` dessine), enquêtes (`js/enquetes.js`), album (`js/album.js`), aménagement (`js/terrain.js` calcule, `js/amenager.js` dessine, images dans `js/amenagement-morceaux.js`), panneaux et trajet automatique dans `js/route.js`.
- Petits (`js/petits.js`), noms (`js/noms.js`) : un animal se nomme à la première rencontre, jamais à l'accueil. Naissance, croissance et passage chez les grands : fonctions pures de `js/sauvegarde.js`. Pas de chiot ni de chaton. Chat et niche : `compagnon()` dans `js/petits.js`. Leur repas : `js/repas.js`, images `images/petits/repas-*` écrites par `preparer_repas.py`.
- Animaux articulés des ateliers : images et os dans `js/betes-grandes.js` et `js/betes-petits.js`, images copiées dans `js/betes-grandes-images.js` et `js/betes-petits-images.js`, écrits par `preparer_grands.py` et `preparer_petits.py` ; ne pas les modifier à la main.
- Cartes illustrées : `images/cartes/<id>.webp`, 420 × 280, nommées par l'identifiant stable de la mission, de la famille ou du lieu. Un nouvel identifiant demande son image.
- Places des objets autour des animaux : `js/placements.js`, chargé après les morceaux ; il corrige les positions sans toucher aux fichiers écrits par les scripts. Cadre de chaque atelier : `CADRES` dans `js/atelier.js`, à compléter pour un nouvel atelier.
- Animaux qui se déplacent : `js/chemins.js` (fonctions pures, testées) donne un trajet qui contourne les objets. Lui donner ce qui est posé à cet instant, jamais une liste fixe.
- Prendre dans un récipient puis verser dans un autre : `puise` dans une étape de `js/parcours.js`, outils `puisoir()` de `js/atelier.js`.
- Une étape de type `attendre` dans `js/parcours.js` affiche « Voir la suite » : le temps passe seulement quand l'enfant le demande.
- Saisons : `changerSaison(ferme)` et `apresTravail(parcelle, saison)` dans `js/sauvegarde.js` décident de tout ce qui change ; ce sont des fonctions pures, testées. Un travail en retard attend, il ne se perd jamais. Calendrier des semis : `SEMIS` dans `js/potager.js`. Les images d'une saison s'appellent `<décor>-<saison>.webp` ; celles de l'été n'ont pas de suffixe.
- La main : `main.faire([étapes])` fait un geste (aucun ne se perd si l'enfant touche vite), `main.montrer([étapes])` mime le geste attendu après un moment réglé par le niveau d'aide, `main.apres(fn)` attend la fin du geste, `main.suivre()` la fait suivre le doigt. Poses : `ouverte`, `poing`, `pince`, `doigt`. Tout nouveau geste du jeu passe par elle.
- Un outil agit par son bout visible : `TENUS` dans `js/atelier.js`, et `bout: true` dans les étapes de la main.
- Un travail suit toujours le même ordre : la consigne nomme l'objet, il brille, l'enfant le prend, la cible brille, l'enfant agit. Un atelier fini passe par `finirAtelier()` et se repose (`REPOS`) ; le potager, les champs et l'hiver passent par `gagner()`, puis `solder()` après la découverte. Le message de fin passe par `repos()` : court, à fermer, et l'enfant peut rester regarder.
- Maison : `js/jeux.js` calcule les quatre jeux (fonctions pures, testées), `js/maison.js` dessine la pièce et les jeux. Un jeu fini passe par `finirJeu()` et donne un panier.
- Mes projets : `js/projets.js` ne contient que des règles (recettes, commandes, chargements, motifs, différences), sans lire la page ni modifier la ferme. Débits et gains : seulement dans `js/sauvegarde.js` (`commander()`, `servir()`, `acheterVillage()`, `commencerBonnet()`, `finirBonnet()`, `finirPaire()`), avec le numéro de la réalisation. Dernier geste : `jeu.valider(fn)`, qui relit la ferme avant d'écrire et répond « oui », « non », « echec » ou « perime ». Écrans : `js/mes-projets.js`, `js/village.js`, `js/tricot.js`, `js/bonnet.js`, `js/paires.js`, `js/fete.js`. `js/village-morceaux.js`, `js/tricot-donnees.js` et `js/debout-donnees.js` sont écrits par des scripts.
- Chien et chat debout : `js/debout.js`, une seule toile 2D ; les os gardent leur longueur et chaque patte son appui. Placé par `js/parcours.js`, qui garde l'ancien échange court en mouvement réduit.
- Icônes : `icone(nom)` ou `cheminIcone(nom)` (`js/interface.js`), jamais un chemin écrit à la main. Les `d-`, `l-` et `e-` sont en WebP.
- Enquêtes : règles et indices dans `js/mysteres.js`, outils (grille des suspects, loupe, comptage) dans `js/enquetes-plus.js`.
- Lancement : `index.html` montre « La ferme arrive… » jusqu'au premier `afficher()`. Les gros fichiers (pièces 3D, images des animaux, sons) arrivent ensuite, un par un, par `js/suite.js` : un lieu qui en a besoin est noté dans `BESOINS` et montre un écran d'attente. Un nouveau gros fichier va dans cette liste, jamais dans `index.html` : les scripts du premier écran restent sous 1,35 Mo (`tests/depart.test.js`). Ne jamais laisser `#jeu` vide.
- Mise à jour : `window.MiseAJour` (`js/plein-ecran.js`) suit la nouvelle édition ; `mettreAJour()` (`js/jeu.js`) recharge le jeu à l'accueil seulement, jamais pendant un travail.
- Prix des surprises : `COUTS`. En changer un : mettre l'ancien dans `ANCIENS_COUTS`, pour que le solde des parties en cours ne bouge pas.
- Version : `VERSION` dans `js/donnees.js`, à changer avant chaque mise en ligne ; elle s'affiche dans « Pour les parents ».
- Réserve et missions : tout ce qui est ramassé compte au geste, par `ranger()` ou `ramasser()` (`js/sauvegarde.js`), jamais à la fin de l'atelier.
- Vue de la ferme : aucune étiquette `.lieu` sur une récompense posée. Sur téléphone, première touche pour lire le lieu en grand en haut, seconde pour entrer (`deuxTouches()` dans `js/jeu.js`) ; une seule touche sur tablette et PC.
- Petit écran : `(max-height: 599px), (max-width: 899px)`, toujours les deux. À essayer aussi en 568 × 320 et 740 × 340 (Safari avec sa barre). Rien ne doit cacher le champ : les boutons s'effacent avec la classe `roule`.
- Sauvegarde : numéro `VERSION` dans `js/sauvegarde.js`. Si le format change, l'augmenter et savoir relire les anciens.
- Décors et icônes : modifier le script de `outils/blender/` et recalculer, ne pas retoucher l'image.
- Vérifier avant de rendre : `node --test`, puis un essai en 1440 × 810 (PC), 1024 × 768 (iPad) et 844 × 390 (iPhone).

Autres images : `images/poulailler/` (poules animées et morceaux posés sur le décor), `images/potager/` (une image par plante et par étape), `images/champs/` (le champ dans chaque état, remorque et bottes), `images/etable/` (chaque objet découpé avec son ombre), `images/pre/` (objets, canards), `images/hiver/` (boue des engins, bols vides, poignées de graines), `images/mains/` (quatre poses pour chacun des quatre fermiers), `images/icones/`, `images/avatars/` (fond transparent), `images/portraits/` (têtes des animaux), `images/decors/4x3/` (1600 × 1200, dont les quatre saisons). Écrans validés : `docs/planches/`.

## Publier
`outils/publier.ps1` copie tout le projet (jeu, `docs/`, `tests/`, `outils/`, `README.md`, `LICENSE`, `AGENTS.md`) vers le dépôt public `ma-ferme`, sauf ce que liste `.gitignore`, puis l'envoie. Tout ce qui est écrit dans ce dossier peut donc être lu par n'importe qui : aucune adresse, aucun mot de passe, aucun lien privé. Ne publier que si Julien le demande. Avant, relancer `python3 outils/fichiers.py` : il écrit `fichiers.js`, la liste que le jeu installé garde hors connexion.

## Recalculer une image
```
pip install bpy==5.3.1        # demande Python 3.13
python outils/blender/scenes.py ferme sortie.jpg 1600 56 hiver
python outils/blender/scenes.py potager sortie.jpg 1600 56 ete 1200   # format 4:3 du jeu
python outils/blender/jeu_poulailler.py rendus 1600 56          # environ 15 minutes
python outils/blender/preparer_poulailler.py rendus images
python outils/blender/jeu_potager.py rendus 1600 56              # environ 15 minutes
python outils/blender/mains.py rendus_mains 480 64               # environ 4 minutes
python outils/blender/preparer_potager.py rendus rendus_mains images
python outils/blender/jeu_champs.py rendus_champs 1600 48         # environ 35 minutes
python outils/blender/preparer_champs.py rendus_champs images
python outils/blender/jeu_etable2.py rendus_objets 1600 32 etable,outils,outils-poulailler,outils-potager,outils-pre,pre,pre-printemps,pre-automne   # environ une heure
python outils/blender/jeu_etable2.py rendus_objets 1600 32 etable crotte0,crotte1       # seulement quelques découpes
python3 outils/blender/preparer_objets.py rendus_objets .         # demande aussi opencv ; écrit js/morceaux.js et js/betes-donnees.js
python outils/blender/scenes.py ferme rendus_saisons/ferme-hiver.jpg 1600 56 hiver 1200   # aussi printemps et automne
python outils/blender/jeu_potager.py rendus_saisons 1600 56 printemps                     # aussi automne
python outils/blender/jeu_etable.py rendus_saisons 1600 56 pre-hiver
python outils/blender/jeu_champs.py rendus_saisons 1600 56 mais-pousse,mais-vert,mais-mur,printemps,automne
python outils/blender/jeu_hiver.py rendus_saisons 1600 56          # cour, table des graines, poussins
python outils/blender/preparer_saisons.py . rendus_saisons        # écrit aussi js/morceaux-saisons.js
python outils/blender/jeu_amis.py rendus_lieux 1600 36 poney,chevre,lapins,oies       # puis chevre@hiver, lapins@automne…
python outils/blender/jeu_lieux.py rendus_lieux 1600 24 denrees,moulin,cuisine,fromagerie,marche,serre,hangar,mecanique,rucher,verger@ete,route   # environ une heure ; 1000 4 pour un essai
python outils/blender/icones_lieux.py icones_lieux
python outils/blender/masques.py rendus_lieux jeu_amis.py poney,chevre,lapins,oies        # avant preparer_lieux.py : sépare les animaux de leur ombre ; de même avec jeu_etable2.py etable,pre
python3 outils/blender/preparer_lieux.py rendus_lieux . icones_lieux   # écrit js/lieux-morceaux.js et js/betes-lieux.js
python outils/blender/jeu_cour.py rendus_ext 1600 32 cour@ete,cour@hiver              # puis les autres saisons
python outils/blender/jeu_compost.py rendus_ext 1600 32 compost@ete ; python outils/blender/jeu_construire.py rendus_ext 1600 32 enclos@ete,eau@ete
python3 outils/blender/preparer_lieux.py rendus_ext .            # la même préparation que les autres lieux
python outils/blender/jeu_chargeur3d.py . ; python outils/blender/jeu_construire3d.py . ; python outils/blender/icones_extensions.py dossier_icones
python outils/blender/jeu_remorque3d.py .                       # remorque des livraisons
python outils/blender/jeu_chargement.py rendus_chargement 1600 32 ; python3 outils/blender/preparer_lieux.py rendus_chargement .
python outils/blender/jeu_chien3d.py . ; python outils/blender/icones_chien.py dossier_icones ; python outils/blender/icone_loupe.py dossier_icones
python outils/blender/jeu_amenagement.py rendus_objets_poses 1600 48 ; python3 outils/blender/preparer_amenagement.py rendus_objets_poses .   # environ 10 minutes
python outils/blender/icones.py dossier_icones
python outils/blender/avatars.py dossier_avatars
python outils/blender/jeu_poulailler.py rendus_poules 1600 56 poules plume marche0,marche1,baisse1,tourne   # seulement une poule et quelques poses
python3 outils/blender/preparer_poules.py rendus_poules .        # bandes de marche des poules et du poussin
python outils/blender/jeu_chat_marche.py rendus_chat              # environ 2 minutes, puis preparer_petits.py
python outils/blender/jeu_outils_pleins.py .                      # petite pelle et louche, vides et pleines
python3 outils/blender/preparer_barrieres.py .                    # barrières devant le veau et le poulain, étable sans tabouret
python3 outils/blender/preparer_repas.py docs/animaux-realistes .       # le chat et le chien, tête dans la gamelle ; mesures affichées à recopier dans js/repas.js
python3 outils/blender/preparer_devinettes.py docs/animaux-realistes .  # loup, cane et caneton des devinettes
python3 outils/blender/preparer_tenus.py .                        # après preparer_lieux.py : objets portés entiers, œufs des oies posés
python outils/blender/jeu_etable2.py rendus 1600 40 outils-poulailler c-pelle      # une seule découpe (créer un fichier vide pour celles à ne pas refaire), puis :
python3 outils/blender/reprendre_objets.py rendus . poulailler objets-poulailler c-pelle=pelle   # la remplace dans le jeu, avec sa place et son contour
python3 outils/blender/preparer_maison.py textures /tmp/tex ; python outils/blender/jeu_maison.py rendus 1600 48 ; python3 outils/blender/preparer_maison.py rendus   # la pièce de la maison
python outils/blender/jeu_table.py rendus 1600 48                 # la table des jeux, à convertir en images/decors/4x3/table.webp
python outils/blender/jeu_amenagement.py rendus 1600 48           # objets à poser et à gagner (formes dans objets_gagnes.py), puis preparer_amenagement.py
python outils/blender/jeu_enquetes.py .                           # indices des enquêtes, images/icones/e-*
python outils/blender/jeu_village.py rendus_village 1600 48 ; python outils/blender/jeu_caisses.py rendus_caisses 1600 48 ; python3 outils/blender/preparer_village.py rendus_village rendus_caisses   # le village, l'étal, les caisses
python outils/blender/jeu_bonnet.py rendus_bonnet ; python3 outils/blender/preparer_bonnet.py rendus_bonnet ; python3 outils/blender/preparer_laine.py   # les bonnets, dans cet ordre
python3 outils/blender/preparer_debout.py docs/animaux-realistes .      # le chien et le chat debout, sept pelages
python3 outils/alleger_icones.py                                 # toujours après un script qui dessine des icônes d-, l- ou e-
python3 outils/blender/preparer_ballon.py . ; python3 outils/blender/preparer_cartes_missions.py ; python3 outils/blender/effacer_carres.py
python outils/blender/jeu_poulailler.py rendus 1600 56 fond       # le décor du poulailler, sans panier
```
Animaux dans `animaux.py`, tracteur et moissonneuse dans `engins.py`, le reste dans `ferme_lib.py`.
Scènes : ferme, traite, poulailler, potager, labour, moisson. Saisons : printemps, ete, automne, hiver.
L'étable garde le même décor toute l'année. Le poulailler a le sien en hiver (`poulailler-hiver.webp`).
