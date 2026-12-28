const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/troupeau.js');
const chien = () => ({ x: -1, y: 1.4, a: 2, v: 0, pas: 0 });
/* Laisse faire une façon de conduire le chien ; rend le temps mis, en secondes. */
function jouer(n, but, maxi = 120) { const L = T.troupeau(n), c = chien(); let t = 0; while (t < maxi && T.rentres(L) < L.length) { const b = but(L, c, t); T.courir(c, b, 1 / 30); T.avancer(L, c, 1 / 30); t += 1 / 30; for (const m of L) assert.ok(Number.isFinite(m.x + m.y) && m.x >= T.PRE.x0 - .01 && m.x < 9.5); } return { t, L }; }

test('« Rassemble » ramène un mouton, puis trois, quel que soit le départ', () => {
  for (let n = 0; n < 7; n++) { const { t, L } = jouer(n, (l, c) => T.idee(l, c)); assert.equal(T.rentres(L), L.length, `partie ${n}`); assert.ok(t < 90, `partie ${n} : ${t.toFixed(0)} s`); }
});
test('un chien assis au loin laisse les moutons tranquilles', () => {
  const L = T.troupeau(1), avant = L.map((m) => m.x + m.y), c = { x: 1, y: 1, calme: true }; for (let i = 0; i < 300; i++) T.avancer(L, c, 1 / 30); L.forEach((m, i) => assert.ok(Math.abs(m.x + m.y - avant[i]) < .2));
});
test('un mouton rentré ne ressort pas', () => {
  const { L } = jouer(0, (l, c) => T.idee(l, c)); for (let i = 0; i < 600; i++) T.avancer(L, { x: 1.5, y: 5 }, 1 / 30); assert.ok(L[0].dedans && L[0].x > 3);
});
test('un enfant qui place le chien derrière le mouton y arrive aussi', () => {
  const { t } = jouer(0, (l, c, s) => (s % 1.5 < 1 / 30 || !c.but ? (c.but = T.limiter({ x: l[0].x - 2.4, y: l[0].y + (l[0].y - T.PORTAIL.y) * .5 })) : c.but)); assert.ok(t < 60, `${t}`);
});
