# Animations animales — reprise par Claude

Version locale du 28 décembre 2026. Aucune publication, aucune migration de sauvegarde. Aucun nouveau média, script externe ou paquet. Cette note actualise les passages sur les compagnons de l’audit précédent.

## Ce qui est en place

- `js/marionnettes.js` partage les réactions spontanées, le suivi vertical du doigt, les clignements sur les yeux repérés, les réactions au toucher et à la brosse, les déplacements avec ombre, les ondes et les zooms. Les indices WebGL sont réutilisés par grille. La résolution baisse après des images lentes sur les écrans à haute densité.
- `js/parcours.js` gère les réactions propres aux espèces, les repas, les échanges de jouets et le repos du petit. Une touche suffit toujours. Le glissement modifie la portée et la hauteur dans une zone limitée. Le chien rapporte le ballon au museau. Le chat bondit vers la pelote et la repousse. La file attend le dernier retour avant de changer la consigne.
- `js/etable.js` ajoute la rumination, le tassement du foin, les ondes, la réaction au brossage et un rapprochement au repas. Préserver la correction du cou. Les jets, la mousse et le remplissage existaient déjà.
- `js/pre.js` ajoute une courte entrée des moutons, la secousse après tonte et le balancement des canards. `js/poulailler.js` anime une aile à partir de la pose debout. La chute de laine et les rides du bassin existaient déjà.
- `js/atelier.js` et `js/petits.js` complètent le niveau du biberon, le portrait de naissance avec la mère et les réactions du petit dans l’atelier parental. Sa cible suit ses déplacements. La croissance garde les trois tailles saisonnières actuelles.

## À reprendre dans cet ordre

1. Rejouer le repas du chat et du chien avec plusieurs robes. Le tronc pivote autour du bassin dans `vivre`. La silhouette reste comprimée par endroits, surtout aux pattes avant et à la queue du chat. Vérifier la jonction au bol blanc et la transition repas → jeu → caresse. La nourriture diminue visuellement sans modifier la réserve.
2. Pour une vraie course et des demi-tours, prévoir une pose debout de profil et des appuis indépendants. Les déplacements actuels sont de courts bonds issus de la pose assise. La toilette du chat, le pétrissage, le halètement et le lissage des plumes restent à détailler. Le regard suit principalement la hauteur. Pas de cochon jouable trouvé.
3. Perfectionner l’approche et le contact avec la mère. Le petit imite localement l’adulte près de sa place. Il ne le suit pas encore dans tout le décor. Contrôler les barrières et le poussin. Pour les autres espèces, vérifier les contacts avec l’eau et le fourrage, les paupières selon la robe et la continuité du niveau du biberon après avoir reposé l’objet.
4. Tester sur vrais iPhone et iPad, avec et sans réduction des animations. Vérifier aussi la perte WebGL, le retour après interruption et les scènes de naissance complètes. Ne pas modifier à la main les fichiers générés. Avant publication autorisée, régénérer la liste hors connexion selon AGENTS.md.

## Vérifications faites

Brave, profil temporaire et ferme fictive. Écrans simulés de 1440 × 810, 1024 × 768, 844 × 390, 740 × 340 et 568 × 320. Essais du lancer tactile du chien puis deux touches rapides avec validation des trois échanges, du chat en mouvement réduit, des bols, du veau avec trois prises et repos, et de la carte de naissance appelée isolément. Ces essais ne couvrent pas toutes les espèces dans chaque format. Les intervalles médians entre rappels du navigateur étaient proches de 7 ms sur 40 images par scène testée sur PC. Ce relevé ne mesure pas le rendu sur téléphone.

`node --test "tests/*.test.js"` réussit les 103 tests actifs, dont trois nouveaux dans `tests/appuis.test.js`. Le lancement global inclut les trois échecs déjà présents dans les copies archivées sous `outils/versions`.
