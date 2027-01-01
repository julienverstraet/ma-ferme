/* La réserve : ce que la ferme a récolté et fabriqué. Les quantités sont dans la sauvegarde (js/sauvegarde.js), les images dans images/icones/d-….webp. */
(function () {
  'use strict';
  const { h, icone, ecouter } = window.Interface;
  const S = window.Sauvegarde;

  /* [ « du … », un seul, plusieurs, d'où il vient, écran où l'on va ] */
  const P = {
    ble: ['du blé', 'sac de blé', 'sacs de blé', 'Le blé vient des champs. On le récolte en été.', 'champs'],
    mais: ['du maïs', 'panier de maïs', 'paniers de maïs', 'Le maïs vient des champs. On le récolte en automne.', 'champs'],
    paille: ['de la paille', 'brassée de paille', 'brassées de paille', 'La paille, ce sont les tiges du blé. On la ramasse après la moisson.', 'champs'],
    foin: ['du foin', 'brassée de foin', 'brassées de foin', 'Le foin, c’est de l’herbe séchée.', 'pre'],
    lait: ['du lait', 'pot de lait', 'pots de lait', 'Le lait vient de la vache et de la chèvre.', 'etable'],
    oeufs: ['des œufs', 'œuf', 'œufs', 'Les œufs viennent du poulailler.', 'poulailler'],
    laine: ['de la laine', 'pelote de laine', 'pelotes de laine', 'La laine vient des moutons.', 'pre'],
    fumier: ['du fumier', 'tas de fumier', 'tas de fumier', 'Le fumier vient de l’étable et des soins aux animaux. Il devient du compost.', 'etable'],
    compost: ['du compost', 'seau de compost', 'seaux de compost', 'Le compost, c’est du fumier devenu de la bonne terre. Les plantes l’adorent.', 'compost'],
    farine: ['de la farine', 'sac de farine', 'sacs de farine', 'La farine se fait au moulin, avec du blé.', 'moulin'],
    pain: ['du pain', 'pain', 'pains', 'Le pain se fait dans la cuisine, avec de la farine.', 'cuisine'],
    beurre: ['du beurre', 'plaque de beurre', 'plaques de beurre', 'Le beurre se fait à la fromagerie, avec la crème du lait.', 'fromagerie'],
    fromage: ['du fromage', 'fromage', 'fromages', 'Le fromage se fait à la fromagerie, avec du lait.', 'fromagerie'],
    soupe: ['de la soupe', 'bol de soupe', 'bols de soupe', 'La soupe se fait dans la cuisine, avec trois légumes.', 'cuisine'],
    pomme: ['des pommes', 'pomme', 'pommes', 'Les pommes viennent du verger, en été et en automne.', 'verger'],
    jus: ['du jus de pomme', 'bouteille de jus', 'bouteilles de jus', 'Le jus se fait au verger, avec le pressoir.', 'verger'],
    miel: ['du miel', 'pot de miel', 'pots de miel', 'Le miel vient du rucher, au printemps et en été.', 'rucher'],
    plants: ['des plants', 'petit plant', 'petits plants', 'Les plants poussent dans la serre.', 'serre'],
    carotte: ['des carottes', 'carotte', 'carottes', 'Les carottes viennent du potager.', 'potager'],
    salade: ['des salades', 'salade', 'salades', 'Les salades viennent du potager.', 'potager'],
    tomate: ['des tomates', 'tomate', 'tomates', 'Les tomates viennent du potager.', 'potager'],
    citrouille: ['des citrouilles', 'citrouille', 'citrouilles', 'Les citrouilles viennent du potager.', 'potager'],
    radis: ['des radis', 'radis', 'radis', 'Les radis viennent du potager.', 'potager'],
    fraise: ['des fraises', 'fraise', 'fraises', 'Les fraises viennent du potager.', 'potager'],
    pois: ['des petits pois', 'cosse de petits pois', 'cosses de petits pois', 'Les petits pois viennent du potager.', 'potager'],
    tournesol: ['des tournesols', 'tournesol', 'tournesols', 'Les tournesols viennent du potager.', 'potager'],
  };
  const LEGUMES = ['carotte', 'salade', 'tomate', 'citrouille', 'radis', 'fraise', 'pois', 'tournesol'];
  const image = (k) => (LEGUMES.includes(k) ? k : 'd-' + k);
  const dessin = (k) => icone(image(k));
  const nommer = (k) => P[k][0];
  const compter = (k, n) => `${n} ${P[k][n > 1 ? 2 : 1]}`;
  const RAYONS = [['Des champs et du potager', ['ble', 'mais', 'paille', ...LEGUMES, 'pomme', 'plants']], ['Des animaux', ['oeufs', 'lait', 'laine', 'miel', 'fumier']], ['Fait à la ferme', ['farine', 'pain', 'soupe', 'beurre', 'fromage', 'jus', 'compost']]];

  /* Page « Ma réserve » : des étagères, et une phrase quand on touche un produit. */
  function corps(f, { aller, peutAller }) {
    const phrase = h('p', { role: 'status' }, 'Touche un produit pour savoir d’où il vient.'), son = h('span', {}), ici = h('span', {});
    const montrer = (k) => {
      const n = S.stock(f, k), texte = `${n ? `Tu as ${compter(k, n)}.` : `Tu n’as pas encore ${nommer(k).replace(/^(du|de la|des) /, 'de ')}.`} ${P[k][3]}`.replace(/ de ([aeiouhœ])/g, ' d’$1');
      phrase.textContent = texte; son.replaceChildren(ecouter(texte, 'la phrase')); ici.replaceChildren(...(peutAller(P[k][4]) ? [h('button.bouton.doux', { type: 'button', onclick: () => aller(P[k][4]) }, 'Y aller')] : []));
    };
    const tuile = (k) => { const n = S.stock(f, k); return h('button.denree' + (n ? '' : '.vide'), { type: 'button', 'aria-label': n ? compter(k, n) : `Pas encore : ${nommer(k)}`, onclick: () => montrer(k) }, dessin(k), h('b', {}, `${n}`)); };
    return h('div.corps.reserve', {}, h('div.carte.dire', {}, phrase, son, ici),
      RAYONS.map(([titre, l]) => h('section', {}, h('h2', {}, titre), h('div.etagere', {}, l.filter((k) => !['radis', 'fraise', 'pois', 'tournesol'].includes(k) || S.a(f, k) || S.stock(f, k)).map(tuile)))));
  }

  window.Reserve = { dessin, image, nommer, compter, corps, LEGUMES, PRODUITS: P };
})();
