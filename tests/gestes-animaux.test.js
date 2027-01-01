const test = require('node:test');
const assert = require('node:assert/strict');
const { articuler, oreille, doux } = require('../js/marionnettes.js');

test('la tête rejoint la même pose à 20, 30, 60 ou 120 images par seconde', () => {
  for (const hz of [20, 30, 60, 120]) {
    const os = { a: 0 };
    for (let i = 0; i < hz; i++) {
      const avant = os.a;
      articuler(os, .74, 6, 1 / hz);
      assert.ok(os.a >= avant && os.a <= .74);
    }
    assert.ok(Math.abs(os.a - .74 * (1 - 7 * Math.exp(-6))) < 1e-10);
  }
});

test('une caresse pendant le repas conserve la vitesse puis relève la tête', () => {
  const os = { a: 0 };
  articuler(os, .74, 6, .05);
  const avant = { ...os };
  articuler(os, -.1, 6, 0);
  assert.ok(Math.abs(os.a - avant.a) < 1e-12);
  assert.equal(os.vitesse, avant.vitesse);
  for (let i = 0; i < 120; i++) articuler(os, -.1, 6, 1 / 60);
  assert.ok(Math.abs(os.a + .1) < .001);
});

test('le mouvement d’oreille s’éteint et la mastication entre progressivement', () => {
  assert.equal(oreille(0), 0);
  assert.ok(Math.abs(oreille(.6999)) < 1e-6);
  assert.equal(oreille(.7), 0);
  assert.equal(doux(-1), 0);
  assert.equal(doux(.5), .5);
  assert.equal(doux(1.5), 1);
});

test('le chien et le chat debout : un os plié garde sa longueur, où que soit la patte', () => {
  const { plier, CORPS } = require('../js/debout.js');
  for (const c of Object.values(CORPS)) for (const p of [c.avant, c.arriere]) { const [l1, l2] = p[1]; for (let x = -400; x <= 400; x += 50) for (let y = -50; y <= 400; y += 50) { if (!x && !y) continue; const { genou, bout } = plier([0, 0], [x, y], l1, l2, p[3]); assert.ok(Math.abs(Math.hypot(...genou) - l1) < .01); assert.ok(Math.abs(Math.hypot(bout[0] - genou[0], bout[1] - genou[1]) - l2) < .01); } }
});
