// Lancer depuis le dossier Farm : node --test
// Les petits, le chat et les noms : une naissance arrive toute seule, rien ne se perd, rien n'est triste.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/sauvegarde.js');
const relire = (f) => S.lire(S.ecrire({ ...S.vide(), active: 0, fermes: [f, null, null] })).fermes[0];
const soigner = (f, id) => { f[id].fini = false; S.finirAtelier(f, id); };

test('un petit naît après deux travaux dans l’atelier de ses parents, un seul à la fois', () => {
  const f = S.nouvelleFerme(); soigner(f, 'etable'); assert.equal(f.petits.nee, null);
  soigner(f, 'etable'); assert.equal(f.petits.nee, 'veau');
  soigner(f, 'pre'); soigner(f, 'pre'); assert.equal(f.petits.nee, 'veau', 'l’agneau attend son tour');
  assert.equal(relire(f).petits.nee, 'veau', 'la surprise attend, même si on ferme le jeu');
  assert.equal(S.accueillir(f, '  Domino '), 'veau'); assert.equal(f.petits.la.veau.nom, 'Domino'); assert.equal(S.accueillir(f, 'x'), null);
  soigner(f, 'pre'); assert.equal(f.petits.nee, 'agneau'); S.accueillir(f, ''); assert.equal(f.petits.la.agneau.nom, 'Flocon');
  soigner(f, 'etable'); soigner(f, 'etable'); assert.equal(f.petits.nee, null, 'pas deux veaux en même temps');
});

test('pas de naissance en hiver : elle vient au printemps', () => {
  const f = S.nouvelleFerme(); f.saison = 'hiver'; for (let i = 0; i < 4; i++) soigner(f, 'etable'); assert.equal(f.petits.nee, null);
  S.changerSaison(f); soigner(f, 'etable'); assert.equal(f.petits.nee, 'veau');
});

test('un petit grandit à chaque saison, puis rejoint les adultes', () => {
  const f = S.nouvelleFerme(); f.petits.nee = 'poussin'; S.accueillir(f, 'Pompon');
  S.changerSaison(f); S.changerSaison(f); assert.equal(f.petits.la.poussin.age, 2);
  S.changerSaison(f); assert.equal(f.petits.la.poussin, undefined); const g = relire(f); assert.deepEqual(g.petits.grands, [{ e: 'poussin', nom: 'Pompon', id: 1 }]); assert.deepEqual(g.petits.partis, [{ e: 'poussin', nom: 'Pompon', id: 1 }]);
});

test('soigner un petit donne un panier, puis il fait la sieste', () => {
  const f = S.nouvelleFerme(), avant = f.recoltes; f.petits.nee = 'veau'; S.accueillir(f, 'Domino'); assert.equal(S.attentePetit(f, 'veau'), 0);
  S.commencer(f, 'petits', 'veau'); assert.equal(S.finirLieu(f, 'petits', { cle: 'petit-veau' }), 1);
  assert.equal(f.recoltes, avant + 1); assert.equal(S.attentePetit(f, 'veau'), S.REPOS); soigner(f, 'pre'); soigner(f, 'poulailler'); assert.equal(S.attentePetit(f, 'veau'), 0);
});

test('des petits ou un chat abîmés sont réparés', () => {
  const f = S.nouvelleFerme(); f.petits = { la: { veau: { nom: 3, age: 99 }, dragon: { nom: 'x' } }, nee: 'veau', soins: { veau: -1 }, grands: [{ e: 'dragon' }], partis: 4 }; f.chat = { robe: 'vert' };
  const g = relire(f); assert.deepEqual(g.petits, { la: { veau: { nom: 'Praline', age: 0, quand: -S.REPOS, id: 1 } }, n: 1, nee: null, soins: {}, grands: [], partis: [] }); assert.equal(g.chat.robe, null);
  f.chat = { robe: 'gris' }; assert.equal(relire(f).chat.robe, 'gris');
});

test('dans une ancienne ferme, les animaux présents sont déjà connus et gardent leur nom', () => {
  const f = S.nouvelleFerme(); assert.deepEqual(relire(f).connus, [], 'une ferme neuve ne connaît personne');
  delete f.connus; delete f.petits; delete f.chat; f.noms.marguerite = 'Violette'; f.recompenses = ['lapins']; const g = relire(f);
  assert.ok(g.connus.includes('marguerite') && g.connus.includes('rubis') && g.connus.includes('lapin')); assert.ok(!g.connus.includes('poney') && !g.connus.includes('chien') && !g.connus.includes('chat')); assert.equal(g.noms.marguerite, 'Violette');
  S.rencontrer(g, 'chat'); S.rencontrer(g, 'chat'); assert.equal(relire(g).connus.filter((x) => x === 'chat').length, 1);
});
