/* La route des livraisons : on charge la remorque, on conduit jusqu'au moulin, au marché ou à l'étable, puis on décharge.
   Même caméra et même conduite que les champs (js/champs.js, js/conduite.js, js/engins3d.js). Une livraison ne donne pas de panier : elle compte pour les missions. */
(function () {
  'use strict';
  const { h, trace, icone, bouton, ecouter } = window.Interface;
  const { calme, borner, place } = window.Atelier, A = window.Atelier;
  const { image2, sol, CAM } = window.Champs, C = window.Conduite, G = window.Engins3D;

  /* Milieu des chemins, en mètres : écrit par outils/blender/jeu_lieux2.py (route.json). */
  const CHEMINS = {tronc: [[-14.0, 2.0], [-12.93, 2.01], [-11.86, 2.0], [-10.79, 2.01], [-9.71, 2.09], [-8.64, 2.28], [-7.54, 2.59], [-6.44, 2.99], [-5.36, 3.42], [-4.33, 3.86], [-3.38, 4.29], [-2.5, 4.77], [-1.66, 5.24], [-0.84, 5.67], [0.0, 6.0], [0.86, 6.19], [1.71, 6.28], [2.57, 6.32], [3.43, 6.36], [4.0, 6.4]], moulin: [[4.0, 6.4], [4.68, 6.85], [5.38, 7.27], [6.06, 7.71], [6.67, 8.21], [7.14, 8.82], [7.51, 9.56], [7.8, 10.39], [8.01, 11.22], [8.16, 11.98], [8.24, 12.61], [8.23, 13.15], [8.16, 13.63], [8.07, 14.11], [8.0, 14.6]], marche: [[4.0, 6.4], [4.87, 6.22], [5.74, 6.03], [6.61, 5.84], [7.45, 5.68], [8.27, 5.56], [9.08, 5.46], [9.87, 5.37], [10.62, 5.34], [11.29, 5.37], [11.87, 5.5], [12.35, 5.73], [12.77, 6.01], [13.18, 6.32], [13.6, 6.6]], etable: [[-4.0, 4.0], [-4.34, 4.64], [-4.69, 5.28], [-5.03, 5.91], [-5.37, 6.56], [-5.72, 7.22], [-6.09, 7.91], [-6.47, 8.6], [-6.83, 9.29], [-7.12, 9.98], [-7.32, 10.64], [-7.43, 11.29], [-7.49, 11.92], [-7.54, 12.56], [-7.6, 13.2]]};
  const LARGE = 2.1;      // au-delà, on roule dans l'herbe
  const ETAPES = Object.values(CHEMINS);
  const loin = (x, y) => { let d = 99; for (const l of ETAPES) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, e] = l[i], u = c - a, v = e - b, t = borner(((x - a) * u + (y - b) * v) / (u * u + v * v), 0, 1); d = Math.min(d, Math.hypot(x - a - u * t, y - b - v * t)); } return d; };
  const BORDS = { x0: -17.5, x1: 15.4, y0: -3.5, y1: 15.6 }, DEPART = [-9.2, 2.15, .1], CAISSES = [[-15.2, -.9], [-13.6, -1.3], [-12, -1.0]], NOMBRE = 3;
  const E = { taille: 1.08, axe: -.75, base: 2.1 * 1.08, braque: .72, vite: 3.6, reculer: 1.8, avant: 3.4, remorque: .78, attache: .55, crochet: 4.48 };
  E.timon = (E.crochet + 1.9) * E.remorque;
  const DESTS = {
    moulin: { nom: 'Le moulin', ici: 'au moulin', quoi: 'du blé', charge: 'les sacs de blé', objet: 'd-ble', icone: 'l-moulin', x: 8.0, y: 13.4, merci: 'Merci ! Le meunier a reçu le blé.', suite: ['moulin', 'Faire de la farine'] },
    marche: { nom: 'Le marché', ici: 'au marché', quoi: 'des légumes', charge: 'les cagettes de légumes', objet: 'carotte', icone: 'l-marche', x: 12.5, y: 5.9, merci: 'Merci ! Les légumes sont arrivés au marché.', suite: ['marche', 'Servir un client'] },
    etable: { nom: 'L’étable', ici: 'à l’étable', quoi: 'de la paille', charge: 'les bottes de paille', objet: 'd-paille', icone: 'vache', x: -7.5, y: 12.2, merci: 'Merci ! La paille est rangée à l’étable.', suite: ['etable', 'Aller à l’étable'] },
  };

  /* Les deux carrefours et leurs panneaux : place [x, y] en mètres, côté du chemin, et les destinations de chaque côté. */
  const CARREFOURS = [
    { x: -4.6, y: 3.7, panneaux: [{ x: -8.6, y: 6.6, vers: ['etable'] }, { x: .6, y: 1.2, vers: ['moulin', 'marche'] }] },
    { x: 3.6, y: 6.4, panneaux: [{ x: 3.4, y: 9.4, vers: ['moulin'] }, { x: 7.2, y: 3.3, vers: ['marche'] }] },
  ];
  /* Le trajet entier, du départ à l'arrivée, et le point à viser un peu plus loin devant l'engin. */
  const trajet = (id) => { const l = CHEMINS[id], t = CHEMINS.tronc.slice(); if (id === 'etable') t.length = t.findIndex(([x]) => x > -4.9); return [...t, ...l]; };
  function viser(L, x, y) { let c = 0, d = 1e9; L.forEach(([a, b], i) => { const e = Math.hypot(a - x, b - y); if (e < d) { d = e; c = i; } }); while (c < L.length - 1 && Math.hypot(L[c][0] - x, L[c][1] - y) < 3.6) c++; return L[c]; }

  /* Rangées possibles pour poser le chargement, en fraction du décor : au pied du bâtiment, sur la cour ou dans l'herbe à côté. */
  const RANGEES = {
    moulin: [[[.765, .345], [.800, .375], [.765, .415]], [[.640, .350], [.655, .395], [.690, .340]], [[.752, .455], [.784, .480], [.812, .450]]],
    marche: [[[.765, .445], [.800, .430], [.775, .400]], [[.690, .650], [.725, .665], [.760, .650]]],
    etable: [[[.200, .345], [.232, .352], [.264, .362]], [[.395, .365], [.390, .405], [.365, .345]], [[.290, .530], [.255, .540], [.220, .530]]],
  };
  /* L'engin vu à l'écran : des points du nez du tracteur au bout de la remorque, à deux hauteurs. */
  function silhouette(m) {
    const L = [], pt = (x, y) => { for (const z of [.2, 1.3, 2.3]) L.push(image2(x, y, z)); }, c = Math.cos(m.a), s = Math.sin(m.a), C2 = Math.cos(m.b), S2 = Math.sin(m.b);
    for (let u = -1; u <= 3; u += .8) for (const v of [-.9, 0, .9]) pt(m.x + c * u - s * v, m.y + s * u + c * v);
    for (let u = -E.crochet - 2.6; u <= -1; u += .9) for (const v of [-1, 0, 1]) { const k = E.remorque, x = m.x - c * E.attache, y = m.y - s * E.attache; pt(x + (C2 * u - S2 * v) * k, y + (S2 * u + C2 * v) * k); }
    return L;
  }
  function choisirRangee(dest, m) {
    const id = Object.keys(DESTS).find((k) => DESTS[k] === dest), L = silhouette(m);
    const note = (R) => Math.min(...R.map(([x, y]) => Math.min(...L.map((q) => Math.hypot(q.x - x, (q.y - y + .035) * .75)))));
    const R = RANGEES[id].map((r) => [r, note(r)]), loin2 = R.find(([, n]) => n > .055) || R.reduce((a, b) => (b[1] > a[1] ? b : a));
    return loin2[0].map(([x, y]) => { const q = sol(x, y); return [q.x, q.y]; });
  }

  function ecran(jeu) {
    const f = jeu.ferme, saison = f.saison === 'ete' ? '' : '-' + f.saison;
    /* Une route du marché du village (js/village.js) : gardée à part, elle n'écrase jamais la livraison classique. Les caisses sont déjà rangées, comme sur le plan. */
    const projet = jeu.but && jeu.but.projet === 'village' && f.projets.village.cours && f.projets.village.cours.etape === 'route' ? f.projets.village.cours : null;
    let vivant = true, dest = null, phase = 'choix', m = null, arriere = false, doigt = null, cible = null, trame = 0, temps = 0, dernier = 0, panneau = null, compris = false, herbe = 0, arrive = false, mode = 'conduire', ligne = null, passes = 0, question = null, derriere = true;
    const charges = Array(NOMBRE).fill('sol'), fleches = new Set(), poussieres = [];      // sol : par terre, remorque, main, arrive
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);
    const vehicules = h('canvas.couche.vehicules', { 'aria-hidden': 'true' }), effets = h('canvas.couche.effets', { 'aria-hidden': 'true' });
    const zone = h('button.zone.terrain', { type: 'button', 'aria-label': 'La route. Flèche du haut pour avancer, du bas pour reculer, gauche et droite pour tourner.', onpointerdown: debut, onpointermove: suivre, onpointerup: fin, onpointercancel: fin, onlostpointercapture: fin });
    const decor = h('div.decor', {}, window.Interface.image(`images/decors/4x3/route${saison}.webp`, 'La route de la ferme : un chemin mène au moulin, au marché et à l’étable'), zone, vehicules, effets);
    const consigne = A.consigne(), bandeau = h('div.bandeau.but');
    const e = h('section.ecran.scene.atelier.aux-champs', {}, decor, h('header.haut', {}, jeu.retour, consigne, projet ? h('button.pastille.droite', { type: 'button', onclick: () => { lever(); question = null; mode = mode === 'suivre' ? 'conduire' : 'suivre'; window.Sons.jouer('poser'); garder(); afficher(); } }) : h('button.pastille.droite', { type: 'button', onclick: () => choisir() }, icone('remorque'), 'Livraisons')), bandeau);
    const main = A.main(decor, f.avatar, .15), moteur = G.creer(vehicules, CAM); let secours = null;
    const sens = [['Avant', 'avancer', false], ['Arrière', 'reculer', true]].map(([nom, ic, r]) => h('button.pastille.sens', { type: 'button', 'aria-pressed': 'false', onclick: () => { lever(); arriere = r; afficher(); zone.focus({ preventScroll: true }); } }, trace(ic), nom));
    const poste = h('div.poste', { role: 'group', 'aria-label': 'Sens de la marche' }, sens); e.append(poste);

    /* --- Les caisses --- */
    const caisses = charges.map((_, i) => {
      const im = icone('paille'), b = h('button.zone.caisse', { type: 'button', style: { zIndex: 907 }, onclick: () => bouger(i) }, im); decor.append(b); return { b, im };
    });
    /* Place d'une caisse sur le plateau de la remorque. */
    const surPlateau = (i) => { const pile = projet && projet.niveau === 2 && i === 1, k = pile ? 1.62 : i, c = Math.cos(m.b), s = Math.sin(m.b), hx = m.x - Math.cos(m.a) * E.attache, hy = m.y - Math.sin(m.a) * E.attache, u = (-E.crochet - 1.75 + k * 1.75) * E.remorque; return image2(hx + c * u, hy + s * u, pile ? 2.5 : 1.55); };
    const auSol = (i) => image2(...CAISSES[i], .5);
    /* Où l'on décharge : la rangée la plus éloignée du tracteur et de sa remorque, là où ils se sont arrêtés. Elle ne change plus ensuite. */
    let rangee = null; const livree = (i) => { if (!rangee) rangee = choisirRangee(dest, m); return image2(...rangee[i], .5); };
    function placer(i) {
      if (!m || !dest) return; const c = charges[i], q = c === 'remorque' ? surPlateau(i) : c === 'arrive' ? livree(i) : auSol(i), l = 1.75 * q.m;
      Object.assign(caisses[i].b.style, place([q.x - l / 2, q.y - l * .85, l, l * 4 / 3]));
    }
    function bouger(i) {
      const but = phase === 'charger' && charges[i] === 'sol' ? 'remorque' : phase === 'decharger' && charges[i] === 'remorque' ? 'arrive' : null;
      if (!but) return;
      const de = charges[i] === 'sol' ? auSol(i) : surPlateau(i), a = but === 'remorque' ? surPlateau(i) : livree(i), objet = { src: window.Interface.cheminIcone(dest.objet), l: 1.75 * a.m, ax: .5, ay: .3 };
      charges[i] = 'main'; caisses[i].b.classList.add('cachee');
      main.faire([{ x: de.x, y: de.y - .02, pose: 'ouverte', objet: null, duree: 380 }, { x: de.x, y: de.y - .05, objet, duree: 200 }, { x: a.x, y: a.y - .06, duree: 520 }, { x: a.x, y: a.y - .015, duree: 180, fait: () => {
        charges[i] = but; caisses[i].b.classList.remove('cachee'); window.Sons.jouer('poser');
        if (charges.every((c) => c === but)) { if (but === 'remorque') { phase = 'choisir'; quiConduit(); } else livrer(); } if (phase !== 'fini' && phase !== 'choisir') garder(); afficher();
      } }, { objet: null, duree: 60 }]);
      afficher();
    }
    /* Les panneaux de bois, plantés aux carrefours. En « Accompagne-moi », l'enfant les lit et choisit le chemin. */
    const panneaux = CARREFOURS.flatMap((c, k) => c.panneaux.map((p) => {
      const b = h('button.panneau-bois', { type: 'button', disabled: '', 'aria-label': `Panneau : ${p.vers.map((v) => DESTS[v].nom).join(' et ')}`, onclick: () => repondre(k, p) }, p.vers.map((v) => h('span', {}, icone(DESTS[v].icone), DESTS[v].nom))), q = image2(p.x, p.y, 0);
      Object.assign(b.style, { left: q.x * 100 + '%', top: q.y * 100 + '%' }); decor.append(b); return { b, k, p };
    }));
    function demander(k) { question = k; m.v = 0; lever(); window.Sons.jouer('poser'); afficher(); const b = panneaux.find((q) => q.k === k).b; b.focus({ preventScroll: true }); }
    function repondre(k, p) {
      if (question !== k) return; const id = Object.keys(DESTS).find((n) => DESTS[n] === dest);
      if (p.vers.includes(id)) { question = null; passes = k + 1; window.Sons.jouer('juste'); afficher(); } else consigne.dire(`Ce chemin va ${DESTS[p.vers[0]].ici}. Cherche le panneau « ${dest.nom} ».`);
    }
    /* La livraison en cours est gardée : on la retrouve au même endroit. */
    const cle = () => Object.keys(DESTS).find((n) => DESTS[n] === dest);
    function garder() {
      if (projet) { if (m && phase === 'conduire') projet.route = { dest: 'marche', phase, mode, charges: [true, true, true], m: [m.x, m.y, m.a, m.b].map((v) => Math.round(v * 1e3) / 1e3) }; jeu.enregistrer(); return; }
      if (dest && m && ['charger', 'conduire', 'decharger'].includes(phase === 'arreter' ? 'decharger' : phase)) f.route = { dest: cle(), phase: phase === 'arreter' ? 'decharger' : phase, mode, charges: charges.map((c) => (phase === 'charger' ? c === 'remorque' : phase === 'conduire' ? true : c === 'arrive')), m: [m.x, m.y, m.a, m.b].map((v) => Math.round(v * 1e3) / 1e3) };
      else f.route = null;
      jeu.enregistrer();
    }
    function reprendre() {
      const r = projet ? projet.route || { dest: 'marche', phase: 'conduire', mode: 'conduire', charges: [true, true, true], m: [...DEPART, .1] } : f.route; dest = DESTS[r.dest]; rangee = null; mode = r.mode; phase = r.phase; r.charges.forEach((c, i) => { charges[i] = phase === 'charger' ? (c ? 'remorque' : 'sol') : phase === 'conduire' ? 'remorque' : c ? 'arrive' : 'remorque'; });
      m = C.nouveau(r.m[0], r.m[1], r.m[2]); m.b = r.m[3]; ligne = trajet(r.dest); passes = CARREFOURS.filter((c) => m.x > c.x + 1).length; caisses.forEach((c, i) => { c.im.src = projet ? caisseDuPlan(i) : window.Interface.cheminIcone(dest.objet); c.b.classList.toggle('du-village', Boolean(projet)); }); if (panneau) panneau.remove(); panneau = null; afficher();
    }
    /* Le fond de la remorque est devant, la porte derrière : même rangement que sur le plan. */
    const caisseDuPlan = (i) => { const x = projet.plan[projet.niveau === 2 ? [1, 2, 0][i] : 2 - i]; return `images/village/caisse-${window.Projets.IDEES[projet.id].caisses[x].image}.webp`; };
    /* Au village, les caisses sont posées devant l'étal : la suite est dans js/village.js. Rien n'est vendu ici. */
    function auVillage() {
      phase = 'arreter'; lever(); afficher(); consigne.dire('On est arrivés au village !'); window.Sons.jouer('juste');
      plusTard(() => { const r = jeu.valider((g) => { const c = g.projets.village.cours; if (!c || c.etape !== 'route') return false; c.etape = 'installer'; c.route = null; window.Sauvegarde.compter(g, 'livrer-marche'); return true; }); if (r !== 'perime') jeu.aller('village'); }, 900);
    }
    function quiConduit() {
      const texte = 'Qui conduit le tracteur ?';
      ouvrir('En route !', texte, [h('p.question', {}, texte), h('div.trois-champs.deux', {}, [['conduire', 'Je conduis', 'avancer', 'Tu tiens le tracteur du doigt.'], ['suivre', 'Accompagne-moi', 'route', 'Il roule tout seul. Tu lis les panneaux.']].map(([id, nom, ic, dit]) => h('button.champ-carte', { type: 'button', onclick: () => { window.Voix.arreter(); mode = id; panneau.remove(); panneau = null; phase = 'conduire'; garder(); afficher(); zone.focus({ preventScroll: true }); } }, trace(ic), h('b', {}, nom), h('span', {}, dit))))], []);
    }
    /* Le blé vient de la réserve quand il y en a assez pour le moulin, sinon le voisin le prête. Il reste compté dans la réserve : c'est le moulin qui l'utilise. */
    const duVoisin = () => dest === DESTS.moulin && window.Sauvegarde.stock(f, 'ble') < 3;
    const quoi = () => (dest !== DESTS.moulin ? dest.quoi : duVoisin() ? 'le blé du voisin' : 'le blé de ta réserve');
    const merci = () => (dest !== DESTS.moulin ? dest.merci : duVoisin() ? 'Merci ! Le meunier a reçu le blé du voisin.' : 'Merci ! Le meunier a reçu ton blé. Il va le moudre.');
    function livrer() {
      phase = 'fini'; f.route = null; window.Sauvegarde.compter(f, 'livrer-' + Object.keys(DESTS).find((k) => DESTS[k] === dest)); jeu.enregistrer(); window.Sons.jouer('reussite');
      const d = dest, m2 = merci(); plusTard(() => ouvrir('Livraison terminée !', m2, [h('p.question', {}, m2)], [jeu.but ? h('button.bouton.premier', { type: 'button', onclick: () => jeu.aller('missions') }, icone('l-missions'), 'Ma mission') : h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), bouton('Autre livraison', 'route', choisir, '.doux'), jeu.peutAller(d.suite[0]) ? h('button.bouton' + (jeu.but ? '.doux' : '.premier'), { type: 'button', onclick: () => jeu.aller(d.suite[0]) }, trace('jouer'), d.suite[1]) : null]), 1100);
    }

    /* --- Panneaux --- */
    function ouvrir(titre, texte, corps, boutons) {
      if (panneau) panneau.remove(); lever();
      panneau = h('div.voile', {}, h('div.decouverte.large', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, h('header', {}, icone('remorque'), h('h2', {}, titre), ecouter(`${titre} ${texte}`, 'la phrase')), corps, boutons.length ? h('div.rangee.fin', {}, boutons) : null));
      e.append(panneau); afficher(); const p = panneau.querySelector('.premier, .champ-carte'); if (p) p.focus({ preventScroll: true });
    }
    function choisir() {
      const texte = 'Que veux-tu transporter ?', conseil = window.Missions.actives(f).flatMap((x) => window.Missions.avance(f, x)).find((l) => l[3] === 'route' && l[1] < l[2]);
      ouvrir('Les livraisons', texte, [h('p.question', {}, texte), h('div.trois-champs', {}, Object.entries(DESTS).map(([id, d]) => h('button.champ-carte' + (conseil && conseil[0].includes(d.ici) ? '.premier' : ''), { type: 'button', onclick: () => partir(id) }, icone(d.objet), h('b', {}, d.nom), h('span', {}, id === 'moulin' ? (window.Sauvegarde.stock(f, 'ble') < 3 ? 'Porter le blé du voisin' : 'Porter le blé de ta réserve') : `Porter ${d.quoi}`))))], []);
    }
    function partir(id) {
      window.Voix.arreter(); panneau.remove(); panneau = null; dest = DESTS[id]; rangee = null; mode = 'conduire'; ligne = trajet(id); passes = 0; question = null; phase = 'charger'; arriere = false; compris = false; charges.fill('sol'); m = C.nouveau(...DEPART); m.b = 0;
      for (const c of caisses) { c.im.src = window.Interface.cheminIcone(dest.objet); } garder(); afficher();
    }

    /* --- Conduite : le doigt devant le tracteur, comme aux champs --- */
    const roule = () => phase === 'conduire' && !panneau;
    const lire = (ev) => { const c = decor.getBoundingClientRect(), s = sol((ev.clientX - c.left) / c.width, Math.max(.12, (ev.clientY - c.top) / c.height)); return { x: borner(s.x, BORDS.x0, BORDS.x1), y: borner(s.y, BORDS.y0, BORDS.y1) }; };
    function lever() { doigt = null; cible = null; arrive = false; fleches.clear(); }
    function debut(ev) { if (!roule() || mode === 'suivre' || doigt !== null || ev.button) return; doigt = ev.pointerId; fleches.clear(); cible = lire(ev); compris = true; afficher(); try { zone.setPointerCapture(doigt); } catch { /* pointeur déjà relâché */ } }
    function suivre(ev) { if (ev.pointerId === doigt) cible = lire(ev); }
    function fin(ev) { if (ev.pointerId === doigt) lever(); }
    const appui = (ev) => { if (!ev.key.startsWith('Arrow') || !roule() || mode === 'suivre' || ev.target.closest('dialog, input')) return; ev.preventDefault(); cible = null; doigt = null; fleches.add(ev.key); compris = true; if (ev.key === 'ArrowDown' !== arriere && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) arriere = ev.key === 'ArrowDown'; afficher(); };
    const relache = (ev) => { fleches.delete(ev.key); }, partirDuJeu = () => lever();
    document.addEventListener('keydown', appui); document.addEventListener('keyup', relache); window.addEventListener('blur', partirDuJeu);
    function rouler(dt) {
      let gaz = 0, tour = 0;
      if (fleches.size) { tour = (fleches.has('ArrowRight') ? .8 : 0) - (fleches.has('ArrowLeft') ? .8 : 0); gaz = fleches.has('ArrowDown') ? -1 : fleches.has('ArrowUp') ? 1 : 0; }
      else if (cible && roule()) { const reste = Math.hypot(cible.x - m.x, cible.y - m.y) - (arriere ? 5.5 : 1); arrive = arrive ? reste < 1.1 : reste < .5; if (!arrive) { gaz = arriere ? -1 : 1; tour = C.versLePoint(m, E, cible.x, cible.y, arriere); } }
      if (roule() && mode === 'suivre') {
        const c = CARREFOURS[passes]; if (question === null && c && m.x > c.x - 2.4) demander(passes);
        if (question === null) { const [x, y] = viser(ligne, m.x, m.y); gaz = .72; tour = C.versLePoint(m, E, x, y, false); }
      }
      const dehors = loin(m.x, m.y) > LARGE; herbe = borner(herbe + (dehors && Math.abs(m.v) > .2 ? dt : -dt), 0, 1.5);
      C.avancer(m, E, { volant: tour, gaz }, dt, BORDS, dehors ? .5 : 1);
      if (mode === 'conduire') { const n = CARREFOURS.filter((q) => m.x > q.x + 1).length; if (n !== passes) { passes = n; afficher(); } }
      window.Sons.tenir('moteur', .10 + .22 * Math.abs(m.v) / E.vite, .78 + .5 * Math.abs(m.v) / E.vite);
      /* Un peu de poussière, seulement derrière les roues de la remorque : le chargement reste toujours visible. */
      if (m.v > .8 && !calme() && Math.random() < dt * 5) {
        const c = Math.cos(m.b), s = Math.sin(m.b), u = -(E.crochet + 3.6) * E.remorque, v = (Math.random() < .5 ? -1 : 1) * .7;
        poussieres.push({ x: m.x - Math.cos(m.a) * E.attache + c * u - s * v, y: m.y - Math.sin(m.a) * E.attache + s * u + c * v, t: .8 });
      }
      if (roule() && Math.hypot(m.x - dest.x, m.y - dest.y) < 1.7) { if (projet) { auVillage(); return; } lever(); phase = 'arreter'; garder(); afficher(); plusTard(() => { phase = 'decharger'; afficher(); }, 700); }
    }
    function dessinerEngin(dt) {
      const plat = !moteur || moteur.perdu;
      if (plat && !secours) { secours = h('canvas.couche.vehicules', { 'aria-hidden': 'true', width: vehicules.width, height: vehicules.height }); vehicules.after(secours); }
      if (secours) secours.style.display = plat ? '' : 'none';
      const bleu = window.Sauvegarde.a(f, 'tracteur-bleu');
      if (plat) { G.croquis(secours, image2, m ? { m, E: { ...E, modele: 'tracteur', outil: null }, leve: 1, bleu } : null); return; }
      if (!m) { moteur.dessiner([]); return; }
      const D = window.EnginsDonnees, { suite: S3, bouger: b3, grandir, tx, ty, tz } = G, vif = calme() ? 0 : 1, allure = Math.abs(m.v) / E.vite, cahot = vif * allure * (loin(m.x, m.y) > LARGE ? .022 : .009), L = [];
      const base = S3(b3(m.x, m.y), tz(m.a), grandir(E.taille), b3(-E.axe, 0)), roues = (n, rep, r1) => D[n].roues.map((r) => ({ engin: n, piece: r.m, bleu: bleu && n === 'tracteur', M: S3(rep, b3(...r.p), tz(n === 'tracteur' && r.p[0] > .5 ? m.d : 0), ty(m.route / (r.r * r1))) }));
      L.push({ engin: 'tracteur', piece: 'corps', bleu, M: S3(base, b3(0, 0, vif * .004 * Math.sin(temps * 47) + cahot * Math.sin(temps * 11)), ty(-borner(m.elan, -3, 3) * .008), tx(cahot * Math.sin(temps * 8.7))) }, ...roues('tracteur', base, E.taille));
      const rem = S3(b3(m.x - Math.cos(m.a) * E.attache, m.y - Math.sin(m.a) * E.attache), tz(m.b), grandir(E.remorque), b3(-E.crochet, 0));
      L.push({ engin: 'remorque', piece: 'corps', M: S3(rem, b3(0, 0, cahot * Math.sin(temps * 9.4)), tx(cahot * .8 * Math.sin(temps * 7.1))) }, ...roues('remorque', rem, E.remorque)); moteur.dessiner(L);
    }
    let W = 0, H = 0;
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; effets.width = W; effets.height = H; const r = Math.min(1.5, devicePixelRatio || 1); for (const v of [vehicules, secours]) if (v) { v.width = W * r; v.height = H * r; } });
    observateur.observe(decor);
    function dessinerEffets(dt) {
      const c = effets.getContext('2d'); c.clearRect(0, 0, W, H); if (!m) return;
      for (let i = poussieres.length; i--;) { const p = poussieres[i]; p.t -= dt; if (p.t <= 0) { poussieres.splice(i, 1); continue; } const q = image2(p.x, p.y, .15 + (.8 - p.t) * .4); c.globalAlpha = p.t * .22; c.fillStyle = '#cbb491'; c.beginPath(); c.arc(q.x * W, q.y * H, (.16 + (.8 - p.t) * .4) * q.m * W, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      if (phase !== 'conduire' || panneau || f.aide === 'expert') return;
      /* Le but : un cercle clair au sol, à l'arrivée. Devant l'engin, le repère montre où poser le doigt. */
      const onde = calme() ? .8 : .6 + .3 * Math.sin(temps * 3), rond = (r) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, q = image2(dest.x + Math.cos(a) * r, dest.y + Math.sin(a) * r); c[i ? 'lineTo' : 'moveTo'](q.x * W, q.y * H); } c.closePath(); };
      rond(2); c.globalAlpha = onde; c.lineWidth = Math.max(4, W * .006); c.strokeStyle = 'rgba(40,30,0,.55)'; c.stroke(); c.lineWidth = Math.max(2.5, W * .0035); c.strokeStyle = '#ffd02e'; c.stroke(); c.globalAlpha = onde * .25; c.fillStyle = '#ffd02e'; c.fill();
      const a = m.a + (arriere ? Math.PI : 0), cs = Math.cos(a), sn = Math.sin(a), pt = (u, v) => { const q = image2(m.x + cs * u - sn * v, m.y + sn * u + cs * v); return [q.x * W, q.y * H]; };
      if (!cible && mode !== 'suivre') { const libre = A.repere(c, W, H, pt, arriere ? 6.6 : E.avant, temps) || !arriere; if (libre !== derriere) { derriere = libre; afficher(); } }
      c.globalAlpha = 1;
    }
    function boucle(t) {
      e.classList.toggle('roule', Boolean(cible || fleches.size));      // petit écran : les boutons s'effacent
      if (!vivant) return; const dt = Math.min(.05, (t - (dernier || t)) / 1000); dernier = t; temps += dt;
      if (m && dt) { if (phase === 'conduire' || phase === 'arreter') { const avant = herbe > .6; rouler(dt); if (herbe > .6 !== avant) afficher(); } for (let i = 0; i < NOMBRE; i++) placer(i); }
      dessinerEngin(dt); dessinerEffets(dt); trame = requestAnimationFrame(boucle);
    }

    const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
    function afficher() {
      zone.classList.toggle('actif', roule()); zone.tabIndex = roule() ? 0 : -1; poste.hidden = !roule() || mode === 'suivre'; for (const { b, k } of panneaux) { b.disabled = question !== k; b.classList.toggle('demande', question === k); b.hidden = mode === 'suivre' && k < passes; b.classList.toggle('plus-loin', phase === 'conduire' && k > passes); } sens.forEach((b, i) => b.setAttribute('aria-pressed', String(arriere === Boolean(i)))); bandeau.hidden = !dest;
      if (dest) bandeau.replaceChildren(icone(dest.icone), h('span', {}, h('b', {}, dest.nom), h('small', {}, projet ? window.Projets.IDEES[projet.id].nom : `Porter ${quoi()}`)));
      if (projet) e.querySelector('.haut > .droite').replaceChildren(trace(mode === 'suivre' ? 'avancer' : 'route'), mode === 'suivre' ? 'Je conduis' : 'Accompagne-moi');
      caisses.forEach(({ b }, i) => { const oui = (phase === 'charger' && charges[i] === 'sol') || (phase === 'decharger' && charges[i] === 'remorque'); b.disabled = !oui; b.classList.toggle('brille', oui); b.style.display = dest ? '' : 'none'; b.setAttribute('aria-label', `${phase === 'charger' ? 'Charger' : 'Décharger'}, numéro ${i + 1}`); });
      if (!dest) { consigne.dire('Choisis ce que tu veux transporter.'); main.montrer(null); return; }
      const texte = phase === 'charger' ? `Pose ${dest.charge} sur la remorque.` : phase === 'choisir' ? 'Tout est chargé. En route !' : phase === 'conduire' && mode === 'suivre' ? (question === null ? (passes > (dest === DESTS.etable ? 0 : 1) ? `C’est le bon chemin ! On va ${dest.ici}.` : 'Regarde la route. Un panneau arrive bientôt.') : `Lis les panneaux. Lequel va ${dest.ici} ?`) : phase === 'conduire' ? (herbe > .6 ? 'L’herbe est molle ! Reviens sur le chemin.' : arriere && !derriere ? 'Avance d’abord : il n’y a pas de place derrière.' : compris && !arriere ? `Suis le chemin pour aller ${dest.ici}.` : `Garde ${souris ? 'le clic' : 'le doigt'} ${arriere ? 'derrière la remorque' : 'devant le tracteur'}.`) : phase === 'fini' ? merci() : `Tu es arrivé ! Décharge ${dest.charge}.`;
      consigne.dire(texte); bandeau.hidden = texte.includes(dest.ici);      // la destination n'est dite qu'à un endroit
      const i = phase === 'charger' ? charges.indexOf('sol') : phase === 'decharger' ? charges.indexOf('remorque') : -1;
      if (i < 0 || !m) { main.montrer(null); return; } const de = phase === 'charger' ? auSol(i) : surPlateau(i), a = phase === 'charger' ? surPlateau(i) : livree(i);
      main.montrer([{ x: de.x, y: de.y - .02, pose: 'ouverte', objet: null, duree: 500 }, { x: a.x, y: a.y - .03, duree: 900 }]);
    }
    trame = requestAnimationFrame(boucle); plusTard(() => {
      if (projet) { reprendre(); zone.focus({ preventScroll: true }); return; }
      if (!f.route) { choisir(); return; } const d = DESTS[f.route.dest], texte = `Tu portais ${d.quoi} ${d.ici}.`;
      ouvrir('Ta livraison t’attend', texte, [h('p.question', {}, texte)], [bouton('Autre livraison', 'route', () => { f.route = null; jeu.enregistrer(); choisir(); }, '.doux'), bouton('Continuer', 'jouer', reprendre, '.premier')]);
    }, 0);
    e.quitter = () => { if (phase === 'conduire' || phase === 'arreter') garder(); vivant = false; if (moteur) moteur.fermer(); cancelAnimationFrame(trame); observateur.disconnect(); main.quitter(); document.removeEventListener('keydown', appui); document.removeEventListener('keyup', relache); window.removeEventListener('blur', partirDuJeu); };
    e.essai = { get m() { return m; }, get phase() { return phase; }, charges, partir, bouger, viser: (x, y) => { cible = { x, y }; } };      // pour les essais automatiques
    return e;
  }

  window.Route = { ecran, choisirRangee, silhouette, trajet, viser, CHEMINS, loin, DESTS, E, BORDS, DEPART, resume: (_, noms, f) => (f && f.route ? `Une livraison t’attend : ${DESTS[f.route.dest].nom.toLowerCase()}` : 'Porter le blé, les légumes ou la paille') };
})();
