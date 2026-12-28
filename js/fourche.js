/* La fourche du tracteur : lever, porter et poser une botte. Rien que des calculs, sans affichage (l'écran est dans js/cour.js).
   Mètres, secondes et radians, comme js/conduite.js. m : le tracteur ; h : hauteur de la fourche, de 0 (au sol) à 1 (tout en haut). */
(function (racine) {
  'use strict';
  const C = typeof module !== 'undefined' ? require('./conduite.js') : racine.Conduite;
  const borner = (v, a, b) => Math.min(b, Math.max(a, v)), angle = C.angle;

  /* Forme du chargeur et de la botte : outils/blender/jeu_chargeur3d.py. */
  const T = 1.08, PIVOT = [.55, 1.34], BRAS = [2.42, -1.22], LEVE = .78, TALON = .13, POINTE = 1.25;
  const BOTTE = { l: .54 * T, p: .86 * T, haut: 1.10 * T, cale: .18 * T };      // demi-longueur dans le sens de la fourche, demi-largeur
  const E = { base: 2.1 * T, braque: .72, vite: 2.6, reculer: 1.7, timon: 0, attache: 0 };
  const VITESSE = .42;      // part de la hauteur par seconde
  /* Estrades devant la grange (outils/blender/jeu_cour.py), et places de la botte à chaque exercice : x, y, cap. */
  const PLACES = [[5.9, 9.6], [9, 9.6], [12.1, 9.6]], ESTRADE = { x: 1.1, y: .85, z: .225 }, SOL = .04;
  const DEPART = [-3.5, 4, .1], BOTTES = [[4.2, 4.4, 0], [2.2, 1.6, -.5], [7.6, 3.6, 0], [-3.4, 10, 1.3], [-9.6, 3.2, Math.PI], [-9.2, 9.4, Math.PI / 2]];
  const BORDS = { x0: -13.8, x1: 13.6, y0: -.2, y1: 11 }, PUITS = [-14.4, 12.2, 1.5];

  /* De l'essieu arrière au talon de la fourche, et hauteur des pointes au-dessus du sol. */
  const talon = (h) => { const p = h * LEVE; return (.75 + PIVOT[0] + BRAS[0] * Math.cos(p) - BRAS[1] * Math.sin(p) + TALON) * T; };
  const pointe = (h) => talon(h) + (POINTE - TALON) * T;
  const hauteur = (h) => { const p = h * LEVE; return (PIVOT[1] + BRAS[1] * Math.cos(p) + BRAS[0] * Math.sin(p)) * T; };
  const JEU = hauteur(0) - SOL;      // les pointes touchent le dessous de la botte à cette hauteur au-dessus de son appui
  const pourHauteur = (z) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (hauteur(c) < z) a = c; else b = c; } return (a + b) / 2; };

  const botte = (n) => { const [x, y, a] = BOTTES[n % BOTTES.length]; return { x, y, a, z: SOL }; };
  const nouvelle = (n = 0) => ({ m: C.nouveau(...DEPART), h: 0, charge: false, b: botte(n), rangees: [null, null, null], n, avis: null });

  /* La botte vue du tracteur : devant (loin), de côté (cote), et de travers (biais, une botte se prend par ses deux faces). */
  function vue(m, b) {
    const c = Math.cos(m.a), s = Math.sin(m.a), dx = b.x - m.x, dy = b.y - m.y; let biais = angle(b.a - m.a);
    if (Math.abs(biais) > Math.PI / 2) biais = angle(biais + Math.PI);
    return { loin: dx * c + dy * s, cote: dy * c - dx * s, biais };
  }
  /* Distance d'un point à un rectangle tourné (0 dedans). */
  const ecart = (x, y, r) => { const c = Math.cos(r.a), s = Math.sin(r.a), dx = x - r.x, dy = y - r.y; return Math.hypot(Math.max(0, Math.abs(dx * c + dy * s) - r.l), Math.max(0, Math.abs(dy * c - dx * s) - r.p)); };
  const rectangle = (b) => ({ x: b.x, y: b.y, a: b.a, l: BOTTE.l, p: BOTTE.p });
  const estrade = (i) => ({ x: PLACES[i][0], y: PLACES[i][1], a: 0, l: ESTRADE.x, p: ESTRADE.y });
  const devant = (m, d, cote = 0) => [m.x + Math.cos(m.a) * d - Math.sin(m.a) * cote, m.y + Math.sin(m.a) * d + Math.cos(m.a) * cote];
  /* L'estrade sous la botte : au milieu (on peut poser), ou seulement touchée. */
  function dessous(b) {
    for (let i = 0; i < PLACES.length; i++) { const dx = Math.abs(b.x - PLACES[i][0]), dy = Math.abs(b.y - PLACES[i][1]); if (dx < .62 && dy < .55) return { i, bien: true }; }
    for (let i = 0; i < PLACES.length; i++) { const r = estrade(i); for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const c = Math.cos(b.a), s = Math.sin(b.a), x = u * BOTTE.l, y = v * BOTTE.p; if (!ecart(b.x + c * x - s * y, b.y + s * x + c * y, r)) return { i, bien: false }; } }
    return null;
  }

  /* La fourche est-elle bien sous la botte ? */
  function engagee(e) {
    if (e.charge) return true;
    const v = vue(e.m, e.b), z = hauteur(e.h) - e.b.z;
    return Math.abs(v.cote) < .45 && Math.abs(v.biais) < .32 && z > 0 && z < BOTTE.cale + .06 && v.loin - BOTTE.l < talon(e.h) + .12;
  }
  /* Ce qui gêne : { trop : de combien on entre dans un obstacle, avis }. En marche arrière, la fourche se retire toujours : seul le tracteur compte. */
  function gene(e, recul) {
    const { m, h, b } = e, L = []; const dire = (trop, avis) => { if (trop > 0) L.push({ trop, avis }); };
    const autres = e.rangees.filter(Boolean), corps = [[-.7, 1], [.8, .95], [2.2, .7]];
    for (const [d, r] of corps) { const [x, y] = devant(m, d); for (const q of [...autres, ...(e.charge ? [] : [b])]) dire(r - ecart(x, y, rectangle(q)), 'botte'); for (let i = 0; i < PLACES.length; i++) dire(r - ecart(x, y, estrade(i)), 'estrade'); }
    const bout = pointe(h), z = hauteur(h), pire = () => L.sort((p, q) => q.trop - p.trop)[0] || { trop: 0, avis: null };
    if (recul) return pire();
    for (const cote of [-.45, 0, .45]) {
      const [x, y] = devant(m, bout, cote);
      for (const q of autres) dire(.1 - ecart(x, y, rectangle(q)), 'rangee');
      dire(y - 12.5, x > 3 ? 'grange' : 'bord'); dire(PUITS[2] - Math.hypot(x - PUITS[0], y - PUITS[1]), 'puits');
      if (z < ESTRADE.z + .03) for (let i = 0; i < PLACES.length; i++) dire(.05 + Math.min(ESTRADE.x - Math.abs(x - PLACES[i][0]), ESTRADE.y - Math.abs(y - PLACES[i][1])), e.charge ? 'lever' : 'estrade');
    }
    if (e.charge) {
      for (const q of autres) dire(BOTTE.p + .5 - Math.hypot(q.x - b.x, q.y - b.y), 'rangee');
      if (b.z < ESTRADE.z - .005) { const s = dessous(b); if (s) dire(.05 + Math.max(0, ESTRADE.y + BOTTE.l - Math.abs(b.y - PLACES[s.i][1])), 'lever'); }
    } else {
      const v = vue(m, b), entre = bout - (v.loin - BOTTE.l);
      if (entre > 0 && v.loin > 0 && Math.abs(v.cote) < BOTTE.p + .5) {
        const zb = z - b.z, haut = zb >= BOTTE.cale + .06, bas = zb <= 0, droit = Math.abs(v.biais) < .32 && Math.abs(v.cote) < .45;
        if (haut || bas || !droit) dire(entre, haut ? 'baisser' : bas ? 'lever' : 'face'); else dire(talon(h) + BOTTE.l - .02 - v.loin, 'dessous');
      }
    }
    return pire();
  }
  const porter = (e) => { const d = talon(e.h) + BOTTE.l, [x, y] = devant(e.m, d, e.cote || 0); e.b.x = x; e.b.y = y; e.b.a = e.m.a + (e.biais || 0); e.b.z = hauteur(e.h) - JEU; };

  /* Un pas de temps. ordre : { volant, gaz, lever : -1, 0 ou 1 }. Rend 'levee', 'posee', 'rangee' ou null ; e.avis dit ce qui bloque. */
  function avancer(e, ordre, dt) {
    const { m } = e, avant = { ...m }, b0 = { ...e.b }, recul = ordre.gaz < 0 || (!ordre.gaz && m.v < 0), g0 = gene(e, recul).trop; let fait = null; e.avis = null;
    /* Tout près de la botte et presque en face, l'engin finit de s'aligner. */
    if (!e.charge && ordre.gaz > 0) { const v = vue(m, e.b), z = hauteur(e.h) - e.b.z, reste = v.loin - BOTTE.l - pointe(e.h); if (reste < 1.8 && v.loin > 0 && Math.abs(v.cote) < .6 && Math.abs(v.biais) < .42 && z < BOTTE.cale + .06) { m.a += borner(v.biais, -.35 * dt, .35 * dt); const k = borner(vue(m, e.b).cote, -.35 * dt, .35 * dt); m.x -= Math.sin(m.a) * k; m.y += Math.cos(m.a) * k; } }
    C.avancer(m, E, { volant: ordre.volant, gaz: ordre.gaz }, dt, BORDS);
    if (e.charge) { const k = Math.exp(-3 * dt); e.cote = (e.cote || 0) * k; e.biais = (e.biais || 0) * k; porter(e); }
    const g = gene(e, recul);
    if (g.trop > Math.max(0, g0) + 1e-6) { Object.assign(m, { x: avant.x, y: avant.y, a: avant.a, b: avant.a, v: 0, elan: 0 }); Object.assign(e.b, b0); if (ordre.gaz) e.avis = g.avis; }
    if (ordre.lever) {
      const h0 = e.h, sous = engagee(e); e.h = borner(e.h + ordre.lever * VITESSE * dt, 0, 1);
      if (!e.charge && sous && ordre.lever > 0 && hauteur(e.h) - e.b.z > JEU) { const v = vue(m, e.b); e.charge = true; e.cote = v.cote; e.biais = v.biais; fait = 'levee'; }
      if (e.charge) {
        porter(e); const s = dessous(e.b), appui = s ? ESTRADE.z : SOL;
        if (e.b.z <= appui + 1e-6) {
          e.h = pourHauteur(appui + JEU); porter(e);
          if (s && !s.bien) e.avis = 'milieu'; else if (ordre.lever < 0 && fait !== 'levee') { e.charge = false; e.b.z = appui; fait = 'posee'; }
        }
      } else if (gene(e).trop > Math.max(0, gene({ ...e, h: h0 }).trop) + 1e-6) { e.h = h0; if (ordre.lever < 0) e.avis = 'recule'; }
    }
    /* Posée sur une estrade et fourche retirée : la botte est rangée. */
    if (!e.charge && !fait) { const s = dessous(e.b); if (s && s.bien && e.b.z > SOL && vue(m, e.b).loin - BOTTE.l > pointe(e.h) + .05) { e.rangees[s.i] = e.b; e.n += 1; e.b = botte(e.n); fait = 'rangee'; } }
    return fait;
  }
  /* Retour au milieu de la cour, avec la botte si elle est sur la fourche. */
  function replacer(e) { e.m = C.nouveau(...DEPART); if (e.charge) { if (e.b.z < .3) e.h = pourHauteur(.3 + JEU); porter(e); } else e.h = 0; }

  const api = { nouvelle, avancer, replacer, vue, engagee, dessous, talon, pointe, hauteur, botte, E, T, PIVOT, BRAS, LEVE, BOTTE, PLACES, ESTRADE, BOTTES, SOL, JEU, DEPART };
  racine.Fourche = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
