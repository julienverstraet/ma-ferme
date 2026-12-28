/* Soins aux animaux gagnés : poney, chèvre, lapins et oies. Chacun a ses travaux, comme la vache et les moutons.
   Le moteur est dans js/parcours.js ; ici, on décrit seulement ce que l'on fait. */
(function () {
  'use strict';
  const A = window.Atelier, { definir } = window.Parcours;
  const PAILLE = { src: 'images/icones/brassee-paille.png', l: .15, ax: .5, ay: .22 }, FOIN = { src: 'images/icones/brassee-foin.png', l: .15, ax: .5, ay: .25 };
  const ARROSOIR = (piece = 'arrosoir') => ({ nom: 'L’arrosoir', piece, tenu: A.arrosoir(.15) });
  const PELLE = { nom: 'La pelle', piece: 'pelle', tenu: () => A.TENUS.pelle(.2) };
  /* Le décor de la saison, dès que ses images sont calculées ; sinon celui de l'été. */
  const enHiver = (nom) => (f) => (window.LieuxMorceaux[`${nom}-${f.saison}`] ? `${nom}-${f.saison}` : nom);

  /* Demi-largeur du cou, de la tête, des oreilles et de la queue : js/betes-grandes.js. */
  const os = (nom, n = '') => window.BetesGrandes[nom][n].os;
  /* Les gestes communs aux grands animaux. */
  const fumier = (quoi = 'fumier') => ({ id: 'fumier', nom: 'Fumier', icone: 'pelle', fini: 'Le sol est propre !', etapes: [
    { id: 'fumier', type: 'porter', objet: 'pelle', cibles: ['sale0', 'sale1', 'sale2'], vers: 'recipient', charge: () => A.TENUS.pellePleine(.2),
      prendre: 'Prends la pelle.', dire: `Ramasse le ${quoi} avec la pelle.`, vider: 'Vide la pelle dans la brouette.' }] });
  const litiere = { id: 'paille', nom: 'Paille', icone: 'paille', avant: 'fumier', trop: 'On nettoie d’abord le sol. Ensuite, on met la paille propre.', fini: 'La paille est propre et douce.', etapes: [
    { id: 'paille', type: 'poser', objet: 'paille', cibles: ['coin0', 'coin1', 'coin2'], prendre: 'Prends une brassée de paille.', dire: 'Étale la paille propre par terre.' }] };
  const foin = { id: 'foin', nom: 'Foin', icone: 'foin', fini: 'La mangeoire est pleine.', etapes: [
    { id: 'foin', type: 'poser', objet: 'foin', cibles: ['mangeoire'], n: 3, content: true, prendre: 'Prends une brassée de foin.', dire: 'Mets le foin dans la mangeoire.' }] };
  const eau = (ou = 'la bassine') => ({ id: 'eau', nom: 'Eau', icone: 'arrosoir', fini: 'L’eau est bien fraîche.', etapes: [
    { id: 'eau', type: 'outil', objet: 'arrosoir', geste: 'arroser', cibles: ['bassine'], n: 2, duree: 900, son: 'poser', prendre: 'Prends l’arrosoir.', dire: `Verse de l’eau dans ${ou}.` }] });
  const brosser = (nom) => ({ id: 'brosser', nom: 'Brosser', icone: 'brosse', fini: `${nom} est tout propre !`, etapes: [
    { id: 'brosser', type: 'frotter', objet: 'brosse', sur: 'bete', boue: 'boue', nom: `Brosser ${nom}`, content: true, prendre: 'Prends la brosse.', dire: `Frotte ${nom} partout où il y a de la boue.` }] });
  const OBJETS = { pelle: PELLE, paille: { nom: 'La paille', piece: 'ballot', reserve: true, fond: true, tenu: PAILLE }, foin: { nom: 'Le foin', piece: 'foinbotte', reserve: true, fond: true, tenu: FOIN }, arrosoir: ARROSOIR(), brosse: { nom: 'La brosse', piece: 'brosse', tenu: () => A.TENUS.brosse(.08) } };
  const sales = (n = 3) => Object.fromEntries(Array.from({ length: n }, (_, i) => [[`sale${i}`, { nom: `Un tas de fumier, numéro ${i + 1}`, piece: `crotte${i}` }], [`coin${i}`, { nom: `Le sol, endroit numéro ${i + 1}`, pt: `sale${i}`, r: [.085, .05] }]]).flat());
  const salete = (v) => [0, 1, 2].filter((i) => !v.fait('fumier', i)).map((i) => 'crotte' + i);
  const etalee = (v) => [0, 1, 2].filter((i) => v.fait('paille', i)).map((i) => 'paille' + i);
  const niveau = (nom, n) => (n ? [nom + n] : []);

  definir('poney', {
    nom: 'Le box du poney', icone: 'poney', alt: 'Le poney dans son box, avec sa mangeoire, une brouette et une bassine', scene: () => 'poney',
    gain: { fumier: 2 }, paniers: 1, invite: '{poney} t’attend', repos: 'Propre et bien nourri',
    travaux: () => [fumier(), litiere, { ...brosser('{poney}'), fini: '{poney} a le poil tout brillant !' },
      { id: 'sabots', nom: 'Sabots', icone: 'poney', avant: 'brosser', trop: 'On brosse d’abord tout le corps. Ensuite, on s’occupe des sabots.', fini: 'Les quatre sabots sont propres.', etapes: [
        { id: 'sabots', type: 'outil', objet: 'brosse', geste: 'passer', cibles: ['sabot0', 'sabot1', 'sabot2', 'sabot3'], son: 'paille', content: true, prendre: 'Reprends la brosse.', dire: 'Brosse chaque sabot.' }] },
      foin, eau()],
    objets: () => OBJETS,
    cibles: () => ({ ...sales(), recipient: { nom: 'La brouette', piece: 'brouette0', pt: 'brouette' }, mangeoire: { nom: 'La mangeoire', r: [.125, .085] }, bassine: { nom: 'La bassine', r: [.095, .06] },
      ...Object.fromEntries([0, 1, 2, 3].map((i) => [`sabot${i}`, { nom: `Le sabot numéro ${i + 1}`, r: [.022, .032] }])) }),
    voir: (v) => [...salete(v), ...etalee(v), 'brouette' + v.n('fumier'), ...niveau('foin', v.n('foin')), v.n('eau') ? 'eau' : ''],
    animaux: () => [{ piece: 'bete', nom: '{poney}', cri: ['sabots', 1], repas: (v) => v.n('foin') > 0, ...os('poney'), vie: { baisse: .60, nez: .20, leve: .07, queue: .16 }, queueSeule: true }],
    fin: '{poney} est propre et content. Merci !',
  });

  definir('chevre', {
    nom: 'L’abri de la chèvre', icone: 'chevre', alt: 'La chèvre devant son abri en bois, avec sa mangeoire et une bassine', scene: () => 'chevre', decor: enHiver('chevre'),
    gain: { lait: 2 }, paniers: 1, invite: '{chevre} t’attend', repos: 'Propre et bien nourrie', derriere: ['seau0', 'seau1', 'seau2', 'seau3'],
    travaux: () => [fumier(), litiere, foin, eau(), { ...brosser('{chevre}'), fini: '{chevre} a le poil tout doux !' },
      { id: 'traire', nom: 'Traire', icone: 'seau', avant: 'brosser', trop: 'On brosse {chevre} avant de la traire. Ainsi, le lait reste propre.', fini: 'Le seau est plein de lait !', etapes: [
        { id: 'seau', type: 'poser', objet: 'seau', cibles: ['sous'], son: 'poser', prendre: 'Prends le seau vide.', dire: 'Pose le seau sous {chevre}.' },
        { id: 'traire', type: 'toucher', geste: 'traire', cibles: ['pis'], n: 9, chute: .10, son: 'lait', dire: 'Touche les pis de {chevre} pour faire couler le lait.' }] }],
    objets: () => ({ ...OBJETS, seau: { nom: 'Le seau vide', piece: 'seau-attend' } }),
    cibles: () => ({ ...sales(), recipient: { nom: 'La brouette', piece: 'brouette0', pt: 'brouette' }, mangeoire: { nom: 'La mangeoire', r: [.125, .085] }, bassine: { nom: 'La bassine', r: [.09, .06] }, sous: { nom: 'Sous {chevre}', pt: 'seau', r: [.045, .045] }, pis: { nom: 'Les pis de {chevre}', r: [.032, .045] } }),
    voir: (v) => [...salete(v), ...etalee(v), 'brouette' + v.n('fumier'), ...niveau('foin', v.n('foin')), v.n('eau') ? 'eau' : '', v.fini('seau') ? 'seau' + Math.floor(v.n('traire') / 3) : 'seau-attend'],
    animaux: () => [{ piece: 'bete', nom: '{chevre}', cri: ['mouton', 1.3], repas: (v) => v.n('foin') > 0, ...os('chevre'), vie: { baisse: .58, nez: .18, leve: .08, queue: .3 } }],
    fin: '{chevre} a bien mangé, et elle a donné du lait.',
  });

  definir('lapins', {
    nom: 'Le clapier', icone: 'lapin', alt: 'Trois lapins près de leur clapier, avec un râtelier, une gamelle et une écuelle', scene: () => 'lapins', decor: enHiver('lapins'),
    gain: { fumier: 1 }, paniers: 1, invite: '{lapin} t’attend', repos: 'Propres et bien nourris', derriere: ['paille0', 'paille1', 'foin1', 'foin2', 'foin3'],
    travaux: () => [
      { ...fumier('crottin'), nom: 'Crottes', fini: 'Le sol est propre !', etapes: [{ ...fumier().etapes[0], dire: 'Ramasse les petites crottes avec la pelle.', vider: 'Vide la pelle dans le bac vert.' }] },
      { ...litiere, etapes: [{ ...litiere.etapes[0], cibles: ['nid0', 'nid1'], dire: 'Mets de la paille propre dans le clapier.' }], fini: 'Le clapier est tout douillet.' },
      { ...foin, fini: 'Le râtelier est plein de foin.', etapes: [{ ...foin.etapes[0], cibles: ['ratelier'], dire: 'Mets le foin dans le râtelier.' }] },
      { id: 'legumes', nom: 'Légumes', icone: 'carotte', fini: 'Un bon repas de légumes !', etapes: [{ id: 'legumes', type: 'poser', objet: 'legumes', cibles: ['gamelle'], n: 3, content: true, prendre: 'Prends un légume dans le panier.', dire: 'Pose le légume dans la gamelle.' }] },
      eau('l’écuelle'),
      { id: 'caresser', nom: 'Caresser', icone: 'lapin', fini: 'Les lapins aiment les gestes tout doux.', etapes: [{ id: 'caresser', type: 'toucher', geste: 'caresser', cibles: ['dos0', 'dos1', 'dos2'], son: 'lapin', dire: 'Caresse chaque lapin, tout doucement.' }] }],
    objets: () => ({ pelle: PELLE, paille: OBJETS.paille, foin: OBJETS.foin, arrosoir: OBJETS.arrosoir, legumes: { nom: 'Le panier de légumes', piece: 'legumes', reserve: true, fond: true, tenu: { src: 'images/icones/carotte.png', l: .07, ax: .5, ay: .2 } } }),
    cibles: () => ({ ...sales(), recipient: { nom: 'Le bac vert', piece: 'bac0', pt: 'bac' }, nid0: { nom: 'Le côté gauche du clapier', r: [.085, .05] }, nid1: { nom: 'Le côté droit du clapier', r: [.085, .05] }, ratelier: { nom: 'Le râtelier', r: [.075, .09] }, gamelle: { nom: 'La gamelle', r: [.07, .045] }, bassine: { nom: 'L’écuelle', pt: 'ecuelle', r: [.065, .055] },
      ...Object.fromEntries([0, 1, 2].map((i) => [`dos${i}`, { nom: `Le lapin numéro ${i + 1}`, pt: `corps-${i}`, piece: `bete${i}` }])) }),
    voir: (v) => [...salete(v), ...[0, 1].filter((i) => v.fait('paille', i)).map((i) => 'paille' + i), 'bac' + v.n('fumier'), ...niveau('foin', v.n('foin')), ...[0, 1, 2].filter((i) => i < v.n('legumes')).map((i) => 'mange' + i), v.n('eau') ? 'eau' : ''],
    animaux: () => [2, 0, 1].map((n) => ({ piece: 'bete' + n, n, nom: n === 1 ? '{lapin}' : 'le lapin', cri: ['lapin', 1], repas: (v) => n < 2 && v.n('legumes') > 0, ...os('lapins', n), vie: { baisse: n ? .3 : .05, leve: .07, souffle: .009 } })),
    fin: 'Les lapins ont bien mangé. {lapin} remue déjà le nez !',
  });

  definir('oies', {
    nom: 'La mare des oies', icone: 'oie', alt: 'Deux oies blanches près de leur petite maison et de l’étang', scene: () => 'oies', decor: enHiver('oies'),
    gain: { oeufs: 2 }, paniers: 1, invite: '{oie} t’attend', repos: 'Propres et bien nourries', derriere: ['paille0', 'paille1', 'oeuf0', 'oeuf1'],
    travaux: () => [
      { id: 'plumes', nom: 'Plumes', icone: 'oie', fini: 'Les belles plumes sont ramassées.', etapes: [{ id: 'plumes', type: 'cueillir', cibles: ['plume0', 'plume1', 'plume2', 'plume3'], vers: 'panier', dire: 'Ramasse les plumes tombées par terre.' }] },
      { id: 'oeufs', nom: 'Œufs', icone: 'oeufs', fini: 'Deux gros œufs dans le panier !', etapes: [{ id: 'oeufs', type: 'cueillir', cibles: ['oeuf0', 'oeuf1'], vers: 'panier', dire: 'Prends les œufs dans la petite maison.' }] },
      { ...litiere, avant: 'oeufs', trop: 'Prends d’abord les œufs. Ensuite, on met de la paille propre.', fini: 'Le nid est tout doux.', etapes: [{ ...litiere.etapes[0], cibles: ['nid0', 'nid1'], dire: 'Mets de la paille propre dans la petite maison.' }] },
      { id: 'eau', nom: 'Eau', icone: 'arrosoir', fini: 'L’eau est bien claire.', etapes: [
        { id: 'vider', type: 'toucher', cibles: ['bassine'], n: 1, son: 'poser', dire: 'L’eau est sale. Touche la bassine pour la vider.' },
        { id: 'eau', type: 'outil', objet: 'arrosoir', geste: 'arroser', cibles: ['bassine'], n: 2, duree: 900, son: 'poser', prendre: 'Prends l’arrosoir.', dire: 'Verse de l’eau propre dans la bassine.' }] },
      { id: 'grain', nom: 'Grain', icone: 'grain', fini: 'L’auge est pleine de grain.', etapes: [{ id: 'grain', type: 'outil', objet: 'grain', geste: 'verser', grain: 'grain', cibles: ['auge'], n: 3, son: 'grains', content: true, prendre: 'Prends le seau de grain.', dire: 'Verse le grain dans l’auge.' }] }],
    objets: () => ({ arrosoir: OBJETS.arrosoir, paille: OBJETS.paille, grain: { nom: 'Le seau de grain', piece: 'grain' } }),
    cibles: () => ({ panier: { nom: 'Le panier', piece: 'panier0', pt: 'panier' }, nid0: { nom: 'Le nid de gauche', r: [.06, .045] }, nid1: { nom: 'Le nid de droite', r: [.06, .045] }, bassine: { nom: 'La bassine', piece: 'sale', pt: 'bassine' }, auge: { nom: 'L’auge', r: [.125, .05] },
      ...Object.fromEntries([0, 1, 2, 3].map((i) => [`plume${i}`, { nom: `Une plume, numéro ${i + 1}` }])), oeuf0: { nom: 'Le premier œuf' }, oeuf1: { nom: 'Le deuxième œuf' } }),
    voir: (v) => [...[0, 1, 2, 3].filter((i) => !v.fait('plumes', i)).map((i) => 'plume' + i), ...[0, 1].filter((i) => !v.fait('oeufs', i)).map((i) => 'oeuf' + i), 'panier' + v.n('oeufs'), ...[0, 1].filter((i) => v.fait('paille', i)).map((i) => 'paille' + i), ...niveau('grain', v.n('grain')), v.n('eau') ? 'propre' : v.fini('vider') ? '' : 'sale'],
    animaux: () => [0, 1].map((n) => ({ piece: 'bete' + n, n, nom: n ? 'l’oie' : '{oie}', cri: ['oie', n ? 1.1 : 1], ...os('oies', n), vie: { baisse: .22, leve: .06, sens: n ? -1 : 1, queue: .16 } })),
    fin: '{oie} et son amie sont contentes. Elles ont donné deux œufs.',
  });
})();
