/* Animaux, saisons et vue d'ensemble de la ferme. Positions x, y : en fraction du décor 4:3 (0 = gauche ou haut, 1 = droite ou bas).
   r : largeur de la zone à toucher, en fraction de la largeur du décor ;
   h (facultatif) : sa hauteur, en fraction de la hauteur du décor. Sans h, la zone est carrée.
   Dans les phrases, {marguerite} est remplacé par le nom choisi par l'enfant. */
(function () {
  'use strict';
  const D = 'images/decors/4x3/';

  /* À changer à chaque mise en ligne : c'est ce que montre « Pour les parents », pour savoir quelle version a l'appareil. */
  window.Donnees = {
    VERSION: '15.6, du 2 janvier 2027',
    ANIMAUX: [
      { id: 'marguerite', espece: 'La vache noire et blanche' },
      { id: 'caramel', espece: 'La poule rousse' },
      { id: 'plume', espece: 'La poule blanche' },
      { id: 'reglisse', espece: 'La poule noire' },
      { id: 'noisette', espece: 'La poule marron' },
      { id: 'rubis', espece: 'La poule à queue noire' },
      { id: 'chien', espece: 'Le chien', si: 'chien' },      // adopté au pré (js/chien.js)
      /* cadeau : la récompense qui fait venir l'animal */
      { id: 'chat', espece: 'Le chat', cadeau: 'chat' },
      { id: 'lapin', espece: 'Le lapin', cadeau: 'lapins' },
      { id: 'oie', espece: 'L’oie', cadeau: 'oies' },
      { id: 'chevre', espece: 'La chèvre', cadeau: 'chevre' },
      { id: 'poney', espece: 'Le poney', cadeau: 'poney' },
    ],

    SAISONS: { printemps: 'Printemps', ete: 'Été', automne: 'Automne', hiver: 'Hiver' },

    FERME: {
      decor: D + 'ferme.webp', alt: 'Vue d’ensemble de la ferme en été',
      lieux: [
        { id: 'maison', nom: 'Maison', sous: 'Entrer et jouer', icone: 'maison', x: .136, y: .285 },
        { id: 'etable', nom: 'Étable et pré', icone: 'vache', x: .475, y: .318 },
        { id: 'poulailler', nom: 'Poulailler', icone: 'poule', x: .10, y: .63 },
        { id: 'potager', nom: 'Potager', icone: 'carotte', x: .36, y: .765 },
        { id: 'champs', nom: 'Champs', icone: 'moissonneuse', x: .82, y: .53 },
        { id: 'lieux', nom: 'Autres lieux', icone: 'l-moulin', x: .82, y: .765 },
        { id: 'missions', nom: 'Missions', icone: 'l-missions', x: .125, y: .80 },
      ],
      points: [{ cle: 'etang', x: .5575, y: .694, r: .160, h: .142, titre: 'L’étang', phrase: 'Les canards nagent, puis ils remontent se reposer sur la berge.', icone: 'canard', bruit: 'canard' }],
    },
  };
})();
