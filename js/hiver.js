/* L'hiver : laver les engins dans la cour, et ranger les graines dans leurs sachets.
   Positions en fraction du décor 4:3, données par outils/blender/jeu_hiver.py. */
(function () {
  'use strict';
  const { h, image, icone, bouton, ecouter } = window.Interface;
  const { calme, entre, place } = window.Atelier;
  const S = window.Sauvegarde, IMG = 'images/hiver/', M = window.Morceaux.hiver;

  /* La fin est la même partout : une découverte, puis un message court. Le panier et la découverte due sont déjà enregistrés avec le travail (Sauvegarde.gagner).
     Rien ne se resalit tout seul : c'est l'enfant qui choisit de recommencer. */
  function conclure(jeu, e, lieu, merci, encore) {
    const f = jeu.ferme, fin = { mot: null };
    const merciBien = () => {
      e.querySelector('.consigne').remove();
      fin.mot = window.Atelier.repos(jeu, lieu, e, merci, bouton('Encore', 'jouer', () => { encore(); jeu.enregistrer(); jeu.rejouer(); }));
      jeu.retour.focus({ preventScroll: true });
    };
    if (f.dues[lieu]) window.Decouvertes.montrer(e, lieu, f.decouvertes[lieu], () => { S.solder(f, lieu); jeu.enregistrer(); merciBien(); }, f.dues[lieu]);
    else merciBien();
    return fin;
  }

  /* --- Laver les engins --- */
  const NOMS = ['le tracteur', 'la moissonneuse'];
  const resumeEngins = (p) => (p.enginsFinis || p.propres.every(Boolean) ? 'Les engins brillent' : 'Des engins à laver');

  function ecranEngins(jeu) {
    const f = jeu.ferme;
    const p = f.hiver;
    let vivant = true, occupe = false, trame = 0, fin = null;
    const noter = () => { if (!p.enginsFinis && p.propres.every(Boolean)) { p.enginsFinis = true; S.gagner(f, 'champs'); } jeu.enregistrer(); };
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);
    const effets = h('canvas.couche.effets', { 'aria-hidden': 'true' });
    const decor = h('div.decor', {}, image('images/decors/4x3/lavage.webp', 'Un tracteur et une moissonneuse devant le hangar, dans la neige.'));
    const bleu = S.a(f, 'tracteur-bleu'); if (bleu) decor.append(window.Recompenses.couche('tracteur-cour', window.MorceauxRecompenses['tracteur-cour'].pos));
    const consigne = window.Atelier.consigne(), e = h('section.ecran.scene.atelier', {}, decor, h('header.haut', {}, jeu.retour, consigne));
    const main = window.Atelier.main(decor, f.avatar, .17), BROSSE = { pose: 'poing', objet: window.Atelier.TENUS.brosse(.11) }, POSE = [.44, .68, .10, .10];
    const brosse = image('images/icones/brosse.png'); brosse.className = 'morceau pose visible'; Object.assign(brosse.style, place(POSE)); decor.append(brosse);
    const prises = window.Atelier.prises({ decor, main, pris: () => { window.Sons.jouer('prendre'); afficher(); },
      objets: { brosse: { nom: 'La brosse', zone: POSE, image: brosse, ici: [POSE[0] + POSE[2] / 2, POSE[1] + POSE[3] * .45], tenu: BROSSE, permis: () => !occupe } } });

    const bulles = [], touches = []; let repos = 0;
    const engins = NOMS.map((nom, i) => {
      if (p.propres[i]) return null;
      const m = M['sale' + i], o = window.Atelier.frotter({
        decor, main, libelle: `Laver ${nom}`, src: `${IMG}sale${i}${bleu && !i ? '-bleu' : ''}.webp`, pos: m.pos, cases: m.cases, colonnes: S.FROTTE[0], fait: S.deplier(p.boue[i], S.FROTTE[0] * S.FROTTE[1]), rayon: .045,
        outil: BROSSE, tenu: () => !occupe && prises.tenu === 'brosse', permis: () => { if (occupe) return false; if (prises.tenu) return true; main.vite(); return false; }, trait: (x, y, long) => mousser(x, y, long, i),
        garder: () => { if (!p.propres[i]) p.boue[i] = S.plier(o.fait); jeu.enregistrer(); },
        fini: () => { p.propres[i] = true; p.boue[i] = ''; noter(); if (p.enginsFinis) { occupe = true; prises.ranger(); plusTard(finir, 1900); } afficher(); } });
      o.zone.classList.add('actif'); decor.append(o.toile, o.zone);
      return o;
    });
    decor.append(effets);
    const lueurs = window.Atelier.lueurs(decor); lueurs.lier(prises.zones);
    engins.forEach((o, i) => o && lueurs.tracer('engin' + i, M['sale' + i].bord));
    lueurs.tracer('brosse', window.Atelier.bordOvale(POSE[0] + POSE[2] / 2, POSE[1] + POSE[3] / 2, .066, .056));
    function mousser(x, y, long, i) {
      if (!touches[i]) { touches[i] = true; lueurs.montrer('engin' + i, false); }
      clearTimeout(repos); repos = plusTard(() => { touches.fill(false); afficher(); }, 2500);      // la brosse s'arrête : le contour revient
      if (calme() || long < .003) return;
      for (let n = 0; n < 2; n++) bulles.push({ x: x + entre(-.03, .03), y: y + entre(-.03, .03), l: entre(.004, .011), t: entre(.6, 1.1), v: entre(-.03, .02) });
      if (bulles.length > 130) bulles.splice(0, bulles.length - 130);
    }
    function afficher() {
      const i = p.propres.indexOf(false);
      if (main.occupee) { lueurs.eteindre(); main.apres(afficher); return; }
      const tenu = prises.tenu === 'brosse';
      engins.forEach((o, n) => o && lueurs.montrer('engin' + n, tenu && !p.propres[n] && !touches[n])); lueurs.montrer('brosse', !tenu && i >= 0 && !occupe);
      consigne.dire(i < 0 ? 'Quel beau travail ! Tout brille.' : !tenu ? 'Les engins sont pleins de boue. Prends la brosse.' : p.propres.some(Boolean) ? `Bravo ! Lave aussi ${NOMS[i]}.` : 'Frotte la boue avec la brosse pour laver les engins.');
      if (i < 0) { main.montrer(null); return; }
      if (!tenu) { main.montrer(prises.exemple('brosse')); return; }
      const [x, y, l, k] = M['sale' + i].pos;
      main.montrer([[.25, .45, 300], [.7, .45, 700], [.7, .65, 250], [.25, .65, 700]].map(([a, b, duree]) => ({ x: x + l * a, y: y + k * b, bout: true, ...BROSSE, duree })));
    }
    const finir = () => { fin = conclure(jeu, e, 'champs', 'Bravo ! Les engins brillent.', () => Object.assign(p, { boue: ['', ''], propres: [false, false], enginsFinis: false })); };

    let W = 0, H = 0, avant = 0, propre = true;
    const observateur = new ResizeObserver(() => { W = effets.width = decor.clientWidth; H = effets.height = decor.clientHeight; });
    observateur.observe(decor);
    function boucle(t) {
      if (!vivant) return;
      trame = requestAnimationFrame(boucle);
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t;
      if (!bulles.length && propre) return;
      const c = effets.getContext('2d'); c.clearRect(0, 0, W, H); propre = !bulles.length;
      for (let n = bulles.length; n--;) {
        const b = bulles[n]; b.t -= dt; b.y += b.v * dt; if (b.t <= 0) { bulles.splice(n, 1); continue; }
        const r = b.l * W; c.globalAlpha = Math.min(1, b.t * 2.5); c.fillStyle = 'rgba(244,250,255,.72)'; c.strokeStyle = 'rgba(150,190,220,.8)'; c.lineWidth = Math.max(1, r * .12);
        c.beginPath(); c.arc(b.x * W, b.y * H, r, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc((b.x - b.l * .35) * W, b.y * H - r * .35, r * .22, 0, 7); c.fill(); c.globalAlpha = 1;
      }
    }
    trame = requestAnimationFrame(boucle);
    afficher();
    if (p.propres.every(Boolean)) { occupe = true; brosse.classList.remove('visible'); noter(); if (f.dues.champs) plusTard(finir, 600); else finir(); }
    e.quitter = () => { vivant = false; cancelAnimationFrame(trame); observateur.disconnect(); main.quitter(); if (fin && fin.mot) fin.mot.quitter(); };
    return e;
  }

  /* --- Ranger les graines --- */
  const PLANTES = { tomate: 'tomates', mais: 'maïs', carotte: 'carottes', citrouille: 'citrouilles', salade: 'salades' };
  /* Une petite devinette par graine : la forme que l'on voit, puis la plante. */
  const INDICES = {
    citrouille: 'Grandes, blanches et plates : on les trouve en creusant un gros légume orange.', mais: 'Jaunes et brillants : ces grains poussent serrés sur un épi.', carotte: 'Toutes petites et rayées : la plante grandit sous la terre, orange et croquante.',
    salade: 'Noires, fines et pointues : il en sortira de grandes feuilles vertes.', tomate: 'Petites, rondes et un peu poilues : on les voit en coupant un fruit rouge et juteux.',
  };
  const REPONSES = { citrouille: 'Oui ! Ce sont des graines de citrouille.', mais: 'Oui ! Ce sont des grains de maïs.', carotte: 'Oui ! Ce sont des graines de carotte.', salade: 'Oui ! Ce sont des graines de salade.', tomate: 'Oui ! Ce sont des graines de tomate.' };
  const resumeGraines = (p) => { const n = p.sachets.filter((v) => !v).length; return p.grainesFinies || !n ? 'Les graines sont rangées' : 'Des graines à ranger'; };

  function ecranGraines(jeu) {
    const f = jeu.ferme;
    const p = f.hiver, P = M.points, BOLS = Object.keys(P).filter((k) => k.startsWith('bol-')).map((k) => k.slice(4));
    let vivant = true, prise = null, tient = null, occupe = false, message = '', fini = null;
    const noter = () => { if (!p.grainesFinies && p.sachets.every(Boolean)) { p.grainesFinies = true; S.gagner(f, 'potager'); } jeu.enregistrer(); };
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);
    const range = (g) => p.sachets[S.GRAINES.indexOf(g)], [, , SL, SK] = M.sachet;
    const TAILLE = .075, tenue = (g) => ({ src: `${IMG}poignee-${g}.webp`, l: TAILLE, ax: .5, ay: .3 });
    const dessin = (g) => (g === 'mais' ? image('images/potager/r-mais.webp') : icone(g));

    const vides = {}, bols = {}, sachets = {};
    const decor = h('div.decor', {}, image('images/decors/4x3/graines.webp', 'Cinq bols de graines et cinq sachets de papier sur une table en bois, devant une fenêtre enneigée.'));
    for (const g of BOLS) {
      const im = vides[g] = image(`${IMG}vide-${g}.webp`), [x, y] = P['bol-' + g]; im.className = 'morceau'; Object.assign(im.style, place(M['vide-' + g].pos));
      bols[g] = h('button.zone.graine', { type: 'button', 'aria-label': `Un bol de graines. ${INDICES[g]}`, style: { ...place([x - .08, y - .085, .16, .17]), zIndex: 900 },
        onpointerdown: (ev) => { if (occupe || range(g) || !ev.isPrimary || ev.button || main.occupee) return; choisir(g); const [a, b] = ou(ev); tient = { g, a, b, bouge: false }; try { bols[g].setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } },
        onpointermove: (ev) => { if (!tient || !ev.isPrimary) return; const [a, b] = ou(ev); if (!tient.bouge && Math.hypot(a - tient.a, b - tient.b) < .015) return; tient.bouge = true; main.suivre({ x: a, y: b, pose: 'pince', objet: tenue(g) }); },
        onpointerup: (ev) => lacher(ev), onpointercancel: () => { tient = null; main.lacher(); },
        onclick: (ev) => { if (!ev.detail && !occupe && !range(g)) choisir(g); } });
      decor.append(im, bols[g]);
    }
    for (const s of S.GRAINES) {
      const [x, y] = P['sachet-' + s], pos = [x - SL / 2, y - SK / 2, SL, SK];
      sachets[s] = h('button.zone.sachet', { type: 'button', 'aria-label': `Sachet de ${PLANTES[s]}`, style: { ...place(pos), zIndex: 890 }, onclick: () => { if (!occupe && !main.occupee) verser(s); } },
        f.aide === 'apprenti' ? h('span.vraie-graine', {}, image(`${IMG}loupe-${s}.webp`)) : null, dessin(s), h('b', {}, PLANTES[s][0].toUpperCase() + PLANTES[s].slice(1)));
      decor.append(sachets[s]);
    }
    /* La loupe : les graines choisies, vues de tout près, et la devinette à côté. */
    const verre = h('img', { alt: '' }), indice = h('p', {}), loupe = h('div.loupe-graines', { hidden: '' }, verre, indice);
    const verre2 = h('img', { alt: '' }), surBol = h('div.loupe-bol', { hidden: '' }, verre2); decor.append(surBol);      // sur un téléphone, la loupe se pose sur le bol
    const petit = matchMedia('(max-height: 599px), (max-width: 899px)');
    const consigne = window.Atelier.consigne(), e = h('section.ecran.scene.atelier', {}, decor, h('header.haut', {}, jeu.retour, consigne), loupe);
    const main = window.Atelier.main(decor, f.avatar, .16), lueurs = window.Atelier.lueurs(decor);
    for (const g of BOLS) lueurs.tracer('bol-' + g, window.Atelier.bordOvale(...P['bol-' + g], .078, .078));
    for (const s of S.GRAINES) { const [x, y] = P['sachet-' + s], a = SL / 2 + .004, b = SK / 2 + .005; lueurs.tracer('sachet-' + s, window.Atelier.bordPoints([[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]])); }
    const ou = (ev) => { const d = decor.getBoundingClientRect(); return [(ev.clientX - d.left) / d.width, (ev.clientY - d.top) / d.height]; };

    function choisir(g) { prise = g; message = ''; afficher(); }
    function lacher(ev) {
      if (!tient) return;
      const { bouge } = tient; tient = null;
      if (!bouge) return;
      const [a, b] = ou(ev), s = S.GRAINES.find((x) => Math.abs(a - P['sachet-' + x][0]) < SL * .55 && Math.abs(b - P['sachet-' + x][1]) < SK * .7);
      if (s) verser(s, true); else main.lacher();
    }
    /* Mauvais sachet : la poignée revient dans son bol, et l'indice aide à reconnaître la graine. */
    function verser(s, enMain) {
      if (range(s)) { if (enMain) main.lacher(); message = 'Ce sachet est déjà rempli.'; afficher(); return; }
      if (!prise) { message = 'Choisis d’abord un bol de graines.'; afficher(); return; }
      const g = prise, bon = g === s, [bx, by] = P['bol-' + g], [sx, sy] = P['sachet-' + s], but = { x: sx, y: sy - .06 };
      const debut = enMain ? [] : [{ x: bx, y: by, pose: 'pince', objet: null, duree: 380 }, { x: bx, y: by - .05, objet: tenue(g), duree: 220 }];
      main.montrer(null); occupe = true;
      const fin = bon
        ? [{ ...but, objet: tenue(g), duree: enMain ? 160 : 600 }, { pose: 'ouverte', objet: null, duree: 260, fait: () => { p.sachets[S.GRAINES.indexOf(g)] = true; prise = null; occupe = false; noter(); if (p.sachets.every(Boolean)) { occupe = true; plusTard(finir, 1700); } message = p.sachets.every(Boolean) ? 'Toutes les graines sont bien rangées !' : REPONSES[g]; afficher(); } }, { y: but.y - .06, duree: 200 }]
        : [{ ...but, objet: tenue(g), duree: enMain ? 160 : 600 }, { x: bx, y: by - .04, objet: tenue(g), duree: 620, fait: () => { message = 'Pas ce sachet. Regarde bien les graines, et relis la devinette.'; occupe = false; afficher(); } }, { objet: null, duree: 160 }];
      if (enMain) main.lacher(fin); else main.faire([...debut, ...fin]);
    }
    function afficher() {
      for (const g of BOLS) { vides[g].classList.toggle('visible', range(g)); lueurs.montrer('bol-' + g, !range(g) && !prise && !occupe); bols[g].classList.toggle('choisie', prise === g); }
      for (const s of S.GRAINES) { sachets[s].classList.toggle('plein', range(s)); lueurs.montrer('sachet-' + s, Boolean(prise) && !range(s) && !occupe); sachets[s].setAttribute('aria-label', `Sachet de ${PLANTES[s]}${range(s) ? ', rempli' : ''}`); }
      loupe.hidden = surBol.hidden = !prise; if (prise) { const a = `${IMG}loupe-${prise}.webp`, [x, y] = P['bol-' + prise]; if (!verre.src.endsWith(a)) verre.src = verre2.src = a; surBol.style.left = `${x * 100}%`; surBol.style.top = `${y * 100}%`; verre.alt = 'Les graines vues de près'; indice.textContent = INDICES[prise]; }
      const quoi = prise ? `${INDICES[prise]} Quel est le bon sachet ?` : '';
      consigne.dire(message || (prise ? (petit.matches ? quoi : 'Regarde les graines de près. Quel est le bon sachet ?') : f.aide === 'apprenti' ? 'Touche un bol, puis cherche le sachet qui montre les mêmes graines.' : 'Touche un bol pour regarder ses graines de près.'), message ? '' : quoi);
      const g = prise || BOLS.find((x) => !range(x));
      if (!g || occupe) { main.montrer(null); return; }
      const [x, y] = P['bol-' + g];      // la main montre le geste, sans donner la réponse
      main.montrer([{ x, y, pose: 'pince', objet: null, duree: 400 }, { x, y: y - .05, objet: tenue(g), duree: 300 }, { x: .5, y: .56, objet: tenue(g), duree: 900 }]);
    }
    const finir = () => { fini = conclure(jeu, e, 'potager', 'Bravo ! Les graines sont bien rangées.', () => Object.assign(p, { sachets: S.GRAINES.map(() => false), grainesFinies: false })); };
    afficher();
    if (p.sachets.every(Boolean)) { occupe = true; noter(); if (f.dues.potager) plusTard(finir, 600); else finir(); }
    e.quitter = () => { vivant = false; main.quitter(); if (fini && fini.mot) fini.mot.quitter(); };
    return e;
  }

  window.Hiver = { champs: { ecran: ecranEngins, resume: resumeEngins }, potager: { ecran: ecranGraines, resume: resumeGraines } };
})();
