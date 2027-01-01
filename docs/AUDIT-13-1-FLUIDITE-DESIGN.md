# Ma ferme 13.1 — audit du 1er janvier 2027

**La priorité est le premier accès à une activité.** Le jeu tient bien sa cadence une fois la scène en place sur le PC essayé. Un enfant qui sélectionne les champs peut toutefois attendre le chargement du chien, puis la préparation du rendu 3D. Sur les petites fenêtres, quelques commandes recouvrent le décor ou se chevauchent. Enfin, la progression a encore une fin qui contredit ce qu'annonce le tableau des missions.

Audit de l'édition locale `9a1d49bc360e`. Les douze captures liées au rapport proviennent de fermes fictives. Elles restent dans la documentation. Aucun changement de programme, de ressource du jeu, de sauvegarde personnelle ou de site public.

## Ordre de reprise proposé à Claude

| Priorité | Travail | Vérification avant de passer au suivant |
|---|---|---|
| 1 | Isoler les dépendances des ateliers 3D | Un échec du fichier du chien laisse entrer dans les champs et conduire. Un échec du tracteur laisse jouer avec les animaux. |
| 1 | Afficher immédiatement le choix du champ et préparer la 3D sans figer la navigation | L'enfant peut revenir à la ferme pendant la préparation. Aucune ancienne scène ne remplace la nouvelle en arrivant tard. |
| 1 | Distinguer une saison sans mission disponible de la fin des 48 missions | Les deux écrans donnent la même explication. Une ancienne partie complète a un choix jouable immédiat. |
| 1 | Corriger les collisions en 568 × 320, puis 740 × 340 | Lire et toucher les commandes avec le grand texte, sans masquer le nom du travail, les indices ou les pièces. |
| 2 | Réduire les dessins inutiles et les fichiers concurrents | Mesurer les appels de dessin au repos puis en mouvement et les octets avant le premier geste. |
| 2 | Proposer des projets à choix et de nouvelles utilisations des paniers | Une partie ayant déjà tout obtenu peut transformer la ferme sans perdre ses achats. |
| 3 | Affiner les appuis, les contacts, les repères visuels et les transitions | Valider chaque séquence sur téléphone et tablette avec une interruption en plein mouvement. |

## 1. Démarrage, connexion lente et installation

### Ce qui arrive sur l'appareil

Mesures sur les fichiers du manifeste local. Un Mo vaut un million d'octets. La colonne gzip correspond à une compression locale, fichier par fichier, des scripts et textes. Ce n'est pas une mesure de l'hébergement public.

| Ensemble | Nombre | Mo bruts | Mo avec gzip simulé |
|---|---:|---:|---:|
| Scripts déclarés dans `index.html` | 59 | 1,197 | 0,406 |
| Scripts différés de `js/suite.js` | 8 | 5,107 | 2,705 |
| Dont données 3D | 5 | 3,991 | 1,902 |
| Images, toutes catégories | 1 253 | 49,492 | 49,492 |
| Dont décors | 69 | 22,602 | 22,602 |
| Dont objets et images des lieux | 626 | 8,038 | 8,038 |
| Dont icônes | 135 | 7,381 | 7,381 |
| Dont cartes illustrées | 87 | 1,685 | 1,685 |
| Jeu installé, ensemble du manifeste | 1 326 | 55,951 | 52,672 |

Les sous-ensembles se recoupent. Les documents, tests, scripts Blender et archives ne font pas partie des 55,95 Mo. Les images représentent environ 88 % du poids installé. Le décor de printemps de l'accueil pèse à lui seul 556 ko. Il est réutilisable dans la ferme. Garder ce bénéfice.

### Première visite sur une connexion limitée

Serveur HTTP local avec gzip, Brave, 1 024 × 768, cache désactivé et installation hors ligne écartée pour isoler le premier accès. Chaque essai repart de l'accueil. Navigation directe vers l'atelier dès que l'accueil est prêt, sans inclure le temps humain ni le passage par la carte. Il s'agit d'un cas exigeant.

| Débit et latence réglés | Atelier | Accueil créé | Accueil prêt | Attente supplémentaire avant structure de l'atelier | Attente supplémentaire avec les images |
|---|---|---:|---:|---:|---:|
| 10 Mbit/s, 70 ms | Champs, 2 essais | 1,15–1,32 s | 2,10–2,30 s | 2,70–4,02 s | 4,32–5,57 s |
| 10 Mbit/s, 70 ms | Étable | 1,23 s | 2,36 s | 0,66 s | 2,49 s |
| 3 Mbit/s, 140 ms | Champs, 2 essais | 2,53–3,11 s | 5,14–5,85 s | 7,98–8,02 s | 13,27–13,32 s |
| 3 Mbit/s, 140 ms | Étable | 2,58 s | 5,35 s | 1,69 s | 8,26 s |

Les deux dernières colonnes partent du même choix. Ne pas les additionner. La structure est détectée par sondage toutes les 80 ms. L'indicateur avec images attend le décodage des balises image non différées puis deux rappels d'affichage. Il peut inclure des objets masqués et exclut le contenu des textures WebGL, des fonds CSS et des sons. Il ne date pas précisément le premier pixel visible ou le premier geste réussi. Les chiffres indiquent des ordres de grandeur, avec peu de répétitions.

### Défaut reproduit et expérience comparative

Dans `js/suite.js`, les six destinations champs, route, cour, tuyaux, enclos et chien demandent le même tableau de cinq fichiers. Le premier crée l'objet commun et les autres le complètent. La file donne la priorité aux demandes mais attend le fichier déjà commencé. L'appel sans argument au chargement de la page entreprend toute la suite. Sur un site, `js/plein-ecran.js` demande aussi la suite avant l'installation. La file partagée évite de conclure à deux téléchargements systématiques.

**Reproduction.** Sur un profil neuf, bloquer uniquement `chien-donnees.js`, ouvrir les champs puis l'étable. [Les champs affichent l'erreur de connexion](audit-v13-1/v13erreur.jpg). L'étable s'ouvre. Après rétablissement du fichier, les champs reviennent. Cet échec est indépendant de la vitesse de connexion.

**Expérience dans le navigateur uniquement.** À 3 Mbit/s et 140 ms, suspension du chargement général en arrière-plan et demande limitée à `engins-donnees.js` pour les champs. Premier accès avec les images en **8,37 et 9,09 s** contre **13,27 et 13,32 s**. Ouverture de la première parcelle et accès à « Conduire » réussis. L'étable est passée à 7,31 s sur un essai. Les deux changements ont été faits ensemble. Le gain de 4 à 5 s ne peut pas être attribué à un seul fichier. Les autres engins, saisons et livraisons restent à tester avant intégration.

### Modifications proposées

1. **Séparer les besoins.** Commencer par les champs. Supprimer l'attente de 1,44 Mo bruts de compléments, soit environ 757 ko gzip, quand ils ne sont pas utilisés. Inventorier ensuite chaque modèle réellement demandé par route, cour, construction et troupeau. Conserver l'initialisation de l'objet partagé et les dépendances des roues et remorques. Tester aussi la moisson, les bottes et le dessin de secours.
2. **Laisser choisir pendant le chargement.** Dans `js/jeu.js`, `ecranAtelier` attend actuellement avant la création de l'écran. Extraire de `js/champs.js` la sélection et la fiche de parcelle. Afficher d'abord ces cartes avec les données de sauvegarde. Préparer en parallèle le fond de la saison et le véhicule sélectionné. Conserver « La ferme » et proposer « Réessayer » si l'engin choisi manque. Conserver le choix lors d'une reprise.
3. **Donner la priorité à l'écran demandé.** Au changement de lieu, suspendre le départ des téléchargements facultatifs. Reprendre ensuite, avec une seule file partagée et une priorité explicite pour les besoins de l'enfant. Distinguer une ressource en attente d'une ressource en échec. Conserver la possibilité de finir l'installation même si l'enfant reste à l'accueil.
4. **Réduire le nombre de requêtes au départ.** Les 59 scripts classiques précèdent le premier affichage interactif. Mesurer un regroupement généré de quelques ensembles stables, en conservant les sources séparées, leur ordre, l'ouverture par double-clic et l'actualisation hors ligne. Tester en premier le report des données de lieux et des découvertes inutiles à l'accueil. Vérifier les références lues dès l'évaluation de chaque script.
5. **Comparer les images à leur taille réelle.** À 1 024 × 768, des icônes de 256 à 288 px sont affichées à 35–61 px. D'autres montent à 227 px dans les surprises. Essayer sur un lot de dix icônes lourdes une variante WebP transparente issue de la préparation graphique. Conserver les grandes images nécessaires aux cartes et aux objets tenus. Vérifier contours, netteté et ombres à densité 2. Éviter de doubler tout le catalogue dans l'installation.

### Hors connexion

Sur `localhost` avec la vraie installation activée, 1 327 entrées ont été conservées, les fichiers et l'alias de la racine. Le serveur a enregistré 1 404 réponses pour 1 328 chemins distincts et 56,55 Mo de corps de réponse au premier passage. Ce total dépend de la politique de cache du serveur d'essai. Vérifier les réponses revalidées avant de modifier `sw.js`.

Après fermeture du serveur et coupure réseau simulée, deux relances ont donné un accueil avec images à 2,10 et 2,13 s. La ferme, les champs, les jeux de la maison et les soins se sont ouverts. Dans un second contrôle après décodage, aucune image manquante parmi les balises contrôlées dans la ferme, la niche, le chat, le poulailler, le poney, le pré et l'étable. À 550 ms, certaines images n'étaient pas encore prêtes. Garder le décor précédent ou une vignette le temps de préparer la vue utile. Le test doit attendre le décodage avant de signaler une image absente.

Le jeu ouvert par double-clic ne suit pas le parcours d'installation. Le mode site est activé pour HTTPS ou le nom `localhost`. Un essai HTTP sur l'adresse numérique de boucle locale n'enregistre pas le service worker. Contrôler séparément ces cas.

## 2. Fluidité et temps de réponse

### Le premier affichage 3D est le point critique

À 844 × 390, sur une page locale déjà chargée, mesure de l'appel de changement d'écran et du temps passé à attendre la vérification du programme WebGL dans `js/engins3d.js`.

| Activité | Première entrée | Dont vérification du programme | Deuxième entrée | Dont vérification |
|---|---:|---:|---:|---:|
| Champs | 1 280 ms | 1 253 ms | 166 ms | 155 ms |
| Chien de berger | 1 306 ms | 1 296 ms | 287 ms | 273 ms |

La mesure situe l'attente dans `getProgramParameter` après liaison. Elle inclut le travail du pilote que cet appel doit attendre. La durée dépend du matériel et du navigateur sans fenêtre. Elle explique une pause possible même avec les fichiers en cache.

- Essayer une préparation différée dans le contexte qui servira réellement au dessin. Quand disponible, sonder la fin de compilation avec `KHR_parallel_shader_compile` puis vérifier le résultat. Garder une voie compatible en son absence, et le croquis si WebGL échoue. Ne pas garder un contexte par atelier en permanence.
- Le menu de choix de parcelle était encore ouvert pendant un relevé de **2 755 appels de dessin en une seconde**. En conduite, 5 225 en 1,9 s. Le premier cas mérite une image stable tant que le panneau ne change pas. Redessiner sur déplacement, nouvelle sélection, arrivée d'une image, redimensionnement ou restauration de contexte. Pour le chien, distinguer les mouvements vivants de l'arrière-plan fixe.
- Conserver la suspension au changement d'onglet. Contrôler au retour le relâchement du doigt, le freinage, la sauvegarde et l'absence de double boucle. Tester la perte WebGL au milieu d'un travail.

### Mesures locales par écran

Brave sur PC, double-clic simulé via `file:`, ferme fictive avancée, sans attente réseau. Les valeurs sont des millisecondes observées sur un passage. La série 1 024 × 768 est passée **après** la série PC avec ralentissement du processeur par quatre. Elle bénéficie déjà du cache et ne permet pas de comparer les appareils. Le 95ᵉ percentile est l'intervalle entre deux rappels d'animation après préparation de la scène, mesuré pendant environ 1,1 s.

| Écran | PC 1 440 × 810 avec images | 1 024 × 768 CPU ×4 avec images | Intervalle p95 CPU ×4 |
|---|---:|---:|---:|
| Ferme | 615, puis 103 | 40 | 9 |
| Maison | 310 | 92 | 7 |
| Étable | 273 | 369 | 15 |
| Pré | 155 | 309 | 11 |
| Poulailler | 294 | 245 | 9 |
| Champs, sélection | 1 574 | 391 | 8 |
| Lapins | 138 | 214 | 11 |
| Chien de berger | 1 322 | 311 | 8 |
| Missions | 171 | 77 | 7 |
| Surprises | 54 | 116 | 7 |

Autres passages PC avec images, en ms. Lieux 33, réserve 283, carnet 66, album 177, animaux 46, potager 135, poney 137, chèvre 144, oies 108, niche 123, chat 62, cour 272, enclos 173, enquêtes 250, moulin 33, route 657. Ces temps concernent le premier écran rencontré, parfois un choix de recette ou de mission.

L'étable a présenté un intervalle isolé de 69 ms sous ralentissement. Deux maintiens de conduite de 1,9 s ont donné un p95 proche de 7,1 ms dans cet environnement. Cinq circuits ferme → étable → champs → chien → maison sont revenus à 145 éléments et aucun canvas sur l'écran final. Cela ne garantit ni la cadence réelle d'un téléphone ni l'absence de fuite après trois heures.

## 3. Design et prise en main

La [vue de la ferme au format tablette](audit-v13-1/v13padferme.jpg) permet de lire ce qui attend l'enfant avant d'entrer. Les consignes mesurées à l'étable, à la niche et dans les enquêtes sont à 26 px sur 1 024 × 768. La façon dont les activités sont matérialisées dans la maison, notamment les jeux posés sur la table, mérite d'être conservée. Le fond commun des quatre jeux facilite le repérage.

| Écran et preuve | Ce que voit l'enfant | Ajustement proposé |
|---|---|---|
| [Maison, 568 × 320, grand texte](audit-v13-1/v13maxmaison.jpg) | « Mes animaux » et « Mes surprises » se recouvrent de 7,5 px sur 30 px de haut. | Dans `js/maison.js` et `css/jeu.css`, réserver deux rangées aux étiquettes ou déplacer « Mes surprises » vers le compteur. Garder les objets du décor tactiles. Vérifier les libellés les plus longs. |
| [Choix du champ, 568 × 320](audit-v13-1/v13568champs.jpg) | La ligne qui dit quoi faire est coupée au premier regard. Un défilement est possible. | Présenter le nom et l'action ensemble au-dessus de l'illustration. Réduire d'abord la hauteur réservée à l'engin et les marges. La culture reste lisible sur une ligne secondaire. Les trois actions doivent être visibles dès l'ouverture. |
| [Pré, 568 × 320](audit-v13-1/v13568pre.jpg) | La consigne masque la tête du poney. « Tondeuse » est suggéré par l'icône mais la phrase occupe trois lignes. | Essayer « Prends la tondeuse. » et conserver « sur la souche » dans l'aide. Ajuster `CADRES.pre` pour voir la tête et les pieds des animaux gagnés sans rogner l'outil au sol. Contrôler aussi 844 × 390. |
| [Première enquête](audit-v13-1/v13568enquetes.jpg) | Le compteur et les étoiles passent devant la troisième case d'indice. | Réunir les informations de progression dans l'en-tête ou à côté du bouton de réponse. Ne plus poser cette information sur la colonne des indices. |
| [Puzzle avancé](audit-v13-1/v13maxpuzzle.jpg) | La pièce inférieure masque les étoiles, la consigne passe au ras du plateau. Les pièces du moulin ont des teintes proches. | Réserver la hauteur de l'en-tête par mesure. Proposer deux tiroirs de pièces ou le tri des bords au niveau 4. Une touche pour prendre puis une touche pour placer en complément du glissement. |
| [Mots au niveau 4](audit-v13-1/v13maxmots.jpg) | Les étoiles touchent la première étiquette. Le contraste entre les mots et les cases est bon. | Mettre les étoiles près des points de progression. Garder les mots dans un espace indépendant des éléments fixes, y compris avec la police agrandie. |
| [Conduite](audit-v13-1/conduitefin131.jpg) | Le retour des commandes est lisible à l'arrêt. Les vignettes de choix restent rouges alors que le tracteur acheté est bleu. | Reprendre la couleur choisie dans la fiche. Pour les cultures en attente, préférer une pousse à l'icône de bol. Afficher l'outil attelé et son effet sur une petite bande de terrain. |

### Contrôles communs

- À 568 × 320, plusieurs libellés de la ferme font 36 px de haut, les boutons d'écoute et d'aide 38 px, les commandes hautes de la maison 40 px. Les zones du décor sont parfois plus grandes. Mesurer la **surface qui reçoit réellement le toucher** avant de grossir un dessin. Rechercher 60 px de prise, avec des zones élargies sans ambiguïté et un espacement réel. Contrôler les bords et les intersections avec `elementFromPoint`.
- Sur téléphone, garder l'action courante, le prochain outil utile et un bouton « Autres » indiquant ce qu'il reste. Quand une activité est terminée, éviter que la barre change d'ordre sous un doigt encore posé. Une place stable facilite le retour à l'étape précédente.
- Distinguer visuellement « à prendre », « en main » et « à utiliser ici ». Conserver le contour actuel avec une forme de main ou une coche selon l'état. Un seul objet principal attire l'attention. Baisser l'intensité des autres animations pendant une manipulation précise.
- Garder la police actuelle et régler d'abord les longueurs de phrase et les retours à la ligne. Dans les quatre jeux, réserver une bande commune pour l'écoute, l'aide et la difficulté. Rendre les étoiles discrètes pendant l'action.

## 4. Réalisme, animaux et cinématiques

**La correction de Claude sur les repas est visible.** Le [chien à la gamelle](audit-v13-1/repas13niche.jpg) et le [chat à la gamelle](audit-v13-1/repas13chat.jpg) utilisent maintenant des poses dédiées. Le rebord passe devant le museau. Conserver `js/repas.js` et les découpes associées. La déformation du corps décrite dans la précédente passation a été remplacée.

| Priorité artistique | Animation | Critère de validation |
|---|---|---|
| Appuis | Pour le chat et le chien, ajouter une pose de profil debout par silhouette, une foulée courte et une transition assis → debout. Réutiliser les données de pelage et des pattes séparées si le rendu le permet. | Un pied posé ne glisse pas pendant l'appui. Le chat se ramasse puis bloque la pelote. Le chien tourne le corps avant de revenir. Le jouet ne passe pas à travers le museau. |
| Interruption | Tester le passage de la gamelle au bol, à la brosse puis au jeu. Ramener le regard et le corps vers l'objet choisi. | Toucher pendant chaque phase laisse l'enfant poursuivre. La cible suit l'animal et le dernier renvoi précède les félicitations. Aucun double gain. |
| Petits | Faire suivre au petit une partie du trajet de l'adulte, puis le laisser imiter une action avec un léger décalage. Réutiliser `js/chemins.js` avec les objets actuellement posés. | Le petit s'arrête côté accessible de la clôture. L'outil et la cible du parent restent accessibles. Ni chiot ni chaton. |
| Soins et matière | Faire réagir de petites zones au passage réel de la brosse ou de la tondeuse. Conserver les volumes du cou et la mâchoire pendant la mastication. Au point de contact, lancer la poussière, la laine ou l'onde avec le son. | En arrêt sur image, le bout visible de l'outil explique exactement la zone qui a changé. Pas d'effet à distance. |
| Cohérence graphique | Harmoniser la lumière et les ombres entre les silhouettes réalistes des soins, les animaux de la vue générale et le troupeau 3D. Donner aux objets déplacés une ombre au sol indépendante. | Même direction de lumière, pas d'ombre qui monte avec la balle ou traverse une auge. Une comparaison en trois vues par animal suffit pour le contrôle. |
| Mise en scène | À la première découverte, une brève anticipation, le geste puis une réaction. À la répétition, privilégier la réponse au toucher. Réserver les rapprochements aux moments importants. | Une touche interrompt le mouvement de caméra sans déplacer la cible. Réduction des animations et lecture vocale restent compatibles. |

Commencer par un seul pelage et comparer dix échanges avant d'étendre aux sept variantes. Mesurer le poids réel des images produites et le nombre de textures simultanées. Préférer des poses clés réutilisables à une vidéo par animal. Traiter le son sur les appareils réels, la qualité sonore n'a pas été notée pendant cet audit.

## 5. Après les deux ou trois premières heures

La durée est celle rapportée par Julien après les essais des enfants. L'audit simule des états de fin de parcours et ne déduit aucune durée supplémentaire de la seule modification des prix.

### Ce qui s'épuise

- `js/sauvegarde.js` définit 30 surprises pour **169 paniers** aux prix actuels. Une ferme fictive créditée de 230 paniers a pu acheter les 30 et en garder 61. Les anciens achats conservent leurs prix. Les activités continuent d'attribuer des paniers après l'épuisement du catalogue.
- `js/missions.js` propose jusqu'à trois missions parmi 48 identifiants distincts. Les missions terminées sont exclues par `possible`. `changerSaison` ne réinitialise pas la liste. Une partie avec les 48 réussites donne zéro proposition au printemps, en été, en automne, en hiver puis de nouveau au printemps.
- [Le tableau après les 48 réussites](audit-v13-1/v13end.jpg) promet pourtant une suite la saison suivante. À l'inverse, la vue générale peut dire « Toutes finies ! » quand seules les missions actuellement accessibles sont épuisées. Le même diagnostic doit alimenter les deux vues.
- Il y a **13 enquêtes** dans la version examinée, les trois premières et dix autres. Les solutions varient lors des reprises. Les quatre jeux de la maison atteignent le quatrième niveau à la septième partie de chacun. Pour les phrases du niveau 4, trois phrases parmi douze sont sélectionnées successivement. Après quatre parties, le même groupe revient. La disposition peut encore varier.

### Premier correctif accessible aux anciennes parties

Dans `js/missions.js`, partager une fonction qui distingue les cas suivants. Conserver l'état des missions actives et les identifiants déjà réussis.

| État | Phrase proposée | Action |
|---|---|---|
| Une mission est en cours | « Tu peux continuer ta mission. » | Reprendre l'étape utile |
| Il reste des missions sous conditions | « Il reste des missions à découvrir. » | Montrer **une condition réelle** vérifiée, par exemple un animal à accueillir ou une saison propice |
| Les 48 sont terminées | « Tu as réussi les 48 missions ! » | Choisir une enquête à rejouer ou préparer un projet |

Avant la création de projets, utiliser l'accès existant aux enquêtes et aux jeux de la maison. Ne promettre aucune mission à venir sans vérifier qu'elle est effectivement réalisable. Garder un bouton d'écoute et laisser le choix de la saison.

### Proposition de suite à tester en premier

**Le marché du village en trois visites libres.** L'enfant choisit une commande, décide comment réunir ce qui manque, puis voit la place changer selon ses choix. Un enfant peut préparer une fête avec les produits de sa réserve. Un autre peut viser le même résultat en cultivant et en transformant les ingrédients.

1. **Choisir.** Présenter deux commandes réalisables et un projet personnel. Exemples selon la saison et le stock, un goûter, une petite boulangerie ou un stand de jus. Montrer les ingrédients disponibles, ceux à chercher et l'objet qui changera sur la place. Éviter les trois premières propositions systématiquement identiques.
2. **Organiser.** L'enfant choisit de commencer par les champs, le moulin, la cuisine ou la livraison. Une fiche avec trois illustrations montre les étapes. Il peut quitter et reprendre. Le type de marchandise détermine comment charger la remorque. La difficulté vient du choix de l'ordre et de la place.
3. **Transformer la ferme.** Permettre d'affecter des paniers excédentaires à un auvent, un panneau, un étal ou des fleurs, avec aperçu avant validation. Laisser déplacer ou échanger les éléments sans perte. Une photo souvenir et la réaction d'un habitant rendent la fin visible.
4. **Rejouer.** Varier le destinataire, le produit, la capacité et l'agencement. Mémoriser les dernières combinaisons par ferme. Proposer « Une autre idée » sans retirer de panier ni effacer le projet déjà commencé. Laisser tout le temps voulu.

**Deuxième projet suggéré, de la laine au bonnet.** La mission existante demande trois laines. Ajouter le tri, la fabrication du fil et le choix d'un motif à reproduire. Le bonnet devient ensuite portable par le fermier. Les enfants qui aiment les animaux obtiennent un parcours différent des livraisons.

**Troisième projet suggéré, l'album vivant.** Exploiter les souvenirs existants avec des paires avant/après, petite puis grande bête, même parcelle à deux saisons, ou même endroit avant et après aménagement. Conserver le fonctionnement local. Ne pas obliger à supprimer les photos actuelles pour débloquer un nouveau travail.

### Garde-fous et évaluation avec les enfants

- Séparer les 48 réussites historiques des commandes rejouables. Ne jamais vider l'historique pour relancer le tableau. Ne pas demander une ressource inaccessible dans la saison affichée. Une mission suspendue reste acquise.
- Garder la comptabilité actuelle. Un produit ramassé compte au geste, une transformation est soldée une seule fois, un prêt ou une simple livraison n'ajoute pas un panier. Tester fermeture et reprise avant et après chaque transaction, y compris avec deux onglets.
- Préserver `payes` et le solde. Versionner le format seulement si de nouvelles données persistantes sont nécessaires. Tester une partie neuve, une ancienne avec achats aux anciens prix et une ferme qui a déjà tout.
- Pour la prochaine séance, proposer une ferme terminée et observer si l'enfant sait choisir une activité, expliquer ce qu'il construit et reprendre après une interruption. Demander ensuite ce qu'il aimerait changer. Noter manuellement les hésitations et les initiatives. Aucune télémétrie, échéance, série quotidienne ou punition.

## 6. Périmètre et vérification après correction

Les contrôles ont utilisé Brave sans fenêtre et un profil isolé. Formats simulés 1 440 × 810, 1 024 × 768, 844 × 390, 740 × 340 et 568 × 320. Passage de 390 × 844 à 844 × 390 vérifié dans ce navigateur. Les captures n'ont pas toutes été faites dans chaque format. Les fermes fictives couvrent notamment les animaux obtenus, une naissance déjà accueillie, toutes les surprises, la liste complète de missions et les jeux avancés. Les parcours n'ont pas été rejoués intégralement avec un enfant.

- Les **138 tests actifs** passent avec `node --test "tests/*.test.js"`. Le lancement global `node --test` a compté 160 tests, dont quatre échecs dans les anciennes copies sous `outils/versions/`. Garder les archives hors de la découverte des tests du jeu courant.
- Vérifier ensuite une première visite, une relance hors ligne et une mise à jour interrompue. Rejouer chaque trajet depuis la vraie carte, un champ choisi puis un changement d'outil, le retour arrière, le passage à l'autre saison et la reprise de la ferme.
- Vérifier sur iPhone dans Vivaldi et Safari, puis sur iPad, avec les barres visibles et en plein écran. Démarrer en portrait, tourner avant la fin du chargement, revenir d'arrière-plan, reprendre un geste et écouter les consignes. Vérifier les quatre niveaux des jeux, en particulier le niveau 4 avec texte agrandi.
- La version GitHub Pages et le VPN de Julien ne sont pas mesurés. Refaire les mêmes parcours sur l'hébergement réel avant d'attribuer un délai au réseau. Comparer les volumes réellement transférés, la première interaction, les pauses et la disponibilité hors connexion.

**Pour la prochaine passe**, viser une réponse visuelle au toucher en moins de 100 ms, aucune immobilisation de la navigation pendant la préparation 3D et un p95 sous 33 ms en conduite sur le plus petit appareil visé. Ce sont des objectifs proposés. Mesurer sur appareil pendant 60 s au moins, notamment en moisson, en tonte, sous la neige et avec plusieurs animaux. Relever les pauses au-dessus de 50 ms et le délai jusqu'au premier geste accepté.
