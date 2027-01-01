/* Où se posent les objets autour des animaux. Les images et leurs premières places viennent de Blender (js/morceaux.js, js/lieux-morceaux.js) ;
   ici, on les écarte des pattes, à la main. Rien ne doit toucher un animal, sauf l'objet dont on se sert.
   Places en fraction du décor 4:3. Un écran large montre de .13 à .87 en hauteur : rester dans cette bande. */
(function () {
  'use strict';
  const bouger = (q, dx, dy) => ({ ...q, pos: [q.pos[0] + dx, q.pos[1] + dy, q.pos[2], q.pos[3]],
    ...(q.bord && { bord: q.bord.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${Math.round(x * 1 + dx * 1000)} ${Math.round(y * 1 + dy * 750)}`) }) });

  /* point : [nouvelle place, images qui le suivent]. */
  const LIEUX = {
    etable: { sale0: [[.335, .820], ['crotte0']], sale1: [[.522, .800], ['crotte1']], sale2: [[.428, .772], ['crotte2']], brouette: [[.200, .672], ['brouette0', 'brouette1', 'brouette2', 'brouette3']] },
    pre: { souche: [[.452, .800], ['souche']] },
    poney: { sale0: [[.500, .835], ['crotte0']], sale1: [[.545, .748], ['crotte1']] },
    chevre: { sale0: [[.455, .830], ['crotte0']], sale1: [[.532, .738], ['crotte1']] },
    lapins: { sale0: [[.290, .800], ['crotte0']], sale1: [[.352, .712], ['crotte1']], sale2: [[.560, .850], ['crotte2']] },
  };
  function placer(M, P, regles) {
    for (const [point, [[x, y], images]] of Object.entries(regles)) {
      const [x0, y0] = P[point]; P[point] = [x, y];
      for (const n of images) if (M[n]) M[n] = bouger(M[n], x - x0, y - y0);
    }
  }
  const G = window.Morceaux, L = window.LieuxMorceaux;
  placer(G.etable, G.etablePoints, LIEUX.etable); placer(G.pre, G.prePoints, LIEUX.pre);
  /* Chaque saison a ses images, mais les mêmes places. */
  for (const [scene, q] of Object.entries(L)) if (LIEUX[scene.split('-')[0]] && scene.split('-')[0] in { poney: 1, chevre: 1, lapins: 1 }) placer(q.pieces, q.points, LIEUX[scene.split('-')[0]]);

  /* Le seau vide attend à l'écart : l'enfant le pose sous l'animal au moment de traire. */
  G.etable['seau-attend'] = bouger(G.etable['seau-attend'], .205, .150);
  for (const [scene, q] of Object.entries(L)) if (scene.split('-')[0] === 'chevre') q.pieces['seau-attend'] = { ...bouger(q.pieces.seau0, .165, .225), src: `images/lieux/${q.pieces.seau0.d || scene}/seau0.webp` };

  /* Le hangar : la grosse roue passe devant le timon, l'attache et les tuyaux (voir `derriere` dans js/lieux.js). Le tracteur s'arrête donc un peu plus loin,
     pour que l'enfant voie la goupille et les tuyaux dans l'espace entre l'outil et le pneu. */
  const H = L.hangar; H.pieces.tracteur = bouger(H.pieces.tracteur, .034, 0); H.pieces.goupillep = bouger(H.pieces.goupillep, -.012, 0); H.pieces.goupille = bouger(H.pieces.goupille, -.12, .165);
  H.points.attache = [.572, .540]; H.points.flexibles = [.540, .527];

  /* Les animaux gagnés, dans le pré : chacun a son coin d'herbe. Place et taille : gauche, haut, échelle. */
  const R = window.MorceauxRecompenses.pre;
  for (const [id, x, y, t] of [['poney', .560, .200, .84], ['chevre', .838, .250, 1], ['lapins', .098, .600, .72], ['oies', .708, .372, .58]]) {
    const { pos: [x0, y0, l, k], corps: [cx, cy, cl, ck] } = R[id]; R[id] = { ...R[id], pos: [x, y, l * t, k * t], corps: [x + (cx - x0) * t, y + (cy - y0) * t, cl * t, ck * t] };
  }
})();
