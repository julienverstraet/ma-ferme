// Lancer depuis le dossier Farm : node --test
// Les objets découpés portent l'ombre du sol où ils ont été calculés : chaque saison doit montrer les siens.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const racine = path.join(__dirname, '..');
const window = { Interface: {}, Atelier: {}, Sauvegarde: {}, Marionnettes: {} };
const monde = vm.createContext({ window });
for (const f of ['lieux-morceaux', 'morceaux', 'parcours']) vm.runInContext(fs.readFileSync(path.join(racine, 'js', f + '.js'), 'utf8'), monde);
const L = window.LieuxMorceaux, { pieces } = window.Parcours;
const lieu = (nom) => ({ scene: () => nom, decor: (f) => (L[`${nom}-${f.saison}`] ? `${nom}-${f.saison}` : nom) });

for (const nom of ['chevre', 'lapins', 'oies']) for (const saison of ['automne', 'hiver']) test(`${nom}, ${saison} : aucun objet de l’été, sauf les animaux`, () => {
  const M = pieces(lieu(nom), { saison });
  assert.deepEqual(Object.keys(M).sort(), Object.keys(L[nom].pieces).sort());
  for (const [n, q] of Object.entries(M)) {
    if (/^(bete|boue)/.test(n)) { assert.equal(q, L[nom].pieces[n]); continue; }
    assert.equal(q.d, `${nom}-${saison}`, n);
    assert.ok(fs.existsSync(path.join(racine, 'images/lieux', q.d, n + '.webp')), n);
    if (q.tenu && fs.existsSync(path.join(racine, 'images/lieux', nom, `tenu-${n}.webp`))) assert.ok(fs.existsSync(path.join(racine, 'images/lieux', q.d, `tenu-${n}.webp`)), 'tenu-' + n);
  }
});

test('en été, et dans un lieu au décor commun, les objets ne changent pas', () => {
  assert.deepEqual(Object.keys(pieces(lieu('oies'), { saison: 'ete' })), Object.keys(L.oies.pieces));
  const M = pieces({ scene: () => 'compost', decor: (f) => 'compost-' + f.saison }, { saison: 'hiver' });
  for (const [n, q] of Object.entries(M)) assert.equal(q, L.compost.pieces[n]);
});

test('poulailler : le panier est une image à part, et non peint dans le décor', () => {
  for (let i = 0; i < 7; i++) { const q = window.Morceaux.poulailler['panier' + i]; assert.ok(q, 'panier' + i); assert.ok(Math.abs(q.pos[0] + q.pos[2] / 2 - .29) < .06, 'à gauche des poules'); }
});
