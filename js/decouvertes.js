/* Découvertes : une petite chose vraie après chaque atelier, en devinette ou en « Le savais-tu ? ».
   Chaque fait est vérifié : « source » donne la page lue. Ne pas changer un « id » : il est dans les sauvegardes.
   Dans « reponses », la première est la bonne ; le jeu les mélange. */
(function () {
  'use strict';
  const { h, trace, icone, bouton, ecouter } = window.Interface;

  const VETAGRO = 'https://chaire-bea.vetagro-sup.fr/wp-content/uploads/2025/06/25-06-Une-poule-pond-elle-un-oeuf-par-jour.pdf';
  const ECOLOTHEQUE = 'https://old-ecolotheque.montpellier3m.fr/sites/ecolotheque/files/Naissance%20d%27un%20poussin.pdf';
  const OSAV = 'https://www.blv.admin.ch/blv/fr/home/tiere/tierschutz/heim-und-wildtierhaltung/huehner.html';

  const SERIES = {
    poulailler: {
      nom: 'Poulailler', icone: 'poule',
      liste: [
        { id: 'un-jour', question: 'Combien de temps faut-il à une poule pour fabriquer un œuf ?', reponses: [['Environ un jour', 'soleil'], ['Une heure', 'heure'], ['Un mois', 'mois']],
          texte: 'Il faut environ un jour à une poule pour fabriquer un œuf. La coquille se forme en dernier.', source: VETAGRO },
        { id: 'retourne', texte: 'La poule qui couve retourne ses œufs régulièrement. Ainsi, le bébé ne colle pas à la coquille.', source: ECOLOTHEQUE },
        { id: 'couleur', question: 'Pourquoi certains œufs sont-ils blancs et d’autres bruns ?', reponses: [['Cela dépend de la poule', 'poule.png'], ['Cela dépend de la météo', 'soleil'], ['Cela dépend du nid', 'foin.png']],
          texte: 'Chaque famille de poules a sa couleur d’œuf. Un œuf brun nourrit aussi bien qu’un œuf blanc.', source: 'https://www.futura-sciences.com/sante/questions-reponses/alimentation-oeufs-blancs-bruns-ce-detail-genetique-presque-personne-ne-connait-k2m6-24289/' },
        { id: 'diamant', texte: 'Pour sortir de l’œuf, le poussin a une petite pointe dure sur le bec. On l’appelle le diamant.', source: ECOLOTHEQUE },
        { id: 'cailloux', question: 'La poule n’a pas de dents. Qu’est-ce qui l’aide à écraser ses graines ?', reponses: [['De petits cailloux', 'cailloux'], ['De l’eau chaude', 'goutte'], ['La lumière du soleil', 'soleil']],
          texte: 'Comme d’autres oiseaux, la poule avale de petits cailloux. Dans son ventre, ils écrasent les graines à la place des dents.', source: 'https://www.futura-sciences.com/planete/questions-reponses/zoologie-oiseaux-mangent-cailloux-5970/' },
        { id: 'poussiere', texte: 'La poule adore prendre des bains de poussière. Il lui faut un coin de sable ou de terre sèche.', source: OSAV },
        { id: 'trois-semaines', question: 'Combien de temps la poule couve-t-elle ses œufs avant de voir ses poussins ?', reponses: [['Trois semaines', 'mois'], ['Un jour', 'soleil'], ['Une heure', 'heure']],
          texte: 'La poule garde ses œufs au chaud pendant trois semaines. Cela fait vingt et un jours !', source: ECOLOTHEQUE },
        { id: 'mue', texte: 'En automne ou en hiver, la poule perd ses vieilles plumes et de nouvelles poussent. Cela s’appelle la mue.', source: 'https://orgprints.org/id/eprint/38233/10/1067-la-mue.pdf' },
        { id: 'perchoir', question: 'Où la poule aime-t-elle dormir ?', reponses: [['Perchée en hauteur', 'perchoir'], ['Au bord de l’eau', 'goutte'], ['Sous la terre', 'terre']],
          texte: 'La nuit, la poule aime dormir en hauteur, sur un perchoir.', source: 'https://www.blv.admin.ch/dam/fr/sd-web/S9x2vGNUOzaN/fachinformation-10.4-hobbyhaltung-huehnern-fr.pdf' },
        { id: 'coq', texte: 'Une poule pond des œufs même sans coq. Mais sans coq, il n’y aura pas de poussin.', source: 'https://www.lacompagniedesanimaux.com/conseil-veterinaire/ma-poule-a-fait-un-oeuf-aurons-nous-un-poussin.html' },
        { id: 'hiver', question: 'Pourquoi la poule pond-elle moins en hiver ?', reponses: [['Les jours sont courts', 'lune'], ['Elle part en voyage', 'route'], ['Elle dort tout l’hiver', 'perchoir']],
          texte: 'La poule a besoin de beaucoup de lumière pour pondre. En hiver, les jours sont courts, alors elle pond moins.', source: VETAGRO },
        { id: 'journee', question: 'Que fait la poule presque toute la journée ?', reponses: [['Elle cherche à manger', 'grain.png'], ['Elle dort', 'lune'], ['Elle prend un bain d’eau', 'goutte']],
          texte: 'La poule passe presque toute la journée à chercher sa nourriture. Elle gratte le sol et picore.', source: OSAV },
      ],
    },
    potager: {
      nom: 'Potager', icone: 'carotte',
      liste: [
        { id: 'racine', question: 'Quelle partie de la carotte mange-t-on ?', reponses: [['La racine', 'racine'], ['La fleur', 'fleur'], ['La graine', 'grain.png']],
          texte: 'La carotte orange est une racine. Elle grossit cachée sous la terre.', source: 'https://www.futura-sciences.com/planete/definitions/botanique-carotte-7429/' },
        { id: 'tomate', texte: 'La tomate est un fruit ! On le sait car elle porte des graines à l’intérieur.', source: 'https://fr.vikidia.org/wiki/Tomate' },
        { id: 'eau', question: 'Qu’y a-t-il surtout dans une salade ?', reponses: [['De l’eau', 'goutte'], ['Du sucre', 'cailloux'], ['De la terre', 'terre']],
          texte: 'La salade est presque entièrement faite d’eau. C’est pour cela qu’elle croque !', source: 'https://www.lanutrition.fr/laitue-tout-savoir-sur-cette-salade-et-ses-atouts-sante' },
        { id: 'vers', texte: 'Les vers de terre aident le jardinier. Leurs galeries laissent passer l’air et l’eau dans la terre.', source: 'https://www.futura-sciences.com/maison/actualites/jardinage-jardin-porte-bien-il-faut-nourrir-preserver-ces-travailleurs-sol-113276/' },
        { id: 'violette', question: 'De quelle couleur étaient beaucoup de carottes, il y a très longtemps ?', reponses: [['Violettes', 'racine'], ['Bleues', 'goutte'], ['Orange', 'carotte.png']],
          texte: 'Il y a très longtemps, beaucoup de carottes étaient violettes ou jaunes. Les carottes orange sont venues plus tard.', source: 'https://www.academie-agriculture.fr/sites/default/files/publications/encyclopedie/la_carotte_cultivee.pdf' },
        { id: 'abeille', texte: 'Pour faire une citrouille, il faut un coup de main des abeilles et des bourdons. Ils portent le pollen d’une fleur à l’autre.', source: 'https://www.jardiner-malin.fr/fiche/pollinisation-manuelle-courge.html' },
        { id: 'germer', question: 'De quoi une graine a-t-elle besoin pour se réveiller ?', reponses: [['D’eau et d’air', 'goutte'], ['De musique', 'son'], ['De lumière', 'soleil']],
          texte: 'Une graine a besoin d’eau et d’air pour germer. Elle peut même le faire dans le noir.', source: 'https://fondation-lamap.org/sites/default/files/sequence_pdf/2-de-quoi-a-besoin-une-graine-pour-germer.pdf' },
        { id: 'geante', texte: 'La plus lourde citrouille du monde pesait plus de mille quatre cents kilos !', source: 'https://www.guinnessworldrecords.com/world-records/heaviest-pumpkin' },
        { id: 'popcorn', question: 'Pourquoi le maïs à pop-corn éclate-t-il ?', reponses: [['À cause de l’eau', 'goutte'], ['À cause du sel', 'cailloux'], ['À cause du bruit', 'son']],
          texte: 'Il y a un peu d’eau dans le grain de maïs. Quand on le chauffe, elle devient de la vapeur, et pop, le grain éclate !', source: 'https://fr.vikidia.org/wiki/Pop-corn' },
        { id: 'coccinelle', texte: 'La coccinelle est l’amie du jardinier. Elle peut manger jusqu’à cent pucerons par jour.', source: 'https://espace-sciences.org/juniors/animaux/le-bebe-coccinelle-devore-les-pucerons' },
        { id: 'soir', question: 'En été, quand vaut-il mieux arroser le potager ?', reponses: [['Le soir', 'lune'], ['En plein soleil', 'soleil'], ['Jamais', 'fermer']],
          texte: 'En été, on arrose le soir, quand il fait frais. En plein soleil, l’eau s’évapore trop vite.', source: 'https://www.futura-sciences.com/maison/questions-reponses/jardinage-heure-faut-il-arroser-jardin-ne-pas-gaspiller-eau-25646/' },
        { id: 'fraise', texte: 'Les petits grains posés sur la fraise sont ses vrais fruits. On les appelle des akènes.', source: 'https://fr.vikidia.org/wiki/Fraise_(fruit)' },
        { id: 'tournesol', question: 'Que fait le jeune tournesol pendant la journée ?', reponses: [['Il suit le soleil', 'soleil'], ['Il se couche', 'lune'], ['Il se cache', 'terre']],
          texte: 'Le jeune tournesol tourne sa tête pour suivre le soleil. Quand il est grand, il ne tourne plus.', source: 'https://www.futura-sciences.com/planete/questions-reponses/plante-tournesols-suivent-direction-soleil-vrai-faux-20921/' },
        { id: 'deux-ans', texte: 'Si on laisse la carotte dans la terre, elle fait des fleurs et des graines la deuxième année.', source: 'https://www.futura-sciences.com/planete/definitions/botanique-carotte-7429/' },
      ],
    },
    champs: {
      nom: 'Champs', icone: 'moissonneuse',
      liste: [
        { id: 'farine', question: 'Où se cache la farine du pain ?', reponses: [['Dans le grain de blé', 'grain.png'], ['Dans la racine', 'racine'], ['Dans la fleur', 'fleur']],
          texte: 'La farine est à l’intérieur du grain de blé. Pour la trouver, il faut écraser le grain.', source: 'https://espace-pain.info/wp-content/uploads/2025/07/4_Fiche-ble-un-peu-de-botanique.pdf' },
        { id: 'labour', texte: 'Labourer rend la terre plus légère. L’air et la pluie y entrent mieux, et les racines s’étendent facilement.', source: 'https://fr.vikidia.org/wiki/Labourage' },
        { id: 'moissonneuse', question: 'En plus de couper le blé, que fait la moissonneuse ?', reponses: [['Elle sort les grains des épis', 'grain.png'], ['Elle arrose le champ', 'goutte'], ['Elle retourne la terre', 'charrue.png']],
          texte: 'La moissonneuse fait deux travaux à la fois. Elle coupe le blé et elle sort les grains des épis.', source: 'https://fr.vikidia.org/wiki/Moissonneuse-batteuse' },
        { id: 'alouette', texte: 'L’alouette des champs fait son nid par terre. Elle le cache sous l’herbe, dans un petit creux du sol.', source: 'https://www.futura-sciences.com/planete/definitions/zoologie-alouette-champs-6903/' },
        { id: 'pates', question: 'Avec quelle plante fabrique-t-on les pâtes ?', reponses: [['Le blé', 'grain.png'], ['La carotte', 'carotte.png'], ['La salade', 'salade.png']],
          texte: 'Les pâtes et la semoule viennent d’un blé spécial : le blé dur. Le pain se fait avec le blé tendre.', source: 'https://fr.vikidia.org/wiki/Bl%C3%A9' },
        { id: 'baguettes', texte: 'Un hectare est un carré de cent mètres de côté. Avec le blé d’un hectare, on peut faire vingt-deux mille baguettes !', source: 'https://espace-pain.info/wp-content/uploads/2025/07/2_Fiche-ble-Le-ble-en-chiffre.pdf' },
        { id: 'paille', question: 'À quoi sert surtout la paille dans l’étable ?', reponses: [['À faire le lit des animaux', 'foin.png'], ['À laver le sol', 'goutte'], ['À éclairer la nuit', 'lune']],
          texte: 'La paille, ce sont les tiges du blé. Elle fait un lit bien chaud pour les animaux. Le foin, lui, se mange.', source: 'https://www.futura-sciences.com/planete/questions-reponses/agriculture-foin-paille-difference-8128/' },
        { id: 'traction', texte: 'Avant les tracteurs, les bœufs, les chevaux ou les ânes tiraient la charrue.', source: 'https://fr.vikidia.org/wiki/Labourage' },
        { id: 'roues', question: 'Pourquoi le tracteur a-t-il de très grandes roues à l’arrière ?', reponses: [['Pour bien s’accrocher au sol', 'terre'], ['Pour rouler dans l’eau', 'goutte'], ['Pour faire du bruit', 'son']],
          texte: 'Les grandes roues du tracteur s’accrochent bien au sol. Elles l’aident à tirer des machines très lourdes.', source: 'https://www.apollotyres.com/en-in/stories/blogs/tyre-guides/why-tractors-have-smaller-front-tyres-and-bigger-rear-tyres-/' },
        { id: 'coquelicot', texte: 'Le coquelicot aime pousser au milieu du blé. Quand il est sec, le vent emporte ses toutes petites graines.', source: 'https://fr.vikidia.org/wiki/Coquelicot' },
        { id: 'automne', question: 'En France, quand sème-t-on souvent le blé ?', reponses: [['En automne', 'mois'], ['Le jour de la moisson', 'moissonneuse.png'], ['En plein été', 'soleil']],
          texte: 'On sème souvent le blé en automne. On le moissonne l’été suivant, environ neuf mois plus tard.', source: 'https://www.nomadeducation.fr/revisions/bac-pro-conduite-et-gestion-de-l-entreprise-agrico-lb3e4063/la-culture-du-ble-cy330512' },
        { id: 'faucille', texte: 'Autrefois, on coupait le blé à la main. C’était un travail très fatigant.', source: 'https://fr.vikidia.org/wiki/Moisson' },
      ],
    },
    etable: {
      nom: 'Étable', icone: 'vache',
      liste: [
        { id: 'estomac', question: 'L’estomac d’une vache a plusieurs poches. Combien ?', reponses: [['Quatre', 'vache.png'], ['Une seule', 'seau.png'], ['Vingt', 'cailloux']],
          texte: 'L’estomac de la vache a quatre poches. C’est utile, car l’herbe est difficile à digérer.', source: 'https://www.alimentarium.org/fr/node/1385' },
        { id: 'rumine', texte: 'La vache avale son herbe, puis la fait remonter dans sa bouche pour la mâcher encore. On dit qu’elle rumine.', source: 'https://fr.vikidia.org/wiki/Vache' },
        { id: 'rumine-temps', question: 'Combien de temps par jour une vache passe-t-elle à ruminer ?', reponses: [['Huit à douze heures', 'heure'], ['Dix minutes', 'soleil'], ['Jamais', 'fermer']],
          texte: 'Une vache rumine de huit à douze heures par jour. Elle en passe, du temps à mâcher !', source: 'https://www.alimentarium.org/fr/node/1385' },
        { id: 'eau', question: 'Combien d’eau une vache peut-elle boire en un jour ?', reponses: [['Jusqu’à cent litres', 'seau.png'], ['Un verre', 'verre'], ['Une petite gourde', 'arrosoir.png']],
          texte: 'Une vache boit de cinquante à cent litres d’eau par jour. Cent litres, c’est dix gros seaux !', source: 'https://api.swissmilk.ch/wp-content/uploads/2019/06/ecole-cycle2-fiche-de-travail-serie-fiches-bovins-fr.pdf' },
        { id: 'foin-soif', texte: 'Quand elle mange du foin bien sec, la vache boit davantage. L’herbe fraîche contient déjà beaucoup d’eau.', source: 'https://api.swissmilk.ch/wp-content/uploads/2019/06/ecole-cycle2-fiche-de-travail-serie-fiches-bovins-fr.pdf' },
        { id: 'litres', texte: 'Dans une ferme, une vache peut donner environ vingt-trois litres de lait par jour. Cela remplit plus de cent verres !', source: 'https://api.swissmilk.ch/wp-content/uploads/2019/06/ecole-cycle2-fiche-de-travail-serie-fiches-bovins-fr.pdf' },
        { id: 'neuf-mois', question: 'Combien de temps une vache porte-t-elle son petit dans son ventre ?', reponses: [['Neuf mois', 'mois'], ['Une semaine', 'soleil'], ['Trois ans', 'lune']],
          texte: 'La vache attend son veau pendant neuf mois. C’est presque comme une maman humaine !', source: 'https://fr.vikidia.org/wiki/Vache' },
        { id: 'apres-veau', texte: 'Une vache commence à donner du lait après la naissance de son veau.', source: 'https://www.quebec.ca/agriculture-environnement-et-ressources-naturelles/agriculture/industrie-agricole-au-quebec/productions-agricoles/production-lait-vache' },
        { id: 'genisse', question: 'Comment appelle-t-on une jeune vache qui n’a pas encore eu de veau ?', reponses: [['Une génisse', 'vache.png'], ['Une brebis', 'mouton.png'], ['Une cane', 'cane.png']],
          texte: 'C’est une génisse. Elle devient une vache quand elle a son premier veau.', source: 'https://fr.vikidia.org/wiki/Veau' },
        { id: 'beurre', question: 'Avec quoi fabrique-t-on le beurre ?', reponses: [['Avec du lait de vache', 'seau.png'], ['Avec du blé', 'grain.png'], ['Avec des œufs', 'oeufs.png']],
          texte: 'Le beurre, la crème et beaucoup de fromages sont faits avec du lait de vache.', source: 'https://fr.vikidia.org/wiki/Vache' },
      ],
    },
    pre: {
      nom: 'Pré', icone: 'mouton',
      liste: [
        { id: 'mal', question: 'Est-ce que la tonte fait mal au mouton ?', reponses: [['Non, si on fait bien attention', 'mouton.png'], ['Oui, toujours', 'fermer'], ['Seulement la nuit', 'lune']],
          texte: 'Tondre, c’est comme couper des cheveux. Quand on s’y prend bien, cela ne fait pas mal.', source: 'https://chaire-bea.vetagro-sup.fr/wp-content/uploads/2024/07/21-12-Tondre-un-mouton-ca-lui-fait-mal-VRAI-ou-FAUX.pdf' },
        { id: 'tondre', texte: 'Le mouton de la ferme ne perd plus sa laine tout seul. Il faut la couper, sinon il a trop chaud.', source: 'https://chaire-bea.vetagro-sup.fr/wp-content/uploads/2024/07/21-12-Tondre-un-mouton-ca-lui-fait-mal-VRAI-ou-FAUX.pdf' },
        { id: 'air', texte: 'Un gros pull en laine garde de l’air entre ses brins. C’est cet air qui empêche le froid de passer.', source: 'https://fr.vikidia.org/wiki/Laine' },
        { id: 'famille', question: 'Comment s’appelle le petit de la brebis et du bélier ?', reponses: [['L’agneau', 'petit-agneau.png'], ['Le poussin', 'petit-poussin.png'], ['Le veau', 'petit-veau.png']],
          texte: 'Le petit est un agneau. Sa maman est la brebis et son papa est le bélier.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'troupeau', texte: 'Le mouton est craintif. Il aime vivre en troupeau, tout près des autres.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'fromage', question: 'Peut-on faire du fromage avec du lait de brebis ?', reponses: [['Oui, bien sûr', 'mouton.png'], ['Non, jamais', 'fermer'], ['Seulement avec des œufs', 'oeufs.png']],
          texte: 'Oui ! Le roquefort est un fromage fait avec du lait de brebis.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'vert', question: 'Chez le canard colvert, qui a la tête verte ?', reponses: [['Le mâle', 'canard.png'], ['Le caneton', 'caneton.png'], ['La cane', 'cane.png']],
          texte: 'Le mâle a la tête vert vif. La cane, elle, a des plumes beiges et brunes.', source: 'https://fr.vikidia.org/wiki/Canard_colvert' },
        { id: 'cachette', texte: 'Les plumes brunes de la cane la cachent bien. Elle peut ainsi protéger ses petits.', source: 'https://old-ecolotheque.montpellier3m.fr/sites/ecolotheque/files/Bienvenue%20chez%20les%20canards.pdf' },
        { id: 'palmes', question: 'À quoi servent les pattes palmées du canard ?', reponses: [['À bien nager', 'goutte'], ['À grimper aux arbres', 'pousse'], ['À creuser la terre', 'terre']],
          texte: 'La peau entre ses doigts pousse l’eau, comme les palmes d’un nageur.', source: 'https://www.futura-sciences.com/planete/definitions/zoologie-palmipede-2359/' },
        { id: 'pain', question: 'Que vaut-il mieux donner aux canards ?', reponses: [['Des graines', 'grain.png'], ['Du pain', 'd-pain.png'], ['Des biscuits', 'biscuit']],
          texte: 'Les canards digèrent mal le pain. Des graines ou un peu de salade leur conviennent mieux.', source: 'https://fr.vikidia.org/wiki/Canard_colvert' },
        { id: 'barboter', texte: 'Le canard bascule la tête sous l’eau et la queue en l’air pour chercher à manger. On dit qu’il barbote.', source: 'https://fr.vikidia.org/wiki/Canard_colvert' },
        { id: 'bec', texte: 'Le bec du canard a de petites lames sur les bords. Elles filtrent l’eau et gardent la nourriture.', source: 'https://www.universalis.fr/encyclopedie/canard/' },
        { id: 'suivre', question: 'Que sait faire un caneton dès qu’il sort de l’œuf ?', reponses: [['Suivre sa maman', 'caneton.png'], ['Voler très haut', 'soleil'], ['Pondre un œuf', 'oeufs.png']],
          texte: 'Le caneton suit sa maman dès l’éclosion, et il trouve déjà à manger tout seul.', source: 'https://www.universalis.fr/encyclopedie/canard/' },
      ],
    },
    poney: {
      nom: 'Poney', icone: 'poney',
      liste: [
        { id: 'ongle', question: 'À quoi ressemblent les sabots du poney ?', reponses: [['À de gros ongles', 'main'], ['À des cailloux', 'cailloux'], ['À des racines', 'racine']],
          texte: 'Le sabot est comme un très gros ongle. Il pousse tout le temps, comme les tiens.', source: 'https://fr.vikidia.org/wiki/Cheval' },
        { id: 'taille', texte: 'Un poney, c’est un cheval de petite taille. Même grand, il ne devient pas un cheval !', source: 'https://fr.vikidia.org/wiki/Poney' },
        { id: 'eau', question: 'Combien d’eau un cheval boit-il en un jour ?', reponses: [['Plus de quinze bouteilles', 'seau.png'], ['Un petit verre', 'verre'], ['Une goutte', 'goutte']],
          texte: 'Un cheval boit au moins quinze litres d’eau par jour. En été, il boit encore plus.', source: 'https://fr.vikidia.org/wiki/Cheval' },
        { id: 'yeux', texte: 'Le cheval a les yeux sur les côtés de la tête. Il voit presque tout autour de lui !', source: 'https://fr.vikidia.org/wiki/Cheval' },
        { id: 'allures', question: 'Quelle est la course la plus rapide du poney ?', reponses: [['Le galop', 'avancer'], ['Le pas', 'route'], ['Le trot', 'perchoir']],
          texte: 'Le poney marche au pas, puis il trotte. Quand il va très vite, il galope.', source: 'https://fr.vikidia.org/wiki/Cheval' },
        { id: 'mini', texte: 'Le plus petit des poneys s’appelle le falabella. Il n’est pas plus haut qu’une table.', source: 'https://fr.vikidia.org/wiki/Poney' },
        { id: 'fers', question: 'Qui fabrique les fers pour protéger les sabots ?', reponses: [['Le maréchal-ferrant', 'fer'], ['Le boulanger', 'd-pain.png'], ['Le jardinier', 'pousse']],
          texte: 'Le maréchal-ferrant s’occupe des sabots. Il fabrique les fers dans une forge.', source: 'https://fr.vikidia.org/wiki/Mar%C3%A9chal-ferrant' },
        { id: 'robe', texte: 'La couleur du poil d’un cheval s’appelle la robe. Quand elle est rousse, on dit qu’il est alezan.', source: 'https://fr.vikidia.org/wiki/Cheval' },
        { id: 'poulain', question: 'Combien de temps le poulain grandit-il dans le ventre de sa maman ?', reponses: [['Onze mois', 'mois'], ['Un jour', 'soleil'], ['Une semaine', 'lune']],
          texte: 'Le poulain grandit onze mois dans le ventre de sa maman. C’est presque une année !', source: 'https://fr.vikidia.org/wiki/Poney' },
        { id: 'herbe', texte: 'Le poney mange de l’herbe dans le pré. À l’écurie, on lui donne du foin.', source: 'https://fr.vikidia.org/wiki/Cheval' },
      ],
    },
    chevre: {
      nom: 'Chèvre', icone: 'chevre',
      liste: [
        { id: 'seule', question: 'Pourquoi faut-il au moins deux chèvres ensemble ?', reponses: [['Seule, elle s’ennuie', 'chevre.png'], ['Pour faire du bruit', 'son'], ['Pour avoir chaud', 'soleil']],
          texte: 'La chèvre n’aime pas du tout être seule. Il lui faut toujours une amie.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
        { id: 'chevreau', question: 'Comment s’appelle le bébé de la chèvre ?', reponses: [['Le chevreau', 'petit-chevreau.png'], ['Le veau', 'petit-veau.png'], ['L’agneau', 'petit-agneau.png']],
          texte: 'Le bébé s’appelle le chevreau. La chèvre en a souvent un ou deux à la fois.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
        { id: 'ancienne', texte: 'Les hommes élèvent des chèvres depuis environ douze mille ans. C’était bien avant les châteaux forts !', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
        { id: 'rumine', texte: 'La chèvre rumine, comme la vache : elle fait revenir l’herbe dans sa bouche pour la mâcher encore.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
        { id: 'laine', question: 'Avec quoi fait-on la laine très douce qui s’appelle le mohair ?', reponses: [['Les poils d’une chèvre', 'chevre.png'], ['Les plumes d’une oie', 'oie.png'], ['Des fleurs', 'fleur']],
          texte: 'Le mohair vient des longs poils de la chèvre angora.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
        { id: 'fromage', texte: 'Avec le lait de chèvre, on fait du fromage. On peut aussi en faire avec le lait de vache et de brebis.', source: 'https://fr.vikidia.org/wiki/Fromage' },
        { id: 'mois', texte: 'La chèvre porte ses petits environ cinq mois dans son ventre.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
        { id: 'foin', question: 'Que mange la chèvre en hiver, quand il n’y a plus d’herbe ?', reponses: [['Du foin', 'foin.png'], ['Des cailloux', 'cailloux'], ['De la neige', 'flocon']],
          texte: 'À la ferme, la chèvre mange du foin, des céréales et même des choux.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
      ],
    },
    lapins: {
      nom: 'Lapins', icone: 'lapin',
      liste: [
        { id: 'danger', question: 'Que fait un lapin quand il voit un danger ?', reponses: [['Il tape du pied', 'patte'], ['Il chante', 'son'], ['Il nage', 'goutte']],
          texte: 'Il tape très vite le sol avec son pied. Les autres lapins savent alors qu’il faut se cacher.', source: 'https://fr.vikidia.org/wiki/Lapin' },
        { id: 'nus', texte: 'À sa naissance, le lapereau n’a pas de poils. Il reste au chaud dans un nid fait avec les poils de sa maman.', source: 'https://fr.vikidia.org/wiki/Lapin' },
        { id: 'dents', question: 'Combien de grandes dents le lapin a-t-il en haut, devant ?', reponses: [['Quatre', 'lapin.png'], ['Aucune', 'fermer'], ['Vingt', 'cailloux']],
          texte: 'Il en a quatre ! Deux petites se cachent derrière les deux grandes. La souris, elle, n’en a que deux.', source: 'https://fr.vikidia.org/wiki/Lapin' },
        { id: 'vite', texte: 'Le lapin court aussi vite qu’une voiture en ville : jusqu’à quarante kilomètres à l’heure.', source: 'https://fr.vikidia.org/wiki/Lapin' },
        { id: 'chocolat', question: 'Quel aliment est un poison pour le lapin ?', reponses: [['Le chocolat', 'chocolat'], ['Le foin', 'foin.png'], ['La carotte', 'carotte.png']],
          texte: 'Le chocolat peut rendre le lapin très malade. Il ne faut jamais lui en donner.', source: 'https://fr.vikidia.org/wiki/Lapin_domestique' },
        { id: 'matin', question: 'Quand le lapin est-il le plus actif ?', reponses: [['Tôt le matin et le soir', 'lune'], ['Seulement à midi', 'soleil'], ['Jamais', 'fermer']],
          texte: 'Le lapin bouge surtout tôt le matin et tard le soir. Dans la journée, il se repose.', source: 'https://fr.vikidia.org/wiki/Lapin_domestique' },
        { id: 'races', texte: 'Il existe plus de cent sortes de lapins domestiques. Certains ont des oreilles qui tombent !', source: 'https://fr.vikidia.org/wiki/Lapin_domestique' },
        { id: 'garenne', texte: 'Le lapin de la ferme a un cousin sauvage : le lapin de garenne.', source: 'https://fr.vikidia.org/wiki/Lapin_domestique' },
        { id: 'petits', question: 'Combien de petits une lapine peut-elle avoir en une fois ?', reponses: [['Jusqu’à douze', 'lapin.png'], ['Un seul', 'soleil'], ['Mille', 'cailloux']],
          texte: 'Une lapine peut avoir de quatre à douze petits en une fois.', source: 'https://fr.vikidia.org/wiki/Lapin' },
      ],
    },
    oies: {
      nom: 'Oies', icone: 'oie',
      liste: [
        { id: 'rome', texte: 'Il y a très longtemps, des oies ont crié pour prévenir les habitants de Rome. Des ennemis arrivaient !', source: 'https://fr.vikidia.org/wiki/Oie_domestique' },
        { id: 'v', question: 'Quelle forme font les oies sauvages quand elles voyagent dans le ciel ?', reponses: [['Un grand V', 'oiseau'], ['Un rond', 'soleil'], ['Une étoile', 'etoile']],
          texte: 'Elles volent en formant un grand V. Elles peuvent être deux cents !', source: 'https://fr.vikidia.org/wiki/Oie_cendr%C3%A9e' },
        { id: 'cousine', texte: 'L’oie de la ferme a une cousine sauvage : l’oie cendrée. Elle est grise et brune, avec un bec orange.', source: 'https://fr.vikidia.org/wiki/Oie_cendr%C3%A9e' },
        { id: 'manger', question: 'Que mange l’oie cendrée ?', reponses: [['Des plantes et des graines', 'grain.png'], ['Des poissons', 'poisson'], ['Des souris', 'terre']],
          texte: 'L’oie cendrée est végétarienne : elle mange des plantes, des racines et des graines.', source: 'https://fr.vikidia.org/wiki/Oie_cendr%C3%A9e' },
        { id: 'nid', texte: 'L’oie cendrée fait son nid par terre. Elle le garnit de duvet, ses plumes les plus douces.', source: 'https://fr.vikidia.org/wiki/Oie_cendr%C3%A9e' },
        { id: 'premier', question: 'Juste après sa naissance, que fait le bébé de l’oie cendrée ?', reponses: [['Il suit ce qui bouge', 'petit-oison.png'], ['Il part tout seul', 'route'], ['Il s’envole', 'oiseau']],
          texte: 'Il s’attache à la première chose qui bouge. Le plus souvent, c’est sa maman !', source: 'https://fr.vikidia.org/wiki/Oie_cendr%C3%A9e' },
        { id: 'voyage', texte: 'Environ la moitié des sortes d’oiseaux voyagent chaque année. Ils vont passer l’hiver dans un pays plus chaud.', source: 'https://fr.vikidia.org/wiki/Migration_des_oiseaux' },
        { id: 'oeufs', question: 'Combien d’œufs l’oie cendrée pond-elle au printemps ?', reponses: [['De quatre à neuf', 'oeufs.png'], ['Un seul', 'soleil'], ['Cent', 'cailloux']],
          texte: 'En avril, l’oie cendrée pond de quatre à neuf œufs.', source: 'https://fr.vikidia.org/wiki/Oie_cendr%C3%A9e' },
      ],
    },
    moulin: {
      nom: 'Moulin', icone: 'l-moulin',
      liste: [
        { id: 'meules', question: 'Comment les grains deviennent-ils de la farine ?', reponses: [['On les écrase', 'cailloux'], ['On les fait cuire', 'soleil'], ['On les mouille', 'goutte']],
          texte: 'Les grains sont écrasés entre deux grosses pierres rondes. On les appelle des meules.', source: 'https://fr.vikidia.org/wiki/Farine' },
        { id: 'vent', texte: 'Le moulin à vent tourne grâce à ses ailes. Le vent les pousse, et elles font tourner les meules.', source: 'https://fr.vikidia.org/wiki/Moulin_%C3%A0_vent' },
        { id: 'ailes', question: 'Combien d’ailes a le plus souvent un moulin à vent ?', reponses: [['Quatre', 'l-moulin.png'], ['Une', 'avancer'], ['Vingt', 'soleil']],
          texte: 'Le plus souvent, il a quatre ailes. C’est plus simple à construire.', source: 'https://fr.vikidia.org/wiki/Moulin_%C3%A0_vent' },
        { id: 'eau', texte: 'Il existe aussi des moulins à eau. La rivière pousse une grande roue, et la roue fait tourner la meule.', source: 'https://fr.vikidia.org/wiki/Roue' },
        { id: 'meunier', question: 'Comment s’appelle la personne qui fait la farine ?', reponses: [['Le meunier', 'l-moulin.png'], ['Le boulanger', 'd-pain.png'], ['Le fromager', 'd-fromage.png']],
          texte: 'C’est le meunier. Il écrase les grains avec son moulin.', source: 'https://fr.vikidia.org/wiki/Meunier' },
        { id: 'autres', texte: 'On fait aussi de la farine avec du riz, du maïs ou des châtaignes.', source: 'https://fr.vikidia.org/wiki/Farine' },
        { id: 'galettes', question: 'Avec quelle farine fait-on les galettes bretonnes ?', reponses: [['La farine de sarrasin', 'd-farine.png'], ['La farine de carotte', 'carotte.png'], ['La farine de pomme', 'pomme']],
          texte: 'Les galettes bretonnes se font avec de la farine de sarrasin.', source: 'https://fr.vikidia.org/wiki/Farine' },
        { id: 'message', texte: 'Autrefois, des moulins servaient à envoyer des messages. La position des ailes était un code secret !', source: 'https://fr.vikidia.org/wiki/Moulin_%C3%A0_vent' },
        { id: 'poivre', texte: 'Le petit moulin de la cuisine écrase aussi des grains : ceux du poivre ou du café.', source: 'https://fr.vikidia.org/wiki/Moulin' },
      ],
    },
    cuisine: {
      nom: 'Cuisine', icone: 'l-cuisine',
      liste: [
        { id: 'gonfle', question: 'Qu’est-ce qui fait gonfler le pain ?', reponses: [['Le levain', 'l-pate.png'], ['Le sel', 'cailloux'], ['Le bruit', 'son']],
          texte: 'Le levain fait de toutes petites bulles d’air. Elles restent dans la pâte, et la pâte gonfle.', source: 'https://fr.vikidia.org/wiki/Pain' },
        { id: 'levure', texte: 'La levure est un tout petit être vivant. C’est un champignon si petit qu’on ne le voit pas !', source: 'https://fr.vikidia.org/wiki/Levure' },
        { id: 'nuit', question: 'Quand le boulanger prépare-t-il sa pâte ?', reponses: [['Pendant la nuit', 'lune'], ['À midi', 'soleil'], ['Une fois par an', 'mois']],
          texte: 'La pâte lève pendant la nuit. Le pain est tout frais quand tu te réveilles.', source: 'https://fr.vikidia.org/wiki/Boulanger' },
        { id: 'fournil', texte: 'L’endroit où le boulanger fait le pain s’appelle le fournil.', source: 'https://fr.vikidia.org/wiki/Boulanger' },
        { id: 'soupe', question: 'Pourquoi la soupe est-elle bonne pour toi ?', reponses: [['Elle a des vitamines', 'carotte.png'], ['Elle est lourde', 'cailloux'], ['Elle est ronde', 'soleil']],
          texte: 'La soupe est pleine de légumes et de vitamines. C’est très bon en hiver !', source: 'https://fr.vikidia.org/wiki/Soupe' },
        { id: 'mais', texte: 'Dans beaucoup de pays, on fait du pain. Au Portugal, il y a même un pain au maïs.', source: 'https://fr.vikidia.org/wiki/Pain' },
        { id: 'complet', question: 'Pourquoi le pain complet est-il plus foncé ?', reponses: [['On garde tout le grain', 'grain.png'], ['On ajoute de la terre', 'terre'], ['Il est brûlé', 'soleil']],
          texte: 'Pour le pain complet, on garde tout le grain de blé, même son enveloppe.', source: 'https://fr.vikidia.org/wiki/Pain' },
        { id: 'plat', texte: 'Le pain sans levure reste tout plat. On l’appelle le pain azyme.', source: 'https://fr.vikidia.org/wiki/Pain' },
        { id: 'four', question: 'Combien de temps le pain cuit-il dans le four du boulanger ?', reponses: [['Environ une demi-heure', 'heure'], ['Une journée', 'soleil'], ['Un mois', 'mois']],
          texte: 'Le pain cuit pendant vingt à trente minutes.', source: 'https://fr.vikidia.org/wiki/Boulanger' },
      ],
    },
    fromagerie: {
      nom: 'Fromagerie', icone: 'l-fromagerie',
      liste: [
        { id: 'lait', texte: 'Pour faire un kilo de beurre, il faut environ vingt litres de lait !', source: 'https://fr.vikidia.org/wiki/Beurre' },
        { id: 'battre', question: 'Comment la crème devient-elle du beurre ?', reponses: [['On la bat très fort', 'l-baratte.png'], ['On la met au soleil', 'soleil'], ['On la gèle', 'flocon']],
          texte: 'On bat la crème dans une baratte. De petits morceaux de beurre se forment.', source: 'https://fr.vikidia.org/wiki/Beurre' },
        { id: 'garder', question: 'Pourquoi a-t-on inventé le fromage ?', reponses: [['Pour garder le lait', 'd-lait.png'], ['Pour jouer', 'cadeau'], ['Pour décorer', 'fleur']],
          texte: 'Le lait ne se garde pas longtemps. En fromage, il se garde des semaines, et même des mois.', source: 'https://fr.vikidia.org/wiki/Fromage' },
        { id: 'caille', texte: 'Au début, le lait devient épais. On dit qu’il caille. Cela donne du fromage blanc et du petit-lait.', source: 'https://fr.vikidia.org/wiki/Fromage' },
        { id: 'laits', question: 'Avec le lait de quel animal peut-on faire du fromage ?', reponses: [['La brebis', 'mouton.png'], ['La poule', 'poule.png'], ['Le canard', 'canard.png']],
          texte: 'On fait du fromage avec le lait de la vache, de la chèvre et de la brebis.', source: 'https://fr.vikidia.org/wiki/Fromage' },
        { id: 'champignon', texte: 'Dans le roquefort, il y a des taches bleues. Ce sont de petits champignons que l’on peut manger !', source: 'https://fr.vikidia.org/wiki/Fromage' },
        { id: 'mammiferes', texte: 'Toutes les mamans mammifères fabriquent du lait pour nourrir leurs petits.', source: 'https://fr.vikidia.org/wiki/Lait' },
        { id: 'eau', question: 'Qu’y a-t-il surtout dans le lait ?', reponses: [['De l’eau', 'goutte'], ['De la farine', 'd-farine.png'], ['Du sel', 'cailloux']],
          texte: 'Le lait contient surtout de l’eau. Il contient aussi du calcium, bon pour les os.', source: 'https://fr.vikidia.org/wiki/Lait' },
        { id: 'cloche', texte: 'On met le fromage sous une cloche pour le protéger des mouches.', source: 'https://fr.vikidia.org/wiki/Fromage' },
      ],
    },
    marche: {
      nom: 'Marché', icone: 'l-marche',
      liste: [
        { id: 'jours', question: 'Le marché est-il ouvert tous les jours ?', reponses: [['Non, certains jours', 'mois'], ['Oui, même la nuit', 'lune'], ['Une fois dans l’année', 'cadeau']],
          texte: 'Souvent, le marché s’installe quelques jours par semaine, et seulement le matin ou l’après-midi.', source: 'https://fr.vikidia.org/wiki/March%C3%A9' },
        { id: 'halle', texte: 'Certains marchés ont un toit. On appelle ce grand bâtiment une halle.', source: 'https://fr.vikidia.org/wiki/March%C3%A9' },
        { id: 'troc', question: 'Comment faisait-on avant d’avoir des pièces de monnaie ?', reponses: [['On échangeait des choses', 'main'], ['On écrivait des lettres', 'carnet'], ['On ne mangeait pas', 'fermer']],
          texte: 'On faisait du troc : par exemple, des œufs contre du pain. Il fallait que les deux soient d’accord.', source: 'https://fr.vikidia.org/wiki/Troc' },
        { id: 'trombone', texte: 'Un homme a échangé un trombone rouge contre un autre objet, puis encore un autre… À la fin, il a eu une maison !', source: 'https://fr.vikidia.org/wiki/Troc' },
        { id: 'egypte', question: 'Les Égyptiens des pyramides avaient-ils des pièces de monnaie ?', reponses: [['Non', 'fermer'], ['Oui, en or', 'soleil'], ['Oui, en bois', 'feuille']],
          texte: 'Dans l’Égypte ancienne, on ne connaissait pas la monnaie.', source: 'https://fr.vikidia.org/wiki/Monnaie' },
        { id: 'metal', texte: 'Les premières pièces en métal ont été fabriquées il y a plus de deux mille cinq cents ans.', source: 'https://fr.vikidia.org/wiki/Monnaie' },
        { id: 'place', texte: 'Beaucoup de villages ont une « place du marché ». Regarde bien les panneaux quand tu te promènes !', source: 'https://fr.vikidia.org/wiki/March%C3%A9' },
        { id: 'rencontre', question: 'Que fait-on aussi au marché ?', reponses: [['On rencontre des gens', 'main'], ['On dort', 'lune'], ['On nage', 'goutte']],
          texte: 'Le marché sert à acheter et à vendre. C’est aussi un endroit pour se rencontrer.', source: 'https://fr.vikidia.org/wiki/March%C3%A9' },
      ],
    },
    verger: {
      nom: 'Verger', icone: 'l-verger',
      liste: [
        { id: 'fleurs', question: 'D’où vient la pomme ?', reponses: [['D’une fleur', 'fleur'], ['D’une racine', 'racine'], ['D’une feuille', 'feuille']],
          texte: 'Au printemps, le pommier fait des fleurs. Ensuite, les fleurs deviennent des pommes.', source: 'https://fr.vikidia.org/wiki/Pommier' },
        { id: 'eau', texte: 'Une pomme est presque entièrement faite d’eau. C’est pour cela qu’elle est si juteuse !', source: 'https://fr.vikidia.org/wiki/Pomme' },
        { id: 'peau', question: 'Où se cache surtout la vitamine C de la pomme ?', reponses: [['Dans la peau', 'pomme'], ['Dans la queue', 'feuille'], ['Dans les pépins', 'grain.png']],
          texte: 'La vitamine C est surtout dans la peau. Lave bien ta pomme, puis croque-la en entier !', source: 'https://fr.vikidia.org/wiki/Pomme' },
        { id: 'age', texte: 'Un pommier sauvage peut vivre plus de cent ans.', source: 'https://fr.vikidia.org/wiki/Pommier' },
        { id: 'hiver', question: 'Que fait le pommier avant l’hiver ?', reponses: [['Il perd ses feuilles', 'feuille'], ['Il part en voyage', 'route'], ['Il fait des pommes', 'pomme']],
          texte: 'Ses feuilles tombent. Elles repoussent au printemps.', source: 'https://fr.vikidia.org/wiki/Pommier' },
        { id: 'kazakhstan', texte: 'Les pommiers viennent d’un pays très lointain : le Kazakhstan.', source: 'https://fr.vikidia.org/wiki/Pomme' },
        { id: 'mesange', question: 'Que mange la mésange charbonnière en hiver ?', reponses: [['Des graines', 'grain.png'], ['Des pommes de terre', 'terre'], ['De la neige', 'flocon']],
          texte: 'En été, elle mange surtout des insectes. En hiver, elle cherche des graines.', source: 'https://fr.vikidia.org/wiki/M%C3%A9sange_charbonni%C3%A8re' },
        { id: 'cravate', texte: 'La mésange charbonnière a le ventre jaune et une cravate noire. Très élégante !', source: 'https://fr.vikidia.org/wiki/M%C3%A9sange_charbonni%C3%A8re' },
        { id: 'greffe', texte: 'On peut ajouter la petite branche d’un pommier sur le tronc d’un autre. On appelle cela greffer.', source: 'https://fr.vikidia.org/wiki/Greffage' },
        { id: 'graines', question: 'Comment s’appellent les graines de la pomme ?', reponses: [['Les pépins', 'pomme'], ['Les noyaux', 'cailloux'], ['Les perles', 'flocon']],
          texte: 'Ce sont les pépins. Ils sont cachés au cœur de la pomme.', source: 'https://fr.vikidia.org/wiki/Pomme' },
      ],
    },
    rucher: {
      nom: 'Rucher', icone: 'l-rucher',
      liste: [
        { id: 'reserve', question: 'Pourquoi les abeilles font-elles du miel ?', reponses: [['Pour manger en hiver', 'flocon'], ['Pour laver la ruche', 'goutte'], ['Pour jouer', 'cadeau']],
          texte: 'Le miel est leur réserve pour l’hiver. C’est pour cela qu’on leur en laisse toujours.', source: 'https://fr.vikidia.org/wiki/Abeille_%C3%A0_miel' },
        { id: 'reine', texte: 'Il n’y a qu’une seule reine dans la ruche. Elle peut pondre deux mille œufs en un jour !', source: 'https://fr.vikidia.org/wiki/Abeille_%C3%A0_miel' },
        { id: 'fumee', question: 'Pourquoi l’apiculteur envoie-t-il de la fumée ?', reponses: [['Pour calmer les abeilles', 'l-enfumoir.png'], ['Pour les réveiller', 'son'], ['Pour les chauffer', 'soleil']],
          texte: 'La fumée calme les abeilles. On peut alors ouvrir la ruche sans trop les déranger.', source: 'https://fr.vikidia.org/wiki/Apiculture' },
        { id: 'metiers', texte: 'L’ouvrière change de métier en grandissant. D’abord, elle nettoie la ruche. Plus tard, elle part chercher le nectar des fleurs.', source: 'https://fr.vikidia.org/wiki/Abeille_%C3%A0_miel' },
        { id: 'nectar', question: 'Avec quoi l’abeille fabrique-t-elle le miel ?', reponses: [['Le nectar des fleurs', 'fleur'], ['La pluie', 'goutte'], ['Les pommes', 'pomme']],
          texte: 'L’abeille boit le nectar, un jus sucré caché dans les fleurs. Dans la ruche, il devient du miel.', source: 'https://fr.vikidia.org/wiki/Miel' },
        { id: 'cire', texte: 'Les abeilles construisent de petites cases en cire. Elles y rangent le miel, et leurs bébés y dorment.', source: 'https://fr.vikidia.org/wiki/Ruche' },
        { id: 'apiculteur', question: 'Comment s’appelle la personne qui élève des abeilles ?', reponses: [['L’apiculteur', 'l-rucher.png'], ['Le meunier', 'l-moulin.png'], ['Le mécanicien', 'cle']],
          texte: 'C’est l’apiculteur. Il porte un voile pour protéger son visage.', source: 'https://fr.vikidia.org/wiki/Apiculture' },
        { id: 'couleur', texte: 'Tous les miels n’ont pas la même couleur ni le même goût. Cela dépend des fleurs visitées.', source: 'https://fr.vikidia.org/wiki/Miel' },
        { id: 'male', question: 'Le mâle de l’abeille peut-il piquer ?', reponses: [['Non, il n’a pas de dard', 'fermer'], ['Oui, très fort', 'main'], ['Seulement la nuit', 'lune']],
          texte: 'Le mâle s’appelle le faux bourdon. Il n’a pas de dard : il ne pique jamais.', source: 'https://fr.vikidia.org/wiki/Abeille_%C3%A0_miel' },
      ],
    },
    serre: {
      nom: 'Serre', icone: 'l-serre',
      liste: [
        { id: 'vitres', question: 'Pourquoi fait-il chaud dans la serre ?', reponses: [['Le soleil entre par les vitres', 'soleil'], ['Les plantes font du feu', 'feuille'], ['La terre est cuite', 'terre']],
          texte: 'Les vitres laissent entrer la lumière et la chaleur du soleil.', source: 'https://fr.vikidia.org/wiki/Serre' },
        { id: 'germe', texte: 'Quand la graine se réveille, elle fait une petite plante. On dit qu’elle germe.', source: 'https://fr.vikidia.org/wiki/Germination' },
        { id: 'besoins', question: 'De quoi la petite plante a-t-elle besoin pour grandir ?', reponses: [['Terre, eau et lumière', 'pousse'], ['Sel et sucre', 'cailloux'], ['Musique', 'son']],
          texte: 'Il lui faut de la terre, de l’eau et de la lumière.', source: 'https://fr.vikidia.org/wiki/Germination' },
        { id: 'reserve', texte: 'La graine contient un petit repas pour la jeune plante. Quand il est fini, la plante se nourrit toute seule.', source: 'https://fr.vikidia.org/wiki/Germination' },
        { id: 'verte', question: 'À quoi servent les feuilles ?', reponses: [['À attraper la lumière', 'soleil'], ['À faire du bruit', 'son'], ['À se gratter', 'main']],
          texte: 'La feuille attrape la lumière du soleil. La plante s’en sert pour fabriquer sa nourriture.', source: 'https://fr.vikidia.org/wiki/Feuille' },
        { id: 'coton', texte: 'Essaie chez toi : pose une lentille sur du coton mouillé, près d’une fenêtre. Elle germe en quelques jours !', source: 'https://fr.vikidia.org/wiki/Germination' },
        { id: 'griffes', question: 'Qu’est-ce qui s’appelle aussi une serre ?', reponses: [['La griffe de l’aigle', 'oiseau'], ['Le pied du poney', 'poney.png'], ['Le bec de l’oie', 'oie.png']],
          texte: 'Les griffes des oiseaux de proie, comme l’aigle, s’appellent aussi des serres.', source: 'https://fr.vikidia.org/wiki/Serre' },
        { id: 'trous', texte: 'Sous les feuilles, il y a des trous si petits qu’on ne les voit pas. La plante respire par là.', source: 'https://fr.vikidia.org/wiki/Feuille' },
      ],
    },
    compost: {
      nom: 'Compost', icone: 'd-compost',
      liste: [
        { id: 'fumier', question: 'Le fumier, qu’est-ce que c’est ?', reponses: [['Des crottes et de la paille', 'd-fumier.png'], ['Du sable et de l’eau', 'goutte'], ['Des feuilles et des fleurs', 'fleur']],
          texte: 'Le fumier, ce sont les crottes des animaux mélangées à la paille de leur lit.', source: 'https://fr.vikidia.org/wiki/Fumier' },
        { id: 'transforme', texte: 'Dans le grand bac, le fumier et les feuilles se transforment tout doucement en terre sombre. C’est le compost.', source: 'https://fr.vikidia.org/wiki/Compost' },
        { id: 'ouvriers', question: 'Qui aide à fabriquer le compost ?', reponses: [['Les vers de terre', 'ver'], ['Les oies', 'oie.png'], ['Les moutons', 'mouton.png']],
          texte: 'Les vers et d’autres toutes petites bêtes mangent les restes. Ils en font de la bonne terre.', source: 'https://fr.vikidia.org/wiki/Compost' },
        { id: 'air', texte: 'On remue le compost pour y faire entrer de l’air. Les petites bêtes travaillent mieux.', source: 'https://fr.vikidia.org/wiki/Compost' },
        { id: 'cuisine', question: 'Que peut-on mettre dans le compost ?', reponses: [['Des feuilles mortes', 'feuille'], ['Du fromage cuit', 'd-fromage.png'], ['Des cailloux', 'cailloux']],
          texte: 'On peut y mettre les feuilles mortes, l’herbe coupée et les fleurs fanées. Pas de viande ni de fromage cuit !', source: 'https://fr.vikidia.org/wiki/Compost' },
        { id: 'peau', question: 'Comment le ver de terre respire-t-il ?', reponses: [['Par la peau', 'goutte'], ['Par le nez', 'main'], ['Par les oreilles', 'son']],
          texte: 'Le ver de terre respire par la peau. Elle doit toujours rester humide.', source: 'https://fr.vikidia.org/wiki/Lombric' },
        { id: 'yeux', texte: 'Le ver de terre n’a pas d’yeux. Pourtant, sa peau sent la lumière, et il préfère l’ombre.', source: 'https://fr.vikidia.org/wiki/Lombric' },
        { id: 'oreilles', texte: 'Le ver de terre n’a pas d’oreilles, mais il sent le sol trembler quand quelqu’un approche.', source: 'https://fr.vikidia.org/wiki/Lombric' },
        { id: 'hiver', question: 'Que se passe-t-il dans le compost en hiver ?', reponses: [['Il avance plus lentement', 'flocon'], ['Il s’envole', 'oiseau'], ['Il devient de la neige', 'gel']],
          texte: 'Le froid ralentit le compost. On couvre le tas pour le garder au chaud.', source: 'https://fr.vikidia.org/wiki/Compost' },
        { id: 'mois', texte: 'Il faut plusieurs mois pour faire du compost. Dans la nature, il faut savoir attendre !', source: 'https://fr.vikidia.org/wiki/Compost' },
      ],
    },
    hangar: {
      nom: 'Hangar', icone: 'l-hangar',
      liste: [
        { id: 'avant', question: 'Avant les tracteurs, qui tirait la charrue ?', reponses: [['Les chevaux et les bœufs', 'poney.png'], ['Les moutons', 'mouton.png'], ['Les oies', 'oie.png']],
          texte: 'Pendant très longtemps, des chevaux et des bœufs ont tiré la charrue.', source: 'https://fr.vikidia.org/wiki/Tracteur' },
        { id: 'vapeur', texte: 'Les premiers tracteurs marchaient à la vapeur, comme les vieilles locomotives.', source: 'https://fr.vikidia.org/wiki/Tracteur' },
        { id: 'force', texte: 'Le moteur du tracteur peut aussi faire marcher l’outil accroché derrière lui.', source: 'https://fr.vikidia.org/wiki/Tracteur' },
        { id: 'charrue', question: 'Que fait la charrue ?', reponses: [['Elle retourne la terre', 'terre'], ['Elle coupe le blé', 'grain.png'], ['Elle arrose', 'goutte']],
          texte: 'La charrue ouvre la terre et la retourne. La terre est alors prête pour les graines.', source: 'https://fr.vikidia.org/wiki/Charrue' },
        { id: 'herse', texte: 'La herse casse les grosses mottes de terre avant de semer.', source: 'https://fr.vikidia.org/wiki/Machine_agricole' },
        { id: 'leve', question: 'Comment le tracteur lève-t-il un outil très lourd ?', reponses: [['Avec ses bras', 'l-tuyau.png'], ['Avec une ficelle', 'route'], ['Avec le vent', 'oiseau']],
          texte: 'Le tracteur a trois bras à l’arrière. Ils attachent l’outil et le soulèvent.', source: 'https://fr.vikidia.org/wiki/Tracteur' },
        { id: 'batteuse', texte: 'La moissonneuse-batteuse fait deux travaux à la fois : elle coupe le blé et elle sépare les grains.', source: 'https://fr.vikidia.org/wiki/Machine_agricole' },
        { id: 'radio', question: 'Que trouve-t-on dans la cabine des tracteurs d’aujourd’hui ?', reponses: [['Un siège et la radio', 'son'], ['Un lit', 'lune'], ['Une baignoire', 'goutte']],
          texte: 'Le tracteur moderne a un bon siège, la radio et même la climatisation.', source: 'https://fr.vikidia.org/wiki/Tracteur' },
      ],
    },
    cour: {
      nom: 'Cour', icone: 'l-fourche',
      liste: [
        { id: 'poids', question: 'Combien pèse une grosse botte de paille ronde ?', reponses: [['Autant qu’un petit poney', 'poney.png'], ['Autant qu’une oie', 'oie.png'], ['Autant qu’une carotte', 'carotte.png']],
          texte: 'Une grosse botte ronde pèse environ 200 kilos. Il faut une machine pour la porter !', source: 'https://www.agryco.com/blog/elevage/paille/poids-bottes-de-paille' },
        { id: 'tige', question: 'La paille, qu’est-ce que c’est ?', reponses: [['La tige sèche du blé', 'd-paille.png'], ['De l’herbe fraîche', 'herbe.png'], ['Des feuilles d’arbre', 'feuille']],
          texte: 'Quand on récolte le blé, on garde les grains d’un côté et les tiges de l’autre. Les tiges sèches, c’est la paille.', source: 'https://fr.vikidia.org/wiki/Paille' },
        { id: 'toit', texte: 'Certaines maisons ont un toit en paille. On les appelle des chaumières.', source: 'https://fr.vikidia.org/wiki/Paille' },
        { id: 'murs', question: 'Peut-on construire une maison avec de la paille ?', reponses: [['Oui, avec du bois autour', 'maison'], ['Non, jamais', 'fermer'], ['Seulement pour les poules', 'perchoir']],
          texte: 'On peut mettre des bottes bien tassées dans les murs, entre des poteaux en bois.', source: 'https://fr.vikidia.org/wiki/Paille' },
        { id: 'chaud', texte: 'La paille garde bien la chaleur. C’est pour cela qu’elle protège le potager du froid.', source: 'https://fr.vikidia.org/wiki/Paille' },
        { id: 'elevateur', question: 'Quel petit véhicule porte des charges lourdes dans les entrepôts ?', reponses: [['Le chariot élévateur', 'l-fourche.png'], ['La trottinette', 'route'], ['Le bateau', 'goutte']],
          texte: 'Le chariot élévateur a deux longues dents en métal, comme ta fourche. Il les glisse sous la charge.', source: 'https://fr.vikidia.org/wiki/Chariot_%C3%A9l%C3%A9vateur' },
        { id: 'poids-arriere', texte: 'Une machine qui porte lourd devant a besoin de poids derrière. Sinon, elle basculerait !', source: 'https://fr.vikidia.org/wiki/Chariot_%C3%A9l%C3%A9vateur' },
        { id: 'foin', question: 'À quoi sert le foin ?', reponses: [['À nourrir les animaux', 'd-foin.png'], ['À faire de la farine', 'd-farine.png'], ['À laver les bottes', 'goutte']],
          texte: 'Le foin est de l’herbe séchée : les animaux la mangent en hiver. La paille sert surtout à faire leur lit.', source: 'https://fr.vikidia.org/wiki/Foin' },
      ],
    },
    tuyaux: {
      nom: 'Eau', icone: 'l-tuyaux',
      liste: [
        { id: 'pente', question: 'Dans un tuyau sans pompe, où va l’eau ?', reponses: [['Vers le bas', 'sortir'], ['Vers le haut', 'entrer'], ['Elle ne bouge pas', 'pause']],
          texte: 'L’eau coule toujours vers le bas. C’est pour cela que la cuve est posée en hauteur.', source: 'https://fr.vikidia.org/wiki/Aqueduc' },
        { id: 'romains', texte: 'Il y a très longtemps, les Romains amenaient déjà l’eau dans les villes, avec de longs canaux : les aqueducs.', source: 'https://fr.vikidia.org/wiki/Aqueduc' },
        { id: 'gard', question: 'Que transportait le pont du Gard, tout en haut ?', reponses: [['De l’eau', 'goutte'], ['Des trains', 'route'], ['Des moutons', 'mouton.png']],
          texte: 'Le pont du Gard portait l’eau jusqu’à la ville de Nîmes. Son chemin faisait environ 50 kilomètres !', source: 'https://fr.vikidia.org/wiki/Aqueduc' },
        { id: 'goutte', question: 'Comment arroser sans gaspiller l’eau ?', reponses: [['Goutte à goutte', 'goutte'], ['Avec un énorme seau', 'seau.png'], ['En plein soleil', 'soleil']],
          texte: 'Avec un tuyau percé de petits trous, l’eau tombe goutte à goutte au pied de chaque plante.', source: 'https://fr.vikidia.org/wiki/Irrigation' },
        { id: 'puits', texte: 'On peut aussi chercher l’eau sous la terre, en creusant un puits.', source: 'https://fr.vikidia.org/wiki/Irrigation' },
        { id: 'noria', texte: 'La noria est une grande roue avec des petits seaux. La rivière la fait tourner, et elle monte l’eau toute seule.', source: 'https://fr.vikidia.org/wiki/Irrigation' },
        { id: 'ombre', question: 'Que font les grandes plantes pour les petites ?', reponses: [['Elles leur font de l’ombre', 'feuille'], ['Elles leur racontent des histoires', 'carnet'], ['Elles les arrosent', 'arrosoir.png']],
          texte: 'À l’ombre des grandes plantes, la terre des petites garde son eau plus longtemps.', source: 'https://fr.vikidia.org/wiki/Irrigation' },
        { id: 'ane', texte: 'Dans certains pays, un âne aide à sortir l’eau du puits. Il marche et tire sur la corde.', source: 'https://fr.vikidia.org/wiki/Irrigation' },
      ],
    },
    enclos: {
      nom: 'Enclos', icone: 'l-enclos',
      liste: [
        { id: 'berger', question: 'Comment s’appelle la personne qui garde les moutons ?', reponses: [['Le berger', 'mouton.png'], ['Le boulanger', 'd-pain.png'], ['Le facteur', 'route']],
          texte: 'C’est le berger, ou la bergère. Un chien l’aide souvent à garder les moutons.', source: 'https://fr.vikidia.org/wiki/Berger' },
        { id: 'nettoie', texte: 'En broutant, les moutons empêchent les broussailles de trop pousser. Cela aide à éviter les incendies.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'poids', question: 'Combien pèse un mouton ?', reponses: [['Plus lourd que toi', 'mouton.png'], ['Autant qu’une oie', 'oie.png'], ['Autant qu’une pomme', 'pomme']],
          texte: 'Un mouton pèse au moins 45 kilos. Les plus gros pèsent plus de 100 kilos !', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'ancien', texte: 'Les humains élèvent des moutons depuis plus de dix mille ans.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'prudent', question: 'Que fait le mouton devant un aliment nouveau ?', reponses: [['Il en goûte un tout petit peu', 'herbe.png'], ['Il mange tout', 'foin.png'], ['Il le cache', 'terre']],
          texte: 'Le mouton est prudent. Pendant plusieurs jours, il ne goûte qu’un tout petit peu d’un aliment nouveau.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'engrais', texte: 'Quand les moutons vont dans un champ après la moisson, leurs crottes nourrissent la terre.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'agneau', question: 'Combien de temps l’agneau grandit-il dans le ventre de sa maman ?', reponses: [['Environ cinq mois', 'mois'], ['Une journée', 'soleil'], ['Dix ans', 'heure']],
          texte: 'La brebis attend son petit pendant environ cinq mois. Elle en a un ou deux.', source: 'https://fr.vikidia.org/wiki/Mouton' },
        { id: 'compter', texte: 'Certaines personnes comptent des moutons dans leur tête pour s’endormir. Tu as déjà essayé ?', source: 'https://fr.vikidia.org/wiki/Mouton' },
      ],
    },
    mecanique: {
      nom: 'Atelier', icone: 'l-mecanique',
      liste: [
        { id: 'vieille', texte: 'La roue a été inventée il y a environ six mille ans !', source: 'https://fr.vikidia.org/wiki/Roue' },
        { id: 'bois', question: 'En quoi étaient les premières roues ?', reponses: [['En bois ou en pierre', 'cailloux'], ['En chocolat', 'chocolat'], ['En verre', 'goutte']],
          texte: 'Les premières roues étaient pleines et lourdes, en bois ou en pierre.', source: 'https://fr.vikidia.org/wiki/Roue' },
        { id: 'rayons', texte: 'Plus tard, on a inventé la roue avec des rayons, comme celle de ton vélo. Elle est bien plus légère.', source: 'https://fr.vikidia.org/wiki/Roue' },
        { id: 'levier', question: 'Pourquoi le cric peut-il soulever un tracteur ?', reponses: [['Il a un long bras', 'l-cric.png'], ['Il est magique', 'etoile'], ['Il est très lourd', 'cailloux']],
          texte: 'Avec un long bras, on pousse moins fort. On appelle cela un levier.', source: 'https://fr.vikidia.org/wiki/Levier' },
        { id: 'brouette', texte: 'La brouette aussi est un levier. Elle t’aide à porter des choses lourdes.', source: 'https://fr.vikidia.org/wiki/Levier' },
        { id: 'ciseaux', question: 'Lequel de ces outils est aussi un levier ?', reponses: [['Les ciseaux', 'ciseaux'], ['Le livre', 'carnet'], ['Le ballon', 'ballon.png']],
          texte: 'Les ciseaux, le casse-noix et la brouette sont des leviers. Ils rendent ton geste plus fort.', source: 'https://fr.vikidia.org/wiki/Levier' },
        { id: 'billes', texte: 'Au milieu des roues, il y a souvent de petites billes. Grâce à elles, la roue tourne plus facilement.', source: 'https://fr.vikidia.org/wiki/Roue' },
        { id: 'eau', texte: 'La roue sert aussi à autre chose. Dans le moulin à eau, elle tourne grâce à la rivière.', source: 'https://fr.vikidia.org/wiki/Roue' },
      ],
    },
    enquetes: {
      nom: 'Enquêtes', icone: 'l-enquetes',
      liste: [
        { id: 'empreinte', question: 'Comment s’appelle la marque qu’un pied laisse sur le sol ?', reponses: [['Une empreinte', 'loupe'], ['Une étiquette', 'carnet'], ['Une ombre', 'soleil']],
          texte: 'C’est une empreinte. Un objet peut aussi en laisser une, comme une clé dans de la pâte.', source: 'https://fr.vikidia.org/wiki/Empreinte' },
        { id: 'doigts', texte: 'Regarde le bout de tes doigts. Ces petites lignes sont à toi seul. Même les vrais jumeaux n’ont pas les mêmes !', source: 'https://fr.vikidia.org/wiki/Empreinte_digitale' },
        { id: 'sabot', question: 'À quoi ressemble le sabot du poney ?', reponses: [['À une chaussure dure', 'poney.png'], ['À un gant', 'main'], ['À un chapeau', 'soleil']],
          texte: 'Le sabot est comme une chaussure en corne. Il protège le bout du pied.', source: 'https://fr.vikidia.org/wiki/Sabot_(animal)' },
        { id: 'dinosaure', texte: 'On a retrouvé des empreintes de dinosaures dans la pierre. Elles ont des millions d’années !', source: 'https://fr.vikidia.org/wiki/Empreinte' },
        { id: 'ecrire', question: 'Avec quoi écrivait-on, il y a très longtemps ?', reponses: [['Une plume d’oie', 'oie.png'], ['Une carotte', 'carotte.png'], ['Un sabot', 'poney.png']],
          texte: 'On trempait une plume d’oie dans l’encre. Puis on a inventé la plume en métal, et enfin le stylo.', source: 'https://fr.vikidia.org/wiki/Plume' },
        { id: 'plumes', texte: 'Une plume est faite de la même matière que tes cheveux et tes ongles.', source: 'https://fr.vikidia.org/wiki/Plume' },
        { id: 'metier', question: 'Quel est le métier d’une personne qui résout des mystères ?', reponses: [['Détective', 'loupe'], ['Boulanger', 'd-pain.png'], ['Berger', 'mouton.png']],
          texte: 'C’est le détective. Il cherche des indices, il prend des photos, et il reste très discret.', source: 'https://fr.vikidia.org/wiki/D%C3%A9tective' },
        { id: 'lune', texte: 'Des humains ont marché sur la Lune. Ils y ont laissé leurs empreintes.', source: 'https://fr.vikidia.org/wiki/Empreinte' },
      ],
    },
    chien: {
      nom: 'Chien', icone: 'chien-noir',
      liste: [
        { id: 'loup', question: 'Quel animal sauvage est le cousin du chien ?', reponses: [['Le loup', 'loup.png'], ['Le lapin', 'lapin.png'], ['La chèvre', 'chevre.png']],
          texte: 'Le chien descend du loup. C’est le plus ancien compagnon des humains.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'egaree', texte: 'Le chien de berger retrouve les brebis perdues et les ramène au troupeau.', source: 'https://fr.vikidia.org/wiki/Chien_de_berger' },
        { id: 'flair', question: 'Quel est le grand talent du chien ?', reponses: [['Son nez', 'chien-brun.png'], ['Ses plumes', 'poule.png'], ['Ses cornes', 'chevre.png']],
          texte: 'Le chien sent bien mieux que nous. Son nez peut retrouver une personne perdue.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'metiers', texte: 'Des chiens aident les personnes aveugles à marcher dans la rue. On les appelle des chiens guides.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'pays', question: 'D’où vient le border collie, le chien noir et blanc des bergers ?', reponses: [['D’Angleterre et d’Écosse', 'mouton.png'], ['Du pôle Nord', 'flocon'], ['De la lune', 'lune']],
          texte: 'Il vient de la frontière entre l’Angleterre et l’Écosse. « Border » veut dire frontière en anglais.', source: 'https://fr.vikidia.org/wiki/Border_collie' },
        { id: 'races', texte: 'Il existe plus de 350 races de chiens. Les plus petits pèsent un kilo, comme un paquet de farine !', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'chiots', question: 'Comment s’appelle le bébé du chien ?', reponses: [['Le chiot', 'chien-fauve.png'], ['Le poussin', 'petit-poussin.png'], ['L’agneau', 'petit-agneau.png']],
          texte: 'C’est le chiot. Une chienne en a souvent entre quatre et douze à la fois.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'courir', texte: 'Un border collie a besoin de se promener plusieurs fois par jour. Il adore courir et apprendre.', source: 'https://fr.vikidia.org/wiki/Border_collie' },
      ],
    },
    petits: {
      nom: 'Petits', icone: 'petit-agneau',
      liste: [
        { id: 'premier-lait', texte: 'Le tout premier lait de la vache est très spécial. Il protège le veau contre les maladies.', source: 'https://www.reussir.fr/bovins-viande/le-colostrum-aliment-sante-du-veau' },
        { id: 'debout', question: 'Quand le poulain se met-il debout ?', reponses: [['Le jour de sa naissance', 'soleil'], ['Après un an', 'mois'], ['Jamais', 'fermer']],
          texte: 'Le poulain se lève vite : entre trente minutes et trois heures après sa naissance. Puis il boit le lait de sa maman.', source: 'https://equipedia.ifce.fr/bibliotheque/3._Guide__pocket_et_autres_pdf/3.3_Pockets/DIR-pocket-poulain-naissance-post-sevrage.pdf' },
        { id: 'oison', question: 'Comment s’appelle le petit de l’oie ?', reponses: [['L’oison', 'petit-oison.png'], ['Le lapereau', 'petit-lapereau.png'], ['Le veau', 'petit-veau.png']],
          texte: 'Le petit de l’oie s’appelle l’oison. Son papa s’appelle le jars.', source: 'https://fr.vikidia.org/wiki/Sexe_des_animaux' },
        { id: 'sept-jours', texte: 'Dans l’œuf, au bout de sept jours, le poussin a déjà des yeux, des ailes et des pattes.', source: 'https://fr.vikidia.org/wiki/Poussin' },
        { id: 'lapereau', question: 'Quel bébé naît sans poils et avec les yeux fermés ?', reponses: [['Le lapereau', 'petit-lapereau.png'], ['Le poulain', 'petit-poulain.png'], ['Le poussin', 'petit-poussin.png']],
          texte: 'C’est le lapereau. Ses poils poussent ensuite, et ses yeux s’ouvrent.', source: 'https://fr.vikidia.org/wiki/Lapin' },
        { id: 'filles', texte: 'Quand l’agneau est une fille, on dit l’agnelle. Quand le poulain est une fille, on dit la pouliche.', source: 'https://fr.vikidia.org/wiki/Sexe_des_animaux' },
        { id: 'bec', question: 'Comment le poussin sort-il de son œuf ?', reponses: [['Il tape avec son bec', 'petit-poussin.png'], ['Sa maman ouvre l’œuf', 'poule.png'], ['L’œuf fond', 'goutte']],
          texte: 'Il tape avec son bec, encore et encore. Quand il sort, il est très fatigué !', source: 'https://fr.vikidia.org/wiki/Poussin' },
        { id: 'onze-mois', texte: 'La jument porte son petit pendant onze mois. C’est presque une année entière !', source: 'https://fr.vikidia.org/wiki/Cheval' },
        { id: 'genisse', texte: 'Quand le petit de la vache est une fille, on l’appelle aussi la génisse.', source: 'https://fr.vikidia.org/wiki/Sexe_des_animaux' },
      ],
    },
    chat: {
      nom: 'Chat', icone: 'chat-roux',
      liste: [
        { id: 'griffes', question: 'Combien de griffes le chat a-t-il ?', reponses: [['Dix-huit', 'chat-roux.png'], ['Deux', 'oiseau'], ['Cent', 'cailloux']],
          texte: 'Il en a dix-huit : cinq à chaque patte de devant, et quatre à chaque patte de derrière.', source: 'https://fr.vikidia.org/wiki/Chat' },
        { id: 'lait', question: 'Que faut-il donner à boire au chat ?', reponses: [['De l’eau', 'goutte'], ['Du lait', 'd-lait.png'], ['Du jus', 'd-jus.png']],
          texte: 'Le lait de vache donne mal au ventre au chat. Il lui faut de l’eau bien fraîche.', source: 'https://fr.vikidia.org/wiki/Chat' },
        { id: 'sieste', texte: 'Le chat est un grand dormeur. Il peut dormir jusqu’à seize heures par jour !', source: 'https://fr.vikidia.org/wiki/Chat' },
        { id: 'langue', question: 'Avec quoi le chat fait-il sa toilette ?', reponses: [['Avec sa langue', 'chat-gris.png'], ['Avec du savon', 'fleur'], ['Avec sa queue', 'feuille']],
          texte: 'Sa langue est toute râpeuse, comme une petite brosse. Il se lave avec.', source: 'https://fr.vikidia.org/wiki/Chat' },
        { id: 'nuit', texte: 'Le chat ne voit pas dans le noir complet. Mais avec un tout petit peu de lumière, il voit très bien.', source: 'https://fr.vikidia.org/wiki/Chat' },
        { id: 'saut', texte: 'Le chat peut sauter jusqu’à un mètre quatre-vingts. C’est plus haut que beaucoup de grandes personnes !', source: 'https://fr.vikidia.org/wiki/Chat' },
        { id: 'ronron', question: 'Quand le chat ronronne-t-il souvent ?', reponses: [['Quand il se sent bien', 'chat-brun.png'], ['Quand il nage', 'goutte'], ['Quand il vole', 'oiseau']],
          texte: 'Il ronronne quand il se sent bien, en confiance. Écoute bien, c’est tout doux.', source: 'https://fr.vikidia.org/wiki/Chat' },
        { id: 'moustaches', texte: 'Le chat a de longs poils sur le museau et au-dessus des yeux. Ils lui servent à sentir ce qui est tout près. On ne les coupe jamais !', source: 'https://fr.vikidia.org/wiki/Vibrisse' },
        { id: 'flair', texte: 'Le chat peut sentir ses croquettes à plusieurs mètres, même à travers un mur.', source: 'https://fr.vikidia.org/wiki/Chat' },
      ],
    },
    niche: {
      nom: 'Soins du chien', icone: 'chien-fauve',
      liste: [
        { id: 'chocolat', question: 'Quel aliment est un poison pour le chien ?', reponses: [['Le chocolat', 'chocolat'], ['Les croquettes', 'croquettes.png'], ['L’eau', 'goutte']],
          texte: 'Le chocolat est très dangereux pour le chien. Même s’il te regarde avec de grands yeux, on ne lui en donne jamais.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'repas', texte: 'Quand un chien mange ou dort, on le laisse tranquille. On joue avec lui après.', source: 'https://www.vidal.fr/sante/enfants/prevention-accidents/animaux-domestiques/griffures-morsures.html' },
        { id: 'oreilles', question: 'Que veut dire un chien qui baisse les oreilles ?', reponses: [['Il a peur', 'chien-noir.png'], ['Il a chaud', 'soleil'], ['Il veut voler', 'oiseau']],
          texte: 'Un chien qui baisse les oreilles a peur. On s’éloigne doucement.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'os', texte: 'On ne donne pas d’os de poulet au chien : ils peuvent le blesser.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'grogne', texte: 'Quand un chien montre les dents et gronde, il prévient : « Laisse-moi tranquille ! »', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'nez', question: 'Qui sent le mieux les odeurs ?', reponses: [['Le chien', 'chien-brun.png'], ['Toi', 'main'], ['La poule', 'poule.png']],
          texte: 'Le nez du chien est au moins quarante fois plus fort que le nôtre.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'deux-mois', texte: 'Le chiot grandit environ deux mois dans le ventre de sa maman.', source: 'https://fr.vikidia.org/wiki/Chien' },
        { id: 'inconnu', question: 'Tu vois un chien que tu ne connais pas. Que fais-tu ?', reponses: [['Je ne m’approche pas', 'main'], ['Je cours vers lui', 'route'], ['Je crie très fort', 'son']],
          texte: 'On ne s’approche pas d’un chien que l’on ne connaît pas. On reste calme, et on le laisse venir.', source: 'https://www.vidal.fr/sante/enfants/prevention-accidents/animaux-domestiques/griffures-morsures.html' },
      ],
    },
    remorque: {
      nom: 'Remorque', icone: 'l-remorque',
      liste: [
        { id: 'frais', question: 'On pose un œuf très frais dans un verre d’eau. Que fait-il ?', reponses: [['Il coule', 'reculer'], ['Il flotte', 'avancer'], ['Il fond', 'flocon']],
          texte: 'Un œuf très frais coule. Avec le temps, l’air prend plus de place dedans, et l’œuf finit par flotter.', source: 'https://fr.vikidia.org/wiki/%C5%92uf' },
        { id: 'numero', texte: 'Un chiffre est écrit sur la coquille des œufs du magasin. Il dit comment vit la poule. Avec un 1, elle peut sortir dans l’herbe.', source: 'https://fr.vikidia.org/wiki/%C5%92uf' },
        { id: 'routier', question: 'Comment s’appelle la personne qui conduit un gros camion ?', reponses: [['Le chauffeur routier', 'route'], ['Le berger', 'mouton.png'], ['Le meunier', 'd-farine.png']],
          texte: 'C’est le chauffeur routier. Il lui faut un permis spécial. Certains partent plusieurs jours, loin de chez eux.', source: 'https://fr.vikidia.org/wiki/Camion' },
        { id: 'semi', texte: 'Certains camions se plient au milieu. Devant, il y a la cabine. Derrière, elle tire une très longue remorque.', source: 'https://fr.vikidia.org/wiki/Camion' },
        { id: 'torchis', question: 'Avec quoi peut-on faire un mur ?', reponses: [['De la paille et de la terre', 'paille.png'], ['De la soupe et du pain', 'd-soupe.png'], ['Du lait et du miel', 'd-miel.png']],
          texte: 'On mélange de la paille et de la terre argileuse. Cela s’appelle le torchis. De vieilles maisons ont des murs comme cela !', source: 'https://fr.vikidia.org/wiki/Paille' },
        { id: 'molle', texte: 'Les tortues et les serpents pondent aussi des œufs. Mais leur coquille est plutôt molle.', source: 'https://fr.vikidia.org/wiki/%C5%92uf' },
        { id: 'taille', question: 'Que veulent dire S, M, L et XL sur une boîte d’œufs ?', reponses: [['La taille des œufs', 'oeufs.png'], ['Le nom des poules', 'poule.png'], ['La couleur des œufs', 'fleur']],
          texte: 'Ces lettres donnent la taille. S, c’est un petit œuf. XL, c’est un très gros œuf.', source: 'https://fr.vikidia.org/wiki/%C5%92uf' },
        { id: 'couverture', texte: 'La paille garde bien la chaleur. On peut la mettre dans les murs d’une maison pour avoir moins froid.', source: 'https://fr.vikidia.org/wiki/Paille' },
      ],
    },
    meteo: {
      nom: 'Météo', trace: 'pluie',
      liste: [
        { id: 'arc', question: 'Que faut-il pour voir un arc-en-ciel ?', reponses: [['De la pluie et du soleil', 'soleil'], ['De la neige et du vent', 'flocon'], ['La nuit et la lune', 'lune']],
          texte: 'Il faut de la pluie et du soleil en même temps. Pour le voir, tu dois avoir le soleil dans le dos.', source: 'https://fr.vikidia.org/wiki/Arc-en-ciel' },
        { id: 'brouillard', texte: 'Le brouillard est un nuage qui touche le sol. Quand tu marches dedans, tu marches dans un nuage !', source: 'https://fr.vikidia.org/wiki/Brouillard' },
        { id: 'girouette', question: 'À quoi sert une girouette, sur un toit ?', reponses: [['À voir d’où vient le vent', 'vent'], ['À compter les nuages', 'brouillard'], ['À arrêter la pluie', 'pluie']],
          texte: 'La girouette tourne avec le vent. Elle montre d’où il vient.', source: 'https://fr.vikidia.org/wiki/Vent' },
        { id: 'poussiere', texte: 'Dans un nuage, chaque goutte de pluie se forme autour d’un tout petit grain de poussière.', source: 'https://fr.vikidia.org/wiki/Pluie' },
        { id: 'couleurs', question: 'Combien de couleurs compte-t-on dans l’arc-en-ciel ?', reponses: [['Sept', 'arc'], ['Deux', 'feuille'], ['Cent', 'soleil']],
          texte: 'On en compte sept : rouge, orange, jaune, vert, bleu, indigo et violet.', source: 'https://fr.vikidia.org/wiki/Arc-en-ciel' },
        { id: 'moulin', texte: 'Le vent travaille pour nous. Il fait tourner les ailes des moulins, et aussi les éoliennes qui donnent de l’électricité.', source: 'https://fr.vikidia.org/wiki/Vent' },
        { id: 'bruine', question: 'Comment s’appelle une pluie aux gouttes minuscules ?', reponses: [['La bruine', 'goutte'], ['L’avalanche', 'flocon'], ['La girouette', 'vent']],
          texte: 'C’est la bruine. Ses gouttes sont plus petites qu’un demi-millimètre.', source: 'https://fr.vikidia.org/wiki/Pluie' },
        { id: 'congere', texte: 'Quand le vent pousse la neige dans un coin abrité, il fait un gros tas. On l’appelle une congère.', source: 'https://fr.vikidia.org/wiki/Neige' },
      ],
    },
    printemps: {
      nom: 'Printemps', trace: 'fleur',
      liste: [
        { id: 'hirondelle', question: 'L’hirondelle revient au printemps. Avec quoi fait-elle son nid ?', reponses: [['Avec de la boue', 'goutte'], ['Avec des cailloux', 'cailloux'], ['Avec de la neige', 'flocon']],
          texte: 'L’hirondelle fait son nid avec de la boue et des brins de paille. Elle aime l’accrocher sous le toit des étables.', source: 'https://fr.vikidia.org/wiki/Hirondelle_rustique' },
        { id: 'pommier', texte: 'Le pommier fait d’abord des fleurs, puis des pommes. Les abeilles l’aident en portant le pollen de fleur en fleur.', source: 'https://fr.vikidia.org/wiki/Pommier' },
        { id: 'danse', question: 'Comment l’abeille dit-elle à ses sœurs où sont les fleurs ?', reponses: [['Elle danse', 'fleur'], ['Elle dessine', 'carnet'], ['Elle crie', 'son']],
          texte: 'De retour à la ruche, l’abeille danse. Ses sœurs comprennent alors où trouver les fleurs.', source: 'https://espace-sciences.org/juniors/animaux/l-indispensable-abeille' },
      ],
    },
    ete: {
      nom: 'Été', trace: 'soleil',
      liste: [
        { id: 'long-jour', question: 'Quand le jour dure-t-il le plus longtemps ?', reponses: [['Au début de l’été', 'soleil'], ['En plein hiver', 'flocon'], ['En automne', 'feuille']],
          texte: 'Le jour le plus long de l’année arrive vers le 21 juin. C’est le début de l’été.', source: 'https://www.cite-espace.com/actualites-spatiales/quest-ce-que-le-solstice-dete/' },
        { id: 'reunion', texte: 'Quand c’est l’hiver en France, c’est l’été à l’île de La Réunion. Les saisons y sont à l’envers !', source: 'https://fr.vikidia.org/wiki/Saison' },
        { id: 'cigale', question: 'Chez les cigales, qui chante pendant l’été ?', reponses: [['Le papa', 'son'], ['La maman', 'fleur'], ['Les œufs', 'oeufs.png']],
          texte: 'Seul le mâle chante. Il fait tout ce bruit pour attirer la femelle.', source: 'https://fr.vikidia.org/wiki/Cigale' },
      ],
    },
    automne: {
      nom: 'Automne', trace: 'feuille',
      liste: [
        { id: 'feuilles', question: 'Pourquoi voit-on du jaune et du rouge sur les feuilles en automne ?', reponses: [['Le vert s’en va', 'feuille'], ['La pluie les peint', 'goutte'], ['Le soleil les brûle', 'soleil']],
          texte: 'En automne, le vert des feuilles disparaît peu à peu. On voit alors les couleurs qui étaient cachées dessous.', source: 'https://espace-sciences.org/juniors/questions/pourquoi-les-feuilles-changent-de-couleur' },
        { id: 'ecureuil', texte: 'En automne, l’écureuil ramasse des noisettes et des glands. Il en enterre un peu partout pour l’hiver.', source: 'https://espace-sciences.org/juniors/animaux/le-petit-acrobate-roux' },
        { id: 'voyage', question: 'Où vont les hirondelles avant le grand froid ?', reponses: [['En Afrique', 'oiseau'], ['Sous la terre', 'terre'], ['Au pôle Nord', 'flocon']],
          texte: 'Les hirondelles s’envolent vers l’Afrique, où il y a beaucoup d’insectes. Elles parcourent plus de six mille kilomètres !', source: 'https://fr.vikidia.org/wiki/Hirondelle_rustique' },
      ],
    },
    hiver: {
      nom: 'Hiver', trace: 'flocon',
      liste: [
        { id: 'six', question: 'Combien de branches a un flocon de neige en étoile ?', reponses: [['Six', 'flocon'], ['Trois', 'pousse'], ['Cent', 'soleil']],
          texte: 'Un flocon en étoile a toujours six branches. Et on ne trouve jamais deux flocons tout à fait pareils !', source: 'https://www.espace-sciences.org/archives/comment-se-forment-les-flocons-de-neige' },
        { id: 'couverture', texte: 'La neige protège les petites plantes, comme une couverture. L’air enfermé entre les flocons arrête le froid.', source: 'https://www.futura-sciences.com/planete/questions-reponses/plante-neige-protege-t-elle-plantes-gel-18018/' },
        { id: 'herisson', question: 'Que fait le hérisson pendant l’hiver ?', reponses: [['Il dort dans son nid', 'lune'], ['Il part en voyage', 'route'], ['Il nage dans l’étang', 'goutte']],
          texte: 'Le hérisson passe l’hiver endormi dans un nid de feuilles et de mousse. Son cœur bat alors tout doucement.', source: 'https://fr.vikidia.org/wiki/H%C3%A9risson' },
      ],
    },
  };

  /* Prochaine découverte, dans l'ordre de la série. Quand tout a été vu, la série recommence. */
  function suivante(suivi, serie) {
    const connus = serie.liste.map((d) => d.id);
    suivi.tour = suivi.tour.filter((id) => connus.includes(id));
    suivi.vues = suivi.vues.filter((id) => connus.includes(id));
    if (suivi.tour.length >= connus.length) suivi.tour = [];
    return serie.liste.find((d) => !suivi.tour.includes(d.id));
  }

  function ranger(suivi, id) {
    if (!suivi.tour.includes(id)) suivi.tour.push(id);
    if (!suivi.vues.includes(id)) suivi.vues.push(id);
  }

  const melanger = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  /* Affiche la découverte par-dessus l'atelier, puis appelle fini(). */
  function montrer(parent, atelier, suivi, fini, gain = null) {      // gain : paniers gagnés avec ce travail ; 0 : le dire ; null : rien à dire
    window.Sons.jouer('reussite');
    const serie = SERIES[atelier], d = suivante(suivi, serie);
    const numero = new Set([...suivi.vues, d.id]).size;
    const pied = h('div.pied', {}, h('span', {}, `Découverte ${numero} sur ${serie.liste.length}`), gain ? h('b.gain', {}, trace('panier'), `+ ${gain} panier${gain > 1 ? 's' : ''}`) : gain === 0 ? h('span.gain.sans', {}, 'Pas de panier cette fois') : null,
      bouton('Ranger au carnet', 'carnet', () => { window.Voix.arreter(); ranger(suivi, d.id); boite.remove(); fini(); }));
    const corps = h('div.decouverte', { role: 'dialog', 'aria-modal': 'true', 'aria-label': d.question ? 'Devinette' : 'Le savais-tu ?', tabindex: '-1' });
    const boite = h('div.voile', {}, corps);

    if (d.question) {
      const choix = melanger(d.reponses);
      const lue = `${d.question} ${choix.map((r) => r[0]).join(', ')} ?`;
      const zone = h('div', { 'aria-live': 'polite' });
      const boutons = choix.map((r) => h('button.reponse', { type: 'button', onclick: (ev) => {
        const juste = r === d.reponses[0], phrase = `${juste ? 'Oui !' : `La réponse est : ${d.reponses[0][0].toLowerCase()}.`} ${d.texte}`;
        boutons.forEach((b, i) => { b.disabled = true; if (choix[i] === d.reponses[0]) b.classList.add('juste'); });
        if (juste) window.Sons.jouer('juste');
        if (!juste) ev.currentTarget.classList.add('essayee');
        window.Voix.arreter();
        zone.append(h('div.explication', {}, h('p', {}, phrase), ecouter(phrase, 'l’explication')));
        corps.append(pied);
        pied.querySelector('button').focus({ preventScroll: true });
        corps.scrollTo({ top: corps.scrollHeight, behavior: 'smooth' });
      } }, r[1].endsWith('.png') ? icone(r[1].slice(0, -4)) : trace(r[1]), r[0]));
      corps.append(h('header', {}, h('h2', {}, 'Devinette'), ecouter(lue, 'la devinette')), h('p.question', {}, d.question), h('div.reponses', {}, boutons), zone);
    } else {
      corps.append(h('header', {}, trace('idee'), h('h2', {}, 'Le savais-tu\u00a0?'), ecouter(d.texte, 'la découverte')), h('p.question', {}, d.texte), pied);
    }
    parent.append(boite);
    corps.focus({ preventScroll: true });
  }

  window.Decouvertes = { SERIES, suivante, ranger, montrer };
})();
