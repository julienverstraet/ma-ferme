# Ma ferme · Audit de l’étape 7 locale

**28 décembre 2026 · Codex pour Julien et Claude Code · Sauvegarde v8**

**Priorité avant l’étape 8** — Rendre les gestes fiables, arrêter l’engin au lâcher et préserver les gains lors d’une sortie. Les trois sujets empêchent de juger la difficulté réelle du jeu. L’enfant doit pouvoir choisir et agir sans devoir deviner où le programme attend son doigt.

[Essayer la maquette des menus, de la lecture et des messages](MAQUETTE-MENUS.html) · [Plan du jeu](PLAN.md) · [Journal](JOURNAL.md) · [Cahier des charges des évolutions](Ma-ferme-Cahier-des-charges-Claude-Code.md)

Ce document complète le cahier précédent. Les constats portent sur la copie locale examinée, pas sur le site hébergé. Les références de lignes sont celles de cette copie. La maquette et l’audit sont indépendants du jeu. Aucun des défauts ci-dessous n’est marqué corrigé.

## 1. Reprise rapide par Claude Code

**Demandes de Julien.** Faire agir le bout des outils. Fiabiliser la prise d’objets et la tonte du mouton du haut. Rendre la marche arrière et l’arrêt prévisibles. Clarifier le choix du champ et du matériel. Revoir les menus, les polices et les tailles dans les bulles. Permettre de fermer les messages des animaux au repos pour les observer.

**Pistes à essayer.** Accueil avant les emplacements de sauvegarde, choix explicite de la tâche par le matériel, conduite sur le terrain avec chevrons à la place du volant en surimpression. Le réglage initial « Montre-moi » reste celui décidé par Julien. Les valeurs d’ergonomie ci-dessous sont des cibles d’essai, à valider avec lui et l’enfant.

| Ordre | Lot jouable | Défauts ou demandes | Sortie attendue |
|---|---|---|---|
| 1 · Bloquant | Sauvegarde et fin des gestes | S1, S2, C3 | Une sortie ne supprime ni récolte ni panier. Aucune exception à la fin d’un champ. |
| 2 · Bloquant | Commandes des engins | C1, C2 | Lâcher coupe l’accélération. Le sens affiché est celui du mouvement sur le terrain. |
| 3 · Bloquant | Zones et contact des outils | G1 à G5, G6 en option | Les trois moutons se tondent depuis le milieu du dos. Le râteau agit avec les dents. Un geste ne change pas d’outil à l’insu de l’enfant. |
| 4 · Immédiat | Observation et lecture | O1, L1, G7 | Le message se ferme et se retrouve. Les animaux restent visibles, le repos continue. Le lait coule jusqu’à la dernière goutte. |
| 5 · Ergonomie | Parcelles, menus et accueil | C4, M1, M2 | L’enfant sait où il va, quelle machine il utilise et comment retrouver sa ferme. |
| 6 · Consolidation | Aide, saisons, récompenses et robustesse | V1 à V7 | Règles cohérentes entre les écrans, ressources présentes et reprise fiable. |

Pour chaque lot, relire les règles du projet, déclarer le module dans le journal, préserver les travaux en cours et livrer un état testable séparément. Traiter les erreurs de logique séparément des retouches de présentation. Aucun besoin de publication pour cette revue.

### Méthode et limites

- **Reproduit** signifie qu’une interaction ou une mesure dans Brave local a confirmé le défaut. **Code** désigne un enchaînement établi à la lecture, sans validation matérielle. **Proposition** désigne une solution de conception.
- Ouverture directe de `index.html` dans des profils temporaires isolés. PC 1440 × 810 avec souris et clavier, iPad 1024 × 768 et iPhone 844 × 390 en émulation tactile paysage. Tests de mécanique et d’affichage, pas de mesure de cadence représentative d’un appareil Apple.
- Parties de test neuves, puis états préparés dans ces profils pour les changements d’étape, la dernière botte, les récompenses, le repos et l’hiver. Mesure des positions et vitesses du modèle de conduite sans changer son calcul. Inspection des éléments recevant réellement les contacts, des dimensions calculées et des erreurs du navigateur.
- `node --test` a réussi **21 tests sur 21**. Ils couvrent surtout les données, les sauvegardes, les saisons et les découvertes. Les deux tests des champs portent sur la projection du sol et la présence des engins. Ils ne détectent pas les conflits de gestes, le défaut de marche arrière ou les transitions d’écran.
- Restent à effectuer sur appareils réels : précision d’un petit doigt, voix et niveaux sonores, clavier virtuel, bords de l’écran, rythme perçu, installation, sortie système et fonctionnement hors connexion. Import et export testés au niveau du format par les tests existants, sans aller-retour du sélecteur de fichiers natif. Aucun essai avec l’enfant pendant cette revue.

## 2. Les commandes des champs

### C1 · « Reculer » est ignoré sur le terrain — reproduit

Sur la ferme de printemps, ouvrir les champs, activer « Reculer », toucher le terrain puis relâcher. En 1024 × 768, avec une touche vers (870, 260), le levier était actif et la commande moteur valait **+1**. Le tracteur est passé de x = −15,20 à −7,18. En maintenant ensuite le volant, la commande est passée à **−1** et la vitesse à **−2 m/s**. La marche arrière existe bien. La façon de la commander dépend de la zone touchée.

**Cause.** `js/champs.js`, fonction `avancer()`, lignes 183–196. Le volant consulte `arriere`, la cible au sol force `gaz = 1`. Dans `js/conduite.js`, le calcul de direction vers un point suppose aussi que l’engin avance.

**Correction proposée.** Une seule commande de déplacement pour les différents moyens de contrôle. En marche arrière, viser depuis l’essieu en considérant la direction opposée au cap et un braquage adapté à la vitesse négative. Vérifier également l’articulation de la citerne et du semoir. Inverser le seul signe de la vitesse ne garantit pas la bonne trajectoire. Au départ il reste seulement 2,3 m derrière l’essieu avant la limite gauche. Valider le recul en milieu de terrain et contre une limite.

### C2 · L’engin continue après le lâcher — reproduit

Après la touche de C1, la commande était encore à +1 plus de trois secondes après le relâchement. Le véhicule continuait à accélérer ou à rouler sous commande. Un autre essai à (1415, 120) sur PC a donné une cible projetée à (24,87 m, 21,73 m), au-delà des limites (15,60 m, 20,50 m). Cette destination reste inaccessible.

**Cause.** `js/champs.js:27–28, 189–192, 250–264`. La fin du geste enlève le drapeau `conduit` mais conserve `cible`. La cible ne disparaît qu’à proximité du point demandé. Seul l’engin est borné. Le volant gère la perte de capture, le terrain ne la traite pas. Le freinage du modèle ajoute ensuite sa propre inertie.

**Commande proposée à Julien.**

1. Deux boutons exclusifs « Avancer » et « Reculer » avec icône et état visuel explicite. Changer le sens reste possible à l’arrêt. Changer en roulant coupe la commande, freine puis attend une nouvelle pression.
2. Montrer deux chevrons orientés dans l’axe réel de l’engin, devant le capot ou derrière l’ensemble attelé. Les chevrons se déplacent et tournent avec le véhicule. En recul, ne pas masquer l’outil. Éviter la main géante sur le volant. Le symbole indique le côté utile, sans exiger d’atteindre la flèche elle-même.
3. « Garde le doigt devant le tracteur. » ou « Garde le doigt derrière le tracteur. » Adapter le nom pour la moissonneuse. Si l’enfant touche du mauvais côté, indiquer le bon côté sans provoquer de demi-tour inattendu.
4. Rouler uniquement pendant l’appui. À chaque fin, annulation, perte de capture, perte de focus de la fenêtre, masquage de l’onglet, ouverture d’une fenêtre de jeu ou changement de lieu, vider cible, touches et pointeur actif. Couper la traction au prochain calcul, viser un arrêt doux en moins de 0,4 s, à ajuster en essai. Aucun redémarrage au retour.
5. Ramener le point visé à la zone praticable. À la limite, éviter une animation de roues qui patinent sans déplacement. Garantir une sortie en inversant le sens. Maintenir l’outil levé au recul et lors des déplacements hors champ.
6. Retirer le volant de la vue principale pour l’essai. Conserver la mécanique de direction existante et, si souhaité, un mode volant facultatif dans les réglages. Sur PC, les flèches haut/bas commandent la traction, gauche/droite la direction.

**Clavier également reproduit.** À l’ouverture, le focus est sur `#jeu`, parent de la section qui écoute les touches. Les premières flèches n’ont rien fait. Après un clic sur le levier, gauche seule a donné +1 et bas a bien donné −1. Écouter au bon niveau pendant la conduite, libérer les touches ailleurs et ne pas accélérer avec une flèche de direction seule.

### C3 · À la fin du travail, l’image et la tâche ne décrivent plus le même engin — reproduit

En partant d’une parcelle de test avec **1 259 cases sur 1 536** travaillées, terminer quelques mètres au volant. Le seuil automatique est fixé à 82 %. Essais du labour de maïs, de l’arrosage de maïs et de la moisson de blé.

- Au labour, le semoir est sélectionné sans choix après le message. L’ancienne position sert brièvement au matériel de la nouvelle étape.
- À la fin de l’arrosage et de la moisson, le navigateur lève à répétition `Cannot read properties of undefined (reading 'engin')`. L’affichage finit par reprendre. Une observation a compté 363 exceptions sur les deux transitions réunies. Ce nombre dépend de la cadence, l’objectif est zéro.
- `js/champs.js:208–212, 269–289, 407–413`. La parcelle est remplacée immédiatement. Le dessin continue avec l’ancien véhicule et relit le travail suivant, parfois absent lorsqu’il faut attendre ou ramasser. L’ancien écran peut encore montrer les anciennes commandes pendant la transition.

**Correction.** Figer ensemble le travail terminé, son véhicule et le dessin final. Couper les entrées avant d’enregistrer la suite. Dessiner l’état figé ou retirer l’engin avant de consulter la nouvelle étape. En mode attente, choix ou bottes, aucun calcul ne doit exiger un moteur actif. Préparer l’engin suivant après décision explicite. Vérifier toutes les fins de culture et la sortie pendant le fondu.

### C4 · Choisir le champ, puis le matériel — reproduit et proposition

Sur une partie neuve, la carte PC/tablette indique « Un champ à semer ». L’entrée lance le labour du champ du haut. Le champ à semer est celui du milieu. Le résumé recherche une activité disponible parmi les trois, alors que l’écran ouvre la parcelle active. Les petites images d’engins appartiennent au bouton du champ et ne permettent pas de choisir le matériel. En fin de découverte, le programme choisit parfois le prochain champ avant d’afficher « J’y vais ». Si le champ reste le même, le changement d’engin peut se faire automatiquement. Voir `js/champs.js:75–92, 269–289, 338–380`.

**Parcours recommandé.**

- La carte annonce « 2 champs à préparer » ou nomme la parcelle qui sera ouverte. Le bouton Champs ouvre trois cartes entièrement tactiles avec position, culture, état et illustration du matériel. L’état en cours est clairement identifié.
- Toucher le matériel ou la carte ouvre la même fiche. Exemple « Champ du milieu · Maïs », « Semer », illustration du tracteur avec semoir. Actions « Conduire » et « Autre champ ». Un champ qui pousse explique ce qui est attendu sans proposer de conduite.
- Le travail suit le calendrier existant. L’enfant peut choisir entre les tâches réalisables dans plusieurs champs. Une étape future peut expliquer son préalable sans faire disparaître le travail en cours.
- À l’arrivée au seuil, montrer le dernier passage qui termine la bande restante. Proposer « Champ du haut labouré » avec « Semer ici », « Autre champ », « La ferme ». Si une découverte est due, la présenter une seule fois avant ce choix. Pas de compte à rebours. Afficher le prochain matériel sur le bouton.
- Sur la route, garder un bandeau court avec nom du champ, culture et activité. Un bouton « Champs » ouvre la sélection en arrêtant l’engin. Garder la trace du sol. Aujourd’hui `preparer()` replace toujours le véhicule au même départ. Prévoir une reprise à une position praticable proche du dernier passage, ou un retour explicitement annoncé au bord du champ.

## 3. Saisie et précision des gestes

### G1 · La laine est recouverte par la zone qui fait réagir le mouton — reproduit

Prendre la tondeuse sur la souche, puis commencer trois passages sur le dos du mouton du haut. Les trois passages n’ont enregistré aucune laine enlevée. Un passage commencé en marge puis prolongé sur le dos a enregistré de la tonte. Le geste est possible en trouvant une zone de départ invisible.

Mesure après la prise, au centre de chaque case utile de laine, par interrogation du premier élément sous le pointeur. Résultats identiques aux trois formats.

| Mouton | Centres utiles | Reçus par « Tondre » | Interceptés par « Mouton » |
|---|---:|---:|---:|
| En haut, n° 2 | 34 | 0 | 34 |
| À gauche, n° 1 | 34 | 0 | 34 |
| Au premier plan, n° 3 | 43 | 1 | 42 |

Ces valeurs mesurent les centres de cases de la grille, pas un taux d’échec de l’enfant. Les marges du rectangle et un glissement depuis un voisin expliquent pourquoi certains moutons peuvent sembler plus faciles.

**Cause.** `js/pre.js:88–103, 118–125, 146–165`, `css/jeu.css:134, 225–226, 324`. Le corps interactif est au niveau 3. La surface de tonte active reste au niveau 2. Le contour lumineux du mouton n’est pas relié à la surface de tonte dans `lueurs.lier()`. Le frottement exige que le geste commence sur cette surface.

**Correction.** Lorsque la tondeuse est effectivement tenue, désactiver les touches de réaction sur le corps, attribuer le contact à la laine visible et conserver la capture durant tout le passage. Prioriser la surface pertinente même en « Tout seul ! ». Conserver les réactions sans outil. Éviter de créer un énorme rectangle supérieur qui masquerait le panier, les toisons et les animaux voisins. Contrôler aussi les trois moutons avec les animaux bonus affichés.

### G2 · Râteau, brosse, tondeuse et arrosoir — reproduit et code

À l’étable sur 844 × 390, déplacer la prise près de (460, 210) place les dents vers le deuxième tas. Les trois tas restent présents. Toucher le tas avec les doigts lance le transfert. Le premier contour peut en outre entourer une partie de la brouette derrière laquelle la saleté est difficile à voir.

`js/atelier.js:46–82, 135–144, 168–200, 259–305` positionne l’objet par sa prise. Au relâchement, `elementsFromPoint` utilise le pointeur. Le brossage et la tonte tracent au même endroit que la main. `js/etable.js:56, 68–80, 163, 223–232`, `js/poulailler.js:185–192` et `js/potager.js:211–218` déclenchent une séquence sur une zone. L’animation de râteau est décalée après la validation. Au potager, la pomme de l’arrosoir bénéficie déjà d’un décalage spécifique pendant l’arrosage.

**Une règle commune pour tous les outils.** Le doigt tient le manche. L’effet est calculé à l’extrémité visible. En deux touches, la seconde touche représente la cible souhaitée et la main se place automatiquement de manière à y faire arriver l’extrémité.

| Objet | Contact utile | Effet attendu |
|---|---|---|
| Râteau | Segment entre les deux extrémités des dents | Le fumier ou la terre réagit quand la largeur des dents passe dessus. La trajectoire rejoint la brouette si la consigne le demande. |
| Tondeuse | Bord de coupe à l’avant | La bande de laine suit la lame, avec une petite marge de tolérance. |
| Brosse | Surface des poils | La boue disparaît sous la brosse, sur la vache comme sur les engins d’hiver. |
| Arrosoir | Point de chute du filet | Le sol ou le récipient réagit à l’endroit où arrive l’eau. Vérifier le grand arrosoir. |
| Seau et bidon | Anse pour saisir, rebord pour verser | Le seau reste droit pendant le trajet. Le filet tombe dans l’ouverture. |
| Œuf, paille, grain et légumes | Centre de l’objet tenu ou produit relâché | Le bon objet rejoint le bon panier, avec retour visuel au contact. |

**Mise en œuvre.** Définir pour chaque image une prise et une zone d’action en coordonnées relatives. Appliquer au contact exactement la taille, les proportions naturelles et les rotations de l’objet et de la main. Convertir en pixels du décor avant de calculer les distances, puis revenir au repère de la scène. Vérifier notamment `rateau-main.png` de 128 × 454 px avec les trois tailles utilisées. Mesurer la bande balayée entre deux positions successives, même à grande vitesse. Employer les mêmes références pour le jeu, la démonstration et les particules. Fournir un repère de contact discret si la main masque l’action.

### G3 · La prise change d’objet pendant l’action — reproduit

Sur téléphone simulé, sélectionner « Brosser », saisir la brosse puis commencer sur la partie gauche du flanc, autour de (260, 157). Sur une étable neuve, l’action est devenue « Ratisse le fumier ». Après nettoyage, le même geste a pris le foin. Le rectangle du râteau mesure environ 191 × 270 px, celui du foin 327 × 241 px, bien au-delà des pixels visibles.

**Correction.** Séparer les zones de prise, les surfaces d’action et les éléments qui réagissent au toucher. Pendant une manipulation, une zone d’un autre outil ne doit jamais intercepter le geste destiné à la cible active. Réutiliser les silhouettes déjà disponibles et les dilater avec modération. Pour les cibles proches, privilégier la silhouette réellement pointée, puis la fonction demandée. Offrir « Reposer » ou un retour explicite au porte-outils. La touche sur un outil de la barre indique l’action, puis l’objet à saisir brille conformément au plan.

### G4 · Prise directe et glissement continu — code

`prises()` suit le pointeur dans le décor et transforme le dépôt en clic. `frotter()` attend un nouveau départ de geste sur sa propre zone. Un glissement direct de la souche au dos du mouton peut donc manquer le début de la tonte. Un clic de souris rejoué avec un détail non nul ne remplace pas un frottement. Le seuil de glissement en fraction de décor varie aussi selon la taille de l’écran.

Capturer le même pointeur dès la prise, transférer la trajectoire utile à l’action dès le premier contact et gérer relâchement, annulation et perte de capture. Ignorer un second doigt sans annuler le premier. Conserver l’utilisation en deux touches. Un petit tremblement ne doit pas déposer un objet ailleurs. Calibrer la tolérance en pixels d’écran et vérifier le passage rapide entre deux cibles.

### G5 · Objets cachés et touches trop indulgentes — reproduit

- **Potager.** En 844 × 390, la zone du râteau démarre à y = −34 px. Seuls environ 42 % de son rectangle recevaient les contacts dans la configuration testée. Le haut du décor est rogné et la consigne recouvre le manche. Sur l’écran initial, le centre répondait au bouton d’écoute. Déplacer le râteau dans la bande centrale ou sur un support toujours visible. Recalculer les éléments concernés avec les scripts Blender.
- **Récolte.** Huit touches au même endroit ont vidé le bac des huit salades. `js/potager.js:226–232, 310–316` prend le plant ou l’herbe restante la plus proche sans distance maximale utile. `arroserTout()` reste disponible par touche. Garder l’assistance en Apprenti. Dans les autres modes, viser uniquement un plant proche et arroser les zones parcourues. Afficher les zones sèches et conserver la possibilité de reprendre un arrosage partiel.
- **Poulailler.** Le nid sélectionne le premier œuf restant de sa paire. Pour les modes autonomes, distinguer les deux œufs, avec une marge de prise adaptée. Lorsqu’une poule passe devant le fumier, garder le tas identifiable.


### G6 · Petite pelle pour le fumier — suggestion de Julien, recommandée

**Essayer une pelle courte et large à l’étable et au poulailler.** La forme rend le ramassage compréhensible et le manche court limite l’écart entre le doigt et le point d’action. Garder le râteau pour niveler la terre du potager. Le changement de dessin ne suffira pas si la détection reste au doigt.

1. « Prends la petite pelle. » La pelle est visible, dégagée de la botte, des textes et de la brouette. La saisir par n’importe quelle partie visible ramène le manche dans la main.
2. « Glisse la pelle sous le tas. » Le bord avant de la lame est actif sur toute sa largeur. Un bref contact assisté peut compléter le chargement. Montrer le tas sur la pelle. Le manche seul ne ramasse rien.
3. « Vide la pelle dans la brouette. » L’inclinaison suit le bord de la brouette. Au poulailler, fournir un petit bac identifiable si la brouette n’est pas présente. Deux touches restent possibles pour prendre le tas puis viser le récipient.
4. Si l’enfant lâche trop tôt, garder la pelle chargée ou remettre le tas à sa place. L’objet ne se perd jamais. Un tas déposé augmente le contenu du récipient une fois. Le dernier dépôt permet de passer à la paille.

Prévoir des rendus de pelle posée, tenue vide, chargée et inclinée, une icône et une silhouette de prise. Utiliser les scripts Blender et les données de découpe correspondantes. Conserver la compatibilité des tableaux de tas déjà nettoyés. Si un chargement intermédiaire devient persistant, suivre la règle de version de sauvegarde. Comparer les deux outils sur le même tas avant de modifier tous les décors.

### G7 · Le lait semble sortir du vide et le seau ne se vide pas progressivement — reproduit

![Détail du versement sur PC. Il reste un espace visible entre le rebord du seau et le haut du filet.](audit-lait.jpg)

Après les huit jets, saisir le seau et toucher le bidon. Captures successives en 1440 × 810. Vers 0,97 s, 1,59 s et 2,17 s, le jet reste détaché du rebord qui tourne. Le liquide est toujours intégré à l’image du seau plein. Vers 2,41 s, le jeu affiche l’image du seau vide. L’annonce « Le bidon est plein » attend bien la fin de la séquence. La sauvegarde enregistre déjà le versement à 0,32 s, avant l’écoulement.

**Cause.** `js/etable.js:165, 179–185, 265–271, 300–304` et `js/atelier.js:334–350`. Le seau passe de 62° à 80°. Le début du filet est calculé par rapport au bidon fixe. Le jeu remplace directement l’image pleine par l’image vide. Le booléen `verse` décrit l’action validée, il n’existe pas de quantité intermédiaire transférée.

**Correction proposée.**

- Placer le rebord verseur au-dessus du col avant l’inclinaison. Définir un point d’écoulement sur l’image du seau et recalculer sa position réelle à chaque image, rotation de la main incluse. Dessiner le début du jet légèrement sous la lèvre du seau et son arrivée dans le col. Garder le premier plan du bidon devant le jet.
- Utiliser une même progression pour l’angle, le volume restant, l’épaisseur du filet, le niveau du bidon et le bruit. Prévoir des rendus intermédiaires Blender ou une surface de lait masquée par les bords intérieurs du seau. Réduire progressivement le débit, laisser tomber les dernières gouttes puis redresser le seau vide.
- Garantir une reprise cohérente au dernier état stable. En cas d’interruption du versement automatique, revenir au seau plein ou terminer le transfert une seule fois. Ne pas déduire une perte de lait de la seule coupure visuelle.
- **Recette** — Vérifier les quatre avatars et les trois formats au début, à mi-course et à la dernière goutte. Aucun espace entre lait et seau pendant l’écoulement, aucun lait restant au retour du seau, une seule validation et aucun jet après changement de scène.

## 4. Progression et reprise

### S1 · Dernière salade, récolte perdue — reproduit

En 844 × 390, sur une ferme neuve, toucher huit fois de suite le même emplacement du bac de salades, puis « La ferme » pendant les gestes en attente. En revenant, le bac est vide mais demeure indiqué « à récolter ». Après rechargement, il est à ratisser et le compteur reste à zéro. L’enfant a perdu le panier et l’occasion de découvrir le fait associé.

`js/potager.js:310–326, 352–360` enregistre le dernier plant retiré avant le dépôt. Le gain et la remise à zéro dépendent de la fin de l’animation. `js/sauvegarde.js:143–150` reconstruit un bac vide si tous les plants ont disparu. Les cagettes et leur compteur d’affichage sont également recréés à chaque visite.

### S2 · Dernière botte, champ impossible à finir — reproduit

Préparer un champ de blé d’été avec une seule botte restante, la saisir et revenir à la ferme pendant son déplacement. Revenir aux champs. La consigne demande de charger les bottes, il n’en reste aucune et l’exemple tente de lire la botte d’indice −1. Une exception apparaît. Au rechargement, le champ passe au repos sans gain.

`js/champs.js:299–335, 366–370` retire et enregistre la botte dès la prise. La récolte attend le dernier mouvement de la main. `js/sauvegarde.js:153–163` répare un tableau vide en changeant d’étape sans attribuer le panier.

**Traitement commun S1 et S2.** Conserver une unité jusqu’au dépôt validé, ou mémoriser une opération en attente que la reprise sait terminer une seule fois. Enregistrer ensemble le retrait final, la nouvelle étape, le gain et la découverte due. Garder la consigne et le compteur visibles synchronisés avec le dépôt. Ne jamais bloquer « La ferme » pour masquer le défaut. Prévoir une réparation des états incohérents existants et une garde explicite lorsqu’aucune cible ne reste. Éviter de créditer à nouveau une partie déjà soldée.

**Recette minimale.** Quitter avant la prise, après la prise, pendant le trajet, au dépôt et avant la découverte. Pour chaque point, essayer un simple retour et un rechargement complet. Avec et sans remorque, vérifier le bon nombre de paniers, la prochaine consigne, la découverte et l’absence d’erreur. Répéter une seconde reprise pour exclure les doublons.

## 5. Observer la ferme après les soins

### O1 · Fermer et retrouver les messages — demande de Julien, obstacle reproduit

![Le message et les destinations recouvrent le bas de la scène du poulailler sur téléphone.](audit-repos.jpg)

Sur téléphone, la bulle mesurait environ **666 × 132 px**, soit **34 % de la hauteur** et 27 % de toute la surface. Elle couvre précisément la zone où les poules se promènent. Sur tablette et PC elle occupait environ 25 % et 29 % de la hauteur. Même constat sur téléphone pour le pré et l’étable. Les positions des poules continuent de changer sous le message.

**Comportement attendu.**

1. À la fin de l’atelier et lors du retour pendant le repos, afficher une seule phrase courte avec écoute et « × Fermer » sur une ligne si possible. Exemples « Les poules ont bien mangé. », « Marguerite se repose. », « Les canards ont bien mangé. »
2. Fermer la bulle sans quitter l’atelier. Arrêter sa voix, libérer toute la vue et rendre le focus à un petit bouton « Message » avec icône placé dans un coin libre, de cible tactile suffisante. Permettre aussi Échap au clavier. Garder « La ferme » et le passage étable/pré.
3. Le message reste fermé tant que l’enfant observe. Pas de réapparition temporisée, de main pédagogique ou de contour de soin. Le bouton « Message » rétablit le texte et l’écoute. Une nouvelle visite peut afficher à nouveau le message court.
4. Les animaux continuent de vivre. Permettre de toucher une poule pour entendre son bruit et voir son nom, caresser la vache ou observer les canards. Ces interactions ne doivent ni nourrir, ni ajouter un panier, ni modifier la saison ou le repos. Respecter les réglages de son et de mouvement.
5. Conserver les suggestions « Où aller ? » sous une commande facultative. Au pré, retirer le doublon « L’étable » déjà proposé en haut. Éviter « Reviens un peu plus tard » car le temps réel ne fait pas évoluer le repos. Une explication accessible peut rappeler que deux autres travaux ou un changement de saison rendent les soins disponibles.

**Portée.** Mutualiser dans `js/atelier.js:221–225` pour `poulailler.js`, `etable.js` et `pre.js`, aussi bien juste après l’activité qu’à la nouvelle entrée. Dans `poulailler.js:233–245`, traiter la réaction à une poule avant le verrou des soins. Étendre le principe aux messages de repos des champs et de fin d’hiver. Garder distincts les confirmations parentales, le choix de saison et le rangement d’une découverte.

**Essai dans la maquette.** Continuer → Le poulailler → Fermer → Message. La scène de démonstration est statique. Elle illustre la place gagnée, sans modifier la véritable partie.

## 6. Accueil, menus et textes

### M1 · Entrer dans la ferme en un geste

Aujourd’hui `js/jeu.js:181–193, 306–308` ouvre systématiquement les trois emplacements sous « Quelle ferme veux-tu retrouver ? ». Même sans partie, il faut choisir entre trois cartes presque identiques. Une ferme est créée avant validation de l’avatar. Sur téléphone, le bouton « C’est prêt » se trouve plus bas que la première vue.

**Je recommande un accueil qui remplace ce passage systématique.** Le décor de la ferme fait immédiatement entrer dans l’univers du jeu. Les trois sauvegardes restent accessibles en second niveau.

| Situation | Action principale | Autres possibilités |
|---|---|---|
| Aucune ferme | « Jouer » ouvre le choix d’avatar et du prénom. | Parents, réglages de lecture. Garder la destination « Reprendre un fichier » accessible. |
| Une ferme | « Continuer » avec visage, prénom et saison. | « Mes fermes » et « Parents ». |
| Plusieurs fermes | Reprendre la dernière ferme identifiée sans ambiguïté. | Choisir une autre ferme par avatar et saison, ou en créer une sur une place libre. |
| Trois places occupées | Continuer ou choisir une ferme. | Aucune action enfant ne remplace ou n’efface une partie. |
| Dernière ferme indisponible | Afficher les fermes réellement présentes ou « Jouer ». | Signaler une difficulté de stockage dans l’espace parents. |

Valider la création avec « C’est prêt » toujours visible. Proposer le nom des animaux et les préférences ensuite, modifiables depuis la maison. Préserver la sauvegarde automatique lors de l’édition d’un profil existant. Un retour depuis une création non validée n’occupe pas une place.

### M2 · Alléger la maison et les commandes

- **Maison.** Remplacer les cinq colonnes de texte et leurs boutons génériques par quatre grandes cartes activables sur toute leur surface. « Mon fermier », « Mon carnet », « Les saisons » et « Mes surprises ». « Mes fermes » et « Parents » sont des actions secondaires distinctes. Mémoriser l’écran d’origine pour le retour.
- **Carte.** Conserver les lieux positionnés sur le décor. Tester un accès direct au pré. Sur petit écran, rendre la saison compréhensible avec un mot et une icône. Garder la zone de l’étang libre.
- **Ateliers sur téléphone.** Six commandes de 60 px et les espaces ne tiennent pas dans la hauteur restante sous la consigne. Montrer l’action courante, deux ou trois autres actions et « Autres outils ». Autre option à comparer, un volet temporaire de deux colonnes qui se replie après choix. Aucune commande ne recouvre les objets utiles. Donner une réponse claire aux étapes prématurées, par exemple « Ramasse les œufs avant la paille. »
- **Carnet.** Afficher d’abord les rubriques avec leurs compteurs, puis les découvertes vues. Éviter que plusieurs écrans « À découvrir » séparent l’enfant d’une découverte déjà obtenue. Garder le bouton d’écoute à portée de main.
- **Surprises.** Mettre en avant ce que l’enfant peut obtenir avec ses paniers. Séparer « Déjà chez moi » de « À découvrir ». Garder les quantités et la possibilité de revoir chaque objet.

### L1 · Choix de police et tailles mesurées

Le jeu utilise **Andika**, en normal et gras, fournie localement. Je la garderais comme référence pour la lecture. Tester aussi la police système et Verdana sur les mêmes phrases. Il est difficile de juger la police indépendamment de la taille quand le même écran passe de 11,5 à 22,2 px. D’abord rétablir les proportions, puis laisser l’enfant comparer les formes de lettres. Ne charger aucune police distante.

Tailles CSS calculées dans Brave, arrondies au dixième. Lignes des consignes et des bulles mesurées directement. Pour la devinette, ouverture de l’écran du potager avec ses données de test. L’ordre des trois dernières valeurs indique téléphone, tablette, PC.

| Élément | 844 × 390 | 1024 × 768 | 1440 × 810 | Cibles proposées en px |
|---|---:|---:|---:|---|
| Consigne | 19,2 | 24,2 | 29,3 | 22 / 26 / 28 à 30 |
| Texte d’une bulle | 18,5 | 23,3 | 28,1 | 22 / 26 / 28 |
| Titre de bulle | 20,7 | 26,0 | 31,5 | 24 / 30 / 32 |
| Question | 22,2 | 27,9 | 33,8 | 24 / 28 / 32 |
| Réponse | 17,8 | 22,3 | 27,0 | 20 / 24 / 26 |
| Explication | 19,2 | 24,2 | 29,3 | 22 / 26 / 28 |
| Libellé de l’étable | 11,5 | 19,5 | 23,6 | 17 à 18 / 20 à 22 / 24 |
| Étape du champ | 12,6 | 15,8 | 19,1 | 18 / 20 / 22 |

**Boutons.** Les commandes de l’étable mesurent environ 50 px de haut sur téléphone, les boutons de la maison 47 px et « Reculer » 44 px. Les boutons d’écoute et d’aide de la consigne atteignent 44 / 47 / 56 px. Appliquer le minimum de 60 px aux cibles interactives, y compris les petites icônes. Éviter d’étendre leur surface invisible sur celle d’un voisin.

**Réglages proposés.** Proposer « Normal » et « Grand » avec aperçu immédiat, texte de la bulle et consigne réglés ensemble. Interligne autour de 1,35 à 1,45. Corps courant normal, mots d’action et boutons gras. Préserver une phrase courte, deux lignes de préférence, fond opaque et retours naturels. Fractionner un texte long avant de réduire la police. Sur tablette, plancher de 24 px pour les consignes. Vérifier les prénoms de 16 caractères, les accents et l’ouverture du clavier. Gérer l’agrandissement sans masquer « Fermer », « Écouter » ou la cible active.

**Maquette locale.** Ouvrir `docs/MAQUETTE-MENUS.html` par double-clic en conservant le voisinage des dossiers `images` et `polices`. « Lecture » permet de comparer Andika, Système et Verdana de 20 à 34 px. « Première visite » simule une ferme encore vierge. « Continuer → Les champs → Champ du milieu → Conduire » illustre le choix du semoir et la position des chevrons. Les boutons de sens modifient le repère. La maquette ne simule ni la physique, ni les sons, ni les sauvegardes. Les profils sont fictifs, les réglages disparaissent à la fermeture. Certaines cartes ouvrent un exemple de texte. Les onze vues principales ont été contrôlées aux trois dimensions par défaut.


## 7. Autres contrôles et points de vigilance

### V1 · Respect du niveau d’aide — reproduit

Avec « Tout seul ! », toucher le fumier sans avoir pris le râteau. La main de démonstration est visible après 0,29 s malgré l’absence d’ampoule. Dans `js/atelier.js` (14–17, 105–140, 230–239) et `js/etable.js` (153–158), `main.vite()` force un rappel après 60 ms. Respecter le choix de l’enfant, y compris après un geste non reconnu. Garder l’aide volontaire accessible. Suspendre les rappels pendant la lecture et les gestes. La priorité de la cible tactile doit rester identique avec ou sans contour.

Les niveaux actuels règlent surtout l’assistance. Pour augmenter la difficulté après les corrections, demander à l’enfant de choisir l’outil, de reconnaître l’état du champ et de réaliser les étapes dans l’ordre. Conserver la même tolérance de contact et le droit de recommencer.

### V2 · Repos et saisons — logique vérifiée et lecture du code

- Le repos est compté en paniers. Après `finirAtelier(f, 'etable')`, ajouter deux récoltes à `f.recoltes` suffit pour que `attente(f, 'etable')` renvoie zéro. Une seule remorque peut rapporter ces deux paniers. Si la consigne parle de deux travaux, compter les ateliers achevés séparément des gains. Voir `js/sauvegarde.js` (39–50) et `js/champs.js` (275–276, 332–335).
- Le pré est réinitialisé au changement de saison. Une tonte de printemps peut redevenir disponible en été et de la laine en attente disparaître. Voir `js/sauvegarde.js` (120–128) et `js/pre.js` (35–38). Garder la laine au sol et l’état de chaque mouton. Permettre en été de terminer la tonte de printemps, puis renouveler la laine selon le calendrier du plan. Tester le changement de saison entre tonte et collecte.

### V3 · Animaux débloqués — reproduit

Avec toutes les récompenses, quatre portraits manquent au profil. Les fichiers attendus dans `images/portraits/` sont `lapin.webp`, `oie.webp`, `chevre.webp` et `poney.webp`. Utiliser provisoirement les icônes existantes ou recalculer les portraits avec Blender. Vérifier les noms personnalisés et les trois emplacements. Harmoniser aussi la présence des oies en hiver entre la vue d’ensemble et le pré. Voir `js/jeu.js` (23, 73, 214–217), `js/donnees.js` (17–21) et `js/recompenses.js` (69–88).

### V4 · Hiver — reproduit

Les graines de tomate se rangent, le lavage partiel du tracteur se conserve et les canards peuvent être nourris. En revanche, déposer une graine de carotte sur le sachet de tomate déjà plein peut laisser la main affichée, même après l’action correcte suivante. Toujours relâcher la main avant de sortir de la fonction, y compris quand `range(s)` vaut vrai. Voir `js/hiver.js` (135–146). Les ateliers achevés se réinitialisent à la réouverture malgré le résumé de fin. Proposer « Encore » pour les recommencer volontairement.

### V5 · Fluidité des cinématiques — contrôle partiel

Les annonces finales des six œufs et du lait arrivent après le geste dans les essais rapides. Conserver ce résultat. Dans `js/atelier.js` (78–101), la main accélère selon le nombre de gestes en attente. Certains déplacements d’objets suivent des délais indépendants, notamment autour de 1 160 ms dans `js/etable.js` et 1 000 ms dans `js/poulailler.js`.

Faire dépendre le mouvement de la main, l’objet, le son et la disparition du tas des mêmes événements de prise, de contact et de dépôt. Garder un rythme lisible si plusieurs gestes arrivent vite. Tester en enchaînant trois gestes, puis en quittant l’atelier au milieu du deuxième. Vérifier sur appareil réel qu’aucun objet ne saute et qu’aucun son ou message ne se rejoue au retour.

### V6 · Affichage 3D et hors connexion — code, à tester

Si WebGL est indisponible, `js/engins3d.js` (49–50) peut renvoyer une valeur vide. `js/champs.js` (209) saute alors le dessin alors que la simulation peut continuer. Prévoir une vue 2D lisible avec le sens de déplacement, ou suspendre la conduite et permettre le retour. Tester aussi la perte du contexte graphique.

Le cache de `sw.js` dépend des ressources déjà consultées. Pour le jeu installé, essayer hors connexion un atelier et une saison encore jamais ouverts. Distinguer ce contrôle de l’ouverture locale par double-clic. La disponibilité intégrale hors connexion reste à vérifier.

### V7 · Voix, données et sauvegardes — risques à vérifier

- Dans `js/voix.js`, la préférence pour le français de France peut passer avant la disponibilité d’une voix locale. Pour respecter la promesse de confidentialité, privilégier les voix françaises signalées locales par `localService` et éviter la lecture distante des prénoms. Vérifier le comportement sans voix locale. Aucun envoi de données n’a été constaté lors de cet audit.
- Dans `js/jeu.js`, tester deux onglets sur deux fermes. Lors d’un événement `storage`, l’ancien écran des champs peut encore appeler sa sauvegarde de sortie après remplacement de l’état courant. Lier chaque écriture à la ferme ouverte au début du geste. Tester aussi un stockage refusé et rendre l’alerte accessible dès l’échec. Vérifier l’export et la réimportation des trois fermes avec des profils de test.

## 8. Recette avant de passer à la suite

| Parcours à rejouer | Critère de réussite |
|---|---|
| Quitter puis recharger au dernier légume et à la dernière botte | La fin reste possible ou déjà validée. Un seul gain et une seule découverte. |
| Alterner avancer et reculer, sortir du terrain, relâcher, changer d’onglet | Sens correct, arrêt prévisible et aucune accélération persistante au retour. |
| Terminer trois types de travaux successifs | Aucune exception. Le choix du champ et du matériel est explicite avant de repartir. |
| Tondre chaque mouton en partant du dos, nettoyer deux tas puis brosser | Le bord actif produit l’effet attendu. La main ne change pas d’outil en passant devant un autre. |
| Verser le lait, quitter à mi-versement, revenir | Le filet rejoint le bidon et le seau se vide. Le jeu conserve une étape cohérente sans double gain. |
| Fermer le message au poulailler, regarder les poules puis rouvrir le message | Les animaux restent animés, l’écoute est disponible et le repos est conservé. |
| Ouvrir une nouvelle ferme puis reprendre une ancienne, tester un prénom long | L’enfant retrouve sa ferme et les textes restent lisibles avec les deux tailles proposées. |
| Changer de saison, reprendre la tonte, ouvrir les récompenses et les ateliers d’hiver | Aucun travail perdu, portrait absent ou geste bloqué. |

Rejouer les parcours à la souris puis au toucher, avec et sans aide. Exécuter `node --test` et compléter les tests automatiques sur les fins d’étape et les sauvegardes. Si la structure enregistrée évolue, augmenter `VERSION` et vérifier la reprise d’une ferme v8. Compléter par un essai sur iPad et iPhone physiques pour les gestes, la voix, les sons et les animations. Garder la publication séparée de cette recette.
