# Ma ferme · Cahier des charges des améliorations

**Destinataire** Claude Code · **Préparé pour** Julien · **Version** 1.0, transmission avant la fin des ajustements  
**Statut** Propositions de conception et de recette. Le plan validé reste la référence. Aucun développement ni déploiement n’est demandé par ce document seul.

> **Résultat recherché** — L’enfant sait expliquer ce qu’il veut faire, choisit ses outils, agit sur ce qu’il voit et retrouve le fruit de son travail ailleurs dans la ferme. Il peut demander de l’aide, changer d’activité et reprendre sans perte.

**Premier essai recommandé après les travaux en cours** — Comparer la récolte de carottes et le ramassage des œufs en modes Apprenti et Fermier. Ces deux scènes permettent de vérifier ensemble la réflexion, la précision au doigt, le rythme de la main et la fidélité des compteurs. Poursuivre par le lait pour tester les mouvements continus.

## Sommaire

1. [Point de départ et coordination](#depart)
2. [Priorités et versions jouables](#livraisons)
3. [Autonomie, aides et gestes communs](#autonomie)
4. [Spécifications par atelier](#ateliers)
5. [Animations, cinématiques et son](#animations)
6. [Stocks, transports et récompenses](#stocks)
7. [Missions et apprentissages](#missions)
8. [Extensions et nouveaux lieux](#extensions)
9. [Intégration, sauvegarde et confidentialité](#technique)
10. [Recette et passage de relais](#recette)

<a id="depart"></a>

## 1. Point de départ et coordination

### 1.1 Trois sources à distinguer

- **Acquis documentés** — Le plan et le journal du 27 décembre 2026 indiquent les étapes 1 à 6 jouables, la sauvegarde v6 et l’étape 7 à poursuivre. La base comprend trois fermes, quatre saisons, cinq ateliers principaux, deux activités d’hiver, le carnet, les voix et la personnalisation.
- **Travail signalé par Julien** — Sa capture montre des ajustements plus récents que le journal local. Leur état ci-dessous décrit la capture. L’intégration et le fonctionnement sur les appareils restent à vérifier.
- **Propositions de Codex** — Les modes, délais, valeurs chiffrées, missions, stocks et extensions sont des options à éprouver avec Julien et l’enfant. Ne pas les inscrire comme décisions déjà prises.

À la reprise, lire `AGENTS.md`, `docs/PLAN.md`, puis `docs/JOURNAL.md` dans le dossier transmis par Julien. Comparer les éléments ci-dessous à la version effectivement reçue. Conserver les améliorations équivalentes de Claude. Un seul assistant intervient sur un module à la fois. Avant toute intervention sur le jeu, suivre la procédure du journal. Consigner les décisions de Julien et actualiser le plan lorsqu’elles changent le jeu.

### 1.2 Raccord avec les travaux de Claude Code

| Travaux indiqués sur la capture | État indiqué | Complément souhaité ou contrôle à faire |
|---|---|---|
| Engins en vraie 3D, roues, direction, outils relevables, espace de manœuvre et volant | Cochés | Essayer un demi-tour et un attelage. Vérifier la correspondance entre l’outil et la trace au sol. Conserver les commandes déjà fonctionnelles. |
| Nom des champs, ordre des travaux, annonce des changements, nouveaux décors | En cours de rendu | Faire correspondre nom, culture et prochaine action sur la carte, dans la parcelle et après reprise. |
| Tête de la vache légèrement agrandie | En cours | Contrôler le raccord du cou, le contact avec la mangeoire, la boue et les zones tactiles après recalcul. |
| Râteau, actions supplémentaires et rythme de la faim | En cours | Vérifier les retours dans l’étable, le changement de saison et le rejeu volontaire. Réutiliser la règle de renouvellement retenue. |
| Récompenses, paniers et sons | En cours | Séparer la progression des récompenses du contenu physique des paniers. Synchroniser les sons avec les contacts. |
| Plein écran et installation | En cours | Valider le lancement depuis l’écran d’accueil, la sortie, le hors-ligne et la reprise sur appareils réels. Préserver l’ouverture locale sur PC. |
| Prendre l’objet puis s’en servir, notamment paille, brosse et foin | Prévu | Généraliser le même geste dans tous les ateliers. Ajouter une alternative en deux touches et le rangement volontaire. |
| Contour lumineux remplaçant le rond jaune | Prévu | Faire varier l’aide selon le mode. Garder la silhouette visible sous le doigt, sans clignotement. |
| Mouvements des animaux | Prévu | Vérifier les transitions entre poses, le contact avec le sol et les réactions aux gestes. |
| Essais PC, iPad et iPhone | Prévus | Utiliser la matrice de la section 10 et distinguer simulation et matériel réel. |
| Notes pour Codex, dépôt sur le PC et page d’essai | Prévus | Indiquer la copie à contrôler, sa version, les limites et les essais restants. Julien décide du partage et de l’hébergement. |

### 1.3 Observations à reproduire sur la nouvelle version

Essais antérieurs dans Brave, profil isolé, sur PC et aux formats tactiles simulés. Les 20 tests automatisés de cette base passaient. La nouvelle conduite 3D et les ajustements de la capture n’ont pas été validés par ces essais.

| Scène | Observation sur la base testée | Résultat attendu après amélioration |
|---|---|---|
| Poulailler | Après des touches rapides, le message annonçait tous les œufs rangés avec seulement deux œufs dans le panier. | Le message suit le dernier dépôt visible. |
| Étable | Après trois touches, la consigne demandait déjà de l’eau pendant le transport du foin. Le bidon était annoncé plein pendant le trajet du seau. | Les changements de consigne suivent les changements visibles. |
| Potager | Une touche arrosait tout le bac. Huit touches au même endroit récoltaient huit carottes. | L’assistance intégrale reste disponible en Apprenti. En Fermier, chaque geste vise une zone ou un plant précis. |
| Aide | La main commençait sa démonstration après environ 2,2 secondes. | L’enfant peut lire et chercher avant toute démonstration. |
| Champs | La carte annonçait un champ à semer et l’entrée ouvrait un labour sur une autre parcelle. La trace du labour était conservée au retour. | La carte identifie la parcelle annoncée. La bonne conservation de la trace reste acquise. |

<a id="livraisons"></a>

## 2. Priorités et versions jouables

Suivre d’abord l’ordre du plan approuvé. Les lots suivants constituent un découpage proposé pour la suite. Chaque lot laisse une version jouable. Un élément déjà livré passe directement en vérification.

| Lot | Contenu | Condition de sortie |
|---|---|---|
| A · Terminer l’existant | Travaux de Claude et finitions de l’étape 7 | Copie de référence identifiée, principaux parcours jouables, état de l’installation et limites connues consignés. |
| B · Rétablir la cohérence | Main, contacts, annonces, files de gestes, sons et reprise | Les trois décalages du foin, du lait et des œufs ne se reproduisent plus, même en jouant vite. |
| C · Régler l’aide | Modes et essai sur carottes, œufs puis lait | L’enfant peut chercher, demander une démonstration et terminer chaque scène avec les deux types de commande. |
| D · Enrichir les ateliers | Étendre les gestes et les décisions aux cinq ateliers et à l’hiver | Au moins un choix pertinent et une conséquence visible par atelier en Fermier. Vérification après chaque atelier. |
| E · Relier les productions | Stocks et premier circuit court de la paille | Une botte produite peut servir dans les nids. Aucun stock manquant ne bloque les soins. |
| F · Donner des objectifs | Tableau et missions facultatives | Une commande peut être commencée, interrompue, reprise et remise une seule fois. |
| G · Transporter | Conduite entre les lieux, attelage, entreposage | La cargaison arrive intacte après un détour, une reprise ou un trajet assisté. |
| H · Étendre la ferme | Nouveaux lieux, un à la fois | Chaque ajout a un usage dans les ateliers existants, un parcours complet et ses découvertes vérifiées. |

**Périmètre du premier prototype** — Réutiliser les décors, le panier et la main en place. Tester d’abord une rangée de carottes et un nid, puis le cycle entier du bac et du poulailler. Le moulin, la cuisine et une carte entièrement navigable peuvent attendre.

<a id="autonomie"></a>

## 3. Autonomie, aides et gestes communs

### 3.1 Principes à préserver

Jeu calme pour un enfant de six ans déjà lecteur, que l’on souhaite garder intéressant en grandissant. Aucune échéance, sanction, maladie, mort, récolte perdue, note ou obligation de jouer chaque jour. L’enfant choisit le changement de saison et peut revenir à la ferme à tout moment. La difficulté vient de l’observation, des choix et de la planification. La précision demandée reste tolérante.

### 3.2 Trois niveaux réversibles par ferme

| Paramètre | Apprenti | Fermier, premier essai conseillé | Expert |
|---|---|---|---|
| Consigne | Un geste précis | Le résultat attendu dans l’atelier | Une intention ou une mission entre plusieurs lieux |
| Exemple | « Touche la carotte. » | « Récolte les carottes mûres. » | « Prépare le panier de la soupe. » |
| Outils | Présélection et aide automatique | Choix manuel parmi les outils pertinents | Choix, préparation et rangement |
| Actions | Une touche peut lancer une séquence | Geste direct ou sélection puis destination | Étapes complètes, avec les mêmes facilités motrices |
| Organisation | Étape suivante suggérée | Ordre libre entre actions compatibles | Planification de plusieurs ateliers et ressources |
| Ressources | Fournies | À trouver dans la réserve | À produire ou transporter, dépannage toujours disponible |
| Aide | Démonstration automatique possible | Indice discret puis offre d’aide | À la demande |

Changer de mode dans la maison sans recommencer. Conserver le mode choisi par ferme. Pour les anciennes sauvegardes, proposer Apprenti par défaut afin de préserver les habitudes. Tester Fermier avec l’enfant sans imposer un changement automatique. Aucun déblocage réservé au mode Expert.

### 3.3 Aide progressive

- En Fermier, laisser d’abord la scène sans cible révélée. Après environ **8 secondes** d’inactivité, souligner discrètement une zone utile. Après **15 secondes au total**, proposer « Un indice ? ». Valeurs de départ réglables, sans compte à rebours visible.
- Afficher en permanence un bouton « Aide » avec icône. Proposer « Où regarder ? » puis « Montre-moi ». Distinguer ce bouton du bouton d’écoute. La main de démonstration ne modifie ni la partie ni les stocks.
- Suspendre l’attente pendant une lecture vocale, un geste, une animation en cours, une fenêtre ouverte ou une mise en arrière-plan. Repartir après une action ou une nouvelle consigne. Annuler la démonstration dès que l’enfant reprend la main.
- En Apprenti, préserver la démonstration rapide existante et son réglage. En Expert, aucune apparition spontanée. Si les délais évoluent, harmoniser le comportement partagé de la main et les règles du projet après décision de Julien.

### 3.4 Contrat de manipulation

1. **Observer.** Un objet manipulable se reconnaît par sa forme et, si besoin, un contour doux. L’aide évite de montrer simultanément toutes les réponses.
2. **Prendre.** Le doigt ou la souris saisit l’objet. La main du fermier se ferme au bon endroit. Un retour visuel immédiat confirme la prise.
3. **Utiliser.** Glisser vers la cible ou toucher successivement l’objet et sa destination. Une zone généreuse attire doucement l’objet en fin de geste. Sur petit écran, agrandir temporairement la zone de travail si deux cibles se chevauchent.
4. **Corriger.** Une mauvaise destination laisse l’objet disponible. Une phrase courte peut suggérer une propriété utile, par exemple « Cette terre est encore sèche. » L’enfant peut reposer l’objet ou changer d’outil.
5. **Constater.** Le résultat se voit dans le décor avant la nouvelle consigne. Les actions indépendantes restent accessibles. Les étapes liées respectent leur ordre logique.

Une touche sur une zone vide ne choisit pas à distance un autre plant ou un autre œuf en Fermier et Expert. Une interruption tactile ne doit ni perdre l’objet ni fabriquer une deuxième unité. Le geste en deux touches conserve les mêmes décisions que le glissement.

<a id="ateliers"></a>

## 4. Spécifications par atelier

Les parcours ci-dessous décrivent la cible Fermier. L’Apprenti dispose des automatismes de la section 3. L’Expert peut préparer les ressources et organiser les étapes entre plusieurs lieux. Introduire les nouveautés par petits groupes pour conserver des séances courtes.

### 4.1 Étable · Comprendre les besoins de Marguerite

**Situation de départ.** La vache regarde une mangeoire vide, s’approche d’une bassine basse, présente une zone boueuse ou attend près de la porte. La scène donne un indice cohérent avec son état. Employer le nom choisi par l’enfant.

| Fonction | Action de l’enfant | Réponse du jeu |
|---|---|---|
| ET1 · Foin | Chercher une botte, la transporter, la défaire, répartir les brassées dans la mangeoire. | Le tas diminue et la mangeoire se remplit à chaque dépôt. La vache approche la tête puis mâche. |
| ET2 · Eau | Prendre le seau d’eau, ouvrir le robinet, fermer au repère, porter et incliner le seau au-dessus de la bassine. | Le niveau monte puis redescend pendant le versement. Arrêt assisté au repère. Un geste interrompu peut reprendre. |
| ET3 · Traite | Nettoyer le pis, placer le seau à lait, saisir et tirer doucement vers le bas en alternant les trayons. | Chaque mouvement produit un jet visible. En deux touches, sélectionner un trayon puis confirmer le mouvement. Aucune cadence obligatoire. |
| ET4 · Transvasement | Saisir l’anse, amener le seau au-dessus du bidon et l’incliner progressivement. | Le filet commence au bord du seau. Le volume restant diminue pendant que celui du bidon augmente. Un arrêt suspend le transfert. |
| ET5 · Brossage | Repérer les taches, choisir la brosse et suivre le corps. | La boue disparaît localement. Les zones déjà propres restent propres. La vache réagit doucement au passage. |
| ET6 · Litière | Rassembler au râteau, charger à la fourche dans la brouette, emporter vers le compost et étaler la paille propre. | Les tas changent de place. La brouette garde son contenu en cas de sortie. Le sol propre reste visible. |
| ET7 · Sortie | Ouvrir la bonne barrière et accompagner la vache au pré selon la saison. | L’animal suit le chemin et se retrouve au bon endroit au retour. Une sortie assistée reste proposée. |

**Rythme.** Reprendre la règle de satiété que Claude aura mise en place. Une entrée dans le lieu, une devinette fermée ou un rechargement ne redonnent pas faim. Si un nouveau cycle est nécessaire, privilégier une action volontaire de l’enfant. Distinguer « Refaire le geste » d’une nouvelle production pour éviter les doubles crédits.

**Recette.** Après avoir nourri la vache, aller au pré et revenir. La mangeoire et l’attitude restent cohérentes. Quitter pendant le versement puis reprendre. Le total de lait est inchangé, la consigne reflète l’étape réellement atteinte.

### 4.2 Poulailler · Chercher, compter et répartir

- **PO1 · Nourrir.** Repérer la réserve, choisir la mesure, la remplir jusqu’au trait et répartir le grain sur plusieurs zones. Les poules s’orientent vers les grains et picorent à des rythmes différents. Un grain inaccessible ne bloque jamais l’activité.
- **PO2 · Ouvrir.** Manipuler le loquet et ouvrir la trappe pour laisser sortir les poules. Permettre le retour au calme. Éviter qu’un animal masque durablement l’œuf visé.
- **PO3 · Chercher.** Conserver d’abord les six œufs de la partie existante. Faire varier les emplacements accessibles entre les cycles. Mémoriser la disposition en cours. Une caresse invite Caramel à se déplacer et révèle les œufs cachés.
- **PO4 · Transporter.** Prendre l’œuf choisi et le déposer dans le panier. Le retirer du nid au contact de la main. Le faire apparaître dans le panier au dépôt. Le panier, les œufs en main et ceux des nids représentent ensemble le total initial.
- **PO5 · Ranger.** Placer les œufs dans des boîtes à six alvéoles. Avec neuf œufs disponibles, remplir une boîte puis conserver les trois autres. Avec douze, proposer deux boîtes. Ne proposer ces quantités qu’après cumul de récoltes ou dans un exemple d’entraînement distinct.
- **PO6 · Entretenir.** Vider l’eau sale, rincer et remettre de l’eau propre. Après le ramassage, enlever la paille usagée et regarnir chaque nid. L’enfant peut choisir entre les travaux indépendants.
- **PO7 · Observer.** Au printemps, proposer l’observation facultative d’une éclosion en plusieurs étapes, déclenchées par l’enfant. Distinguer les œufs couvés de ceux à ranger.

**Recette.** Enchaîner les prises et dépôts rapidement. Le sixième dépôt précède la félicitation. Revenir après trois œufs et retrouver leur disposition. Une boîte pleine conserve ses six œufs quand on tente d’y placer le septième.

### 4.3 Potager · Lire la terre et reconnaître la maturité

Conserver les six bacs et les cultures de départ. Permettre d’alterner entre les bacs. Éviter de demander toute la préparation à chaque visite.

| Phase | Déroulement proposé | Indice observable |
|---|---|---|
| PG1 · Préparer | Enlever les cailloux et les mauvaises herbes, retourner la terre, incorporer le compost, tracer les sillons. | Les obstacles disparaissent localement et le sol change d’aspect sous l’outil. |
| PG2 · Semer | Consulter la saison, choisir une graine, placer quelques graines suffisamment espacées et recouvrir. | Les graines restent visibles jusqu’au passage de la terre. Un semis décalé peut être déplacé sans perte. |
| PG3 · Arroser | Remplir l’arrosoir, repérer les zones sèches et les parcourir. | Chaque partie arrosée fonce. Ne plus mouiller visuellement tout le bac de façon uniforme dès la première touche. |
| PG4 · Entretenir | Observer les stades, désherber ponctuellement, placer un tuteur auprès des tomates. | Le tuteur soutient le plant. Le jeu distingue la plante cultivée d’une herbe à retirer. |
| PG5 · Récolter | Repérer les produits mûrs, saisir le bon plant et effectuer le geste adapté. | Seul le produit choisi rejoint la main. Un fruit encore vert reste en place avec un indice si nécessaire. |
| PG6 · Trier | Déposer les produits dans les cagettes identifiées par image et nom. | Le contenu et la quantité suivent les dépôts. Une erreur de tri se corrige en déplaçant le produit. |

**Gestes de récolte.** Tirer les carottes par les fanes, détacher les tomates rouges par une courte rotation, couper la tige des citrouilles avec l’outil illustré, saisir les salades à la base et détacher les épis de maïs. Prévoir une alternative simple à toute rotation. La couleur est doublée d’un indice de forme, de taille ou de texture.

**Maturité.** Introduire d’abord deux stades visibles sur quelques plants d’un même bac. Permettre aux plants restants de mûrir par les soins ou les étapes volontaires prévues. Ne jamais présenter comme terminée une récolte dont des plants attendent encore. Conserver un mode de croissance compatible avec les anciens bacs.

**Recette.** Toucher huit fois le même emplacement en Fermier ne retire qu’une carotte. Arroser uniquement le rang avant laisse le rang arrière visiblement sec. Après une sortie, les plants récoltés, l’humidité utile et les légumes déjà rangés sont conservés.

### 4.4 Champs · Choisir, conduire et livrer

**CH1 · Choisir la parcelle.** À partir des noms prévus par Claude, afficher un repère stable, la culture et l’état du travail. Une annonce visant un champ ouvre ce champ. Un sélecteur permet de retrouver les autres. Si deux étapes sont possibles sur deux champs, les présenter séparément.

**CH2 · Préparer.** Sortir le tracteur du hangar. Observer le terrain et choisir l’outil. Reculer vers le point d’attelage. Proposer un alignement aimanté et une commande « Atteler » lorsque l’engin est proche. Remplir le semoir ou la citerne au point approprié. Un outil inadapté laisse le terrain intact.

**CH3 · Travailler.** Baisser la charrue, le semoir ou la rampe dans la parcelle. Suivre les sillons, relever l’outil en bout de rang, tourner sur une bande libre et repartir. La trace correspond à la largeur et à la position réelles de l’outil. Les passages déjà faits ne doublent aucune production. Les petits manques résiduels restent faciles à compléter.

**CH4 · Récolter.** Distinguer la moissonneuse du tracteur. Montrer le remplissage de la trémie, approcher la remorque, déployer la vis et transvaser le grain. Lorsque la capacité est atteinte, proposer l’étape de déchargement sans perte. Garder les bottes de paille pour le cycle du blé.

**CH5 · Livrer et ranger.** Apporter le grain au silo et la paille à l’étable ou au poulailler. Dételer, nettoyer si nécessaire et garer les machines. Avant la création des trajets libres, une commande illustrée permet de choisir puis de confirmer la destination.

**Conduite.** Conserver la nouvelle 3D si elle est intégrée. Vérifier le volant et la direction, le braquage des roues, la vitesse de rotation, la marche arrière, le débattement des outils et les ombres. Garder le suivi au doigt, la souris et les flèches existantes lorsque compatibles. Pouvoir se replacer sans effacer le champ.

**Recette.** Faire un demi-tour outil levé, revenir sur une zone labourée et comparer le sol. Quitter au milieu d’un rang et retrouver la bonne parcelle, la partie travaillée et une position de reprise praticable. Aucun changement de champ silencieux en fin d’étape.

### 4.5 Pré et étang · Observer les animaux

- **PR1 · Moutons.** Repérer ceux qui portent encore leur laine. Au printemps, guider un mouton à l’aire de tonte. Passer la tondeuse par zones sur la laine, ramasser les touffes et remplir les sacs. Ne jamais exiger de toucher les yeux, les pattes ou des contours minuscules.
- **PR2 · Entretien.** Remplir l’abreuvoir. Repérer une section de clôture à réparer, choisir la pièce de forme adaptée et l’emboîter. Les animaux attendent tranquillement pendant la réparation.
- **PR3 · Canards.** Repérer la famille, compter les canetons en les désignant une seule fois chacun, distribuer la nourriture prévue et observer leur déplacement. Préserver la berge accessible et les réactions à l’eau.
- **PR4 · Abri.** Ouvrir un passage et inviter les animaux à suivre le chemin. Les canetons rejoignent leur mère. Un animal momentanément caché peut être retrouvé avec l’aide.

**Recette.** Un mouton tondu ne retrouve pas sa laine à la prochaine entrée. Une tonte partielle reprend au même endroit dans la saison. Les canetons déjà comptés restent identifiables pendant qu’ils nagent.

### 4.6 Saisons et hiver · Préparer la suite

| Saison | Activités à mettre en valeur |
|---|---|
| Printemps | Préparer les bacs, semer le maïs, observer le blé vert, tondre et suivre les poussins. |
| Été | Moissonner le blé, arroser le maïs, rentrer le foin et organiser les sorties au pré. |
| Automne | Récolter le maïs et les citrouilles, préparer le blé, mettre de côté paille et provisions. |
| Hiver | Conserver le lavage des engins et le tri des graines. Proposer le choix de la brosse, le repérage de la boue restante, le tri par forme et le rangement des sachets pour le printemps. |

La page des saisons explique les changements en une phrase par étape, lisible à voix haute. Le passage reste volontaire et confirmé. Conserver les règles de culture existantes, le travail en retard et la reprise des missions. Une tâche saisonnière indisponible peut attendre ou être remplacée. Ne jamais forcer un changement de saison pour terminer une commande.

<a id="animations"></a>

## 5. Animations, cinématiques et son

### 5.1 Synchroniser l’image, la commande et la sauvegarde

L’enfant doit pouvoir prévoir où un objet va se retrouver. Séparer la prise en compte immédiate de sa demande, le geste visible et la confirmation de son résultat. S’appuyer sur les événements réels de la main et du décor. Une durée fixe ne suffit pas à décider qu’un dépôt a eu lieu.

| Moment | Exemple d’un œuf | Exemple du lait |
|---|---|---|
| Demande acceptée | L’œuf sélectionné est réservé et ne peut pas être pris deux fois. | L’anse réagit, le seau reste au sol jusqu’à la prise. |
| Contact | L’œuf quitte le nid et apparaît dans la main dans la même image. | La main se ferme et le seau quitte le sol. |
| Transport | La main tient l’œuf, le panier garde son contenu précédent. | Le seau reste droit jusqu’au-dessus du bidon. |
| Transfert | L’œuf rejoint une place libre au relâchement. Le son du dépôt accompagne ce contact. | L’inclinaison déclenche le filet et les niveaux évoluent ensemble. Le son suit l’écoulement. |
| Résultat | Le compteur des œufs rangés augmente. Le dernier dépôt autorise la félicitation. | Le filet cesse, le seau revient droit. La quantité réellement versée détermine le message. |
| Suite | La main libère la cible. La nouvelle consigne ou la découverte peut apparaître. | La nouvelle tâche devient visible lorsque le mouvement utile est terminé. |

**Entrées rapides.** Réserver chaque cible valide dès sa sélection. Conserver les gestes distincts dans l’ordre et fournir une réaction immédiate sur les cibles réservées. Une seconde pression sur un objet déjà en main ne crée aucune copie. Pour une série, rapprocher les trajets successifs et supprimer les retours inutiles à la position de repos. Maintenir une vitesse lisible même si plusieurs gestes attendent.

**Interruption.** En cas de retour à la ferme, de mise en veille ou de fermeture, conserver une situation cohérente. Un geste accepté et complet en mode assisté peut être finalisé une fois. Une manipulation manuelle inachevée retrouve son dernier état stable ou sa prise sauvegardée. Au retour, le bilan des produits doit être exact. Aucun ancien rappel d’animation ne modifie le nouvel écran.

### 5.2 Main et objets

- **Approche** — Suivre un arc court pour les gestes automatiques. Au doigt, garder le point de contact sous le doigt sans retard artificiel. Orienter le poignet avant la prise.
- **Prise** — Compléter les poses ouverte, poing, pince et doigt par des images intermédiaires de fermeture, une prise d’anse et une prise d’outil. Synchroniser les doigts avec l’objet pour les quatre avatars.
- **Poids** — Un œuf monte légèrement et suit une courbe courte. Un seau plein accélère doucement, reste plus bas et s’incline seulement au versement. Une brosse garde son contact avec le pelage.
- **Dépôt** — Donner une position stable aux objets déposés. Éviter les sauts de taille ou de couleur entre le modèle en main et celui du décor. La main s’ouvre puis se retire vers un bord proche si elle n’est plus utile.
- **Lisibilité** — Choisir un point de prise qui laisse visible le bec de l’arrosoir, l’œuf ou la zone nettoyée. Ne jamais couvrir durablement les consignes ni les commandes.

### 5.3 Vie des animaux

| Animal | Au repos | En réaction |
|---|---|---|
| Vache | Respiration discrète, clignements, oreilles et queue à intervalles variés. | Regarder le foin, avancer le museau, baisser la tête, mâcher puis la relever. Réagir doucement à la brosse. |
| Poules et poussins | Petits déplacements, tête en mouvement, rythmes décalés. | S’orienter, accélérer, ralentir, picorer au contact des grains. Montrer la descente du nid. |
| Moutons | Changements d’appui et mouvements de tête. | Suivre le passage ouvert, se stabiliser pour la tonte et repartir après le soin. |
| Canards | Glisse, légères oscillations et ondes qui s’atténuent. | Tourner progressivement, rejoindre les grains, suivre la mère et emprunter la berge sans bond. |

Préserver les appuis au sol, les ombres, l’ordre de profondeur et les raccords du corps. Éviter le retournement instantané d’une silhouette, le glissement des pattes et les doubles têtes produites par un fondu entre poses éloignées. Prévoir des poses intermédiaires calculées dans Blender.

**Étude facultative.** Tester sur la vache seule une animation articulée avec squelette. Comparer un rendu précalculé et, si compatible avec l’architecture déjà livrée, un rendu en temps réel. Décider selon la qualité, le chargement, la consommation de mémoire et la fluidité sur téléphone. Garder les décors précalculés et une solution légère. Toute nouvelle dépendance ou refonte du moteur relève d’une décision distincte.

### 5.4 Changements de lieu et petites cinématiques

**Exemple pour la grange.** Au choix du lieu, donner une réponse immédiate. La caméra se rapproche légèrement de la porte, les battants s’ouvrent, la lumière passe de l’extérieur à l’intérieur et la vue se stabilise à hauteur de la vache. Précharger le décor visé pendant l’approche. La première consigne arrive une fois les objets identifiables.

- Décliner l’entrée du poulailler avec la trappe, celle du hangar avec la porte et celle de la maison avec le seuil. Pour les champs, montrer le nom du champ et l’outil prêt à servir. Une annonce reste disponible après la transition.
- Viser à titre d’essai une transition habituelle de 0,4 à 0,8 seconde et une première entrée de 1 à 1,5 seconde. Donner accès à « Passer » pour toute scène narrative. Abréger les passages répétés. Éviter un écran vide si une ressource tarde.
- Conserver une commande de réduction des mouvements et respecter la préférence déjà gérée par le jeu. Dans ce cas, employer un raccord très court ou une coupe directe, sans déplacement de caméra. Garder tous les retours utiles et la même progression.
- Une cinématique passée ou interrompue conduit à la même situation jouable. Aucun achat, déblocage, changement de saison ni consommation supplémentaire ne résulte du passage.

### 5.5 Son et fluidité à vérifier

Réutiliser le travail sonore de Claude. Associer un bruit léger au bon instant pour la paille, le râteau, le seau, les gouttes, les roues et le moteur. Faire évoluer les sons continus avec l’action. Atténuer l’ambiance pendant une voix et arrêter les boucles en quittant le lieu. Préserver le bouton d’écoute même si les effets sont coupés. La lecture reste possible sans le son grâce au texte et aux indices.

**Cibles d’essai proposées, sans valeur de mesure acquise.** Rechercher une réaction visible en moins de 100 ms au toucher. Viser 60 images par seconde si l’appareil le permet et une cadence régulière d’au moins 30 sur le matériel le plus limité. Sur chaque appareil, observer pendant une même séquence de conduite, une série de dépôts et une scène avec animaux. Relever les pauses supérieures à 100 ms, les images manquantes et l’écart entre le contact et le son. Tester la première entrée puis le retour. Diminuer d’abord les particules, les ombres secondaires ou la résolution des effets si nécessaire. Conserver la réactivité des gestes et des contrôles.

<a id="stocks"></a>

## 6. Stocks, transports et récompenses

### 6.1 Rendre chaque récolte utile

| Production | Destination | Première utilisation jouable |
|---|---|---|
| Blé | Silo puis moulin | Farine pour le pain |
| Paille | Grange, étable ou poulailler | Regarnir les litières et les nids |
| Foin | Grange puis mangeoire | Nourrir les vaches |
| Maïs | Réserve d’aliments | Préparer une mesure pour les animaux concernés |
| Lait | Laiterie ou cuisine | Beurre et fromage |
| Œufs | Boîtes puis cuisine ou marché | Recettes et commandes |
| Laine | Sacs puis espace de transformation | Pelotes et vêtements du fermier |
| Légumes | Cagettes puis cuisine ou marché | Soupe et paniers variés |
| Litière récupérée et fumier | Composteur | Apporter du compost préparé au potager |

Les conversions sont des conventions de jeu, à distinguer des faits agricoles du carnet. Identifier la paille et le foin par des icônes et des noms distincts. Introduire les usages au fur et à mesure que les lieux correspondants deviennent jouables.

### 6.2 Premier circuit à livrer

**Du champ au nid.** Après la moisson du blé, choisir une botte, la charger et sélectionner le poulailler. À l’arrivée, la défaire pour obtenir de la paille et regarnir trois nids. Pour le prototype, une botte peut représenter trois portions. Après deux nids, la dernière portion reste dans la réserve. Le râtelier de foin ne change pas.

**Du grain au pain, à terme.** Semer le blé, récolter, transporter les grains, les apporter au moulin, récupérer la farine, préparer la pâte, la façonner puis enfourner le pain. Permettre l’arrêt entre deux opérations. La cuisson se termine à l’initiative de l’enfant, sans risque de brûler le pain.

### 6.3 Règles des ressources

- Afficher les quantités avec image et mot. Montrer où trouver un produit manquant. Éviter un inventaire permanent sur la vue de ferme. Donner un accès simple à la réserve depuis la maison et les lieux concernés.
- Une unité se trouve à une seule place à un instant donné, y compris dans la main, la brouette, la remorque, un panier de commande ou le stock. Transférer ensemble le retrait et l’ajout. Une double validation ne produit jamais de quantité négative ou de doublon.
- Une **réserve de secours** fournit la quantité nécessaire à l’activité choisie. Elle reste disponible dans tous les modes, sans attente ni pénalité. Elle ne crédite aucune récompense de récolte à elle seule.
- Une transformation montre le produit attendu avant confirmation. En quittant une préparation inachevée, conserver les ingrédients déjà placés ou les rendre disponibles. Les produits et la progression survivent au changement de saison.
- Distinguer les **paniers de récompense** déjà prévus par Claude, les **contenants physiques** et les **commandes**. Utiliser des appellations ou pictogrammes différents. Préserver tous les déblocages existants. Un déplacement entre deux lieux ne compte pas comme nouvelle récolte.

### 6.4 Transport et personnalisation

Proposer d’abord une destination illustrée et une livraison courte. Ajouter ensuite des trajets jouables du champ au silo, de la grange à l’étable et du potager au marché. Montrer le contenu de la remorque, les panneaux de direction et un repère de déchargement. L’enfant peut demander « Accompagne-moi » ou terminer le trajet automatiquement. Un détour ne casse ni le matériel ni la cargaison.

Conserver le choix des récompenses dans la maison. Prévoir fleurs, nichoir, girouette et guirlande, puis arrosoir plus grand, charrue plus large, nouvelle couleur de tracteur et variantes de remorque. Maintenir fraises, radis, petits pois, tournesols, oies, lapins, chèvre et poney comme pistes du plan. Ajouter chapeaux, tenues et vêtements issus de la laine. L’outil de base nécessaire à une mission reste disponible, même quand sa version améliorée est à débloquer.

<a id="missions"></a>

## 7. Missions et apprentissages

### 7.1 Tableau de la ferme

Installer un tableau en bois près de la maison, repris dans la maison si l’écran est étroit. Proposer au départ deux ou trois missions compatibles avec la saison, les lieux ouverts et les ressources disponibles ou accessibles. L’enfant choisit librement, ignore le tableau ou reprend sa mission. Limiter l’affichage en atelier à un rappel facultatif avec icône et quantité.

Une fiche présente une phrase courte, un bouton d’écoute et les objets à rassembler. L’enfant peut consulter les étapes, modifier le contenu du panier, mettre la mission de côté et changer d’activité. La remise montre le résultat et demande une action claire. Une mission suspendue conserve ses produits. Une commande abandonnée les restitue. Renouveler les propositions par choix de l’enfant ou changement de saison, sans effacer une mission commencée.

### 7.2 Premier catalogue proposé

| Consigne destinée à l’enfant | Raisonnement | Critère de réussite |
|---|---|---|
| « Prépare 3 carottes, 2 tomates et 4 œufs. » | Lire, compter et visiter plusieurs lieux. | Le panier contient exactement les quantités indiquées. Tout surplus peut retourner à la réserve. |
| « Prépare de la paille pour les trois nids. » | Anticiper et répartir. | Chaque nid reçoit une portion. Les éventuels restes sont disponibles. |
| « Trouve les deux animaux qui ont soif. » | Observer plusieurs indices. | Proposer la mission seulement si deux besoins sont réellement présents et accessibles. Les deux abreuvoirs sont remplis. |
| « Prépare ce champ pour semer du maïs. » | Lire le sol et choisir l’outil. | La parcelle nommée est prête à être semée à la bonne saison. |
| « Range 12 œufs dans deux boîtes. » | Grouper et compter. | Deux boîtes de six, sans œuf crédité deux fois. |
| « Prépare une soupe avec trois légumes différents. » | Classer et composer. | Trois variétés distinctes arrivent en cuisine. Toute combinaison autorisée convient. |
| « Prépare la ferme pour l’hiver. » | Organiser plusieurs tâches. | Les trois objectifs illustrés de la fiche sont remplis, par exemple rentrer le foin, stocker la paille et ranger les graines. Aucun changement automatique de saison. |

Pour les commandes qui nécessitent un nouveau bâtiment, attendre son intégration ou utiliser une destination existante explicitement illustrée. Dans le prototype, commencer par le panier de légumes et d’œufs, la paille et les boîtes.

### 7.3 Découvertes et carnet

Conserver la découverte après chaque atelier, avec alternance de devinettes à trois réponses et de faits expliqués. Préparer environ douze découvertes sourcées par nouvel atelier. Vérifier les faits avant publication, conserver les références dans les données et le bouton d’écoute dans le carnet. Ne pas répéter une entrée avant épuisement de la série. Garder les découvertes de saison existantes.

Après une réponse inexacte, donner une explication courte et permettre de poursuivre sans perte. Les questions de manipulation, comme « Sur 9 œufs, combien entrent dans cette boîte de 6 ? », peuvent être résolues avec les objets de la scène. Ne pas imposer une deuxième devinette si une commande se termine avec un atelier.

<a id="extensions"></a>

## 8. Extensions et nouveaux lieux

**Horizon ultérieur.** Stabiliser d’abord les cinq ateliers. Pour chaque lieu, commencer par une petite scène ayant une entrée et un résultat réutilisé ailleurs. Préserver la lisibilité de la vue principale en regroupant les nouveaux accès au besoin.

| Lieu | Premier parcours proposé | Résultat et vérification |
|---|---|---|
| Atelier mécanique | Repérer une roue à changer, choisir les outils illustrés, retirer et remettre les pièces dans l’ordre. | Engin prêt et personnalisable. Aucun incident n’immobilise définitivement un véhicule. |
| Hangar | Trouver un outil, aligner le tracteur, atteler, charger puis ranger à l’emplacement illustré. | L’attelage choisi est celui retrouvé dans le champ. |
| Moulin | Verser le blé, actionner le moulin, recueillir et ensacher la farine. | Un même sac de blé ne peut être transformé deux fois. |
| Fromagerie | Choisir le lait, suivre une transformation illustrée en beurre ou fromage et mouler le produit. | Le produit rejoint la cuisine ou le marché. Adapter les étapes et vérifier les explications avant publication. |
| Cuisine | Choisir une recette, réunir les ingrédients, mélanger, façonner et terminer la cuisson à son rythme. | Pain ou soupe utilisable dans une commande. Les ingrédients déjà apportés sont conservés. |
| Marché | Lire une commande, compter, préparer puis remettre le panier. | Découverte des échanges, sans dette ni achat réel. Le produit livré est retiré une fois. |
| Verger | Planter un arbre, l’entretenir, reconnaître les fruits mûrs et presser le jus. | Jus disponible en cuisine. L’arbre évolue avec les saisons choisies. |
| Rucher | Observer les abeilles et les fleurs, suivre les étapes illustrées de production du miel. | Miel et découverte vérifiée dans le carnet. |
| Serre | Choisir les graines, semer en godets, arroser puis repiquer au printemps. | Les plants préparés rejoignent le bon bac sans doublon. |

<a id="technique"></a>

## 9. Intégration, sauvegarde et confidentialité

### 9.1 Repères pour Claude Code

Vérifier les noms et responsabilités après réception de la version ajustée. Le tableau décrit les fichiers de la base examinée.

| Zone | Points à préserver ou à étendre |
|---|---|
| `js/atelier.js` | Centraliser les prises, la démonstration et la succession des gestes autour de `main.faire()`, `main.montrer()`, `main.suivre()` et `main.lacher()`. Réutiliser `frotter()` pour la couverture des surfaces. |
| `js/interface.js`, `js/voix.js`, `css/jeu.css` | Construire les écrans avec `h()`. Partager les boutons, icônes, indications visuelles, voix et règles de réduction des mouvements. |
| `js/jeu.js`, `js/donnees.js` | Accès aux lieux, maison, mode de la ferme, missions, noms et résumés cohérents avec la destination. |
| `js/etable.js`, `js/pre.js`, `js/poulailler.js` | Besoins persistants, comportements, états visibles, cibles réservées et étapes de soin. |
| `js/potager.js`, `js/champs.js`, `js/hiver.js`, `js/saisons.js` | Couverture locale, état des plants, ordre des parcelles, météo visuelle et activités compatibles avec la saison. Préserver les améliorations de conduite déjà intégrées. |
| `js/sauvegarde.js` | Version du format, relecture des anciennes fermes, progression, ressources et missions. Garder les décisions saisonnières centralisées dans `changerSaison()` et `apresTravail()` et le calendrier des semis dans `SEMIS`. |
| `js/decouvertes.js` | Séries, références, carnet, historique des entrées vues et lecture vocale. Pour un nouvel atelier, prévoir aussi `ecran(jeu)`, `resume(état)` et les deux enregistrements dans `ATELIERS`. |
| `outils/blender/` et ressources générées | Modifier la scène source puis recalculer les images et les coordonnées dépendantes. Préserver les scripts de génération et les modèles d’origine. |

### 9.2 Contraintes de réalisation

- HTML, CSS et JavaScript sans bibliothèque selon les règles actuelles. Conserver les scripts classiques, l’ouverture directe de `index.html` sur PC, les effets 2D et l’absence de chargement local par `fetch`. Tester le parcours local indépendamment de la version installable.
- Garder le dimensionnement `calc(var(--u) * n)` sur la référence 1280 × 720, les décors 4:3 de 1600 × 1200 et les éléments essentiels dans la bande centrale. Sur téléphone, réduire le nombre d’outils présentés simultanément.
- Boutons d’au moins 60 px associant texte et icône. Consignes d’une phrase et d’au moins 24 px sur tablette. Toute consigne et devinette dispose de son bouton d’écoute en français. Préserver les commandes à la souris et les accès clavier déjà présents.
- Une zone active à la fois. Préparer les ressources utiles à la prochaine action. Arrêter les animations, écouteurs, sons, lectures et minuteries de l’ancienne scène en la quittant. Éviter les appels tardifs après changement de ferme.
- Si l’on recalcule les animaux, régénérer les morceaux liés au décor. Ne pas éditer à la main `js/morceaux.js` ou `js/morceaux-saisons.js`. Vérifier les grilles de brossage et les points de prise, les positions des bacs, de la gamelle et du panier. Pour les champs, rapprocher la caméra et les outils du rendu réellement livré, en préservant l’occlusion des cultures.
- Les noms et les données de partie restent sur l’appareil. Insérer les noms comme texte simple, y compris les noms importés et les phrases à trous telles que `{marguerite}`. Aucun envoi de données personnelles ni de mesure d’usage. Conserver les sources pédagogiques localement.

### 9.3 Données à prévoir, selon les lots retenus

| Domaine | État durable à retrouver | Ce qui peut être reconstruit |
|---|---|---|
| Préférences | Mode par ferme, réglages d’aide, de son et de mouvement | Temps d’inactivité, indice actuellement affiché |
| Animaux et récoltes | Besoins, cycle de soins, œufs restants, emplacement des animaux, produits collectés | Respiration, clignements, trajectoires décoratives |
| Terrain | Parcelle active, culture, trace du travail, état des bacs, humidité et maturité des plants | Particules, projections, ombres dynamiques |
| Stocks | Quantité par lieu, chargement, boîtes, préparations et transferts validés | Position exacte de la main sur chaque image |
| Missions et récompenses | Identifiant stable, état, contenu mis de côté, remise validée, déblocages | Ordre visuel et ouverture du tableau |

Lire le numéro réellement livré avant toute évolution. Augmenter `VERSION` si le format change. Reprendre les sauvegardes antérieures, y compris une v6, sans écraser un format plus récent. Préserver les trois emplacements, l’avatar, les noms, la saison, les travaux partiels, les récoltes, le carnet et les récompenses. Introduire les nouveaux champs avec des valeurs cohérentes. Une ancienne récolte déjà récompensée ne doit pas être payée à nouveau.

Le fichier de secours du parent inclut tout nouvel état durable. Vérifier un aller-retour export/import dans un environnement isolé. Avant un changement d’adresse ou de mode de lancement, tester la reprise avec un fichier de secours. Ne pas supposer qu’une partie locale est automatiquement disponible sur la page hébergée. Ne jamais utiliser la sauvegarde réelle de l’enfant comme donnée d’essai.

<a id="recette"></a>

## 10. Recette et passage de relais

### 10.1 Couverture attendue par version jouable

Lancer `node --test` sur la version réellement livrée, puis les essais du lot. Ajouter des tests de logique pour les transferts, les modes, l’ordre des tâches, les migrations, les erreurs de saisie et les changements de saison. Les essais suivants restent à effectuer sur les améliorations. Le tableau est une grille de contrôle vierge.

| Référence | Parcours à exécuter | Résultat attendu |
|---|---|---|
| R01 | Ouvrir le fichier local, créer une ferme de test, personnaliser les noms, fermer et reprendre. | Aucun serveur nécessaire sur PC. Noms exacts, texte simple, trois fermes indépendantes. |
| R02 | Lire une consigne puis attendre, demander une démonstration et l’interrompre. | Respect du mode, aucune action de jeu faite par la démonstration, geste de l’enfant immédiatement repris. |
| R03 | Passer d’Apprenti à Fermier puis Expert pendant une activité. | Même état de ferme, aide différente, commandes accessibles. |
| R04 | Récolter au même emplacement puis arroser un seul rang. | En Fermier, aucun prélèvement à distance et humidité limitée au trajet. |
| R05 | Ramasser les six œufs rapidement, toucher deux fois le même œuf, ranger puis quitter. | Aucun doublon, résultat visible avant l’annonce, panier exact au retour. |
| R06 | Donner trois brassées rapidement, nourrir, aller au pré et revenir. | Eau proposée après le dernier dépôt, satiété conservée. |
| R07 | Traire, incliner le seau, interrompre au milieu et reprendre. | Contact, jet, son et jauges cohérents. Quantité totale conservée. |
| R08 | Brosser et tondre à moitié, quitter puis continuer. | Zones nettoyées conservées, laine récupérée une seule fois. |
| R09 | Ouvrir le champ annoncé, tourner outil relevé, reprendre le rang et revenir plus tard. | Bonne parcelle, trace correcte, aucune terre travaillée par l’outil levé. |
| R10 | Transférer une botte, remplir deux nids, fermer, terminer le troisième. | Stock et contenu des nids exacts. Aucune récompense de récolte en double. |
| R11 | Vider la réserve de test et commencer un soin. | Dépannage accessible, aucun blocage ni perte. |
| R12 | Préparer une commande, modifier une quantité, suspendre, reprendre et confirmer deux fois. | Contenu exact, une seule remise, une seule récompense éventuelle. |
| R13 | Enchaîner quatre saisons avec un travail inachevé et une mission active. | Changements uniquement sur demande, reprise possible, hiver jouable, aucune production effacée. |
| R14 | Passer les transitions et quitter pendant une animation, puis changer de ferme. | Aucun son résiduel, écran fantôme, geste reporté sur une autre ferme ou doublon. |
| R15 | Épuiser une série de découvertes, relire et écouter le carnet, essayer sans voix française. | Pas de répétition prématurée. Affichage exploitable sans voix. |
| R16 | Importer des fermes de versions antérieures, exporter puis réimporter dans un autre profil de test. | Données essentielles identiques, anciens déblocages et travaux conservés. |
| R17 | Tester les gestes aux bords de l’écran, le passage en arrière-plan, les mouvements réduits et les sons coupés. | Toutes les actions essentielles restent disponibles, aucun objet coincé. |
| R18 | Lancer depuis l’écran d’accueil sur appareil réel, sortir par le geste système, rouvrir puis essayer hors connexion après installation. | État de partie conservé. Signaler les limites réelles sur chaque appareil et chaque mode de lancement. |
| R19 | Comparer conduite, dépôts et animaux au premier chargement et après plusieurs allers-retours. | Relevé des pauses, de la réactivité et des superpositions. Pas de ralentissement progressif perceptible. |
| R20 | Toucher puis déplacer un objet, le reposer, essayer une mauvaise destination et recommencer en deux touches. | Même objectif réalisable sans glisser, aide compréhensible et aucun produit perdu. |

### 10.2 Supports et compte rendu

| Support | Format de référence | Points de vigilance |
|---|---|---|
| PC | 1440 × 810 | Ouverture par double-clic, souris, clavier, précision des outils, export et import. |
| iPad paysage | 1024 × 768 | Lisibilité, grandes cibles, prise au doigt, gestes lents et rapides, fluidité et son. |
| iPhone paysage | 844 × 390 | Recadrage, bords et gestes système, accès aux outils, doigt qui masque la cible, reprise après sortie. |

Séparer les résultats du navigateur simulé de ceux obtenus sur iPhone et iPad physiques. Pour chaque essai, noter la version, le support, le mode de jeu, les gestes, le résultat observé et le résultat attendu. Utiliser les mentions « réussi », « à corriger », « non testé » ou « hors du lot ». Une validation sur écran simulé ne suffit pas à conclure sur la fluidité réelle, la voix, le plein écran ou l’installation.

### 10.3 Essai avec l’enfant

Proposer d’abord « Prépare un panier pour le goûter » avec une fiche illustrée réalisable dans la version du moment. Puis laisser l’enfant choisir librement une activité. Observer s’il repère le bon lieu, choisit un outil, comprend l’effet de son geste et retrouve une tâche interrompue. Le laisser demander une aide avant de lui montrer la solution.

Recueillir quelques phrases de l’enfant avec des questions simples. « Qu’as-tu envie de faire maintenant ? » · « Comment sais-tu que c’est prêt ? » · « Qu’est-ce que tu voudrais faire toi-même ? » Si l’enfant connaît la réponse mais lutte avec le doigt, agrandir la cible. S’il réussit sans regarder la scène, enrichir le choix. S’il attend souvent la fin de la main, raccourcir les mouvements superflus.

### 10.4 Points à faire arbitrer par Julien après l’essai

1. Conserver Fermier comme mode conseillé pour l’enfant ou ajuster le niveau et les délais d’aide.
2. Choisir le rythme de renouvellement des besoins si la solution livrée par Claude demande encore un réglage.
3. Valider le premier circuit de production et le degré de gestion des stocks souhaité.
4. Choisir entre l’amélioration des poses précalculées et une animation articulée plus ambitieuse après comparaison sur appareil.
5. Choisir le premier nouveau lieu et, séparément, la solution d’hébergement pour l’installation.

### 10.5 Fiche de transmission pour la revue suivante

À compléter dans les notes de livraison de la version concernée.

- Version, emplacement de la copie de référence et accès d’essai éventuel.
- Travaux de la capture terminés, modifiés ou reportés.
- Lots et références de recette couverts, résultats automatisés et essais sur appareils.
- Changements de sauvegarde et versions effectivement relues.
- Écarts connus, séquences pour les reproduire et décisions restant à prendre.
- Modules libérés par Claude pour la revue de Codex.

**Priorité de la revue suivante** — Rejouer R04 à R09 sur la version de Claude, comparer l’aide et le rythme des gestes avec la base décrite en section 1, puis vérifier les sauvegardes et les supports réellement disponibles. Toute retouche du jeu relève d’une intervention ultérieure convenue avec Julien.
