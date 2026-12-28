/* Le chat et le chien vont manger, boire et reviennent s'asseoir (js/repas.js). */
const test = require('node:test'), assert = require('node:assert');
const { suite, POSES } = require('../js/repas.js');
const avancer = (e, but, s, vite) => { let saut = 0; for (let i = 0; i < s * 60; i++) { const { x, y } = e; e.pas(1 / 60, but, vite); saut = Math.max(saut, Math.hypot(e.x - x, e.y - y)); } return saut; };
for (const id of Object.keys(POSES)) {
  test(`${id} : la tête arrive au-dessus de la gamelle, puis du bol, sans à-coup`, () => {
    const e = suite(id), P = POSES[id];
    for (const lieu of ['gamelle', 'bol', 'gamelle']) {
      assert.ok(avancer(e, lieu, 3) < .02); assert.equal(e.lieu, lieu); assert.equal(e.penche, 1); assert.equal(e.haut, 0);
      assert.ok(Math.abs(P.museau[0] + e.x - P[lieu][0]) < 1e-9 && Math.abs(P.museau[1] + e.y - P[lieu][1]) < 1e-9);
    }
  });
  test(`${id} : appelé pendant un bond, il finit son bond puis revient à sa place exacte`, () => {
    const e = suite(id); avancer(e, 'gamelle', .4); assert.ok(e.parti && !e.penche); avancer(e, 'coussin', 3, 1.7);
    assert.deepEqual([e.parti, e.x, e.y, e.haut, e.penche], [false, 0, 0, 0, 0]);
  });
  test(`${id} : il ne change jamais de place la tête baissée`, () => {
    const e = suite(id); avancer(e, 'gamelle', 3); for (let i = 0; i < 200; i++) { const x = e.x; e.pas(1 / 60, 'coussin'); if (e.penche > 0) assert.equal(e.x, x); }
  });
}
