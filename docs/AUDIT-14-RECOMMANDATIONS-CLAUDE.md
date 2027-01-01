# Ma ferme 14 · Audit local et recommandations pour Claude Code

**Édition contrôlée** `6e7ccce5951a` · 1er janvier 2027 · format des parties 15  
[Journal](JOURNAL.md) · [Cahier de référence, lots A à H](CAHIER-CHARGES-13-1-SUITE-CLAUDE.md) · [Audit initial de la 13.1](AUDIT-13-1-FLUIDITE-DESIGN.md)

## Décision proposée pour la prochaine livraison

Conserver la structure de la 14. Elle offre désormais trois activités créatives à une ferme qui a terminé ses 48 missions. Le point faible est devenu le passage d'une intention à la suivante. L'enfant doit pouvoir choisir une autre idée, comprendre où trouver ses ingrédients et retrouver son ouvrage après une pause.

**Ordre de reprise** proposé à Claude. Garder une version jouable à chaque livraison. Les identifiants ci-dessous servent à relier les corrections aux essais.

| Ordre | Travail | Condition pour passer à la suite |
|---|---|---|
| 1 | R1, R2, R3 et R4. Ingrédients accessibles, laine, fête et sauvegarde | Aucune impasse saisonnière, aucun débit injustifié, aucune fausse réussite, aucune écriture destructive |
| 2 | R5 et R6. Téléphone et reprise de partie | Motifs lisibles, boutons dégagés, retour à un ouvrage possible sans chercher dans les missions |
| 3 | R7 et R8. Commandes, difficulté et renouvellement | Choisir une autre commande sans perdre celle en cours. Plusieurs façons de résoudre un même besoin |
| 4 | R9 à R11. Album, animaux et mise en scène | L'enfant peut expliquer ce qu'il a changé et recommencer librement |
| 5 | R12 et R13. Chargement, accessibilité et suivi | Mesures comparables, ouverture hors ligne vérifiée et essais sur appareils physiques consignés |

Les points signalés comme **reproduits** viennent de cette passe. Les autres sont des recommandations ou des risques issus de la lecture du code. Les durées proposées, les espacements et les nouvelles variantes restent à essayer avec les enfants.

## Ce qui a réellement progressé

| Lot | Contrôle indépendant sur la 14 | À conserver ou à compléter |
|---|---|---|
| A · Accès et ergonomie | Fichier du chien bloqué volontairement, deux touches sur « Champs » au téléphone simulé, choix du champ du haut puis « Conduire » réussis. L'étable s'ouvre aussi. Après 48 missions, le tableau propose les projets et les enquêtes, les quatre saisons restent cohérentes. | Conserver la séparation des données et la fin des missions. Les [trois parcelles](audit-v14/checkv14568champs.jpg), la [maison](audit-v14/checkv14568maison.jpg) et les [indices](audit-v14/v14indices.jpg) sont nettement plus lisibles à 568 × 320. |
| B · Fluidité | Affichage du choix du champ beaucoup plus rapide. Installation complète et ouvertures hors connexion contrôlées. | Conserver le chargement à la demande. Le poids des scripts de départ reste à réduire. Mesures en R12. |
| C · Animaux | Une touche du jouet inscrit un échange chez chaque compagnon. Poses debout visibles et distinctes. Le code comporte des appuis, des ombres et une imitation différée des petits. | Mieux coordonner consigne et activité libre. Vérifier les contacts sur tous les pelages. |
| D · Projets | Trois cartes, fiches et accès depuis les missions. Le changement de lieu conserve un ouvrage amorcé. | Rendre la reprise évidente, y compris si certaines missions restent disponibles. |
| E · Village | Les tests actifs vérifient les deux pains, la consommation des produits, les achats, les chargements et le cas des cinq laits. Le parcours dans l'interface révèle encore une mauvaise orientation vers le potager. | Partager la disponibilité réelle des denrées et donner accès aux offres masquées. |
| F · Bonnet | Choix de la forme et du motif, vraie laine ou prêt, tri, filage, collection, port et retour au chapeau. Contrôles de règles sur le prêt et les douze modèles. | Séparer le numéro de patron du compteur des réalisations. Corriger la restitution et la grille des motifs. |
| G · Album | Test de règles avec douze photos fictives et sept paires successives, avec réouverture entre les étapes. Les douze photos restent identiques. Six favorites sont conservées et la septième reste consultable comme dernière paire. Une seconde validation est refusée. | Conserver ce fonctionnement et dégager la page des sujets. |
| H · Rejouer | Fête, variantes des jeux de table, 27 phrases et 16 enquêtes dans les sources. Onglets de tri visibles sur le puzzle avancé. | L'invitation à la fête arrive trop tôt. Prolonger l'intérêt par des choix de stratégie et de création. |

## R1 · Une soupe possible maintenant

**Reproduit dans l'interface.** Ferme fictive en automne, six bacs vides prêts à semer, une carotte en réserve, aucun achat. Le village propose spontanément « La soupe du jardin ». L'écran demande [de chercher des tomates](audit-v14/v14soupevide.jpg), puis des citrouilles. Le bouton ouvre bien [le potager vide](audit-v14/v14automnevide.jpg). La liste des semis d'automne contient carotte, salade et radis. Les radis demandent en plus leur déblocage. Les tomates et les citrouilles ne sont ni plantées ni semables dans ce cas. L'enfant peut donc suivre exactement la consigne et rester bloqué.

**Cause.** `source` et `chemin` dans `js/projets.js` traitent les légumes comme accessibles hors hiver. La sélection des trois légumes privilégie le stock puis l'ordre de la liste. Elle ne consulte pas les bacs, les graines débloquées et le calendrier de `js/potager.js`. L'essai existant sur les offres compare des règles qui partagent cette hypothèse.

**Correction proposée.**

1. Extraire une règle commune de disponibilité, utilisable par le potager, la cuisine, les missions et les projets. Pour chaque légume, distinguer la réserve, une plante récoltable, une culture que l'enfant peut achever maintenant, un semis autorisé et un produit indisponible. Garder les cultures commencées même quand la saison de semis est passée.
2. Pour la soupe, essayer les combinaisons de trois légumes distincts que la recette accepte. Préférer les produits présents, puis les récoltes proches, puis les nouveaux semis. Respecter les places de culture et les graines acquises. Ne pas réclamer un légume précis si une autre combinaison suffit.
3. Sans solution immédiate, placer la demande dans « Pour plus tard », expliquer le manque et laisser « Mon étal » accessible. Pour une commande déjà acceptée, préserver son état. Proposer « Choisir un autre légume » ou « Continuer plus tard ».
4. Mettre à jour la fiche après la récolte ou la vente. Afficher la même sélection à la cuisine. Si la recette engagée diffère, permettre de la terminer avant de revenir au projet.

**Recette.** Rejouer le cas ci-dessus sans radis, puis avec radis et salade disponibles, puis avec une tomate et une citrouille déjà en terre. Essayer aussi l'été, l'hiver avec trois légumes en réserve et un changement de saison en cours de commande. Pour chaque offre affichée, vérifier le geste réellement disponible dans l'atelier. Une assertion fondée uniquement sur `chemin` ne suffit pas.

## R2 · Rendre une laine encore intacte

**Reproduit sur les règles.** Partir d'une laine, la prendre, arriver à l'étape `filer` avec les cinq brins enlevés et zéro tour de rouet, enregistrer puis relire et abandonner. Le stock reste à zéro. `abandonnerBonnet` dans `js/sauvegarde.js` ne rend la laine qu'à l'étape `trier`. La confirmation dans `js/mes-projets.js` la dit déjà filée avant le premier tour.

- Décider de la consommation d'après la progression réelle du fil. Avant le premier tour, rendre l'unité entière une fois. Si la réserve est à 99, garder le travail en pause comme lors du tri. La 14 protège déjà le retour des ingrédients d'une recette ordinaire dans cette situation.
- Après le premier tour, privilégier « Mettre de côté » avec reprise de la bobine. Si l'enfant souhaite simplement voir d'autres modèles, lui permettre de les regarder sans abandonner l'ouvrage. Montrer l'effet précis d'un remplacement avant de confirmer.
- Le prêt conserve uniquement le patron. Sur le dernier écran d'un essai, proposer « Garder le modèle » dans la fiche aussi. Réserver « Porter » au vrai bonnet.

**Recette.** Quitter pendant le tri, à zéro tour, après un tour, au dernier rang et après la finition. Tester chaque cas avec un prêt, une vraie laine et une réserve pleine. Vérifier le stock et le nombre de modèles après deux confirmations rapprochées.

## R3 · Fêter ce qui est terminé

**Reproduit à l'écran et dans les règles.** Sur une ferme sans réalisation, choisir un bonnet rond, « Refaire » puis « Ma laine ». Revenir aux projets avant de trier un seul brin. [Le village invite déjà l'enfant](audit-v14/v14invpetit.jpg). Un essai avec laine prêtée puis abandonné produit aussi un compteur de réalisation égal à un.

`commencerBonnet` incrémente `bonnet.n` pour faire varier le motif. `realisations` dans `js/projets.js` additionne ce numéro aux commandes et aux paires finies. Distinguer les patrons essayés et les ouvrages achevés. Le compteur `faits['mon-bonnet']` est déjà incrémenté à la finition d'un vrai bonnet. Utiliser une règle explicite pour les essais terminés. Je conseille de valoriser le premier patron prêté par une réaction de Mamie et de réserver la fête au résultat durable.

Préserver les invitations déjà vues lors de la migration, sans imposer de rattraper des essais abandonnés. Tester une première vraie réalisation dans chacune des trois familles, trois débuts annulés, un double appui final et une réouverture. Une fête vue revient après trois nouvelles réalisations, sans exiger une famille particulière.

## R4 · Protéger les parties pendant les changements de version

**Reproduit sur stockage factice.** Une sauvegarde de numéro de format supérieur à 15 est bien refusée par `lire`. Dans le chargement automatique de `js/sauvegarde.js`, l'erreur est traitée comme un fichier illisible. Le jeu tente de mettre le contenu de côté et renvoie un état vide. Dans le test, l'appel suivant à `enregistrer` avec cet état remplace la clé principale. La copie de secours avait réussi dans ce test. Il s'agit d'un cas de compatibilité simulé, sans constat de perte sur une partie réelle.

- Distinguer « version plus récente », « données illisibles » et « stockage refusé ». Le message de l'import manuel connaît déjà ce premier cas. Suspendre les écritures sur la clé concernée et proposer dans Parents « Recharger la version à jour » ou « Garder une copie ». Préserver les données tant que la lecture n'est pas possible.
- Conserver les protections `perime`, `valider` et le retour à l'état antérieur après échec. La comparaison avant écriture réduit les conflits. Deux écritures strictement simultanées restent à tester. Sérialiser la lecture et l'écriture quand le navigateur le permet. Pour le double-clic direct, tester également le fonctionnement sans cette capacité.
- Simuler un stockage plein juste avant « Servir », « Installer », « Ma laine » et « Garder la première vue ». Rétablir l'espace et réessayer depuis le même écran. Vérifier les références encore utilisées par les boutons après restauration de la ferme.
- Tester un passage réel du format 14 au 15 sur les trois emplacements, avec mission en cours, commandes inexistantes, prix historiques, photos et animaux homonymes. Vérifier aussi un aller-retour export et import, puis l'ouverture accidentelle avec une ancienne édition.

## R5 · Téléphone, préserver les petits dessins et agrandir la zone utile

Les constats suivants ont été faits en 568 × 320 avec texte agrandi, sur une ferme avancée. Préserver la préférence de Julien pour des commandes visuellement compactes. Mesurer séparément la taille des illustrations, le texte et la surface réellement touchable.

| Priorité et preuve | Effet observé | Modification recommandée |
|---|---|---|
| Haute · [Motifs du bonnet](audit-v14/v14motif.jpg) | Les symboles et les explications débordent des quatre cartes. Des mots passent derrière la carte voisine. | Dans `js/tricot.js` et les styles `.cartes-tricot`, montrer deux propositions par page sur les écrans étroits. Conserver le motif entier, le nom et une consigne courte. Prévoir le cinquième choix « Mon modèle » après un prêt. |
| Haute · [Choix de la laine](audit-v14/v14laine.jpg) | « Changer de dessin » sort en bas de l'écran. | Mettre le retour dans la barre du haut ou réserver une rangée fixe. Préserver la distinction entre laine personnelle et prêt. |
| Haute · [Album vivant](audit-v14/v14page.jpg) | « Mes projets » recouvre environ 28 px du haut de la première carte. Une touche à cet endroit ramène aux projets. Le bas de « D'autres idées » est à 358 px pour 320 px disponibles. Le parent masque le débordement. | Réserver la hauteur réelle du bandeau et du bouton suivant. Raccourcir la légende ou la déplacer vers la sélection. Vérifier les deux pages avec un petit et un étal disponibles. |
| Haute · [Fiche après défilement](audit-v14/v14fiche.jpg) | Après avoir fait défiler la page pour ouvrir le bonnet, la fiche de reprise s'affiche partiellement au-dessus de la zone visible. « Continuer » n'apparaît pas au premier regard. | Dans `js/mes-projets.js`, rattacher le dialogue au cadre visible du jeu. Rendre uniquement son contenu interne défilable. Garder titre, fermeture et « Continuer » visibles. Revenir à la position précédente en fermant. |
| Moyenne · [Tableau des missions](audit-v14/v14repmissions.jpg) | « Ma réserve » est coupé à droite. Une barre horizontale apparaît et l'accès aux projets est plus bas. | Réduire les marges, répartir les liens secondaires sur une ligne dédiée et réserver une entrée visible au projet en cours. Supprimer le débordement horizontal. |
| Moyenne · [Pré](audit-v14/checkv14568pre.jpg) | La consigne est courte et le mouton du haut est bien visible. Le haut du poney reste en partie caché sous la barre. | Ajuster légèrement le cadrage vertical en présence du poney. Recontrôler le pied des animaux et tous les outils avant de valider. |

**Recette visuelle.** Tester 568 × 320, 740 × 340 et 844 × 390 en normal et agrandi, avec une fiche ouverte avant puis après défilement. Ajouter le cas d'une cinquième carte de bonnet, des six paires favorites, de douze bonnets et d'un nom long. Tester l'orientation inverse pendant une action. Sur tablette, préserver au moins 24 px pour la consigne.

**Recette tactile.** Mesurer à l'écran le point central et quatre positions près des bords de chaque action. Vérifier que le bouton attendu reçoit la touche, avec les marges tactiles prévues autour du dessin. Viser une prise confortable de 60 px lorsque la place le permet. Si deux zones se recouvrent, espacer ou regrouper les actions. Une zone masquée par un dialogue ne compte pas comme un bouton disponible. Ne pas déclencher de défilement artificiel avant la première mesure.

## R6 · Retrouver son ouvrage en rentrant

**Reproduit.** Après avoir pris la laine et rechargé le jeu, la [ferme sur téléphone](audit-v14/v14reprise.jpg) montre « Missions ». Le texte détaillé demande une première touche. Le projet reste enregistré, mais l'enfant doit retrouver son entrée. La maison n'offre pas d'accès direct visible aux trois projets.

- Sur l'accueil d'une ferme connue, reprendre la place déjà réservée à l'action principale. Exemple « Continuer mon bonnet » et en second « Voir la ferme ». Garder le libre choix de la ferme active. Aucune entrée automatique dans un atelier.
- Sur la carte, si un projet est en cours, ajouter son petit pictogramme à « Missions ». La première touche indique « Bonnet · Trier la laine ». La seconde ouvre la bonne fiche. Conserver une voie claire vers les missions classiques, par exemple depuis le même panneau.
- Dans la maison, essayer un signet « Mes projets » sur le carnet. Ne pas ajouter de ligne permanente à la carte. Si plusieurs familles sont actives, montrer la dernière visitée puis les deux autres sous forme compacte.
- À la sortie du moulin, proposer le retour à la commande et la possibilité de rester. Si le prochain ingrédient est maintenant disponible ailleurs, mettre à jour le dessin avant de faire parler la consigne.

**Recette.** Commencer simultanément une commande, un bonnet et une paire. Démarrer une mission classique, reprendre le bonnet, fermer, tourner l'écran et rouvrir. Vérifier le retour au dernier geste utile, le maintien des trois autres activités et l'absence de nouvelle consommation.

## R7 · Donner un vrai choix au marché

**Reproduit.** Avec vingt unités de chaque produit, les six recettes sont couvertes. Le jeu affiche la boulangerie et le goûter. Choisir la boulangerie, puis « Autre idée » et « Oui, changer » ramène [aux deux mêmes commandes](audit-v14/v14autre.jpg). Le troisième choix est l'étal personnel. Les quatre autres commandes disponibles restent cachées à cette étape.

**Cause.** `offres` dans `js/projets.js` conserve les deux propositions tant qu'elles sont valides. `renoncerCommande` supprime le travail en cours sans changer cette sélection. L'enfant doit finir une commande pour faire tourner les propositions alors qu'il vient d'exprimer un autre choix.

1. Garder deux suggestions en évidence et un bouton « Voir les autres » avec le nombre d'idées réellement disponibles. Sur téléphone, montrer deux cartes par page. « Mon étal » reste toujours disponible.
2. Séparer « Regarder les autres » de « Remplacer ma commande ». La consultation conserve le chargement, l'étal et les produits. Lors d'un remplacement confirmé, afficher le résultat perdu éventuel, conserver les acquisitions et choisir une proposition différente si possible.
3. Proposer « Tout est prêt » et « Je veux fabriquer » selon l'envie. Si tout est en stock, permettre de cuisiner quand même, avec un aperçu clair de la réserve et des quantités créées.
4. Si le projet propose deux aliments à préparer, laisser choisir lequel traiter d'abord. Garder une recommandation pour l'aide maximale. Pour le beurre et le fromage, montrer les cinq laits nécessaires par deux groupes dessinés. Si une partie existe déjà, recalculer la quantité.
5. Conserver les dernières combinaisons par ferme. Faire varier l'ordre de déchargement, la préférence de l'habitant et la forme de l'étal. Une nouvelle illustration seule ne suffit pas à renouveler l'activité.

**Recette.** Avec six commandes prêtes, atteindre chacune sans terminer une autre commande. Avec une seule possibilité, expliquer ce qui manque pour les autres. Si un pain est vendu après le chargement, conserver la disposition et demander seulement le pain manquant. Appuyer deux fois sur « Servir » ne doit jamais provoquer une seconde dépense.

## R8 · Prolonger la durée de vie sans ajouter de corvées

L'enfant a déjà pu épuiser les premiers gains en deux à trois heures sur une ancienne édition. La durée supplémentaire de la 14 reste à mesurer. Tester d'abord trois variations sur les activités déjà construites. Elles demandent surtout des règles et des réemplois d'images.

| Intention | Activité proposée | Ce que l'enfant décide | Résultat et conditions |
|---|---|---|---|
| Organiser | **Le marché sur mesure** | Un habitant veut servir le jus avant le goûter. Choisir deux produits, la première caisse à sortir et une place pour que le client puisse passer. | L'habitant suit le chemin laissé libre. Valider toutes les dispositions compatibles. Si un produit manque, proposer un équivalent réellement accessible. |
| Créer | **L'atelier des modèles** | Faire un bonnet à partir de deux couleurs vues dans l'étal ou reproduire le motif choisi par un proche sur le même appareil. | Conserver le patron même en entraînement. Le montrer sur les quatre avatars. Une laine donne un seul vrai bonnet. Ne rien débiter pour essayer une couleur. |
| Observer et expliquer | **Le jeu des différences de ma ferme** | Déplacer un ou deux objets, marquer ce que l'autre joueur doit retrouver et choisir un indice illustré. | L'autre joueur cherche à son rythme. Une différence réelle imprévue est acceptée. Garder la paire sans toucher aux douze photos. Aucune donnée envoyée. |

**Une fête qui se renouvelle.** Après une réalisation terminée, proposer « Le goûter », « Les créations » ou « Les souvenirs » selon ce qui existe. Un habitant regarde le résultat réel, la tenue ou la paire. Donner le choix de l'inaugurer ou de continuer son activité. Si aucune photo ne peut être gardée, laisser assister à la scène. Ne pas ajouter un nouveau catalogue obligatoire.

**Ajuster le défi à l'enfant.** Le village calcule le niveau de la commande d'après le nombre de livraisons. Proposer discrètement « Je découvre », « Je choisis » et « J'invente » avant le chargement, avec le niveau conseillé déjà sélectionné. Permettre de simplifier l'organisation sans recommencer les recettes. L'aide visuelle et le niveau de réflexion restent indépendants. Conserver une voie directe pour rejouer à l'identique.

**Maison et enquêtes.** Réutiliser le nouveau contenu dans les jeux. Exemple pour la mémoire, relier une matière à un produit parmi des couples sans ambiguïté. Pour les mots, une phrase sur l'activité que l'enfant vient de faire. Pour une enquête, retrouver quelle caisse doit aller à quel étal à partir de deux indices. Tester toutes les solutions possibles. Si plusieurs réponses respectent les indices, les accepter ou préciser la question. Ne pas ajouter de chronomètre ni d'échec définitif.

## R9 · Album, rendre la comparaison juste et agréable

- Garder le principe des deux vues reconstruites localement. Un cadrage non modifiable doit proposer une correction explicite. Pour « Mon coin de ferme », offrir un bouton « Cadrer la grange » qui garantit une première réussite même avec 24 objets déjà posés.
- Si l'enfant touche une différence réelle en dehors de celle visée, nommer ce qu'il a vu et préciser la question. Distinguer « J'ai trouvé » de « Montre-moi ». Laisser la loupe et les deux boutons Avant et Après accessibles sans glissement précis.
- Avec des animaux de même nom, conserver leur identifiant de naissance, y compris au passage chez les grands. Pour une scène reconstituée après coup, garder la mention « Souvenir illustré ». Laisser la première vue disponible pendant toutes les saisons.
- À six favoris, rendre explicite la différence entre « Dernière paire » et « Gardée dans le carnet ». Prévenir avant le remplacement. Tester une suppression de photo personnelle, le retour au carnet et la restauration d'un aménagement entre-temps déplacé. Ne jamais annuler les autres travaux.

## R10 · Animaux et gestes, faire comprendre la réaction

**Reproduit par toucher simulé à 1 024 × 768.** Après les croquettes, toucher directement le ballon ou la pelote alors que l'eau est demandée. Le [chien se lève](audit-v14/v14nichebond.jpg), le [chat se déplace](audit-v14/v14chatbond.jpg) et le premier échange est enregistré dans les deux cas. Pendant la séquence, la consigne « Prends la cruche d'eau » et le choix « Eau » restent visibles. Le geste est accepté mais l'indication parle d'une autre activité.

1. Garder la liberté de toucher le jouet. Dès le lancer, mettre brièvement « Jouer » en évidence et suspendre la démonstration de la cruche. Pendant la poursuite, privilégier le regard de l'animal et un repère de chute discret. Après restitution, proposer « Encore ? » ou revenir à l'eau si l'enfant reprend la cruche. Éviter la répétition vocale à chaque rebond.
2. Dans `js/parcours.js` et `js/debout.js`, vérifier les transitions arrêt sur image au départ, au freinage, à la prise et au retour. Repérer le pied en appui et l'ombre du jouet. Le chat doit regarder la pelote qu'il bloque. Le chien tourne le corps avant de rapporter. Empêcher la balle de traverser le sol ou le museau. Utiliser un seul pelage témoin, puis contrôler les sept.
3. Enchaîner trois touches rapides, une brosse pendant le retour et une sortie immédiate. Garder un seul échange par action validée. Ne pas féliciter avant le dernier retour. Tester aussi le jeu libre après les soins, les animations réduites, les changements d'orientation et l'interruption de la voix.
4. Garder l'imitation différée déjà présente dans `js/petits.js`. Vérifier une clôture, un obstacle déplacé et une cible du parent pendant le mouvement. Si le petit doit parcourir plus que le léger décalage actuel, réutiliser les obstacles réellement présents et `js/chemins.js`. Ne pas ajouter de bébé au chien ni au chat.
5. Pour les autres soins, contrôler spécifiquement la gorge de la vache au foin, la fin du filet de lait, la pelle tenue par le manche, la tonte du mouton du haut et la correspondance entre le bout de l'outil et la zone traitée. Comparer un passage lent et un passage rapide. Ces anciennes difficultés ne sont pas déclarées réapparues dans cet audit.

## R11 · Design, transitions et ambiance

- **Montrer l'objet créé.** À la première livraison, partir de la caisse qui s'ouvre et aboutir au produit déjà posé sur l'étal. Une courte réaction de l'habitant suffit. Aux livraisons suivantes, revenir immédiatement à l'action si l'enfant touche. N'afficher la découverte qu'après la dernière pose.
- **Une même grammaire visuelle.** Dans les trois projets, conserver une icône stable pour « À prendre », une silhouette de main pour « En main » et une zone pour « À poser ». Au marché, associer la caisse à son produit par un dessin, au tricot la couleur à un symbole, dans l'album l'avant et l'après à deux positions fixes.
- **Éclairage et profondeur.** Sur le sol de la niche et du village, ne pas déplacer les ombres avec les objets en l'air. Vérifier le sens de la lumière, les contacts de pattes, les passages devant le rebord de la gamelle et le rendu des objets clairs sur fond clair. Utiliser les images, masques et poses existants avant d'ajouter une ressource.
- **Son.** Essayer un petit cliquetis au tour de rouet, un bruit de bois à la pose de la caisse et une réaction brève à la remise. Ne déclencher le son qu'au contact. Baisser l'ambiance pendant la voix française. Arrêter la lecture lorsque l'enfant change de lieu. Vérifier aussi l'intégralité du parcours en mode muet.
- **Conduite.** Conserver la fiche de parcelle améliorée. Sur appareil, alterner marche avant et marche arrière, lever le doigt hors zone, ouvrir une autre application et revenir. Un nouvel appui doit être nécessaire pour repartir. Retester le choix de la moissonneuse et la remorque après un échec de leur seul fichier.

## R12 · Mesures locales et améliorations techniques

### Comparaison à protocole identique

Brave sans fenêtre sur PC, profil isolé, serveur HTTP local avec gzip, résolution 1 024 × 768, cache HTTP désactivé et installation hors ligne écartée pour ces mesures. La 13.1 a été remesurée juste avant l'arrivée des fichiers de la 14. Après l'accueil, accès direct au lieu sans temps de lecture ni passage humain par la carte. Pour les champs, deux essais par débit et par version. Pour l'étable, un essai par débit et par version.

| Indicateur | 13.1 · `9a1d49bc360e` | 14 · `6e7ccce5951a` |
|---|---:|---:|
| Fichiers du manifeste, octets bruts | 1 326 · 55 950 952 | 1 394 · 56 061 044 |
| Scripts déclarés avant accueil, gzip simulé | 59 · 406 184 octets | 60 · 415 838 octets |
| Accueil prêt à 10 Mbit/s, 70 ms, parcours champs | 2,09–2,22 s | 2,32–2,34 s |
| Choix du champ avec images, après cet accueil | 4,39–5,43 s | 1,63–1,64 s |
| Accueil prêt à 3 Mbit/s, 140 ms, parcours champs | 5,20–5,80 s | 5,49–5,52 s |
| Structure de l'écran des champs après cet accueil | 7,73–7,78 s | environ 0,15 s |
| Choix du champ avec images après cet accueil | 12,98–13,07 s | 5,01–5,12 s |
| Étable avec images après accueil à 10 puis 3 Mbit/s | 2,62 puis 8,04 s | 2,43 puis 7,72 s |

**Lecture.** À faible débit simulé, l'attente de l'écran des champs avec ses images baisse d'environ 61 %. Le jeu ajoute 110 092 octets bruts, environ 0,20 %, malgré les nouveaux projets. L'écart de poids est très faible. Les scripts du démarrage dépassent toujours la cible indicative de 350 ko compressés. L'accueil complet à faible débit reste au-dessus de l'objectif de 4 secondes. Le faible nombre de passages ne permet pas de conclure à une régression de l'accueil.

La mesure avec images attend le décodage des balises image non différées et deux rappels d'affichage. Elle exclut certaines textures et certains fonds. La mesure de structure est un sondage, avec une première attente volontaire de 140 ms. Les deux colonnes de temps après l'accueil partent du même choix. Ne pas les additionner. L'écran des parcelles visible, le moteur prêt et la première bande labourée sont trois événements différents. Les chiffres de Claude dans le journal utilisent d'autres repères.

### Hors connexion

Essais sur serveur local arrêté après installation, réseau du navigateur simulé hors ligne. Une première coupure volontaire après une limite de 30 secondes, avec seulement 979 entrées en cache, n'a pas permis de rouvrir le jeu. Deux essais en attendant l'installation complète ont atteint **1 395 entrées**, alias de la racine compris. L'accueil est revenu en 2,43 et 3,30 secondes. Ouverture confirmée des projets, du village, du tricot, de l'album vivant et de la fête hors connexion. Plusieurs ressources étaient encore en préparation lors de sondages précoces. Après attente et décodage, les balises contrôlées dans le village, le tricot, les paires, la niche et le chat n'affichaient plus d'image manquante.

- Dans Parents, faire apparaître un état vérifiable « Préparation hors connexion », « Prêt sur cet appareil » ou « À terminer avec Internet ». Ne pas annoncer la disponibilité d'après le seul affichage de l'accueil. Au premier lancement, laisser jouer pendant la préparation.
- Refaire la mise à jour avec coupure à mi-parcours. Conserver l'édition précédente entièrement utilisable jusqu'à la fin. Distinguer une première installation incomplète et une mise à jour interrompue.
- Garder le partage des demandes dans `js/suite.js`, la préparation parallèle compatible de `js/engins3d.js` et le dessin à la demande derrière les fiches dans `js/champs.js`. Tester le refus de WebGL et la perte du contexte pendant une récolte.
- Pour améliorer l'accueil, inventorier les scripts indispensables au premier bouton. Essayer de différer le dessin des jeux de table ou des enquêtes avancées avant de toucher à la qualité des décors. Mesurer les octets avant le premier geste et comparer cinq démarrages à froid par variante. Préserver les scripts classiques et le double-clic.
- Pour les animations, relever pendant 60 secondes par scène la médiane, le 95e percentile des intervalles entre images, les pauses supérieures à 50 ms et le délai geste-réponse. Objectifs proposés, une réaction visible en moins de 100 ms et 95 % des intervalles sous 33 ms sur le plus petit appareil retenu. Ces objectifs n'ont pas été certifiés lors de cette passe.

## R13 · Recette à remettre avec la prochaine version

**Tests actuels.** Les 162 tests actifs passent avec `node --test "tests/*.test.js"`. Le lancement global `node --test` découvre 195 tests dont sept échecs liés aux anciennes copies sous `outils/versions/`. Garder les archives et distinguer leurs résultats dans le compte rendu. Les 1 394 empreintes vérifiées correspondent au manifeste de la version examinée. Les 16 captures liées au présent document restent dans `docs`, hors manifeste du jeu.

| Contrôle indépendant à ajouter | Résultat attendu |
|---|---|
| Soupe avec bacs vides, radis verrouillés, automne et une carotte | La demande est mise de côté ou propose une voie réellement jouable. Aucune tomate absente demandée |
| Soupe avec deux autres légumes déjà disponibles | Proposition immédiate et ingrédients identiques entre village et cuisine |
| Premier bonnet seulement commencé puis abandonné | Aucune fête déclenchée et laine intacte rendue à zéro tour |
| Première fête après une vraie création puis reprise | Une invitation pour la création, sans duplication |
| Six commandes faisables, l'enfant veut la quatrième | Accès sans fabrication imposée, les préparations sont conservées jusqu'à confirmation |
| Album de douze photos et six paires, septième paire achevée | La dernière comparaison reste disponible et les photos d'origine restent identiques |
| Boutons et textes des étapes intermédiaires, 568 × 320 normal puis agrandi | Aucun symbole sous une autre carte, aucune action principale sous le cadre, aucune fiche rognée après défilement |
| Deux onglets, version future, écriture refusée, abandon après remplissage à 99 | Aucun double débit, aucun écrasement silencieux, possibilité de reprendre |
| Toucher le jouet pendant la consigne d'eau puis saisir la cruche | La consigne et le geste restent cohérents. Les deux activités gardent leur avancement |
| Données du chien absentes, puis données de moisson absentes | Les activités indépendantes fonctionnent. Seul l'engin dépendant propose de réessayer |
| Première installation incomplète puis installation terminée, réseau coupé | État indiqué correctement et accès aux trois projets après installation |

**Périmètre et limites.** Contrôle indépendant des sources, des tests et d'écrans en 1 440 × 810, 1 024 × 768, 844 × 390, 740 × 340 et 568 × 320 sur PC. Rotation de 390 × 844 à 844 × 390 testée pendant l'ouverture. Gestes simulés, accès directs et fermes fictives à différents stades. Les actions intermédiaires n'ont pas toutes été rejouées manuellement dans chaque format. Les parcours complets déjà annoncés par Claude restent distingués des vérifications de cette passe. Ni la version publique ni le VPN n'ont été mesurés. Restent à confirmer sur iPhone et iPad physiques la prise réelle, le son, Safari et Vivaldi, la chauffe et la fluidité prolongée.

**Essai conseillé avec les enfants.** Reprendre une ferme ayant tout obtenu et observer trois moments. L'enfant choisit librement, reprend un ouvrage après une pause, puis montre ce qu'il a changé à une autre personne. Demander « Qu'est-ce que tu voudrais refaire autrement ? ». Noter les hésitations et les initiatives sans enregistrer d'identité ni télémétrie. Si l'enfant n'arrive pas à retrouver l'activité, corriger la navigation avant de lui proposer plus de contenu.

**Transmission.** Mettre à jour le journal au fil des corrections. Joindre en priorité les captures avant/après des motifs du bonnet, de la fiche de reprise, du choix de l'album et du trajet vers le potager. Ce rapport et ses illustrations constituent une livraison documentaire. Aucun changement de programme, de ressource du jeu ou de sauvegarde personnelle et aucune publication par Codex.
