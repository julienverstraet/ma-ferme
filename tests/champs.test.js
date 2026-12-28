const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/sauvegarde.js');

const window = { Interface: {}, Atelier: {}, Sauvegarde: S };
new Function('window', fs.readFileSync(path.join(__dirname, '../js/champs.js'), 'utf8'))(window);
const { TRAVAUX, image2, sol, BOTTES } = window.Champs;

test('un point du sol se retrouve depuis l’image', () => {
  for (const [x, y] of [[0, 0], [-12, 16], [12, 0], [5, 9]]) {
    const i = image2(x, y), s = sol(i.x, i.y);
    assert.ok(Math.hypot(s.x - x, s.y - y) < 1e-9);
  }
});

test('chaque travail de la sauvegarde a son engin', () => {
  assert.deepEqual([...Object.keys(TRAVAUX), 'ramasser', 'attendre'], S.ETAPES);
  assert.equal(BOTTES.length, S.nouveauxChamps().parcelles[0].bottes.length);
});
