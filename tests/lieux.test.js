// Lancer depuis le dossier Farm : node --test
// La réserve, les nouveaux lieux, les choix et les missions : rien ne se perd, rien ne se gagne deux fois.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/sauvegarde.js');
const relire = (f) => S.lire(S.ecrire({ ...S.vide(), active: 0, fermes: [f, null, null] })).fermes[0];
const racine = path.join(__dirname, '..');

test('retirer de la réserve : tout ou rien, jamais de quantité négative', () => {
  const f = S.nouvelleFerme(); f.reserve = { ble: 2, lait: 1 };
  assert.equal(S.retirer(f, { ble: 1, lait: 2 }), false); assert.deepEqual(f.reserve, { ble: 2, lait: 1 });
  assert.equal(S.retirer(f, { ble: 2 }), true); assert.deepEqual(f.reserve, { lait: 1 });
  S.recolter(f, { lait: 500 }); assert.equal(S.stock(f, 'lait'), S.PLEIN);
});

test('une recette prend ses ingrédients au début, et les rend si on l’abandonne', () => {
  const f = S.nouvelleFerme(); f.reserve = { farine: 3 };
  S.commencer(f, 'cuisine', 'pain', { farine: 2 }); assert.deepEqual(f.reserve, { farine: 1 });
  const g = relire(f); assert.deepEqual(g.lieux.cuisine, f.lieux.cuisine);
  S.abandonner(g, 'cuisine'); assert.deepEqual(g.reserve, { farine: 3 });
});

test('une recette finie donne son produit une seule fois', () => {
  const f = S.nouvelleFerme(), avant = f.recoltes; f.reserve = { farine: 2 };
  S.commencer(f, 'cuisine', 'pain', { farine: 2 });
  assert.equal(S.finirLieu(f, 'cuisine', { gain: { pain: 2 }, cle: 'pain' }), 1);
  assert.equal(S.finirLieu(f, 'cuisine', { gain: { pain: 2 }, cle: 'pain' }), 0);
  assert.deepEqual(f.reserve, { pain: 2 }); assert.equal(f.recoltes, avant + 1); assert.equal(f.faits.pain, 1); assert.equal(f.dues.cuisine, 1);
  S.abandonner(f, 'cuisine'); assert.deepEqual(f.reserve, { pain: 2 });
});

test('avec des ingrédients prêtés, on s’entraîne : ni produit ni panier', () => {
  const f = S.nouvelleFerme(), avant = f.recoltes; f.reserve = {};
  S.commencer(f, 'moulin', 'farine', { ble: 3 });
  assert.equal(S.finirLieu(f, 'moulin', { gain: { farine: 3 }, cle: 'moudre' }), 0);
  assert.deepEqual(f.reserve, {}); assert.equal(f.recoltes, avant); assert.equal(relire(f).dues.moulin, 0, 'la découverte reste due');
});

test('une mission livrée retire les produits et ne paie qu’une fois', () => {
  const f = S.nouvelleFerme(), avant = f.recoltes; f.reserve = { carotte: 3, oeufs: 2 };
  S.accepter(f, 'panier'); assert.equal(S.finirMission(f, 'panier', { carotte: 4 }), false);
  assert.equal(S.finirMission(f, 'panier', { carotte: 3 }), true); assert.equal(S.finirMission(f, 'panier', {}), false);
  assert.deepEqual(f.reserve, { oeufs: 2 }); assert.equal(f.recoltes, avant + 1); assert.equal(S.accepter(f, 'panier'), false);
});

test('une mission compte seulement ce qui est fait après l’avoir acceptée', () => {
  const f = S.nouvelleFerme(); S.compter(f, 'moudre', 2); S.accepter(f, 'x'); assert.equal(S.depuis(f, 'x', 'moudre'), 0);
  S.compter(f, 'moudre'); assert.equal(S.depuis(relire(f), 'x', 'moudre'), 1);
});

test('le compost sert une fois par bac et donne deux légumes de plus', () => {
  const f = S.nouvelleFerme(); f.reserve = { compost: 1 }; const b = f.potager.bacs[0];
  assert.equal(S.nourrirTerre(f, 0), true); assert.equal(S.nourrirTerre(f, 0), false); assert.equal(S.stock(f, 'compost'), 0); assert.equal(relire(f).potager.bacs[0].compost, true);
  const n = b.reste.length; b.reste.forEach((_, k) => S.ranger(f, 0, k)); assert.equal(S.stock(f, 'salade'), n + S.EN_PLUS);
});

test('les choix sont gardés, et un choix inconnu est refusé', () => {
  const f = S.nouvelleFerme(); S.choisir(f, 'echarpe', 'bleu'); S.choisir(f, 'paille', 'lune'); S.choisir(f, 'autre', 'x');
  assert.deepEqual(relire(f).choix, { repas: null, paille: null, echarpe: 'bleu', sortie: null });
});

test('un lieu, une réserve ou des missions abîmés sont réparés', () => {
  const f = S.nouvelleFerme(); f.lieux.moulin = { e: { ble: '01x' }, choix: 3 }; f.reserve = { ble: -2, or: 9, lait: 1.5, oeufs: 4 }; f.missions = { actives: ['a', 'a', 4], faites: ['a'] };
  const g = relire(f); assert.deepEqual(g.reserve, { oeufs: 4 }); assert.deepEqual(g.missions.actives, []); assert.deepEqual(g.lieux.moulin.e, {}); assert.equal(g.lieux.moulin.choix, null);
});

test('une ferme de la version 9 garde tout et reçoit de quoi essayer les nouveaux lieux', () => {
  const f = S.nouvelleFerme(); for (const k of ['reserve', 'lieux', 'faits', 'missions', 'choix']) delete f[k]; f.recoltes = 7; f.recompenses = ['poney'];
  const g = S.lire(JSON.stringify({ version: 9, active: 0, fermes: [f, null, null] })).fermes[0];
  assert.equal(g.recoltes, 7); assert.deepEqual(g.recompenses, ['poney']); assert.deepEqual(g.reserve, { ble: 3, paille: 3, lait: 2 }); assert.deepEqual(g.missions.actives, []);
});

/* Le jeu se charge dans l'ordre d'index.html : tout ce que les lieux nomment doit exister. */
test('chaque découverte a trois réponses, une source et un numéro unique ; chaque lieu a sa série', () => {
  const w = {}; new Function('window', fs.readFileSync(path.join(racine, 'js/decouvertes.js'), 'utf8').replace(/window\.(Interface|Voix|Sons)/g, '({})'))(w);
  for (const [lieu, s] of Object.entries(w.Decouvertes.SERIES)) {
    assert.equal(new Set(s.liste.map((d) => d.id)).size, s.liste.length, lieu);
    for (const d of s.liste) { assert.ok(d.texte && /^https:\/\//.test(d.source), `${lieu}/${d.id}`); if (d.question) assert.equal(new Set(d.reponses.map((r) => r[0])).size, 3, `${lieu}/${d.id}`); }
  }
  for (const id of S.LIEUX) assert.ok(w.Decouvertes.SERIES[id].liste.length >= 8, id);
});

test('un légume ou un œuf compte dès qu’il est rangé', () => {
  const f = S.nouvelleFerme(); f.reserve = {}; const i = f.potager.bacs.findIndex((b) => b.plante === 'tomate'); f.potager.bacs[i].stade = 4;
  S.ranger(f, i, 0); S.ranger(f, i, 1); S.ranger(f, i, 1); assert.equal(S.stock(f, 'tomate'), 2);
  assert.equal(S.stock(relire(f), 'tomate'), 2, 'relire ne compte rien deux fois');
  for (let n = 2; n < 6; n++) S.ranger(f, i, n); assert.equal(S.stock(f, 'tomate'), 6);
  S.ramasser(f, 'oeuf'); S.ramasser(f, 'laine'); assert.equal(S.stock(f, 'oeufs'), 1); S.finirAtelier(f, 'poulailler'); assert.equal(S.stock(f, 'oeufs'), 1); assert.equal(S.stock(f, 'laine'), 1);
});

test('avant la version 12 : ce qui était déjà ramassé dans un travail commencé est rangé une fois', () => {
  const f = S.nouvelleFerme(); f.reserve = {}; delete f.direct; const i = f.potager.bacs.findIndex((b) => b.plante === 'tomate'), b = f.potager.bacs[i];
  b.stade = 4; b.reste[0] = b.reste[1] = false; f.poulailler.oeufs[0] = false; f.etable.crottes = [false, false, false];
  const g = relire(f); assert.deepEqual(g.reserve, { oeufs: 1, fumier: 2, tomate: 2 }); assert.deepEqual(relire(g).reserve, g.reserve);
  const fini = S.nouvelleFerme(); delete fini.direct; fini.reserve = { oeufs: 6 }; fini.poulailler.oeufs.fill(false); fini.poulailler.fini = true; assert.deepEqual(relire(fini).reserve, { oeufs: 6 });
});
