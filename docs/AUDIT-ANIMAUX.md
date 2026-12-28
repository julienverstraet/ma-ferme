# Ma ferme · Audit des animations animales

[Essai interactif](ESSAI-ANIMAUX.html) · [Planche des cartes](PLANCHE-CARTES.html#ateliers)

## Deuxième passe intégrée en local

- Dans « Le chien de berger », chaque diagonale du trot alterne entre appui et retour. La distance parcourue après les contraintes de déplacement commande la phase dans `js/troupeau.js`. Le rendu de `js/chien.js` et de `js/engins3d.js` fléchit les pattes directement sur le maillage, ombres comprises. Un virage serré peut encore produire un léger glissement latéral. Sans WebGL, le dessin simplifié est conservé.
- Dans la ferme, le chat adapte la durée de son cycle de marche à la distance et à la perspective. La pause de la promenade suspend aussi le mouvement des pattes.
- Dans les soins du chat et du chien, une touche lance un échange. L’animal s’incline et avance la patte. La pelote roule et le ballon rebondit. Le moteur de `js/parcours.js` attend la fin des renvois avant la consigne suivante.
- À l’étable, la flexion du cou se répartit sur l’épaule, avec une correction de largeur et une avancée du museau. Pour partir au pré, les quatre sabots se soulèvent successivement avant le fondu. Le trajet reste court pour éviter les seaux.

Les images et maillages sont inchangés. Les 100 tests actifs passent, dont quatre contrôles des appuis et du cou. Vérifications dans Brave avec une ferme temporaire, dont les trois touches rapides, le mouvement réduit, la sortie puis la réouverture de l’étable, le chat en promenade et « Rassemble » sur trois formats. Les trois échecs des archives persistent avec le lancement global. Les essais suivants décrivent la première passe.

## Ce qui a changé dans le jeu local

- La tête et le cou démarraient immédiatement à leur vitesse maximale quand la cible changeait. Dans `js/marionnettes.js`, `articuler` conserve désormais la vitesse de chaque os entre deux images. Le changement de direction s’amortit, même si une caresse interrompt le repas.
- Dans `js/etable.js`, la mâchoire était activée par un seuil temporel et pouvait bouger dès la première poignée de foin. Désormais, elle démarre progressivement quand la vache baisse la tête pour manger. Le mouvement se calme pendant une caresse. Le seuil dépend de l’angle du cou, sans détection physique du foin.
- Dans `js/parcours.js`, la tête et le cou des animaux articulés suivent le même principe. L’amplitude des bouchées tient compte de l’inclinaison propre à chaque espèce. Les oreilles reviennent progressivement au repos. Les oscillations utilisent le temps écoulé dans l’atelier, limité par image, pour éviter de sauter plusieurs secondes au retour d’un onglet masqué.
- Dans `js/pre.js`, le cou des moutons se stabilise plus vite pour la tonte que pour le pâturage. Les déplacements des canards, des poules et du chat dans la ferme restent inchangés.

Aucun nouvel élément graphique chargé par le jeu pour ces mouvements. Les positions, masques, étapes et sauvegardes sont conservés. Le mode de mouvement réduit est respecté pour les oscillations. Sans WebGL, le rendu de secours reste fixe.

## Essais et limites

Profil temporaire de Brave, sur une ferme fictive. Onze écrans ouverts lors du diagnostic. Après modification, contrôle des articulations de la vache, du poney, de la chèvre, des lapins, des oies, du chat et du chien avant et après une caresse. Pré ouvert avec la tonte sélectionnée. L’écran des petits a été vu sans petit présent. Les essais ne couvrent pas tous les ateliers de bout en bout.

Formats simulés du jeu de 1440 × 810, 1024 × 768 et 844 × 390. Essai séparé également en 568 × 320. Les 96 tests actifs passent, dont trois nouveaux dans `tests/gestes-animaux.test.js`. Le test de convergence compare une pose à 20, 30, 60 et 120 pas par seconde. Il ne mesure pas les performances d’un appareil. Le lancement global inclut trois échecs de copies archivées sous `outils/versions/`.

## À faire en priorité

1. **Contact avec la mangeoire.** Le museau de la vache arrive au bord du foin. La démo rapproche les animaux pour étudier le contact. Déplacer la vache entière peut faire chevaucher une patte et le bidon. Dans le jeu, ajuster d’abord le bord du foin ou la portée du cou. Revérifier la zone de caresse et le brossage avant de changer les poses.
2. **Sortie au pré.** Dans `Marionnettes.sortir`, le fondu porte sur toute la toile, ombre comprise. Préférer une transition vers le pré quand l’enfant l’ouvre, avec une pose d’arrivée. Une marche complète demanderait des pattes articulées ou des poses de marche supplémentaires.
3. **Petits et compagnons.** Rejouer une naissance, la croissance et les soins avec un petit présent. Vérifier la reprise de la marche du chat après une caresse sur son trajet. Contrôler le son et les gestes sur iPad et iPhone physiques.
4. **Rendu.** Mesurer les temps d’image sur appareil avant d’optimiser. Le rendu WebGL renvoie les indices du maillage à chaque image alors qu’ils sont constants. Une mise en mémoire par grille est une piste si les mesures montrent un ralentissement.

La démonstration isolée reprend les images et les os du jeu. Elle simplifie le décor et les commandes et propose un cadrage différent. Elle n’écrit aucune sauvegarde.
