const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const window = { Interface: {}, Atelier: {} };
new Function('window', fs.readFileSync(path.join(__dirname, '../js/decouvertes.js'), 'utf8'))(window);
const { SERIES, suivante, ranger } = window.Decouvertes;

test('chaque découverte a un texte, une source et, pour une devinette, trois réponses', () => {
  for (const serie of Object.values(SERIES)) {
    assert.equal(new Set(serie.liste.map((d) => d.id)).size, serie.liste.length);
    for (const d of serie.liste) {
      assert.ok(d.texte && d.source.startsWith('https://'), d.id);
      if (d.question) assert.equal(d.reponses.length, 3, d.id);
    }
  }
});

test('aucune découverte ne revient avant la fin de la série', () => {
  const serie = SERIES.poulailler, suivi = { vues: [], tour: [] }, n = serie.liste.length, tirage = [];
  for (let i = 0; i < n * 2; i++) { const d = suivante(suivi, serie); tirage.push(d.id); ranger(suivi, d.id); }
  assert.equal(new Set(tirage.slice(0, n)).size, n);
  assert.deepEqual(tirage.slice(n), tirage.slice(0, n));
  assert.equal(suivi.vues.length, n);
});

test('les plantes du potager et celles de la sauvegarde ont le même nombre de plants et d’étapes', () => {
  window.Sauvegarde = require('../js/sauvegarde.js');
  for (const f of ['morceaux', 'potager']) new Function('window', fs.readFileSync(path.join(__dirname, `../js/${f}.js`), 'utf8'))(window);
  const { PLANTS } = require('../js/sauvegarde.js');
  const vues = Object.fromEntries(Object.entries(window.Potager.PLANTES).map(([id, p]) => [id, [p.grille[0] * p.grille[1], p.stades.length]]));
  assert.deepEqual(vues, PLANTS);
});
