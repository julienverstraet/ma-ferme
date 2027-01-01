/* Construire sur un quadrillage : amener l'eau à deux bacs du jardin, et fermer un enclos pour trois moutons.
   Les règles sont dans js/reseau.js, les pièces 3D dans js/construire-donnees.js. Une case fait 3,5 m ; même quadrillage que outils/blender/jeu_construire.py. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, R = window.Reseau, G = window.Engins3D, { calme, borner } = A;
  let { image2, sol, CAM } = window.Champs;      // l'enclos est vu de plus près que le jardin : voir ecran()
  const C = 3.5, X0 = -11.5, Y0 = 0, L = 6, H = 3, K = C / 2.6, QUART = Math.PI / 2;
  const { suite, bouger, grandir, tz } = G, milieu = (c, r) => [X0 + (c + .5) * C, Y0 + (r + .5) * C];
  const piece = (nom, M) => ({ engin: 'construire', piece: nom, M });

  /* Ce que les deux écrans partagent : le décor, le dessin 3D, le choix des pièces et le doigt.
     def : { id, alt, icone, outils : [[id, nom, trace, reste()]], viser(x, y) : place touchée, agir(place, outil), action : [nom, trace, fn], liste(t) : pièces 3D, effets(c, t, W, H), cadre(place) : points à entourer, consigne(), dt(dt), places : pour le clavier } */
  function ecran(jeu, creerDef) {
    ({ image2, sol, CAM } = jeu.id === 'enclos' ? window.Champs.PRES : window.Champs);
    const f = jeu.ferme, souris = matchMedia('(hover: hover) and (pointer: fine)').matches; let vivant = true, trame = 0, temps = 0, dernier = 0, outil = null, vise = null, panneau = null, occupe = false, dit = '', curseur = -1, W = 0, Ht = 0, res = 1, secours = null;
    const toile = h('canvas.couche.vehicules', { 'aria-hidden': 'true' }), effets = h('canvas.couche.effets', { 'aria-hidden': 'true' }), moteur = G.creer(toile, CAM, jeu.id === 'enclos'), consigne = A.consigne();
    const lieu = { f, e: f[jeu.id], get temps() { return temps; }, get occupe() { return occupe; }, set occupe(v) { occupe = v; maj(); }, get outil() { return outil; }, maj: () => maj(), garder: () => jeu.enregistrer(), plusTard: (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms), finir, souris, jeu };
    if (jeu.id === 'tuyaux' && f.saison === 'hiver') {      // l'eau gèle : on attend le printemps
      const e = h('section.ecran.scene.atelier', {}, h('div.decor', {}, image('images/decors/4x3/eau-hiver.webp', 'Le jardin sous la neige')), h('header.haut', {}, jeu.retour)), mot = A.repos(jeu, 'tuyaux', e, 'En hiver, l’eau gèle dans les tuyaux. Reviens au printemps.');
      e.quitter = () => mot.quitter(); return e;
    }
    const def = creerDef(lieu), saison = f.saison === 'ete' ? '' : '-' + f.saison; outil = def.outils[0][0];
    const zone = h('button.zone.terrain.actif', { type: 'button', 'aria-label': def.clavier,
      onpointerdown: (ev) => { if (ev.button || occupe || panneau) return; vise = def.viser(...ici(ev)); try { zone.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } },
      onpointermove: (ev) => { if (occupe || panneau || (ev.pointerType !== 'mouse' && !ev.buttons)) return; vise = def.viser(...ici(ev)); curseur = -1; },
      onpointerleave: () => { vise = null; }, onpointercancel: () => { vise = null; },
      onpointerup: (ev) => { if (occupe || panneau || ev.button) return; const p = def.viser(...ici(ev)); if (p) agir(p); if (ev.pointerType !== 'mouse') vise = null; } });
    const ici = (ev) => { const c = decor.getBoundingClientRect(), s = sol((ev.clientX - c.left) / c.width, (ev.clientY - c.top) / c.height); return [s.x, s.y]; };
    const decor = h('div.decor', {}, image(`images/decors/4x3/${def.decor}${saison}.webp`, def.alt), zone, toile, effets);
    const boutons = def.outils.map(([id, nom, ic, reste]) => h('button.pastille.piece', { type: 'button', onclick: () => { outil = id; window.Sons.jouer('prendre', .5); maj(); } }, trace(ic), h('span', {}, nom), reste ? h('b', {}) : null));
    const action = h('button.bouton.principal', { type: 'button', onclick: () => { if (!occupe && !panneau) def.action[2](); } }, trace(def.action[1]), def.action[0]);
    const tout = h('button.pastille.replacer', { type: 'button', onclick: () => { if (occupe || panneau) return; def.vider(); jeu.enregistrer(); window.Sons.jouer('poser', .5); maj(); } }, trace('effacer'), 'Tout enlever');
    const el = h('section.ecran.scene.atelier.aux-champs.construire', {}, decor, h('header.haut', {}, jeu.retour, consigne), h('div.outils-cour', {}, tout), h('div.plateau', { role: 'group', 'aria-label': 'Les pièces' }, boutons), h('div.poste', {}, action));

    function agir(p) { def.agir(p, outil); jeu.enregistrer(); maj(); }
    function maj() {
      if (!def) return;      // pendant la préparation
      boutons.forEach((b, i) => { const [id, , , reste] = def.outils[i], n = reste ? reste() : 1; b.setAttribute('aria-pressed', String(outil === id)); b.classList.toggle('vide', !n); if (reste) b.lastChild.textContent = n; });
      action.disabled = occupe; tout.hidden = lieu.e.fini; const x = def.consigne(); if (x && x !== dit) { dit = x; consigne.dire(x); }
    }
    /* Au clavier : les flèches choisissent la place, Entrée agit. */
    zone.addEventListener('keydown', (ev) => {
      if (occupe || panneau) return; const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
      if (d) { ev.preventDefault(); const P = def.places, a = P[Math.max(0, curseur)].pt; let mieux = Math.max(0, curseur), note = 1e9; if (curseur >= 0) P.forEach((q, i) => { const u = q.pt[0] - a[0], v = q.pt[1] - a[1], le = u * d[0] + v * d[1], te = Math.abs(u * d[1]) + Math.abs(v * d[0]); if (le > .1 && le + te * 2 < note) { note = le + te * 2; mieux = i; } }); curseur = mieux; vise = P[curseur].id; }
      else if ((ev.key === 'Enter' || ev.key === ' ') && vise) { ev.preventDefault(); agir(vise); }
    });

    function finir(titre, texte) {
      if (S.finirConstruction(f, jeu.id)) jeu.enregistrer(); window.Sons.jouer('reussite'); maj(); lieu.plusTard(() => decouverte(titre, texte), 1800);
    }
    const decouverte = (titre, texte) => window.Decouvertes.montrer(el, jeu.id, f.decouvertes[jeu.id], () => { S.solder(f, jeu.id); jeu.enregistrer(); bilan(titre, texte); }, f.dues[jeu.id] || 0);
    function bilan(titre, texte) {
      panneau = A.annonce(el, def.icone, titre, texte, [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), bouton('Un autre', 'jouer', () => { S.nouvelleConstruction(f, jeu.id); jeu.enregistrer(); jeu.rejouer(); }, '.premier')]);
    }

    function entourer(c, P, vif, force = 1) {
      c.beginPath(); P.forEach((q, i) => { const a = image2(...q); c[i ? 'lineTo' : 'moveTo'](a.x * W, a.y * Ht); }); c.closePath(); c.lineJoin = 'round'; c.globalAlpha = .4 * force; c.lineWidth = Math.max(7, W * .009); c.strokeStyle = '#ffd02e'; c.stroke(); c.globalAlpha = force; c.lineWidth = Math.max(3, W * .004); c.stroke();
      if (vif) { c.globalAlpha = .28 * force; c.fillStyle = '#ffd02e'; c.fill(); } c.globalAlpha = 1;
    }
    function dessiner() {
      const plat = !moteur || moteur.perdu, P = def.liste(temps);
      if (plat && !secours) { secours = h('canvas.couche.vehicules', { 'aria-hidden': 'true', width: toile.width, height: toile.height }); toile.after(secours); }
      if (secours) { secours.style.display = plat ? '' : 'none'; if (plat) { const c = secours.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, secours.width, secours.height); c.setTransform(res, 0, 0, res, 0, 0); def.plat(c, W, Ht); } }
      if (!plat) moteur.dessiner(P);
      const c = effets.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, effets.width, effets.height); c.setTransform(res, 0, 0, res, 0, 0);
      if (!lieu.e.fini) {      // le quadrillage, à peine visible
        c.strokeStyle = f.saison === 'hiver' ? 'rgba(52,78,110,.50)' : 'rgba(255,255,255,.62)'; c.lineWidth = Math.max(1.2, W * .0015); c.setLineDash([W * .006, W * .006]); c.beginPath();
        for (let i = 0; i <= L; i++) { const a = image2(X0 + i * C, Y0, .06), b = image2(X0 + i * C, Y0 + H * C, .06); c.moveTo(a.x * W, a.y * Ht); c.lineTo(b.x * W, b.y * Ht); }
        for (let j = 0; j <= H; j++) { const a = image2(X0, Y0 + j * C, .06), b = image2(X0 + L * C, Y0 + j * C, .06); c.moveTo(a.x * W, a.y * Ht); c.lineTo(b.x * W, b.y * Ht); }
        c.stroke(); c.setLineDash([]);
      }
      def.effets(c, temps, W, Ht);
      if (occupe || panneau || lieu.e.fini) return;
      const bat = calme() ? 1 : .7 + .3 * Math.sin(temps * 3.2), a = f.aide === 'expert' ? null : def.conseil();
      if (a) entourer(c, def.cadre(a), false, bat); if (vise) entourer(c, def.cadre(vise), true);
    }
    function boucle(t) { if (!vivant) return; const dt = Math.min(.05, (t - (dernier || t)) / 1000); dernier = t; temps += dt; def.dt(dt); dessiner(); trame = requestAnimationFrame(boucle); }
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; Ht = decor.clientHeight; res = Math.min(2, (devicePixelRatio || 1) * 1.5); for (const v of [toile, effets, secours]) if (v) { v.width = W * res; v.height = Ht * res; } });
    observateur.observe(decor); trame = requestAnimationFrame(boucle); maj();
    if (lieu.e.fini) lieu.plusTard(() => (Object.hasOwn(f.dues, jeu.id) ? decouverte(...def.fin) : bilan(...def.fin)), 500);
    el.quitter = () => { vivant = false; if (moteur) moteur.fermer(); cancelAnimationFrame(trame); observateur.disconnect(); }; el.essai = { e: lieu.e, def, lieu };
    return el;
  }

  /* --- L'eau du jardin --- */
  function eau(lieu) {
    const { e } = lieu, NOMS = { droit: 'Tuyau droit', coude: 'Coude', te: 'Té' }, chute = {}; let flux = null, avis = null, pousse = e.fini ? 1 : 0;
    const cles = () => Object.keys(e.pieces).map((k) => k.split(',').map(Number)), change = () => { flux = null; avis = null; };
    /* La place à regarder : le bout du chemin déjà posé, ou le tuyau à tourner. */
    function conseil() {
      const q = R.couler(e); if (q.ok) return null; const p = q.fuites[0]; if (!p) return null;
      if (!q.trajet.length) return [0, 1];
      const c = p.c + R.VERS[p.cote][0], r = p.r + R.VERS[p.cote][1]; return c >= 0 && r >= 0 && c < L && r < H && !R.occupee(e, c, r) ? [c, r] : [p.c, p.r];
    }
    return {
      decor: 'eau', icone: 'l-tuyaux', alt: 'Un jardin avec une grande cuve d’eau à gauche et deux bacs de salades à droite', clavier: 'Le jardin. Flèches pour choisir une case, Entrée pour poser ou tourner un tuyau.', fin: ['L’eau arrive !', 'Les deux bacs sont arrosés. Les salades poussent bien.'],
      outils: [...['droit', 'coude', 'te'].map((p) => [p, NOMS[p], p, () => R.reste(e, p)]), ['enlever', 'Enlever', 'effacer']], action: ['Ouvrir l’eau', 'goutte', ouvrirEau],
      places: Array.from({ length: L * H }, (_, i) => ({ id: [i % L, Math.floor(i / L)], pt: milieu(i % L, Math.floor(i / L)) })),
      viser(x, y) { const c = Math.floor((x - X0) / C), r = Math.floor((y - Y0) / C); return c >= 0 && r >= 0 && c < L && r < H && !e.fini ? [c, r] : null; },
      cadre: ([c, r]) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => [X0 + (c + .04 + u * .92) * C, Y0 + (r + .04 + v * .92) * C, .06]),
      vider() { e.pieces = {}; change(); }, conseil,
      agir([c, r], outil) {
        const k = `${c},${r}`; change();
        if (outil === 'enlever') { if (R.enlever(e, c, r)) window.Sons.jouer('prendre'); return; }
        if (e.pieces[k]) { R.tourner(e, c, r); chute[k] = { tour: 1 }; window.Sons.jouer('poser', .5, 1.2); return; }
        if (R.occupee(e, c, r)) { avis = 'Il y a une grosse pierre ici. Passe à côté.'; return; }
        if (R.poser(e, outil, c, r)) { chute[k] = { haut: 1 }; window.Sons.jouer('poser'); } else avis = `Tu as utilisé tous les tuyaux « ${NOMS[outil].toLowerCase()} ». Essaie une autre pièce.`;
      },
      consigne() {
        if (e.fini) return 'L’eau arrive aux deux bacs !'; if (lieu.occupe) return 'L’eau coule dans les tuyaux…'; if (avis) return avis;
        const q = R.couler(e); if (q.ok) return 'Le chemin est complet. Touche « Ouvrir l’eau ».';
        return !cles().length ? 'Pose des tuyaux pour amener l’eau jusqu’aux deux bacs.' : q.bacs.length ? 'Un bac est relié. Il en reste un autre.' : lieu.f.aide === 'expert' ? 'Continue le chemin jusqu’aux deux bacs.' : 'Continue le chemin. Touche un tuyau posé pour le tourner.';
      },
      dt(dt) { for (const [k, v] of Object.entries(chute)) { if (v.haut) v.haut = Math.max(0, v.haut - dt * 4); if (v.tour) v.tour = Math.max(0, v.tour - dt * 5); if (!v.haut && !v.tour) delete chute[k]; } if (flux) flux.t += dt * (calme() ? 9 : 3.2); if (e.fini && pousse < 1) pousse = Math.min(1, pousse + dt * .7); },
      liste() {
        const P = cles().map(([c, r]) => { const q = e.pieces[`${c},${r}`], [x, y] = milieu(c, r), v = chute[`${c},${r}`] || {}; return piece(q.p, suite(bouger(x, y, .03 + (v.haut || 0) ** 2 * 1.6), tz((q.t - (v.tour || 0)) * QUART), grandir(K))); });
        for (const [c, r] of R.pierres(e)) { const [x, y] = milieu(c, r); P.push(piece('pierre', suite(bouger(x, y), tz(c * 1.3 + r), grandir(1.75)))); }
        R.EAU.bacs.forEach(([, r]) => { for (let i = 0; i < 6; i++) P.push(piece('salade', suite(bouger(11.6 + (i % 3) * .95, Y0 + (r + .5) * C + (i < 3 ? -.75 : .75), .74), tz(i * 1.7), grandir(1.7 + 1.9 * pousse)))); });
        return P;
      },
      plat(c, W, Ht) { c.lineCap = 'round'; c.lineWidth = W * .014; c.strokeStyle = '#2f6fb5'; for (const [a, b] of cles()) { const [x, y] = milieu(a, b), m = image2(x, y, .3); for (const d of R.ouvertures(e.pieces[`${a},${b}`])) { const n = image2(x + R.VERS[d][0] * C / 2, y + R.VERS[d][1] * C / 2, .3); c.beginPath(); c.moveTo(m.x * W, m.y * Ht); c.lineTo(n.x * W, n.y * Ht); c.stroke(); } } for (const [a, b] of R.pierres(e)) { const m = image2(...milieu(a, b)); c.fillStyle = '#8a857b'; c.beginPath(); c.ellipse(m.x * W, m.y * Ht, W * .026, W * .016, 0, 0, 7); c.fill(); } },
      effets(c, t, W, Ht) {
        if (!flux) return; const bord = (a, b, d, z = .62) => { const [x, y] = milieu(a, b); return image2(x + R.VERS[d][0] * C / 2, y + R.VERS[d][1] * C / 2, z); };
        const trait = (p, q, k) => { c.beginPath(); c.moveTo(p.x * W, p.y * Ht); c.lineTo((p.x + (q.x - p.x) * k) * W, (p.y + (q.y - p.y) * k) * Ht); c.stroke(); };
        c.lineCap = 'round';
        for (const passe of [0, 1]) {
          c.lineWidth = W * (passe ? .0032 : .0085); c.strokeStyle = passe ? 'rgba(235,250,255,.95)' : 'rgba(120,205,245,.85)'; if (passe) { c.setLineDash([W * .008, W * .016]); c.lineDashOffset = calme() ? 0 : -t * W * .06; }
          for (const q of flux.trajet) { const k = flux.t - q.rang * 1; if (k <= 0) continue; const m = image2(...milieu(q.c, q.r), .62); trait(bord(q.c, q.r, q.entree), m, Math.min(1, k * 2)); if (k > .5) for (const d of q.sorties) trait(m, bord(q.c, q.r, d), Math.min(1, k * 2 - 1)); }
        }
        c.setLineDash([]);
        for (const q of flux.fuites) { if (flux.t < q.rang) continue; const p = q.cote === 2 && !flux.trajet.length ? image2(X0, milieu(q.c, q.r)[1], .4) : bord(q.c, q.r, q.cote, .4), k = Math.min(1, (flux.t - q.rang) * .5); c.fillStyle = 'rgba(110,180,220,.55)'; c.beginPath(); c.ellipse(p.x * W, (p.y + .012) * Ht, W * .028 * k, W * .013 * k, 0, 0, 7); c.fill(); if (!calme()) { c.fillStyle = 'rgba(200,236,252,.95)'; for (let i = 0; i < 9; i++) { const v = (t * 1.6 + i / 9) % 1, a = i * 2.4; c.beginPath(); c.arc((p.x + Math.cos(a) * v * .022) * W, (p.y - Math.sin(v * Math.PI) * .035 + v * .012) * Ht, W * .0022, 0, 7); c.fill(); } } }
      },
    };
    function ouvrirEau() {
      flux = { ...R.couler(e), t: 0 }; const fin = Math.max(0, ...flux.trajet.map((q) => q.rang + 1), ...flux.fuites.map((q) => q.rang)), ms = (fin / (calme() ? 9 : 3.2)) * 1000; avis = null; lieu.occupe = true; window.Sons.jouer('poser', .6, .8);
      const son = setInterval(() => window.Sons.tenir('eau', .22, 1), 100); setTimeout(() => clearInterval(son), ms + 1500);
      lieu.plusTard(() => {
        if (flux.ok) { e.fini = false; lieu.occupe = false; lieu.finir('L’eau arrive !', 'Les deux bacs sont arrosés. Les salades poussent bien.'); return; }
        avis = !flux.trajet.length ? 'L’eau coule par terre. Pose le premier tuyau à côté de la cuve.' : flux.fuites.length ? 'Oh, l’eau s’échappe ici ! Tourne ce tuyau, ou continue le chemin.' : 'L’eau n’arrive pas encore aux deux bacs.'; lieu.occupe = false; lieu.maj();
        const garde = flux; lieu.plusTard(() => { if (flux === garde) flux = null; }, 5000);
      }, ms + 900);
    }
  }

  /* --- L'enclos des moutons --- */
  function enclos(lieu) {
    const { e } = lieu, chute = {}, w = R.abreuvoir(e); let avis = null, cases = [], ouvert = 0, veutOuvert = 0, moutons = [], montre = 0;
    const bout = (t) => { const c = +t[1], r = +t[3]; return t[0] === 'h' ? [[X0 + c * C, Y0 + r * C], [X0 + (c + 1) * C, Y0 + r * C]] : [[X0 + c * C, Y0 + r * C], [X0 + c * C, Y0 + (r + 1) * C]]; }, centre = (t) => { const [a, b] = bout(t); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    /* Les trois moutons attendent au fond, devant le chemin. */
    const ATTENTE = [[-9.6, 12.3, -.5], [-6.3, 12.7, -2.3], [-2.6, 12.2, -1.2]], change = () => { avis = null; cases = []; if (!lieu.occupe) moutons = []; };
    const mouton = (pts, retard, v = 3.4, fini = null) => ({ pts, i: 0, x: pts[0][0], y: pts[0][1], a: Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]), retard, v, pas: 0, fini });
    if (e.fini) { cases = R.verifier(e).cases; [0, 2, 4].forEach((i) => { const [x, y] = milieu(...cases[i % cases.length]); moutons.push({ ...mouton([[x, y], [x + 1, y + .4 * (i - 2)]], 1e9), y: y + (i - 2) * .3 }); }); }
    const def = {
      decor: 'enclos', icone: 'l-enclos', alt: 'Un pré à l’herbe courte, devant une petite bergerie en pierre', clavier: 'Le pré. Flèches pour choisir une place, Entrée pour poser ou enlever une barrière.', fin: ['L’enclos est réussi !', 'Les trois moutons sont bien gardés, avec de la place pour marcher.'],
      outils: [['barriere', 'Barrière', 'barriere', () => R.PRE.barrieres - e.b.length], ['portail', 'Portail', 'portail', () => (e.portail ? 0 : 1)]], action: ['Vérifier', 'loupe', verifier],
      places: R.TRAITS.map((t) => ({ id: t, pt: centre(t) })),
      viser(x, y) {
        if (e.fini) return null; let mieux = null, note = C * .52;
        for (const t of R.TRAITS) { const [a, b] = bout(t), u = borner(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (C * C), .12, .88), d = Math.hypot(x - a[0] - u * (b[0] - a[0]), y - a[1] - u * (b[1] - a[1])); if (d < note) { note = d; mieux = t; } }
        return mieux;
      },
      cadre(t) { const [a, b] = bout(t), n = t[0] === 'h' ? [0, .42] : [.42, 0]; return [[a[0] - n[0], a[1] - n[1], .08], [b[0] - n[0], b[1] - n[1], .08], [b[0] + n[0], b[1] + n[1], .08], [a[0] + n[0], a[1] + n[1], .08]]; },
      vider() { e.b = []; e.portail = null; change(); }, conseil: () => null,
      agir(t, outil) {
        change();
        if (e.portail === t || (e.b.includes(t) && outil === 'barriere')) { R.ouvrir(e, t); window.Sons.jouer('prendre'); return; }
        if (R.cloturer(e, t, outil === 'portail')) { chute[t] = 1; window.Sons.jouer('poser'); } else avis = 'Il n’y a plus de barrière. Touche une barrière posée pour la reprendre.';
      },
      consigne() {
        if (e.fini) return 'Les moutons sont bien gardés !'; if (lieu.occupe) return cases.length ? 'Bravo ! Les moutons arrivent.' : 'Le mouton cherche une sortie…'; if (avis) return avis;
        const n = R.PRE.barrieres - e.b.length; if (!e.b.length && !e.portail) return w ? 'Fais un enclos autour de l’abreuvoir, avec un portail.' : 'Pose des barrières pour faire un enclos aux trois moutons.';
        return !n && !e.portail ? 'Ajoute le portail, puis touche « Vérifier ».' : n > 2 ? 'Continue le tour. Touche une barrière posée pour la reprendre.' : 'Quand le tour est fermé, touche « Vérifier ».';
      },
      dt(dt) {
        for (const k of Object.keys(chute)) { chute[k] -= dt * 4; if (chute[k] <= 0) delete chute[k]; }
        ouvert += borner(veutOuvert - ouvert, -dt * 1.6, dt * 1.6); montre = Math.max(0, montre - dt);
        for (const m of moutons) {
          if (m.retard > 0) { m.retard -= dt; continue; } if (m.i >= m.pts.length - 1) { m.appui = Math.max(0, (m.appui || 0) - dt * 4); if (m.fini) { const g = m.fini; m.fini = null; g(); } continue; }
          const p = m.pts[m.i + 1], d = Math.hypot(p[0] - m.x, p[1] - m.y), pas = m.v * dt * (calme() ? 3 : 1), a = Math.atan2(p[1] - m.y, p[0] - m.x); m.a += borner(Math.atan2(Math.sin(a - m.a), Math.cos(a - m.a)), -dt * 6, dt * 6); m.appui = Math.min(1, (m.appui || 0) + dt * 5); m.pas += Math.min(pas, d) / window.Troupeau.PAS_MOUTON;
          if (d <= pas) { m.x = p[0]; m.y = p[1]; m.i++; } else { m.x += (p[0] - m.x) / d * pas; m.y += (p[1] - m.y) / d * pas; }
        }
      },
      liste(t) {
        const P = []; const poser = (nom, q, z = 0) => { const [a] = bout(q); return suite(bouger(a[0], a[1], z), tz(q[0] === 'v' ? QUART : 0), grandir(K)); };
        for (const b of e.b) P.push(piece('barriere', poser('barriere', b, Math.max(0, chute[b] || 0) ** 2 * 1.8)));
        if (e.portail) { const M = poser('portail', e.portail, Math.max(0, chute[e.portail] || 0) ** 2 * 1.8); P.push(piece('portail', M), piece('vantail', suite(M, tz(sens() * ouvert * 1.5)))); }
        if (w) { const [x, y] = milieu(...w); P.push(piece('abreuvoir', suite(bouger(x, y), grandir(1.25)))); }
        for (const m of moutons.length || e.fini ? moutons : ATTENTE.map(([x, y, a]) => ({ x, y, a, pas: 0, appui: 0 }))) P.push(window.Chien.mouton({ ...m, i: 0 }, t));
        return P;
      },
      plat(c, W, Ht) { c.lineCap = 'round'; for (const t of [...e.b, e.portail].filter(Boolean)) { const [a, b] = bout(t).map((p) => image2(...p, .8)); c.lineWidth = W * .006; c.strokeStyle = t === e.portail ? '#b8261a' : '#a87545'; c.beginPath(); c.moveTo(a.x * W, a.y * Ht); c.lineTo(b.x * W, b.y * Ht); c.stroke(); } for (const m of moutons) { const p = image2(m.x, m.y, .8); c.fillStyle = '#efe9da'; c.beginPath(); c.ellipse(p.x * W, p.y * Ht, W * .022, W * .016, 0, 0, 7); c.fill(); } },
      effets(c, t, W, Ht) {
        if (!cases.length || montre <= 0) return; const k = Math.min(1, montre);      // les cases de l'enclos, comptées une à une
        cases.forEach(([a, b], i) => { const P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => image2(X0 + (a + u) * C, Y0 + (b + v) * C, .07)), m = image2(...milieu(a, b)); c.globalAlpha = .30 * k; c.fillStyle = '#ffd02e'; c.beginPath(); P.forEach((q, j) => c[j ? 'lineTo' : 'moveTo'](q.x * W, q.y * Ht)); c.fill(); c.globalAlpha = k; c.fillStyle = '#1f3a1c'; c.strokeStyle = '#fff'; c.lineWidth = W * .004; c.font = `800 ${Math.round(W * .026)}px ${getComputedStyle(document.body).fontFamily}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(i + 1, m.x * W, m.y * Ht); c.fillText(i + 1, m.x * W, m.y * Ht); }); c.globalAlpha = 1;
      },
    };
    const lire = (a, b) => b[1] - a[1] || a[0] - b[0];      // de gauche à droite, en partant du fond
    /* Le portail s'ouvre vers l'extérieur. */
    const dedans = () => { const s = new Set(cases.map(String)), t = e.portail, c = +t[1], r = +t[3]; const L2 = t[0] === 'h' ? [[c, r - 1], [c, r]] : [[c - 1, r], [c, r]]; return s.has(String(L2[1])) ? [L2[1], L2[0]] : L2; };
    const sens = () => { if (!cases.length || !e.portail) return 1; const [i, o] = dedans(); return e.portail[0] === 'h' ? (o[1] > i[1] ? 1 : -1) : o[0] > i[0] ? -1 : 1; };
    function verifier() {
      const q = R.verifier(e); avis = null; moutons = [];
      if (q.ok) {
        cases = q.cases.sort(lire); montre = 4; lieu.occupe = true; window.Sons.jouer('juste'); veutOuvert = 1;
        const [dans, dehors] = dedans(), route = R.trajet(e, [0, H], dehors).map((p) => milieu(...p)), places = [...cases].sort((a, b) => Math.hypot(b[0] - dans[0], b[1] - dans[1]) - Math.hypot(a[0] - dans[0], a[1] - dans[1])).filter((p) => !w || p + '' !== w + '');
        let n = 0; for (let i = 0; i < 3; i++) { const fin = R.trajet(e, dans, places[i]).map((p) => milieu(...p)); moutons.push(mouton([ATTENTE[i].slice(0, 2), ...route, ...fin], .8 + i * .9, 4.6, () => { if (++n === 3) { veutOuvert = 0; window.Sons.jouer('mouton'); lieu.plusTard(() => { lieu.occupe = false; lieu.finir(...def.fin); }, 900); } })); }
        return;
      }
      if (q.avis === 'trou') {
        lieu.occupe = true; const P = q.chemin.map((p) => milieu(...p)); moutons = [mouton(P, .5, 5, () => { avis = 'Le mouton est sorti par ce trou ! Ferme le tour avec une barrière.'; window.Sons.jouer('mouton'); lieu.occupe = false; lieu.maj(); })]; return;
      }
      cases = q.cases.sort(lire); montre = 5; window.Sons.jouer('poser', .5, .7);
      avis = { vide: 'Il faut des barrières tout autour. Continue le tour.', petit: `L’enclos a ${q.cases.length} case${q.cases.length > 1 ? 's' : ''}. Trois moutons ont besoin de 6 cases.`, portail: 'Le tour est fermé, mais il manque le portail pour entrer.', eau: 'Les moutons auront soif. L’abreuvoir doit être dans l’enclos.' }[q.avis]; lieu.maj();
    }
    return def;
  }

  const resume = (dire) => (_, noms, f) => dire(f);
  window.Construire = {
    tuyaux: { ecran: (jeu) => ecran({ ...jeu, id: 'tuyaux' }, eau), resume: resume((f) => (f.saison === 'hiver' ? 'Dort jusqu’au printemps' : Object.keys(f.tuyaux.pieces).length && !f.tuyaux.fini ? 'À continuer' : 'Amener l’eau aux salades')) },
    enclos: { ecran: (jeu) => ecran({ ...jeu, id: 'enclos' }, enclos), resume: resume((f) => (f.enclos.b.length && !f.enclos.fini ? 'À continuer' : 'Construire avec des barrières')) },
  };
})();
