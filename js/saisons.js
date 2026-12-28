/* Les saisons : la page qui permet d'en changer, et ce qui tombe du ciel sur la vue d'ensemble. */
(function () {
  'use strict';
  const { h, trace, image, bouton } = window.Interface;
  const { calme, entre } = window.Atelier;
  const S = window.Sauvegarde, NOMS = window.Donnees.SAISONS;

  const INFOS = {
    printemps: { trace: 'fleur', vers: 'au printemps', texte: 'Sème le maïs et les légumes. Les poussins sont nés !' },
    ete: { trace: 'soleil', vers: 'à l’été', texte: 'Moissonne le blé doré. Arrose le maïs qui a soif.' },
    automne: { trace: 'feuille', vers: 'à l’automne', texte: 'Récolte le maïs. Sème le blé avant le froid.' },
    hiver: { trace: 'flocon', vers: 'à l’hiver', texte: 'La terre dort. Lave les engins et range les graines.' },
  };
  const decor = (s) => `images/decors/4x3/ferme${s === 'ete' ? '' : '-' + s}.webp`;

  /* Les quatre saisons, dans l'ordre. changer() est appelé quand l'enfant passe à la suivante. */
  function corps(ferme, changer) {
    const suite = S.suivante(ferme.saison);
    return h('div.corps.quatre', {}, S.SAISONS.map((s) => {
      const i = INFOS[s], ici = s === ferme.saison;
      return h('div.carte.ferme' + (ici ? '.ici' : ''), {}, image(decor(s)),
        h('div', {}, h('h2.titre-serie', {}, trace(i.trace), NOMS[s]), h('p', {}, i.texte)),
        ici ? h('p.maintenant', {}, trace('ok'), 'C’est maintenant') : s === suite ? bouton('Saison suivante', 'jouer', changer) : null);
    }));
  }

  /* Pétales, feuilles ou flocons, dessinés sur un canvas posé sur le décor. En été, le ciel est vide. */
  const CHUTE = {
    printemps: { n: 26, vite: [.03, .06], l: [.0035, .006], couleurs: ['#fbd3df', '#fff3f6', '#f3b4c8'] },
    automne: { n: 30, vite: [.045, .085], l: [.006, .010], couleurs: ['#d9822b', '#c4551d', '#e3b23c', '#9c5a24'] },
    hiver: { n: 110, vite: [.05, .11], l: [.0016, .0038], couleurs: ['#ffffff'] },
  };
  function chute(saison, parent) {
    const g = CHUTE[saison];
    if (!g || calme()) return () => {};
    const toile = h('canvas.couche.effets.chute', { 'aria-hidden': 'true' }), c = toile.getContext('2d');
    parent.append(toile);
    let W = 0, H = 0, avant = 0, trame = 0, vivant = true;
    const observateur = new ResizeObserver(() => { W = toile.width = parent.clientWidth; H = toile.height = parent.clientHeight; });
    observateur.observe(parent);
    const L = Array.from({ length: g.n }, (_, i) => ({ x: Math.random(), y: Math.random(), v: entre(...g.vite), l: entre(...g.l), a: entre(0, 6), t: entre(.5, 1.4), c: g.couleurs[i % g.couleurs.length] }));
    function boucle(t) {
      if (!vivant) return;
      trame = requestAnimationFrame(boucle);
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t;
      c.clearRect(0, 0, W, H);
      for (const o of L) {
        o.y += o.v * dt; o.a += o.t * dt; o.x += Math.sin(o.a) * .012 * dt;
        if (o.y > 1.02) { o.y = -.02; o.x = Math.random(); }
        const l = o.l * W; c.fillStyle = o.c; c.globalAlpha = .9;
        c.save(); c.translate(o.x * W, o.y * H); c.beginPath();
        if (saison === 'hiver') c.arc(0, 0, l, 0, 7);
        else {      // une feuille ou un pétale qui tourne sur lui-même
          c.rotate(o.a); c.scale(1, .35 + .65 * Math.abs(Math.sin(o.a * 1.3)));
          c.moveTo(-l, 0); c.quadraticCurveTo(0, -l, l, 0); c.quadraticCurveTo(0, l, -l, 0);
        }
        c.fill(); c.restore();
      }
    }
    trame = requestAnimationFrame(boucle);
    return () => { vivant = false; cancelAnimationFrame(trame); observateur.disconnect(); };
  }

  window.Saisons = { INFOS, decor, corps, chute };
})();
