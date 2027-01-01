/* Les écrans des enquêtes plus difficiles : suspects à écarter un par un, cachette à deviner, message secret, plan au trésor et coffre à chiffres.
   Les histoires et les solutions sont dans js/mysteres.js ; les dessins d'empreintes viennent de js/enquetes.js (boite). Rien n'est perdu quand on quitte : f.enquetes.vus garde ce qui est trouvé. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, M = window.Mysteres, { place, calme } = A;
  const etoiles = (n) => h('span.niveau', { role: 'img', 'aria-label': `Difficulté : ${n} sur 4` }, [1, 2, 3, 4].map((i) => h('i' + (i <= n ? '.oui' : ''), {}, trace('etoile'))));
  const fiche = (e) => h('div.fiche-enquete', { 'aria-label': `Enquête ${e.n % M.CAS.length + 1} sur ${M.CAS.length}` }, h('span', {}, `${e.n % M.CAS.length + 1} sur ${M.CAS.length}`), etoiles(M.casDe(e.n).niveau));
  const deSaison = (f, nom) => `images/decors/4x3/${nom}${f.saison === 'ete' ? '' : '-' + f.saison}.webp`;

  /* Ce que tous ces écrans partagent : le décor, le titre, la réussite, la découverte et la suite. */
  function socle(jeu, k, src, alt) {
    const f = jeu.ferme, e = f.enquetes, t = M.tour(e.n), consigne = A.consigne(), decor = h('div.decor', {}, image(src, alt)), L = { f, e, t, k, consigne, decor, vivant: true, occupe: e.fini, panneau: null, avis: '', maj: () => {} };
    L.el = h('section.ecran.scene.atelier.panneau.enquete', {}, decor, h('header.haut', {}, jeu.retour, consigne));
    L.plusTard = (fn, ms) => setTimeout(() => { if (L.vivant) fn(); }, ms);
    L.trouve = (id) => { if (e.vus.includes(id)) return false; e.vus.push(id); jeu.enregistrer(); return true; };
    L.zone = (x, y, l, haut, nom, action, classe = '') => { const b = h('button.zone.indice' + classe, { type: 'button', 'aria-label': nom, style: { ...place([x - l / 2, y - haut / 2, l, haut]), zIndex: 20 }, onclick: () => { if (!L.occupe && !L.panneau) action(); } }); decor.append(b); return b; };
    L.poser = (id, x, y, l, classe = 'morceau visible couche-sur') => { const im = icone(id); im.className = classe; Object.assign(im.style, place([x - l / 2, y - l * 2 / 3, l, l * 4 / 3])); decor.append(im); return im; };
    L.fermer = () => { window.Voix.arreter(); if (L.panneau) L.panneau.remove(); L.panneau = null; L.maj(); };
    L.ouvrir = (classe, titre, lu, contenu, ferme = true) => {
      L.fermer(); L.panneau = h('div.voile.clair', {}, h('div.decouverte' + classe, { role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, h('header', {}, trace('loupe'), h('h2', {}, titre), ecouter(lu, 'la phrase'), ferme ? h('button.fermer', { type: 'button', 'aria-label': 'Fermer', onclick: L.fermer }, trace('fermer')) : null), contenu));
      L.el.append(L.panneau); L.maj(); const b = L.panneau.querySelector('.premier, .suspect, .touche'); if (b) b.focus({ preventScroll: true });
    };
    let phrase = null;
    L.reussir = (texte) => { L.occupe = true; phrase = texte; if (S.finirConstruction(f, 'enquetes', k.niveau > 2 ? 2 : 1)) jeu.enregistrer(); window.Sons.jouer('reussite'); L.avis = texte; L.maj(); L.plusTard(decouverte, calme() ? 2600 : 3800); };
    const decouverte = () => window.Decouvertes.montrer(L.el, 'enquetes', f.decouvertes.enquetes, () => { S.solder(f, 'enquetes'); jeu.enregistrer(); bilan(); }, f.dues.enquetes || 0);
    const bilan = () => A.annonce(L.el, 'l-enquetes', 'Mystère résolu !', phrase || 'Bravo, tu as trouvé !', [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), bouton(M.casDe(e.n + 1).niveau > k.niveau ? 'Une enquête plus difficile' : 'Une autre enquête', 'loupe', () => { S.nouvelleConstruction(f, 'enquetes'); jeu.enregistrer(); jeu.rejouer(); }, '.premier')]);
    L.dire = (x) => consigne.dire(L.avis || x);
    L.pret = () => { L.maj(); if (e.fini) L.plusTard(() => (Object.hasOwn(f.dues, 'enquetes') ? decouverte() : bilan()), 400); };
    L.el.quitter = () => { L.vivant = false; if (L.fin) L.fin(); }; L.el.essai = L;
    L.el.append(fiche(e));
    return L;
  }

  /* --- Les suspects : chaque indice en écarte quelques-uns --- */
  function toise(val) {      // trois hauteurs, la bonne est allumée
    const t = h('canvas.pas', { width: 192, height: 192, 'aria-hidden': 'true' }), c = t.getContext('2d'); c.scale(192, 192); c.lineCap = 'round';
    [['petit', .78, .2], ['moyen', .56, .5], ['grand', .24, .8]].forEach(([n, y, x]) => { const bon = n === val; c.strokeStyle = bon ? '#c2410c' : 'rgba(74,52,32,.28)'; c.lineWidth = bon ? .12 : .09; c.beginPath(); c.moveTo(x, .86); c.lineTo(x, y); c.stroke(); if (bon) { c.fillStyle = '#c2410c'; c.beginPath(); c.moveTo(x - .13, y); c.lineTo(x, y - .16); c.lineTo(x + .13, y); c.fill(); } });
    c.strokeStyle = '#4a3420'; c.lineWidth = .03; c.beginPath(); c.moveTo(.05, .92); c.lineTo(.95, .92); c.stroke(); return t;
  }
  function suspects(jeu, k, boite) {
    const sol = M.coupable(k, M.tour(jeu.ferme.enquetes.n)), L = socle(jeu, k, k.saisons ? deSaison(jeu.ferme, k.decor) : `images/decors/4x3/${k.decor}.webp`, k.alt), { e, el, decor } = L, D = M.indicesDe(k, sol), barres = new Set();
    const DESSIN = { pied: () => boite.dessinPas(sol), corps: () => boite.dessinTouffe(sol), robe: () => boite.dessinTouffe(sol), non: () => h('div.barre', {}, boite.dessinTouffe('oie')), taille: () => toise(M.TRAITS[sol].taille) };
    const dessin = (d) => (d.icone ? icone(d.icone) : DESSIN[d.genre]());
    const carnet = h('div.indices', { role: 'group', 'aria-label': 'Tes indices' }), savoir = bouton('Mes suspects', 'loupe', tableau, '.principal'); el.append(carnet, h('div.poste', {}, savoir));

    const sable = h('canvas.couche.effets.empreintes', { 'aria-hidden': 'true' }); decor.append(sable);
    const tracer = () => { if (k.chemin) boite.tracerPas(sable, decor, k.chemin, sol); }, observateur = new ResizeObserver(tracer); observateur.observe(decor); L.fin = () => observateur.disconnect();
    const zones = D.map((d) => {
      let [x, y] = d.lieu || [0, 0], l = .13, haut = .16, nom = d.titre;
      if (d.genre === 'pied') { x = (k.chemin[0][0] + k.chemin[3][0]) / 2; y = (k.chemin[0][1] + k.chemin[3][1]) / 2; l = .34; haut = .13; }
      else if (d.icone) L.poser(d.icone, x, y, d.genre === 'alibi' ? .11 : .095);
      else if (d.genre === 'taille') { const m = h('div.marque-haute', { 'aria-hidden': 'true', style: place([x - .045, y - .05, .09, .10]) }); decor.append(m); }
      else if (d.genre === 'non') { const m = h('div.question-sol', { 'aria-hidden': 'true', style: place([x - .03, y - .04, .06, .08]) }, '?'); decor.append(m); }
      else { const t = boite.dessinTouffe(sol, 64); Object.assign(t.style, place([x - .034, y - .045, .068, .09])); t.classList.add('pose'); decor.append(t); }
      return L.zone(x, y, l, haut, nom, () => regarder(d));
    });
    function regarder(d) {
      if (L.trouve(d.id)) window.Sons.jouer('juste'); else window.Sons.jouer('prendre', .5); L.avis = '';
      L.ouvrir('.loupe', d.titre, `${d.titre}. ${d.texte}`, [h('div.vu', {}, dessin(d)), h('p.question', {}, d.texte), h('div.rangee.fin', {}, bouton('Ranger l’indice', 'ok', L.fermer, '.premier'))], false);
    }
    /* Le tableau : on barre ceux qui ne vont pas, puis on accuse. Les indices déjà trouvés restent en haut. */
    function tableau() {
      if (L.occupe || L.panneau || e.vus.length < 2) return; L.avis = ''; const vus = D.filter((d) => e.vus.includes(d.id));
      const cartes = k.suspects.map((id) => {
        const T = M.TRAITS[id], carte = h('div.suspect', {}), barrer = h('button.pastille', { type: 'button' }), accuser = h('button.bouton.principal', { type: 'button', onclick: () => verdict(id) }, 'C’est ' + (T.elle ? 'elle !' : 'lui !'));
        const voir = () => { const non = barres.has(id); carte.classList.toggle('barre', non); barrer.replaceChildren(trace(non ? 'retourner' : 'fermer'), non ? 'Remettre' : 'Pas ' + (T.elle ? 'elle' : 'lui')); accuser.hidden = non; };
        barrer.onclick = () => { if (!barres.delete(id)) barres.add(id); window.Sons.jouer('poser', .5); voir(); };
        carte.append(h('div.portrait', {}, icone(id === 'chat' ? 'chat-gris' : id === 'chien' ? 'chien-noir' : id), boite.dessinPas(id, 56)), h('b', {}, T.nom), barrer, accuser); voir(); return carte;
      });
      const lu = `Qui est-ce ? ${vus.map((d) => d.texte).join(' ')}`;
      L.ouvrir('.tableau', 'Barre ceux qui ne vont pas', lu, [h('ul.rappels', {}, vus.map((d) => h('li', {}, d.icone && d.genre !== 'alibi' ? null : dessin(d), h('span', {}, d.texte)))), h('div.suspects-grille', { style: { gridTemplateColumns: `repeat(${k.suspects.length}, minmax(0, 1fr))` } }, cartes)]);
    }
    function verdict(id) {
      const vus = D.filter((d) => e.vus.includes(d.id)), reste = M.possibles(k, vus);
      if (id !== sol) { barres.add(id); L.fermer(); L.avis = M.pourquoi(id, vus); window.Sons.jouer('prendre', .5); L.maj(); return; }
      if (reste.length > 1) { L.fermer(); L.avis = `C’est possible, mais ce n’est pas encore sûr. Il te manque ${D.length - vus.length > 1 ? 'des indices' : 'un indice'} !`; window.Sons.jouer('prendre', .5); L.maj(); return; }
      L.fermer(); const [x, y, l] = k.fin, im = icone(id === 'chat' ? 'chat-gris' : id === 'chien' ? 'chien-noir' : id); im.className = 'coupable'; Object.assign(im.style, place([x - l / 2, y - l * 4 / 3, l, l * 4 / 3])); decor.append(im); L.reussir(k.mot[id]);
    }
    L.maj = () => {
      const n = D.filter((d) => e.vus.includes(d.id)).length;
      zones.forEach((b, i) => { b.disabled = L.occupe || Boolean(L.panneau); const vu = e.vus.includes(D[i].id); b.classList.toggle('vu', vu); b.classList.toggle('brille', !L.occupe && !vu && L.f.aide === 'apprenti'); });
      savoir.hidden = carnet.hidden = L.occupe; savoir.disabled = n < 2;
      carnet.replaceChildren(...D.map((d) => (e.vus.includes(d.id) ? h('button.pastille.indice-garde', { type: 'button', 'aria-label': `Revoir : ${d.titre}`, onclick: () => { if (!L.panneau) regarder(d); } }, dessin(d)) : h('span.pastille.indice-garde.vide', { 'aria-hidden': 'true' }, trace('loupe'))))); carnet.classList.toggle('serres', D.length > 3);
      L.dire(n < 2 ? `${k.titre} ${n ? 'Trouve un autre indice.' : `Cherche ${D.length} indices.`}` : n < D.length ? `${n} indices sur ${D.length}. Continue, ou touche « Mes suspects ».` : 'Tu as tous les indices ! Touche « Mes suspects ».');
    };
    L.sol = sol; L.D = D; L.regarder = regarder; L.verdict = verdict; L.pret(); return el;
  }

  /* --- La cachette : trois phrases à lire, l'une après l'autre --- */
  function cachette(jeu, k) {
    const L = socle(jeu, k, `images/decors/4x3/${k.decor}.webp`, k.alt), { e, el } = L, n = L.t * 2 % k.lieux.length, but = k.lieux[n];
    const lire = h('ol.enigme', { 'aria-label': 'Les indices écrits' }), suite = bouton('Un autre indice', 'loupe', () => { if (L.trouve('d' + nb())) window.Sons.jouer('prendre', .6); L.avis = ''; L.maj(); }); el.append(h('div.parchemin', {}, lire, suite));
    const nb = () => 1 + e.vus.filter((v) => v[0] === 'd').length;
    const zones = k.lieux.map((l, i) => L.zone(l.x, l.y, l.l, l.haut, l.nom, () => {
      if (i === n) { L.poser(k.objet, l.x, l.y, .12, 'coupable'); L.reussir(`${l.nom} : bravo, la clé était bien là ! On peut ouvrir la grange.`); return; }
      window.Sons.jouer('prendre', .5); L.avis = nb() < 3 ? `${l.nom} ? Non, rien ici. Regarde un autre indice.` : `${l.nom} ? Non, rien ici. Relis bien les trois phrases.`; L.maj();
    }, '.cachette'));
    L.maj = () => { zones.forEach((b) => { b.disabled = L.occupe || Boolean(L.panneau); }); const q = but.dit.slice(0, nb()); lire.replaceChildren(...q.map((x) => h('li', {}, x))); suite.hidden = nb() >= 3 || L.occupe; L.dire(`${k.titre} Lis les phrases, puis touche la bonne cachette.`); };
    L.but = but; L.zones = zones; L.pret(); return el;
  }

  /* --- Le message secret : trouver les lettres, puis l'endroit --- */
  function message(jeu, k) {
    const L = socle(jeu, k, deSaison(jeu.ferme, 'ferme'), 'La ferme vue d’en haut'), { e, el } = L, m = M.message(k, L.t), signe = (c) => (k.cles === 'dessins' ? icone(c.signe) : h('b.nombre', {}, c.signe));
    const fait = () => e.vus.filter((v) => v[0] === 'm').length, lu = () => m.signes.length <= fait() * 3;      // gardé par groupes de trois lettres
    let i = e.fini ? m.signes.length : Math.min(m.signes.length, fait() * 3), faux = '';
    const voir = h('button.bouton.principal', { type: 'button', onclick: lettre }, trace('carnet'), 'Le message'); el.append(h('div.poste', {}, voir));
    const zones = Object.entries(M.ENDROITS).map(([id, [nom, x, y, l, haut]]) => L.zone(x, y, l, haut, nom, () => {
      if (id === m.endroit) { L.poser('e-coffre-ouvert', x, y + .02, .11, 'coupable'); L.reussir(k.trouve); return; } window.Sons.jouer('prendre', .5); L.avis = `Ici, c’est ${nom}. Relis le message : ${m.mot}.`; L.maj();
    }, '.cachette'));
    function lettre() {
      const fini = i >= m.signes.length, s = m.signes[i];
      const ligne = h('div.message-secret', { 'aria-label': 'Le message' }, m.signes.map((q, j) => h('div.signe' + (j === i ? '.ici' : ''), { style: { width: m.signes.length > 8 ? '9%' : '' } }, q.calcul ? h('b.nombre', {}, q.calcul[0] ? `${q.calcul[0]}+${q.calcul[1]}` : q.signe) : signe(q), h('span', {}, j < i ? q.lettre : ''))));
      const touches = h('div.touches', { role: 'group', 'aria-label': 'Les lettres' }, m.cles.map((c) => h('button.touche', { type: 'button', disabled: fini, 'aria-label': `${c.lettre}`, onclick: () => taper(c) }, signe(c), h('b', {}, c.lettre))));
      const dire = fini ? `Le message dit : ${m.mot}. Ferme-le, puis touche cet endroit dans la ferme.` : faux || (k.cles === 'dessins' ? 'Quel est le dessin entouré ? Touche la lettre qui va avec.' : 'Fais l’addition entourée, puis touche la lettre qui porte ce nombre.');
      L.ouvrir('.message', k.titre, dire, [ligne, h('p.question', { role: 'status' }, dire), fini ? h('div.rangee.fin', {}, bouton('J’y vais !', 'jouer', L.fermer, '.premier')) : touches]);
      function taper(c) { faux = ''; if (c.lettre === s.lettre) { i++; window.Sons.jouer(i === m.signes.length ? 'juste' : 'poser', .6); if (i % 3 === 0 || i === m.signes.length) L.trouve('m' + Math.ceil(i / 3)); } else { faux = k.cles === 'dessins' ? 'Presque ! Cherche le même dessin que celui qui est entouré.' : `Presque ! Combien font ${s.calcul[0]} + ${s.calcul[1]} ?`; window.Sons.jouer('prendre', .5); } lettre(); }
    }
    L.maj = () => { const fini = i >= m.signes.length; zones.forEach((b) => { b.disabled = !fini || L.occupe || Boolean(L.panneau); }); voir.hidden = L.occupe; L.dire(fini ? `Le message dit : ${m.mot}. Touche cet endroit dans la ferme.` : `${k.titre} : ouvre-le pour le déchiffrer.`); };
    L.m = m; L.zones = zones; L.pret(); if (!e.fini && !lu()) L.plusTard(() => { if (!L.panneau) lettre(); }, 500); return el;
  }

  /* --- Le plan au trésor : compter les cases --- */
  function plan(jeu, k) {
    const L = socle(jeu, k, deSaison(jeu.ferme, 'ferme'), 'La ferme vue d’en haut, avec un quadrillage'), { e, el, decor } = L, p = M.plan(k, L.t), [X, Y, W, H] = k.cadre, l = W / k.colonnes, c = H / k.lignes;
    const ou = () => (e.fini ? p.etapes.length : Math.min(p.etapes.length, e.vus.length)), centre = (x, y) => [X + (x + .5) * l, Y + (y + .5) * c], chemin = h('div.pas-du-plan', { 'aria-hidden': 'true' }); decor.append(chemin);
    const cases = []; for (let y = 0; y < k.lignes; y++) for (let x = 0; x < k.colonnes; x++) { const [a, b] = centre(x, y), z = L.zone(a, b, l, c, `Case ${x + 1}, ligne ${y + 1}`, () => toucher(x, y), '.case'); cases.push(z); }
    const papier = h('div.fleche-du-plan', { 'aria-hidden': 'true' }, h('b', {}), h('div.boussole', {}, trace('avancer'))); el.append(papier);
    function toucher(x, y) {
      const q = p.etapes[ou()]; if (!q) return;
      if (x !== q.x || y !== q.y) { window.Sons.jouer('prendre', .5); L.avis = `Pas tout à fait. Pars du rond rouge et compte ${q.n} case${q.n > 1 ? 's' : ''} ${({ d: 'vers la droite', g: 'vers la gauche', h: 'vers le haut', b: 'vers le bas' })[q.sens]}.`; L.maj(); return; }
      L.avis = ''; e.vus.push('p' + e.vus.length); jeu.enregistrer(); window.Sons.jouer('poser', .6, 1 + e.vus.length * .06); if (ou() === p.etapes.length) { const [a, b] = centre(x, y); L.poser('e-coffre-ouvert', a, b, .12, 'coupable'); L.reussir(k.trouve); } else L.maj();
    }
    L.maj = () => {
      const n = ou(), points = [p.depart, ...p.etapes.slice(0, n).map((q) => [q.x, q.y])], q = p.etapes[n], marques = [];
      points.forEach(([x, y], i) => { const [a, b] = centre(x, y); if (i) { const [u, v] = points[i - 1], d = Math.max(Math.abs(x - u), Math.abs(y - v)); for (let j = 1; j < d * 2; j++) { const [m, o] = centre(u + (x - u) * j / d / 2, v + (y - v) * j / d / 2); marques.push(h('i', { style: { left: m * 100 + '%', top: o * 100 + '%' } })); } } marques.push(h(i === points.length - 1 ? 'i.ici' : 'i.coin', { style: { left: a * 100 + '%', top: b * 100 + '%' } })); });
      chemin.replaceChildren(...marques); cases.forEach((b) => { b.disabled = L.occupe || Boolean(L.panneau); }); papier.hidden = L.occupe;
      if (q) { papier.children[0].textContent = q.n; papier.children[1].style.rotate = ({ h: 0, d: 90, b: 180, g: 270 })[q.sens] + 'deg'; } L.dire(q ? `${q.dire} Touche la case d’arrivée.` : k.trouve);
    };
    L.p = p; L.toucher = toucher; L.pret(); return el;
  }

  /* --- Le coffre : trois énigmes, trois chiffres --- */
  function coffre(jeu, k) {
    const L = socle(jeu, k, `images/decors/4x3/${k.decor}.webp`, k.alt), { e, el } = L, Q = M.enigmes(k, L.t), NOMS = ['premier', 'deuxième', 'troisième'], chiffres = [0, 0, 0], [cx, cy] = k.coffre;
    const boite = L.poser(e.fini ? 'e-coffre-ouvert' : 'e-coffre', cx, cy, .20), papiers = k.places.map(([x, y], i) => { const m = h('div.question-sol.papier', { 'aria-hidden': 'true', style: place([x - .035, y - .047, .07, .094]) }, i + 1); L.decor.append(m); return m; });
    const zones = [...k.places.map(([x, y], i) => L.zone(x, y, .12, .16, `Le ${NOMS[i]} papier`, () => papier(i))), L.zone(cx, cy, .24, .30, 'Le coffre', ouvrir)];
    const carnet = h('div.indices', { role: 'group', 'aria-label': 'Les papiers trouvés' }); el.append(carnet);
    const papier = (i) => { if (L.trouve('q' + i)) window.Sons.jouer('juste'); L.avis = ''; L.ouvrir('.loupe', `Le ${NOMS[i]} chiffre`, Q[i].texte, [h('p.question.grande', {}, Q[i].texte), h('div.rangee.fin', {}, bouton('J’ai compris', 'ok', L.fermer, '.premier'))], false); };
    function ouvrir() {
      const nb = e.vus.filter((v) => v[0] === 'q').length; if (nb < 3) { window.Sons.jouer('prendre', .5); L.avis = `Le coffre est fermé par trois chiffres. ${nb ? `Il te manque ${3 - nb} papier${nb < 2 ? 's' : ''}.` : 'Cherche les trois papiers.'}`; L.maj(); return; }
      let mot = 'Règle les trois chiffres, puis ouvre le coffre.'; const etat = h('p.question', { role: 'status' }, mot), lignes = Q.map((q, i) => { const n = h('output', {}, chiffres[i]), tourner = (d) => () => { chiffres[i] = (chiffres[i] + d + 10) % 10; n.textContent = chiffres[i]; ligne.classList.remove('non'); window.Sons.jouer('poser', .35, 1.5); }, ligne = h('li', {}, h('span', {}, q.texte), h('div.roulette', {}, h('button.touche', { type: 'button', 'aria-label': 'Un de moins', onclick: tourner(-1) }, '−'), n, h('button.touche', { type: 'button', 'aria-label': 'Un de plus', onclick: tourner(1) }, '+'))); return ligne; });
      const essayer = () => { const faux = Q.map((q, i) => chiffres[i] !== q.chiffre); lignes.forEach((x, i) => x.classList.toggle('non', faux[i])); const n = faux.filter(Boolean).length; if (n) { mot = n === 1 ? `Presque ! Le ${NOMS[faux.indexOf(true)]} chiffre n’est pas le bon.` : `Pas encore : ${n} chiffres ne sont pas bons. Relis les questions.`; etat.textContent = mot; window.Sons.jouer('prendre', .6); return; } L.fermer(); boite.src = boite.src.replace('e-coffre', 'e-coffre-ouvert'); L.reussir(k.trouve); };
      L.ouvrir('.combinaison', k.titre, `${Q.map((q) => q.texte).join(' ')} ${mot}`, [h('ol', {}, lignes), etat, h('div.rangee.fin', {}, bouton('Ouvrir le coffre', 'cle', essayer, '.premier'))]);
    }
    L.maj = () => {
      zones.forEach((b, i) => { b.disabled = L.occupe || Boolean(L.panneau); const vu = i < 3 && e.vus.includes('q' + i); b.classList.toggle('vu', vu); b.classList.toggle('brille', !L.occupe && L.f.aide === 'apprenti' && (i < 3 ? !vu : e.vus.length >= 3)); }); papiers.forEach((m, i) => { m.hidden = e.vus.includes('q' + i); }); carnet.hidden = L.occupe;
      carnet.replaceChildren(...Q.map((_, i) => (e.vus.includes('q' + i) ? h('button.pastille.indice-garde', { type: 'button', 'aria-label': `Revoir le ${NOMS[i]} papier`, onclick: () => { if (!L.panneau) papier(i); } }, h('b', {}, i + 1)) : h('span.pastille.indice-garde.vide', { 'aria-hidden': 'true' }, trace('loupe')))));
      const n = e.vus.filter((v) => v[0] === 'q').length; L.dire(n < 3 ? `${k.titre}. Trouve les trois papiers : ${n} sur 3.` : 'Tu as les trois papiers. Touche le coffre !');
    };
    L.Q = Q; L.ouvrirCoffre = ouvrir; L.chiffres = chiffres; L.pret(); return el;
  }

  /* --- Retrouver la bonne --- Trois témoins donnent chacun un indice ; on compare ensuite quatre choses qui se ressemblent. */
  const TEINTES = { rouge: ['#c9362c', 'etoile'], bleu: ['#3c6fb0', 'lune'], jaune: ['#e9b42c', 'soleil'], vert: ['#5b9a4a', 'feuille'] };
  const DESSINER = {
    etal: (c) => h('div.mini-etal', {}, h('div.toit', {}), h('div.produits', {}, c.objets.map(icone)), h('div.nappe', { style: { background: TEINTES[c.nappe][0] } }, [0, 1, 2].map(() => trace(TEINTES[c.nappe][1])))),
    caisse: (c) => h('div.mini-etagere', {}, c.objets.map((x) => h('div', {}, icone(x)))),
    bonnet: (c) => h('div.mini-bonnet', {}, h('i', {}), [...c.bandes].reverse().map((b) => h('div', { style: { background: TEINTES[b][0] } }, [0, 1, 2, 3].map(() => trace(TEINTES[b][1]))))),
  };
  const NOM_TEMOIN = { 'chien-brun': 'Le chien', 'chien-noir': 'Le chien', 'chat-gris': 'Le chat', 'chat-roux': 'Le chat', oie: 'L’oie', poule: 'La poule', mouton: 'Le mouton', canard: 'Le canard', lapin: 'Le lapin' };
  function trouver(jeu, k) {
    const L = socle(jeu, k, k.saisons ? deSaison(jeu.ferme, k.decor) : `images/decors/4x3/${k.decor}.webp`, k.alt), { e, el } = L, Q = M.trouver(k, L.t), barres = new Set(), vus = () => Q.indices.filter((d) => e.vus.includes(d.id));
    const carnet = h('div.indices', { role: 'group', 'aria-label': 'Tes indices' }), savoir = bouton(k.quoi, 'loupe', tableau, '.principal'); el.append(carnet, h('div.poste', {}, savoir));
    const zones = k.temoins.map(([ic, x, y], i) => { L.poser(ic, x, y - .08, .15); return L.zone(x, y - .08, .16, .22, `${NOM_TEMOIN[ic]} a vu quelque chose`, () => regarder(i)); });
    function regarder(i) {
      const d = Q.indices[i], [ic] = k.temoins[i], titre = `${NOM_TEMOIN[ic]} raconte`; if (L.trouve(d.id)) window.Sons.jouer('juste'); else window.Sons.jouer('prendre', .5); L.avis = '';
      L.ouvrir('.loupe', titre, `${titre}. ${d.texte}`, [h('div.vu', {}, icone(ic)), h('p.question', {}, `« ${d.texte} »`), h('div.rangee.fin', {}, bouton('Ranger l’indice', 'ok', L.fermer, '.premier'))], false);
    }
    function tableau() {
      if (L.occupe || L.panneau || vus().length < 2) return; L.avis = '';
      const cartes = Q.choix.map((c, i) => {
        const carte = h('div.suspect', {}), barrer = h('button.pastille', { type: 'button' }), oui = h('button.bouton.principal', { type: 'button', 'aria-label': `C’est le numéro ${i + 1}`, onclick: () => verdict(i) }, 'C’est ça !');
        const voir = () => { const non = barres.has(i); carte.classList.toggle('barre', non); barrer.replaceChildren(trace(non ? 'retourner' : 'fermer'), non ? 'Remettre' : 'Pas ça'); oui.hidden = non; };
        barrer.onclick = () => { if (!barres.delete(i)) barres.add(i); window.Sons.jouer('poser', .5); voir(); }; carte.append(DESSINER[k.sorte](c), barrer, oui); voir(); return carte;
      });
      L.ouvrir('.tableau.choisir-un', 'Une seule va avec tous les indices', vus().map((d) => d.texte).join(' '), [h('ul.rappels', {}, vus().map((d) => h('li', {}, icone(k.temoins[Q.indices.indexOf(d)][0]), h('span', {}, d.texte)))), h('div.suspects-grille', { style: { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' } }, cartes)]);
    }
    function verdict(i) {
      const V = vus(), faux = V.find((d) => !d.va(Q.choix[i])), reste = Q.choix.filter((c) => V.every((d) => d.va(c)));
      if (faux || reste.length > 1) { if (faux) barres.add(i); L.fermer(); L.avis = faux ? `Pas celle-là. Relis : « ${faux.texte} »`.replace('celle-là', k.sorte === 'caisse' ? 'celle-là' : 'celui-là') : 'C’est possible, mais pas encore sûr. Il te manque un indice !'; window.Sons.jouer('prendre', .5); L.maj(); return; }
      L.fermer(); const g = h('div.trouvaille', {}, DESSINER[k.sorte](Q.choix[i])); L.decor.append(g); L.reussir(k.trouve);
    }
    L.maj = () => {
      const n = vus().length; zones.forEach((b, i) => { b.disabled = L.occupe || Boolean(L.panneau); const vu = e.vus.includes(Q.indices[i].id); b.classList.toggle('vu', vu); b.classList.toggle('brille', !L.occupe && !vu && L.f.aide === 'apprenti'); });
      savoir.hidden = carnet.hidden = L.occupe; savoir.disabled = n < 2; carnet.replaceChildren(...Q.indices.map((d, i) => (e.vus.includes(d.id) ? h('button.pastille.indice-garde', { type: 'button', 'aria-label': `Revoir ce que dit ${NOM_TEMOIN[k.temoins[i][0]].toLowerCase()}`, onclick: () => { if (!L.panneau) regarder(i); } }, icone(k.temoins[i][0])) : h('span.pastille.indice-garde.vide', { 'aria-hidden': 'true' }, trace('loupe')))));
      L.dire(n < 2 ? `${k.titre} ${n ? 'Écoute un autre témoin.' : 'Écoute les trois témoins.'}` : n < 3 ? `${n} indices sur 3. Continue, ou touche « ${k.quoi} ».` : `Tu as tous les indices ! Touche « ${k.quoi} ».`);
    };
    L.Q = Q; L.regarder = regarder; L.verdict = verdict; L.pret(); return el;
  }

  window.EnquetesPlus = { fiche, GENRES: { trouver, suspects, cachette, message, plan, coffre } };
})();
