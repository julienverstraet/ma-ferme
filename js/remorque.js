/* La remorque à ranger, vue d'en haut : trois colonnes et deux rangées, porte ouverte à gauche. Les règles sont dans js/reseau.js.
   On fait glisser chaque objet, ou on le touche puis on touche une case. Les images viennent de outils/blender/jeu_chargement.py. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, R = window.Reseau, { calme, place } = A;
  const { pieces: M, points: P } = window.LieuxMorceaux.chargement, IMG = 'images/lieux/chargement/';
  const NOMS = { botte0: 'la botte de paille', botte1: 'la deuxième botte', carottes: 'les carottes', salades: 'les salades', tomates: 'les tomates', oeufs: 'les œufs' }, FIN = ['La remorque est prête !', 'Tout tient, et les œufs sortiront en premier.'];
  /* Milieu, dans l'image, d'un objet posé sur le plateau ou resté par terre. */
  const milieu = (id, [c, r, v]) => { const L = R.cases(id, [c, r, v]).map(([a, b]) => P[`case${a}${b}`]); return [L.reduce((s, q) => s + q[0], 0) / L.length, L.reduce((s, q) => s + q[1], 0) / L.length]; };
  const SOL = { botte0: [.165, .36], botte1: [.165, .655], carottes: [.095, .507], salades: [.095, .655], tomates: [.235, .655], oeufs: [.235, .507] };
  /* Décalage entre le milieu d'une découpe et l'endroit où elle a été rendue : la caméra n'a pas de perspective, il est le même partout. */
  const ORIGINE = { botteh: milieu('botte0', [0, 0, 0]), bottev: milieu('botte0', [1, 0, 1]) }, origine = (n) => ORIGINE[n] || P.case10;

  function ecran(jeu) {
    const f = jeu.ferme, e = f.remorque, souris = matchMedia('(hover: hover) and (pointer: fine)').matches; let vivant = true, choisi = null, geste = null, occupe = e.fini, avis = '', rate = 0;
    const tourne = { botte0: e.p.botte0 ? e.p.botte0[2] : 0, botte1: e.p.botte1 ? e.p.botte1[2] : 0 }, plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms), objets = {};
    const decor = h('div.decor', {}, image('images/decors/4x3/chargement.webp', 'Une remorque vue d’en haut, dans la cour. La porte est ouverte à gauche.')), consigne = A.consigne();
    const lueur = h('div.case-lueur', { hidden: '' }); decor.append(lueur);
    const cases = Array.from({ length: 6 }, (_, i) => { const c = i % 3, r = 1 - Math.floor(i / 3), [x, y] = P[`case${c}${r}`]; return h('button.zone.case-remorque', { type: 'button', 'aria-label': `Colonne ${c + 1}, rangée ${r ? 'du haut' : 'du bas'}`, style: { ...place([x - .062, y - .074, .124, .148]), zIndex: 2 }, onclick: () => { if (choisi && !occupe) poser(choisi, x, y); } }); });
    decor.append(...cases);
    const tourner = h('button.pastille.replacer', { type: 'button', onclick: retourner }, trace('retourner'), 'Tourner la botte'), tout = h('button.pastille.replacer', { type: 'button', onclick: () => { if (occupe) return; e.p = {}; choisi = null; garder(); window.Sons.jouer('poser', .5); } }, trace('effacer'), 'Tout enlever');
    const action = bouton('C’est prêt', 'ok', verifier, '.principal'), el = h('section.ecran.scene.atelier.aux-champs.construire.a-ranger', {}, decor, h('header.haut', {}, jeu.retour, consigne), h('div.poste', {}, tout, tourner, action));

    const decoupe = (id) => (R.estBotte(id) ? (tourne[id] ? 'bottev' : 'botteh') : id);
    const ou = (id) => (e.p[id] ? milieu(id, e.p[id]) : SOL[id]);
    function placer(id, [x, y] = ou(id), leve = 0) {
      const n = decoupe(id), [px, py, l, k] = M[n].pos, [ox, oy] = origine(n), o = objets[id]; if (o.n !== n) { o.n = n; o.im.src = `${IMG}${n}.webp`; }
      /* On attrape l'objet lui-même ; l'image déborde, avec son ombre. */
      const bw = n === 'botteh' ? .252 : .122, bh = n === 'bottev' ? .297 : .146; Object.assign(o.b.style, place([x - bw / 2, y - bh / 2 - leve, bw, bh])); Object.assign(o.im.style, place([(px - ox + bw / 2) / bw, (py - oy + bh / 2) / bh, l / bw, k / bh])); o.b.style.zIndex = leve ? 900 : 10 + Math.round(y * 100); o.pt = [x, y];
    }
    /* La meilleure place libre près d'un point, sinon rien. */
    function proche(id, x, y) {
      let m = null, note = .13; for (const v of R.estBotte(id) ? [tourne[id]] : [0]) for (const q of R.placesLibres(e, id, v)) { const [a, b] = milieu(id, q), d = Math.min(Math.hypot(x - a, (y - b) * .75), ...R.cases(id, q).map(([c, r]) => Math.hypot(x - P[`case${c}${r}`][0], (y - P[`case${c}${r}`][1]) * .75) + .01)); if (d < note) { note = d; m = q; } }
      return m;
    }
    const dessus = (x, y) => x > P.case00[0] - .08 && x < P.case20[0] + .08 && y > P.case01[1] - .10 && y < P.case00[1] + .10;
    function poser(id, x, y) {
      const q = proche(id, x, y); avis = '';
      if (q) { R.charger(e, id, q); window.Sons.jouer('poser', .7); choisi = null; }
      else if (dessus(x, y)) { avis = R.estBotte(id) ? 'La botte prend deux cases. Essaie de la tourner.' : 'Cette place est déjà prise.'; choisi = id; window.Sons.jouer('prendre', .4); }
      else { delete e.p[id]; choisi = null; }
      garder();
    }
    function retourner() {
      if (occupe) return; const id = choisi && R.estBotte(choisi) ? choisi : derniere; if (!id) return; tourne[id] = tourne[id] ? 0 : 1; avis = '';
      if (e.p[id]) { const [x, y] = milieu(id, e.p[id]); delete e.p[id]; const q = proche(id, x, y); if (q) R.charger(e, id, q); else { choisi = id; avis = 'Ici, la botte ne tient pas dans ce sens. Trouve-lui une autre place.'; } } window.Sons.jouer('paille', .5); garder();
    }
    let derniere = 'botte0';
    function garder() { jeu.enregistrer(); maj(); }

    const lire = (ev) => { const c = decor.getBoundingClientRect(); return [(ev.clientX - c.left) / c.width, (ev.clientY - c.top) / c.height]; };
    for (const id of R.aCharger(e)) {
      const im = image('', ''), b = h('button.zone.charge', { type: 'button', 'aria-label': NOMS[id],
        onpointerdown: (ev) => { if (occupe || ev.button || geste) return; const [x, y] = lire(ev), [a, c] = objets[id].pt; geste = { id, n: ev.pointerId, dx: a - x, dy: c - y, x, y, bouge: false }; if (R.estBotte(id)) derniere = id; try { b.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } },
        onpointermove: (ev) => { if (!geste || geste.n !== ev.pointerId) return; const [x, y] = lire(ev); if (!geste.bouge && Math.hypot(x - geste.x, y - geste.y) < .012) return; if (!geste.bouge) { geste.bouge = true; choisi = id; delete e.p[id]; window.Sons.jouer('prendre', .5); maj(); } const pt = [x + geste.dx, y + geste.dy]; placer(id, pt, .012); viser(proche(id, ...pt), id); },
        onpointerup: (ev) => { if (!geste || geste.n !== ev.pointerId) return; const g = geste; geste = null; viser(null); if (g.bouge) { const [x, y] = lire(ev); poser(id, x + g.dx, y + g.dy); } },
        onpointercancel: () => { if (geste) { geste = null; viser(null); maj(); } },
        onclick: (ev) => { if (occupe || ev.detail && objets[id].glisse) return; choisi = choisi === id ? null : id; avis = ''; window.Sons.jouer('prendre', .5); maj(); } }, im);
      objets[id] = { b, im, n: '' }; decor.append(b);
      /* Au clavier : les flèches passent d'une place libre à l'autre. */
      b.addEventListener('keydown', (ev) => { const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!pas || occupe) return; ev.preventDefault(); const L = R.placesLibres(e, id, tourne[id] || 0); if (!L.length) return; const i = e.p[id] ? L.findIndex((q) => q[0] === e.p[id][0] && q[1] === e.p[id][1]) : -1; R.charger(e, id, L[(i + pas + L.length) % L.length]); choisi = id; if (R.estBotte(id)) derniere = id; window.Sons.jouer('poser', .5); garder(); });
      b.addEventListener('pointerdown', () => { objets[id].glisse = false; }); b.addEventListener('pointermove', () => { if (geste && geste.bouge) objets[id].glisse = true; });
    }
    function viser(q, id) { lueur.hidden = !q; if (!q) return; const L = R.cases(id, q).map(([c, r]) => P[`case${c}${r}`]), x0 = Math.min(...L.map((a) => a[0])) - .062, x1 = Math.max(...L.map((a) => a[0])) + .062, y0 = Math.min(...L.map((a) => a[1])) - .074, y1 = Math.max(...L.map((a) => a[1])) + .074; Object.assign(lueur.style, place([x0, y0, x1 - x0, y1 - y0])); }

    function phrase() {
      if (avis) return avis; const q = R.verifierCharge(e); if (q.ok || !q.reste) return 'Tout est chargé. Touche « C’est prêt ».';
      if (choisi) return `Touche une case pour poser ${NOMS[choisi]}.`; if (!Object.keys(e.p).length) return `${souris ? 'Fais glisser' : 'Glisse'} chaque chose dans la remorque.`;
      return q.reste.length > 1 ? `Il reste ${q.reste.length} choses à charger.` : `Il reste ${NOMS[q.reste[0]]} à charger.`;
    }
    function maj() {
      const q = R.verifierCharge(e); for (const id in objets) { if (!geste || geste.id !== id) placer(id); objets[id].b.classList.toggle('choisi', choisi === id); objets[id].b.classList.toggle('a-charger', !occupe && !choisi && !e.p[id] && f.aide !== 'expert'); objets[id].b.classList.toggle('coince', id === 'oeufs' && rate > 0); objets[id].b.disabled = occupe; }
      tourner.hidden = tout.hidden = action.hidden = occupe; action.classList.toggle('doux', !q.ok && Boolean(q.reste)); cases.forEach((b) => { b.classList.toggle('actif', Boolean(choisi) && !occupe); b.tabIndex = choisi ? 0 : -1; });
      if (!occupe) consigne.dire(phrase());
    }
    function verifier() {
      if (occupe) return; const q = R.verifierCharge(e); choisi = null;
      if (q.reste) avis = q.reste.length > 1 ? `Il reste ${q.reste.length} choses par terre.` : `Il reste ${NOMS[q.reste[0]]} par terre.`;
      else if (q.coince) { avis = 'Les œufs sont coincés au fond. On les livre en premier : mets-les près de la porte.'; rate = 1; plusTard(() => { rate = 0; maj(); }, 4200); }
      else { occupe = true; if (S.finirConstruction(f, 'remorque')) jeu.enregistrer(); window.Sons.jouer('reussite'); consigne.dire(FIN[0]); plusTard(decouverte, 1600); }
      if (!q.ok) window.Sons.jouer('prendre', .4); maj();
    }
    const decouverte = () => window.Decouvertes.montrer(el, 'remorque', f.decouvertes.remorque, () => { S.solder(f, 'remorque'); jeu.enregistrer(); bilan(); }, f.dues.remorque || 0);
    const bilan = () => A.annonce(el, 'remorque', FIN[0], FIN[1], [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('route') }, trace('route'), 'Conduire'), bouton('Une autre', 'jouer', () => { S.nouvelleConstruction(f, 'remorque'); jeu.enregistrer(); jeu.rejouer(); }, '.premier')]);

    maj(); if (e.fini) plusTard(() => (Object.hasOwn(f.dues, 'remorque') ? decouverte() : bilan()), 500);
    el.quitter = () => { vivant = false; }; el.essai = { e, milieu, SOL };
    return el;
  }

  window.Remorque = { ecran, resume: (_, noms, f) => (f.remorque.fini ? 'Une autre à ranger' : Object.keys(f.remorque.p).length ? 'À continuer' : 'Tout faire tenir') };
})();
