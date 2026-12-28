/* Le temps qu'il fait : la petite station météo, et ce que l'on voit dehors (pluie, vent, brouillard, neige, gel, arc-en-ciel), avec les papillons et les oiseaux.
   Le temps ne change que si l'enfant touche « Voir la suite ». La suite est toujours la même après un rechargement : elle se déduit de f.meteo.n (js/sauvegarde.js). */
(function () {
  'use strict';
  const { h, trace, bouton, ecouter } = window.Interface;
  const { calme, entre } = window.Atelier, S = window.Sauvegarde;

  const TEMPS = {
    soleil: { nom: 'Du soleil', trace: 'soleil', texte: 'Le ciel est clair. C’est une belle journée pour sortir.' },
    pluie: { nom: 'De la pluie', trace: 'pluie', texte: 'Il pleut ! Les plantes du potager boivent toutes seules.' },
    vent: { nom: 'Du vent', trace: 'vent', texte: 'Le vent souffle. Les feuilles s’envolent et le moulin est content.' },
    brouillard: { nom: 'Du brouillard', trace: 'brouillard', texte: 'Un nuage s’est posé sur la ferme. Les tracteurs roulent doucement.' },
    neige: { nom: 'De la neige', trace: 'flocon', texte: 'Il neige ! La ferme est toute blanche.' },
    gel: { nom: 'Du gel', trace: 'gel', texte: 'Il fait très froid. L’eau devient de la glace, et tout brille.' },
  };
  const DEHORS = ['ferme', 'potager', 'champs', 'pre', 'route', 'cour', 'tuyaux', 'enclos', 'verger', 'rucher', 'compost', 'oies'];
  const temps = (f) => S.temps(f), arc = (f) => S.temps(f) === 'soleil' && S.temps(f, -1) === 'pluie' && f.meteo.n > 0;

  function corps(f, { enregistrer, rejouer, aller, apprendre }) {
    const t = TEMPS[temps(f)], suite = TEMPS[S.temps(f, 1)], texte = arc(f) ? 'La pluie est finie, et le soleil revient. Regarde l’arc-en-ciel sur la ferme !' : t.texte;
    const carte = (titre, q, mot, extra) => h('div.carte.temps', {}, h('header', {}, h('h2', {}, titre), ecouter(`${titre} : ${q.nom}. ${mot || ''}`, 'le temps')), trace(q.trace), h('b', {}, q.nom), mot ? h('p', {}, mot) : null, extra || null);
    const avancer = () => { const arroses = S.changerTemps(f); enregistrer(); window.Sons.jouer('juste'); nouveau = arroses ? `La pluie a arrosé ${arroses} bac${arroses > 1 ? 's' : ''} du potager.` : ''; rejouer(); if (f.decouvertes.meteo.vues.length < window.Decouvertes.SERIES.meteo.liste.length) apprendre(); };
    const mot = nouveau; nouveau = '';
    if (f.meteo.calme) return h('div.corps.meteo', {}, carte('Le temps est calme', TEMPS.soleil, 'Rien ne bouge dans le ciel. Tu peux jouer tranquillement.', bouton('Retrouver le vrai temps', 'vent', () => { f.meteo.calme = false; enregistrer(); rejouer(); }, '.doux')));
    return h('div.corps.meteo', {},
      carte('Aujourd’hui', t, [texte, mot].filter(Boolean).join(' '), bouton('Garder ce temps', 'ok', () => aller('ferme'), '.doux')),
      carte('Ensuite', suite, null, bouton('Voir la suite', 'jouer', avancer)),
      temps(f) === 'soleil' ? null : h('button.lien', { type: 'button', onclick: () => { f.meteo.calme = true; enregistrer(); rejouer(); } }, trace('soleil'), 'Revenir au calme'));
  }
  let nouveau = '';

  /* --- Dans le décor --- */
  /* force : 1 sur la vue d'ensemble, moins dans un atelier, pour ne rien cacher. Rend une fonction qui arrête tout. */
  function ciel(ecran, f, force = 1) {
    const parent = ecran.querySelector('.decor'), quoi = temps(f), doux = f.saison === 'printemps' || f.saison === 'ete', petits = doux && quoi !== 'pluie' && !f.meteo.calme && force === 1, arcs = force === 1 && arc(f);
    if (!parent || (quoi === 'soleil' && !petits && !arcs)) return () => {};
    const toile = h('canvas.couche.effets.ciel', { 'aria-hidden': 'true' }), c = toile.getContext('2d'); parent.append(toile);
    let W = 0, H = 0, trame = 0, avant = 0, temps1 = 0, vivant = true, propre = false;
    const immobile = calme(), n = Math.round({ pluie: 130, neige: 90, vent: 16, brouillard: 9, gel: 46 }[quoi] * (force < 1 ? .6 : 1)) || 0;
    const L = Array.from({ length: n }, (_, i) => ({ x: Math.random(), y: Math.random(), v: entre(.8, 1.25), a: entre(0, 6), l: entre(.7, 1.3), i }));
    const P = petits ? Array.from({ length: 4 }, (_, i) => ({ x: entre(.15, .85), y: entre(.45, .75), a: entre(0, 6), v: entre(.7, 1.2), c: ['#f6c33c', '#ffffff', '#ef8f3c', '#8fb7e8'][i] })) : [], vol = { t: entre(2, 8), y: .12, n: 5 };
    const observateur = new ResizeObserver(() => { const r = Math.min(1.5, devicePixelRatio || 1); W = parent.clientWidth; H = parent.clientHeight; toile.width = W * r; toile.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); propre = false; });
    observateur.observe(parent);
    const flou = (() => { const q = document.createElement('canvas'); q.width = q.height = 64; const k = q.getContext('2d'), g = k.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(244,248,250,1)'); g.addColorStop(1, 'rgba(244,248,250,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return q; })();
    function dessiner(dt) {
      c.clearRect(0, 0, W, H); c.globalAlpha = 1;
      if (arcs) { const x = W * .62, y = H * .56, R = W * .36; ['#e8503a', '#f08c2e', '#f6d23c', '#5cb85c', '#3f8fd8', '#4a5fc0', '#8a5ac0'].forEach((q, i) => { c.globalAlpha = .34; c.strokeStyle = q; c.lineWidth = W * .0085; c.beginPath(); c.arc(x, y, R - i * W * .0082, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); }); }
      if (quoi === 'pluie') {
        c.globalAlpha = 1; c.fillStyle = `rgba(28,46,78,${.20 * force})`; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(214,232,246,.62)'; c.lineWidth = Math.max(1, W * .0011); c.lineCap = 'round'; c.beginPath();
        for (const o of L) { o.y += 1.15 * o.v * dt; o.x -= .10 * o.v * dt; if (o.y > 1.05) { o.y = -.05; o.x = entre(0, 1.1); } c.moveTo(o.x * W, o.y * H); c.lineTo((o.x + .0028) * W, (o.y - .030 * o.l) * H); } c.stroke();
        c.strokeStyle = 'rgba(224,240,250,.5)'; for (const o of L) if (o.i % 4 === 0) { const k = (temps1 * o.v + o.a) % 1, x = (o.a * 37.7 + Math.floor(temps1 * o.v + o.a) * .618) % 1, y = .42 + ((o.a * 91.3 + Math.floor(temps1 * o.v + o.a) * .37) % 1) * .5; c.globalAlpha = (1 - k) * .7; c.beginPath(); c.ellipse(x * W, y * H, W * .006 * k, W * .0028 * k, 0, 0, 7); c.stroke(); }
      } else if (quoi === 'neige') {
        c.fillStyle = '#fff'; for (const o of L) { o.y += .07 * o.v * dt; o.a += dt; o.x += Math.sin(o.a) * .014 * dt; if (o.y > 1.02) { o.y = -.02; o.x = Math.random(); } c.globalAlpha = .9; c.beginPath(); c.arc(o.x * W, o.y * H, W * .0026 * o.l, 0, 7); c.fill(); }
      } else if (quoi === 'vent') {
        for (const o of L) {
          o.x += .20 * o.v * dt; o.a += dt * 3; if (o.x > 1.1) { o.x = -.12; o.y = entre(.1, .85); }
          if (o.i % 2) { const x = o.x * W, y = (o.y + Math.sin(o.a * .7) * .02) * H, l = W * .10 * o.l; c.globalAlpha = .5; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.2, W * .0016); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - l, y); c.bezierCurveTo(x - l * .6, y - H * .014, x - l * .3, y + H * .014, x, y); c.arc(x, y - W * .007, W * .007, Math.PI / 2, -Math.PI, true); c.stroke(); }
          else { c.globalAlpha = .95; c.save(); c.translate(o.x * W, (o.y + Math.sin(o.a) * .03) * H); c.rotate(o.a * 1.6); c.scale(1, .4 + .6 * Math.abs(Math.sin(o.a))); c.fillStyle = f.saison === 'automne' ? '#c96a22' : '#7fae3c'; const l = W * .0065 * o.l; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -l, l, 0); c.quadraticCurveTo(0, l, -l, 0); c.fill(); c.restore(); }
        }
      } else if (quoi === 'brouillard') {
        c.globalAlpha = .13 * force; c.fillStyle = '#eef3f5'; c.fillRect(0, 0, W, H);
        for (const o of L) { o.x += .012 * o.v * dt; if (o.x > 1.35) o.x = -.35; const l = W * .62 * o.l; c.globalAlpha = (.26 + .06 * Math.sin(temps1 * .4 + o.a)) * force; c.drawImage(flou, o.x * W - l / 2, (.10 + (o.i / Math.max(1, n)) * .75) * H - l * .16, l, l * .34); }
      } else if (quoi === 'gel') {
        c.globalAlpha = 1; c.fillStyle = `rgba(196,222,246,${.14 * force})`; c.fillRect(0, 0, W, H); c.fillStyle = '#fff';
        for (const o of L) { const k = immobile ? .7 : Math.max(0, Math.sin(temps1 * 1.6 * o.v + o.a)) ** 3, l = W * .0048 * o.l * k, x = o.x * W, y = (.28 + o.y * .66) * H; c.globalAlpha = k * .95; c.beginPath(); c.moveTo(x, y - l * 1.6); c.quadraticCurveTo(x, y, x + l * 1.6, y); c.quadraticCurveTo(x, y, x, y + l * 1.6); c.quadraticCurveTo(x, y, x - l * 1.6, y); c.quadraticCurveTo(x, y, x, y - l * 1.6); c.fill(); }
      }
      if (immobile) return;
      for (const p of P) {      // les papillons
        p.a += dt * p.v; p.x += Math.cos(p.a * .9) * .030 * dt * p.v; p.y += Math.sin(p.a * 1.7) * .034 * dt; p.x = Math.min(.95, Math.max(.05, p.x)); p.y = Math.min(.85, Math.max(.35, p.y)); const l = W * .0058, bat = .25 + .75 * Math.abs(Math.sin(temps1 * 11 * p.v + p.a)); c.globalAlpha = .95;
        c.save(); c.translate(p.x * W, (p.y + Math.sin(temps1 * 5 + p.a) * .004) * H); c.rotate(Math.sin(p.a) * .5); c.fillStyle = p.c; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * l * .62 * bat, -l * .28, l * .62 * bat, l * .62, s * .5, 0, 7); c.fill(); c.beginPath(); c.ellipse(s * l * .46 * bat, l * .42, l * .42 * bat, l * .42, -s * .4, 0, 7); c.fill(); } c.fillStyle = '#3a2c20'; c.fillRect(-l * .10, -l * .7, l * .20, l * 1.4); c.restore();
      }
      if (petits) {      // de temps en temps, des oiseaux traversent le ciel
        vol.t -= dt; const k = -vol.t / 14; if (k > 1) { vol.t = entre(9, 22); vol.y = entre(.08, .2); }
        if (k > 0) { c.globalAlpha = .8; c.strokeStyle = '#33383a'; c.lineWidth = Math.max(1.4, W * .0017); c.lineCap = 'round'; for (let i = 0; i < vol.n; i++) { const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1, x = (-.08 + k * 1.2 - r * .022) * W, y = (vol.y + s * r * .017 + Math.sin(temps1 + i) * .003) * H, l = W * .0085, a = Math.sin(temps1 * 7 + i * 1.3) * l * .55; c.beginPath(); c.moveTo(x - l, y - a); c.quadraticCurveTo(x - l * .4, y - l * .3, x, y); c.quadraticCurveTo(x + l * .4, y - l * .3, x + l, y - a); c.stroke(); } }
      }
      c.globalAlpha = 1;
    }
    function boucle(t) { if (!vivant) return; trame = requestAnimationFrame(boucle); const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; temps1 += dt; if (immobile && propre) return; if (W) { dessiner(immobile ? 0 : dt); propre = true; } }
    trame = requestAnimationFrame(boucle); if (quoi === 'vent') window.Sons.tenir('vent', .34 * force, 1, 0); else if (quoi === 'pluie') window.Sons.tenir('brosse', .055 * force, 1.3, 0);
    return () => { vivant = false; cancelAnimationFrame(trame); observateur.disconnect(); if (quoi === 'vent' && f.saison !== 'automne' && f.saison !== 'hiver') window.Sons.lacher('vent'); if (quoi === 'pluie') window.Sons.lacher('brosse'); toile.remove(); };
  }

  window.Meteo = { TEMPS, DEHORS, temps, arc, corps, ciel };
})();
