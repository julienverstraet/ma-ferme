/* La cour de la grange : lever une botte avec la fourche du tracteur et la poser sur une estrade. Trois bottes rangées finissent le travail.
   Les calculs sont dans js/fourche.js, la conduite est celle des champs et des livraisons. La partie est gardée dans f.cour, botte sur la fourche comprise. */
(function () {
  'use strict';
  const { h, trace, icone, bouton } = window.Interface;
  const A = window.Atelier, { calme, borner } = A, { image2, sol, CAM } = window.Champs, C = window.Conduite, F = window.Fourche, G = window.Engins3D, S = window.Sauvegarde;
  const BORDS = { x0: -17, x1: 15, y0: -3, y1: 13.5 }, ZOOM = 1.9;
  const AVIS = {
    botte: 'La botte est trop près. Recule un peu.', rangee: 'Il y a déjà une botte ici.', bord: 'Tu es au bord de la cour. Recule un peu.', grange: 'Attention, la grange est juste devant !', puits: 'Attention au puits !', estrade: 'L’estrade est trop près. Recule un peu.',
    lever: 'La fourche est trop basse. Lève-la un peu.', baisser: 'La fourche est trop haute. Baisse-la.', face: 'Recule, puis reviens bien en face de la botte.', milieu: 'Avance encore : la botte doit être au milieu.', recule: 'Recule un peu avant de baisser.', dessous: null,
  };

  function ecran(jeu) {
    const f = jeu.ferme, e = S.lireCour(f), saison = f.saison === 'ete' ? '' : '-' + f.saison, souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let vivant = true, arriere = false, doigt = null, cible = null, levier = 0, arrive = false, zoom = false, avis = null, avisFin = 0, compris = e.charge || e.n > 0, trame = 0, temps = 0, dernier = 0, panneau = null, sale = false, dit = '', secours = null, W = 0, H = 0, r = 1;
    const fleches = new Set(), poussieres = [], plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);
    const vehicules = h('canvas.couche.vehicules', { 'aria-hidden': 'true' }), effets = h('canvas.couche.effets', { 'aria-hidden': 'true' });
    const zone = h('button.zone.terrain.actif', { type: 'button', 'aria-label': 'La cour. Flèche du haut pour avancer, du bas pour reculer, gauche et droite pour tourner, plus et moins pour la fourche.', onpointerdown: debut, onpointermove: suivre, onpointerup: fin, onpointercancel: fin, onlostpointercapture: fin });
    const decor = h('div.decor', {}, window.Interface.image(`images/decors/4x3/cour${saison}.webp`, 'La cour de la ferme : une grange rouge, trois estrades en bois et un puits'), zone, vehicules, effets);
    const consigne = A.consigne(), moteur = G.creer(vehicules, CAM);
    const loupe = h('button.pastille.loupe', { type: 'button', 'aria-pressed': 'false', onclick: () => { zoom = !zoom; loupe.setAttribute('aria-pressed', String(zoom)); cadrer(true); } }, trace('loupe'), 'Voir l’outil');
    const place = h('button.pastille.replacer', { type: 'button', onclick: () => { lever(); F.replacer(e); garder(); afficher(); } }, trace('retourner'), 'Me replacer');
    const sens = [['Avant', 'avancer', false], ['Arrière', 'reculer', true]].map(([nom, ic, v]) => h('button.pastille.sens', { type: 'button', onclick: () => { lever(); arriere = v; afficher(); zone.focus({ preventScroll: true }); } }, trace(ic), nom));
    /* Un levier agit tant que le doigt reste dessus. */
    const tenir = (v) => (ev) => { if (panneau) return; if (ev.type === 'keydown' && ![' ', 'Enter'].includes(ev.key)) return; if (ev.type === 'keydown') ev.preventDefault(); if (ev.pointerId !== undefined) { cible = null; doigt = null; try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } } levier = v; compris = true; };
    const lacher = () => { levier = 0; };
    const leviers = [['Lever', 'lever', 1], ['Baisser', 'baisser', -1]].map(([nom, ic, v]) => h('button.pastille.sens.levier', { type: 'button', onpointerdown: tenir(v), onpointerup: lacher, onpointercancel: lacher, onlostpointercapture: lacher, onkeydown: tenir(v), onkeyup: lacher, onblur: lacher, oncontextmenu: (ev) => ev.preventDefault() }, trace(ic), nom));
    const niveau = h('i'), jauge = h('div.jauge', { 'aria-hidden': 'true' }, niveau), poste = h('div.poste', { role: 'group', 'aria-label': 'Sens de la marche' }, sens), bras = h('div.poste.bras', { role: 'group', 'aria-label': 'La fourche' }, jauge, leviers);
    const el = h('section.ecran.scene.atelier.aux-champs.a-la-cour', {}, decor, h('header.haut', {}, jeu.retour, consigne), h('div.outils-cour', {}, loupe, place), bras, poste);

    const roule = () => vivant && !panneau;
    const garder = () => { S.garderCour(f, e); jeu.enregistrer(); sale = false; };
    const lire = (ev) => { const c = decor.getBoundingClientRect(), s = sol((ev.clientX - c.left) / c.width, Math.max(.12, (ev.clientY - c.top) / c.height)); return { x: borner(s.x, BORDS.x0, BORDS.x1), y: borner(s.y, BORDS.y0, BORDS.y1) }; };
    function lever() { doigt = null; cible = null; arrive = false; levier = 0; fleches.clear(); }
    function debut(ev) { if (!roule() || doigt !== null || ev.button) return; doigt = ev.pointerId; fleches.clear(); cible = lire(ev); compris = true; try { zone.setPointerCapture(doigt); } catch { /* pointeur déjà relâché */ } }
    function suivre(ev) { if (ev.pointerId === doigt) cible = lire(ev); }
    function fin(ev) { if (ev.pointerId === doigt) { doigt = null; cible = null; arrive = false; } }
    const TOUCHES = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', '+', '-'];
    const appui = (ev) => { if (!TOUCHES.includes(ev.key) || !roule() || ev.target.closest('dialog, input')) return; ev.preventDefault(); cible = null; doigt = null; compris = true; if (ev.key === '+' || ev.key === '-') levier = ev.key === '+' ? 1 : -1; else { fleches.add(ev.key); if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { const v = ev.key === 'ArrowDown'; if (v !== arriere) { arriere = v; afficher(); } } } };
    const relache = (ev) => { fleches.delete(ev.key); if (ev.key === '+' || ev.key === '-') levier = 0; }, partir = () => { lever(); if (sale) garder(); };
    document.addEventListener('keydown', appui); document.addEventListener('keyup', relache); window.addEventListener('blur', partir); document.addEventListener('visibilitychange', partir);

    /* --- Ce que l'enfant doit faire --- */
    function etat() {
      if (e.rangees.every(Boolean)) return 'fini';
      if (e.charge) { const s = F.dessous(e.b); return s && s.bien ? 'baisser' : 'porter'; }
      const s = F.dessous(e.b); if (s && s.bien && e.b.z > F.SOL) return 'retirer';
      return F.engagee(e) ? 'lever' : 'chercher';
    }
    const DIRE = { chercher: () => (compris ? 'Glisse la fourche sous la botte, bien en face.' : `Garde ${souris ? 'le clic' : 'le doigt'} devant le tracteur pour aller vers la botte.`), lever: () => 'La fourche est sous la botte. Appuie sur « Lever ».', porter: () => 'Porte la botte jusqu’à une estrade, devant la grange.', baisser: () => 'Tu es bien placé. Appuie sur « Baisser ».', retirer: () => 'La botte est posée ! Touche « Reculer », puis retire la fourche.', fini: () => 'Les trois bottes sont rangées !' };
    function afficher() {
      const q = etat(), x = avis && AVIS[avis] ? AVIS[avis] : DIRE[q](); if (x !== dit) { dit = x; consigne.dire(x); }
      sens.forEach((b, i) => { b.setAttribute('aria-pressed', String(arriere === Boolean(i))); b.classList.toggle('appel', q === 'retirer' && i === 1 && !arriere); }); leviers[0].classList.toggle('appel', q === 'lever' || avis === 'lever'); leviers[1].classList.toggle('appel', q === 'baisser' || avis === 'baisser');
      niveau.style.height = `${8 + e.h * 92}%`;
    }

    /* --- Un pas de temps --- */
    function avancer(dt) {
      let gaz = 0, volant = 0; const m = e.m;
      if (fleches.size) { volant = (fleches.has('ArrowRight') ? .8 : 0) - (fleches.has('ArrowLeft') ? .8 : 0); gaz = fleches.has('ArrowDown') ? -1 : fleches.has('ArrowUp') ? 1 : 0; }
      else if (cible) { const reste = Math.hypot(cible.x - m.x, cible.y - m.y) - (arriere ? 1.6 : 1.4); arrive = arrive ? reste < 1 : reste < .4; if (!arrive) { gaz = arriere ? -1 : 1; volant = C.versLePoint(m, F.E, cible.x, cible.y, arriere); } }
      const v0 = m.v, fait = F.avancer(e, { volant, gaz, lever: levier }, dt);
      if (gaz || levier || m.v) sale = true;
      if (e.avis) { if (e.avis !== avis) { avis = e.avis; window.Sons.jouer('poser', .5, .7); } avisFin = temps + 2.6; } else if (avis && temps > avisFin) avis = null;
      if (fait === 'levee') { avis = null; window.Sons.jouer('paille'); }
      if (fait === 'posee') { avis = null; window.Sons.jouer('poser'); garder(); }
      if (fait === 'rangee') { avis = null; lever(); arriere = false; window.Sons.jouer('juste'); rangee(); }
      if (sale && !m.v && !levier && v0) garder();
      const force = Math.max(Math.abs(m.v) / F.E.vite, levier ? .45 : 0); window.Sons.tenir('moteur', .10 + .2 * force, .78 + .45 * force);
      if (Math.abs(m.v) > .8 && !calme() && Math.random() < .3) poussieres.push({ x: m.x, y: m.y, t: 1 });
      afficher();
    }
    function rangee() {
      const n = e.rangees.filter(Boolean).length; if (n < 3) { garder(); plusTard(() => ouvrir('Bravo !', `${n === 1 ? 'Une botte est rangée' : 'Deux bottes sont rangées'}. La suivante t’attend ailleurs dans la cour.`, [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), bouton('Une autre botte', 'jouer', () => { if (f.aide !== 'expert') { F.replacer(e); garder(); } fermer(); }, '.premier')]), 700); return; }
      S.finirCour(f, e); jeu.enregistrer(); window.Sons.jouer('reussite'); afficher(); plusTard(decouverte, 1500);
    }
    function decouverte() { lever(); window.Decouvertes.montrer(el, 'cour', f.decouvertes.cour, () => { S.solder(f, 'cour'); jeu.enregistrer(); bilan(); }, f.dues.cour || 0); }
    function bilan() { ouvrir('La cour est bien rangée', 'Les trois bottes sont à l’abri devant la grange.', [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme'), bouton('Encore', 'jouer', () => { S.nouvelleCour(f, e.n); jeu.enregistrer(); jeu.rejouer(); }, '.premier')]); }
    function fermer() { if (panneau) panneau.remove(); panneau = null; afficher(); zone.focus({ preventScroll: true }); }
    function ouvrir(titre, texte, boutons) {
      if (panneau) panneau.remove(); lever();
      panneau = A.annonce(el, 'paille', titre, texte, boutons);
    }

    /* --- Dessin --- */
    function dessinerEngin() {
      const plat = !moteur || moteur.perdu, m = e.m, bleu = S.a(f, 'tracteur-bleu');
      if (plat && !secours) { secours = h('canvas.couche.vehicules', { 'aria-hidden': 'true', width: vehicules.width, height: vehicules.height }); vehicules.after(secours); }
      if (secours) secours.style.display = plat ? '' : 'none';
      if (plat) { G.croquis(secours, image2, { m, E: { modele: 'tracteur', base: F.E.base, outil: null }, leve: 1, bleu }); const c = secours.getContext('2d'); for (const b of [...e.rangees.filter(Boolean), e.b]) { const p = contour(b); tracer(c, p, secours.width, secours.height); c.fillStyle = '#d9b04a'; c.fill(); } const q = [F.talon(e.h), F.pointe(e.h)].map((d) => image2(m.x + Math.cos(m.a) * d, m.y + Math.sin(m.a) * d, F.hauteur(e.h))); c.beginPath(); c.moveTo(q[0].x * secours.width, q[0].y * secours.height); c.lineTo(q[1].x * secours.width, q[1].y * secours.height); c.lineWidth = secours.width * .006; c.strokeStyle = '#555'; c.stroke(); return; }
      const { suite, bouger, grandir, tx, ty, tz } = G, D = window.EnginsDonnees, vif = calme() ? 0 : 1, L = [], cahot = vif * Math.abs(m.v) * .004;
      const base = suite(bouger(m.x, m.y), tz(m.a), grandir(F.T), bouger(.75, 0)), p = e.h * F.LEVE, c = Math.cos(p), s = Math.sin(p), caisse = suite(base, bouger(0, 0, vif * .004 * Math.sin(temps * 47) + cahot * Math.sin(temps * 11)), ty(-borner(m.elan, -3, 3) * .006));
      L.push({ engin: 'tracteur', piece: 'corps', bleu, M: caisse }, ...D.tracteur.roues.map((q) => ({ engin: 'tracteur', piece: q.m, bleu, M: suite(base, bouger(...q.p), tz(q.p[0] > .5 ? m.d : 0), ty(m.route / (q.r * F.T))) })));
      const pivot = suite(base, bouger(F.PIVOT[0], 0, F.PIVOT[1])), bx = F.BRAS[0] * c - F.BRAS[1] * s, bz = F.BRAS[1] * c + F.BRAS[0] * s;
      L.push({ engin: 'chargeur', piece: 'bras', bleu, M: suite(pivot, ty(-p)) }, { engin: 'chargeur', piece: 'fourche', bleu, M: suite(pivot, bouger(bx, 0, bz)) });
      for (const b of [...e.rangees.filter(Boolean), ...(e.rangees.every(Boolean) ? [] : [e.b])]) L.push({ engin: 'chargeur', piece: 'botte', M: suite(bouger(b.x, b.y, b.z), tz(b.a), grandir(F.T)) });
      moteur.dessiner(L);
    }
    /* Contour d'une boîte vue par la caméra : l'enveloppe de ses huit coins. */
    function contour(b, l = F.BOTTE.l, p = F.BOTTE.p, z0 = b.z, z1 = b.z + F.BOTTE.haut) {
      const c = Math.cos(b.a), s = Math.sin(b.a), P = []; for (const u of [-l, l]) for (const v of [-p, p]) for (const z of [z0, z1]) { const q = image2(b.x + c * u - s * v, b.y + s * u + c * v, z); P.push([q.x, q.y]); }
      P.sort((q, t) => q[0] - t[0] || q[1] - t[1]); const croix = (o, q, t) => (q[0] - o[0]) * (t[1] - o[1]) - (q[1] - o[1]) * (t[0] - o[0]);
      const moitie = (Q) => { const L = []; for (const q of Q) { while (L.length > 1 && croix(L[L.length - 2], L[L.length - 1], q) <= 0) L.pop(); L.push(q); } L.pop(); return L; };
      return [...moitie(P), ...moitie([...P].reverse())];
    }
    const tracer = (c, P, w, k) => { c.beginPath(); P.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] * w, q[1] * k)); c.closePath(); };
    function dessinerEffets(dt) {
      const c = effets.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, effets.width, effets.height); c.scale(r, r);
      for (let i = poussieres.length; i--;) { const p = poussieres[i]; p.t -= dt; if (p.t <= 0) { poussieres.splice(i, 1); continue; } const q = image2(p.x, p.y, .4 + (1 - p.t)); c.globalAlpha = p.t * .3; c.fillStyle = '#cbb491'; c.beginPath(); c.arc(q.x * W, q.y * H, W * .012 * (1.5 - p.t), 0, 7); c.fill(); }
      c.globalAlpha = 1; if (panneau || f.aide === 'expert') return;
      const q = etat(), bat = calme() ? 1 : .75 + .25 * Math.sin(temps * 3.2), L = q === 'chercher' ? [contour(e.b)] : q === 'porter' ? F.PLACES.flatMap(([x, y], i) => (e.rangees[i] ? [] : [contour({ x, y, a: 0 }, F.ESTRADE.x, F.ESTRADE.y, 0, F.ESTRADE.z)])) : [];
      c.lineJoin = 'round';
      for (const P of L) { tracer(c, P, W, H); c.globalAlpha = .45 * bat; c.lineWidth = Math.max(8, W * .010); c.strokeStyle = '#ffd02e'; c.stroke(); c.globalAlpha = 1; c.lineWidth = Math.max(3.5, W * .0042); c.stroke(); c.lineWidth = Math.max(1.2, W * .0014); c.strokeStyle = '#fff8d8'; c.stroke(); }
      if (!cible && !fleches.size && !levier && (q === 'chercher' || q === 'porter' || (q === 'retirer' && arriere))) {      // où poser le doigt
        const a = e.m.a + (arriere ? Math.PI : 0), cs = Math.cos(a), sn = Math.sin(a), pt = (u, v) => { const i = image2(e.m.x + cs * u - sn * v, e.m.y + sn * u + cs * v); return [i.x * W, i.y * H]; }, d = arriere ? 2.2 : F.pointe(e.h) + (e.charge ? .6 : .4);
        A.repere(c, W, H, pt, d, temps, { large: .9, pas: 1.1 });
        c.globalAlpha = 1;
      }
    }
    /* « Voir l'outil » : la même image, agrandie autour de la fourche. */
    let vx = .5, vy = .5;
    function cadrer(vite) {
      if (!zoom) { decor.style.transform = ''; return; }
      const d = F.talon(e.h) - .6, q = image2(e.m.x + Math.cos(e.m.a) * d, e.m.y + Math.sin(e.m.a) * d, .5), k = vite ? 1 : .08; vx += (borner(q.x, .27, .73) - vx) * k; vy += (borner(q.y, .30, .70) - vy) * k;
      decor.style.transform = `translate(-50%, -50%) translate(${(.5 - vx) * ZOOM * 100}%, ${(.5 - vy) * ZOOM * 100}%) scale(${ZOOM})`;
    }
    function boucle(t) {
      el.classList.toggle('roule', Boolean(cible || fleches.size));      // petit écran : les boutons s'effacent
      if (!vivant) return; const dt = Math.min(.05, (t - (dernier || t)) / 1000); dernier = t; temps += dt;
      if (dt && roule()) avancer(dt); else window.Sons.lacher('moteur');
      if (zoom) cadrer(false); dessinerEngin(); dessinerEffets(dt); trame = requestAnimationFrame(boucle);
    }
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; r = Math.min(2, (devicePixelRatio || 1) * 1.5); for (const v of [vehicules, effets, secours]) if (v) { v.width = W * r; v.height = H * r; } });
    observateur.observe(decor); trame = requestAnimationFrame(boucle); afficher();
    if (e.rangees.every(Boolean)) plusTard(() => (Object.hasOwn(f.dues, 'cour') ? decouverte() : bilan()), 300);
    el.quitter = () => { if (sale) garder(); vivant = false; if (moteur) moteur.fermer(); cancelAnimationFrame(trame); observateur.disconnect(); window.Sons.lacher('moteur'); document.removeEventListener('keydown', appui); document.removeEventListener('keyup', relache); window.removeEventListener('blur', partir); document.removeEventListener('visibilitychange', partir); };
    el.essai = { e, etat };      // pour les essais automatiques
    return el;
  }
  const resume = (_, noms, f) => { const n = f.cour.rangees.filter(Boolean).length; return n && n < 3 ? `${3 - n} botte${n < 2 ? 's' : ''} à ranger` : 'Ranger les bottes de paille'; };
  window.Cour = { ecran, resume };
})();
