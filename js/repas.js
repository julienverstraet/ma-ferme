/* Le repas du chat et du chien : l'animal quitte son coussin en deux petits bonds, se penche, et mange pour de vrai dans la gamelle.
   Assis et pendant les bonds, c'est la marionnette (canvas). Penché, ce sont trois images : le corps, la boue et la tête, qui bouge seule autour du cou.
   Images et mesures : outils/blender/preparer_repas.py. Positions en fraction du décor 4:3, l'animal étant à sa place assise. */
(function (racine) {
  'use strict';
  const POSES = {
    chat: { pos: [.3897, .5163, .2686, .2388], cou: [.673, .417], museau: [.6076, .6821], gamelle: [.791, .792], bol: [.640, .8375] },
    niche: { pos: [.3027, .5576, .356, .2162], cou: [.693, .402], museau: [.6104, .7197], gamelle: [.787, .787], bol: [.640, .834] },
  };
  /* Bord avant de la gamelle et du bol, puis bol entier : ces bouts du décor repassent devant l'animal. */
  const DECOUPES = {
    gamelle: [[.7444, .7611], [.7510, .7764], [.7625, .7875], [.7813, .7958], [.8021, .8014], [.8229, .8028], [.8438, .8], [.8604, .7944], [.8708, .7861], [.8745, .7792], [.8625, .8028], [.8438, .8153], [.8229, .8233], [.8083, .8233], [.7833, .8139], [.7667, .8028], [.7542, .7861]],
    bol: [[.5788, .8139], [.5833, .8278], [.5938, .8389], [.6104, .8486], [.6313, .8547], [.65, .8569], [.6688, .855], [.6854, .8486], [.7, .8389], [.7090, .8264], [.7063, .8347], [.6958, .8486], [.6854, .8611], [.6708, .8708], [.65, .8756], [.6333, .8736], [.6146, .8653], [.5979, .8542], [.5854, .8389], [.5792, .8236]],
    devant: [[.5792, .8083], [.5854, .7986], [.6, .7903], [.6188, .7861], [.6396, .7847], [.6604, .7875], [.6792, .7944], [.6958, .8042], [.7063, .8153], [.7090, .8264], [.7063, .8347], [.6958, .8486], [.6854, .8611], [.6708, .8708], [.65, .8756], [.6333, .8736], [.6146, .8653], [.5979, .8542], [.5854, .8389], [.5792, .8236]],
  };
  const BOND = .85, PENCHE = .26;      // secondes
  const doux = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };

  /* Où en est l'animal : place (0 à 1 entre deux endroits), hauteur du bond, part de la pose penchée. */
  function suite(id) {
    const P = POSES[id], ou = { coussin: [0, 0] };
    for (const n of ['gamelle', 'bol']) ou[n] = [P[n][0] - P.museau[0], P[n][1] - P.museau[1]];
    const e = { lieu: 'coussin', vers: null, t: 0, x: 0, y: 0, haut: 0, penche: 0, parti: false };
    e.pas = (dt, but, vite = 1) => {
      if (!e.vers && but !== e.lieu) {
        e.penche = Math.max(0, e.penche - dt * vite / PENCHE);
        if (!e.penche) { e.vers = but; e.t = 0; }
      } else if (!e.vers && e.lieu !== 'coussin') e.penche = Math.min(1, e.penche + dt / PENCHE);
      if (e.vers) {
        const [x0, y0] = ou[e.lieu], [x1, y1] = ou[e.vers]; e.t = Math.min(1, e.t + dt * vite / BOND);
        const k = doux(e.t) * .5 + e.t * .5; e.x = x0 + (x1 - x0) * k; e.y = y0 + (y1 - y0) * k; e.haut = .034 * Math.sin(e.t * Math.PI * 2) ** 2;
        if (e.t === 1) { e.lieu = e.vers; e.vers = null; e.haut = 0; }
      }
      e.parti = e.lieu !== 'coussin' || Boolean(e.vers);
      return e;
    };
    e.revenir = () => Object.assign(e, { lieu: 'coussin', vers: null, t: 0, x: 0, y: 0, haut: 0, penche: 0, parti: false });
    return e;
  }

  function creer(decor, id, robe, a, fond, images) {
    const { h, image } = window.Interface, P = POSES[id], e = suite(id), pc = (v) => (v * 100).toFixed(3) + '%', src = (n) => `images/petits/repas-${id}-${n}.webp`;
    const corps = image(src(robe + '-corps')), boue = image(src('boue')), tete = image(src(robe + '-tete')); tete.style.transformOrigin = `${pc(P.cou[0])} ${pc(P.cou[1])}`;
    const pose = h('div.repas-pose', { 'aria-hidden': 'true', style: { left: pc(P.pos[0]), top: pc(P.pos[1]), width: pc(P.pos[2]), height: pc(P.pos[3]) } }, h('i'), corps, boue, tete);
    const bords = Object.fromEntries(Object.entries(DECOUPES).map(([n, pts]) => { const im = image(fond); im.className = 'repas-bord'; im.style.clipPath = `polygon(${pts.map(([x, y]) => `${pc(x)} ${pc(y)}`).join(',')})`; return [n, im]; }));
    decor.append(pose, ...Object.values(bords));
    let t = 0, montre = false;
    const cacher = () => { montre = false; pose.style.opacity = 0; for (const b of Object.values(bords)) b.style.visibility = 'hidden'; if (images.eau) images.eau.style.zIndex = 2; a.corps.opacite = 1; if (a.sale) { a.sale.ombre = 1; a.sale.visible = a.sale.opacite > 0; } if (a.corps.sol) { a.corps.sol.dx = a.corps.sol.dy = 0; a.corps.sol.ombre = 1; } };
    cacher();
    /* À appeler à chaque image, après les mimiques. Rend vrai tant que l'animal n'est pas assis sur son coussin. */
    e.jouer = (dt, but, vite) => {
      e.pas(dt, but, vite); if (!e.parti) { if (montre) cacher(); return false; }
      montre = true; t += dt;
      const entre = doux(e.penche / .5), part = doux((e.penche - .15) / .5), vers = e.vers || e.lieu;
      const plie = doux(e.penche * 1.4) * .16 + (e.vers ? .06 * (1 - e.haut / .034) : 0), bas = a.corps.vie, sol = a.corps.pos[1] + a.corps.pos[3] * .943;
      const vie = (xy, U, V, X, Y) => { if (bas) bas(xy, U, V, X, Y); xy[1] += (sol - xy[1]) * plie; }; a.corps.vie = vie; if (a.sale) a.sale.vie = vie;
      window.Marionnettes.bouger(a.corps, a.sale, e.x, e.y - e.haut); if (a.corps.sol) Object.assign(a.corps.sol, { dx: e.x, dy: e.y, ombre: 1 - e.haut * 14 });
      a.corps.opacite = 1 - part; if (a.sale) { a.sale.ombre = 1 - part; a.sale.visible = part < 1 && a.sale.opacite > 0; }
      pose.style.opacity = entre; pose.style.transform = `translate(${pc(e.x / P.pos[2])},${pc(e.y / P.pos[3])})`; boue.style.opacity = a.sale ? a.sale.opacite : 0;
      /* La tête : de petites bouchées, et de temps en temps le museau remonte. */
      const souffle = doux((Math.sin(t * .9 - 1.2) - .82) / .12), croque = Math.sin(t * (vers === 'bol' ? 11 : 8)) * (1 - souffle);
      tete.style.transform = `translateY(${pc(.012 * croque)}) rotate(${(1.1 * croque - 7 * souffle).toFixed(2)}deg)`;
      corps.style.transform = `scaleY(${(1 + .006 * Math.sin(t * 2.2)).toFixed(4)})`;
      bords.gamelle.style.visibility = vers === 'gamelle' ? 'visible' : 'hidden'; bords.devant.style.visibility = vers === 'gamelle' || e.lieu === 'gamelle' ? 'visible' : 'hidden'; bords.bol.style.visibility = vers === 'bol' && e.lieu !== 'gamelle' ? 'visible' : 'hidden';
      if (images.eau) images.eau.style.zIndex = vers === 'gamelle' || e.lieu === 'gamelle' ? 4 : 2;
      return true;
    };
    /* Décalage de la tête par rapport à sa place assise, pour que la caresse la suive. */
    e.tete = ([x, y]) => [e.x + (P.pos[0] + P.pos[2] * .82 - x) * e.penche, e.y + (P.pos[1] + P.pos[3] * .5 - y) * e.penche];
    e.arreter = () => { if (e.parti) { e.revenir(); cacher(); } };
    return e;
  }
  racine.Repas = { creer, suite, POSES };
  if (typeof module !== 'undefined') module.exports = racine.Repas;
})(typeof window !== 'undefined' ? window : globalThis);
