# Ma ferme · Cahier des charges pour Claude Code

**Suite de la version 13.1 — 1er janvier 2027**  
Destinataire principal • Claude Code  
Base de travail • [Plan](PLAN.md) · [Journal](JOURNAL.md) · [Audit 13.1 et douze captures](AUDIT-13-1-FLUIDITE-DESIGN.md) · [Extensions précédentes](Ma-ferme-Extensions-Claude-Code.md)

Julien souhaite prolonger le plaisir de jouer après les premiers déblocages, tout en préservant la fluidité, la lisibilité et le réalisme. Les enfants ayant essayé une version antérieure avaient épuisé les possibilités de gain en deux à trois heures. Cette durée est un retour de jeu. La durée de la nouvelle version reste à mesurer.

Ce document décrit les évolutions proposées. Les prix, quantités, seuils et objectifs de performance indiqués comme propositions sont à ajuster aux essais. Les règles de Julien et les sauvegardes existantes priment. Le présent dépôt documentaire ne change ni le jeu ni sa version.

**Accès direct** · [Priorités](#priorites) · [Ergonomie](#correctifs) · [Fluidité](#fluidite) · [Animaux et gestes](#realisme) · [Mes projets](#projets) · [Village](#village) · [Bonnet](#bonnet) · [Album](#album) · [Rejouer](#rejouer) · [Sauvegardes](#sauvegarde) · [24 tests](#recette) · [Première livraison](#relais)

<a id="priorites"></a>

## 1. Résultat attendu et ordre des livraisons

Quand l'enfant revient sur une ferme qui a déjà tout acheté, il doit pouvoir choisir quelque chose à fabriquer, un endroit à transformer ou une scène à observer. Il doit retrouver ce choix après fermeture et pouvoir raconter ce qu'il a changé. Les paniers restent utiles, sans devenir une condition pour accéder à la suite.

| Lot | Version jouable à rendre à la fin du lot | Critère de passage |
|---|---|---|
| A | Corriger le blocage des champs, la fin des missions et les petits écrans | Champs accessibles sans le fichier du chien, messages justes, commandes lisibles |
| B | Ouvrir les ateliers plus vite et stabiliser le rendu | Mesures avant/après, aucune régression du double-clic ni du hors-ligne |
| C | Affiner les soins, les déplacements et les transitions | Un pelage témoin validé en mouvement, puis extension aux autres |
| D | Ajouter « Mes projets » et une commande complète du village | Une ancienne ferme terminée joue tout de suite et reprend au bon geste |
| E | Étendre le marché aux commandes renouvelables et aux aménagements | Deux commandes différentes peuvent se succéder sans double dépense |
| F | De la laine au bonnet | Un bonnet personnalisé reste porté après fermeture |
| G | L'album vivant | Une paire peut être terminée avec un album déjà plein |
| H | Relier et équilibrer les trois projets | Les enfants peuvent expliquer leurs choix, changer de projet et revenir sans aide technique |

Conserver chaque lot jouable. Commencer par une tranche complète avant de multiplier les variantes. Garder les entrées des fonctions inachevées hors de l'interface. Reprendre les noms de modules actuels après vérification de la version locale. Appliquer les règles du dépôt pour le journal, les copies datées, les fichiers générés et la publication.

### Principes communs

- Aucun délai, aucune perte, aucun animal malade, aucune série quotidienne. Les saisons restent manuelles. Les projets traversent les saisons. Une attente narrative propose « Voir la suite ».
- Garder le libre accès aux ateliers actuels. Aucune condition de 48 missions ou de 30 achats pour commencer un projet. Les enfants déjà avancés accèdent aux trois dès leur disponibilité.
- Une consigne courte, une action attendue, un bouton d'écoute français. Chaque action présente texte et pictogramme. L'enfant voit ce qu'il tient, où agir et ce qui a changé.
- Conserver les trois aides. « Montre-moi » souligne aussitôt et mime le prochain geste. « Je cherche un peu » laisse les délais existants. « Tout seul ! » attend l'ampoule. Une démonstration n'exécute jamais le travail.
- Prendre puis utiliser. Le contact se fait par le bout de l'outil. Toute nouvelle manipulation passe par la main existante. Pour les gestes précis, offrir aussi « toucher la pièce, puis sa place ». Le curseur et le doigt ont les mêmes possibilités.
- Un essai incorrect laisse la pièce accessible. Une indication localisée suffit. Aucun message plein écran pendant l'observation. Les annonces de fin se ferment et respectent la fin du geste.
- Aucune donnée personnelle transmise. Prénoms et noms des animaux sont rendus en texte simple. Aucun service externe, bibliothèque ou vidéo nécessaire au fonctionnement.

<a id="correctifs"></a>

## 2. Lot A · Corrections prioritaires

### A1. Une panne isolée ne doit pas bloquer les champs

**Reproduction vérifiée.** Sur une première ouverture, empêcher le chargement de `chien-donnees.js` puis sélectionner les champs. Le message d'erreur apparaît alors que le chien n'intervient pas dans le labour. [Capture](audit-v13-1/v13erreur.jpg)

Dans `js/suite.js`, remplacer le besoin commun de cinq fichiers par une liste minimale par destination. Maintenir les dépendances d'initialisation des objets partagés. Dresser la liste à partir de chaque modèle réellement utilisé, y compris les roues, outils et changements de véhicule.

| Destination | Première hypothèse à vérifier | Scénario indispensable |
|---|---|---|
| Champs | Base `engins-donnees` | Labour, semis, citerne, moisson, bottes, tracteur bleu |
| Livraison | Base puis complément remorque | Charger, reculer, décharger, revenir |
| Cour | Base puis chargeur | Lever la fourche avec une charge et la déposer |
| Eau et enclos | Base si requise pour le registre, puis construction | Poser, retirer, tourner et valider |
| Chien de berger | Registre requis puis modèles de troupeau | Appeler, conduire le troupeau et le faire entrer |
| Soins | Images de la famille demandée seulement | Étable et pré, petits, chat et niche |

Une requête en cours est partagée. Une priorité nouvelle passe devant les tâches facultatives en attente. Un échec conserve les fichiers acquis. Une relance ne doit pas attendre à nouveau les fichiers réussis. Une arrivée tardive après « Retour » ne modifie pas le nouvel écran. Si la base commune elle-même est trop lourde pour le chien, séparer ultérieurement le registre vide des données du tracteur dans le générateur.

### A2. Corriger la fin de la progression actuelle

Les 30 surprises coûtent 169 paniers aux prix actuels. Les 48 missions ont des identifiants distincts. La fonction `possible` écarte les missions faites et le changement de saison ne les remet pas à zéro. La [promesse actuelle de nouvelles missions](audit-v13-1/v13end.jpg) est donc fausse quand tout est terminé.

Créer une décision commune dans `js/missions.js` pour la carte, le tableau et l'écoute. Calculer à partir des identifiants reconnus, sans comparer uniquement la longueur du tableau enregistré. Traiter ces cas dans l'ordre.

| Situation | Phrase suggérée | Action principale |
|---|---|---|
| Une remise est prête | « Ta commande est prête. » | Vérifier puis remettre |
| Une mission est en cours | « Tu peux continuer ta mission. » | Reprendre l'étape utile |
| Au moins une offre est accessible | « Choisis une mission. » | Conserver jusqu'à trois cartes, actives comprises |
| Offres restantes sous conditions | « Il reste des missions à découvrir. » | Montrer une condition vérifiée et une autre activité disponible |
| Catalogue terminé | « Tu as réussi les 48 missions ! » | « Mes projets » et « Rejouer une enquête » |

Construire le total depuis le catalogue. Avant le lot D, orienter vers les enquêtes ou les jeux de la maison. Ne jamais annoncer une saison précise sans avoir vérifié l'accessibilité de la mission. Conserver les missions actives et les progrès historiques. Ajouter le même accès à la fin des surprises et une invitation discrète lorsque le dernier achat vient d'être fait.

### A3. Design et ergonomie

Tester chaque ligne en texte normal puis agrandi. Les chiffres ci-dessous décrivent les constats de l'audit et les objectifs de correction.

| Zone | Correction à réaliser | Validation |
|---|---|---|
| [Maison](audit-v13-1/v13maxmaison.jpg) | Écarter « Mes animaux » et « Mes surprises », qui se recouvrent de 7,5 px à 568 × 320. Utiliser deux rangées ou le compteur de paniers. Préserver les objets tactiles. | Aucun chevauchement, même avec le grand texte et un prénom long |
| [Champs](audit-v13-1/v13568champs.jpg) | Mettre nom et action au-dessus de l'illustration. Réduire les marges, puis la hauteur du véhicule. Reprendre la couleur débloquée, représenter une culture en attente par une pousse et illustrer le résultat de l'outil. | Les trois prochaines actions se lisent sans défiler. « Regarder » reste possible sur un champ en croissance |
| [Pré](audit-v13-1/v13568pre.jpg) | Essayer « Prends la tondeuse. » et réserver « sur la souche » à l'aide. Ajuster `CADRES.pre`. | Tête du poney, mouton du haut et outils visibles et accessibles |
| [Enquêtes](audit-v13-1/v13568enquetes.jpg) | Éloigner compteur et étoiles des trois indices. Garder une indication discrète des indices déjà observés. | Chaque case reste lisible et touchable du premier au treizième cas |
| [Puzzle](audit-v13-1/v13maxpuzzle.jpg) | Réserver la hauteur de la consigne. Au niveau 4, proposer le tri des bords ou deux tiroirs de pièces. Permettre la pose en deux touches. | Les 20 pièces restent accessibles. Aucune pièce sous les étoiles ni sous la consigne |
| [Mots](audit-v13-1/v13maxmots.jpg) | Regrouper difficulté et progression. Réserver les rangées de mots et de réponses. | Vérifier la première et la dernière étiquette des phrases longues |
| Accueil, ferme et autres lieux | Garder les libellés, le portrait et les icônes actuels. Rendre « Reprendre » compact. Mettre un projet en cours dans cette zone. | Aucun bouton permanent supplémentaire sur la carte. Retour au même groupe et à la même position |
| Barre d'atelier | Action en cours, prochain outil utile et « Autres » avec le nombre restant sur téléphone. Aucun déplacement de bouton sous le doigt. | Le bouton attendu est stable entre appui et relâchement |

Conserver la police Andika et la hiérarchie existante. Au moins 24 px pour la consigne sur tablette, viser les 26 px relevés. Réserver une bande commune pour l'écoute, l'aide et la difficulté des jeux de table. Prévoir des boutons de 60 px au moins. Mesurer les zones qui reçoivent réellement le toucher, notamment les libellés de 36 px et les commandes de 38 à 40 px observés sur petit écran. Si l'espace manque, regrouper les fonctions secondaires. Vérifier le centre et les bords avec `elementFromPoint`, sans compter les boutons masqués derrière une fenêtre modale.

Pour les outils, utiliser trois signes distincts. Un contour désigne l'objet disponible, une silhouette de main indique l'objet tenu, une cible au sol montre où agir. Après validation, une coche discrète suffit. Limiter les mouvements secondaires autour d'un geste précis. Garder la croix du plein écran Safari dégagée.

<a id="fluidite"></a>

## 3. Lot B · Chargement, fluidité et poids

### B1. Budgets et indicateurs

Les valeurs de gauche sont celles de l'audit, sur PC et connexion simulée. Les objectifs de droite sont proposés pour le développement. Reprendre les mesures avant chaque comparaison et noter le navigateur, la densité de pixels, le matériel et le nombre d'essais.

| Indicateur | Référence 13.1 | Cible proposée |
|---|---|---|
| Scripts avant accueil | 59 fichiers, 1,20 Mo bruts et 406 ko gzip simulés | Aucun script de projet lourd dans ce chemin. Essayer de passer sous 350 ko gzip |
| Ensemble des fichiers du jeu | 1 326 fichiers, 55,95 Mo bruts | Viser moins de 58 Mo avec les trois projets, en réemployant les décors |
| Accueil prêt à 3 Mbit/s et 140 ms | 5,14 à 5,85 s | Viser 4 s, mesurer séparément l'apparition de « Jouer » |
| Champs après choix à ce débit | 13,27 à 13,32 s avec images | Viser moins de 9 s. Le prototype en mémoire a atteint 8,37 à 9,09 s |
| Retour visible d'un toucher | À relever | Moins de 100 ms pour l'état pressé, la prise ou l'annonce |
| Conduite et animation active | À confirmer sur appareils | 95 % des intervalles entre images sous 33 ms sur l'appareil le moins puissant visé |
| Installation complète puis relance déconnectée | Environ 2,1 s pour l'accueil dans deux essais | Conserver le fonctionnement sans réseau et contrôler les délais après ajout des projets |

Le prototype a limité les données des champs **et** suspendu les téléchargements généraux. Répéter en isolant chaque changement. Mesurer séparément la construction de l'écran, le décor prêt, la première image animée et le premier geste réellement accepté. Ne pas retenir comme seule mesure la fin du chargement HTML.

### B2. Première visite et accès aux ateliers

1. Dans `js/jeu.js`, permettre de consulter les cartes des champs sans moteur 3D. Préparer l'engin et le décor de la saison pendant le choix. Si l'enfant change d'avis, son dernier choix est prioritaire. Garder « La ferme » actif. Afficher « Je prépare le tracteur. » et l'image adaptée en cas d'attente.
2. Partager une file entre `js/suite.js`, le démarrage et le mécanisme hors ligne. Servir d'abord l'action demandée, ensuite les ressources probables, enfin le reste. Éviter la famine de l'installation si l'enfant reste à l'accueil. Les sons manquants ne doivent pas empêcher un geste.
3. Étudier des regroupements générés de scripts classiques et le report des données de lieux et de découvertes. Inventorier ce qui est lu dès l'évaluation. Conserver l'ordre des dépendances, les fichiers sources et l'ouverture directe par double-clic. Aucun module ES ni requête locale par `fetch`.
4. Attendre le décodage des images réellement nécessaires. Pendant cette attente, garder une vignette du lieu ou une transition immobile. Ne pas conserver une ancienne cible active sur une nouvelle scène. Une image secondaire lente n'empêche pas de jouer.
5. Conserver la réserve hors ligne par édition, la validation des empreintes, la reprise partielle et le remplacement seulement quand tout est disponible. Tester la mise à jour après coupure ainsi que la première installation. Distinguer les requêtes revalidées des transferts complets.

### B3. Rendu et ressources

- Dans `js/engins3d.js`, le premier contrôle de liaison WebGL a attendu environ 1,25 s pour les champs et 1,30 s pour le chien sur le PC essayé. Préparer le programme dans son contexte de dessin. Tester `KHR_parallel_shader_compile` si disponible, avec vérification différée, chemin compatible et croquis de secours. Ne pas multiplier les contextes permanents.
- Dans `js/champs.js`, environ 2 755 appels de dessin ont été relevés en une seconde derrière le choix de parcelle. Figer cette image, puis redessiner à la sélection, au redimensionnement, à la restauration ou à l'arrivée d'une ressource. Distinguer décor fixe et mouvements utiles dans le troupeau.
- Dans toutes les scènes, arrêter les boucles et écouteurs en quittant, borner le temps de reprise, annuler les commandes au relâchement, à la perte de capture et au changement d'onglet. Contrôler que les commandes masquées en conduite reviennent dès l'arrêt. Éviter de créer un canvas par tâche secondaire.
- Les images représentent 49,49 Mo, dont 22,60 Mo de décors et 7,38 Mo d'icônes. Tester dix icônes lourdes en WebP transparent via les scripts de préparation. Comparer les contours sur fond clair et sombre en densités 1 et 2. Certaines icônes de 256 px sont utilisées à 227 px dans les surprises. Ne pas réduire aveuglément tout le dossier.
- Partager les décors du marché, du pré, de la maison et de la table. De nouveaux éléments graphiques se chargent avec le projet concerné. Mesurer séparément le coût du jeu installé, des images décodées et du stockage des parties.

<a id="realisme"></a>

## 4. Lot C · Réalisme et mise en scène

### C1. Des animaux qui agissent sur ce qu'ils regardent

Conserver les poses de [repas du chien](audit-v13-1/repas13niche.jpg) et du [chat](audit-v13-1/repas13chat.jpg) intégrées par Claude dans `js/repas.js`. Le rebord de la gamelle passe devant le museau. Utiliser les points de raccord de ces poses pour revenir à la position debout. Commencer par un pelage témoin, observer dix échanges de jeu puis contrôler les sept variantes. Comparer les poids et textures avant généralisation.

| Moment | Chien et balle | Chat et pelote | Détail à contrôler |
|---|---|---|---|
| Invitation | Se redresse, oriente les oreilles, regarde la balle | Suit la pelote du regard, abaisse les épaules | Le jouet reste prenable dès la première touche |
| Envoi | S'élance vers le point de chute après le départ de la balle | Attend un instant en appui sur les postérieurs | Toucher une zone ou glisser. Limiter le trajet à un sol accessible |
| Approche | Alterne des foulées, ralentit près du rebond | Bondit bas, freine avec les pattes avant | Synchroniser la vitesse au sol avec la distance parcourue par une foulée |
| Contact | Ouvre la gueule, saisit la balle sur le dernier rebond | Bloque la pelote avec une patte, puis la repousse | Lier le jouet au museau ou à la patte seulement au contact. La balle reste en partie visible |
| Retour | Tourne tout le corps, revient, pose la balle près de l'enfant | Se réoriente vers la pelote qui roule et la laisse repartir vers l'enfant | Le jouet et sa cible coïncident à l'arrivée, y compris si l'écran tourne |
| Suite | Attend la relance ou s'assoit | Observe, se lèche la patte ou se rassoit | Proposer de rejouer librement après le travail. La dernière restitution précède le message de fin |

**Appuis.** Créer un profil debout par silhouette. Relier épaule, coude, poignet et patte d'une part, hanche, genou, jarret et pied d'autre part. Garder la longueur des segments. Pendant l'appui, mémoriser le point au sol. Lorsque le corps avance, fléchir les articulations avant de lever le pied. Si l'allonge manque, écourter la foulée. Passer par une pose de trois quarts pour tourner. Comparer à vitesse normale puis au ralenti, sur trajets courts, longs et inversés. Vérifier le sens des articulations et les raccords du pelage.

**Initiative de l'enfant.** Garder un seul mouvement principal à la fois. Lors d'un jeu libre, le dernier point indiqué avant le départ remplace la destination précédente. Après le départ, permettre de préparer une relance visible. Les gestes de travail validés conservent leur ordre dans `main.faire`. Si l'enfant prend la brosse, achever le contact engagé, libérer le jouet, rejoindre une pose stable puis orienter le regard vers la brosse. Au départ du lieu, annuler les rappels visuels. Trois touches rapides, un changement d'outil et un retour à la ferme ne créent aucune validation en trop.

### C2. Soins, petits et vie du décor

| Sujet | Proposition concrète | Preuve attendue |
|---|---|---|
| Vache | Faire pivoter le cou depuis l'épaule, soutenir la gorge par un volume intermédiaire, conserver la largeur à la jonction et séparer le mouvement de mâchoire | Comparer relevée, à mi-course, au foin et en remontée. Aucune pointe, tache de pelage étirée ou tête traversant la mangeoire |
| Traite | Déclencher le filet au geste, le faire suivre le bord du seau incliné. Lier niveau de départ, quantité versée, niveau du bidon et son | Le dernier filet rejoint le bidon. Aucun fond blanc résiduel, un seul lait comptabilisé par unité réellement rangée |
| Moutons et brossage | Balayer la zone entre deux positions de la tête d'outil pour les gestes rapides. Modifier seulement les touffes touchées. Dégager l'animal du haut | Une passe lente et la même passe rapide nettoient la même bande. Repasser au même endroit ne tond pas le voisin |
| Pelle, paille et eau | Prendre par le manche, charger au bord de la pelle, afficher la matière pendant le trajet et vider au contact du récipient | L'outil tenu reste visible au-dessus du doigt. Les doigts seuls sur la cible ne déclenchent rien |
| Poules, canards, lapins | Alterner coups de bec et regards, faire précéder le sillage par la poitrine, poser les pattes avant du lapin avant de ramener les pattes arrière | Les animaux voisins ne répètent pas la même boucle en phase. Les œufs et les bols demeurent accessibles |
| Petits | Suivre une partie du trajet du parent, s'arrêter puis imiter un geste décalé. Recalculer avec `js/chemins.js` et les obstacles réellement posés | Si la barrière ferme le passage, rester du côté accessible. Aucun petit devant une prise active. Ni chiot ni chaton |
| Engins | Montrer le sens choisi devant ou derrière le véhicule, le contact de l'outil au sol et le changement de terrain sous sa largeur réelle | Après marche arrière puis relâchement, le véhicule s'arrête. Un changement de champ ou de machine passe par un choix explicite |

### C3. Rythme, son et cohérence visuelle

- Essayer une anticipation de 100 à 200 ms après un premier signe tactile immédiat, un geste de durée liée à la distance et une réaction brève. Pour les gestes répétés, laisser agir aussitôt. Les durées concernent l'animation seule.
- Réserver un léger rapprochement à une première rencontre, une naissance ou une inauguration. Une touche interrompt le rapprochement. Recalculer les cibles dans le même repère que l'image. En mouvement réduit, garder deux poses lisibles et le résultat. En l'absence de WebGL, le geste reste intégralement jouable.
- Donner aux animaux des pauses, des respirations discrètes, un battement d'oreille ou un regard vers l'outil. Limiter ces détails aux sujets visibles. Déclencher poussière, brins de laine, onde et son au point de contact. Réduire les bruits d'ambiance pendant la voix. Tester aussi le jeu muet.
- Comparer côte à côte une même espèce dans la ferme, l'atelier et le troupeau lorsqu'elle est présente. Aligner proportions, teintes et direction de lumière. L'ombre reste au sol, plus douce quand le jouet monte. Vérifier les passages devant et derrière les clôtures.
- Produire les poses avec les scripts de préparation appropriés. Partager les silhouettes et les points d'articulation lorsque les proportions le permettent. Garder les images existantes comme solution de repli. Aucun dessin à la main dans les fichiers de données générés.

<a id="projets"></a>

## 5. Lot D · « Mes projets », trois façons de continuer

### D1. Accès et choix

Depuis le tableau des missions, proposer « Mes projets ». Après le dernier achat ou la dernière mission, montrer une seule invitation refermable. Dans la maison, reprendre l'entrée existante la plus proche. Sur la carte, une ligne « Reprendre » suffit. En cas de plusieurs projets actifs, elle revient au dernier consulté avec un accès aux deux autres.

| Carte | Question pour l'enfant | Résultat visible | Première décision |
|---|---|---|---|
| Le marché du village | « Que veux-tu préparer ? » | Un étal aménagé, des habitants servis | Choisir le produit et le chemin pour l'obtenir |
| De la laine au bonnet | « Quel bonnet veux-tu porter ? » | Son fermier porte le modèle créé | Choisir les couleurs et la règle du motif |
| L'album vivant | « Qu'est-ce qui a changé ? » | Deux scènes comparables et une légende | Choisir un lieu ou un animal à suivre |

Chaque carte montre un résultat illustré, un verbe et le prochain geste. Sur petit écran, garder ces trois éléments ensemble. Le détail s'ouvre après sélection. Une fiche de trois vignettes indique « fait », « ici », « ensuite » avec formes et mots. Toucher une étape faite permet de la revoir. Seules les actions encore valides sont proposées. Le retour ramène à la carte d'origine.

### D2. Liberté, reprise et difficulté

- Une réalisation en cours par famille et par ferme. Les trois familles peuvent avancer en parallèle avec une mission classique. Ouvrir une nouvelle idée ne remplace jamais le travail commencé. Proposer « Continuer » ou « Voir une autre idée ». Un remplacement réel demande une confirmation illustrée qui indique ce qui sera conservé.
- Garder le trajet de retour du projet distinct de celui d'une mission dans `js/jeu.js`. Exemple après le moulin, proposer « Retour au goûter » et « Rester ici ». Si la cuisine possède une préparation inachevée, montrer « Finir ma soupe » avant de suggérer le pain. Ne jamais annuler silencieusement l'autre préparation.
- Enregistrer le dernier geste **validé**. Un objet en l'air revient à sa dernière place stable. Les animations, pointeurs et coordonnées d'écran restent temporaires. À la réouverture, montrer l'avancement puis l'objet à prendre. L'enfant peut quitter à chaque étape.
- Distinguer quantité de réflexion et niveau d'aide. Proposer « Je découvre », « Je choisis » et « J'invente » comme variantes de la tâche. Le même enfant peut demander la démonstration d'un motif difficile. Aucun recul de progression en cas de changement d'aide.
- Favoriser une action nouvelle à chaque reprise. Alterner planifier, manipuler, comparer et personnaliser. Une répétition identique reste disponible à la demande. Les objets gagnés demeurent utilisables quand le projet est terminé.

### D3. Construire une offre réellement possible

1. Lire la ferme active, sa saison, les accès aux lieux, les ateliers au repos ou déjà engagés, les plantations et les stocks. Employer les règles des lieux existants. Un produit déjà en réserve reste utilisable hors saison.
2. Calculer le manque par produit. Pour une fabrication, suivre ses ingrédients jusqu'à une source accessible. Simuler les recettes par lots dans une copie du stock, y compris les restes. Consommer virtuellement chaque unité une seule fois. Rejeter une boucle ou une voie qui ne fonctionne qu'avec un prêt sans produit final.
3. Distinguer « Déjà prêt », « À préparer » et « Pour plus tard ». Pour ce dernier cas, donner une raison réelle. Une saison différente, une pousse en attente ou un préalable inaccessible ne constituent pas une tâche immédiate. En cas de doute, garder une création libre disponible.
4. Filtrer les assemblages impossibles à charger et les motifs sans solution. Préférer des idées distinctes par le geste ou le raisonnement. Écarter les trois dernières combinaisons par ferme si le catalogue le permet. Si tout a été vu, reprendre la plus ancienne. Mémoriser l'offre présentée pour que fermer et rouvrir ne la change pas.
5. Conserver une commande acceptée même si une vente ou une saison modifie les disponibilités. Recalculer ce qui manque. Proposer un autre chemin, un autre projet ou une reprise ultérieure. Aucun changement de saison automatique.

**Cas à tester.** Avec trois laits, la fromagerie peut préparer trois fromages ou deux beurres. Une commande d'un beurre et d'un fromage demande deux fabrications, donc cinq laits au départ si les stocks transformés sont vides. Si les deux laits manquants ne sont pas accessibles, ne pas annoncer « Tout est prêt ». Montrer les deux choix réalisables séparément.

<a id="village"></a>

## 6. Lots D et E · Projet 1, le marché du village

### D4. Première livraison jouable à construire

Prendre une ferme d'essai qui possède trois unités de blé, aucune farine et aucun pain. Le moulin et la cuisine sont libres. La demande porte sur deux pains. L'enfant voit la silhouette du futur présentoir et deux places vides. Les trois visites ci-dessous peuvent s'enchaîner dans une seule séance ou s'étaler sur plusieurs jours.

| Visite | Ce que fait l'enfant | Retour visible et état conservé |
|---|---|---|
| Choisir | Touche « La boulangerie », écoute « Prépare deux pains. », puis ouvre la réserve | Deux pains manquent. La fiche montre blé → farine → pains. À chaque flèche, proposer le lieu qui réalise la transformation |
| Organiser | Porte le blé au moulin, puis choisit la cuisine. Si deux pains sont déjà disponibles, peut les prendre directement | Trois blés donnent trois farines. Deux farines donnent deux pains. Une farine reste disponible. Les ateliers conservent leurs découvertes et gains habituels |
| Installer | Emballe les pains, place les caisses, conduit ou choisit le trajet accompagné, décharge, dispose les pains et confirme « Servir » | Une seule remise de deux pains. Le présentoir se garnit, un habitant vient choisir son pain et le village conserve sa nouvelle devanture |

À vérifier à chaque étape dans le cas ci-dessus, sans autre action intercalée.

| Point de reprise | Blé | Farine | Pain | Paniers supplémentaires cumulés |
|---|---:|---:|---:|---:|
| Commande choisie | 3 | 0 | 0 | 0 |
| Début du moulin | 0 | 0 | 0 | 0 |
| Moulin terminé | 0 | 3 | 0 | 1 |
| Début de la cuisine | 0 | 1 | 0 | 1 |
| Cuisine terminée et chargement préparé | 0 | 1 | 2 | 2 |
| Remise confirmée, puis réouverture | 0 | 1 | 0 | 2 |

Pour ce premier essai, réutiliser trois caisses de transport identifiables, deux panières de pain et le présentoir démonté. Les accessoires de transport ne sont jamais des ressources à dépenser. La scène doit permettre de voir le produit sorti des caisses et posé sur le comptoir. La fête reste accessible avec zéro panier.

### E1. Variantes proposées

Présenter jusqu'à deux commandes faisables et une création personnelle. Si une seule commande est accessible, laisser davantage de place à son illustration. Ne pas combler un emplacement avec une demande impossible. Les quantités suivantes servent de premiers réglages.

| Idée | Remise | Question de logique ou de manipulation | Trace durable proposée |
|---|---|---|---|
| La boulangerie | 2 pains | Ai-je déjà du pain ou faut-il passer au moulin ? | Présentoir en bois |
| Le goûter | 1 pain, 1 miel | Quelle étape faire en premier si le pain est prêt ? | Nappe à carreaux |
| Le bar à jus | 2 jus, 1 pomme | Où caler les bouteilles pour qu'elles restent debout ? | Ardoise avec une pomme |
| Le pique-nique | 1 pain, 1 fromage, 1 jus | Dans quel ordre décharger pour poser la nappe avant les plats ? | Corbeille de pique-nique |
| La crèmerie | 1 beurre, 1 fromage | Garder assez de lait pour les deux recettes | Enseigne de la vache |
| La soupe du jardin | 2 soupes | Choisir le trajet en fonction des légumes disponibles selon la recette actuelle | Marmite et banc |
| Mon étal | Aucun produit obligatoire | Trouver deux dispositions en gardant le passage libre | Disposition personnelle conservée |

Les traces sont des variantes de décor réutilisables. Les obtenir par le projet correspondant. Ne jamais les revendre contre des paniers. Une nouvelle réussite permet de redécorer et de revoir la scène avec d'autres habitants. Changer d'habitant doit introduire une préférence visible, par exemple un panier facile à atteindre ou deux places voisines.

### E2. Charger, transporter et aménager

- **Je découvre.** Trois silhouettes correspondent à trois caisses. Toucher une caisse puis sa place ou la faire glisser. Un dessin indique ce qu'elle contient. La caisse change d'ombre à la pose.
- **Je choisis.** Offrir trois emplacements au sol. Le plus proche du hayon sort le premier. Une caisse lourde possède un socle large, les bouteilles un casier vertical. Permettre l'échange direct de deux places. Une flèche montre le côté de déchargement.
- **J'invente.** Proposer deux emplacements bas et un emplacement sur une caisse solide. Une fragile reste libre au-dessus. Exemple possible avec le présentoir en bas à gauche, le linge dessus et le jus dans le casier de droite. Si le présentoir doit sortir en premier, modifier le plan ou offrir un quatrième emplacement. Vérifier par énumération qu'il existe au moins une solution pour chaque combinaison de contraintes. Accepter toutes les solutions.
- **Transport.** Réutiliser la conduite et l'assistance de `js/route.js`. Proposer « Je conduis » et « Suivre la route ». Le passage en marche arrière ne déplace aucune caisse. Le mode accompagné reste réversible. Laisser terminer une livraison classique déjà entamée, ou préparer l'étal directement sans écraser sa route.
- **Arrivée.** Une coupe courte montre les caisses posées. L'enfant place lui-même les produits en suivant le dessin du stand. Si la réserve a changé, montrer le produit manquant avant « Servir ». Laisser le plan de chargement en mémoire.
- **Aménagement.** Trois zones au départ, toit, façade et sol. Montrer les accès devant le comptoir. Viser un déplacement direct entre zones compatibles, avec aperçu, rotation par bouton et « Annuler ». Une zone impossible montre son contour et conserve la pièce à sa place. Réutiliser `js/terrain.js` si les contraintes correspondent.

Pour la première version, garder les trois charges du trajet actuel. Le plan logique peut être dessiné en 2D avant le départ. Conserver l'association entre une caisse et son emplacement jusqu'au déchargement. Si le nombre de caisses doit varier ensuite, étendre simultanément le rendu, les contrôles de sauvegarde et les tests de l'ancienne route à trois cases.

### E3. À quoi servent les paniers restants ?

Les créations de base et les traces du tableau restent gratuites. Proposer en supplément un seul achat permanent par variante. Essayer une jardinière à 3 paniers, un panneau sculpté à 5, un auvent rayé à 8 et un second meuble à 12. Afficher l'objet sur place, son prix et le solde après achat avant le bouton « Installer ». Permettre « Garder mon étal » et revenir sans dépense.

Dans la ferme fictive de l'audit, 230 paniers gagnés et 169 déjà dépensés laissent 61 paniers. Les quatre options à 28 au total en laisseraient 33. Cette marge est volontaire. Ne pas absorber artificiellement tout le solde. Replacer, ranger ou changer de couleur est gratuit. Conserver les acquisitions du village dans une catégorie séparée des 30 surprises historiques, avec les mêmes garanties de prix payé. L'état « tout obtenu » de la série initiale reste vrai.

<a id="bonnet"></a>

## 7. Lot F · Projet 2, de la laine au bonnet

### F1. Du mouton au portrait

L'actuelle mission `bonnet` demande trois laines pour Mamie. La conserver telle quelle. Son accomplissement peut ouvrir une invitation illustrée « À ton tour de tricoter ! ». Aucune obligation de la refaire. Distinguer « Pour Mamie » et « Pour mon bonnet » quand il reste peu de laine.

| Étape | Geste et consigne possible | Ce qui persiste |
|---|---|---|
| Choisir | « Choisis ton bonnet. » Voir le résultat sur son avatar. Choisir une création libre ou un exemple à compléter | Forme, palette, règle choisie et objectif |
| Obtenir | « Prends une laine. » Utiliser une unité en réserve, aller tondre ou choisir « Je m'entraîne » | Origine de la laine et quantité déjà engagée |
| Trier | « Enlève les brins de paille. » Séparer les brins et les touffes par silhouette, sans geste chronométré | Éléments triés, identifiés individuellement |
| Filer | « Fais tourner le rouet. » Tirer doucement le fil vers la bobine ou toucher successivement trois repères | Longueur par sections validées. La bobine grossit et la touffe diminue ensemble |
| Composer | « Continue les rayures. » Choisir une pelote puis une bande. Proposer « Défaire » et « Écouter le motif » | Couleurs et symboles de chaque bande. Retour au dernier rang complet |
| Finir | « Ajoute le pompon. » Proposer aussi « Sans pompon ». Confirmer le modèle sur le portrait | Modèle unique de la fabrication, atelier terminé et découverte en attente |
| Porter | « Tu veux le mettre ? » Essayer, porter, ranger, remettre le chapeau de paille | Bonnet équipé ou tenue précédente, cohérents dans les vues du fermier |

L'entraînement utilise les mêmes gestes avec un aperçu explicite « La laine est prêtée. » Il permet de conserver un patron à refaire. Une création portable demande une vraie laine et une confirmation unique au démarrage de la fabrication réelle. Ne pas transformer une séance prêtée en achat silencieux. Le rouet peut avancer par petits gestes sans maintenir un rythme. Une mauvaise case peut être corrigée seule.

### F2. Une difficulté qui change le raisonnement

| Proposition | Exemple affiché à l'enfant | Validation |
|---|---|---|
| Reproduire | Rouge, bleu, rouge, bleu | Modèle toujours visible, accepter une pose dans tout rang libre |
| Prolonger | Soleil, soleil, feuille, soleil, soleil, … | Montrer explicitement le groupe de trois. Une feuille complète le second groupe |
| Refléter | Étoile, lune, feuille, axe central, … | Compléter feuille, lune, étoile. Montrer les deux cases symétriques si l'aide est demandée |
| Inventer | Deux à huit bandes et un choix de bordure | Accepter une création unie ou libre. Proposer d'en reproduire le motif une autre fois |

Associer chaque teinte à un symbole et à un nom prononçable. Garder les symboles sur les pelotes même si la couleur change. En mode guidé, toucher « Pourquoi ? » anime la correspondance entre deux rangs. Aucun effacement de tout le travail en cas d'erreur.

### F3. Rendu et collection

Préparer un masque de tête et des points d'ancrage pour chacun des quatre avatars. Masquer le chapeau de paille durant le port, conserver cheveux et oreilles devant lorsque nécessaire. Vérifier portrait de sauvegarde, accueil de la ferme et maison, en petit et grand format. La tenue reste liée à la ferme quand l'avatar change.

Conserver une description du bonnet, sans exporter une nouvelle image par couleur. Générer l'aperçu à partir de la forme, de la suite de bandes, du revers et du pompon. Proposer douze modèles favoris pour un premier essai. À capacité atteinte, proposer de porter la création actuelle et de la garder à part jusqu'au choix d'un favori à remplacer. Ne jamais supprimer d'office le bonnet porté. Prévenir avant d'utiliser la laine pour un modèle déjà possédé et proposer de le remettre gratuitement.

<a id="album"></a>

## 8. Lot G · Projet 3, l'album vivant

### G1. Une paire que l'enfant peut terminer tout de suite

Premier parcours conseillé sur une ferme avancée, « Retrouve la différence ». Choisir un endroit de la ferme. Montrer un cadre léger, laisser le déplacer puis toucher « Garder la première vue ». Proposer de déplacer un banc ou de changer la couleur de la grange. Revenir au même cadrage par « Reprendre la vue ». Toucher l'élément différent dans l'une ou l'autre image et choisir une courte légende à écouter.

Si les 24 objets d'aménagement sont déjà posés, le déplacement ou la couleur restent possibles. Offrir « Remettre comme avant » après la comparaison, limité à la modification concernée. Ne jamais restaurer une copie complète de la ferme qui écraserait des travaux effectués entre les deux vues.

| Paire | Condition de départ | Ce qui prouve le changement | Si l'occasion est passée |
|---|---|---|---|
| Mon coin de ferme | Un élément modifiable apparaît dans le cadre | Même lieu, élément ajouté, déplacé ou recoloré dans la zone visible | Refaire une nouvelle paire immédiatement |
| Du petit au grand | Un petit accueilli possède une identité stable | Même identité et passage effectif chez les grands | Proposer le souvenir illustré si l'événement existe, sinon une autre paire |
| Les saisons | Un extérieur existe dans au moins deux états distincts | Même lieu, même cadrage, autre saison choisie par l'enfant et changement visible | Garder la première vue aussi longtemps que nécessaire |
| Le même champ | La parcelle est identifiable et son état peut évoluer | Même identifiant de parcelle et nouveau stade réel | Reprendre à partir du stade actuel, sans forcer une pousse |
| Mon étal | Une devanture peut être transformée | Deux configurations différentes du même stand | Comparer les variantes possédées en aperçu explicitement identifié |

Commencer par le coin de ferme. Ouvrir les autres sujets à mesure que le jeu sait effectivement les représenter. Pour suivre un animal, attribuer un identifiant local à l'accueil et le transmettre dans `grandir`, aux grands et à l'annonce de leur arrivée. Un nom réutilisé ou modifié ne suffit pas. Pour une ancienne ferme, n'associer deux souvenirs d'animaux que si le lien est démontrable. Une scène manquée n'oblige jamais à attendre une nouvelle naissance.

### G2. Observer et raconter

- **Je découvre.** Un seul changement, deux vues côte à côte sur grand écran et deux boutons « Avant » et « Après » au même emplacement de l'image sur téléphone. Garder les boutons séparés et stables. La voix nomme ce que l'enfant a sélectionné.
- **Je choisis.** Demander « Qu'est-ce qui a bougé ? » ou « Qu'est-ce qui a grandi ? ». Proposer une loupe ou un volet à faire glisser avec deux boutons équivalents. Le jeu valide une zone logique du décor. Ignorer un nuage, un clignement ou la position passagère d'une poule.
- **J'invente.** L'enfant produit sa propre paire pour la faire deviner à quelqu'un sur le même appareil. Il marque un changement réel et choisit entre deux ou trois légendes compatibles. À la réouverture, montrer d'abord les deux vues avec « Chercher » et « Voir la réponse ». Aucun partage en ligne.
- Si l'enfant touche une autre différence réelle, l'accepter ou préciser la cible recherchée. Une paire identique propose « Change encore quelque chose ». Le mode observation libre reste disponible.

### G3. Respecter les douze photos existantes

`js/album.js` recompose une photo avec un fond, un cadre et des couches. `verifierPhoto` dans `js/sauvegarde.js` contrôle notamment le lieu et conserve jusqu'à 80 couches. La liste actuelle couvre ferme, poulailler, étable, pré, poney, chèvre, lapins et oies. Le champ et le marché demandent un support explicite. Une propriété ajoutée seulement à l'affichage se perd à la relecture.

1. Conserver les douze emplacements personnels et leur ordre. Créer un petit carnet de comparaisons indépendant. Pour la paire en cours, enregistrer le sujet, les identifiants de décor et de ressources autorisées, la saison, le cadrage normalisé et les états utiles avant et après. Ne dupliquer ni capture pleine résolution ni chaîne de dessin de l'album.
2. Prévoir, à titre d'essai, six paires favorites et une paire en cours. Afficher l'aperçu à partir des états enregistrés, même si les objets ont ensuite été rangés. Garder la dernière paire terminée consultable jusqu'au choix de la suivante. Proposer le remplacement explicite d'une favorite quand les six places sont occupées.
3. Distinguer « Photo » prise par l'enfant et « Souvenir illustré » reconstitué. L'inscription dans les douze photos reste facultative, avec aperçu si une place existe. À douze, montrer « Ton souvenir est dans le carnet. » uniquement si l'enregistrement a réussi. Le projet se termine sans supprimer de photo.
4. Si une ressource ancienne manque, garder la légende et un dessin de remplacement identifié. Si la comparaison exacte est impossible, ne pas demander de repérer une différence invisible. Une autre paire est immédiatement disponible.

<a id="rejouer"></a>

## 9. Lot H · Maintenir l'intérêt une fois tout obtenu

### H1. Trois façons de rejouer sur une même ferme

| Enfant intéressé par… | Premier choix | Nouvelle question à la reprise | Ce qui donne envie de revenir |
|---|---|---|---|
| La conduite | Préparer le goûter avec des produits disponibles | « Peux-tu sortir les bouteilles en premier ? » | Réorganiser la charge et la place du village |
| Les animaux | Tondre, trier et créer un bonnet | « Peux-tu faire l'autre moitié du dessin ? » | Porter sa création et retrouver la famille d'animaux observée |
| L'observation | Garder deux vues de la grange | « Quel objet a changé de côté ? » | Construire une devinette à faire essayer à un proche |

Proposer ponctuellement une invitation commune, « La fête de la ferme ». L'enfant peut installer l'étal, choisir sa tenue et garder une vue du village. Chacune des trois actions reste facultative. Une ferme sans laine peut inaugurer le stand. Un album plein peut montrer la fête. Le village garde les choix effectués au retour. Aucune condition circulaire entre les trois projets.

Garder une différence concrète entre deux parties. Varier d'abord le choix à faire, ensuite les images. Pour chaque famille, préparer une liste de situations avec au moins deux stratégies ou deux résultats acceptés. Prévoir « Refaire pareil » pour l'enfant qui aime répéter. Viser trois reprises spontanées avec des intentions différentes pendant les futurs essais, sans annoncer un nombre d'heures garanti.

### H2. Donner une suite aux jeux déjà présents

Le quatrième niveau est atteint à la septième partie de chacun des quatre jeux de la maison dans la version auditée. Les phrases reviennent par groupes après quatre parties. Les treize enquêtes ont déjà des solutions variables. Étendre ces activités en priorité avec les illustrations produites pour les projets.

| Activité | Variante proposée après le niveau 4 | Garde-fou |
|---|---|---|
| Mémoire | Associer blé et farine, lait et fromage, laine et bonnet après une démonstration | Choisir des couples sans ambiguïté dans une même grille, garder la version images identiques |
| Puzzle | Refaire son étal ou retrouver son coin de ferme à partir d'une vue fixe | Figer le modèle au départ. Garder le maximum actuel de 20 pièces et le tri des bords |
| Mots | Ajouter des phrases courtes sur les gestes réellement pratiqués. Mélanger les groupes de trois après épuisement de la série | Tester les mots répétés, la lecture et les variantes acceptables. Éviter la même première phrase entre deux séries |
| Trois en ligne | Proposer une position à compléter, avec choix « Où le chat peut-il jouer ? » | Accepter plusieurs coups corrects. Pouvoir rejouer ou demander à voir une solution |
| Enquêtes | Varier les indices d'un étal à retrouver, d'un panier à ranger ou d'un motif à associer | Tester toutes les combinaisons admises. Une seule solution si la consigne parle d'un seul suspect. Ne pas exiger d'avoir conservé un ancien objet |

Conserver `finirJeu` pour les parties complètes. Un aperçu, un exercice de démonstration ou le rappel d'une solution ne donne aucun panier supplémentaire. Ne pas changer le niveau actuel des parties enregistrées.

<a id="sauvegarde"></a>

## 10. Mise en œuvre et protection des parties

### 10.1 Répartition proposée

| Fichier ou groupe | Responsabilité | À éviter |
|---|---|---|
| `js/projets.js`, nouveau | Fonctions pures pour calculer les offres, vérifier la faisabilité, déterminer la prochaine action et rejouer les cas de test | Lire le DOM ou modifier la ferme pour calculer un aperçu |
| `js/jeu.js`, `js/missions.js`, `js/maison.js` | Navigation, retour au bon lieu, invitation après la progression historique | Effacer les missions réussies ou ajouter une quatrième rangée sur la carte |
| `js/village.js`, nouveau, avec `js/route.js` et `js/marche.js` | Montrer le village, relier la préparation à la conduite, isoler la remise de la vente classique | Simuler une vente et une mission pour le même geste |
| `js/tricot.js`, nouveau, avec `js/atelier.js` et `js/parcours.js` | Geste de filage, motifs, équipement et aperçu | Recoder une seconde main ou des coordonnées fixes pour le téléphone |
| `js/album.js` et un module de comparaison si nécessaire | Recomposition, cadre, loupe et carnet | Ajouter directement une capture lourde à chaque événement |
| `js/sauvegarde.js` | Seule autorité sur les débits, gains, validations et migrations | Modifier le solde dans une animation ou dépendre d'un message affiché |
| `js/suite.js`, `index.html`, `css/jeu.css`, outils de préparation | Ordre de chargement, scripts classiques, cadres et ressources produites | Charger les trois projets avant « Jouer » ou retoucher les données générées |

Les noms de fichiers nouveaux sont indicatifs. Pour tout nouvel atelier autonome, prévoir son écran, son résumé, ses entrées dans les registres de sauvegarde et de navigation, son cadre et sa découverte. Vérifier les listes effectivement utilisées dans la version reprise. Préparer environ douze découvertes sourcées par nouvel atelier avec écoute, carnet et absence de répétition avant épuisement. Une simple étape de navigation ne doit pas déclencher une nouvelle devinette. Prévoir une carte illustrée 420 × 280 par nouvel identifiant stable de mission, famille ou lieu. Réutiliser la carte pour ses variantes.

### 10.2 Données minimales par ferme

La version de jeu affichée dans `js/donnees.js` est 13.1. Le format lu dans `js/sauvegarde.js` est 14. Au premier ajout persistant, adopter le prochain numéro de **format** disponible et conserver la lecture des anciennes versions. Ne pas confondre ce numéro avec l'édition publique. Ajouter les valeurs par défaut dans la création **et** dans `verifierFerme`. Vérifier l'aller-retour `lire(ecrire(etat))` sur les trois emplacements.

| Groupe proposé | Données persistantes | Invariants à contrôler |
|---|---|---|
| Projets | Numéro local croissant, dernière famille visitée, offres et trois signatures récentes par famille | Un identifiant de réalisation unique par ferme. Une seule réalisation active par famille. Aucun mélange avec `missions.faites` |
| Village | Commande, besoins, étape, ordre des caisses, plan, éléments acquis et prix payés | Quantités entières bornées, produits connus, aucune caisse dupliquée. Les prix proviennent du catalogue à l'achat |
| Tricot | Lien vers l'atelier engagé, patron, sections, rangs, favoris, modèle porté | Un seul détenteur de la laine engagée. Formes, couleurs et longueurs validées. Aucun vêtement acquis par un prêt |
| Comparaisons | Sujet stable, deux descriptions légères, légende, favoris | Lieux et ressources autorisés, coordonnées finies et bornées. Aucun lien externe. Les photos originales restent séparées |
| Validation | Étape stable, numéro de la réalisation conclue, choix visuels encore à proposer | Rejouer la dernière animation ne répète jamais l'opération économique |

Ne persister que les données utiles. Recalculer les manques, cibles et positions d'écran. Rendre les noms avec `h()` et des nœuds texte. Si une donnée facultative est invalide, isoler le projet concerné, préserver le reste de la ferme et ne créer ni remboursement ni gain arbitraire. Ne jamais ouvrir puis écraser une sauvegarde d'une version plus récente.

### 10.3 Une action, une écriture cohérente

1. **Récolter.** Utiliser `ranger` ou `ramasser` au geste. Respecter le plafond de 99 unités par produit. Une commande consulte la réserve, sans créer une seconde récolte. Prévenir avant une transformation qui ferait perdre un excédent. Prévoir une issue si la restitution d'un ingrédient engagé dépasserait 99, par exemple garder la recette en pause le temps de faire de la place.
2. **Transformer.** `commencer` appelle `abandonner` puis tente de retirer les ingrédients. L'appeler une seule fois après acceptation de la recette. Reprendre directement le lieu engagé. Un abandon explicite rend `p.pris` une fois si le travail est inachevé. À la fin, `finirLieu` solde les ingrédients engagés, le produit et les paniers. Tester `p.vrai` avant de créer le bonnet dans la même opération. `solder` clôt la découverte sans rejouer le gain. Préserver les règles de repos existantes.
3. **Remettre.** Le chargement du village représente un plan. Afficher « Les produits sont encore dans ta réserve. » À la confirmation finale, relire la commande active et les quantités. Appeler `retirer` une fois pour tout le besoin. Si un produit manque, laisser la remise entière en attente. En cas de succès, marquer la réalisation terminée, mémoriser le résultat et respecter le comptage de livraison par `compter` une fois au point prévu. `finirMission` reste réservé aux missions historiques, car il débite et crédite déjà leur récompense.
4. **Acheter.** Étendre le calcul central de `paniers` et la vérification des prix payés aux éléments du village. Préserver `payes`, `prixPaye`, `ANCIENS_COUTS` et les achats historiques. Conserver les 30 identifiants d'origine comme groupe distinct. Refuser un second achat du même article. Une animation d'installation ne peut déclencher une dépense.
5. **Écrire et reprendre.** Au dernier geste, calculer sur une copie de l'état courant, vérifier la réalisation et l'étape attendues, puis enregistrer ensemble la ferme, les compteurs et le résultat. Vérifier le retour de `enregistrer` avant d'annoncer « C'est gardé ». Si l'écriture échoue, permettre de réessayer depuis la dernière étape stable. Préserver le travail visible et empêcher un second débit.
6. **Deux onglets.** Protéger l'écriture de la sauvegarde commune, y compris si les deux onglets jouent sur deux fermes différentes. Là où le navigateur le permet, sérialiser les écritures et relire sous verrou. Détecter un état périmé, suspendre la validation et proposer « Retrouver ma ferme ». À défaut de coordination fiable, réserver les modifications à un seul onglet et tester ce comportement en ouverture directe. Une simple comparaison de numéro avant écriture ne garantit pas à elle seule l'absence de concurrence.

**Test de reprise essentiel.** Fermer avant puis après chaque validation économique, relancer et toucher deux fois le dernier bouton. Comparer les stocks, les paniers, les achats, les découvertes dues et l'état final à une partie témoin sans interruption. Une interruption après l'écriture peut rejouer la réaction du personnage. Elle ne modifie aucun total.

<a id="recette"></a>

## 11. Recette à exécuter au fil des livraisons

### 11.1 Jeux de données et contrôles fonctionnels

Utiliser des fermes fictives dans un profil de test. Préparer au minimum une ferme neuve, une ferme avec prix anciens et travail en cours, une ferme achevée avec 48 missions et 30 achats, puis la même avec douze photos et 24 objets posés. Garder une copie témoin pour comparer les états avant et après lecture.

| Test | Préparation et action | Résultat requis |
|---|---|---|
| A01 | Bloquer le fichier du chien, ouvrir les champs, effectuer un passage. Inverser la panne et entrer à l'étable | Les lieux indépendants restent utilisables. Réessayer charge seulement ce qui manque |
| A02 | Demander les champs, revenir à la ferme puis ouvrir le pré avant la fin du chargement | Le pré reste actif, aucune ancienne commande ou voix ne reprend |
| A03 | Comparer les messages avec une mission active, des missions uniquement conditionnelles puis les 48 réussites. Parcourir quatre saisons | Même état lu et affiché sur la carte et au tableau. Aucune mission historique recréée |
| A04 | Sur les petits écrans, essayer le grand texte, un prénom long, les sept zones du tableau de l'audit et la barre d'atelier | Pas de texte essentiel coupé, de chevauchement ni de cible inaccessible. Vérifier aussi [la conduite](audit-v13-1/conduitefin131.jpg) et [la ferme sur tablette](audit-v13-1/v13padferme.jpg) |
| B01 | Laisser la fiche de champ immobile, changer de parcelle puis tourner l'écran | Aucun dessin continu du champ masqué. Rendu actualisé au changement |
| B02 | Perdre le contexte WebGL, relâcher le doigt hors du jeu, reprendre après passage en arrière-plan | Pas d'accélération persistante, de boucle doublée ou de geste compté deux fois. Secours utilisable |
| B03 | Installer, couper le réseau, ouvrir les trois projets. Interrompre ensuite une mise à jour en environnement de test | L'édition complète précédente reste jouable. La reprise termine l'installation sans mélange d'éditions |
| C01 | Dix échanges du jouet pour le profil témoin, puis une interruption à chaque phase et un essai sur chaque pelage | Patte stable, contact lisible, jouet rendu, outil suivant accepté et aucun gain supplémentaire |
| C02 | Nourrir la vache, vider le seau, tondre chaque mouton puis déplacer un obstacle devant le petit | Volume du cou, dernier filet, zone tondue et trajet du petit conformes au `C2` du document |
| D01 | Démarrer avec zéro panier, aucun produit et les activités de production temporairement indisponibles | Au moins une création gratuite et une comparaison immédiate possibles. Aucune avance obligatoire de saison |
| D02 | Faire varier saison, aides, sources et stocks. Tester trois laits puis cinq pour beurre et fromage | Besoin calculé sans double emploi. Les chemins de fabrication non réalisables sont écartés |
| D03 | Quitter le moulin, faire une enquête, consulter le tricot et reprendre la commande | Même recette, même étape, aucun nouvel appel de démarrage. La mission classique reste active |
| E01 | Exécuter le scénario des trois blés de la section 6 avec fermeture à chaque ligne | Au terme du parcours, une farine reste et deux paniers ont été gagnés. Aucune récompense de simple transport |
| E02 | Vendre un pain pendant la préparation de la remise, puis essayer « Servir » | Aucun retrait partiel. Seul le pain manquant est demandé. Le stand et les caisses restent en place |
| E03 | Avant achat, essayer, annuler, confirmer deux fois puis ranger et reposer le meuble | Un seul débit au prix annoncé. Le prix historique reste identique après migration |
| E04 | Énumérer tous les chargements générés, puis reprendre une ancienne route avec trois caisses | Au moins une solution par commande proposée. Les anciennes livraisons conservent leur destination et leurs charges |
| F01 | Ancienne mission de Mamie accomplie. Essayer un prêt puis fabriquer avec une laine, interrompre au filage et rouvrir | Historique intact, aucun produit ni panier pour le prêt. Une seule laine consommée pour le vrai bonnet |
| F02 | Terminer un motif miroir, défaire un rang, porter le bonnet sur les quatre avatars puis remettre le chapeau | Rang précédent conservé, aucun chapeau superposé. L'équipement est relu sur la bonne ferme |
| G01 | Douze photos et 24 objets en place. Changer la couleur de la grange, tourner l'écran et compléter une paire | Changement visible, cadre comparable. Les douze photos et les 24 objets demeurent intacts |
| G02 | Deux petits successifs de la même espèce portant le même nom. Changer de saison à la demande puis consulter le carnet | Seul le bon animal est associé. Aucun souvenir inventé si l'identité ancienne manque |
| H01 | Rejouer les quatre jeux et les treize enquêtes, puis les projets après obtention des nouvelles options | Variantes résolubles et accès libre maintenu. La fin d'un catalogue n'annonce aucune suite fictive |
| S01 | Lire les anciennes fermes, sauvegarder et relire. Injecter une entrée de projet inconnue et des valeurs hors limites dans une copie | Solde, noms, stocks, photos, achats et missions valides sont préservés. Seules les données incompatibles sont isolées |
| S02 | Deux onglets confirment la même remise. Refaire avec deux achats différents, puis simuler une écriture refusée | Aucune double dépense ni écrasement silencieux. Le message de réussite dépend de l'écriture effective |
| S03 | Réserve à 99, recette engagée, restitution demandée après une nouvelle récolte. Changer ensuite de ferme | Aucun dépassement ni perte silencieuse. Les données restent propres à chaque ferme |

### 11.2 Protocole technique

- Exécuter `node --test` puis `node --test "tests/*.test.js"`. Lors de l'audit 13.1, les 138 tests actifs passaient et le lancement global signalait quatre échecs dans les archives. Noter les résultats réellement obtenus à chaque lot, vérifier chaque nouvel échec et conserver les sauvegardes. Ajouter des tests des règles pures et des migrations dans `tests/`.
- Vérifier le double-clic sur `index.html`, puis un serveur local avec compression et profils séparés. Distinguer cache froid, cache chaud et installation hors ligne. Refaire les profils 10 Mbit/s avec 70 ms et 3 Mbit/s avec 140 ms. Tester séparément la priorité réseau et la séparation des données 3D, puis leur combinaison.
- Pour chaque variante, viser cinq essais à froid. Relever médiane et pire essai. Distinguer apparition du bouton, accueil prêt, fiche du champ, premier rendu complet et premier geste accepté. Faire le trajet direct de l'audit puis le vrai trajet par la carte. Noter les octets et les attentes individuelles des ressources qui retardent l'action.
- Mesurer au moins 60 secondes de conduite, moisson, troupeau, tonte, neige et animations de plusieurs animaux. Relever les intervalles entre images, le 95e percentile, les pauses supérieures à 50 ms et la latence des gestes. Répéter avec processeur ralenti quatre fois pour chercher les points faibles. Séparer ces résultats de ceux des appareils réels.
- Enchaîner dix fois ferme → atelier → projet → ferme. Vérifier la libération des textures et des écouteurs, les sons d'une ancienne scène, le nombre de boucles actives et la stabilité de la mémoire après retour au repos. Mesurer aussi la taille de la sauvegarde avec trois fermes complètes.
- Sur hébergement réel, refaire les mesures uniquement lors d'une publication autorisée. Les délais de l'audit proviennent d'un environnement local.

| Format de contrôle | Actions indispensables |
|---|---|
| PC 1 440 × 810 | Souris, glissement et relâchement hors cible, changement d'onglet, reprise hors ligne |
| iPad 1 024 × 768 | Toucher, lecture, prise d'outil par le manche, reprise de projet, comparaison avant/après |
| iPhone 844 × 390 | Safari et Vivaldi, barres visibles puis plein écran, départ en portrait, rotation pendant le chargement |
| 740 × 340 et 568 × 320 | Texte normal puis agrandi, écoute et aide, trois fiches de champ, indices, jeux de niveau 4 et nouveaux panneaux |

Les formats de navigateur simulés servent à repérer les recouvrements. Confirmer sur appareil physique la portée du pouce, la précision de la prise, le son, la chauffe et la reprise après verrouillage. Inscrire « non vérifié » si un appareil manque.

### 11.3 Essai avec les enfants

1. Donner une ferme déjà complète. Demander « Qu'est-ce que tu aimerais faire ici ? » sans indiquer l'entrée. Observer le premier choix et les situations où l'enfant s'arrête pour demander de l'aide.
2. En cours de préparation, proposer une pause ou un autre lieu. Au retour, demander « Qu'est-ce qu'il te reste à faire ? ». Vérifier que la fiche suffit pour reprendre, même si la réserve ou la saison a changé.
3. Après la première réalisation, demander « Tu peux me montrer ce que tu as changé ? ». Laisser ensuite l'enfant libre de rejouer, d'inventer une variante ou de s'arrêter. Distinguer une répétition volontaire d'une répétition due à une consigne mal comprise.
4. Lors d'une autre séance, observer ce que l'enfant cherche spontanément à retrouver. Relever sur papier, sans identité, le choix, le geste difficile, l'aide demandée, la trace retrouvée et la prochaine idée. Aucune télémétrie.
5. Si l'enfant ne trouve pas le projet, corriger l'accès. S'il ne sait plus quoi faire au retour, corriger la fiche. S'il termine sans voir le changement, renforcer la réaction et la trace durable. S'il a tout compris et se lasse, ajouter une nouvelle décision de jeu avant d'ajouter des prix.

<a id="relais"></a>

## 12. Passage de relais à Claude Code

**Première livraison recommandée.** Isoler les chargements, rendre les cartes des champs immédiatement accessibles, unifier les messages de mission et libérer les petites surfaces. Montrer les résultats avant/après et les tests A01 à B03. Pour la suite ludique, construire la commande des deux pains de bout en bout, avec reprise et étal gratuit, avant d'étendre le catalogue.

Pour chaque lot, compléter le journal avec les parcours qui fonctionnent, les tests passés ou restant à faire, le poids ajouté et les points encore visibles. Joindre des captures comparables en petit écran et une observation en mouvement pour les animations. Préserver une version jouable à chaque livraison. Reprendre le plan lorsque les changements de jeu seront décidés. Ne publier que sur demande de Julien et régénérer alors la liste hors ligne conformément aux règles du projet.
