# Cartes illustrées de Ma ferme · note pour Claude Code

Mise à jour après la version 12f. [Planche des lieux](PLANCHE-CARTES.html#ateliers) · [Audit des animations](AUDIT-ANIMAUX.md) · [Essai animé](ESSAI-ANIMAUX.html).

**Ouvrir [la planche](PLANCHE-CARTES.html) d’un double-clic**, puis essayer « Vue compacte ». Toucher une carte montre le WebP à sa taille de référence. Dans le jeu, la carte doit continuer à ouvrir sa destination en un seul geste. L’agrandissement appartient uniquement à la planche.

## Priorité proposée

**28 fichiers proposés dans [le dossier des lieux](cartes-illustrees/lieux/), soit 607 832 octets.** Claude a déjà intégré les images du premier lot, sauf la maison et la réserve. Les quatre nouvelles propositions pour les machines totalisent 93 294 octets. Pour les comparer, ouvrir la section « Les machines ». Garder les images du jeu jusqu’à validation.

| Fichier proposé | Carte | Raccord dans `js/jeu.js` |
| --- | --- | --- |
| `hangar.webp` | Le hangar | Remplace le partage avec `bon-outil` si retenu. |
| `mecanique.webp` | L’atelier | Remplace le partage avec `roue` si retenu. |
| `cour.webp` | La cour de la grange | Variante du tracteur à fourche. Comparer à la composition existante. |
| `remorque.webp` | La remorque à ranger | Variante du chargement. Garder la vue de dessus pour jouer. |

Pour ces quatre propositions, copier seulement les fichiers retenus vers `images/cartes/lieux/`. Pour le hangar et la mécanique, déplacer aussi les clés de `COMMUNES` vers `SEULES` afin que `dessinLieu()` les sélectionne. La cour et la remorque ont déjà leurs clés. Conserver les variantes saisonnières du potager et des champs ainsi que les robes du chien, de la niche et du chat. Dans le carnet, préserver les compteurs. Sur la ferme, garder les sept repères et la lecture en deux touches sur téléphone.

La planche reprend directement les fichiers du jeu pour les quatre lieux de fabrication et de vente, les compagnons de Claude et les petits. Les deux nouvelles missions `ami-chat` et `un-petit` portent la série à 28. Le marché partage actuellement `marche.webp` avec sa mission. Les tableaux suivants décrivent les 34 illustrations du premier ensemble, déjà reprises dans le jeu.

Les sections servent à comparer les images. Conserver les écrans séparés du jeu.

## Fichiers prêts à reprendre

Les 34 [illustrations](cartes-illustrees/) sont des WebP opaques de 420 × 280 px, au format 3:2. Les images sont originales, générées avec l’outil ImageGen intégré. Les décors, icônes Blender, portraits et animaux articulés gardent leurs propres fichiers.

| Lot | Fichiers | Poids sur disque |
| --- | ---: | ---: |
| Maison | 4 | 81 744 octets |
| Lieux | 4 | 105 086 octets |
| Missions initiales | 4 | 103 512 octets |
| Missions complémentaires | 22 | 438 570 octets |
| **Total** | **34** | **728 912 octets** |

Les **26 missions seules pèsent 542 082 octets**. La nouvelle série représente environ 20 ko par carte. Les tailles indiquées correspondent aux fichiers compressés. Pour limiter la mémoire à l’affichage, créer une image pour chaque carte proposée à l’écran et éviter de décoder les 26 au démarrage. La mise en cache hors connexion couvre, elle, tous les fichiers intégrés.

| Écran | Fichier dans `docs/cartes-illustrees/` | Libellé | Emploi proposé |
| --- | --- | --- | --- |
| Lieux | `animaux.webp` | Les animaux | Poney et chevreau. Si les deux ne sont pas encore accessibles, préférer les aperçus des activités ouvertes. |
| Lieux | `cultures.webp` | Les cultures | Le potager et la serre identifient la famille. Garder la destination du groupe. |
| Lieux | `produits.webp` | Fabriquer et vendre | Pain, fromage et miel. Laisser le titre passer sur deux lignes. |
| Lieux | `machines.webp` | Les machines | Tracteur rouge. Ouvrir la famille, sans démarrer la conduite. |
| Maison | `carnet.webp` | Mon carnet | Garder le nombre de découvertes. |
| Maison | `album.webp` | Mon album | Couverture de départ. Conserver les photos de l’enfant et le résumé. |
| Maison | `surprises.webp` | Mes surprises | Garder le décompte et la destination `recompenses`. |
| Maison | `amenager.webp` | Aménager ma ferme | Image facultative pour un espace large. Sur téléphone conserver le bouton à fleur. |
| Missions | `panier-voisine.webp` | Le panier de la voisine | Panier à remplir. Les quantités et la progression restent dans le texte. |
| Missions | `poules.webp` | Des nids tout neufs | La poule sur la paille accompagne la demande de renouveler la litière. |
| Missions | `ble-moulin.webp` | Le blé au moulin | Garder les deux étapes visibles dans leur ordre, livrer puis moudre. |
| Missions | `champ-mais.webp` | Un champ de maïs | La pousse montre le résultat visé. Garder la saison et les consignes de labour puis de semis. |
| Missions | `soupe.webp` | Une bonne soupe | Bol de soupe. L’action reste de cuisiner trois légumes. |
| Missions | `moisson.webp` | La moisson | Moissonneuse dans les blés. En été, moissonner puis ramasser les bottes. |
| Missions | `planter.webp` | Un nouveau pommier | Jeune arbre à planter au verger au printemps. |
| Missions | `pommes.webp` | La fête des pommes | Pommes et jus. Cueillir puis presser les fruits en été ou en automne. |
| Missions | `preparer-hiver.webp` | Avant l’hiver | Semences et vache en automne. Semer le blé puis passer à l’étable. |
| Missions | `oiseaux.webp` | Les oiseaux ont faim | Mésange et mangeoire du verger en hiver. |
| Missions | `deux-amis.webp` | Deux amis à soigner | Vache et mouton à l’abreuvoir. Conserver les deux étapes, étable et pré. |
| Missions | `douze-oeufs.webp` | Deux boîtes d’œufs | Deux boîtes de six œufs. Le compteur de la réserve indique la quantité déjà réunie sur douze. |
| Missions | `marche.webp` | Jour de marché | Étal de légumes. Livrer au marché puis servir un client. |
| Missions | `abeilles.webp` | L’or des abeilles | Rayon de miel au rucher. Récolte de printemps ou d’été. |
| Missions | `pain.webp` | Le pain du matin | Miche de pain à préparer en cuisine. |
| Missions | `roue.webp` | La roue abîmée | Roue et clé. Diriger vers la mécanique. |
| Missions | `bon-outil.webp` | Le bon outil | Charrue derrière le tracteur. Le choix de l’outil reste libre au hangar. |
| Missions | `bonnet.webp` | Un bonnet bien chaud | Bonnet et laine. La mission demande trois unités de laine au printemps ou en été. |
| Missions | `fromager.webp` | Le fromager | Fromage à fabriquer à la fromagerie. |
| Missions | `gouter.webp` | Le grand goûter | Pain, beurre et miel. Garder les trois comptes distincts. |
| Missions | `plants.webp` | Les plants de la serre | Jeunes plants en pots sous serre. |
| Missions | `paille-etable.webp` | De la paille pour l’étable | Paille et vache. Livrer puis soigner à l’étable. Conserver le nom choisi pour la vache. |
| Missions | `ami-poney.webp` | Un poney tout propre | Poney et brosse. Proposer après déblocage du poney. |
| Missions | `ami-chevre.webp` | Le lait de la chèvre | Chèvre et seau de lait. Préserver le brossage et la traite. |
| Missions | `ami-lapins.webp` | Le repas des lapins | Lapins et légumes. Garder la condition de déblocage des lapins. |
| Missions | `ami-oies.webp` | Les œufs des oies | Oie et œufs au nid. Garder la condition de déblocage des oies. |

## Raccords dans le jeu

1. **Lieux** — Dans `js/jeu.js`, fonction `ecranLieux()`, utiliser la clé de `FAMILLES` pour choisir l’illustration. Remplacer le groupe visuel de la carte par une seule image. Conserver `button.carte.famille`, `data-lieu`, le nom, le compte calculé par `ouverts(l).length` et le retour sur la carte quittée. Garder « Reprendre », les enquêtes et « Tout voir ». Vérifier une ferme neuve et une ferme avancée.
2. **Maison** — Dans `ecranMaison()`, essayer les trois premières images de la maison dans la zone `.dessin`. Conserver l’avatar personnalisé de « Mon fermier » et la vraie scène des saisons. Éviter d’ajouter une sixième grande carte si cela repousse « Mes fermes » ou « Parents » hors écran.
3. **Missions** — Dans `js/missions.js`, fonction locale `carte(m, rang)`, placer l’image dans l’en-tête à la place de `icone(m.icone)` si la place suffit. Le chemin proposé est `images/cartes/<m.id>.webp`. Utiliser l’identifiant stable de la mission, jamais le titre, le nom personnalisé de l’animal ou le rang. Garder l’icône existante en cas d’image indisponible, sur les écrans trop courts et sur la page de réussite. En cas d’intégration partielle, limiter les requêtes aux fichiers copiés. Conserver le rang, l’écoute, les compteurs issus de `avance()`, les substitutions de `avecNoms()`, les conditions de `possible()` et le bouton d’action en bas. Le mode à une seule mission reste prioritaire.
4. **Taille et toucher** — Image entière au ratio 3:2, libellé sur fond uni. Sur petit écran, essayer une vignette de 90 × 60 px à gauche. Si la consigne ou la commande sort de l’écran, revenir à l’icône existante. Respecter `(max-height: 599px), (max-width: 899px)` et le seuil spécifique des missions. Garder les cibles de 60 px minimum, les consignes de 24 px minimum sur tablette et l’écoute. Utiliser `h()`, un texte réel et `alt=""` quand le libellé nomme déjà la carte. Toute la surface de la carte de navigation reste tactile.
5. **Livraison** — Conserver les images utilisées par le jeu dans `images/cartes/`. Les documents peuvent être publiés avec le projet. Après intégration, régénérer la liste avec `python3 outils/fichiers.py` puis vérifier le mode hors connexion. Attendre la demande de Julien pour publier.

## Contrôles

La planche comporte 76 cartes avec les variantes et réemplois. Vérification des images et de la largeur dans Brave aux dimensions simulées 1440 × 810, 1024 × 768, 844 × 390 et 568 × 320.

Les 96 tests de `node --test "tests/*.test.js"` passent. Le lancement global inclut aussi trois échecs dans les copies sous `outils/versions/`.

Après intégration, vérifier sur PC, iPad et iPhone que les boutons du jeu restent visibles, que le retour conserve la sélection et que la dernière ligne d’une mission reste accessible avec la barre de Safari. Les appareils physiques restent à essayer.

<details>
<summary>Consignes de génération pour prolonger la série</summary>

Reprendre la consigne commune suivie du lot voulu. Ordre des vignettes de gauche à droite, puis de haut en bas. Les douze premières images ont été exportées en WebP avec une qualité de 0,76. Pour les 22 suivantes, la qualité varie de 0,54 à 0,74 selon le poids. Les deux variantes de boîtes fermées du lot « serre » ont été écartées. La carte retenue montre deux boîtes ouvertes avec six œufs chacune. Pour les lots suivants, contrôler la séparation des quadrants et le cadrage en vue compacte.

**Commun**

> Create a single professionally art-directed landscape 3:2 game illustration sheet, an atlas of EXACTLY FOUR separate borderless full-bleed richly detailed little pictures arranged as a perfect 2x2 grid. All four equally sized 3:2 rectangles meet exactly at the middle of the canvas (x 50%, y 50%). No seams, frames, borders, gutters, gradients between scenes, writing, numbers, UI or watermark, no typography anywhere. Every picture must fill its own quadrant edge to edge, no object crosses the midpoint. The four images are original menu-card illustrations for a calm countryside simulation game for kids set in rural France. All in the same handsome realistic, lifelike Blender Cycles 3D aesthetic. Believable fine materials, warm morning light from upper left, restrained depth of field, welcoming colors, soft shadows, tactile handcrafted props, natural scale. Clear iconic silhouettes, only a couple of objects per picture, one LARGE beautifully readable subject centered in each quadrant leaving 12 percent breathing space on each side so it looks great when viewed small. No people, no faces on objects, no branding.

**maison**

> The theme is a farmhouse work table. TOP LEFT a large forest green linen field notebook lying closed diagonally with a beautifully embossed gold wheat stalk drawing and red ribbon bookmark, a yellow wooden pencil next to it on honey-colored table planks. TOP RIGHT a handsome teal compact camera with a chunky round black lens and brown leather strap resting on two overlapping white-bordered square snapshot photos of a farm and little chicks on a sage green painted table. BOTTOM LEFT one bright sunflower-yellow wrapped present with a luxurious red cloth ribbon and tied bow, on the same honey-colored farmhouse table, a couple of white daisies around its base, blurred barn in the sunny distance. BOTTOM RIGHT a miniature handbuilt wooden model of a red barn with white cross-brace doors, next to a small paintbrush dipped in red and a small open pot of red paint on a light workbench. Center the subjects. Absolutely no titles.

**lieux**

> Theme: four activities in the same French village. TOP LEFT close group portrait of a sweet chestnut pony with pale flaxen mane and white blaze, beside a white baby goat with brown face markings, peering over a short wood fence in a green meadow, fully visible ears, a red barn behind. TOP RIGHT a rich vegetable garden with a close-up of crisp lettuce plants, a tomato vine bearing red tomatoes on a wooden stake, and a silver watering can, softly blurred little glass greenhouse behind. BOTTOM LEFT a rustic French farmer's market stall under a small red and cream striped awning; freshly baked golden crusty round bread, a large wedge of cheese and pot of golden honey are the three main subjects on the wooden counter, a suggestion of a mill in the distance. BOTTOM RIGHT a bright cherry red modern farm tractor with black rubber tires, large rear wheels, small front wheels, silver wheel rims, transparent cab, facing left in a front three-quarter perspective, very clearly readable whole vehicle parked on a dirt track with wheat fields behind and a blue sky. No humans or letters.

**missions**

> Theme: four small farm jobs. TOP LEFT close up of an attractive EMPTY handled wicker market basket on a sunny rustic garden table with red tomatoes and carrot tops blurred far behind, inviting the player to fill the basket. No food inside the basket. TOP RIGHT a single lifelike golden ginger hen with a bright red comb nestled in a thick cozy bed of fresh golden straw inside a sunny wood chicken coop, her serene head in three quarter profile clearly visible. BOTTOM LEFT a close foreground burlap sack of wheat overflowing with golden grains, several ears of wheat leaning against it and an old French stone windmill with red roof and four sails clearly visible beyond in a wheat field. BOTTOM RIGHT close foreground view of short lush young maize plants with long narrow green leaves growing from rows of rich freshly furrowed dark soil, perspective leading toward a distant farm in the rolling countryside, one dominant small maize seedling in focus. No text.

**verger**

> TOP LEFT: an inviting round turquoise ceramic bowl full of warm orange vegetable soup with a tiny parsley garnish, a wooden spoon alongside, a couple of fresh vegetables behind, sunny French farmhouse kitchen. TOP RIGHT: a large realistic modern red combine harvester with a wide black cutting header and reel, cutting ripe golden wheat in a sunny summer field, front three-quarter view, whole vehicle in frame. A couple of distant straw bales, blue sky. BOTTOM LEFT: a single young apple tree sapling with a slender trunk and a few branches with vivid green leaves, a small mound of freshly dug soil and hand trowel at its base in an orchard in fresh spring light. Full young tree in view, no fruit on it. BOTTOM RIGHT: close-up of shiny freshly picked red apples with green leaves and a clear glass jug of golden apple juice on apple crate in sunny orchard. No labels.

**saisons**

> TOP LEFT: in the foreground a small burlap sack of wheat seeds ready for sowing at a freshly furrowed field, a gentle black-and-white Holstein cow looking over the fence behind, orange autumn trees and small red barn, before the first frost. No snow. TOP RIGHT: one tiny, vivid blue tit with blue cap and yellow breast perched on a seed-filled wooden bird feeder with a little snowy roof, softly blurred snow-covered orchard, winter sunshine. BOTTOM LEFT: close friendly pair, a black-and-white Holstein cow with a pink muzzle and a fluffy white adult sheep side by side, looking towards us, over a wooden trough in a lush green meadow, both faces clearly seen, three-quarter angle. BOTTOM RIGHT: view from above, exactly TWO identical OPEN small cardboard half dozen egg cartons side by side on a rustic farmhouse table. Each holds exactly SIX brown eggs in a precise 2 by 3 arrangement (three eggs in the back row, three in front), twelve eggs total. No loose eggs. No text.

**marche**

> TOP LEFT: a French village outdoor vegetable market stall with a cheerful red and white striped canvas awning, wooden crates filled with bright orange carrots, red tomatoes and green lettuces in the foreground, distant village square. No signs or price tags. TOP RIGHT: luminous, close-up authentic golden honeycomb full of hexagons in a wooden beekeeper's frame, a few realistic small honeybees on the wax and one open glass honey jar at the foot of the frame. A blurred pastel beehive behind in a sunny flower meadow. BOTTOM LEFT: one beautiful plump freshly baked round country bread loaf with a crispy golden crust scored with three slashes, on a flour-dusted wooden bread board with a linen cloth, glowing brick bread oven blurred behind. BOTTOM RIGHT: one worn detached black rubber farm tractor wheel with a silver metal hub, chevron tread and a visible small split in the rubber, propped upright in a barn workshop. A large silver wrench on the floor, blurred red tractor behind.

**atelier**

> TOP LEFT: the back of a red tractor inside a bright open farm machinery shed. A single blue steel three-furrow plough with three curved silver mouldboards standing ready to attach just behind the tractor in the foreground, the plough is the hero. TOP RIGHT: cozy hand-knit red winter beanie with cream pompom and a substantial soft ivory ball of wool with wooden knitting needles on a honey-colored wood table next to a sunlit farmhouse window. BOTTOM LEFT: a small round pale yellow cheese wheel with a cut wedge pulled forward on a wooden board, a silver milk churn behind, sunlit farmhouse cheese dairy with cheese shelves. BOTTOM RIGHT: simple delicious French afternoon snack outdoors on a red gingham cloth. A thick slice of country bread spread with butter and glossy amber honey on a ceramic plate with a small open honey jar and a pat of yellow butter in a butter dish nearby. No text.

**serre**

> TOP LEFT: inside a sunlit greenhouse, close-up on a group of small terracotta seedling pots filled with soil and tiny bright green vegetable sprouts with a few round leaves, glass and wood greenhouse roof receding into distance. TOP RIGHT: prominent golden rectangular bale of straw, tied with twine, on the clean wooden floor inside a warm barn, loose fresh straw, the face of a friendly black-and-white Holstein cow with a pink nose peeking from behind a wooden divider in the background. BOTTOM LEFT: on a sunny dark wood kitchen table two small closed sage green recycled cardboard 6-egg cartons stacked neatly, no labels. One single pale brown chicken egg on a folded checkered napkin alongside to show their contents. BOTTOM RIGHT: sunlit still life with exactly two identical small unlabelled beige cardboard egg boxes side by side on wooden counter, both lids completely closed. The moulded egg box shape is obvious. A softly blurred brown hen in the background at a coop window. No loose eggs.

**animaux-amis**

> Four beautiful close-ups of lifelike farm animals with their care props. TOP LEFT: profile of a gentle chestnut pony with pale flaxen mane, white blaze down its nose, a little dried mud on shoulder, and an oval wooden grooming brush with bristles resting on a fence rail in the foreground at the stable. TOP RIGHT: a white adult dairy goat with warm brown face patches, white blaze and small beard and two elegant backward curved horns beside a galvanized steel pail of fresh milk, sunny hay barn. BOTTOM LEFT: two sweet naturalistic grey-beige rabbits with upright ears and cream chests next to fresh leafy greens and an orange carrot at the entrance to a wooden hutch. BOTTOM RIGHT: a graceful white domestic goose with orange beak sitting on fresh straw beside a clutch of large white eggs in a wooden nesting shelter. Keep the entire head and beak in frame, lovely soft morning sun, no human hands.

</details>
