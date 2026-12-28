const test = require('node:test'), assert = require('node:assert');
const C = require('../js/conduite.js'), F = require('../js/fourche.js');
const pas = 1 / 30;
/* Un conducteur : aller vers un point, lever ou baisser jusqu'à une hauteur. */
const rouler = (e, fin, ordre, max = 900) => { const faits = []; let i = 0; for (; i < max && !fin(e, faits); i++) { const f = F.avancer(e, ordre(e), pas); if (f) faits.push(f); } assert.ok(i < max, `bloqué : ${e.avis} ${JSON.stringify({ x: e.m.x, y: e.m.y, a: e.m.a, h: e.h, b: e.b })}`); return faits; };
const vers = (x, y, gaz = 1) => (e) => ({ volant: C.versLePoint(e.m, F.E, x, y, gaz < 0), gaz, lever: 0 });
const arret = (e) => rouler(e, () => e.m.v === 0, () => ({ volant: 0, gaz: 0, lever: 0 }));
const lever = (e, sens, fin) => rouler(e, fin, () => ({ volant: 0, gaz: 0, lever: sens }));
const enFace = (e, x, y, a) => { e.m = C.nouveau(x, y, a); if (e.charge) F.avancer(e, { volant: 0, gaz: 0, lever: 0 }, pas); };

function prendre(e) {
  rouler(e, () => F.engagee(e), (q) => vers(q.b.x, q.b.y)(q)); arret(e);
  assert.deepEqual(lever(e, 1, () => e.b.z > .6), ['levee']);
}
test('une botte se prend, se pose sur une estrade et reste unique', () => {
  const e = F.nouvelle(0); prendre(e); assert.ok(e.charge);
  enFace(e, 9, 3.4, Math.PI / 2); rouler(e, () => (F.dessous(e.b) || {}).bien && Math.abs(e.b.y - 9.6) < .2, vers(9, 14)); arret(e);
  assert.deepEqual(lever(e, -1, () => !e.charge), ['posee']); assert.equal(e.b.z, F.ESTRADE.z);
  const faits = rouler(e, (_, l) => l.length, vers(9, -4, -1)); assert.deepEqual(faits, ['rangee']);
  assert.equal(e.rangees.filter(Boolean).length, 1); assert.equal(e.rangees[1].z, F.ESTRADE.z); assert.equal(e.n, 1); assert.ok(Math.hypot(e.b.x - e.rangees[1].x, e.b.y - e.rangees[1].y) > 4, 'la suivante est ailleurs');
});
test('la botte suit la fourche, même en marche arrière', () => {
  const e = F.nouvelle(0); prendre(e);
  for (let i = 0; i < 60; i++) { F.avancer(e, { volant: .6, gaz: -1, lever: 0 }, pas); const v = F.vue(e.m, e.b); assert.ok(Math.abs(v.cote) < .3 && Math.abs(v.loin - F.talon(e.h) - F.BOTTE.l) < 1e-6); }
});
test('trop haut ou de travers, la fourche s’arrête avant la botte et dit pourquoi', () => {
  const e = F.nouvelle(0); e.h = .5; enFace(e, -3, 4.4, 0); for (let i = 0; i < 240; i++) F.avancer(e, vers(20, 4.4)(e), pas); assert.equal(e.avis, 'baisser'); assert.ok(!F.engagee(e));
  const g = F.nouvelle(0); enFace(g, 4.2, -.2, Math.PI / 2); g.b.y = 6; for (let i = 0; i < 240; i++) F.avancer(g, { volant: 0, gaz: 1, lever: 0 }, pas); assert.equal(g.avis, 'face');
});
test('trop bas devant une estrade, il faut lever', () => {
  const e = F.nouvelle(0); prendre(e); lever(e, -1, () => e.b.z < .12); enFace(e, 9, 3, Math.PI / 2);
  for (let i = 0; i < 240; i++) F.avancer(e, vers(9, 20)(e), pas); assert.equal(e.avis, 'lever');
});
test('posée par terre, la botte se reprend ; replacer garde la charge', () => {
  const e = F.nouvelle(0); prendre(e); assert.deepEqual(lever(e, -1, () => !e.charge), ['posee']); assert.equal(e.b.z, F.SOL);
  assert.deepEqual(lever(e, 1, () => e.b.z > .4), ['levee']); F.replacer(e); assert.ok(e.charge); assert.ok(Math.abs(e.m.x - F.DEPART[0]) < 1e-9);
});
test('toutes les places de départ de la botte peuvent être atteintes par une face', () => {
  F.BOTTES.forEach(([x, y, a], n) => { const ok = [0, Math.PI].some((t) => { const e = F.nouvelle(n), d = 6.6, mx = x - Math.cos(a + t) * d, my = y - Math.sin(a + t) * d; if (mx < -13.8 || mx > 13.6 || my < -.2 || my > 11) return false; e.m = C.nouveau(mx, my, a + t); for (let i = 0; i < 300 && !F.engagee(e); i++) F.avancer(e, vers(x, y)(e), pas); return F.engagee(e); }); assert.ok(ok, 'place ' + n); });
});

test('la marche arrière libère toujours la fourche, où qu’elle ait buté', () => {
  for (const [x, y, a] of [[1, 4.2, .9], [2.8, 5.15, .64], [6, 3.5, 1.57], [12, 4, 2], [9, 4, 1.2], [-4, 6, 1.4]]) {
    const e = F.nouvelle(1); e.rangees[0] = { x: 5.9, y: 9.6, a: 0, z: F.ESTRADE.z }; Object.assign(e.m, { x, y, a, b: a });
    for (let i = 0; i < 400; i++) F.avancer(e, { volant: Math.sin(i / 40) * .6, gaz: 1, lever: 0 }, 1 / 60);
    const m = { ...e.m }; for (let i = 0; i < 90; i++) F.avancer(e, { volant: .5, gaz: -1, lever: 0 }, 1 / 60);
    assert.ok(Math.hypot(e.m.x - m.x, e.m.y - m.y) > .8, `${x} ${y} : ${e.avis}`);
  }
});
