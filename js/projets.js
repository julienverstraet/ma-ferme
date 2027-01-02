/* « Mes projets » : le marché du village, le bonnet et l'album vivant. Ici, seulement des règles : rien ne lit la page, rien ne modifie la ferme.
   Les débits et les gains sont dans js/sauvegarde.js. Les écrans sont dans js/mes-projets.js, js/village.js, js/tricot.js et js/paires.js, chargés seulement quand on y entre. */
(function (racine) {
  'use strict';
  const S = () => (typeof module !== 'undefined' ? require('./sauvegarde.js') : racine.Sauvegarde);
  const FAMILLES = ['village', 'bonnet', 'album'];

  /* --- Fabriquer --- Les mêmes recettes que dans js/lieux.js (tests/projets.test.js compare les deux). */
  const RECETTES = { farine: { lieu: 'moulin', choix: 'farine', besoin: { ble: 3 }, gain: 3 }, pain: { lieu: 'cuisine', choix: 'pain', besoin: { farine: 2 }, gain: 2 }, soupe: { lieu: 'cuisine', choix: 'soupe', besoin: null, gain: 3 },
    beurre: { lieu: 'fromagerie', choix: 'beurre', besoin: { lait: 2 }, gain: 2 }, fromage: { lieu: 'fromagerie', choix: 'fromage', besoin: { lait: 3 }, gain: 3 } };
  const LEGUMES = ['carotte', 'tomate', 'citrouille', 'pois', 'radis', 'salade'], BEAU = ['printemps', 'ete'];
  /* Un légume, maintenant. rang : 1 mûr, 2 en terre, 3 à semer (semer : il lui faut un bac libre) ; sinon, la raison. Ce sont les mêmes graines et les mêmes saisons que dans l'atelier (js/potager.js). */
  function legume(f, k) {
    const s = S(), B = f.potager.bacs.filter((b) => b.plante === k); if (f.saison === 'hiver') return { raison: 'Le potager se réveille au printemps.' };
    if (B.length) return { lieu: 'potager', rang: B.some(s.estMur) ? 1 : 2, gain: { [k]: B.reduce((n, b) => n + b.reste.filter(Boolean).length, 0) } };
    if (!s.SEMIS[f.saison].includes(k)) return { raison: 'Ce légume se sème à une autre saison.' };
    if (Object.hasOwn(s.COUTS, k) && !s.a(f, k)) return { raison: 'Ces graines sont dans tes surprises.' };
    return { lieu: 'potager', rang: 3, semer: true, gain: { [k]: s.PLANTS[k][0] } };
  }
  const bacsLibres = (f) => f.potager.bacs.filter((b) => !b.plante).length;
  /* Les trois légumes de la soupe : ceux de la réserve, puis les plus près d'être cueillis, puis ceux que l'on peut semer. Moins de trois : la soupe n'est pas possible aujourd'hui. */
  function legumesSoupe(f, r = f.reserve, places = bacsLibres(f)) {
    const L = LEGUMES.map((k) => [k, (r[k] || 0) > 0 ? 0 : legume(f, k).rang || 9]).sort((a, b) => a[1] - b[1]).filter((x) => x[1] < 9), pris = [];
    for (const [k, rang] of L) { if (pris.length === 3) break; if (rang === 3 && places-- < 1) continue; pris.push(k); } return pris;
  }
  /* D'où vient un produit brut, maintenant : { lieu, gain } ou { raison }. Jamais une attente déguisée en travail. */
  function source(f, k) {
    const s = S(), libre = (lieu, gain) => (s.attente(f, lieu) ? { raison: lieu === 'etable' ? 'La vache se repose.' : 'Il faut attendre un peu.' } : { lieu, gain });
    if (k === 'ble') return f.champs.parcelles.some((q) => q.culture === 'ble' && q.etape === 'moissonner') ? { lieu: 'champs', gain: { ble: 6 } } : { raison: 'Le blé n’est pas mûr en ce moment.' };
    if (k === 'lait') return f.etable.verse && !f.etable.fini ? { raison: 'La vache a déjà donné son lait.' } : libre('etable', { lait: 4 });
    if (k === 'laine') { const n = f.pre.ramasses.filter((v) => !v).length; return !BEAU.includes(f.saison) ? { raison: 'On tond les moutons au printemps et en été.' } : n && !f.pre.fini ? { lieu: 'pre', gain: { laine: n } } : { raison: 'La laine repousse doucement.' }; }
    if (k === 'pomme' || k === 'jus') return f.saison === 'automne' ? libre('verger', { pomme: 4, jus: 3 }) : { raison: 'Les pommes se cueillent en automne.' };
    if (k === 'miel') return BEAU.includes(f.saison) ? libre('rucher', { miel: 3 }) : { raison: 'Le miel se récolte au printemps et en été.' };
    if (LEGUMES.includes(k)) return legume(f, k);
    return { raison: 'On n’en trouve pas en ce moment.' };
  }
  const LIEUX_RECETTE = ['moulin', 'cuisine', 'fromagerie'];
  /* Ce qui cuit ou se moud déjà, avec les vrais produits de la ferme. */
  const enRoute = (f) => LIEUX_RECETTE.flatMap((lieu) => { const p = f.lieux[lieu], r = Object.entries(RECETTES).find(([, x]) => x.lieu === lieu && x.choix === p.choix); return r && !p.fini && p.vrai ? [{ lieu, produit: r[0], gain: { [r[0]]: r[1].gain }, encours: true }] : []; });
  /* Le chemin complet jusqu'aux produits demandés, calculé dans une copie de la réserve : chaque portion ne sert qu'une fois, et les restes comptent.
     Rend { etat: 'pret' | 'preparer' | 'tard', pas: [{ lieu, produit, besoin, gain, encours }], manque: { produit: portions }, raison }. */
  function chemin(f, besoin) {
    const r = { ...f.reserve }, pas = [], vus = new Set(), cuits = enRoute(f); let raison = '', aller = null, places = bacsLibres(f);
    const ajouter = (g) => { for (const [k, n] of Object.entries(g)) r[k] = (r[k] || 0) + n; };
    function prendre(k, n, pile) {
      let garde = 0;
      while ((r[k] || 0) < n) {
        if (pile.includes(k) || garde++ > 8) return false;
        const c = cuits.findIndex((x) => x.produit === k); if (c >= 0) { const [x] = cuits.splice(c, 1); pas.push(x); ajouter(x.gain); continue; }
        const q = RECETTES[k];
        if (q) {
          const trois = q.besoin ? null : legumesSoupe(f, r, places);
          if (trois && trois.length < 3) { const plein = f.saison !== 'hiver' && !bacsLibres(f); raison = f.saison === 'hiver' ? 'Il faut trois légumes. Le potager se réveille au printemps.' : plein ? 'Il faut trois légumes différents, et tes bacs sont pleins. Récolte d’abord ce qui pousse.' : 'Il faut trois légumes différents. Il n’y en a pas assez à semer en ce moment.'; aller = plein ? 'potager' : null; return false; }
          const b = q.besoin || Object.fromEntries(trois.map((l) => [l, 1]));
          for (const [i, m] of Object.entries(b)) if (!prendre(i, m, [...pile, k])) return false;
          pas.push({ lieu: q.lieu, produit: k, besoin: b, gain: { [k]: q.gain } }); ajouter({ [k]: q.gain }); continue;
        }
        const s = source(f, k); if (!s.lieu || vus.has(s.lieu + (s.lieu === 'potager' ? k : ''))) { raison = s.raison || (s.lieu === 'etable' ? 'Il n’y a pas assez de lait pour tout.' : 'Il n’y en a pas assez en ce moment.'); return false; }
        vus.add(s.lieu + (s.lieu === 'potager' ? k : '')); if (s.semer) places -= 1; pas.push({ lieu: s.lieu, produit: k, gain: s.gain }); ajouter(s.gain);
      }
      r[k] -= n; return true;
    }
    const manque = manquants(f, besoin); let ok = true; for (const [k, n] of Object.entries(besoin)) if (!prendre(k, n, [])) { ok = false; break; }
    return { etat: !Object.keys(manque).length ? 'pret' : ok ? 'preparer' : 'tard', pas: ok ? pas : [], manque, raison: ok ? '' : raison, aller: ok ? null : aller };
  }
  const manquants = (f, besoin) => Object.fromEntries(Object.entries(besoin).map(([k, n]) => [k, n - S().stock(f, k)]).filter((x) => x[1] > 0));
  /* Le prochain lieu où aller, et ce qui l'occupe peut-être déjà : on finit la soupe avant de faire le pain. */
  function prochain(f, besoin) {
    const c = chemin(f, besoin), p = c.pas[0]; if (c.etat !== 'preparer' || !p) return { ...c, pas1: null, occupe: null };
    const l = LIEUX_RECETTE.includes(p.lieu) && f.lieux[p.lieu], autre = l && !p.encours && l.choix && !l.fini ? l.choix : null;
    return { ...c, pas1: p, occupe: autre };
  }

  /* --- Le marché du village ---
     caisses : ce que l'on charge ; sorte : lourde (la caisse solide de l'élément à monter), bouteilles (casier debout), fragile (linge), panier. image : images/village/caisse-….webp. premier : ce qui doit sortir en premier. dabord : on monte l'élément avant de poser les produits. */
  const c = (id, nom, sorte, contient = {}) => ({ id, nom, sorte, contient, image: sorte === 'lourde' ? 'lourde' : id.replace(/\d$/, '') });
  const IDEES = {
    boulangerie: { nom: 'La boulangerie', demande: 'Prépare deux pains.', dit: 'Ça sent si bon, le pain chaud !', besoin: { pain: 2 }, trace: 'presentoir', premier: 2, caisses: [c('pain1', 'une panière de pain', 'panier', { pain: 1 }), c('pain2', 'une panière de pain', 'panier', { pain: 1 }), c('presentoir', 'le présentoir démonté', 'lourde')] },
    gouter: { nom: 'Le goûter', demande: 'Prépare un pain et un pot de miel.', dit: 'Une tartine de miel, quel régal !', besoin: { pain: 1, miel: 1 }, trace: 'nappe', premier: 2, dabord: true, caisses: [c('pain', 'la panière de pain', 'panier', { pain: 1 }), c('miel', 'le pot de miel, fragile', 'fragile', { miel: 1 }), c('nappe', 'la malle de la nappe', 'lourde')] },
    jus: { nom: 'Le bar à jus', demande: 'Prépare deux jus et une pomme.', dit: 'Un jus bien frais, merci !', besoin: { jus: 2, pomme: 1 }, trace: 'ardoise', premier: 2, caisses: [c('jus', 'le casier de bouteilles', 'bouteilles', { jus: 2 }), c('pomme', 'le panier de pommes', 'panier', { pomme: 1 }), c('ardoise', 'la grande ardoise', 'lourde')] },
    piquenique: { nom: 'Le pique-nique', demande: 'Prépare un pain, un fromage et un jus.', dit: 'On va manger au soleil !', besoin: { pain: 1, fromage: 1, jus: 1 }, trace: 'corbeille', premier: 2, dabord: true, caisses: [c('painfromage', 'le pain et le fromage', 'panier', { pain: 1, fromage: 1 }), c('jus', 'le casier de bouteilles', 'bouteilles', { jus: 1 }), c('corbeille', 'la malle du pique-nique', 'lourde')] },
    cremerie: { nom: 'La crèmerie', demande: 'Prépare un beurre et un fromage.', dit: 'Du bon lait de ta vache, ça se goûte !', besoin: { beurre: 1, fromage: 1 }, trace: 'enseigne', premier: 2, caisses: [c('beurre', 'le beurre, fragile', 'fragile', { beurre: 1 }), c('fromage', 'le panier de fromage', 'panier', { fromage: 1 }), c('enseigne', 'l’enseigne de la vache', 'lourde')] },
    soupe: { nom: 'La soupe du jardin', demande: 'Prépare deux soupes.', dit: 'Elle est toute chaude, merci !', besoin: { soupe: 2 }, trace: 'marmite', premier: 2, caisses: [c('soupe1', 'un pot de soupe', 'panier', { soupe: 1 }), c('soupe2', 'un pot de soupe', 'panier', { soupe: 1 }), c('marmite', 'la marmite et le banc', 'lourde')] },
  };
  /* --- Le marché sur mesure --- Un habitant donne deux idées, l'enfant choisit les produits. Toute la commande tient dans son nom : sur-<premier>-<second>-<élément déjà gagné>-<demande>. Rien d'autre à garder, et les six commandes ci-dessus ne changent pas.
     dabord : la caisse à sortir en premier (0 ou 1). Chaque famille : [ce que dit l'habitant, les produits qui vont]. */
  const PORTIONS = { pain: ['un pain', 'le pain', 'panier'], miel: ['un pot de miel', 'le miel, fragile', 'fragile'], jus: ['un jus', 'le casier de bouteilles', 'bouteilles'], pomme: ['une pomme', 'le panier de pommes', 'panier'], beurre: ['un beurre', 'le beurre, fragile', 'fragile'], fromage: ['un fromage', 'le fromage', 'panier'], soupe: ['une soupe', 'le pot de soupe', 'panier'] };
  const DEMANDES = [
    { dabord: 0, dit: 'C’est doux et c’est bon. Merci !', familles: [['Quelque chose de sucré', ['miel', 'jus', 'pomme']], ['Quelque chose fait avec du lait', ['beurre', 'fromage']]] },
    { dabord: 1, dit: 'J’avais faim ! Tu as bien choisi.', familles: [['Quelque chose qui vient du verger', ['pomme', 'jus']], ['Quelque chose qui sort du four ou de la marmite', ['pain', 'soupe']]] },
    { dabord: 0, dit: 'Mes enfants vont se régaler !', familles: [['Quelque chose qui se boit', ['jus', 'soupe']], ['Quelque chose qui se coupe en tranches', ['pain', 'fromage']]] },
    { dabord: 1, dit: 'Quelle belle idée, merci !', familles: [['Quelque chose qui se tartine', ['miel', 'beurre']], ['Quelque chose qui vient du jardin ou du verger', ['soupe', 'pomme', 'jus']]] },
  ];
  const faites = new Map();
  /* Une commande, écrite plus haut ou composée par l'enfant ; null si le nom ne veut rien dire. */
  function idee(id) {
    if (Object.hasOwn(IDEES, id)) return IDEES[id]; if (faites.has(id)) return faites.get(id);
    const m = /^sur-([a-z]+)-([a-z]+)-([a-z]+)-([0-3])$/.exec(String(id)); if (!m) return null; const [, a, b, t, d] = m, D = DEMANDES[d];
    if (a === b || !D.familles[0][1].includes(a) || !D.familles[1][1].includes(b) || !Object.hasOwn(ELEMENTS, t) || !ELEMENTS[t].de) return null;
    const q = { nom: 'Ma commande', sur: true, demande: `Prépare ${PORTIONS[a][0]} et ${PORTIONS[b][0]}.`, dit: D.dit, besoin: { [a]: 1, [b]: 1 }, trace: t, premier: D.dabord, caisses: [c(a, PORTIONS[a][1], PORTIONS[a][2], { [a]: 1 }), c(b, PORTIONS[b][1], PORTIONS[b][2], { [b]: 1 }), c(t, ELEMENTS[t].nom.replace(/^./, (x) => x.toLowerCase()), 'lourde')] };
    faites.set(id, q); return q;
  }
  const composer = (a, b, t, d) => `sur-${a}-${b}-${t}-${d}`;
  /* Ce que l'on peut composer aujourd'hui : une demande dont au moins deux réponses se font vraiment, ou null. Il faut avoir servi une première commande. Les demandes changent à chaque livraison. */
  function surMesure(f) {
    const v = f.projets.village, gagnes = Object.keys(ELEMENTS).filter((id) => ELEMENTS[id].de && possede(v, id)); if (!v.faits || !gagnes.length) return null;
    for (let i = 0; i < DEMANDES.length; i++) {
      const d = (v.faits + i) % DEMANDES.length, [[, A], [, B]] = DEMANDES[d].familles, paires = A.flatMap((a) => B.filter((b) => a !== b && chemin(f, { [a]: 1, [b]: 1 }).etat !== 'tard').map((b) => [a, b]));
      if (paires.length > 1) return { d, trace: gagnes[v.faits % gagnes.length], paires, familles: DEMANDES[d].familles.map(([nom], k) => [nom, [...new Set(paires.map((p) => p[k]))]]), autres: Object.keys(PORTIONS).filter((k) => !A.includes(k) && !B.includes(k) && chemin(f, { [k]: 1 }).etat !== 'tard').slice(0, 2) };      // autres : des produits que l'on a, mais qui ne répondent pas à la demande
    }
    return null;
  }
  const ETAL = { nom: 'Mon étal', demande: 'Installe ton étal comme tu veux.' };
  /* Trois façons de charger. Chacune rend '' si le plan est bon, ou la place et la raison : [caisse, phrase]. plan[place] = numéro de caisse, ou null.
     1 : place 0 = au fond, 2 = près de la porte. 2 : place 0 = en bas à gauche, 1 = en bas à droite, près de la porte, 2 = sur la caisse de gauche. */
  const NIVEAUX = ['Je découvre', 'Je choisis', 'J’invente'];
  function jugerPlan(id, niveau, plan) {
    const { caisses: L, premier: p } = idee(id); if (plan.some((x) => x === null)) return ['', 'Il reste une caisse à charger.'];
    if (niveau === 0) { const i = plan.findIndex((x, k) => x !== k); return i < 0 ? '' : [i, 'Regarde le dessin de la place.']; }
    if (niveau === 1) return plan[2] === p ? '' : [plan.indexOf(p), `On décharge d’abord ${L[p].nom}. Mets sa caisse près de la porte.`];
    const [g, , d] = plan.map((i) => L[i]);
    if (['lourde', 'bouteilles'].includes(d.sorte)) return [2, d.sorte === 'lourde' ? 'Cette caisse est trop lourde pour aller en haut.' : 'Les bouteilles doivent rester en bas, bien calées.'];
    return g.sorte === 'lourde' ? '' : [0, 'Il faut une caisse solide en dessous.'];
  }
  const PLANS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const plansBons = (id, niveau) => PLANS.filter((p) => !jugerPlan(id, niveau, p));
  /* Un habitant préfère parfois une place. places : 0 à 3, de gauche à droite sur le comptoir. */
  const ENVIES = { rien: null, voisins: ['Mets-les l’un à côté de l’autre.', (p) => p.length < 2 || p.every((x) => p.some((y) => Math.abs(x - y) === 1))], gauche: ['Commence par la place à gauche, je suis petit.', (p) => p.includes(0)], droite: ['Remplis la place à droite, c’est là que j’attends.', (p) => p.includes(3)],
    /* au marché sur mesure */ 'libre-d': ['Laisse la place de droite vide, pour que je pose mon panier.', (p) => !p.includes(3)], 'libre-g': ['Laisse la place de gauche vide, pour mon chat.', (p) => !p.includes(0)], ecartes: ['Laisse un espace entre les deux.', (p) => p.length < 2 || p.every((x) => !p.some((y) => Math.abs(x - y) === 1))] };
  const envie = (cours) => (idee(cours.id).sur ? ['libre-d', 'ecartes', 'libre-g', 'voisins'] : ['rien', 'voisins', 'gauche', 'droite'])[(cours.no - 1) % 4];
  const articles = (id) => Object.entries(idee(id).besoin).flatMap(([k, n]) => Array(n).fill(k));
  const jugerPoses = (cours) => { const e = ENVIES[envie(cours)], L = cours.poses; if (!cours.monte) return `Installe d’abord ${ELEMENTS[idee(cours.id).trace].nom.replace(/^./, (x) => x.toLowerCase())}.`; if (L.some((x) => x === null)) return 'Il reste un produit à poser.'; return !e || e[1](L) ? '' : e[0]; };
  /* Les éléments de l'étal. de : l'idée qui le fait gagner ; prix : en paniers. type : où il se pose. */
  const ELEMENTS = {
    presentoir: { nom: 'Le présentoir en bois', de: 'boulangerie', type: 'comptoir' }, nappe: { nom: 'La nappe à carreaux', de: 'gouter', type: 'nappe' }, ardoise: { nom: 'L’ardoise à la pomme', de: 'jus', type: 'sol' }, corbeille: { nom: 'La corbeille de pique-nique', de: 'piquenique', type: 'comptoir' }, enseigne: { nom: 'L’enseigne de la vache', de: 'cremerie', type: 'toit' }, marmite: { nom: 'La marmite et son banc', de: 'soupe', type: 'sol' },
    jardiniere: { nom: 'La jardinière', prix: 3, type: 'sol' }, panneau: { nom: 'Le panneau sculpté', prix: 5, type: 'toit' }, auvent: { nom: 'L’auvent rayé', prix: 8, type: 'auvent' }, meuble: { nom: 'Le second meuble', prix: 12, type: 'sol' },
  };
  const PLACES = { toit: ['toit-g', 'toit-d'], comptoir: ['comptoir-g', 'comptoir-d'], sol: ['sol-g', 'sol-d', 'sol-ag', 'sol-ad'], nappe: ['nappe'], auvent: ['auvent'] };
  const possede = (v, id) => v.traces.includes(ELEMENTS[id].de) || Object.hasOwn(v.achats, id);
  const signature = (id) => id;
  /* Deux commandes qui se font vraiment, jamais une demande impossible. On écarte les trois dernières quand il en reste d'autres. */
  function offres(f) {
    const v = f.projets.village, ok = Object.keys(IDEES).map((id) => [id, chemin(f, IDEES[id].besoin).etat]).filter((x) => x[1] !== 'tard').map((x) => x[0]), rang = (id) => v.recents.indexOf(id);
    const garde = v.offres.filter((id) => ok.includes(id)); if (garde.length === 2 || (garde.length && ok.length === garde.length)) return garde;
    const tri = ok.filter((id) => !garde.includes(id)).sort((a, b) => (rang(a) < 0 ? -1 : rang(a)) - (rang(b) < 0 ? -1 : rang(b)) || (v.traces.includes(a) - v.traces.includes(b)));
    return [...garde, ...tri].slice(0, 2);
  }
  /* Toutes les commandes possibles aujourd'hui : les deux conseillées d'abord. */
  const possibles = (f) => { const O = offres(f); return [...O, ...Object.keys(IDEES).filter((id) => !O.includes(id) && chemin(f, IDEES[id].besoin).etat !== 'tard')]; };
  const plusTard = (f) => Object.keys(IDEES).map((id) => [id, chemin(f, IDEES[id].besoin)]).filter((x) => x[1].etat === 'tard').map(([id, x]) => ({ id, raison: x.raison }));
  const ETAPES_VILLAGE = ['preparer', 'charger', 'route', 'installer', 'servi'];

  /* --- De la laine au bonnet --- Chaque couleur a son dessin et son nom : on peut suivre le motif sans voir les couleurs. */
  const LAINES = { rouge: ['étoile', 'etoile', '#c9362c'], bleu: ['lune', 'lune', '#3c6fb0'], jaune: ['soleil', 'soleil', '#e9b42c'], vert: ['feuille', 'feuille', '#5b9a4a'], rose: ['fleur', 'fleur', '#e48aa6'], ecru: ['flocon', 'flocon', '#eadfc9'] };
  const COULEURS = Object.keys(LAINES), FORMES = { rond: 'Le bonnet rond', long: 'Le bonnet long', oreilles: 'Le bonnet à oreilles' };
  const REGLES = { reproduire: ['Refaire', 'Copie les rayures du modèle.'], prolonger: ['Continuer', 'Trouve la suite du motif.'], refleter: ['Le miroir', 'Fais l’autre moitié, comme dans un miroir.'], inventer: ['Inventer', 'Choisis tes rayures comme tu veux.'] };
  const BRINS = 5, TOURS = 3, FAVORIS = 12, BANDES = [2, 8], ETAPES_BONNET = ['trier', 'filer', 'composer', 'finir', 'fini'];
  /* n : numéro du modèle. Rend { bandes : la réponse, montre : les rangs déjà tricotés, groupe : longueur du groupe qui se répète }. */
  function motif(regle, n) {
    const A = COULEURS[n % 6], B = COULEURS[(n + 1 + Math.floor(n / 6) % 4) % 6], C = COULEURS[(n + 3 + Math.floor(n / 6) % 2) % 6], D = C === B || C === A ? COULEURS.find((x) => x !== A && x !== B) : C;
    if (regle === 'reproduire') return n % 2 ? { bandes: [A, B, D, A, B, D], montre: [], groupe: 3 } : { bandes: [A, B, A, B, A, B], montre: [], groupe: 2 };
    if (regle === 'prolonger') return n % 2 ? { bandes: [A, B, D, A, B, D], montre: [0, 1, 2, 3], groupe: 3 } : { bandes: [A, A, B, A, A, B], montre: [0, 1, 2, 3], groupe: 3 };
    if (regle === 'refleter') return { bandes: [A, B, D, D, B, A], montre: [0, 1, 2], groupe: 6 };
    return { bandes: [], montre: [], groupe: 0 };
  }
  const bandesDepart = (regle, n) => { const m = motif(regle, n); return regle === 'inventer' ? [null, null, null, null] : m.bandes.map((x, i) => (m.montre.includes(i) ? x : null)); };
  /* Les rangs à corriger, s'il y en a. Une création libre est toujours juste. */
  const aCorriger = (b) => (b.regle === 'inventer' ? [] : motif(b.regle, b.motif).bandes.map((x, i) => (b.bandes[i] && b.bandes[i] !== x ? i : -1)).filter((i) => i >= 0));
  const complet = (b) => b.bandes.every(Boolean) && !aCorriger(b).length;
  /* Tant que le rouet n'a pas tourné, la laine est entière : on peut la rendre. */
  const laineEntiere = (b) => b.etape === 'trier' || (b.etape === 'filer' && !b.fil);
  const modele = (b) => ({ forme: b.forme, bandes: b.bandes.slice(), revers: b.revers, pompon: b.pompon || null });
  const pareils = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* --- L'album vivant --- Deux états enregistrés du même endroit ; jamais une capture, jamais une des douze photos. */
  const SUJETS = { coin: 'Mon coin de ferme', saisons: 'Les saisons', champ: 'Le même champ', petit: 'Du petit au grand', etal: 'Mon étal' }, PAIRES = 6;

  /* Ce qui a changé entre deux états : { genre: 'grange' | 'deplace' | 'retourne' | 'ajoute' | 'enleve', id, a: avant, b: après }. Le même objet ailleurs a bougé ; il n'est pas « parti puis revenu ». */
  function differencesCoin(avant, apres) {
    const L = avant.grange === apres.grange ? [] : [{ genre: 'grange', id: 'grange', a: avant.grange, b: apres.grange }], meme = (p, q) => p.id === q.id && p.x === q.x && p.y === q.y && p.miroir === q.miroir, reste = apres.objets.slice(), partis = [];
    for (const o of avant.objets) { const i = reste.findIndex((q) => meme(o, q)); if (i >= 0) reste.splice(i, 1); else partis.push(o); }
    for (const o of partis) { const i = reste.findIndex((q) => q.id === o.id); if (i < 0) { L.push({ genre: 'enleve', id: o.id, a: o, b: null }); continue; } const [q] = reste.splice(i, 1); L.push({ genre: q.x === o.x && q.y === o.y ? 'retourne' : 'deplace', id: o.id, a: o, b: q }); }
    for (const q of reste) L.push({ genre: 'ajoute', id: q.id, a: null, b: q }); return L;
  }
  function differencesEtal(avant, apres) {
    const L = []; for (const id of Object.keys(ELEMENTS)) { const a = avant[id], b = apres[id]; if (!a && !b) continue; if (!a || !b) L.push({ genre: b ? 'ajoute' : 'enleve', id, a: a || null, b: b || null }); else if (a.ou !== b.ou) L.push({ genre: 'deplace', id, a, b }); else if (a.m !== b.m) L.push({ genre: 'retourne', id, a, b }); } return L;
  }
  /* « Remettre comme avant » : seulement ce que l'on voit changé sur la paire, et seulement si personne n'y a retouché depuis. permis(objet, autres) : la place est-elle encore libre ? Rend le nombre de choses remises. */
  function defaire(f, sujet, L, permis) {
    let n = 0;
    if (sujet === 'coin') {
      const g = f.amenagement, ou = (o) => g.objets.findIndex((q) => q.id === o.id && q.x === o.x && q.y === o.y && q.miroir === o.miroir);
      for (const d of L) {
        if (d.genre === 'grange') { if (g.grange === d.b) { g.grange = d.a; n++; } continue; }
        const i = d.b ? ou(d.b) : -1; if (d.b && i < 0) continue; const autres = g.objets.filter((_, k) => k !== i); if (d.a && !permis(d.a, autres)) continue;
        if (d.a && d.b) g.objets[i] = { ...d.a }; else if (d.b) g.objets.splice(i, 1); else g.objets.push({ ...d.a }); n++;
      }
    }
    if (sujet === 'etal') {
      const g = f.projets.village.decor;
      for (const d of L) { const q = g[d.id]; if (d.b ? !q || q.ou !== d.b.ou || q.m !== d.b.m : q) continue; if (d.a && Object.entries(g).some(([id, x]) => id !== d.id && x.ou === d.a.ou)) continue; if (d.a) g[d.id] = { ...d.a }; else delete g[d.id]; n++; }
    }
    return n;
  }

  /* --- Ce qui est gardé avec chaque ferme --- */
  const nouveaux = () => ({ n: 0, vu: null, invites: [], fete: 0, village: { cours: null, offres: [], recents: [], traces: [], faits: 0, achats: {}, decor: {} }, bonnet: { n: 0, cours: null, favoris: [], porte: null, patron: null }, album: { n: 0, cours: null, paires: [], derniere: null } });
  const entier = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0), objet = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), dans = (v, L) => (L.includes(v) ? v : null), uniques = (v, L) => (Array.isArray(v) ? [...new Set(v.filter((x) => L.includes(x)))] : []);
  function verifierModele(m) {
    if (!m || !Object.hasOwn(FORMES, m.forme) || !Array.isArray(m.bandes) || m.bandes.length < BANDES[0] || m.bandes.length > BANDES[1] || !m.bandes.every((x) => COULEURS.includes(x)) || !COULEURS.includes(m.revers)) return null;
    return { forme: m.forme, bandes: m.bandes.slice(), revers: m.revers, pompon: dans(m.pompon, COULEURS) };
  }
  function verifierVillage(v, verifierRoute) {
    const e = nouveaux().village; v = objet(v); const ids = Object.keys(IDEES);
    e.offres = uniques(v.offres, ids).slice(0, 2); e.recents = uniques(v.recents, [...ids]).slice(-3); e.traces = uniques(v.traces, ids); e.faits = entier(v.faits, 1e6);
    for (const [id, p] of Object.entries(objet(v.achats))) if (ELEMENTS[id] && ELEMENTS[id].prix && Number.isInteger(p) && p >= 0 && p < 100) e.achats[id] = p;
    const pris = new Set();
    for (const [id, q] of Object.entries(objet(v.decor))) if (ELEMENTS[id] && possede(e, id) && q && PLACES[ELEMENTS[id].type].includes(q.ou) && !pris.has(q.ou)) { pris.add(q.ou); e.decor[id] = { ou: q.ou, m: q.m === true }; }
    const q = v.cours; if (!q || !idee(q.id) || (idee(q.id).sur && !possede(e, idee(q.id).trace)) || !ETAPES_VILLAGE.includes(q.etape) || !Number.isInteger(q.no) || q.no < 1) return e;
    const plan = Array.isArray(q.plan) && q.plan.length === 3 && q.plan.every((x) => x === null || [0, 1, 2].includes(x)) && new Set(q.plan.filter((x) => x !== null)).size === q.plan.filter((x) => x !== null).length ? q.plan.slice() : [null, null, null];
    const n = articles(q.id).length, poses = Array.isArray(q.poses) && q.poses.length === n && q.poses.every((x) => x === null || [0, 1, 2, 3].includes(x)) && new Set(q.poses.filter((x) => x !== null)).size === q.poses.filter((x) => x !== null).length ? q.poses.slice() : Array(n).fill(null);
    e.cours = { no: q.no, id: q.id, etape: q.etape, niveau: [0, 1, 2].includes(q.niveau) ? q.niveau : 0, plan, poses, monte: q.monte === true, route: verifierRoute(q.route) };
    if (e.cours.etape !== 'preparer' && e.cours.etape !== 'charger' && plan.includes(null)) e.cours.plan = plansBons(q.id, e.cours.niveau)[0];
    return e;
  }
  function verifierBonnet(b) {
    const e = nouveaux().bonnet; b = objet(b); e.n = entier(b.n, 1e6);
    e.favoris = (Array.isArray(b.favoris) ? b.favoris : []).map(verifierModele).filter(Boolean).slice(0, FAVORIS); e.porte = verifierModele(b.porte); e.patron = verifierModele(b.patron);
    const q = b.cours; if (!q || !Object.hasOwn(FORMES, q.forme) || !Object.hasOwn(REGLES, q.regle) || !ETAPES_BONNET.includes(q.etape) || !Number.isInteger(q.no) || q.no < 1) return e;
    const m = entier(q.motif, 1e6), n = q.regle === 'inventer' ? null : motif(q.regle, m).bandes.length, ok = Array.isArray(q.bandes) && (n === null ? q.bandes.length >= BANDES[0] && q.bandes.length <= BANDES[1] : q.bandes.length === n) && q.bandes.every((x) => x === null || COULEURS.includes(x));
    e.cours = { no: q.no, forme: q.forme, regle: q.regle, motif: m, laine: q.laine === 'vraie' ? 'vraie' : 'pret', brins: Array.from({ length: BRINS }, (_, i) => Boolean(Array.isArray(q.brins) && q.brins[i] === true)), fil: entier(q.fil, TOURS), bandes: ok ? q.bandes.slice() : bandesDepart(q.regle, m), revers: dans(q.revers, COULEURS) || 'ecru', pompon: dans(q.pompon, COULEURS), patron: verifierModele(q.patron), etape: q.etape };
    if (['finir', 'fini'].includes(e.cours.etape) && !complet(e.cours)) e.cours.etape = 'composer';
    return e;
  }
  const verifier = (q, outils) => { const e = nouveaux(); q = objet(q); return { n: entier(q.n, 1e9), vu: dans(q.vu, FAMILLES), invites: uniques(q.invites, ['missions', 'surprises', 'tricoter', 'fete']), fete: entier(q.fete, 1e6), village: verifierVillage(q.village, outils.route), bonnet: verifierBonnet(q.bonnet), album: outils.album ? outils.album(q.album) : e.album }; };

  /* --- Reprendre --- Ce qui est commencé, avec le prochain geste. La dernière famille ouverte passe devant. */
  /* Ce que l'on a terminé, tous projets confondus. La fête invite à la première réalisation, puis toutes les trois : elle ne demande jamais un projet en particulier. */
  const realisations = (f) => f.projets.village.faits + (f.faits['mon-bonnet'] || 0) + f.projets.album.n;      // bonnet.n ne compte pas : c'est le numéro du prochain motif, même abandonné
  const feteOuverte = (f) => { const n = realisations(f), vu = f.projets.fete; return vu ? n >= vu + 3 : n > 0; };
  /* Combien de projets à finir avant la prochaine fête ; 0 : elle est prête. */
  const avantFete = (f) => (feteOuverte(f) ? 0 : f.projets.fete ? f.projets.fete + 3 - realisations(f) : 1);
  function avancement(f, famille) {
    const p = f.projets, v = p.village.cours, b = p.bonnet.cours, a = p.album.cours;
    if (famille === 'village' && v) return { commence: true, nom: idee(v.id).nom, geste: { preparer: Object.keys(manquants(f, idee(v.id).besoin)).length ? 'Préparer les produits' : 'Charger la remorque', charger: 'Charger la remorque', route: 'Aller au village', installer: 'Installer l’étal', servi: 'Voir ton étal' }[v.etape] };
    if (famille === 'bonnet' && b) return { commence: true, nom: 'Ton bonnet', geste: { trier: 'Trier la laine', filer: 'Filer la laine', composer: 'Tricoter les rayures', finir: 'Finir le bonnet', fini: b.laine === 'pret' ? 'Garder ton modèle' : 'Essayer ton bonnet' }[b.etape] };
    if (famille === 'album' && a) return { commence: true, nom: SUJETS[a.sujet], geste: a.apres ? 'Chercher la différence' : 'Reprendre la vue' };
    return { commence: false, nom: null, geste: { village: p.village.faits || p.village.traces.length ? 'Préparer une autre commande' : 'Choisir une commande', bonnet: 'Choisir ton bonnet', album: 'Garder une première vue' }[famille] };
  }
  const actifs = (f) => FAMILLES.filter((k) => avancement(f, k).commence);
  function reprendre(f) { const L = actifs(f), famille = L.includes(f.projets.vu) ? f.projets.vu : L[0]; if (!famille) return null; const q = avancement(f, famille); return { famille, court: q.nom, geste: q.geste, autres: L.length - 1 }; }

  const api = { idee, composer, surMesure, DEMANDES, PORTIONS, legume, legumesSoupe, possibles, laineEntiere, realisations, feteOuverte, avantFete, FAMILLES, RECETTES, LEGUMES, IDEES, ETAL, NIVEAUX, ELEMENTS, PLACES, ENVIES, LAINES, COULEURS, FORMES, REGLES, BRINS, TOURS, FAVORIS, BANDES, SUJETS, PAIRES, PLANS, differencesCoin, differencesEtal, defaire, source, chemin, prochain, manquants, jugerPlan, plansBons, envie, articles, jugerPoses, possede, offres, plusTard, signature, motif, bandesDepart, aCorriger, complet, modele, pareils, nouveaux, verifier, verifierModele, avancement, actifs, reprendre };
  racine.Projets = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
