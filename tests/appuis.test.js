const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/troupeau.js');
const { deformer, poursuite, bouger, animer } = require('../js/marionnettes.js');

test('les deux compagnons rejoignent leur cible et retrouvent leur appui initial', () => {
  for (const chat of [true, false]) for (const distance of [-.18, .128]) {
    const pose = t => poursuite(t, chat, distance, .3, 2);
    for (const t of [0, 1]) {
      const p = pose(t);
      for (const v of [p.dx, p.dy, p.pli, p.patte, p.bond, p.frappe]) assert.ok(Math.abs(v) < 1e-8);
    }
    assert.equal(pose(.48).dx, distance);
    assert.ok(Math.abs(pose(.48).dy) < 1e-8);
    assert.equal(pose(.48).pli, 1);
    for (let i = 0; i <= 100; i++) {
      const p = pose(i / 100);
      assert.ok(p.dy <= 0 && p.dy >= -.075);
      assert.ok(p.bond >= 0 && p.bond <= .3);
      if (chat) assert.equal(p.bond, 0);
    }
  }
});

test('l’ombre reste au sol pendant un bond et le pelage suit le corps', () => {
  const corps = { sol: {} }, pelage = {};
  bouger(corps, pelage, -.12, -.052);
  assert.equal(corps.dx, corps.sol.dx);
  assert.equal(pelage.dy, corps.dy);
  assert.ok(corps.sol.ombre < 1 && !corps.sol.dy);
  bouger(corps, pelage, 0, 0);
  assert.equal(corps.sol.ombre, 1);
});

test('en mouvement réduit, aucune oscillation spontanée ni saut d’accueil', () => {
  for (const id of ['niche','chat','lapins','chevre','petits','etable','oies']) {
    const corps = { pos:[0,0,1,1] };
    const vie = animer({addEventListener(){}, querySelector(){return null;}}, corps, id);
    vie.toucher();
    for (let i = 0; i < 250; i++) {
      vie.pas(.05, true, true);
      const xy = [.71,.28];
      corps.vie(xy,...xy,...xy);
      assert.deepEqual(xy,[.71,.28]);
      assert.ok(!corps.dx && !corps.dy && !corps.ferme);
    }
  }
});

test('pendant un appui en ligne droite, le pied garde sa position au sol', () => {
  for (const l of [T.PAS_CHIEN, T.PAS_MOUTON]) {
    for (let i = 0; i <= 50; i++) {
      const u = i / 100, [x, z] = T.patte(u, l, .08, 1);
      assert.ok(Math.abs(u * l + x - l / 4) < 1e-10);
      assert.equal(z, 0);
    }
  }
});

test('au trot une diagonale reste au sol et les deux se rejoignent sans saut de phase', () => {
  const pied = u => T.patte(u, 1, .08, 1);
  for (let i = 0; i < 100; i++) {
    const u = i / 100;
    assert.equal(pied(u)[1] * pied(u + .5)[1], 0);
  }
  assert.equal(pied(.75)[1], .08);
  assert.deepEqual(pied(0), pied(1));
  assert.ok(Math.abs(pied(.99999)[0] - pied(0)[0]) < .00002);
});

test('le chien contre la clôture ne piétine pas et repose les quatre pattes', () => {
  const c = { x: T.PRE.x1, y: 3, a: 0, v: 4, pas: .2, appui: 1 };
  for (let i = 0; i < 60; i++) T.courir(c, { x: 40, y: 3 }, 1 / 60);
  assert.equal(c.pas, .2);
  assert.ok(c.appui < .0001);
});

test('la flexion du cou de la vache préserve le dos et la largeur du cou', () => {
  const cou = { p: [.5768, .4325], q: [.6542, .3202], l: .1204, d: .95, epaule: true, a: .74 };
  const point = (x, y) => deformer([cou], null, x, y);
  assert.ok(Math.abs(point(.50, .33)[1] - .33) < .003);
  const haut = point(.57, .30), bas = point(.65, .40);
  assert.ok(Math.hypot(haut[0] - bas[0], (haut[1] - bas[1]) * .75) > .10);
  // Repères du contour à la mangeoire, en coordonnées du décor 1000 × 750.
  const niveau = (x, y) => point(x / 1000, y / 750)[1] * 750;
  for (const angle of [.67, .70, .74]) {
    cou.a = angle;
    assert.ok(niveau(548, 253) > 250, 'le garrot ne forme pas de bosse');
    assert.ok(niveau(622, 318) > 335, 'la gorge reste pleine');
  }
});
