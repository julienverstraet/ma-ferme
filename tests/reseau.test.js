const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/reseau.js');

/* Pose un trajet complet : le té en colonne c, puis les deux branches. */
function monter(e, c) {
  for (let i = 0; i < c; i++) assert.ok(R.poser(e, 'droit', i, 1)); assert.ok(R.poser(e, 'te', c, 1));
  for (const r of [2, 0]) { assert.ok(R.poser(e, 'coude', c, r)); for (let i = c + 1; i < 6; i++) assert.ok(R.poser(e, 'droit', i, r), `${i},${r}`); }
}
const accorder = (e, c) => { e.pieces[`${c},1`].t = 2; e.pieces[`${c},2`].t = 3; e.pieces[`${c},0`].t = 0; for (const k of Object.keys(e.pieces)) if (e.pieces[k].p === 'droit') e.pieces[k].t = 0; };

test('un trajet complet arrose les deux bacs sans fuite', () => {
  const e = R.nouvelleEau(0); monter(e, 2); accorder(e, 2); const q = R.couler(e);
  assert.deepEqual([q.ok, q.fuites.length, q.bacs], [true, 0, [0, 1]]); assert.equal(q.trajet[0].rang, 0); assert.ok(q.trajet.every((t) => t.sorties.length));
});

test('une pièce mal tournée fuit, et la fuite est montrée au bon endroit', () => {
  const e = R.nouvelleEau(0); monter(e, 2); accorder(e, 2); R.tourner(e, 4, 2); const q = R.couler(e);
  assert.equal(q.ok, false); assert.deepEqual(q.bacs, [1]); assert.deepEqual(q.fuites.map((f) => [f.c, f.r, f.cote]), [[3, 2, 0]]);
  assert.deepEqual(R.couler(R.nouvelleEau(0)).fuites[0], { c: 0, r: 1, cote: 2, rang: 0 });
});

test('les pièces se tournent vers leurs voisines, le nombre de pièces est limité, et les pierres restent libres', () => {
  const e = R.nouvelleEau(1); assert.equal(R.poser(e, 'droit', 1, 2), false); assert.ok(R.poser(e, 'droit', 0, 1)); assert.deepEqual(R.ouvertures(e.pieces['0,1']).sort(), [0, 2]);
  assert.ok(R.poser(e, 'coude', 1, 1)); assert.ok(R.ouvertures(e.pieces['1,1']).includes(2)); assert.equal(R.poser(e, 'te', 1, 1), false);
  R.poser(e, 'te', 5, 0); R.poser(e, 'te', 5, 1); assert.equal(R.reste(e, 'te'), 0); assert.equal(R.poser(e, 'te', 4, 1), false); R.enlever(e, 5, 0); assert.equal(R.reste(e, 'te'), 1);
});

test('chaque jardin a une solution avec les pièces données', () => {
  const pieces = ['droit', 'coude', 'te'];
  for (let n = 0; n < 4; n++) {
    let trouve = false; const libre = (e, c, r) => !R.occupee(e, c, r);
    /* Chemins simples : du robinet à une case de partage, puis deux branches qui ne se croisent pas. */
    const chemins = (e, a, b, pris) => { const L = [], aller = (p) => { const [c, r] = p[p.length - 1]; if (c === b[0] && r === b[1]) { L.push(p); return; } if (p.length > 9) return; for (const [x, y] of R.VERS) { const q = [c + x, r + y]; if (q[0] < 0 || q[1] < 0 || q[0] > 5 || q[1] > 2 || !libre(e, ...q) || pris.has(q + '') || p.some((k) => k + '' === q + '')) continue; aller([...p, q]); } }; aller([a]); return L; };
    const e0 = R.nouvelleEau(n);
    for (let c = 0; c < 6 && !trouve; c++) for (let r = 0; r < 3 && !trouve; r++) if (libre(e0, c, r)) for (const A of chemins(e0, [0, 1], [c, r], new Set())) {
      const pA = new Set(A.map(String)); pA.delete(`${c},${r}`);
      for (const B of chemins(e0, [c, r], [5, 2], pA)) {
        for (const D of chemins(e0, [c, r], [5, 0], new Set([...pA, ...B.slice(1).map(String)]))) {
          const cotes = new Map(), lier = (q, d) => { const k = String(q); if (!cotes.has(k)) cotes.set(k, new Set()); cotes.get(k).add(d); };
          lier([0, 1], 2); lier([5, 2], 0); lier([5, 0], 0);
          for (const P of [A, B, D]) for (let i = 1; i < P.length; i++) { const d = R.VERS.findIndex(([x, y]) => P[i - 1][0] + x === P[i][0] && P[i - 1][1] + y === P[i][1]); lier(P[i - 1], d); lier(P[i], R.face(d)); }
          const e = R.nouvelleEau(n); let ok = true;
          for (const [k, s] of cotes) { const [x, y] = k.split(',').map(Number), p = pieces.find((q) => [0, 1, 2, 3].some((t) => { const o = R.ouvertures({ p: q, t }); return o.length === s.size && o.every((d) => s.has(d)); })); if (!p || !R.poser(e, p, x, y)) { ok = false; break; } while (!R.ouvertures(e.pieces[k]).every((d) => s.has(d))) R.tourner(e, x, y); }
          if (ok && R.couler(e).ok) { trouve = true; break; }
        }
        if (trouve) break;
      }
      if (trouve) break;
    }
    assert.ok(trouve, `jardin ${n}`);
  }
});

const cloture = (e, c0, r0, l, h, portail) => { if (portail) R.cloturer(e, portail, true); for (let c = 0; c < l; c++) for (const y of [r0, r0 + h]) R.cloturer(e, `h${c0 + c},${y}`); for (let r = 0; r < h; r++) for (const x of [c0, c0 + l]) R.cloturer(e, `v${x},${r0 + r}`); };

test('un enclos fermé, assez grand et avec un portail est accepté', () => {
  for (const [c, r, l, h, p] of [[1, 0, 3, 3, 'v1,1'], [1, 0, 4, 2, 'h2,0'], [0, 0, 3, 2, 'v3,0']]) { const e = R.nouvelEnclos(0); cloture(e, c, r, l, h, p); const v = R.verifier(e); assert.deepEqual([v.ok, v.avis, v.cases.length], [true, null, l * h]); }
});

test('un trou, un enclos trop petit, un portail oublié ou l’abreuvoir dehors sont expliqués', () => {
  const trou = R.nouvelEnclos(0); cloture(trou, 1, 0, 3, 3, 'v1,1'); R.ouvrir(trou, 'h2,3'); const v = R.verifier(trou); assert.equal(v.avis, 'trou');
  const fin = v.chemin.slice(-2); assert.deepEqual(fin, [[2, 2], [2, 3]]);
  const petit = R.nouvelEnclos(0); cloture(petit, 1, 0, 2, 2, 'v1,1'); assert.equal(R.verifier(petit).avis, 'petit');
  const sans = R.nouvelEnclos(0); cloture(sans, 1, 0, 3, 2); assert.equal(R.verifier(sans).avis, 'portail');
  const eau = R.nouvelEnclos(2); cloture(eau, 0, 0, 3, 2, 'v3,0'); assert.equal(R.verifier(eau).avis, 'eau'); assert.equal(R.verifier(R.nouvelEnclos(0)).avis, 'vide');
});

test('le nombre de barrières est limité, et tout trait posé peut être enlevé', () => {
  const e = R.nouvelEnclos(0); let n = 0; for (const t of R.TRAITS) if (R.cloturer(e, t)) n++; assert.equal(n, R.PRE.barrieres); assert.ok(R.ouvrir(e, e.b[0])); assert.ok(R.cloturer(e, 'v6,2')); assert.equal(R.cloturer(e, 'v7,0'), false);
});

test('la remorque : une botte prend deux cases, et les œufs restent près de la porte', () => {
  const e = R.nouvelleRemorque(); assert.deepEqual(R.verifierCharge(e).reste.length, 5);
  assert.ok(R.charger(e, 'botte0', [0, 0, 0])); assert.equal(R.charger(e, 'carottes', [1, 0, 0]), false); assert.equal(R.charger(e, 'botte0', [2, 0, 0]), false);
  for (const [id, q] of [['carottes', [0, 1, 0]], ['salades', [1, 1, 0]], ['tomates', [2, 1, 0]], ['oeufs', [2, 0, 0]]]) assert.ok(R.charger(e, id, q)); assert.deepEqual(R.verifierCharge(e), { coince: true });
  delete e.p.oeufs; delete e.p.carottes; assert.ok(R.charger(e, 'oeufs', [0, 1, 0]) && R.charger(e, 'carottes', [2, 0, 0])); assert.deepEqual(R.verifierCharge(e), { ok: true });
});
test('chaque chargement de la remorque a une solution', () => {
  for (let n = 0; n < 4; n++) {
    const e = R.nouvelleRemorque(n), L = R.aCharger(e), essai = (i) => i === L.length ? Boolean(R.verifierCharge(e).ok) : [0, 1].some((v) => R.placesLibres(e, L[i], v).some((q) => { R.charger(e, L[i], q); const ok = essai(i + 1); if (!ok) delete e.p[L[i]]; return ok; }));
    assert.ok(essai(0), `chargement ${n}`);
  }
});
