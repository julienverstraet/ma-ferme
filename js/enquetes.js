/* Les petites enquêtes : on cherche des indices dans un vrai décor de la ferme, on les relit quand on veut, puis on compare avec les suspects.
   Personne n'est puni : le coupable avait faim ou voulait jouer. La solution est fixée au départ par f.enquetes.n ; se tromper ne coûte rien. Un son a toujours son dessin. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, { calme, place } = A;

  /* Les empreintes, dessinées dans un carré de côté 1, orteils vers le haut. */
  const ovale = (c, x, y, a, b, t = 0) => { c.beginPath(); c.ellipse(x, y, a, b, t, 0, 7); c.fill(); };
  const PAS = {
    lapin(c) { for (const s of [-1, 1]) { ovale(c, s * .17, -.20, .085, .25, s * .08); ovale(c, s * .09, s > 0 ? .20 : .34, .060, .085); } },
    chevre(c) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .035, .32); c.bezierCurveTo(s * .27, .34, s * .30, -.02, s * .10, -.36); c.bezierCurveTo(s * .035, -.20, s * .03, .1, s * .035, .32); c.fill(); } },
    oie(c) { c.beginPath(); c.moveTo(0, .32); c.lineTo(-.36, -.22); c.quadraticCurveTo(-.16, -.16, 0, -.36); c.quadraticCurveTo(.16, -.16, .36, -.22); c.closePath(); c.save(); c.globalAlpha *= .55; c.fill(); c.restore(); c.lineWidth = .065; c.lineCap = 'round'; for (const [x, y] of [[-.34, -.22], [0, -.34], [.34, -.22]]) { c.beginPath(); c.moveTo(0, .30); c.lineTo(x, y); c.stroke(); } },
    poule(c) { c.lineWidth = .075; c.lineCap = 'round'; for (const [x, y] of [[-.28, -.18], [0, -.34], [.28, -.18], [.04, .34]]) { c.beginPath(); c.moveTo(0, .10); c.lineTo(x, y); c.stroke(); } },
    poney(c) { c.lineWidth = .15; c.lineCap = 'round'; c.beginPath(); c.arc(0, -.04, .25, Math.PI * .72, Math.PI * 2.28); c.stroke(); c.beginPath(); c.moveTo(-.09, .20); c.lineTo(0, -.02); c.lineTo(.09, .20); c.closePath(); c.fill(); },
    vache(c) { PAS.chevre(c); },
    canard(c) { c.save(); c.scale(.85, .85); PAS.oie(c); c.restore(); },
    chat(c) { ovale(c, 0, .12, .17, .14); for (const [x, y] of [[-.22, -.08], [-.08, -.22], [.08, -.22], [.22, -.08]]) ovale(c, x, y, .065, .085); },
    chien(c) { c.save(); c.scale(1.2, 1.2); PAS.chat(c); for (const [x, y] of [[-.235, -.20], [-.085, -.34], [.085, -.34], [.235, -.20]]) ovale(c, x, y, .016, .04); c.restore(); },
    mouton(c) { c.save(); c.scale(.85, .85); PAS.chevre(c); c.restore(); },
  };
  const BETES = {
    lapin: { nom: 'Le lapin', pas: 'Deux longues marques et deux petites : cet animal saute.', trouve: 'Des poils bruns, tout doux.', touffe: '#8f7a62' },
    chevre: { nom: 'La chèvre', pas: 'Un sabot fendu en deux.', trouve: 'Des poils blancs, longs et raides.', touffe: '#f1ece0' },
    oie: { nom: 'L’oie', pas: 'Un pied palmé : il y a de la peau entre les doigts.', trouve: 'Une grande plume blanche.', plume: '#ffffff' },
    poule: { nom: 'La poule', pas: 'Trois doigts fins devant, et un derrière.', trouve: 'Une petite plume rousse.', plume: '#b5642c' },
    poney: { nom: 'Le poney', pas: 'Un sabot rond, d’un seul morceau.', trouve: 'De longs crins, comme ceux d’une queue.', crin: '#d8bd8c' },
    mouton: { nom: 'Le mouton', pas: 'Un petit sabot fendu en deux.', trouve: 'De la laine blanche, toute frisée.', laine: '#f0eadb' },
    vache: { touffe: '#f4f1ea', tache: '#1d1b1a' }, canard: { plume: '#9aa0a3' }, chat: { touffe: '#8d8f92' }, chien: { touffe: '#3a3532' },
  };
  /* chemin : où passent les empreintes ; touffe et preuve : les deux autres indices ; fin : où apparaît le coupable [x, y du bas, largeur]. */
  const CAS = [
    { id: 'carottes', decor: 'potager', titre: 'Qui a croqué les carottes ?', suspects: ['lapin', 'chevre', 'oie'], chemin: [[.27, .685], [.33, .705], [.40, .695], [.46, .712]], touffe: [.665, .465], preuve: [.52, .555], reste: ['carotte', 'Une carotte croquée ! Il ne reste qu’un petit bout.'], fin: [.80, .80, .17], alt: 'Le potager, avec ses six bacs',
      mot: { lapin: 'Le lapin avait une petite faim. On lui prépare ses propres carottes !', chevre: 'La chèvre aime tout goûter. On ferme mieux la barrière !', oie: 'L’oie se promenait et elle a trouvé les carottes. On lui donne de l’herbe fraîche !' } },
    { id: 'poussin', cache: true, decor: 'poulailler', titre: 'Où est caché le poussin ?', alt: 'Le poulailler', objet: 'panier0', lieux: [[.285, .745, 'Derrière le panier'], [.27, .435, 'Dans le nid de gauche'], [.865, .72, 'Derrière la bassine'], [.65, .435, 'Dans le nid de droite'], [.485, .585, 'Sous le nichoir']] },
    { id: 'grain', decor: 'etable', titre: 'Qui a renversé le grain ?', suspects: ['poule', 'poney', 'mouton'], chemin: [[.30, .755], [.37, .772], [.45, .760], [.52, .775]], touffe: [.745, .44], preuve: [.70, .755], reste: ['seau-grain', 'Le seau de grain a été bousculé. Il en manque !'], fin: [.86, .81, .20], alt: 'L’étable, avec la paille et le bidon de lait',
      mot: { poule: 'La poule cherchait son goûter. On range le seau plus haut !', poney: 'Le poney a poussé le seau avec son nez. Il voulait jouer !', mouton: 'Le mouton était pressé de manger. On lui donne sa part !' } },
  ];
  /* Les trois premières enquêtes sont ici ; la liste complète et les suivantes sont dans js/mysteres.js et js/enquetes-plus.js. */
  const Y = window.Mysteres, casDe = (e) => CAS.find((k) => k.id === Y.casDe(e.n).id), solution = (e) => { const k = casDe(e), t = Y.tour(e.n); return k.cache ? (t * 2 + 2) % k.lieux.length : k.suspects[t % 3]; };

  function dessinPas(id, l = 96) { const t = h('canvas.pas', { width: l * 2, height: l * 2, 'aria-hidden': 'true' }), c = t.getContext('2d'); c.translate(l, l); c.scale(l * 2, l * 2); c.fillStyle = c.strokeStyle = '#4a3420'; PAS[id](c); return t; }
  function dessinTouffe(id, l = 96) {
    const b = BETES[id], t = h('canvas.pas', { width: l * 2, height: l * 2, 'aria-hidden': 'true' }), c = t.getContext('2d'); c.scale(l * 2, l * 2); c.lineCap = 'round'; const hasard = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    if (b.plume) {
      c.translate(.5, .5); c.rotate(.7); c.shadowColor = 'rgba(40,25,10,.5)'; c.shadowBlur = 6; c.shadowOffsetY = 4; c.fillStyle = b.plume; c.beginPath(); c.moveTo(0, -.42); c.bezierCurveTo(.17, -.26, .15, .12, .02, .24); c.lineTo(-.02, .24); c.bezierCurveTo(-.15, .10, -.15, -.24, 0, -.42); c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(70,45,20,.35)'; c.lineWidth = .006; for (let i = 0; i < 17; i++) { const y = -.30 + i * .032, e = .12 * Math.sin(Math.PI * Math.min(1, (y + .42) / .62)); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, y + .05); c.quadraticCurveTo(s * e * .6, y + .01, s * e, y - .03); c.stroke(); } } c.strokeStyle = id === 'oie' ? '#cbb98f' : '#6d3a16'; c.lineWidth = .016; c.beginPath(); c.moveTo(0, -.38); c.quadraticCurveTo(.012, 0, 0, .43); c.stroke();
    } else for (let i = 0; i < (b.crin ? 26 : 70); i++) {
      const a = hasard(i) * 6.28, r = hasard(i + 99) * (b.crin ? .05 : .15), x = .5 + Math.cos(a) * r, y = .5 + Math.sin(a) * r * .7; c.strokeStyle = b.tache && i % 2 ? b.tache : b.touffe || b.crin || b.laine; c.lineWidth = b.laine ? .022 : .010; if (i % 5 === 0) c.strokeStyle = 'rgba(50,35,20,.45)'; c.beginPath();
      if (b.laine) c.arc(x, y, .045 + .03 * hasard(i + 7), a, a + 4.2); else if (b.crin) { c.moveTo(.16 + r, .30 + hasard(i + 5) * .1); c.bezierCurveTo(.4, .2 + r * 3, .5 + r * 3, .8 - r, .86 - r, .55 + hasard(i + 3) * .16); } else { const l2 = .10 + .10 * hasard(i + 31), t2 = -.7 + hasard(i + 51) * 1.1; c.moveTo(x - Math.cos(t2) * l2, y - Math.sin(t2) * l2); c.quadraticCurveTo(x, y - .05, x + Math.cos(t2) * l2, y + Math.sin(t2) * l2); } c.stroke();
    }
    return t;
  }

  /* Les empreintes s'enfoncent dans le sol, plus petites au loin. */
  function tracerPas(sable, decor, P, id) {
    const W = decor.clientWidth, H = decor.clientHeight, r = Math.min(2, devicePixelRatio || 1), c = sable.getContext('2d'); sable.width = W * r; sable.height = H * r; const N = id === 'lapin' ? 4 : 7;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1) * (P.length - 1), a = Math.min(P.length - 2, Math.floor(u)), t = u - a, x = P[a][0] + (P[a + 1][0] - P[a][0]) * t, y = P[a][1] + (P[a + 1][1] - P[a][1]) * t, ang = Math.atan2((P[a + 1][1] - P[a][1]) * .75, P[a + 1][0] - P[a][0]) + Math.PI / 2, l = W * ({ poney: .050, vache: .052, lapin: .060 }[id] || .043), cote = id === 'lapin' ? 0 : (i % 2 ? 1 : -1) * W * .010;
      for (const [d, q] of [[l * .035, 'rgba(255,250,235,.55)'], [0, 'rgba(52,34,16,.72)']]) { c.setTransform(r, 0, 0, r * .62, 0, 0); c.translate(x * W + d, (y * H + cote + d) / .62); c.rotate(ang); c.scale(l, l); c.fillStyle = c.strokeStyle = q; PAS[id](c); }
    }
  }

  function ecran(jeu) {
    const q = Y.casDe(jeu.ferme.enquetes.n); if (q.genre !== 'traces') return window.EnquetesPlus.GENRES[q.genre](jeu, q, { dessinPas, dessinTouffe, tracerPas });
    const f = jeu.ferme, e = f.enquetes, k = casDe(e), sol = solution(e); let vivant = true, occupe = e.fini, avis = '', panneau = null;
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms), saison = k.decor === 'potager' && (f.saison === 'automne' || f.saison === 'printemps') ? '-' + f.saison : '';
    const sable = h('canvas.couche.effets.empreintes', { 'aria-hidden': 'true' }), decor = h('div.decor', {}, image(`images/decors/4x3/${k.decor}${saison}.webp`, k.alt), sable), consigne = A.consigne(), carnet = h('div.indices', { role: 'group', 'aria-label': 'Tes indices' });
    if (k.objet) { const o = image(`images/${k.decor}/${k.objet}.webp`, '', 'morceau visible'); Object.assign(o.style, place(window.Morceaux[k.decor][k.objet].pos)); decor.append(o); }      // le panier n'est pas peint dans le décor
    const savoir = bouton('Je sais !', 'idee', accuser, '.principal'), el = h('section.ecran.scene.atelier.panneau.enquete', {}, decor, h('header.haut', {}, jeu.retour, consigne), carnet, h('div.poste', {}, savoir), window.EnquetesPlus.fiche(e));

    const INDICES = k.cache ? k.lieux.map(([x, y, nom], i) => ({ id: String(i), nom, x, y, l: .15, haut: .17 })) : [
      { id: 'pas', nom: 'Des traces par terre', x: (k.chemin[0][0] + k.chemin[3][0]) / 2, y: (k.chemin[0][1] + k.chemin[3][1]) / 2, l: .25, haut: .13, titre: 'Des traces de pas', texte: BETES[sol].pas, dessin: () => dessinPas(sol) },
      { id: 'touffe', nom: 'Quelque chose est accroché', x: k.touffe[0], y: k.touffe[1], l: .11, haut: .14, titre: 'C’est resté accroché', texte: BETES[sol].trouve, dessin: () => dessinTouffe(sol) },
      { id: 'preuve', nom: 'Le lieu du mystère', x: k.preuve[0], y: k.preuve[1], l: .12, haut: .15, titre: 'Regarde de près', texte: k.reste[1], dessin: () => icone(k.reste[0]) },
    ];
    if (!k.cache) {
      const t = dessinTouffe(sol, 64); Object.assign(t.style, place([k.touffe[0] - .032, k.touffe[1] - .043, .064, .085])); t.classList.add('pose'); decor.append(t);
      const o = icone(k.reste[0]); o.className = 'morceau visible couche-sur'; Object.assign(o.style, place([k.preuve[0] - .045, k.preuve[1] - .06, .09, .12])); decor.append(o);
    }
    const zones = INDICES.map((d) => { const b = h('button.zone.indice', { type: 'button', 'aria-label': d.nom, style: { ...place([d.x - d.l / 2, d.y - d.haut / 2, d.l, d.haut]), zIndex: 20 }, onclick: () => (k.cache ? chercher(d) : regarder(d)) }); decor.append(b); return b; });

    function tracer() { if (!k.cache) tracerPas(sable, decor, k.chemin, sol); }
    const observateur = new ResizeObserver(tracer); observateur.observe(decor);

    function fermer() { window.Voix.arreter(); if (panneau) panneau.remove(); panneau = null; maj(); }
    function regarder(d) {
      if (occupe || panneau) return; if (!e.vus.includes(d.id)) { e.vus.push(d.id); jeu.enregistrer(); window.Sons.jouer('juste'); } else window.Sons.jouer('prendre', .5);
      const ok = bouton('Ranger l’indice', 'ok', fermer, '.premier'); panneau = h('div.voile.clair', {}, h('div.decouverte.loupe', { role: 'dialog', 'aria-modal': 'true', 'aria-label': d.titre }, h('header', {}, trace('loupe'), h('h2', {}, d.titre), ecouter(`${d.titre}. ${d.texte}`, 'l’indice')), h('div.vu', {}, d.dessin()), h('p.question', {}, d.texte), h('div.rangee.fin', {}, ok))); el.append(panneau); ok.focus({ preventScroll: true }); maj();
    }
    function accuser() {
      if (occupe || panneau || e.vus.length < 2) return;
      const essai = (id) => {
        if (id !== sol) { fermer(); avis = `${BETES[id].nom} ne laisse pas ces traces. Regarde encore tes indices.`; window.Sons.jouer('prendre', .5); maj(); return; }
        fermer(); reussir(BETES[id].nom, k.mot[id]); const im = icone(id === 'chevre' ? 'chevre' : id); im.className = 'coupable'; Object.assign(im.style, place([k.fin[0] - k.fin[2] / 2, k.fin[1] - k.fin[2] * 4 / 3, k.fin[2], k.fin[2] * 4 / 3])); decor.append(im);
      };
      const lu = `Qui est-ce ? ${k.suspects.map((id) => BETES[id].nom).join(', ')} ?`, fin = h('button.fermer', { type: 'button', 'aria-label': 'Fermer', onclick: fermer }, trace('fermer'));
      panneau = h('div.voile.clair', {}, h('div.decouverte', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Qui est-ce ?' }, h('header', {}, trace('loupe'), h('h2', {}, 'Compare les traces. Qui est-ce ?'), ecouter(lu, 'la question'), fin), h('div.trois-champs.suspects', {}, k.suspects.map((id) => h('button.champ-carte', { type: 'button', onclick: () => essai(id) }, icone(id), h('b', {}, BETES[id].nom), dessinPas(id, 56)))))); el.append(panneau); panneau.querySelector('.champ-carte').focus({ preventScroll: true });
    }
    /* Le poussin : chaque cachette vide dit de quel côté chercher, avec la voix et avec des ondes dessinées. */
    function chercher(d) {
      if (occupe) return; const i = +d.id, [x, y] = k.lieux[sol];
      if (i !== sol) { if (!e.vus.includes(d.id)) { e.vus.push(d.id); jeu.enregistrer(); } const dx = x - d.x, dy = y - d.y; avis = `Personne ici. « Piou ! » Cela vient ${Math.abs(dx) > .1 ? (dx > 0 ? 'de la droite' : 'de la gauche') : dy > 0 ? 'd’en bas' : 'd’en haut'}.`; window.Sons.jouer('poule', .25, 2.1); ondes(d.x + Math.sign(dx) * Math.min(.12, Math.abs(dx) / 2), d.y + dy * .3, Math.atan2(dy * .75, dx)); maj(); return; }
      const im = image('images/poulailler/poussin-debout.webp', 'Le poussin', 'coupable'); Object.assign(im.style, place([x - .055, y - .10, .11, .147])); decor.append(im); window.Sons.jouer('poule', .3, 2.1); reussir('Le voilà !', 'Le poussin jouait à cache-cache. Il retourne vite près de sa maman.');
    }
    function ondes(x, y, a) { const o = h('div.ondes', { 'aria-hidden': 'true', style: { ...place([x - .05, y - .067, .10, .133]), zIndex: 30, rotate: `${a}rad` } }, trace('ondes')); decor.append(o); plusTard(() => o.remove(), 2600); }

    let bravo = null;
    function reussir(titre, texte) { occupe = true; bravo = [titre, texte]; if (S.finirConstruction(f, 'enquetes')) jeu.enregistrer(); window.Sons.jouer('reussite'); avis = k.cache ? `${titre} ${texte}` : texte; maj(); plusTard(decouverte, calme() ? 2200 : 3400); }
    const decouverte = () => window.Decouvertes.montrer(el, 'enquetes', f.decouvertes.enquetes, () => { S.solder(f, 'enquetes'); jeu.enregistrer(); bilan(); }, f.dues.enquetes || 0);
    const bilan = () => { const [a, b] = bravo || ['Mystère résolu !', 'Bravo, tu as trouvé !']; A.annonce(el, 'l-enquetes', 'Mystère résolu !', bravo && k.cache ? `${a} ${b}` : b, [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), bouton('Une autre enquête', 'loupe', () => { S.nouvelleConstruction(f, 'enquetes'); jeu.enregistrer(); jeu.rejouer(); }, '.premier')]); };

    function maj() {
      zones.forEach((b, i) => { b.disabled = occupe || Boolean(panneau); b.classList.toggle('vu', e.vus.includes(INDICES[i].id)); b.classList.toggle('brille', !occupe && !e.vus.includes(INDICES[i].id) && f.aide === 'apprenti'); });
      savoir.hidden = Boolean(k.cache) || occupe; savoir.disabled = e.vus.length < 2; carnet.hidden = Boolean(k.cache) || occupe;
      if (!k.cache) carnet.replaceChildren(...INDICES.map((d) => (e.vus.includes(d.id) ? h('button.pastille.indice-garde', { type: 'button', 'aria-label': `Revoir : ${d.titre}`, onclick: () => regarder(d) }, d.dessin()) : h('span.pastille.indice-garde.vide', { 'aria-hidden': 'true' }, trace('loupe')))));
      consigne.dire(avis || (k.cache ? `${k.titre} Touche une cachette.` : e.vus.length < 2 ? `${k.titre} ${e.vus.length ? 'Trouve un autre indice.' : 'Cherche des indices.'}` : 'Relis tes indices, puis touche « Je sais ! ».'));
    }
    maj(); if (e.fini) plusTard(() => (Object.hasOwn(f.dues, 'enquetes') ? decouverte() : bilan()), 400);
    el.quitter = () => { vivant = false; observateur.disconnect(); }; el.essai = { sol, e, k };
    return el;
  }

  window.Enquetes = { ecran, CAS, solution, resume: (_, noms, f) => Y.casDe(f.enquetes.n).titre };
})();
