/* Le chien de berger : l'enfant le choisit, lui apprend trois choses, puis ramène les moutons avec lui. Un mouton la première fois, trois ensuite.
   Le doigt posé sur l'herbe montre où aller ; « Rassemble » laisse le chien faire tout seul. Calculs dans js/troupeau.js, chien 3D dans js/chien-donnees.js (outils/blender/jeu_chien3d.py). */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, T = window.Troupeau, G = window.Engins3D, { image2, sol, CAM } = window.Champs.PRES, { calme, borner, entre } = A;
  const { suite, bouger, grandir, tx, ty, tz } = G, C = 3.5, X0 = -11.5, K = C / 2.6, QUART = Math.PI / 2;
  const PIVOTS = { tete: [.33, 0, .60], queue: [-.33, 0, .50], av: [.23, .085, .36], ar: [-.23, .085, .36] }, TAILLE = 2.15, DEVANT = { x: -2.2, y: 1.2 };
  const PORTE = T.PORTAIL, ROBES = [['noir', 'Noir et blanc'], ['brun', 'Brun et blanc'], ['fauve', 'Fauve']];
  const LECONS = [
    { ordre: 'viens', dire: 'Appelle {chien}. Touche « Viens ».', bravo: 'Bravo ! {chien} vient quand tu l’appelles.' },
    { ordre: 'assis', dire: 'Demande à {chien} de s’asseoir.', bravo: '{chien} est assis. Il attend sagement.' },
    { ordre: 'balle', dire: 'Lance la balle : touche l’herbe, un peu plus loin.', bravo: '{chien} t’a rapporté la balle !' },
  ];

  /* Les morceaux du chien, placés selon ce qu'il fait. pose : 0 debout, 1 assis ; couche : 0 à 1. */
  function morceaux(robe, c, t) {
    const vif = calme() ? 0 : 1, court = borner(c.v / T_VITE, 0, 1), a = c.assis || 0, b = c.couche || 0, P = [], poser = (nom, M) => P.push({ engin: 'chien', piece: `${nom}_${robe}`, M });
    const amplitude = vif * (c.appui || 0) * (1 - a) * (1 - b);
    const haut = amplitude * .014 * Math.sin(c.pas * 2 * Math.PI) ** 2;
    const base = suite(bouger(c.x, c.y, haut * TAILLE), tz(c.a), grandir(TAILLE)), z = -.23 * b - .085 * a;
    /* Assis : le corps se relève autour des hanches. */
    const corps = suite(base, bouger(0, 0, z), bouger(...PIVOTS.ar.map((v, i) => (i === 1 ? 0 : v))), ty(-.62 * a), bouger(-PIVOTS.ar[0], 0, -PIVOTS.ar[2])); poser('corps', corps);
    const souffle = vif * .02 * Math.sin(t * 5), nez = c.baisse || 0; poser('tete', suite(corps, bouger(...PIVOTS.tete), ty(.52 * a + .15 * b + nez * .7 + souffle), tz(vif * (c.regard || 0))));
    poser('queue', suite(corps, bouger(...PIVOTS.queue), ty(-.62 * a * -.6 + .2 * court), tz(vif * (c.content > 0 ? .55 * Math.sin(t * 15) : .10 * Math.sin(t * 2.4)))));
    const pas = [0, .5].map(d => T.patte(c.pas + d, T.PAS_CHIEN / TAILLE, .055 + .035 * court, amplitude));
    for (const s of [-1, 1]) {
      const av = [PIVOTS.av[0], s * PIVOTS.av[1], PIVOTS.av[2]], ar = [PIVOTS.ar[0], s * PIVOTS.ar[1], PIVOTS.ar[2]];
      const piece = 'patte_' + robe;
      P.push({ engin: 'chien', piece, M: suite(corps, bouger(...av), ty(.62 * a - 1.25 * b)), allure: 2, haut, pas: pas[s > 0 ? 0 : 1] });
      P.push({ engin: 'chien', piece, M: suite(base, bouger(ar[0] + .10 * a, ar[1] + s * .02 * a, ar[2] + z - .02 * a), ty(-1.15 * a - 1.25 * b)), allure: 3, haut, pas: pas[s > 0 ? 1 : 0] });
    }
    return P;
  }
  const T_VITE = 5.4;
  /* Un mouton qui marche sur ses quatre pattes, ou qui broute. Sert aussi à l'enclos (js/construire.js). */
  function mouton(m, t) {
    const phase = m.pas + m.i * .31, amplitude = calme() ? 0 : m.appui || 0, haut = amplitude * .012 * Math.sin(phase * 2 * Math.PI) ** 2;
    const pas = T.patte(phase, T.PAS_MOUTON / 1.75, .066, amplitude), autre = T.patte(phase + .5, T.PAS_MOUTON / 1.75, .066, amplitude), broute = calme() ? 0 : (1 - amplitude) * .03 * (Math.sin(t * 1.3 + m.i * 2) - 1);
    return { engin: 'construire', piece: 'mouton', allure: 1, haut, pas, autre, broute, M: suite(bouger(m.x, m.y, haut * 1.75), tz(m.a), grandir(1.75)) };
  }

  function ecran(jeu) {
    const f = jeu.ferme, e = f.chien, saison = f.saison === 'ete' ? '' : '-' + f.saison, souris = matchMedia('(hover: hover) and (pointer: fine)').matches, dire = (x) => jeu.avecNoms(x);
    let vivant = true, trame = 0, temps = 0, dernier = 0, W = 0, Ht = 0, res = 1, secours = null, phase = e.robe ? (e.lecon < LECONS.length ? 'lecon' : 'garder') : 'choix', but = null, doigt = null, auto = false, arret = false, balle = null, dit = '', avis = '', ouvert = 1, veut = 1, arrivee = null, boude = 0;
    const c = { x: -7, y: 7.6, a: -.4, v: 0, pas: 0, assis: 0, couche: 0, veutAssis: false, content: 0, regard: 0, baisse: 0, attend: 1 };
    let troupe = phase === 'garder' ? preparer() : [];
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms), toile = h('canvas.couche.vehicules', { 'aria-hidden': 'true' }), effets = h('canvas.couche.effets', { 'aria-hidden': 'true' }), moteur = G.creer(toile, CAM, true), consigne = A.consigne();
    const lire = (ev) => { const r = decor.getBoundingClientRect(), s = sol((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height); return { x: s.x, y: s.y }; };
    const zone = h('button.zone.terrain.actif', { type: 'button', 'aria-label': 'Le pré. Les flèches envoient le chien.',
      onpointerdown: (ev) => { if (ev.button || doigt !== null) return; const p = lire(ev); if (phase === 'lecon') { if (LECONS[e.lecon].ordre === 'balle') lancer(p); return; } if (phase !== 'garder') return; doigt = ev.pointerId; envoyer(p); try { zone.setPointerCapture(doigt); } catch { /* pointeur déjà relâché */ } },
      onpointermove: (ev) => { if (ev.pointerId === doigt) envoyer(lire(ev)); }, onpointerup: lever, onpointercancel: lever, onlostpointercapture: lever });
    zone.addEventListener('keydown', (ev) => { const d = { ArrowRight: [1.6, 0], ArrowLeft: [-1.6, 0], ArrowUp: [0, 1.6], ArrowDown: [0, -1.6] }[ev.key]; if (phase === 'garder' && d) { ev.preventDefault(); envoyer({ x: (but || c).x + d[0], y: (but || c).y + d[1] }); } else if (phase === 'lecon' && LECONS[e.lecon].ordre === 'balle' && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); lancer({ x: -6, y: 6 }); } });
    const decor = h('div.decor', {}, image(`images/decors/4x3/enclos${saison}.webp`, 'Le pré des moutons, avec un enclos à droite'), zone, toile, effets);
    const ordres = { viens: ordre('viens', 'Viens', 'son', venir), assis: ordre('assis', 'Assis', 'ok', asseoir), attends: ordre('attends', 'Attends', 'pause', attendre), rassemble: ordre('rassemble', 'Rassemble', 'suite', rassembler) };
    const plateau = h('div.plateau', { role: 'group', 'aria-label': 'Ce que tu demandes au chien' }, Object.values(ordres)), el = h('section.ecran.scene.atelier.aux-champs.construire', {}, decor, h('header.haut', {}, jeu.retour, consigne), plateau);
    function ordre(id, nom, ic, fn) { return h('button.pastille.piece', { type: 'button', onclick: () => { avis = ''; fn(); maj(); } }, trace(ic), h('span', {}, nom)); }

    function preparer() { const L = T.troupeau(e.n); if (e.t && e.t.length === L.length) L.forEach((m, i) => { [m.x, m.y] = e.t[i]; m.dedans = Boolean(e.t[i][2]); }); return L; }
    function garder() { if (phase === 'garder' && !e.fini) e.t = troupe.map((m) => [Math.round(m.x * 100) / 100, Math.round(m.y * 100) / 100, m.dedans ? 1 : 0]); jeu.enregistrer(); }

    /* --- Ce que l'enfant demande --- */
    const aboyer = (v = .5) => window.Sons.jouer('chien', v, entre(.95, 1.08));
    function venir() { arret = auto = false; c.veutAssis = false; but = { ...DEVANT }; aboyer(.4); arrivee = () => { c.a = -QUART; c.content = 2.5; if (phase === 'lecon' && LECONS[e.lecon].ordre === 'viens') appris(); }; }
    function asseoir() { arret = true; auto = false; but = null; c.veutAssis = true; c.content = 1.5; if (phase === 'lecon' && LECONS[e.lecon].ordre === 'assis') plusTard(appris, 900); }
    function attendre() { arret = true; auto = false; but = null; c.veutAssis = false; }
    function rassembler() { auto = !auto; arret = false; c.veutAssis = false; if (auto) aboyer(); }
    function envoyer(p) { auto = arret = false; c.veutAssis = false; but = T.limiter(p); arrivee = null; avis = ''; if (dit !== 'route') maj(); }
    function lever(ev) { if (ev.pointerId === doigt) doigt = null; }
    function lancer(p) { if (balle) return; const q = T.limiter(p); balle = { x: DEVANT.x, y: DEVANT.y - .3, x0: DEVANT.x, y0: DEVANT.y - .3, x1: q.x, y1: q.y, t: 0, etat: 'vol' }; c.veutAssis = false; arret = false; window.Sons.jouer('prendre', .6); maj(); }
    function appris() { const l = LECONS[e.lecon]; e.lecon++; c.content = 3; window.Sons.jouer('juste'); avis = dire(l.bravo); phase = 'pause'; garder(); maj(); plusTard(() => { avis = ''; c.veutAssis = false; phase = e.lecon < LECONS.length ? 'lecon' : 'garder'; if (phase === 'garder') troupe = preparer(); maj(); }, 2600); }
    function choisir() {
      const v = A.choix(el, 'Quel chien veux-tu pour garder les moutons ?', ROBES.map(([id, nom]) => ({ id, nom, icone: 'chien-' + id })), (id) => { e.robe = id; phase = 'lecon'; garder(); aboyer(.6); maj(); if (!f.connus.includes('chien')) window.Noms.nommer(el, 'chien', jeu, () => { dit = ''; maj(); }); });
      v.querySelector('.decouverte').append(h('div.rangee.fin', {}, h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('lieux') }, icone('l-moulin'), 'Plus tard')));
    }

    const phrase = () => {
      if (avis) return avis; if (phase === 'choix') return 'Choisis ton chien de berger.'; if (phase === 'lecon') return balle ? dire('Regarde {chien} courir !') : dire(LECONS[e.lecon].dire); if (e.fini || phase === 'fini') return 'Tous les moutons sont rentrés !';
      const n = troupe.length - T.rentres(troupe); if (auto) return dire('{chien} rassemble les moutons tout seul. Regarde !'); if (arret) return dire('{chien} attend. Les moutons se calment.');
      return n < troupe.length ? `Encore ${n} mouton${n > 1 ? 's' : ''} à rentrer.` : dire(`${souris ? 'Garde le clic' : 'Garde le doigt'} sur l’herbe : {chien} y va. Pousse ${n > 1 ? 'les moutons' : 'le mouton'} vers l’enclos.`);
    };
    function maj() {
      const l = phase === 'lecon' ? LECONS[e.lecon].ordre : null; plateau.hidden = !['lecon', 'garder'].includes(phase) || e.fini;
      for (const [id, b] of Object.entries(ordres)) { b.hidden = phase === 'lecon' ? id !== l : id === 'assis'; b.classList.toggle('brille', id === l && f.aide !== 'expert'); }
      ordres.rassemble.setAttribute('aria-pressed', String(auto)); ordres.attends.setAttribute('aria-pressed', String(arret && !c.veutAssis)); const x = phrase(); if (x !== dit) { dit = x; consigne.dire(x); }
    }

    /* --- La vie du pré --- */
    function vivre(dt) {
      c.content = Math.max(0, c.content - dt); c.attend -= dt; if (c.attend < 0) { c.attend = entre(1, 3.4); c.vise = entre(-.5, .5); c.flaire = Math.random() < .3 && !c.veutAssis ? 1 : 0; }
      if (balle) {
        if (balle.etat === 'vol') { balle.t = Math.min(1, balle.t + dt * (calme() ? 4 : 1.2)); balle.x = balle.x0 + (balle.x1 - balle.x0) * balle.t; balle.y = balle.y0 + (balle.y1 - balle.y0) * balle.t; if (balle.t > .25) but = { x: balle.x1, y: balle.y1 }; if (balle.t === 1) { balle.etat = 'sol'; window.Sons.jouer('poser', .5); } }
        else if (balle.etat === 'sol' && Math.hypot(c.x - balle.x, c.y - balle.y) < .8) { balle.etat = 'gueule'; but = { ...DEVANT }; window.Sons.jouer('prendre', .5); }
        else if (balle.etat === 'gueule' && Math.hypot(c.x - DEVANT.x, c.y - DEVANT.y) < .4) { balle = null; but = null; c.a = -QUART; appris(); }
      }
      if (phase === 'garder' && auto) but = T.idee(troupe, c); if (arret || (phase === 'garder' && doigt === null && !auto && !arrivee && but && Math.hypot(but.x - c.x, but.y - c.y) < .3)) but = null;
      const la = T.courir(c, but, dt * (calme() ? 1.4 : 1)); if (la && but && arrivee) { const g = arrivee; arrivee = null; but = null; g(); }
      const vers = (k, v, r) => { c[k] += borner(v - c[k], -dt * r, dt * r); }, repos = !but && c.v < .1; vers('assis', c.veutAssis && repos ? 1 : 0, 3.2); vers('couche', arret && !c.veutAssis && repos ? 1 : 0, 2.6); vers('regard', repos ? c.vise || 0 : 0, 1.4); vers('baisse', repos && c.flaire && !c.assis && !c.couche ? 1 : c.v > 1 ? .15 : 0, 2);
      if (phase === 'garder' || phase === 'fini') {
        const avant = T.rentres(troupe); T.avancer(troupe, { ...c, calme: arret || phase === 'fini' }, dt); const n = T.rentres(troupe);
        if (n > avant) { window.Sons.jouer('mouton', .6); garder(); maj(); if (n === troupe.length) rentrer(); } else if (phase === 'garder' && troupe.some((m) => m.v > 2) && (boude -= dt) < 0) { boude = entre(4, 8); window.Sons.jouer('mouton', .35, entre(.9, 1.15)); }
      }
      ouvert += borner(veut - ouvert, -dt * 1.4, dt * 1.4);
    }
    function rentrer() {
      phase = 'fini'; auto = false; arret = false; but = { x: .6, y: 3.2 }; c.content = 9; veut = 0; e.t = null; if (S.finirConstruction(f, 'chien')) jeu.enregistrer(); window.Sons.jouer('reussite'); maj(); plusTard(() => { c.veutAssis = true; aboyer(); }, 1500); plusTard(decouverte, 2800);
    }
    const decouverte = () => window.Decouvertes.montrer(el, 'chien', f.decouvertes.chien, () => { S.solder(f, 'chien'); jeu.enregistrer(); bilan(); }, f.dues.chien || 0);
    const bilan = () => A.annonce(el, 'chien-' + e.robe, 'Quel bon berger !', dire(troupe.length > 1 ? 'Les trois moutons sont rentrés. {chien} est fier de toi.' : 'Le mouton est rentré. La prochaine fois, il y en aura trois.'), [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), bouton('Encore', 'jouer', () => { S.nouvelleConstruction(f, 'chien'); jeu.enregistrer(); jeu.rejouer(); }, '.premier')]);

    /* --- Dessin --- */
    const barrieres = []; for (const c0 of [4, 5]) barrieres.push([c0, 0, 0], [c0, 3, 0]); for (const r of [0, 1, 2]) barrieres.push([6, r, 1]); barrieres.push([4, 0, 1], [4, 2, 1]);
    const clos = (q) => suite(bouger(X0 + q[0] * C, q[1] * C), tz(q[2] ? QUART : 0), grandir(K)), porte = clos([4, 1, 1]);
    function liste(t) {
      const P = barrieres.map((q) => ({ engin: 'construire', piece: 'barriere', M: clos(q) })); P.push({ engin: 'construire', piece: 'portail', M: porte }, { engin: 'construire', piece: 'vantail', M: suite(porte, tz(-ouvert * 1.75 * -1)) }, { engin: 'construire', piece: 'abreuvoir', M: suite(bouger(7.4, 1.5), grandir(1.2)) });
      for (const m of troupe) {
        P.push(mouton(m, t));
      }
      if (e.robe) P.push(...morceaux(e.robe, c, t));
      if (balle) { const v = balle.etat === 'vol' ? 3.4 * Math.sin(Math.PI * balle.t) : 0, g = balle.etat === 'gueule', u = .66 * TAILLE; P.push({ engin: 'chien', piece: 'balle', M: suite(g ? bouger(c.x + Math.cos(c.a) * u, c.y + Math.sin(c.a) * u, .48 * TAILLE) : bouger(balle.x, balle.y, v), grandir(1.9)) }); }
      return P;
    }
    function plat(k) { const rond = (x, y, r, q) => { const p = image2(x, y, .8); k.fillStyle = q; k.beginPath(); k.ellipse(p.x * W, p.y * Ht, p.m * W * r, p.m * W * r * .7, 0, 0, 7); k.fill(); }; k.strokeStyle = '#a87545'; k.lineWidth = W * .006; for (const [a, b, v] of barrieres) { const p = image2(X0 + a * C, b * C, .8), q = image2(X0 + (a + !v) * C, (b + v) * C, .8); k.beginPath(); k.moveTo(p.x * W, p.y * Ht); k.lineTo(q.x * W, q.y * Ht); k.stroke(); } for (const m of troupe) rond(m.x, m.y, .9, '#efe9da'); if (e.robe) rond(c.x, c.y, .7, { noir: '#222', brun: '#6b3b1d', fauve: '#c08a45' }[e.robe]); if (balle) rond(balle.x, balle.y, .25, '#d5381e'); }
    function dessiner() {
      const perdu = !moteur || moteur.perdu; if (perdu && !secours) { secours = h('canvas.couche.vehicules', { 'aria-hidden': 'true', width: toile.width, height: toile.height }); toile.after(secours); }
      if (secours) { secours.style.display = perdu ? '' : 'none'; if (perdu) { const k = secours.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, secours.width, secours.height); k.setTransform(res, 0, 0, res, 0, 0); plat(k); } } if (!perdu) moteur.dessiner(liste(temps));
      const k = effets.getContext('2d'); k.setTransform(res, 0, 0, res, 0, 0); k.clearRect(0, 0, W, Ht); if (phase !== 'garder' || f.aide === 'expert') return;
      /* Le but : l'entrée de l'enclos s'éclaire. Sous le doigt, un rond montre où le chien va. */
      const suivre = (L, ferme) => { k.beginPath(); L.forEach(([x, y], i) => { const q = image2(x, y, .05); k[i ? 'lineTo' : 'moveTo'](q.x * W, q.y * Ht); }); if (ferme) k.closePath(); };
      k.lineJoin = k.lineCap = 'round';
      for (let i = 0; i < 3; i++) {      // trois flèches couchées dans l'herbe, qui s'allument l'une après l'autre vers l'intérieur
        const x = 1.5 + i * 1.25, y = PORTE.y, v = calme() ? .85 : .30 + .65 * Math.max(0, Math.sin(temps * 3.4 - i * 1.1));
        suivre([[x, y - .95], [x + .62, y - .95], [x + 1.3, y], [x + .62, y + .95], [x, y + .95], [x + .68, y]], true); k.globalAlpha = v * .92; k.fillStyle = '#ffe27a'; k.fill(); k.lineWidth = Math.max(1.5, W * .0018); k.strokeStyle = 'rgba(120, 84, 10, .75)'; k.stroke();
      }
      k.lineWidth = Math.max(3, W * .004); k.strokeStyle = '#ffd02e';
      if (but && !auto) { const q = image2(but.x, but.y, .05); k.globalAlpha = .9; k.beginPath(); k.ellipse(q.x * W, q.y * Ht, q.m * W * .55, q.m * W * .38, 0, 0, 7); k.stroke(); } k.globalAlpha = 1;
    }
    function boucle(t) { if (!vivant) return; const dt = Math.min(.05, (t - (dernier || t)) / 1000); dernier = t; temps += dt; vivre(dt); dessiner(); trame = requestAnimationFrame(boucle); }
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; Ht = decor.clientHeight; res = Math.min(2, (devicePixelRatio || 1) * 1.5); for (const v of [toile, effets, secours]) if (v) { v.width = W * res; v.height = Ht * res; } });
    observateur.observe(decor); trame = requestAnimationFrame(boucle);
    if (e.fini) { phase = 'fini'; troupe.length || (troupe = preparer()); troupe.forEach((m) => { m.dedans = true; m.x = 6 + m.i; m.y = 3 + m.i * 2; }); ouvert = veut = 0; plusTard(() => (Object.hasOwn(f.dues, 'chien') ? decouverte() : bilan()), 600); } else if (phase === 'choix') plusTard(choisir, 0);
    maj(); el.quitter = () => { vivant = false; if (moteur) moteur.fermer(); cancelAnimationFrame(trame); observateur.disconnect(); if (phase === 'garder') garder(); }; el.essai = { c, e, get troupe() { return troupe; }, get phase() { return phase; }, rassembler };
    return el;
  }

  window.Chien = { ecran, mouton, resume: (_, noms, f) => (!f.chien.robe ? 'Choisir ton chien' : f.chien.lecon < LECONS.length ? `Apprendre avec ${noms.chien}` : `Rentrer les moutons avec ${noms.chien}`) };
})();
