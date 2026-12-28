# Ma ferme · Ergonomie et parcours sur petit écran

**28 décembre 2026 · Revue de la version locale avec sauvegarde v12 · Codex pour Julien et Claude Code**

**Priorité proposée.** Rendre le choix et la prochaine action visibles sans faire défiler l’écran pendant un geste. Conserver de grandes cibles et limiter le nombre de commandes simultanées. La difficulté intéressante pour l’enfant reste de comprendre quoi faire et dans quel ordre.

Les observations précèdent la fin des ajustements de Claude. Les mesures d’encombrement, le cadrage des champs, les panneaux des ateliers, les décors de saison et les contrôles par format font déjà partie de son travail. Rejouer ces cas sur sa livraison avant de rouvrir un chantier. Les propositions qui suivent n’ont pas été appliquées au jeu.

## 1. Ordre de reprise

| Ordre | Cas | Décision proposée | Contrôle de réussite |
|---|---|---|---|
| 1 | Taille de texte inopérante | Séparer les deux fonctions de même nom | Grand puis Normal fonctionnent et persistent après fermeture. |
| 1 | Carte et barre d’actions | Choisir le format selon la place réelle et protéger les zones de toucher | Aucune action hors cadre ou recouverte à 599, 600 et 601 px de hauteur. |
| 1 | Missions | Garder une action complète visible et conduire à la bonne étape | Les carottes mènent au bon bac. Une tâche saisonnière indisponible ne lance aucun atelier sans rapport. |
| 2 | Navigation | Conserver le lieu de départ, la carte sélectionnée et le défilement | Un retour depuis la réserve ou une activité retrouve la fiche qui a conduit ici. |
| 2 | Outils et conduite | Distinguer choix, prise et utilisation par un retour visuel | L’enfant sait quel objet il tient, où agir et quand il peut passer à la suite. |
| 3 | Catalogue et activités liées | Grouper les lieux et préciser l’origine des produits | Les activités souvent reprises sont faciles à retrouver. La livraison et le moulin racontent la même histoire. |

## 2. Contrôles effectués

Ouverture locale de `index.html` dans Brave, profils temporaires isolés. Parties de test neuves, missions et stocks préparés pour certains contrôles, puis interactions souris ou tactiles simulées. Les mesures sont en pixels CSS en paysage. Des ouvertures directes des écrans ont servi au balayage des formats. Les parcours décrits ci-dessous ont aussi été suivis par les boutons du jeu.

| Format | Point à retenir |
|---|---|
| 568 × 320 et 640 × 360 | Les textes, outils et boutons d’écoute entrent en concurrence. À 568 px, la barre du haut déborde et des colonnes se recouvrent. |
| 667 × 375 | Une fiche agrandie sur la carte recouvre la destination voisine. |
| 844 × 390 | Les sept étiquettes au repos restent lisibles. Missions, navigation et contenus du catalogue demandent plusieurs manipulations. |
| 800 × 500, 800 × 599, 800 × 600 et 960 × 600 | La fenêtre plus haute déclenche paradoxalement des commandes coupées. |
| 1024 × 768 et 1440 × 810 | Les cartes de mission initiales tiennent. Le catalogue complet des lieux nécessite encore un défilement. |

**Périmètre.** Les essais couvrent notamment carte, menus, missions, réserve, lieux, étable, potager, champs et livraisons. Inspection de la disposition initiale du poulailler, de la cour, du chien, des tuyaux, de la remorque, du profil et de l’aménagement. Les ateliers n’ont pas tous été terminés. La fluidité, la lecture audio, les marges système et les gestes sur de vrais iPhone et iPad restent à vérifier.

**Tests automatiques.** Les 73 tests de `node --test "tests/*.test.js"` passent. La recherche générale de `node --test` trouve 111 tests dont 109 réussis. Les deux erreurs viennent de copies anciennes sous `outils/versions/` qui ne retrouvent pas `fourche.js` ou le dossier `polices`. Préserver les archives et distinguer le résultat de la suite active dans le compte rendu.

## 3. Affichage et prise en main

### A. Réparer d’abord le réglage de lecture

**Reproduit deux fois.** Depuis « Parents », choisir « Grand ». « Normal » reste coché, le réglage n’est pas écrit et le navigateur signale `e.querySelectorAll is not a function`. Dans `js/jeu.js`, les fonctions `agrandir(t)` et `agrandir(e)` aux lignes 45 et 141 partagent le même nom. Celle de la carte reçoit la chaîne de caractères du réglage à la ligne 358.

Séparer par exemple `reglerTailleTexte` et `installerApercuLieux`. Montrer l’effet sur la vraie consigne d’essai, garder la position du panneau Parents et vérifier la persistance. Refaire les tests d’encombrement en grand texte une fois le bouton réparé. Conserver les boutons d’écoute et l’aide accessibles même avec un prénom long.

### B. Éviter le saut entre 599 et 600 px

À largeur constante de 800 px, « Autres » finit à y = 474 en mode compact. Avec un seul pixel de hauteur de plus, six outils apparaissent. « Traire » va de y = 534 à 620. Vingt pixels passent sous la fenêtre. « Grain » et « Récolter » sont aussi partiellement hors cadre. Le cas se retrouve à 960 × 600. À 568 × 320, la barre compacte elle-même déborde de 14 px et la consigne de nettoyage occupe six lignes.

| Étable à 800 × 599 | Même scène à 800 × 600 |
|---|---|
| ![Barre compacte complète](audit-ergonomie-v12/etable599.jpg) | ![Traire coupé en bas](audit-ergonomie-v12/etable600.jpg) |

**Proposition pour les ateliers.** Calculer la hauteur utilisable après l’en-tête réellement rendu, les marges sûres et les commandes du bas. Comparer à la hauteur nécessaire pour les boutons et leurs espaces. Le seuil de 599 px seul ne suffit pas. Recalculer au changement de taille, au chargement de la police, au changement de consigne et au passage en grand texte.

- Si tout tient, conserver la colonne complète. Sinon garder l’action active, la prochaine action utile et « Actions ». Si la place manque encore, garder l’action active et « Actions ». Une sélection se fait dans un panneau temporaire qui se referme dès le choix.
- Donner aux boutons une cible effective d’au moins 60 × 60 px. Contrôler aussi les marges tactiles déjà ajoutées par les pseudo-éléments. Une petite étiquette peut avoir une bonne surface de toucher. Vérifier qu’elle ne capte aucune touche d’un autre contrôle.
- Réduire la longueur des phrases avant de toucher à la taille du texte. Exemples successifs pour l’étable, « Prends la pelle. », « Glisse-la sous le tas. », « Vide-la dans la brouette. » Garder l’écoute et l’ampoule au même endroit. Ranger « Le pré » dans le menu des lieux si la largeur manque.
- À l’ouverture d’un panneau, suspendre le geste. Après fermeture, rendre l’objet tenu et l’objectif visibles. À l’étable, « Autres » étend aujourd’hui la barre juste devant la pelle et une partie de la brouette. Il faut refermer le menu avant d’inviter l’enfant à viser ces objets.

### C. Carte de la ferme

À 667 × 375, toucher « Missions » agrandit la carte au-dessus du potager. Une touche au centre de l’ancien bouton « Potager » vers (240, 320) ouvre les missions. À 844 × 390, le recouvrement reste partiel. À 800 × 600, les deux étiquettes se chevauchent déjà au repos et l’appareil photo commence à x = 816, hors écran.

| Carte agrandie à 667 × 375 | Carte au repos à 800 × 600 |
|---|---|
| ![La fiche Missions occupe la place du potager](audit-ergonomie-v12/carte667.jpg) | ![Étendue de l’en-tête et étiquettes qui se chevauchent](audit-ergonomie-v12/ferme800.jpg) |

**Conserver les deux touches demandées sur téléphone.** La première sélectionne et affiche le résumé. La seconde sur le même lieu ou sur « Entrer » ouvre l’activité. Toucher un autre lieu déplace la sélection. Un tap sur le décor la ferme. Garder les sept repères fixes et afficher l’aperçu à la place du bandeau supérieur, avec le nom, une seule ligne d’état et « Entrer ». Le doigt reste sous la fiche et aucun autre lieu ne bouge. Au clavier ou à la souris, proposer un accès en un clic et une prévisualisation au survol ou au focus.

**En mode compact**, garder la météo et la saison ensemble, le nombre de paniers et une entrée « Plus » pour photo et profil si la ligne manque de place. Le prénom peut être abrégé sur la carte et rester complet dans la maison. Tester chaque repère avec un autre déjà sélectionné et les animaux débloqués.

## 4. Missions et suite des actions

### D. Rendre une mission utilisable dès l’ouverture

À 844 × 390, aucune des trois commandes « Je m’en occupe » n’apparaît entièrement dans le premier écran. À 568 × 320, les boutons d’écoute et certains textes débordent sur les cartes voisines. Après acceptation de la première mission à 844 × 390, les boutons fléchés font 46 × 60 px. Celui des œufs commence à y = 434.

| Missions à 844 × 390 | Missions à 568 × 320 |
|---|---|
| ![Boutons sous le bord inférieur](audit-ergonomie-v12/missions.jpg) | ![Cartes et commandes qui se recouvrent](audit-ergonomie-v12/missions568.jpg) |

**Une seule fiche détaillée sur téléphone.** En haut, « Missions », retour et écoute. Au centre, le titre et trois objectifs illustrés au maximum. En bas, une action toujours visible, « Je m’en occupe », « Continuer » ou « Donner ». Les boutons « Précédente » et « Suivante » permettent de parcourir les trois offres avec un repère « 1 sur 3 ». Une fois la mission acceptée, rester sur sa fiche. Ranger « Laisser cette mission » dans les options, à distance du bouton principal. Sur tablette et PC, garder trois colonnes si elles tiennent réellement. Référence actuelle dans `css/jeu.css`, règle `.trois-missions`.

### E. Transmettre le but à l’atelier

**Reproduit au printemps.** Accepter « Le panier de la voisine » et choisir la flèche des trois carottes. Le potager indique « Touche un bac mûr pour récolter » et éclaire les salades. Les carottes ont leur propre bac. Le jeu a conservé le lieu et perdu le produit recherché dans sa consigne.

![La mission carottes met les salades en évidence](audit-ergonomie-v12/carottes.jpg)

**Reproduit en hiver sur un profil de test.** La même mission reste proposée malgré une réserve de légumes vide. Une note explique que le potager attend le printemps. La flèche associée aux carottes ouvre le tri des graines. Ce détour ne fait pas progresser la commande.

**Proposition.** Transmettre l’identifiant de la mission, le produit, la quantité restante et la provenance. À l’arrivée, choisir l’étape à partir de l’état du bac. Garder le jeu libre accessible. Les règles s’appliquent aussi à une recette, une livraison et un soin.

| Situation | Réponse de l’interface |
|---|---|
| Carottes mûres | Éclairer les bonnes plantes et dire « Récolte trois carottes. » |
| Carottes en croissance | Montrer le bon bac et proposer son besoin réel, par exemple « Arrose les carottes. » |
| Aucun bac planté, semis possibles | Montrer le bac disponible et proposer la préparation, puis les graines de carotte. |
| Produit indisponible cette saison | Montrer la saison utile et proposer les œufs ou une autre mission faisable. Ne pas avancer la saison. |
| Quantité déjà disponible | Cocher la ligne et proposer le prochain produit manquant. Si tout est prêt, afficher « Donner ». |

Dans `js/missions.js`, les flèches appellent `aller(ou)`. Le lien pointe vers l’atelier entier. Le choix par défaut de `js/potager.js` et la substitution d’hiver de `js/jeu.js` prennent ensuite le relais. Prévoir un retour court « Mission » avec le compteur dans l’atelier, puis « Voir la suite » quand le besoin est rempli. Si l’enfant veut finir de récolter ses légumes, le laisser continuer sur place.

### F. Retrouver son point de départ

- **Missions → Ma réserve.** Le bouton de retour indique « La maison » et y conduit effectivement. Dans `js/jeu.js`, `ecranReserve` ne distingue actuellement que les lieux et la maison. Ajouter le retour vers la mission sélectionnée. L’accès depuis la maison ou les lieux doit continuer à fonctionner.
- **Autres lieux → Les petites enquêtes → Les lieux.** Sur 844 × 390, le retour remonte tout en haut. La dernière carte se retrouve à y ≈ 636. Restaurer l’identifiant de la carte, le défilement et le focus à la fermeture de l’atelier. L’identifiant reste utile si la taille de l’écran change entre-temps. Dans `afficher()`, la restauration du défilement est limitée à la page Parents.
- **Choix du chien.** La fenêtre de sélection propose trois chiens et masque l’accès direct au retour. Prévoir « Plus tard » ou une fermeture explicite afin de pouvoir simplement regarder. Généraliser cette sortie aux dialogues de choix sans action déjà engagée.

### G. Simplifier la recherche parmi les lieux

Sur une nouvelle ferme, « Autres lieux » présente 17 cartes. Neuf sont entièrement visibles à 844 × 390. Avec les quatre animaux débloqués, on passe à 21 cartes et une page de 1 039 px, dont les quatre premières cartes sont entièrement visibles au premier écran. Le même catalogue prend 1 178 px sur le PC essayé.

![Début de la liste des autres lieux sur une nouvelle ferme](audit-ergonomie-v12/lieux.jpg)

**Éviter une nouvelle rangée d’onglets.** Proposer une seule carte « Reprendre » si un travail attend, puis quatre grandes entrées illustrées. Dans chaque famille, montrer les cartes avec leur phrase d’état et le bouton de retour vers la famille. Garder une option « Tout voir » pour retrouver la liste actuelle.

| Famille proposée | Activités |
|---|---|
| Animaux | Poney, chèvre, lapins, oies, chien, enclos |
| Cultures | Verger, rucher, serre, compost, eau du jardin |
| Produits et marché | Moulin, cuisine, fromagerie, marché |
| Machines et transport | Hangar, atelier mécanique, cour, remorque à ranger, livraisons |

Les enquêtes peuvent avoir une carte dédiée dans « Missions » avec un raccourci depuis « Autres lieux ». N’afficher les animaux débloqués qu’une fois disponibles. Une mission peut lancer son activité directement sans imposer le parcours par les familles. Dans la maison, garder un accès à « Mes fermes » et « Parents » même si les cinq cartes du haut occupent toute la largeur. À 844 × 390, la rangée du bas est actuellement coupée.

## 5. Conduite, gestes et logique de production

**À conserver.** À 844 × 390, choix du champ du haut, lecture de la fiche du maïs, entrée par « Conduire », déplacement en maintenant devant, arrêt au lâcher puis marche arrière en visant derrière. Sur cet essai, la position reste stable pendant l’observation après relâchement. Les chevrons et le changement de consigne fonctionnent. Dans l’étable, « Autres » puis « Brosser » affiche bien la consigne de prendre la brosse. Le geste commence ensuite sur la brosse du décor.

**Pour compléter les corrections d’affichage de Claude.**

1. **Distinguer le sens et l’accélération.** Le bouton « Avancer » sélectionne un sens. Un enfant peut attendre un départ immédiat. Présenter « Avant » et « Arrière » comme un sélecteur. Au premier choix, montrer le point à maintenir dans le prolongement de l’engin. Si l’espace derrière est trop court, garder un repère de recul utilisable à l’intérieur de l’écran.
2. **Pendant la conduite**, dégager la trajectoire, minimiser le rappel de parcelle et rendre le détail accessible à l’arrêt. Tester les quatre coins avec l’outil complet, la zone à travailler et le point que l’enfant doit viser. Le contrôle doit couvrir aussi la cour et les livraisons.
3. **Distinguer l’action de l’objet tenu.** Dans l’étable, « Brosser » choisit le travail, puis la brosse doit être saisie. Faire passer le libellé de « Prends la brosse » à « Frotte la boue » au moment de la prise. Afficher l’objet près de la main. Si la pelle est pleine, mettre la brouette en évidence avant de proposer un autre tas. Conserver les emplacements des commandes pendant le geste.
4. **Sur la route**, la livraison accompagnée au moulin a été jouée de bout en bout avec les trois chargements, les deux choix de panneaux et les trois déchargements. Le lien final « Faire de la farine » est un bon modèle à reprendre. Au premier carrefour, plusieurs panneaux identiques restent visibles au loin. Estomper les panneaux des carrefours suivants jusqu’à leur tour. Enlever le rappel de destination lorsqu’il fait doublon avec la consigne et gêne la remorque.
5. **Origine du blé.** Avec une réserve préparée à zéro, les trois charges sont disponibles sur la route. Le moulin ouvert séparément propose le prêt du voisin. Dans `js/route.js`, la livraison incrémente un compteur de mission. La recette de `js/lieux.js` demande trois unités à la réserve. Expliciter dès le chargement si les sacs viennent de la ferme ou du voisin. À l’arrivée, garder cette indication jusqu’à la recette. Si la livraison devient un transfert réel, éviter de retirer deux fois les mêmes sacs. Garder une possibilité de s’entraîner sans stock.
6. **Fin de mission.** Avec trois carottes, deux tomates et quatre œufs préparés, « Donner » retire exactement les neuf produits et crédite un panier. Cette réussite mérite d’être plus visible. Quand la commande est prête, présenter le bouton dans la zone fixe avec le nom du destinataire, puis proposer « Retour à la ferme » ou « Voir les missions ». Éviter qu’un second toucher au même endroit accepte une autre tâche.

## 6. Vérification après les corrections en cours

- [ ] Refaire les formats du tableau en texte normal et grand. Ajouter 800 × 601 et une rotation suivie d’un retour au paysage. Vérifier la marge de l’écran d’accueil et la présence du bouton photo.
- [ ] Sur la carte, sélectionner successivement chaque paire de lieux voisins. Tester avec le doigt, puis la souris en petite fenêtre. Une seule destination reçoit le geste attendu.
- [ ] Depuis une mission, ouvrir la réserve, revenir, atteindre le bon produit et reprendre la même fiche. Essayer un produit mûr, en croissance, absent, déjà en stock et indisponible cette saison.
- [ ] À partir du bas des lieux, lancer une enquête puis revenir. L’enfant retrouve son groupe et sa carte. Ouvrir puis quitter un choix de chien sans être obligé de choisir.
- [ ] Vérifier les cibles au centre et sur les bords, le dernier outil de chaque liste, la prise d’objet, le dépôt et le retour à l’action après un changement de menu.
- [ ] Livrer avec puis sans blé, reprendre au milieu du trajet et ouvrir le moulin. S’assurer que les phrases, la provenance et les quantités concordent.
- [ ] Tester sur appareils physiques avec l’enfant. Lui demander « Où irais-tu chercher les carottes ? » puis « Comment reviens-tu à ta mission ? ». Noter séparément les hésitations de compréhension et les échecs de toucher.

**Repères pour la reprise.** [Journal](JOURNAL.md) · [Plan](PLAN.md) · [Audit initial](AUDIT-ETAPE-7.md) · [Extensions](Ma-ferme-Extensions-Claude-Code.md). Le présent document décrit la copie locale observée pendant les travaux. Aucune publication ni modification des fichiers du jeu.
