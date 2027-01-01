'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), M = require('../js/mysteres.js');

test('les enquêtes vont de la plus facile à la plus difficile', () => {
  const n = M.CAS.map((k) => k.niveau); assert.deepEqual(n, [...n].sort((a, b) => a - b)); assert.ok(M.CAS.length >= 12); assert.equal(new Set(M.CAS.map((k) => k.id)).size, M.CAS.length);
});
test('les indices désignent un seul coupable, et jamais un seul indice ne suffit', () => {
  for (const k of M.CAS.filter((c) => c.genre === 'suspects')) for (const sol of k.coupables) {
    const L = M.indicesDe(k, sol); assert.deepEqual(M.possibles(k, L), [sol], k.id + ' ' + sol); assert.equal(L.length, k.places.length);
    for (const d of L) assert.ok(M.possibles(k, [d]).length > 1, `${k.id} ${sol} : ${d.id} suffit`);
    assert.ok(L.every((d) => d.texte && d.titre)); assert.ok(k.mot[sol]); assert.ok(L.every((d) => d.lieu || d.genre === 'pied'));
    for (const id of k.suspects) if (id !== sol) assert.match(M.pourquoi(id, L), /\./);
  }
});
test('chaque signe du message vaut une seule lettre, et les additions sont justes', () => {
  for (const k of M.CAS.filter((c) => c.genre === 'message')) for (let t = 0; t < k.mots.length; t++) {
    const m = M.message(k, t); assert.equal(m.signes.map((s) => s.lettre).join(''), m.mot); assert.ok(M.ENDROITS[m.endroit]); assert.equal(new Set(m.cles.map((c) => c.signe)).size, m.cles.length); assert.equal(new Set(m.cles.map((c) => c.lettre)).size, m.cles.length);
    for (const s of m.signes) { assert.equal(m.cles.find((c) => c.lettre === s.lettre).signe, s.signe); if (s.calcul) assert.equal(s.calcul[0] + s.calcul[1], s.signe); }
  }
});
test('le plan au trésor reste dans le quadrillage', () => {
  const k = M.CAS.find((c) => c.genre === 'plan'); for (let t = 0; t < k.chemins.length; t++) for (const e of M.plan(k, t).etapes) assert.ok(e.x >= 0 && e.y >= 0 && e.x < k.colonnes && e.y < k.lignes, `${t} ${e.dire}`);
});
test('le coffre : trois énigmes, trois chiffres', () => {
  const k = M.CAS.find((c) => c.genre === 'coffre'); for (let t = 0; t < k.enigmes.length; t++) { const L = M.enigmes(k, t); assert.equal(L.length, 3); assert.ok(L.every((q) => Number.isInteger(q.chiffre) && q.chiffre >= 0 && q.chiffre <= 9)); }
});
test('étal, étagère et bonnet : une seule réponse, et les trois indices sont utiles', () => {
  const L = M.CAS.filter((c) => c.genre === 'trouver'); assert.equal(L.length, 3);
  for (const k of L) for (let t = 0; t < 200; t++) {
    const q = M.trouver(k, t), bonnes = (I) => q.choix.filter((c) => I.every((d) => d.va(c))); assert.equal(q.choix.length, 4); assert.deepEqual(bonnes(q.indices), [q.choix[q.bon]], `${k.id} ${t}`);
    for (const d of q.indices) assert.equal(bonnes(q.indices.filter((x) => x !== d)).length, 2, `${k.id} ${t} ${d.texte}`); assert.deepEqual(M.trouver(k, t).choix, q.choix);
  }
});
