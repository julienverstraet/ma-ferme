/* Par où passe un animal qui marche. Calculs purs, essayés par tests/chemins.test.js.
   Un obstacle est l'empreinte d'un objet au sol : { x0, x1, y0, y1 }, dans le repère des pattes. On les relit à chaque départ :
   un objet pris, posé ou déplacé pendant le jeu change donc le chemin. */
(function (racine) {
  'use strict';
  const dans = (p, o) => p.x > o.x0 && p.x < o.x1 && p.y > o.y0 && p.y < o.y1;
  const libre = (p, obstacles) => !obstacles.some((o) => dans(p, o));
  /* Le trait de a à b entre-t-il dans l'empreinte ? (méthode des bandes) */
  function coupe(a, b, o) {
    let t0 = 0, t1 = 1;
    for (const [p, d, m, M] of [[a.x, b.x - a.x, o.x0, o.x1], [a.y, b.y - a.y, o.y0, o.y1]]) {
      if (Math.abs(d) < 1e-9) { if (p <= m || p >= M) return false; continue; }
      const u = (m - p) / d, v = (M - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    return t1 - t0 > 1e-6;
  }
  const direct = (a, b, obstacles) => !obstacles.some((o) => coupe(a, b, o));
  /* Liste des points à suivre de a jusqu'à b, sans traverser d'objet ; null s'il n'y a pas de passage.
     sol : { x0, x1, y0, y1 }, l'endroit où l'on a le droit de marcher. Si un objet arrive sur l'animal, il en sort d'abord. */
  function trajet(a, b, obstacles, sol, marge = .004) {
    const gene = obstacles.filter((o) => !dans(a, o));
    if (!libre(b, obstacles)) return null;
    if (direct(a, b, gene)) return [b];
    const coins = gene.flatMap((o) => [[o.x0 - marge, o.y0 - marge], [o.x1 + marge, o.y0 - marge], [o.x0 - marge, o.y1 + marge], [o.x1 + marge, o.y1 + marge]])
      .map(([x, y]) => ({ x, y })).filter((p) => (!sol || (p.x >= sol.x0 && p.x <= sol.x1 && p.y >= sol.y0 && p.y <= sol.y1)) && libre(p, obstacles));
    const N = [a, ...coins, b], loin = N.map(() => Infinity), avant = N.map(() => -1), vus = new Set(); loin[0] = 0;
    for (;;) {
      let i = -1; N.forEach((_, k) => { if (!vus.has(k) && loin[k] < Infinity && (i < 0 || loin[k] < loin[i])) i = k; });
      if (i < 0) return null;
      if (i === N.length - 1) break;
      vus.add(i);
      N.forEach((q, k) => { if (vus.has(k)) return; const d = loin[i] + Math.hypot(q.x - N[i].x, q.y - N[i].y); if (d < loin[k] && direct(N[i], q, gene)) { loin[k] = d; avant[k] = i; } });
    }
    const L = []; for (let i = N.length - 1; i > 0; i = avant[i]) L.unshift(N[i]);
    return L;
  }
  /* L'endroit libre le plus proche : pour un animal surpris par un objet, ou pour du grain tombé dans le panier. */
  function sortie(p, obstacles, sol, marge = .004) {
    const serre = (v, a, b) => Math.min(b, Math.max(a, v)), q = sol ? { ...p, x: serre(p.x, sol.x0, sol.x1), y: serre(p.y, sol.y0, sol.y1) } : { ...p };
    if (libre(q, obstacles)) return q;
    const L = obstacles.flatMap((o) => { const x = serre(q.x, o.x0 - marge, o.x1 + marge), y = serre(q.y, o.y0 - marge, o.y1 + marge); return [[o.x0 - marge, y], [o.x1 + marge, y], [x, o.y0 - marge], [x, o.y1 + marge], [o.x0 - marge, o.y0 - marge], [o.x1 + marge, o.y0 - marge], [o.x0 - marge, o.y1 + marge], [o.x1 + marge, o.y1 + marge]]; })
      .map(([x, y]) => ({ ...q, x, y })).filter((r) => (!sol || (r.x >= sol.x0 && r.x <= sol.x1 && r.y >= sol.y0 && r.y <= sol.y1)) && libre(r, obstacles));
    return L.sort((r, s) => Math.hypot(r.x - q.x, r.y - q.y) - Math.hypot(s.x - q.x, s.y - q.y))[0] || q;
  }
  const api = { dans, libre, coupe, direct, trajet, sortie };
  racine.Chemins = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
