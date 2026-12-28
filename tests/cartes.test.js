/* Chaque carte a son image : une mission ou un lieu ajouté sans illustration se voit ici. */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), existe = (f) => fs.existsSync(path.join(__dirname, '..', 'images/cartes', f + '.webp'));

test('chaque mission a son illustration', () => {
  const ids = [...lire('js/missions.js').matchAll(/^\s+\{ id: '([\w-]+)', nom:/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 26); assert.deepStrictEqual(ids.filter((id) => !existe(id)), []);
});

test('chaque lieu a son illustration, avec les robes et l’hiver', () => {
  const jeu = lire('js/jeu.js'), communes = Object.fromEntries([...jeu.match(/const COMMUNES = \{(.*?)\};/)[1].matchAll(/(\w+): '([\w-]+)'/g)].map((m) => [m[1], m[2]]));
  const seules = [...jeu.match(/const SEULES = \[(.*?)\];/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]), robes = { chat: ['roux', 'gris', 'noir', 'brun'], chien: ['noir', 'brun', 'fauve'], niche: ['noir', 'brun', 'fauve'], potager: ['hiver'], champs: ['hiver'] };
  const lieux = [...jeu.match(/const FAMILLES = \{([\s\S]*?)\n  \};/)[1].matchAll(/\['[^']+', \[(.*?)\]\]/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1]));
  assert.strictEqual(lieux.length, 23); assert.deepStrictEqual(lieux.filter((id) => !communes[id] && !seules.includes(id) && !robes[id]), []);
  assert.deepStrictEqual([...Object.values(communes), ...seules.map((id) => 'lieux/' + id), ...Object.entries(robes).flatMap(([id, l]) => l.map((r) => `lieux/${id}-${r}`))].filter((f) => !existe(f)), []);
});
