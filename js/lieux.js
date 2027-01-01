/* Les nouveaux lieux : moulin, cuisine, fromagerie, verger, rucher, serre, hangar et atelier mécanique. Le marché est dans js/marche.js.
   Le moteur est dans js/parcours.js ; ici, on décrit seulement ce que l'on fait. */
(function () {
  'use strict';
  const A = window.Atelier, { definir } = window.Parcours;
  const ARROSOIR = { nom: 'L’arrosoir', piece: 'arrosoir', tenu: A.arrosoir(.15) };
  const suite = (n) => Array.from({ length: n }, (_, i) => i);
  const vus = (nom, n) => suite(n).map((i) => nom + i);
  const niveau = (nom, n) => (n > 0 ? [nom + n] : []);
  const serie = (nom, n, fn) => Object.fromEntries(suite(n).map((i) => [nom + i, fn(i)]));

  /* --- Le moulin : le blé devient de la farine --- */
  definir('moulin', {
    nom: 'Le moulin', icone: 'l-moulin', alt: 'L’intérieur du moulin : un entonnoir, deux grosses meules et une roue à tourner', scene: () => 'moulin', libre: true,
    reposer: 'gauche', invite: 'Faire de la farine', question: 'On fait de la farine ?',
    choix: () => [{ id: 'farine', nom: 'De la farine', icone: 'd-farine', besoin: { ble: 3 }, gain: { farine: 3 }, paniers: 1, cle: 'moudre' }],
    travaux: () => [
      { id: 'ble', nom: 'Verser', icone: 'd-ble', fini: 'Tout le blé est dans l’entonnoir.', etapes: [
        { id: 'ble', type: 'poser', objet: 'sac', geste: 'verser', grain: 'ble', cibles: ['tremie'], n: 3, son: 'grains', prendre: 'Prends un sac de blé.', dire: 'Verse le blé dans l’entonnoir.' }] },
      { id: 'moudre', nom: 'Moudre', icone: 'l-moulin', avant: 'ble', trop: 'On verse d’abord le blé dans l’entonnoir.', fini: 'Les grains sont devenus de la farine !', etapes: [
        { id: 'moudre', type: 'tourner', n: 4, coule: ['farine', 'chute0', 'chute1'], apres: 4, bruit: 'brosse', nom: 'La roue du moulin : tourner', dire: 'Tourne la grande roue pour écraser les grains.' }] },
      { id: 'sac', nom: 'Remplir', icone: 'd-farine', avant: 'moudre', trop: 'On écrase d’abord les grains avec la roue.', fini: 'Le sac de farine est fermé.', etapes: [
        { id: 'sac', type: 'outil', objet: 'pelle', geste: 'verser', grain: 'farine', puise: { outil: 'pelle', contenu: 'farine', dans: 'bac' }, cibles: ['sac'], n: 3, son: 'grains', prendre: 'Prends la petite pelle.', dire: 'Prends de la farine et verse-la dans le sac.' },
        { id: 'fermer', type: 'toucher', cibles: ['sac'], n: 1, dire: 'Touche le sac pour le fermer.' }] }],
    objets: () => ({ sac: { nom: 'Le sac de blé', serie: ['sac0', 'sac1', 'sac2'] }, pelle: { nom: 'La petite pelle', piece: 'pelle' } }),
    cibles: () => ({ tremie: { nom: 'L’entonnoir du moulin', r: [.1, .1] }, sac: { nom: 'Le sac de farine', piece: 'plein0', pt: 'sac' }, bac: { nom: 'Le bac de farine', r: [.12, .07] } }),
    voir: (v) => { const m = v.n('moudre'); return [...niveau('ble', v.n('ble') - Math.floor(m / 10.7)), ...niveau('farine', Math.floor(m / 10.6) - v.puise('sac')), v.tourne ? 'chute' : '', v.fini('fermer') ? 'ferme' : 'plein' + v.n('sac')]; },
    fin: 'Bravo, meunier ! Les grains de blé sont devenus de la farine.',
  });

  /* --- La cuisine : pain ou soupe --- */
  const LEGUMES = ['carotte', 'tomate', 'citrouille', 'pois', 'radis', 'salade'];
  /* Trois légumes : les mêmes que ceux demandés par le village (js/projets.js). S'il en manque, la liste se complète : le voisin les prête. */
  const pourSoupe = (f) => [...new Set([...window.Projets.legumesSoupe(f), ...LEGUMES])].slice(0, 3);
  const dansSoupe = (f) => { const l = Object.keys(f.lieux.cuisine.pris).filter((k) => LEGUMES.includes(k)); return l.length === 3 ? l : LEGUMES.slice(0, 3); };
  definir('cuisine', {
    nom: 'La cuisine', icone: 'l-cuisine', alt: 'La cuisine de la ferme : une marmite, un grand bol et un four à pain', scene: () => 'cuisine', libre: true,
    invite: 'Faire du pain ou de la soupe',
    choix: (f) => [{ id: 'pain', nom: 'Du pain', icone: 'd-pain', besoin: { farine: 2 }, gain: { pain: 2 }, paniers: 1, cle: 'pain' },
      { id: 'soupe', nom: 'De la soupe', icone: 'd-soupe', besoin: Object.fromEntries(pourSoupe(f).map((k) => [k, 1])), gain: { soupe: 3 }, paniers: 1, cle: 'soupe' }],
    travaux: (f, c) => (c === 'soupe' ? [
      { id: 'eau', nom: 'Eau', icone: 'l-cruche', fini: 'L’eau chauffe dans la marmite.', etapes: [
        { id: 'eau', type: 'outil', objet: 'cruche', geste: 'verser', grain: 'eau', cibles: ['marmite'], n: 1, son: 'poser', duree: 1400, prendre: 'Prends la cruche d’eau.', dire: 'Verse l’eau dans la marmite.' }] },
      { id: 'legumes', nom: 'Légumes', icone: 'carotte', avant: 'eau', trop: 'On verse d’abord l’eau dans la marmite.', fini: 'Les légumes cuisent.', etapes: [
        { id: 'legumes', type: 'cueillir', cibles: ['leg0', 'leg1', 'leg2'], vers: 'marmite', son: 'poser', dire: 'Mets les légumes dans la marmite.' }] },
      { id: 'remuer', nom: 'Remuer', icone: 'l-louche', avant: 'legumes', trop: 'Mets d’abord les légumes dans la marmite.', fini: 'Hum, la soupe sent bon !', etapes: [
        { id: 'remuer', type: 'outil', objet: 'louche', geste: 'remuer', cibles: ['remous'], n: 4, son: 'poser', prendre: 'Prends la cuillère en bois.', dire: 'Remue la soupe.' }] },
      { id: 'servir', nom: 'Servir', icone: 'd-soupe', avant: 'remuer', trop: 'On remue d’abord la soupe.', fini: 'La soupe est servie !', etapes: [
        { id: 'servir', type: 'outil', objet: 'louche', geste: 'verser', grain: 'soupe', puise: { outil: 'louche', contenu: 'soupe', dans: 'remous', angle: 46 }, cibles: ['bol0', 'bol1', 'bol2'], son: 'poser', prendre: 'Prends la louche.', dire: 'Sers la soupe dans les trois bols.' }] },
    ] : [
      { id: 'pate', nom: 'Mélanger', icone: 'd-farine', fini: 'Tout est dans le bol.', etapes: [
        { id: 'farine', type: 'outil', objet: 'farine', geste: 'verser', grain: 'farine', cibles: ['bol'], n: 2, son: 'grains', prendre: 'Prends le sac de farine.', dire: 'Verse la farine dans le grand bol.' },
        { id: 'eau', type: 'outil', objet: 'cruche', geste: 'verser', grain: 'eau', cibles: ['bol'], n: 1, son: 'poser', prendre: 'Prends la cruche d’eau.', dire: 'Ajoute de l’eau.' },
        { id: 'levain', type: 'outil', objet: 'levain', geste: 'verser', grain: 'farine', cibles: ['bol'], n: 1, son: 'poser', prendre: 'Prends le petit pot de levain.', dire: 'Ajoute le levain : c’est lui qui fait gonfler le pain.' }] },
      { id: 'petrir', nom: 'Pétrir', icone: 'l-pate', avant: 'pate', trop: 'On met d’abord la farine, l’eau et le levain.', fini: 'La pâte a bien gonflé !', etapes: [
        { id: 'petrir', type: 'toucher', geste: 'petrir', cibles: ['bol'], n: 6, son: 'poser', dire: 'Pétris la pâte : appuie dessus plusieurs fois.' },
        { id: 'sortir', type: 'cueillir', cibles: ['bol'], vers: 'planche', image: () => 'boule0', dire: 'Prends la pâte et pose-la sur la planche.' },
        { id: 'lever', type: 'toucher', geste: 'caresser', cibles: ['planche'], n: 2, son: 'poser', dire: 'Arrondis la boule. Pendant ce temps, la pâte gonfle.' }] },
      { id: 'cuire', nom: 'Cuire', icone: 'd-pain', avant: 'petrir', trop: 'La pâte doit d’abord gonfler.', fini: 'Le pain est prêt. Il est encore chaud !', etapes: [
        { id: 'enfourner', type: 'cueillir', cibles: ['planche'], vers: 'four', image: () => 'boule2', dire: 'Mets la pâte dans le four.' },
        { id: 'dorer', type: 'toucher', cibles: ['four'], n: 2, son: 'poser', dire: 'Regarde dans le four : le pain devient doré.' },
        { id: 'defourner', type: 'cueillir', cibles: ['four'], vers: 'planche', image: () => 'pain', cache: () => ['four1'], dire: 'Sors le pain et pose-le sur la planche.' }] },
    ]),
    objets: (f, c) => ({ cruche: { nom: 'La cruche d’eau', piece: 'cruche' }, ...(c === 'soupe' ? { louche: { nom: 'La cuillère en bois', piece: 'louche' } } : { farine: { nom: 'Le sac de farine', piece: 'pot-farine' }, levain: { nom: 'Le pot de levain', piece: 'levain' } }) }),
    cibles: (f, c) => ({ bol: { nom: 'Le grand bol', r: [.095, .085] }, planche: { nom: 'La planche', r: [.09, .065] }, four: { nom: 'Le four', r: [.075, .07] }, marmite: { nom: 'La marmite', r: [.085, .085] }, remous: { nom: 'La soupe', r: [.075, .05] },
      ...serie('bol', 3, (i) => ({ nom: `Le bol numéro ${i + 1}`, r: [.04, .04] })), ...(c === 'soupe' ? Object.fromEntries(dansSoupe(f).map((k, i) => [`leg${i}`, { nom: `Un légume : ${k}`, piece: `leg${i}` }])) : {}) }),
    ajouts: (f, c) => (c === 'soupe' ? Object.fromEntries(dansSoupe(f).map((k, i) => { const [x, y] = window.LieuxMorceaux.cuisine.points['leg' + i]; return ['leg' + i, { src: `images/icones/${k}.png`, x: x + .012 + i * .012, y: y - .012, l: .062, k: 1 }]; })) : {}),
    voir: (v, f, c) => (c === 'soupe'
      ? ['pot-farine', 'levain', ...(v.n('remuer') > 1 ? ['soupe'] : v.n('eau') ? ['eaum'] : []), ...suite(3).filter((i) => !v.fait('legumes', i)).map((i) => 'leg' + i), ...suite(3).filter((i) => v.fait('servir', i)).map((i) => 'servi' + i)]
      : [v.fini('sortir') ? '' : v.n('petrir') > 1 ? 'b-pate' : v.n('eau') ? 'b-eau' : v.n('farine') ? 'b-farine' : '', v.fini('sortir') && !v.fini('enfourner') ? 'boule' + v.n('lever') : '', v.fini('enfourner') && !v.fini('defourner') ? (v.n('dorer') > 1 ? 'four1' : 'four0') : '', v.fini('defourner') ? 'pain' : '']),
    fin: (f, c) => (c === 'soupe' ? 'La soupe est prête. Bon appétit !' : 'Un bon pain bien doré, comme chez le boulanger !'),
  });

  /* --- La fromagerie : beurre ou fromage --- */
  definir('fromagerie', {
    nom: 'La fromagerie', icone: 'l-fromagerie', alt: 'La fromagerie : une baratte, un chaudron en cuivre et trois petits moules', scene: () => 'fromagerie', libre: true,
    invite: 'Faire du beurre ou du fromage',
    choix: () => [{ id: 'beurre', nom: 'Du beurre', icone: 'd-beurre', besoin: { lait: 2 }, gain: { beurre: 2 }, paniers: 1, cle: 'beurre' }, { id: 'fromage', nom: 'Du fromage', icone: 'd-fromage', besoin: { lait: 3 }, gain: { fromage: 3 }, paniers: 1, cle: 'fromage' }],
    travaux: (f, c) => (c === 'fromage' ? [
      { id: 'lait', nom: 'Lait', icone: 'd-lait', fini: 'Le lait devient épais.', etapes: [
        { id: 'lait', type: 'outil', objet: 'pot', geste: 'verser', grain: 'lait', cibles: ['chaudron'], n: 2, son: 'poser', prendre: 'Prends le pot de lait.', dire: 'Verse le lait dans le chaudron.' },
        { id: 'presure', type: 'outil', objet: 'presure', geste: 'verser', grain: 'lait', cibles: ['chaudron'], n: 1, son: 'poser', duree: 600, prendre: 'Prends la petite bouteille de présure.', dire: 'Ajoute un peu de présure : elle fait durcir le lait.' }] },
      { id: 'remuer', nom: 'Remuer', icone: 'l-louche', avant: 'lait', trop: 'On verse d’abord le lait et la présure.', fini: 'Le lait est devenu du caillé.', etapes: [
        { id: 'remuer', type: 'outil', objet: 'cuillere', geste: 'remuer', cibles: ['remous'], n: 4, son: 'poser', prendre: 'Prends la grande cuillère.', dire: 'Remue tout doucement.' }] },
      { id: 'mouler', nom: 'Mouler', icone: 'l-moule', avant: 'remuer', trop: 'On remue d’abord le lait.', fini: 'Les fromages ont pris leur forme.', etapes: [
        { id: 'mouler', type: 'outil', objet: 'cuillere', geste: 'verser', grain: 'lait', puise: { outil: 'louche', contenu: 'caille', dans: 'remous', angle: 46 }, duree: 700, cibles: ['moule0', 'moule1', 'moule2'], son: 'poser', prendre: 'Prends la grande louche.', dire: 'Remplis les trois moules.' },
        { id: 'saler', type: 'outil', objet: 'sel', geste: 'semer', grain: 'sel', cibles: ['moule0', 'moule1', 'moule2'], son: 'grains', prendre: 'Prends le sel.', dire: 'Mets un peu de sel sur chaque fromage.' }] },
      { id: 'ranger', nom: 'Ranger', icone: 'd-fromage', avant: 'mouler', trop: 'On remplit d’abord les moules.', fini: 'Les fromages vont mûrir sur l’étagère.', etapes: [
        { id: 'ranger', type: 'cueillir', cibles: ['moule0', 'moule1', 'moule2'], vers: 'etagere', places: ['range0', 'range1', 'range2'], image: (i) => 'fromage' + i, dire: 'Range les fromages sur l’étagère.' }] },
    ] : [
      { id: 'creme', nom: 'Crème', icone: 'd-lait', fini: 'La baratte est pleine de crème.', etapes: [
        { id: 'creme', type: 'outil', objet: 'pot', geste: 'verser', grain: 'lait', cibles: ['baratte'], n: 2, son: 'poser', prendre: 'Prends le pot de crème.', dire: 'Verse la crème dans la baratte.' }] },
      { id: 'battre', nom: 'Battre', icone: 'l-baratte', avant: 'creme', trop: 'On verse d’abord la crème dans la baratte.', fini: 'Regarde les petits morceaux de beurre !', etapes: [
        { id: 'battre', type: 'tourner', n: 5, bruit: 'eau', nom: 'La manivelle de la baratte : tourner', dire: 'Tourne la manivelle pour battre la crème.' }] },
      { id: 'former', nom: 'Former', icone: 'd-beurre', avant: 'battre', trop: 'On bat d’abord la crème.', fini: 'Une belle plaque de beurre !', etapes: [
        { id: 'sortir', type: 'cueillir', cibles: ['baratte'], vers: 'planche', image: () => 'motte', dire: 'Prends le beurre et pose-le sur la planche.' },
        { id: 'saler', type: 'outil', objet: 'sel', geste: 'semer', grain: 'sel', cibles: ['planche'], n: 1, son: 'grains', prendre: 'Prends le sel.', dire: 'Ajoute un peu de sel.' },
        { id: 'former', type: 'toucher', geste: 'petrir', cibles: ['planche'], n: 3, son: 'poser', dire: 'Appuie sur le beurre pour lui donner sa forme.' }] },
    ]),
    objets: (f, c) => ({ pot: { nom: c === 'fromage' ? 'Le pot de lait' : 'Le pot de crème', piece: 'pot' }, sel: { nom: 'Le sel', piece: 'sel' }, ...(c === 'fromage' ? { presure: { nom: 'La présure', piece: 'presure' }, cuillere: { nom: 'La grande cuillère', piece: 'cuillere' } } : {}) }),
    cibles: () => ({ chaudron: { nom: 'Le chaudron', r: [.085, .085] }, remous: { nom: 'Le lait du chaudron', r: [.075, .05] }, baratte: { nom: 'La baratte', r: [.06, .1] }, planche: { nom: 'La planche', r: [.08, .055] }, etagere: { nom: 'L’étagère', pt: 'range1', r: [.16, .05] }, ...serie('moule', 3, (i) => ({ nom: `Le moule numéro ${i + 1}`, piece: `moule${i}` })) }),
    voir: (v, f, c) => (c === 'fromage'
      ? ['tour0', ...suite(3).filter((i) => !v.fait('ranger', i)).map((i) => 'moule' + i), v.n('remuer') > 2 ? (v.fini('mouler') ? '' : 'caille') : 'lait' + v.n('lait'), ...suite(3).filter((i) => v.fait('mouler', i) && !v.fait('saler', i)).map((i) => 'rempli' + i), ...suite(3).filter((i) => v.fait('saler', i) && !v.fait('ranger', i)).map((i) => 'fromage' + i), ...suite(3).filter((i) => v.fait('ranger', i)).map((i) => 'range' + i)].filter((n) => n !== 'lait0')
      : ['presure', 'cuillere', 'moule0', 'moule1', 'moule2', v.fini('sortir') ? '' : v.n('battre') > 24 ? 'grumeaux' : niveau('creme', v.n('creme'))[0] || '', v.fini('sortir') ? (v.n('former') > 2 ? 'plaque' : 'motte') : '']),
    fin: (f, c) => (c === 'fromage' ? 'Trois petits fromages ! Ils vont mûrir tranquillement.' : 'Du bon beurre frais pour tes tartines !'),
  });

  /* --- Le verger : planter, cueillir, puis protéger en hiver --- */
  const VERGER = {
    printemps: {
      invite: 'Planter un pommier', cle: 'planter', gain: {}, fin: 'Ton petit pommier est planté. Il va grandir année après année.',
      travaux: [
        { id: 'planter', nom: 'Planter', icone: 'l-verger', fini: 'Le petit pommier est planté.', etapes: [
          { id: 'planter', type: 'poser', objet: 'scion', cibles: ['trou'], prendre: 'Prends le petit pommier.', dire: 'Pose le petit pommier dans le trou.' },
          { id: 'terre', type: 'porter', objet: 'pelle', cibles: ['tas'], vers: 'trou', charge: () => A.TENUS.pellePleine(.2), prendre: 'Prends la pelle.', dire: 'Prends de la terre avec la pelle.', vider: 'Mets la terre autour du petit pommier.' }] },
        { id: 'tuteur', nom: 'Attacher', icone: 'l-tuteur', avant: 'planter', trop: 'On plante d’abord le petit pommier.', fini: 'Le vent ne le fera pas tomber.', etapes: [
          { id: 'tuteur', type: 'poser', objet: 'piquet', cibles: ['tronc'], prendre: 'Prends le grand bâton. C’est un tuteur.', dire: 'Plante le tuteur près du tronc.' },
          { id: 'lien', type: 'toucher', cibles: ['tronc'], n: 1, dire: 'Touche le tronc pour l’attacher au tuteur.' }] },
        { id: 'eau', nom: 'Arroser', icone: 'arrosoir', avant: 'planter', trop: 'On plante d’abord le petit pommier.', fini: 'La terre est bien mouillée.', etapes: [
          { id: 'eau', type: 'outil', objet: 'arrosoir', geste: 'arroser', cibles: ['trou'], n: 2, son: 'poser', prendre: 'Prends l’arrosoir.', dire: 'Arrose le pied du petit pommier.' }] }],
      objets: { scion: { nom: 'Le petit pommier', piece: 'scion' }, pelle: { nom: 'La pelle', piece: 'pelle', tenu: () => A.TENUS.pelle(.2) }, piquet: { nom: 'Le tuteur', piece: 'piquet', prise: { ax: .5, ay: .5 } }, arrosoir: ARROSOIR },
      cibles: { trou: { nom: 'Le trou', r: [.09, .05] }, tas: { nom: 'Le tas de terre' }, tronc: { nom: 'Le tronc du petit pommier', r: [.05, .13] } },
      voir: (v) => [v.fini('terre') ? (v.n('eau') ? 'humide' : 'terre') : 'tas', v.fini('planter') ? 'plante' : '', v.fini('tuteur') ? 'tuteur' : '', v.fini('lien') ? 'lien' : ''],
    },
    ete: {
      invite: 'Les pommes sont mûres', cle: 'pommes', gain: { pomme: 4, jus: 3 }, fin: 'Des pommes à croquer et trois bouteilles de jus !',
      travaux: [
        { id: 'cueillir', nom: 'Cueillir', icone: 'd-pomme', fini: 'La cagette est pleine de pommes.', etapes: [
          { id: 'cueillir', type: 'cueillir', cibles: vus('pomme', 8), vers: 'cagette', son: 'poser', dire: 'Cueille les pommes rouges, bien mûres.' }] },
        { id: 'presser', nom: 'Presser', icone: 'd-jus', avant: 'cueillir', trop: 'On cueille d’abord les pommes.', fini: 'Le jus de pomme est prêt !', etapes: [
          { id: 'remplir', type: 'cueillir', cibles: ['c1', 'c3', 'c5', 'c7'], vers: 'pressoir', son: 'poser', dire: 'Mets des pommes dans le pressoir.' },
          { id: 'presser', type: 'tourner', n: 4, coule: ['jus', 'bec', 'v1'], apres: 6, nom: 'La roue du pressoir : tourner', dire: 'Tourne la roue pour écraser les pommes.' }] }],
      objets: {},
      cibles: { cagette: { nom: 'La cagette', r: [.105, .06] }, pressoir: { nom: 'Le pressoir', r: [.07, .08] }, ...serie('pomme', 8, (i) => ({ nom: `Une pomme mûre, numéro ${i + 1}` })), ...serie('c', 8, (i) => ({ nom: `Une pomme de la cagette, numéro ${i + 1}` })) },
      voir: (v) => { const m = v.n('presser'), n = v.n('cueillir'), pris = [1, 3, 5, 7].filter((_, i) => v.fait('remplir', i)); return [...suite(8).filter((i) => !v.fait('cueillir', i)).map((i) => 'pomme' + i), ...suite(n).filter((i) => !pris.includes(i)).map((i) => 'c' + i), 'plateau' + Math.min(2, Math.floor(m / 12)), v.n('remplir') > 1 && m < 28 ? 'pleine' : '', v.tourne && m > 6 ? 'filet' : '', ...suite(3).map((i) => (m > 9 + i * 10 ? 'pleine' : 'vide') + i)]; },
    },
    hiver: {
      invite: 'Protéger le pommier', cle: 'verger-hiver', gain: {}, fin: 'Le pommier dort bien au chaud, et les mésanges ont de quoi manger.',
      travaux: [
        { id: 'pailler', nom: 'Pailler', icone: 'paille', fini: 'Les racines n’auront pas froid.', etapes: [
          { id: 'pailler', type: 'poser', objet: 'paille', cibles: ['pied0', 'pied1', 'pied2'], prendre: 'Prends une brassée de paille.', dire: 'Mets la paille au pied du pommier.' }] },
        { id: 'graines', nom: 'Oiseaux', icone: 'grain', fini: 'Regarde, les mésanges arrivent !', etapes: [
          { id: 'graines', type: 'outil', objet: 'seau', geste: 'verser', grain: 'tournesol', haut: .13, cibles: ['mangeoire'], n: 2, son: 'grains', prendre: 'Prends le sac de graines.', dire: 'Verse des graines dans la mangeoire des oiseaux.' }] }],
      objets: { paille: { nom: 'La paille', piece: 'ballot', reserve: true, tenu: { src: 'images/icones/brassee-paille.png', l: .15, ax: .5, ay: .22 } }, seau: { nom: 'Le sac de graines', piece: 'seau' } },
      cibles: { mangeoire: { nom: 'La mangeoire des oiseaux', r: [.075, .07] }, ...serie('pied', 3, (i) => ({ nom: `Le pied du pommier, endroit numéro ${i + 1}`, r: [.06, .045] })) },
      voir: (v) => [...suite(3).filter((i) => v.fait('pailler', i)).map((i) => 'paille' + i), ...(v.n('graines') ? ['graines' + (v.n('graines') - 1)] : []), ...(v.fini('graines') ? ['mesange0', 'mesange1'] : [])],
    },
  };
  VERGER.automne = VERGER.ete;
  const saison = (f) => VERGER[f.saison];
  definir('verger', {
    nom: 'Le verger', icone: 'l-verger', alt: 'Le verger et son grand pommier', scene: (f) => 'verger-' + f.saison,
    invite: (f) => saison(f).invite, repos: 'Reviens à la prochaine saison',
    gain: (f) => saison(f).gain, paniers: 1, cle: (f) => saison(f).cle, travaux: (f) => saison(f).travaux.map((t) => ({ ...t, etapes: t.etapes.map((e) => ({ ...e })) })), objets: (f) => saison(f).objets, cibles: (f) => saison(f).cibles, voir: (v, f) => saison(f).voir(v), fin: (f) => saison(f).fin,
  });

  /* --- Le rucher : récolter le miel sans déranger les abeilles --- */
  definir('rucher', {
    nom: 'Le rucher', icone: 'l-rucher', alt: 'Des ruches de toutes les couleurs, et une table pour extraire le miel', scene: (f) => (f.saison === 'hiver' ? 'rucher-hiver' : 'rucher'), vide: ['toit'],
    invite: 'Récolter le miel', repos: 'Les abeilles refont du miel', dort: (f) => (f.saison === 'hiver' ? 'Les abeilles se tiennent chaud' : 'On leur laisse le miel'),
    ferme: (f) => (f.saison === 'hiver' ? 'En hiver, les abeilles restent dans la ruche et se serrent pour avoir chaud. On ne les dérange pas.' : f.saison === 'automne' ? 'En automne, les abeilles gardent leur miel pour l’hiver. On le récolte au printemps et en été.' : ''),
    gain: { miel: 3 }, paniers: 1, cle: 'miel', derriere: ['cadre0', 'cadre1', 'cadre2'],
    travaux: () => [
      { id: 'ouvrir', nom: 'Ouvrir', icone: 'l-enfumoir', fini: 'La ruche est ouverte, et les abeilles sont calmes.', etapes: [
        { id: 'enfumer', type: 'outil', objet: 'enfumoir', geste: 'enfumer', cibles: ['entree'], n: 3, son: 'poser', prendre: 'Prends l’enfumoir.', dire: 'Envoie un peu de fumée. Elle calme les abeilles.' },
        { id: 'toit', type: 'cueillir', cibles: ['toit'], vers: 'herbe', dire: 'Enlève le toit de la ruche.' }] },
      { id: 'cadres', nom: 'Cadres', icone: 'l-cadre', avant: 'ouvrir', trop: 'On calme d’abord les abeilles, puis on ouvre la ruche.', fini: 'Les cadres pleins de miel sont dans la cuve.', etapes: [
        { id: 'cadres', type: 'cueillir', cibles: ['cadre0', 'cadre1', 'cadre2'], vers: 'extracteur', image: (i) => 'leve' + i, cache: (i) => ['cadre' + i], dire: 'Porte les cadres de miel dans la grande cuve.' }] },
      { id: 'extraire', nom: 'Extraire', icone: 'd-miel', avant: 'cadres', trop: 'On met d’abord les cadres dans la cuve.', fini: 'Les trois pots sont pleins de miel.', etapes: [
        { id: 'extraire', type: 'tourner', n: 5, coule: ['miel', 'bec', 'pot-bec'], apres: 5, nom: 'La manivelle de la cuve : tourner', dire: 'Tourne la manivelle : le miel sort des cadres.' }] },
      { id: 'fermer', nom: 'Refermer', icone: 'l-rucher', avant: 'extraire', trop: 'On sort d’abord le miel des cadres.', fini: 'La ruche est refermée. Merci, les abeilles !', etapes: [
        { id: 'rendre', type: 'cueillir', cibles: ['extracteur'], vers: 'cadres', image: () => 'rayonvide', dire: 'Remets les cadres vides dans la ruche.' },
        { id: 'couvrir', type: 'cueillir', cibles: ['herbe'], vers: 'toit', image: () => 'toit', cache: () => ['toitpose'], dire: 'Repose le toit sur la ruche.' }] }],
    objets: () => ({ enfumoir: { nom: 'L’enfumoir', piece: 'enfumoir', prise: { bout: [.9, .12], ay: .45 } } }),
    cibles: () => ({ entree: { nom: 'L’entrée de la ruche', r: [.075, .035] }, toit: { nom: 'Le toit de la ruche', piece: 'toit', pt: 'toit' }, herbe: { nom: 'Le toit, dans l’herbe', piece: 'toitpose' }, cadres: { nom: 'La ruche ouverte', r: [.085, .05] }, extracteur: { nom: 'La grande cuve', r: [.06, .07] }, ...serie('cadre', 3, (i) => ({ nom: `Le cadre numéro ${i + 1}` })) }),
    voir: (v) => { const m = v.n('extraire'); return [v.fini('toit') && !v.fini('couvrir') ? 'toitpose' : 'toit', ...(v.fini('toit') && !v.fini('couvrir') ? (v.fini('rendre') ? vus('cadre', 3) : suite(3).filter((i) => !v.fait('cadres', i)).map((i) => 'cadre' + i)) : []), v.n('cadres') && !v.fini('rendre') ? 'cage' : '', v.tourne && m > 5 ? 'filet' : '', v.fini('extraire') ? '' : m > 12 ? 'remplit1' : m > 5 ? 'remplit0' : 'sousbec', ...suite(3).map((i) => (m > 12 + i * 12 ? 'miel' : 'pot') + i)]; },
    fin: 'Trois pots de miel tout doré. Merci, les abeilles !',
  });
  /* Quelques abeilles vont et viennent, sans jamais piquer. */
  let vols = [];
  window.Parcours.DEFS.rucher.dessin = (c, { W, H, temps, P, calme }) => {
    if (!vols.length) vols = suite(7).map(() => ({ a: Math.random() * 7, r: .05 + Math.random() * .09, v: .6 + Math.random() * .7, k: Math.random() * 7 }));
    const [x0, y0] = P.entree;
    for (const o of vols) {
      const t = calme ? o.k : temps * o.v + o.a, x = (x0 + Math.cos(t) * o.r * 1.3 + Math.sin(t * 2.3 + o.k) * .02) * W, y = (y0 - .09 + Math.sin(t * 1.4 + o.k) * o.r) * H, l = W * .0042;
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - l * .2, y - l * .9, l * .55, l * (calme ? .9 : .5 + .5 * Math.abs(Math.sin(temps * 40 + o.k))), .5, 0, 7); c.fill();
      c.fillStyle = '#e5a11f'; c.beginPath(); c.ellipse(x, y, l * 1.25, l * .75, 0, 0, 7); c.fill(); c.fillStyle = '#3a2510'; c.fillRect(x - l * .45, y - l * .7, l * .35, l * 1.4); c.fillRect(x + l * .3, y - l * .65, l * .3, l * 1.3);
    }
  };

  /* --- La serre : de petits plants bien au chaud --- */
  definir('serre', {
    nom: 'La serre', icone: 'l-serre', alt: 'L’intérieur de la serre, avec quatre pots en terre cuite sur la table', scene: () => 'serre',
    invite: 'Faire pousser des plants', repos: 'Les plants grandissent', gain: { plants: 4 }, paniers: 1, cle: 'plants',
    travaux: () => [
      { id: 'terre', nom: 'Terre', icone: 'l-terreau', fini: 'Les quatre pots sont pleins.', etapes: [
        { id: 'terre', type: 'outil', objet: 'pelle', geste: 'verser', grain: 'terre', puise: { outil: 'pelle', contenu: 'terre', dans: 'terreau', angle: 74, sortie: .16 }, duree: 700, cibles: vus('pot', 4), son: 'paille', prendre: 'Prends la petite pelle.', dire: 'Mets de la terre dans chaque pot.' }] },
      { id: 'semer', nom: 'Semer', icone: 'sachets', avant: 'terre', trop: 'On remplit d’abord les pots de terre.', fini: 'Une graine dort dans chaque pot.', etapes: [
        { id: 'semer', type: 'outil', objet: 'sachet', geste: 'semer', grain: 'graine', cibles: vus('pot', 4), son: 'grains', prendre: 'Prends le sachet de graines.', dire: 'Mets une graine dans chaque pot.' }] },
      { id: 'eau', nom: 'Arroser', icone: 'arrosoir', avant: 'semer', trop: 'On met d’abord les graines.', fini: 'Au chaud dans la serre, les plants ont bien poussé !', etapes: [
        { id: 'eau', type: 'outil', objet: 'arrosoir', geste: 'arroser', duree: 700, cibles: vus('pot', 4), son: 'poser', prendre: 'Prends l’arrosoir.', dire: 'Arrose chaque pot.' },
        { id: 'eau2', type: 'outil', objet: 'arrosoir', geste: 'arroser', duree: 700, cibles: vus('pot', 4), son: 'poser', prendre: 'Reprends l’arrosoir.', dire: 'Les graines ont germé ! Arrose-les encore pour les faire grandir.' }] },
      { id: 'ranger', nom: 'Ranger', icone: 'd-plants', avant: 'eau', trop: 'Les plants doivent d’abord grandir.', fini: 'Les quatre plants sont dans la caisse.', etapes: [
        { id: 'ranger', type: 'cueillir', cibles: vus('pot', 4), vers: 'caisse', places: vus('case', 4), image: (i) => 'range' + i, cache: (i) => ['plant' + i, 'humide' + i], dire: 'Range les plants dans la caisse.' }] }],
    objets: () => ({ pelle: { nom: 'La petite pelle', piece: 'pelle' }, sachet: { nom: 'Le sachet de graines', piece: 'sachet' }, arrosoir: ARROSOIR }),
    cibles: () => ({ terreau: { nom: 'Le sac de terreau', piece: 'terreau', pt: 'terreau' }, caisse: { nom: 'La caisse', pt: 'case1', r: [.13, .06] }, ...serie('pot', 4, (i) => ({ nom: `Le pot numéro ${i + 1}`, r: [.05, .07] })) }),
    voir: (v) => ['terreau', ...suite(4).flatMap((i) => (v.fait('ranger', i) ? ['range' + i] : [v.fait('eau', i) ? 'humide' + i : v.fait('terre', i) ? 'terre' + i : '', v.fait('eau2', i) ? 'plant' + i : v.fait('eau', i) ? 'germe' + i : v.fait('semer', i) ? 'graine' + i : '']))],
    fin: 'Quatre beaux petits plants, prêts pour le potager !',
  });

  /* --- Le coin du compost : le fumier des animaux devient de la bonne terre --- */
  definir('compost', {
    nom: 'Le compost', icone: 'd-compost', alt: 'Le coin du compost : un grand bac en bois, une brouette et deux bacs du jardin', scene: () => 'compost', decor: (f) => (f.saison === 'ete' ? 'compost' : 'compost-' + f.saison), libre: true, reposer: 'gauche',
    invite: 'Nourrir la terre', question: 'On fait du compost ?', ferme: (f) => f.saison === 'hiver' && 'En hiver, le compost dort sous ses feuilles. Reviens au printemps.', dort: 'Dort jusqu’au printemps', vide: ['tasc', 'feuillesc', 'petit0', 'petit1'],
    choix: () => [{ id: 'compost', nom: 'Du compost', icone: 'd-compost', besoin: { fumier: 3 }, gain: { compost: 3 }, paniers: 1, cle: 'compost' }],
    travaux: () => [
      { id: 'charger', nom: 'Charger', icone: 'd-fumier', fini: 'Le fumier est dans le grand bac.', etapes: [
        { id: 'charger', type: 'porter', objet: 'pelle', cibles: vus('fumier', 3), vers: 'brouette', charge: () => A.TENUS.pellePleine(.2), prendre: 'Prends la pelle.', dire: 'Glisse la pelle sous le fumier.', vider: 'Vide la pelle dans la brouette.' },
        { id: 'basculer', type: 'toucher', cibles: ['brouette'], n: 1, son: 'poser', dire: 'La brouette est pleine ! Touche-la pour la vider dans le grand bac.' }] },
      { id: 'feuilles', nom: 'Compléter', icone: 'd-feuilles', avant: 'charger', trop: 'On met d’abord le fumier dans le grand bac.', fini: 'Fumier, feuilles et eau : tout y est.', etapes: [
        { id: 'feuilles', type: 'outil', objet: 'panier', geste: 'verser', grain: 'feuille', cibles: ['bac'], n: 1, prendre: 'Prends le panier de feuilles mortes.', dire: 'Verse les feuilles sur le fumier.' },
        { id: 'arroser', type: 'outil', objet: 'arrosoir', geste: 'arroser', cibles: ['bac'], n: 1, son: 'poser', prendre: 'Prends l’arrosoir.', dire: 'Mouille un peu le tas. Le compost aime rester humide.' }] },
      { id: 'melanger', nom: 'Mélanger', icone: 'pelle', avant: 'feuilles', trop: 'Il manque encore des feuilles et de l’eau.', fini: 'Le compost est prêt. Il sent bon la forêt !', etapes: [
        { id: 'melanger', type: 'outil', objet: 'pelle', geste: 'remuer', cibles: ['bac'], n: 3, prendre: 'Reprends la pelle.', dire: 'Remue bien le tas, pour y faire entrer de l’air.' },
        { id: 'attendre', type: 'attendre', dire: 'Maintenant, le tas doit se reposer plusieurs mois. Touche « Voir la suite ».' }] },
      { id: 'nourrir', nom: 'Nourrir', icone: 'd-compost', avant: 'melanger', trop: 'Le compost n’est pas encore prêt.', fini: 'Regarde comme les plantes grandissent !', etapes: [
        { id: 'remplir', type: 'porter', objet: 'pelle', cibles: ['mur0', 'mur1'], vers: 'seau', charge: () => A.TENUS.pellePleine(.2), prendre: 'Prends la pelle.', dire: 'Les petits vers ont bien travaillé. Prends du compost avec la pelle.', vider: 'Vide la pelle dans le seau.' },
        { id: 'nourrir', type: 'outil', objet: 'seau', geste: 'verser', grain: 'terre', cibles: vus('jardin', 2), son: 'poser', prendre: 'Prends le seau de compost.', dire: 'Verse du compost dans chaque bac du jardin.' }] }],
    objets: () => ({ pelle: { nom: 'La pelle', piece: 'pelle', tenu: A.TENUS.pelle(.2) }, panier: { nom: 'Le panier de feuilles mortes', piece: 'panier' }, arrosoir: ARROSOIR, seau: { nom: 'Le seau de compost', piece: 'seau2', quand: (v) => v.fini('remplir') } }),
    cibles: () => ({ ...serie('fumier', 3, (i) => ({ nom: `Le tas de fumier, partie ${i + 1}` })), brouette: { nom: 'La brouette', piece: 'brouette3', pt: 'brouette' }, bac: { nom: 'Le grand bac en bois', pt: 'composteur', r: [.12, .10] }, mur0: { nom: 'Le compost, à gauche', r: [.055, .06] }, mur1: { nom: 'Le compost, à droite', r: [.055, .06] }, seau: { nom: 'Le seau', piece: 'seau2', pt: 'seau' }, ...serie('jardin', 2, (i) => ({ nom: `Le bac du jardin numéro ${i + 1}`, pt: 'bac' + i, r: [.10, .08] })) }),
    voir: (v) => [...suite(3).filter((i) => !v.fait('charger', i)).map((i) => 'fumier' + i), 'brouette' + (v.fini('basculer') ? 0 : v.n('charger')),
      ...(v.fini('attendre') ? ['mur' + (2 - v.n('remplir')), v.n('remplir') ? '' : 'ver'] : v.n('melanger') ? ['melange' + (v.n('melanger') - 1)] : [v.fini('basculer') ? 'tasc' : '', v.fini('feuilles') ? 'feuillesc' : '']),
      v.fini('remplir') ? '' : 'seau' + v.n('remplir'), ...suite(2).flatMap((i) => (v.fait('nourrir', i) ? ['riche' + i, 'grand' + i] : ['petit' + i]))],
    fin: 'Le fumier est devenu de la bonne terre. Tu peux en donner aux plantes du potager.',
  });

  /* --- Le hangar : attacher le bon outil derrière le tracteur --- */
  const OUTILS = { charrue: ['La charrue', 'charrue', 'Elle retourne la terre', 'labourer'], semoir: ['Le semoir', 'semoir', 'Il sème les graines', 'semer'], citerne: ['La citerne', 'citerne', 'Elle arrose le champ', 'arroser'], remorque: ['La remorque', 'remorque', 'Elle transporte la paille', 'ramasser'] };
  const conseil = (f) => { const q = f.saison !== 'hiver' && f.champs.parcelles.find((p) => p.etape !== 'attendre'); return q ? Object.keys(OUTILS).find((id) => OUTILS[id][3] === q.etape) : 'charrue'; };
  definir('hangar', {
    nom: 'Le hangar', icone: 'l-hangar', alt: 'Le hangar aux machines, avec le tracteur rouge', scene: () => 'hangar', libre: true, derriere: ['charrue', 'semoir', 'citerne', 'remorque', 'goupillep', 'flexibles'],
    invite: 'Préparer le tracteur', question: (f) => { const c = conseil(f); return c ? `Quel outil veux-tu attacher ? Pour ton prochain champ, il faudra ${OUTILS[c][0].toLowerCase()}.` : 'Quel outil veux-tu attacher au tracteur ?'; },
    choix: (f) => Object.entries(OUTILS).map(([id, [nom, icone, texte]]) => ({ id, nom, icone, texte, conseil: conseil(f) === id, gain: {}, paniers: conseil(f) === id && !(f.faits['atteler-' + id] > (f.faits[OUTILS[id][3]] || 0)) ? 1 : 0, cle: 'atteler-' + id })),
    travaux: (f, c) => [
      { id: 'reculer', nom: 'Reculer', icone: 'l-hangar', fini: 'Le tracteur est juste devant l’outil.', etapes: [{ id: 'reculer', type: 'glisser', piece: 'tracteur', de: .17, nom: 'Le tracteur : le faire reculer', dire: `Fais reculer le tracteur ${{ charrue: 'jusqu’à la charrue', semoir: 'jusqu’au semoir', citerne: 'jusqu’à la citerne', remorque: 'jusqu’à la remorque' }[c]}. Pousse-le vers la gauche.` }] },
      { id: 'attacher', nom: 'Attacher', icone: 'l-goupille', avant: 'reculer', trop: 'On recule d’abord le tracteur.', fini: 'L’outil est bien attaché.', etapes: [{ id: 'attacher', type: 'poser', objet: 'goupille', cibles: ['attache'], prendre: 'Prends la goupille.', dire: 'Glisse la goupille dans l’attache. Elle empêche l’outil de partir.' }] },
      { id: 'tuyaux', nom: 'Brancher', icone: 'l-tuyau', avant: 'attacher', trop: 'On attache d’abord l’outil avec la goupille.', fini: 'Le tracteur peut faire marcher l’outil.', etapes: [{ id: 'tuyaux', type: 'toucher', cibles: ['flexibles'], n: 2, son: 'poser', content: false, dire: 'Touche les tuyaux pour les brancher.' }] }],
    objets: () => ({ goupille: { nom: 'La goupille', piece: 'goupille' } }),
    cibles: () => ({ attache: { nom: 'L’attache', r: [.042, .055] }, flexibles: { nom: 'Les tuyaux', r: [.055, .055] } }),
    voir: (v, f, c) => ['tracteur', c, v.fini('attacher') ? 'goupillep' : '', v.fini('tuyaux') ? 'flexibles' : ''],
    fin: (f, c) => `Bravo ! ${OUTILS[c][0]} est bien attaché${c === 'semoir' ? '' : 'e'}. Tu peux aller aux champs.`,
  });

  /* --- L'atelier mécanique : changer une roue --- */
  definir('mecanique', {
    nom: 'L’atelier', icone: 'l-mecanique', alt: 'Le tracteur dans l’atelier, avec un cric, une clé, une pompe et une roue neuve', scene: () => 'mecanique',
    invite: 'Changer une roue', repos: 'Le tracteur roule bien', gain: {}, paniers: 1, cle: 'roue', pompe: 'pompe',
    travaux: () => [
      { id: 'lever', nom: 'Lever', icone: 'l-cric', fini: 'La roue ne touche plus le sol.', etapes: [
        { id: 'cric', type: 'poser', objet: 'cric', cibles: ['cric'], prendre: 'Prends le cric rouge.', dire: 'Glisse le cric sous le tracteur.' },
        { id: 'lever', type: 'toucher', geste: 'pomper', cibles: ['cric'], n: 3, son: 'poser', dire: 'Appuie sur le cric pour soulever le tracteur.' }] },
      { id: 'enlever', nom: 'Dévisser', icone: 'l-cle', avant: 'lever', trop: 'On lève d’abord le tracteur avec le cric.', fini: 'La vieille roue est enlevée.', etapes: [
        { id: 'devisser', type: 'outil', objet: 'cle', geste: 'visser', cibles: vus('boulon', 5), son: 'poser', prendre: 'Prends la clé.', dire: 'Dévisse les cinq boulons.' },
        { id: 'oter', type: 'cueillir', cibles: ['roue'], vers: 'cote', image: () => 'usee', dire: 'Enlève la vieille roue et pose-la sur le côté.' }] },
      { id: 'monter', nom: 'Visser', icone: 'l-roue', avant: 'enlever', trop: 'On enlève d’abord la vieille roue.', fini: 'La roue neuve est bien serrée.', etapes: [
        { id: 'mettre', type: 'cueillir', cibles: ['attente'], vers: 'roue', dire: 'Mets la roue neuve à sa place.' },
        { id: 'visser', type: 'outil', objet: 'cle', geste: 'visser', cibles: vus('boulon', 5), son: 'poser', prendre: 'Reprends la clé.', dire: 'Revisse les cinq boulons.' }] },
      { id: 'gonfler', nom: 'Gonfler', icone: 'l-pompe', avant: 'monter', trop: 'On met d’abord la roue neuve.', fini: 'La roue est bien gonflée. Le tracteur peut repartir !', etapes: [
        { id: 'gonfler', type: 'toucher', geste: 'pomper', cibles: ['pompe'], n: 5, son: 'poser', dire: 'Appuie sur la pompe pour gonfler la roue.' }] }],
    objets: () => ({ cric: { nom: 'Le cric', piece: 'cricsol' }, cle: { nom: 'La clé', piece: 'cle', prise: { bout: [.06, .9], ax: .75, ay: .45 } } }),
    cibles: () => ({ cric: { nom: 'Sous le tracteur', r: [.07, .06] }, roue: { nom: 'La roue du tracteur', r: [.115, .15] }, cote: { nom: 'La place de la vieille roue', r: [.1, .13] }, attente: { nom: 'La roue neuve' }, pompe: { nom: 'La pompe', piece: 'pompe0' }, ...serie('boulon', 5, (i) => ({ nom: `Le boulon numéro ${i + 1}`, r: [.017, .023] })) }),
    voir: (v) => [v.fini('cric') ? (v.fini('lever') ? 'cric1' : 'cric0') : '', v.fini('mettre') ? 'neuve' : v.fini('oter') ? '' : 'usee', v.fini('oter') ? 'cote' : '', v.fini('mettre') ? '' : 'attente', ...suite(5).filter((i) => v.fait('visser', i) || !v.fait('devisser', i)).map((i) => 'boulon' + i), v.fini('visser') ? 'tuyau' : ''],
    fin: 'Bravo, mécanicien ! La roue est changée.',
  });

  window.Lieux = { pourSoupe, conseil, OUTILS };
})();
