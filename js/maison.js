/* La maison : la pièce où l'on entre, et ses quatre jeux de table (mémoire, puzzle, mots, trois en ligne).
   La pièce vient de outils/blender/jeu_maison.py : sa vitre est transparente, on voit la ferme de la saison derrière. Les règles et les niveaux des jeux sont dans js/jeux.js. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, J = window.Jeux, { place, calme, borner } = A;
  const NOMS = { memoire: 'La mémoire', puzzle: 'Le puzzle', mots: 'Les mots', ligne: 'Trois en ligne' };
  const IC = { memoire: 'poule', puzzle: 'maison', mots: 'e-cle', ligne: 'vache' };

  /* --- La pièce --- zone [x, y, largeur, hauteur] de chaque objet, en fraction du décor ; et la place de son étiquette [x, y]. Places données par preparer_maison.py. */
  const VITRE = [.3497, .2034, .1964, .2547], MIROIR = [.083, .2505, .090, .1535], PANIER = [.448, .800, .115, .125];
  const OBJETS = [
    ['fermier', 'Mon fermier', [.075, .235, .275, .20], [.155, .445]],
    ['saisons', 'Les saisons', [.352, .18, .195, .29], [.445, .185]],
    ['animaux', 'Mes animaux', [.600, .215, .17, .225], [.685, .195]],
    ['recompenses', 'Mes surprises', [.842, .155, .11, .115], [.895, .135]],
    ['album', 'Mon album', [.875, .315, .095, .08], [.925, .402]],
    ['carnet', 'Mon carnet', [.83, .42, .065, .09], [.865, .522]],
    ['amenager', 'Aménager', [.02, .455, .18, .09], [.085, .565]],
    ['memoire', NOMS.memoire, [.06, .59, .245, .17], [.183, .775]],
    ['puzzle', NOMS.puzzle, [.305, .55, .185, .20], [.395, .775]],
    ['mots', NOMS.mots, [.53, .59, .205, .165], [.632, .775]],
    ['ligne', NOMS.ligne, [.735, .54, .185, .215], [.845, .775]],
  ];
  function couches(f, portrait) {
    const vitre = h('div.vitre', { style: place(VITRE), 'aria-hidden': 'true' }, image(window.Saisons.decor(f.saison))), glace = h('div.glace', { style: place(MIROIR), 'aria-hidden': 'true' }, portrait), L = [vitre, glace];
    if (S.a(f, 'chat')) { const c = icone('chat-' + (f.chat.robe || 'roux')); c.className = 'chat-au-panier'; Object.assign(c.style, place(PANIER)); L.push(c); }
    return L;
  }
  const zones = (aller, e) => OBJETS.map(([id, nom, z]) => h('button.zone.objet-maison', { type: 'button', tabindex: '-1', 'aria-hidden': 'true', title: nom, style: place(z), onclick: () => aller(id), onpointerenter: () => e().querySelector(`[data-objet="${id}"]`).classList.add('vise'), onpointerleave: () => e().querySelector(`[data-objet="${id}"]`).classList.remove('vise') }));
  const etiquettes = (aller) => OBJETS.map(([id, nom, , [x, y]]) => h('button.lieu' + (NOMS[id] ? '.jeu' : ''), { type: 'button', 'data-objet': id, 'data-x': x, 'data-y': y, onclick: () => aller(id) }, h('b', {}, nom)));

  /* --- Ce que les quatre jeux partagent --- */
  const etoiles = (n) => h('span.niveau', { role: 'img', 'aria-label': `Difficulté : ${n} sur 4` }, [1, 2, 3, 4].map((i) => h('i' + (i <= n ? '.oui' : ''), {}, trace('etoile'))));
  /* Après chaque partie, une découverte déjà écrite pour un autre travail de la ferme : on révise en jouant. */
  const REVISER = ['poulailler', 'etable', 'pre', 'potager', 'champs', 'verger', 'rucher', 'moulin', 'fromagerie', 'cuisine', 'compost'];
  function table(jeu, id, creer) {
    const f = jeu.ferme, n = f.jeux[id], consigne = A.consigne(), plan = h('div.plan-de-jeu.' + id, {}), L = { f, n, v: J.niveau(n), jeu, plan, vivant: true, fini: false };
    const e = h('section.ecran.scene.atelier.table-de-jeu', {}, h('img.bois', { src: 'images/decors/4x3/table.webp', alt: '' }), h('header.haut', {}, jeu.retour, consigne), plan, h('div.fiche-jeu', {}, etoiles(L.v)));
    L.el = e; L.dire = (x, lu) => consigne.dire(x, lu); L.plusTard = (fn, ms) => setTimeout(() => { if (L.vivant) fn(); }, ms);
    L.gagner = (titre, texte) => {
      if (L.fini) return; L.fini = true; const gain = S.finirJeu(f, id); jeu.enregistrer(); window.Sons.jouer('reussite'); const serie = REVISER[(n + J.IDS.indexOf(id) * 3) % REVISER.length];
      const plus = J.niveau(n + 1) > L.v; L.plusTard(() => window.Decouvertes.montrer(e, serie, f.decouvertes[serie], () => { jeu.enregistrer(); A.annonce(e, IC[id], titre, plus ? `${texte} La prochaine partie sera un peu plus difficile.` : texte, [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('maison') }, icone('maison'), 'La maison'), bouton('Encore une partie', 'jouer', () => jeu.rejouer(), '.premier')]); }, gain), calme() ? 1200 : 2200);
    };
    e.quitter = () => { L.vivant = false; if (L.quitter) L.quitter(); }; e.essai = L; creer(L); return e;
  }

  /* --- La mémoire --- */
  function memoire(L) {
    const P = J.memoire(L.n), nb = P.cartes.length, large = { 8: 4, 12: 4, 16: 6 }[nb] || 6, ligne = { 8: 4, 12: 6, 16: 8 }[nb] || 8; let vues = [], trouvees = 0, essais = 0, occupe = false;
    L.plan.style.setProperty('--colonnes', large); L.plan.style.setProperty('--colonnes-large', ligne); L.plan.style.setProperty('--rangs', Math.ceil(nb / large)); L.plan.style.setProperty('--rangs-large', Math.ceil(nb / ligne));
    const cartes = P.cartes.map((c, i) => h('button.carte-memoire', { type: 'button', 'aria-label': `Carte ${i + 1}, cachée`, onclick: () => tourner(i) }, h('span.feuillet', {}, h('span.dos', {}), h('span.face' + (c.mot ? '.mot' : ''), {}, c.mot ? h('b', {}, c.nom) : icone(c.image))))); L.plan.append(...cartes);
    const montrer = (i, oui) => { cartes[i].classList.toggle('montree', oui); cartes[i].setAttribute('aria-label', oui ? P.cartes[i].nom : `Carte ${i + 1}, cachée`); };
    const dire = () => L.dire(trouvees ? `${trouvees} paire${trouvees > 1 ? 's' : ''} sur ${nb / 2}. Retourne deux cartes.` : P.mots ? 'Retourne deux cartes : trouve chaque image et son mot.' : 'Retourne deux cartes. Trouve les images pareilles !');
    function tourner(i) {
      if (occupe || vues.includes(i) || cartes[i].classList.contains('trouvee')) return; montrer(i, true); vues.push(i); window.Sons.jouer('prendre', .5); if (vues.length < 2) return;
      const [a, b] = vues, x = P.cartes[a], y = P.cartes[b]; occupe = true; essais++;
      if (x.nom === y.nom) { L.plusTard(() => { [a, b].forEach((k) => cartes[k].classList.add('trouvee')); window.Sons.jouer('juste'); if (x.bruit) window.Sons.jouer(x.bruit, .5); trouvees++; vues = []; occupe = false; if (trouvees === nb / 2) { L.dire('Bravo, tu as trouvé toutes les paires !'); L.gagner('Quelle mémoire !', `Tu as trouvé les ${nb / 2} paires en ${essais} essais.`); } else dire(); }, calme() ? 200 : 480); return; }
      L.dire('Ce n’est pas la même. Retiens bien où elles sont !'); L.plusTard(() => { montrer(a, false); montrer(b, false); vues = []; occupe = false; }, L.v > 2 ? 1300 : 1700);
    }
    L.P = P; L.tourner = tourner; dire();
  }

  /* --- Le puzzle --- Chaque pièce est une toile découpée avec ses bosses et ses creux. On la glisse à sa place, ou on la touche et elle se range (clavier : Entrée). */
  const BOSSE = .22;
  function bord(c, x0, y0, x1, y1, s) {      // un côté, de (x0, y0) à (x1, y1) ; s : 1 bosse vers l'extérieur, -1 creux
    if (!s) { c.lineTo(x1, y1); return; } const dx = x1 - x0, dy = y1 - y0, nx = dy * s, ny = -dx * s, p = (u, v) => [x0 + dx * u + nx * v, y0 + dy * u + ny * v], b = (q, r, t) => c.bezierCurveTo(...p(...q), ...p(...r), ...p(...t));
    b([.20, 0], [.45, -.03], [.40, .06]); b([.36, .13], [.36, BOSSE], [.50, BOSSE]); b([.64, BOSSE], [.64, .13], [.60, .06]); b([.55, -.03], [.80, 0], [1, 0]);
  }
  function tailler(c, x, y, l, t, B) { c.beginPath(); c.moveTo(x, y); bord(c, x, y, x + l, y, B[0]); bord(c, x + l, y, x + l, y + t, B[1]); bord(c, x + l, y + t, x, y + t, B[2]); bord(c, x, y + t, x, y, B[3]); c.closePath(); }
  function puzzle(L) {
    const P = J.puzzle(L.n), cadre = h('div.cadre-puzzle', {}), src = `images/decors/4x3/${P.decor}.webp`, modele = image(src, `Le tableau à refaire : ${P.nom}`), traits = h('canvas.traits', { 'aria-hidden': 'true' }); modele.className = 'modele'; cadre.append(modele, traits); L.plan.append(cadre);
    if (L.f.aide === 'expert') cadre.classList.add('sans-modele'); const photo = new Image(); let pret = false, W = 0, H = 0, z = 10, poses = 0, l = 0, t = 0, ox = 0, oy = 0, m = 0;
    const pieces = P.ordre.map((i, rang) => ({ ...P.pieces[i], rang, fixe: false, px: 0, py: 0, e: null }));
    for (const p of pieces) { p.e = h('canvas.piece-puzzle', { tabindex: '0', role: 'button', 'aria-label': 'Une pièce du puzzle. Entrée pour la ranger.' }); L.plan.append(p.e); saisir(p); }
    function poser(p) { p.e.style.transform = `translate(${p.px - m}px, ${p.py - m}px)`; }
    /* Les pièces attendent dans la place libre : à droite du cadre, ou de chaque côté quand l'écran est très large. */
    function disposer() {
      const r = L.plan.getBoundingClientRect(); if (!r.width || !pret) return; const avant = [W, H, ox, oy, l]; W = r.width; H = r.height; const large = W / H > 1.95, part = large ? .50 : .55, ch = Math.min(H * .98, W * part * .75), cl = ch * 4 / 3; ox = large ? (W - cl) / 2 : 4; oy = (H - ch) / 2; l = cl / P.l; t = ch / P.c; m = Math.max(l, t) * (BOSSE + .05);
      Object.assign(cadre.style, { left: ox + 'px', top: oy + 'px', width: cl + 'px', height: ch + 'px' }); const d = Math.min(2, devicePixelRatio || 1); traits.width = cl * d; traits.height = ch * d; const c0 = traits.getContext('2d'); c0.scale(d, d); c0.strokeStyle = 'rgba(70, 46, 20, .38)'; c0.lineWidth = 1.5; for (const p of P.pieces) { tailler(c0, p.x * l, p.y * t, l, t, p.bords); c0.stroke(); }
      const libres = pieces.filter((p) => !p.fixe), zonesL = large ? [[4, ox - 8], [ox + cl + 8, W - 4]] : [[cl + 14, W - 4]], parZone = Math.ceil(libres.length / zonesL.length);
      for (const p of pieces) {
        p.e.width = (l + 2 * m) * d; p.e.height = (t + 2 * m) * d; p.e.style.width = l + 2 * m + 'px'; p.e.style.height = t + 2 * m + 'px'; const c = p.e.getContext('2d'); c.scale(d, d); tailler(c, m, m, l, t, p.bords); c.save(); c.shadowColor = 'rgba(30, 18, 6, .55)'; c.shadowBlur = 5 * d; c.shadowOffsetY = 2 * d; c.fillStyle = '#a98a62'; c.fill(); c.restore(); c.save(); c.clip(); c.drawImage(photo, m - p.x * l, m - p.y * t, cl, ch); c.restore();
        c.lineWidth = 1.4; c.strokeStyle = 'rgba(255, 255, 255, .55)'; c.stroke(); c.lineWidth = .7; c.strokeStyle = 'rgba(40, 26, 10, .6)'; c.stroke();
        if (p.fixe) { p.px = ox + p.x * l; p.py = oy + p.y * t; } else if (avant[4] && p.bouge) { p.px = borner(ox + (p.px - avant[2]) * l / avant[4], 0, W - l); p.py = borner(oy + (p.py - avant[3]) * l / avant[4], 0, H - t); }
        else { const k = libres.indexOf(p), q = Math.floor(k / parZone), [a, b] = zonesL[Math.min(q, zonesL.length - 1)], nb = Math.min(parZone, libres.length - q * parZone), col = Math.max(1, Math.min(3, Math.round((b - a) / (l * 1.05)) || 1)), rg = Math.ceil(nb / col), i = k - q * parZone; p.px = a + (col > 1 ? (b - a - l) * ((i % col) / (col - 1)) : Math.max(0, (b - a - l) / 2)); const marge = t * .16; p.py = rg > 1 ? marge + (H - t - 2 * marge) * (Math.floor(i / col) / (rg - 1)) : (H - t) / 2; p.px = borner(p.px, 0, W - l); }
        poser(p);
      }
    }
    function ranger(p) { p.fixe = true; p.px = ox + p.x * l; p.py = oy + p.y * t; p.e.style.zIndex = 2; p.e.classList.add('fixe'); p.e.tabIndex = -1; poser(p); poses++; window.Sons.jouer('poser'); if (poses === pieces.length) { cadre.classList.add('fini'); L.dire(`${P.nom} : le puzzle est fini !`); L.gagner('Le puzzle est fini !', `Tu as rangé les ${pieces.length} pièces. C’est bien ${P.nom[0].toLowerCase() + P.nom.slice(1)} !`); } else dire(); }
    function saisir(p) {
      let prise = null; const e = p.e;
      e.addEventListener('pointerdown', (ev) => { if (p.fixe || ev.button || L.fini) return; ev.preventDefault(); prise = [ev.clientX - p.px, ev.clientY - p.py]; e.setPointerCapture(ev.pointerId); e.style.zIndex = ++z; e.classList.add('tenue'); window.Sons.jouer('prendre', .5); });
      e.addEventListener('pointermove', (ev) => { if (!prise) return; p.bouge = true; p.px = borner(ev.clientX - prise[0], -l * .3, W - l * .7); p.py = borner(ev.clientY - prise[1], -t * .3, H - t * .7); poser(p); });
      const lacher = () => { if (!prise) return; prise = null; e.classList.remove('tenue'); if (p.fixe) return; if (Math.hypot(p.px - ox - p.x * l, p.py - oy - p.y * t) < Math.min(l, t) * (L.v > 2 ? .30 : .42)) ranger(p); }; e.addEventListener('pointerup', lacher); e.addEventListener('pointercancel', lacher);
      e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !p.fixe && !L.fini) { ev.preventDefault(); ranger(p); } });
    }
    const dire = () => L.dire(poses ? `${poses} pièce${poses > 1 ? 's' : ''} sur ${pieces.length}. Continue !` : 'Glisse chaque pièce à sa place. Regarde bien les couleurs et les bords.');
    photo.onload = () => { pret = true; disposer(); }; photo.src = src; const o = new ResizeObserver(disposer); o.observe(L.plan); L.quitter = () => o.disconnect(); L.pieces = pieces; L.ranger = ranger; L.mesure = () => ({ ox, oy, l, t }); dire();
  }

  /* --- Les mots --- On touche les lettres dans l'ordre ; toucher une lettre posée la reprend. */
  function mots(L) {
    const Q = J.mots(L.n); let i = 0, pris = [], juste = [], occupe = false;
    const fiche = h('div.modele-mot', {}), cases = h('div.cases-mot', { role: 'group', 'aria-label': 'Ta réponse' }), tas = h('div.lettres', { role: 'group', 'aria-label': 'Les lettres' }), points = h('div.avance-mots', { 'aria-hidden': 'true' }); L.plan.append(points, fiche, cases, tas);
    const cube = (x, k, props) => h('button.cube' + (Q[i].phrase ? '.etiquette-mot' : ''), { type: 'button', 'data-ton': k % 4, ...props }, x);
    function dessiner(mot) {
      const q = Q[i]; cases.classList.toggle('longue', q.cases.length > 8);
      points.replaceChildren(...Q.map((_, k) => h('i' + (k < i ? '.fait' : k === i ? '.ici' : ''), {}))); fiche.replaceChildren(icone(q.image), ecouter(q.lu, q.phrase ? 'la phrase' : 'le mot'));
      cases.replaceChildren(...q.cases.map((_, k) => { const c = pris[k]; return c === undefined ? h('span.case-mot' + (q.phrase ? '.etiquette-mot' : ''), {}) : cube(q.cartes[c], c, { class: null, 'aria-label': `${q.cartes[c]} : reprendre`, disabled: occupe || juste[k], onclick: () => { pris[k] = undefined; window.Sons.jouer('prendre', .5); dessiner(); } }); }));
      cases.querySelectorAll('.cube').forEach((b) => { const k = [...cases.children].indexOf(b); if (juste[k]) b.classList.add('juste'); });
      tas.replaceChildren(...q.cartes.map((x, c) => (pris.includes(c) ? h('span.trou' + (q.phrase ? '.etiquette-mot' : ''), { 'aria-hidden': 'true' }, x) : cube(x, c, { disabled: occupe, onclick: () => poser(c) }))));
      L.dire(mot || (q.phrase ? 'Remets les mots dans l’ordre pour faire une phrase.' : `Écris « ${q.lu} ». Touche les lettres dans l’ordre.`));
    }
    function poser(c) {
      const q = Q[i]; let k = 0; while (pris[k] !== undefined) k++; if (k >= q.cases.length || occupe) return; pris[k] = c; window.Sons.jouer('poser', .6); if (q.cases.some((_, x) => pris[x] === undefined)) { dessiner(); return; }
      const ok = J.juger(q, q.cases.map((_, x) => q.cartes[pris[x]])); if (ok.every(Boolean)) { occupe = true; juste = ok; dessiner(q.phrase ? 'Oui, c’est la bonne phrase !' : `Bravo ! C’est bien « ${q.lu} ».`); window.Sons.jouer('juste'); L.plusTard(() => { i++; pris = []; juste = []; occupe = false; if (i === Q.length) { i = Q.length - 1; occupe = true; L.gagner(q.phrase ? 'Tu lis très bien !' : 'Tu écris très bien !', q.phrase ? 'Toutes les phrases sont dans le bon ordre.' : `Tu as écrit les ${Q.length} mots.`); } else dessiner(); }, 1700); return; }
      occupe = true; juste = ok; dessiner(q.phrase ? 'Presque ! Je garde les mots bien placés.' : 'Presque ! Je garde les lettres bien placées.'); window.Sons.jouer('prendre', .5); L.plusTard(() => { pris = pris.map((x, y) => (ok[y] ? x : undefined)); occupe = false; dessiner('Regarde encore les places vides.'); }, 1500);
    }
    L.Q = Q; L.poser = poser; L.ou = () => ({ i, pris, occupe }); dessiner();
  }

  /* --- Trois en ligne --- contre le chat. Premier à deux manches. */
  function ligne(L) {
    const f = L.f, chez = S.a(f, 'chat'), lui = { icone: 'chat-' + ((chez && f.chat.robe) || 'gris'), nom: chez ? f.noms.chat : 'Le chat du voisin' }; let g = Array(9).fill(null), score = [0, 0], manche = 0, tour = 'moi', occupe = false;
    const dessin = (qui) => icone(qui === 'moi' ? 'poule' : lui.icone), damier = h('div.damier', { role: 'group', 'aria-label': 'La grille' }), cote = (qui) => h('div.joueur.' + qui, {}, dessin(qui), h('b', {}, qui === 'moi' ? f.prenom || 'Toi' : lui.nom), h('span.manches', {})), moi = cote('moi'), autre = cote('lui'); L.plan.append(moi, damier, autre);
    const cases = Array.from({ length: 9 }, (_, i) => h('button.case-ligne', { type: 'button', onclick: () => jouer(i) })); damier.append(...cases);
    function maj(mot) {
      const l = J.gagnant(g); cases.forEach((c, i) => { const neuf = c.dataset.qui !== (g[i] || ''); if (neuf) { c.dataset.qui = g[i] || ''; c.replaceChildren(...(g[i] ? [dessin(g[i])] : [])); } c.disabled = Boolean(g[i]) || occupe || tour !== 'moi'; c.classList.toggle('gagne', Boolean(l && l.includes(i))); c.setAttribute('aria-label', `Case ${i + 1} : ${g[i] === 'moi' ? 'ta poule' : g[i] ? 'le chat' : 'libre'}`); });
      [moi, autre].forEach((j, k) => { j.classList.toggle('a-lui', !occupe && tour === (k ? 'lui' : 'moi')); j.lastChild.replaceChildren(...[0, 1].map((i) => h('i' + (i < score[k] ? '.oui' : ''), {}, trace('etoile')))); }); L.dire(mot || (tour === 'moi' ? 'À toi ! Aligne trois poules pour gagner.' : `${lui.nom} réfléchit…`));
    }
    function jouer(i) { if (occupe || g[i] || tour !== 'moi') return; g[i] = 'moi'; window.Sons.jouer('poser'); if (!bilan()) { tour = 'lui'; maj(); chat(); } }
    function chat() { L.plusTard(() => { const i = J.reponse(g, L.v); if (i === null) return; g[i] = 'lui'; window.Sons.jouer('poser', .6, .8); if (!bilan()) { tour = 'moi'; maj(); } }, calme() ? 500 : 1000); }
    function bilan() {
      const l = J.gagnant(g), plein = !J.libres(g).length; if (!l && !plein) return false; occupe = true; const qui = l && g[l[0]]; if (qui) score[qui === 'moi' ? 0 : 1]++; window.Sons.jouer(qui === 'moi' ? 'juste' : qui ? 'chat' : 'poser', .6);
      if (score[0] === 2) { maj('Trois poules alignées, tu as gagné !'); L.gagner('Tu as gagné !', `Deux manches pour toi, ${score[1] || 'aucune'} pour ${chez ? lui.nom : 'le chat du voisin'}. Bien joué !`); return true; }
      maj(qui === 'moi' ? 'Bravo, cette manche est pour toi ! Encore une.' : qui ? `${lui.nom} a aligné ses trois chats. On recommence !` : 'Match nul ! Personne n’a aligné trois images. On recommence !'); if (score[1] === 2 && qui === 'lui') score[1] = 1;      // le chat ne gagne jamais la partie : on joue jusqu'à ce que l'enfant réussisse
      L.plusTard(() => { g = Array(9).fill(null); manche++; tour = manche % 2 ? 'lui' : 'moi'; occupe = false; maj(); if (tour === 'lui') chat(); }, 2600); return true;
    }
    L.jouer = jouer; L.grille = () => ({ g, score, tour, occupe }); maj();
  }

  const jeu = (id, creer) => ({ ecran: (q) => table(q, id, creer), resume: (_, noms, f) => `${f.jeux[id]} partie${f.jeux[id] > 1 ? 's' : ''}` });
  window.Maison = { NOMS, OBJETS, couches, zones, etiquettes, JEUX: { memoire: jeu('memoire', memoire), puzzle: jeu('puzzle', puzzle), mots: jeu('mots', mots), ligne: jeu('ligne', ligne) } };
})();
