/* Construire sur un quadrillage : les tuyaux du jardin et l'enclos des moutons. Rien que des calculs, sans affichage (les écrans sont dans js/construire.js).
   Une case est [colonne, rangée]. La rangée 0 est la plus proche de l'enfant. Côtés : 0 à droite, 1 au fond, 2 à gauche, 3 devant. */
(function (racine) {
  'use strict';
  const VERS = [[1, 0], [0, 1], [-1, 0], [0, -1]], face = (c) => (c + 2) % 4;

  /* --- Les tuyaux --- */
  /* Côtés ouverts de chaque pièce quand elle n'est pas tournée ; t : quarts de tour. */
  const FORMES = { droit: [0, 2], coude: [0, 1], te: [0, 1, 3] }, EAU = { l: 6, h: 3, source: [0, 1], bacs: [[5, 2], [5, 0]], stock: { droit: 10, coude: 4, te: 2 } };
  /* À chaque nouvelle partie, les pierres changent de place. Il reste toujours un chemin. */
  const PIERRES = [[], [[1, 2], [3, 1]], [[2, 1], [4, 0]], [[3, 2], [1, 0], [4, 1]]];
  const cle = (c, r) => c + ',' + r;
  const ouvertures = (q) => FORMES[q.p].map((d) => (d + q.t) % 4);
  const nouvelleEau = (n = 0) => ({ n, pieces: {}, fini: false });
  const pierres = (e) => PIERRES[e.n % PIERRES.length];
  const occupee = (e, c, r) => pierres(e).some(([a, b]) => a === c && b === r);
  const reste = (e, p) => EAU.stock[p] - Object.values(e.pieces).filter((q) => q.p === p).length;
  /* Ce que l'eau peut rejoindre depuis ce côté : une autre pièce ouverte, le robinet, un bac, ou rien. */
  function contact(e, c, r, cote) {
    const [dc, dr] = VERS[cote], q = e.pieces[cle(c + dc, r + dr)];
    if (c === EAU.source[0] && r === EAU.source[1] && cote === 2) return 'source';
    if (cote === 0 && EAU.bacs.some(([a, b]) => a === c && b === r)) return 'bac';
    return q && ouvertures(q).includes(face(cote)) ? 'piece' : null;
  }
  /* L'orientation qui rejoint le plus de voisins ; à égalité, on garde t. */
  function orienter(e, p, c, r, t = 0) {
    let mieux = t, note = -1;
    for (let k = 0; k < 4; k++) { const u = (t + k) % 4, n = ouvertures({ p, t: u }).filter((d) => contact(e, c, r, d)).length; if (n > note) { note = n; mieux = u; } }
    return mieux;
  }
  function poser(e, p, c, r) {
    if (c < 0 || r < 0 || c >= EAU.l || r >= EAU.h || occupee(e, c, r) || e.pieces[cle(c, r)] || reste(e, p) < 1) return false;
    e.pieces[cle(c, r)] = { p, t: orienter(e, p, c, r) }; return true;
  }
  function tourner(e, c, r) { const q = e.pieces[cle(c, r)]; if (q) q.t = (q.t + 1) % (q.p === 'droit' ? 2 : 4); return Boolean(q); }
  function enlever(e, c, r) { const k = cle(c, r), oui = Boolean(e.pieces[k]); delete e.pieces[k]; return oui; }
  /* On ouvre le robinet : l'eau avance case par case. Rend les cases mouillées dans l'ordre, les fuites et les bacs arrosés. */
  function couler(e) {
    const [c0, r0] = EAU.source, d = e.pieces[cle(c0, r0)], trajet = [], fuites = [], bacs = new Set();
    if (!d || !ouvertures(d).includes(2)) return { trajet, fuites: [{ c: c0, r: r0, cote: 2, rang: 0 }], bacs: [], ok: false };
    const vu = new Set([cle(c0, r0)]), file = [[c0, r0, 0, 2]];
    while (file.length) {
      const [c, r, rang, entree] = file.shift(), q = e.pieces[cle(c, r)]; trajet.push({ c, r, rang, entree, sorties: ouvertures(q).filter((x) => x !== entree) });
      for (const cote of ouvertures(q)) {
        const k = contact(e, c, r, cote); if (k === 'source') continue;
        if (k === 'bac') { bacs.add(EAU.bacs.findIndex(([a, b]) => a === c && b === r)); continue; }
        const [dc, dr] = VERS[cote], n = cle(c + dc, r + dr);
        if (!k) { fuites.push({ c, r, cote, rang: rang + 1 }); continue; }
        if (!vu.has(n)) { vu.add(n); file.push([c + dc, r + dr, rang + 1, face(cote)]); }
      }
    }
    return { trajet, fuites, bacs: [...bacs].sort(), ok: !fuites.length && bacs.size === EAU.bacs.length };
  }

  /* --- L'enclos --- */
  /* Une barrière est sur un trait : h (couché) ou v (debout), colonne et rangée du trait. */
  const PRE = { l: 6, h: 3, barrieres: 11, cases: 6 };
  const ABREUVOIRS = [null, [1, 1], [4, 2], [3, 0]];      // à partir de la deuxième partie, l'abreuvoir doit être dedans
  const nouvelEnclos = (n = 0) => ({ n, b: [], portail: null, fini: false });
  const abreuvoir = (e) => ABREUVOIRS[e.n % ABREUVOIRS.length];
  const trait = (c, r, cote) => (cote === 0 ? `v${c + 1},${r}` : cote === 2 ? `v${c},${r}` : cote === 1 ? `h${c},${r + 1}` : `h${c},${r}`);
  const valable = (t) => { const m = /^([hv])(\d),(\d)$/.exec(t); return Boolean(m) && (m[1] === 'h' ? +m[2] < PRE.l && +m[3] <= PRE.h : +m[2] <= PRE.l && +m[3] < PRE.h); };
  const TRAITS = []; for (let r = 0; r <= PRE.h; r++) for (let c = 0; c <= PRE.l; c++) for (const s of 'hv') if (valable(`${s}${c},${r}`)) TRAITS.push(`${s}${c},${r}`);
  function cloturer(e, t, portail = false) {
    if (!valable(t)) return false;
    if (portail) { e.b = e.b.filter((x) => x !== t); e.portail = t; return true; }
    if (e.portail === t || e.b.includes(t) || e.b.length >= PRE.barrieres) return false;
    e.b.push(t); return true;
  }
  function ouvrir(e, t) { const oui = e.b.includes(t) || e.portail === t; e.b = e.b.filter((x) => x !== t); if (e.portail === t) e.portail = null; return oui; }
  const dehors = (c, r) => c < 0 || r < 0 || c >= PRE.l || r >= PRE.h;
  /* Toutes les cases que l'on rejoint sans passer une barrière, et le chemin le plus court vers la sortie s'il y en a une. */
  function parcourir(e, c0, r0) {
    const mur = new Set(e.b); if (e.portail) mur.add(e.portail);
    const vu = new Map([[cle(c0, r0), null]]), file = [[c0, r0]]; let sortie = null;
    while (file.length) {
      const [c, r] = file.shift();
      for (let d = 0; d < 4; d++) {
        if (mur.has(trait(c, r, d))) continue; const a = c + VERS[d][0], b = r + VERS[d][1];
        if (dehors(a, b)) { if (!sortie) { sortie = [[a, b]]; for (let k = cle(c, r); k; k = vu.get(k)) sortie.unshift(k.split(',').map(Number)); } continue; }
        if (!vu.has(cle(a, b))) { vu.set(cle(a, b), cle(c, r)); file.push([a, b]); }
      }
    }
    return { cases: [...vu.keys()].map((k) => k.split(',').map(Number)), sortie };
  }
  /* « Vérifier ». Rend { ok, avis, cases, chemin } ; avis : vide, trou, petit, portail ou eau ; chemin : par où un mouton s'échappe. */
  function verifier(e) {
    if (e.b.length + (e.portail ? 1 : 0) < 4) return { ok: false, avis: 'vide', cases: [], chemin: [] };
    const vus = new Set(), fermes = [];
    for (let r = 0; r < PRE.h; r++) for (let c = 0; c < PRE.l; c++) if (!vus.has(cle(c, r))) { const p = parcourir(e, c, r); for (const [a, b] of p.cases) vus.add(cle(a, b)); if (!p.sortie) fermes.push(p.cases); }
    if (!fermes.length) return { ok: false, avis: 'trou', cases: [], chemin: echappee(e) };
    const aPortail = (L) => { const dans = new Set(L.map(([c, r]) => cle(c, r))); return e.portail && L.some(([c, r]) => [0, 1, 2, 3].some((d) => trait(c, r, d) === e.portail && !dans.has(cle(c + VERS[d][0], r + VERS[d][1])))); };
    fermes.sort((p, q) => aPortail(q) - aPortail(p) || q.length - p.length); const L = fermes[0], w = abreuvoir(e);
    const avis = L.length < PRE.cases ? 'petit' : !aPortail(L) ? 'portail' : w && !L.some(([c, r]) => c === w[0] && r === w[1]) ? 'eau' : null;
    return { ok: !avis, avis, cases: L, chemin: [] };
  }
  /* Le mouton d'essai part de la case la mieux entourée, et trouve le trou. */
  function echappee(e) {
    const mur = new Set(e.b); if (e.portail) mur.add(e.portail); let mieux = [2, 1], note = -1;
    for (let r = 0; r < PRE.h; r++) for (let c = 0; c < PRE.l; c++) {
      let n = 0; for (let d = 0; d < 4; d++) for (let a = c, b = r; !dehors(a, b); a += VERS[d][0], b += VERS[d][1]) if (mur.has(trait(a, b, d))) { n += 1; break; }
      const long = parcourir(e, c, r).sortie.length; n += Math.min(long, 8) * .1; if (n > note) { note = n; mieux = [c, r]; }
    }
    return parcourir(e, ...mieux).sortie;
  }

  /* Le trajet du troupeau, dans le pré et une case tout autour, sans traverser une barrière. */
  function trajet(e, de, vers) {
    const mur = new Set(e.b), vu = new Map([[cle(...de), null]]), file = [de], but = cle(...vers);
    while (file.length) {
      const [c, r] = file.shift(); if (cle(c, r) === but) { const L = []; for (let k = but; k; k = vu.get(k)) L.unshift(k.split(',').map(Number)); return L; }
      for (let d = 0; d < 4; d++) { const a = c + VERS[d][0], b = r + VERS[d][1]; if (a < -1 || b < -1 || a > PRE.l || b > PRE.h || vu.has(cle(a, b)) || mur.has(trait(c, r, d))) continue; vu.set(cle(a, b), cle(c, r)); file.push([a, b]); }
    }
    return [];
  }

  /* --- La remorque à ranger --- Trois colonnes, deux rangées ; la porte est à gauche (colonne 0). Une botte prend deux cases, une cagette une seule.
     p : { objet: [colonne, rangée, 1 si la botte est tournée] }. Les œufs descendent en premier : ils doivent être près de la porte. */
  const PLATEAU = { l: 3, h: 2 }, CHARGES = [['botte0', 'carottes', 'salades', 'tomates', 'oeufs'], ['botte0', 'botte1', 'carottes', 'oeufs'], ['botte0', 'salades', 'tomates', 'oeufs'], ['botte0', 'botte1', 'tomates', 'oeufs']];
  const nouvelleRemorque = (n = 0) => ({ n, p: {}, fini: false });
  const aCharger = (e) => CHARGES[e.n % CHARGES.length], estBotte = (id) => id.startsWith('botte');
  const cases = (id, [c, r, v]) => (!estBotte(id) ? [[c, r]] : v ? [[c, r], [c, r + 1]] : [[c, r], [c + 1, r]]);
  const tient = (e, id, place) => { const pris = new Set(Object.entries(e.p).filter(([k]) => k !== id).flatMap(([k, q]) => cases(k, q)).map((q) => cle(...q))); return cases(id, place).every(([c, r]) => c >= 0 && r >= 0 && c < PLATEAU.l && r < PLATEAU.h && !pris.has(cle(c, r))); };
  const placesLibres = (e, id, v = 0) => { const L = []; for (let c = 0; c < PLATEAU.l; c++) for (let r = 0; r < PLATEAU.h; r++) if (tient(e, id, [c, r, v])) L.push([c, r, v]); return L; };
  function charger(e, id, place) { if (e.fini || !aCharger(e).includes(id) || !tient(e, id, place)) return false; e.p[id] = estBotte(id) ? [...place.slice(0, 2), place[2] ? 1 : 0] : [place[0], place[1], 0]; return true; }
  /* Rend « ok », ou ce qui ne va pas : des objets restés par terre, ou les œufs coincés au fond. */
  function verifierCharge(e) { const reste = aCharger(e).filter((id) => !e.p[id]); return reste.length ? { reste } : e.p.oeufs[0] !== 0 ? { coince: true } : { ok: true }; }

  const api = { PLATEAU, nouvelleRemorque, aCharger, estBotte, cases, tient, placesLibres, charger, verifierCharge, trajet, VERS, face, EAU, nouvelleEau, pierres, occupee, reste, ouvertures, orienter, poser, tourner, enlever, couler, PRE, TRAITS, nouvelEnclos, abreuvoir, trait, valable, cloturer, ouvrir, verifier };
  racine.Reseau = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
