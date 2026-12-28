// Lancer depuis le dossier Farm : node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/conduite.js');

const E = { base: 2.6, braque: .6, vite: 3, reculer: 1.6, attache: .9, timon: 3 };
/* Suit un point comme le jeu suit le doigt, et rend la distance qui reste. */
function suivre(m, x, y, recule, temps = 12) {
  for (let t = 0; t < temps && Math.hypot(x - m.x, y - m.y) > .8; t += 1 / 60) C.avancer(m, E, { volant: C.redresser(m, C.versLePoint(m, E, x, y, recule), recule), gaz: recule ? -1 : 1 }, 1 / 60);
  return Math.hypot(x - m.x, y - m.y);
}

test('l’engin rejoint le point montré par le doigt, en avant comme en arrière', () => {
  for (const [x, y] of [[12, 0], [10, 5], [10, -5]]) assert.ok(suivre(C.nouveau(0, 0), x, y, false) < .81, `avant ${x},${y}`);
  for (const [x, y] of [[-8, 0], [-8, 2.5], [-8, -2.5]]) assert.ok(suivre(C.nouveau(0, 0), x, y, true) < .81, `arrière ${x},${y}`);
});

test('le doigt levé arrête l’engin en moins d’une demi-seconde, dans les deux sens', () => {
  for (const gaz of [1, -1]) {
    const m = C.nouveau(0, 0);
    for (let i = 0; i < 240; i++) C.avancer(m, E, { volant: 0, gaz }, 1 / 60);
    assert.ok(Math.sign(m.v) === gaz);
    for (let i = 0; i < 30; i++) C.avancer(m, E, { volant: 0, gaz: 0 }, 1 / 60);
    assert.equal(m.v, 0);
  }
});

test('un petit écart se corrige tout seul, un vrai virage est respecté', () => {
  const m = C.nouveau(0, 0, .15);
  assert.ok(C.redresser(m, .05) !== .05); assert.equal(C.redresser(m, .6), .6);
});
