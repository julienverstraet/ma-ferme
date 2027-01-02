// Lancer depuis le dossier Farm : node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/sauvegarde.js');

const stock = (debut = {}) => ({ d: { ...debut }, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } });

test('une ferme enregistrée se retrouve à l’identique', () => {
  const s = stock(), etat = S.vide();
  etat.fermes[1] = { ...S.nouvelleFerme(), avatar: 3, prenom: 'Zoé' };
  etat.fermes[1].noms.plume = 'Neige';
  etat.active = 1;
  assert.equal(S.enregistrer(s, etat), true);
  assert.deepEqual(S.charger(s), etat);
});

test('sans sauvegarde, trois places vides', () => {
  assert.deepEqual(S.charger(stock()).fermes, [null, null, null]);
});

test('une sauvegarde abîmée est mise de côté', () => {
  const s = stock({ [S.CLE]: '{oups' });
  assert.deepEqual(S.charger(s), S.vide());
  assert.equal(s.d[S.CLE_ABIMEE], '{oups');
});

test('les champs absents ou faux sont réparés', () => {
  const e = S.lire(JSON.stringify({ version: 1, active: 2, fermes: [{ avatar: 99, noms: { plume: '   ' }, recoltes: -4 }] }));
  assert.equal(e.active, null);
  assert.equal(e.fermes[0].avatar, 1);
  assert.equal(e.fermes[0].noms.plume, 'Plume');
  assert.equal(e.fermes[0].recoltes, 0);
});

test('un fichier étranger ou trop récent est refusé', () => {
  for (const f of ['{}', '[]', 'null', '{"version":1}', '{"version":99,"fermes":[]}']) assert.throws(() => S.lire(f));
});

test('un stockage plein ou interdit ne bloque pas le jeu', () => {
  const s = { getItem() { throw new Error('interdit'); }, setItem() { throw new Error('plein'); } };
  assert.equal(S.enregistrer(s, S.vide()), false);
  assert.deepEqual(S.charger(s), S.vide());
});

test('une sauvegarde de la version 1 garde sa ferme et reçoit un poulailler neuf', () => {
  const f = S.nouvelleFerme(); f.prenom = 'Zoé'; delete f.poulailler; delete f.decouvertes;
  const lue = S.lire(JSON.stringify({ version: 1, active: 0, fermes: [f, null, null] })).fermes[0];
  assert.equal(lue.prenom, 'Zoé');
  assert.deepEqual(lue.poulailler, S.nouveauPoulailler());
  assert.ok(Object.values(lue.decouvertes).length === 36 && Object.values(lue.decouvertes).every((d) => !d.vues.length && !d.tour.length));
});

test('le poulailler commencé est relu tel quel, et réparé s’il est abîmé', () => {
  const f = S.nouvelleFerme();
  f.poulailler = { grain: 2, oeufs: [false, false, true, true, true, true], couveuse: false, eau: 1, paille: [false, false, false], fini: false };
  f.decouvertes.poulailler = { vues: ['coq', 'mue'], tour: ['mue'] };
  const relire = (x) => S.lire(JSON.stringify({ version: 2, active: 0, fermes: [x, null, null] })).fermes[0];
  /* Une partie d'avant la version 8 n'a pas de crottes à ramasser. */
  const propre = { crottes: [false, false, false], quand: -S.REPOS };
  assert.deepEqual(relire(f).poulailler, { ...f.poulailler, ...propre });
  assert.deepEqual(relire({ ...f, poulailler: S.nouveauPoulailler() }).poulailler, S.nouveauPoulailler());
  assert.deepEqual(relire(f).decouvertes, f.decouvertes);
  f.poulailler = { grain: 99, oeufs: 'x', eau: -1 }; f.decouvertes = { poulailler: { vues: [3, 'mue', 'mue'] } };
  assert.deepEqual(relire(f).poulailler, { ...S.nouveauPoulailler(), ...propre });
  assert.deepEqual(relire(f).decouvertes.poulailler, { vues: ['mue'], tour: [] });
});

test('le potager est relu, un bac inconnu ou entièrement récolté redevient vide', () => {
  const f = S.nouvelleFerme(), relire = (x) => S.lire(JSON.stringify({ version: 3, active: 0, fermes: [x, null, null] })).fermes[0].potager;
  assert.deepEqual(relire(f), f.potager);
  f.potager.bacs[0].reste[2] = false;
  assert.deepEqual(relire(f), f.potager);
  f.potager.bacs = [{ plante: 'dragon' }, { plante: 'tomate', stade: 99, reste: 'x' }, { plante: 'carotte', stade: 3, reste: Array(8).fill(false) }];
  assert.deepEqual(relire(f).bacs.map((b) => b.plante), [null, 'tomate', null, null, null, null]);
  assert.equal(relire(f).bacs[1].stade, 0);
});

test('un champ commencé est relu case par case, un champ abîmé est réparé', () => {
  const f = S.nouvelleFerme(), relire = (x) => S.lire(JSON.stringify({ version: 4, active: 0, fermes: [x, null, null] })).fermes[0].champs;
  const cases = Uint8Array.from({ length: S.CASES[0] * S.CASES[1] }, (_, i) => (i % 7 === 0 ? 1 : 0));
  f.champs.active = 1; f.champs.parcelles[1].fait = S.plier(cases);
  assert.deepEqual(relire(f), f.champs);
  assert.deepEqual(S.deplier(relire(f).parcelles[1].fait), cases);
  f.champs = { active: 9, parcelles: [{ etape: 'voler' }, { etape: 'semer', fait: 'zz' }, { etape: 'ramasser', bottes: [] }] };
  const lus = relire(f), neufs = S.nouveauxChamps().parcelles;
  assert.equal(lus.active, 0); assert.deepEqual(lus.parcelles[0], neufs[0]);
  assert.deepEqual([lus.parcelles[1].etape, lus.parcelles[1].culture, lus.parcelles[1].fait], ['semer', 'mais', '']);
  assert.deepEqual([lus.parcelles[2].etape, lus.parcelles[2].stade], ['attendre', 'chaume']);
});

test('l’étable et le pré commencés sont relus, et réparés s’ils sont abîmés', () => {
  const f = S.nouvelleFerme(), relire = (x) => S.lire(JSON.stringify({ version: 5, active: 0, fermes: [x, null, null] })).fermes[0];
  const boue = Uint8Array.from({ length: S.FROTTE[0] * S.FROTTE[1] }, (_, i) => (i % 5 === 0 ? 1 : 0));
  Object.assign(f.etable, { foin: 3, eau: true, seau: true, lait: 8, verse: true, boue: S.plier(boue) });
  Object.assign(f.pre, { laine: ['', S.plier(boue), ''], tondus: [true, false, false], grain: 2 });
  assert.deepEqual(relire(f).etable, f.etable); assert.deepEqual(relire(f).pre, f.pre);
  assert.deepEqual(S.deplier(relire(f).etable.boue, boue.length), boue);
  f.etable = { foin: 7, lait: 3, verse: true, boue: 'zz' }; f.pre = { laine: 'x', tondus: [1], grain: 9 };
  assert.deepEqual(relire(f).etable, { ...S.nouvelleEtable(), crottes: [false, false, false], litiere: [true, true, true], seau: true, lait: 3, quand: -S.REPOS }); assert.deepEqual(relire(f).pre, { ...S.nouveauPre(), auge: true, quand: -S.REPOS });
  delete f.etable; delete f.pre;
  assert.deepEqual(relire(f).pre, S.nouveauPre());
});

test('un atelier fini se repose, puis redemande du travail quand l’enfant est allé ailleurs', () => {
  const f = S.nouvelleFerme();
  assert.ok(!S.attente(f, 'etable'));
  f.etable.fini = true; S.finirAtelier(f, 'etable');
  assert.ok(S.attente(f, 'etable')); assert.ok(S.reveiller(f, 'etable').fini);
  S.finirAtelier(f, 'poulailler'); S.finirAtelier(f, 'pre');
  assert.ok(!S.attente(f, 'etable'));
  assert.equal(S.reveiller(f, 'etable').fini, false); assert.equal(f.etable.foin, 0);
});

/* Fait tout le travail possible dans les champs, et rend la liste des travaux. */
function travailler(f) {
  const faits = [];
  for (let n = 0; n < 40; n++) {
    const i = f.champs.parcelles.findIndex((q) => q.etape !== 'attendre');
    if (i < 0) return faits;
    faits.push(`${f.champs.parcelles[i].etape} ${f.champs.parcelles[i].culture}`);
    f.champs.parcelles[i] = S.apresTravail(f.champs.parcelles[i], f.saison);
  }
  throw new Error('les travaux ne finissent jamais');
}
const relireFerme = (x) => S.lire(JSON.stringify({ version: S.VERSION, active: 0, fermes: [x, null, null] })).fermes[0];

test('les travaux des champs suivent les saisons, année après année', () => {
  const f = S.nouvelleFerme();
  for (let an = 0; an < 3; an++) {
    const t = {};
    for (const s of S.SAISONS) { assert.equal(f.saison, s); t[s] = new Set(s === 'hiver' ? [] : travailler(f)); assert.deepEqual(relireFerme(f).champs, f.champs); S.changerSaison(f); }
    assert.ok(t.printemps.has('semer mais') && t.printemps.has('arroser mais') && !t.printemps.has('semer ble'));
    assert.ok(t.ete.has('moissonner ble') && t.ete.has('ramasser ble') && t.ete.has('arroser mais') && !t.ete.has('labourer mais'));
    assert.ok(t.automne.has('moissonner mais') && t.automne.has('semer ble') && !t.automne.has('arroser ble'));
  }
});

test('changer de saison sans rien faire ne perd aucun champ, ni le potager', () => {
  const f = S.nouvelleFerme(), avant = JSON.stringify(f.potager);
  for (let n = 0; n < 12; n++) { S.changerSaison(f); assert.deepEqual(relireFerme(f), f); if (f.saison !== 'hiver') { const g = structuredClone(f); travailler(g); } }
  assert.equal(JSON.stringify(f.potager), avant);
});

test('l’hiver commencé est relu, et réparé s’il est abîmé', () => {
  const f = S.nouvelleFerme();
  Object.assign(f.hiver, { propres: [true, false], sachets: [true, false, false, true, false] });
  assert.deepEqual(relireFerme(f).hiver, f.hiver);
  f.hiver = { boue: 'x', sachets: 4 };
  assert.deepEqual(relireFerme(f).hiver, S.nouvelHiver());
});

test('une ferme de la version 5 garde son champ commencé', () => {
  const f = S.nouvelleFerme(), cases = Uint8Array.from({ length: S.CASES[0] * S.CASES[1] }, (_, i) => i % 2);
  delete f.hiver; f.saison = 'ete';
  f.champs = { active: 1, parcelles: [{ etape: 'moissonner', fait: S.plier(cases), bottes: [] }, { etape: 'arroser', fait: '', bottes: [] }, { etape: 'ramasser', fait: '', bottes: [true, false, true, false] }] };
  const lue = S.lire(JSON.stringify({ version: 5, active: 0, fermes: [f, null, null] })).fermes[0];
  assert.deepEqual(lue.champs.parcelles.map((q) => [q.culture, q.etape, q.stade]), [['ble', 'moissonner', 'chaume'], ['mais', 'arroser', 'seme'], ['ble', 'ramasser', 'chaume']]);
  assert.equal(lue.champs.parcelles[0].fait, S.plier(cases)); assert.equal(lue.champs.active, 1);
  assert.deepEqual(lue.hiver, S.nouvelHiver());
});

test('le dernier légume posé vide le bac et donne un panier, une seule fois', () => {
  const f = S.nouvelleFerme(), n = f.potager.bacs[0].reste.length;
  for (let k = 0; k < n - 1; k++) assert.equal(S.ranger(f, 0, k), false);
  assert.equal(S.ranger(f, 0, 0), false, 'un légume déjà rangé ne compte plus');
  assert.equal(f.recoltes, 0);
  assert.equal(S.ranger(f, 0, n - 1), true);
  assert.equal(S.ranger(f, 0, n - 1), false);
  assert.deepEqual([f.recoltes, f.ateliers, f.dues, f.potager.bacs[0].plante], [1, 1, { potager: 1 }, null]);
  const lue = relireFerme(f);
  assert.deepEqual(lue, f, 'relire ne donne rien de plus');
  S.solder(lue, 'potager'); assert.deepEqual(lue.dues, {});
});

test('les prix ont augmenté : une partie commencée garde son solde et le prix déjà payé', () => {
  const f = S.nouvelleFerme(); f.recoltes = 20; f.recompenses = ['poney', 'lapins', 'fleurs', 'remorque']; delete f.payes; delete f.jeux;
  const g = S.lire(JSON.stringify({ version: 13, active: 0, fermes: [f, null, null] })).fermes[0];
  assert.deepEqual(g.payes, { poney: 4, lapins: 3, fleurs: 1, remorque: 3 }); assert.equal(S.paniers(g), 20 - 11, 'le solde d’avant, aux prix d’avant');
  assert.ok(S.COUTS.poney > 4); const h = S.lire(JSON.stringify({ version: S.VERSION || 14, active: 0, fermes: [g, null, null] })).fermes[0]; assert.equal(S.paniers(h), 9, 'relire ne change rien');
});

test('un panier gagné se voit toujours, même si les surprises ont coûté plus que les paniers comptés', () => {
  const f = S.nouvelleFerme(); f.recoltes = 10; f.recompenses = ['poney', 'chevre', 'lapins', 'oies']; delete f.payes;
  const g = S.lire(JSON.stringify({ version: 13, active: 0, fermes: [f, null, null] })).fermes[0]; assert.equal(S.paniers(g), 0);
  for (let n = 1; n <= 5; n++) { S.finirJeu(g, 'memoire'); assert.equal(S.paniers(g), n); }
});

test('la dernière botte donne le gain du champ, deux paniers avec la remorque', () => {
  for (const remorque of [false, true]) {
    const f = S.nouvelleFerme(); f.saison = 'ete';
    if (remorque) { f.recompenses.push('remorque'); f.payes.remorque = S.COUTS.remorque; f.recoltes = S.COUTS.remorque; } const avant = f.recoltes;
    f.champs.parcelles[2] = { culture: 'ble', etape: 'ramasser', stade: 'chaume', fait: '', bottes: [true, true, true, true], ou: null };
    assert.deepEqual([0, 1, 2, 2].map((n) => S.chargerBotte(f, 2, n)), [0, 0, 0, 0]);
    const gain = S.chargerBotte(f, 2, 3);
    assert.equal(gain, remorque ? 2 : 1); assert.equal(f.recoltes, avant + gain); assert.equal(f.ateliers, 1);
    assert.equal(f.champs.parcelles[2].etape, 'attendre'); assert.equal(S.chargerBotte(f, 2, 3), 0);
    assert.deepEqual(relireFerme(f), f);
  }
});

test('version 8 quittée après le dernier légume ou la dernière botte : le panier manquant est rendu', () => {
  const f = S.nouvelleFerme(); delete f.dues; delete f.ateliers;
  f.potager.bacs[0].reste.fill(false);
  f.champs.parcelles[2] = { culture: 'ble', etape: 'ramasser', stade: 'chaume', fait: '', bottes: [false, false, false, false] };
  const lue = S.lire(JSON.stringify({ version: 8, active: 0, fermes: [f, null, null] })).fermes[0];
  assert.deepEqual([lue.recoltes, lue.dues], [2, { potager: 1, champs: 1 }]);
  assert.deepEqual(relireFerme(lue), lue);
});

test('la tonte commencée au printemps se finit en été, et l’engin garde sa place', () => {
  const f = S.nouvelleFerme(); f.pre.tondus[0] = true; f.champs.parcelles[0].ou = [1.5, -2, .3];
  assert.deepEqual(relireFerme(f).champs.parcelles[0].ou, [1.5, -2, .3]);
  S.changerSaison(f); assert.equal(f.saison, 'ete'); assert.equal(f.pre.tondus[0], true);
  S.changerSaison(f); assert.equal(f.pre.tondus[0], false);
});

test('la cour garde la botte sur la fourche, et repart à neuf si elle est abîmée', () => {
  const f = S.nouvelleFerme(), e = S.lireCour(f); e.h = .5; e.charge = true; e.m.v = 1; e.rangees[1] = { x: 9, y: 9.6, a: 0, z: .2 }; S.garderCour(f, e);
  const relire = (x) => S.lire(JSON.stringify({ version: S.VERSION, active: 0, fermes: [x, null, null] })).fermes[0], relue = S.lireCour(relire(f));
  assert.ok(relue.charge && relue.h === .5 && relue.m.v === 0 && relue.rangees[1].x === 9 && !relue.rangees[0]);
  f.cour = { n: 1, m: ['a', 2, 3], b: null }; assert.deepEqual(relire(f).cour, S.nouvelleFerme().cour);
});

test('ranger les trois bottes donne un panier et une découverte', () => {
  const f = S.nouvelleFerme(), avant = f.recoltes; S.finirCour(f, S.lireCour(f));
  assert.equal(f.recoltes, avant + 1); assert.equal(f.dues.cour, 1); assert.equal(f.faits.cour, 1);
});

test('la pluie arrose une fois les bacs qui ont soif, et la prévision ne change pas après un rechargement', () => {
  const f = S.nouvelleFerme(), avant = f.potager.bacs.map((b) => b.stade); assert.equal(S.temps(f), 'soleil'); assert.equal(S.temps(f, 1), 'pluie');
  assert.ok(S.changerTemps(f) > 0); assert.equal(S.temps(f), 'pluie'); const apres = f.potager.bacs.map((b) => b.stade); assert.ok(apres.every((s, i) => s === avant[i] || s === avant[i] + 1));
  const g = S.lire(JSON.stringify({ version: S.VERSION, active: 0, fermes: [f, null, null] })).fermes[0]; assert.equal(S.temps(g, 1), S.temps(f, 1)); assert.deepEqual(g.potager.bacs.map((b) => b.stade), apres);
  g.meteo.calme = true; assert.equal(S.temps(g), 'soleil');
});

test('une partie d’une version plus récente n’est jamais remplacée, ni copiée par-dessus la copie de secours', () => {
  const d = new Map([[S.CLE, JSON.stringify({ version: S.VERSION + 1, active: 0, fermes: [{ prenom: 'Zoé' }, null, null] })], [S.CLE_ABIMEE, 'ancienne copie']]), stock = { getItem: (k) => d.get(k) ?? null, setItem: (k, v) => d.set(k, v) }, avant = d.get(S.CLE);
  const e = S.charger(stock); assert.ok(S.plusRecente(stock)); assert.equal(S.enregistrer(stock, e), false); assert.equal(d.get(S.CLE), avant); assert.equal(d.get(S.CLE_ABIMEE), 'ancienne copie');
  d.set(S.CLE, '{abîmé'); assert.equal(S.plusRecente(stock), false); const v = S.charger(stock); assert.equal(d.get(S.CLE_ABIMEE), '{abîmé'); assert.ok(S.enregistrer(stock, v));
});

test('ce qui a déjà été touché sur la ferme ne brille plus, et la sauvegarde s’en souvient', () => {
  const s = stock(), etat = S.vide(); etat.fermes[0] = S.nouvelleFerme(); assert.deepEqual(etat.fermes[0].touches, []);
  etat.fermes[0].touches = ['etang', 'etang', 'ferme-chien', 7, '<b>']; S.enregistrer(s, etat);
  assert.deepEqual(S.charger(s).fermes[0].touches, ['etang', 'ferme-chien']);
  delete etat.fermes[0].touches; S.enregistrer(s, etat); assert.deepEqual(S.charger(s).fermes[0].touches, [], 'une ancienne sauvegarde');
});
