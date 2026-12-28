/* Où l'on peut poser un objet sur la vue de la ferme. Calculs purs, essayés par tests/terrain.test.js.
   Repère : le décor de 1600 x 1200 ; les objets gardent leur pied en fraction du décor (x, y). Caméra : celle de ferme() dans outils/blender/scenes.py. */
(function (racine) {
  'use strict';
  const PRES = [      // les endroits d'herbe libres
    [[450, 700], [965, 692], [1005, 748], [960, 754], [760, 764], [735, 758], [436, 764]], [[424, 884], [742, 890], [800, 918], [1000, 918], [1034, 890], [1062, 965], [392, 965]], [[20, 800], [322, 792], [318, 860], [290, 965], [20, 965]],
    [[304, 612], [414, 600], [392, 678], [304, 678]], [[112, 546], [215, 562], [428, 577], [420, 606], [292, 610], [60, 605]], [[404, 484], [536, 484], [543, 524], [366, 526]], [[1140, 818], [1590, 798], [1590, 965], [1192, 965]],
  ];
  const TRONCS = [[130, 938, 44], [376, 512, 30]];
  const CHEMINS = [[[285, 1200], [325, 960], [360, 800], [412, 690], [470, 560]], [[215, 540], [480, 556], [930, 548]], [[215, 706], [400, 716]], [[925, 440], [965, 580], [1050, 790], [1110, 960], [1200, 1200]]], LARGE = 47;
  /* Ce que l'on doit continuer à voir et à toucher : [x, y, largeur, hauteur]. */
  const VUES = { etang: [775, 765, 230, 140], potager: [440, 762, 290, 108], enclos: [522, 545, 440, 140], poulailler: [55, 615, 130, 90], grange: [655, 445, 92, 68], maison: [195, 455, 70, 60] };
  const DIRE = {
    chemin: 'Là, on bloque le chemin. Pose-le dans l’herbe.', etang: 'Là, c’est l’étang des canards. Pose-le dans l’herbe.', potager: 'Là, c’est le potager. Laisse la place pour jardiner.', enclos: 'Là, c’est le pré des animaux. Pose-le un peu plus loin.',
    champ: 'Là, on cultive les champs. Pose-le dans l’herbe.', batiment: 'Là, c’est trop près d’une maison. Pose-le dans l’herbe.', autre: 'Il y a déjà quelque chose ici. Pose-le un peu plus loin.', herbe: 'Choisis un endroit avec de l’herbe.',
    'cache-etang': 'On ne verrait plus l’étang. Pose-le un peu plus loin.', 'cache-potager': 'On ne verrait plus le potager. Pose-le un peu plus loin.', 'cache-enclos': 'On ne verrait plus les animaux. Pose-le un peu plus loin.', 'cache-poulailler': 'On ne verrait plus les poules. Pose-le un peu plus loin.', 'cache-grange': 'On ne pourrait plus ouvrir la grange. Pose-le un peu plus loin.', 'cache-maison': 'On ne pourrait plus ouvrir la porte. Pose-le un peu plus loin.',
  };
  const dedans = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
  function duChemin(x, y) { let d = 1e9; for (const l of CHEMINS) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], u = l[i][0] - a, v = l[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * t, y - b - v * t)); } return d; }

  /* Distance à la caméra d'un point du sol : un objet posé loin paraît plus petit. */
  const C = [-1, -60, 34], B = [4.6, .6, 0], F = 34.5 / 36, n3 = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); }, croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const AV = n3(B.map((b, i) => b - C[i])), DR = n3(croix(AV, [0, 0, 1])), HA = croix(DR, AV);
  const loin = (x, y) => { const u = (x - .5) / F, v = (.5 - y) * .75 / F, d = AV[2] + DR[2] * u + HA[2] * v; return d < 0 ? -C[2] / d : 1e3; };
  /* Taille d'un objet au pied (x, y) : 1 là où son image a été calculée. */
  const taille = (morceau, x, y) => loin(...morceau.pied) / loin(x, y);
  function cadre(morceau, x, y, miroir) {
    const t = taille(morceau, x, y), { pos, pied } = morceau, a = (pied[0] - pos[0]) * t, l = pos[2] * t;
    return [miroir ? x - (l - a) : x - a, y - (pied[1] - pos[1]) * t, l, pos[3] * t];
  }

  /* null si l'objet peut être posé là, sinon la raison (voir DIRE). autres : les objets déjà posés, { id, x, y }. */
  function raison(M, id, x, y, autres = []) {
    const X = x * 1600, Y = y * 1200, m = M[id], t = taille(m, x, y), l = m.corps[2] * 1600 * t, k = m.corps[3] * 1200 * t, plat = id === 'dalles';
    const ici = (a, b) => { if (duChemin(a, b) < LARGE - (plat ? 14 : 0)) return 'chemin'; if (((a - 890) / 122) ** 2 + ((b - 838) / 82) ** 2 < 1) return 'etang'; if (a > 430 && a < 740 && b > 765 && b < 882) return 'potager'; if (a > 515 && a < 968 && b > 530 && b < 692) return 'enclos'; if (a > 940 && b > 300 && b < 796) return 'champ'; if (b < 530 && ((a > 85 && a < 360) || (a > 530 && a < 925))) return 'batiment'; if (a < 292 && b > 606 && b < 775) return 'batiment'; return PRES.some((P) => dedans(P, a, b)) ? null : 'herbe'; };
    const bouts = plat ? [0] : [0, -.36, .36]; for (const b of bouts) { const r = ici(X + b * l, Y); if (r) return r; }
    for (const [a, b, r] of TRONCS) if (Math.hypot(X - a, (Y - b) * 1.6) < r) return 'autre';
    if (!plat) for (const [n, [a, b, c, d]] of Object.entries(VUES)) { const u = Math.min(X + l * .4, a + c) - Math.max(X - l * .4, a), v = Math.min(Y, b + d) - Math.max(Y - k, b); if (u > 0 && v > 0 && u * v > .16 * c * d) return 'cache-' + n; }
    for (const o of autres) { const q = M[o.id].corps[2] * 1600 * taille(M[o.id], o.x, o.y); if (Math.hypot((X - o.x * 1600) / ((l + q) * .42), (Y - o.y * 1200) / Math.max(20, (l + q) * .13)) < 1) return 'autre'; }
    return null;
  }
  /* Une première place libre, pour montrer l'objet choisi. */
  const ESSAIS = [[.42, .76], [.34, .755], [.55, .765], [.80, .73], [.88, .71], [.10, .70], [.16, .73], [.47, .60], [.55, .60], [.22, .53], [.75, .78], [.93, .77], [.29, .78], [.62, .785], [.30, .42], [.12, .485], [.84, .785], [.98, .74], [.04, .77], [.23, .495]];
  const libre = (M, id, autres) => ESSAIS.find(([x, y]) => !raison(M, id, x, y, autres)) || null;
  const api = { DIRE, raison, cadre, taille, libre, ESSAIS, PRES };
  racine.Terrain = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
