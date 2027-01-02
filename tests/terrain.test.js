const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const T = require('../js/terrain.js');
const S = require('../js/sauvegarde.js');
const texte = fs.readFileSync(path.join(__dirname, '../js/amenagement-morceaux.js'), 'utf8'), M = JSON.parse(texte.slice(texte.indexOf('= ') + 2).replace(/;\s*$/, '')).objets;
const D = Object.fromEntries(S.OBJETS.map((id) => [id, M[id] || M[id + '-ete']]));

test('l’arbre de l’écureuil se gagne une fois et garde sa place après relecture', () => {
  const f = S.nouvelleFerme(), etat = S.vide(), id = 'ecureuil';
  etat.fermes[0] = f;
  f.recoltes = S.COUTS.bassin + 6;
  assert.ok(S.obtenir(f, 'bassin'));
  assert.equal(S.obtenir(f, id), false);
  f.recoltes++;
  assert.ok(S.obtenir(f, id));
  assert.equal(S.paniers(f), 0);
  const [x, y] = T.libre(D, id, []);
  f.amenagement.objets.push({ id, x, y, miroir: true });
  const g = S.lire(S.ecrire(etat)).fermes[0];
  assert.deepEqual(g.amenagement, f.amenagement);
  assert.deepEqual(g.recompenses, ['bassin', id]);
  g.recoltes += 7;
  assert.equal(S.obtenir(g, id), false);
  assert.equal(S.paniers(g), 7);
});

test('chaque objet a son image et une première place libre dans une ferme vide', () => { for (const id of S.OBJETS) { assert.ok(D[id], id); assert.ok(T.libre(D, id, []), id); } });
test('on ne bloque ni un chemin, ni l’étang, ni le potager, ni un champ', () => {
  for (const [x, y, r] of [[.27, .5, 'chemin'], [.24, .70, 'chemin'], [.64, .62, 'chemin'], [.55, .70, 'etang'], [.36, .68, 'potager'], [.46, .5, 'enclos'], [.8, .5, 'champ'], [.14, .36, 'batiment']]) assert.equal(T.raison(D, 'banc', x, y), r, `${x} ${y}`);
  assert.equal(T.raison(D, 'pommier', .55, .77), 'cache-etang'); assert.equal(T.raison(D, 'bain', .61, .78), null);
});
test('deux objets ne se marchent pas dessus, et un objet loin est plus petit', () => {
  assert.equal(T.raison(D, 'puits', .82, .75, [{ id: 'sapin', x: .82, y: .75 }]), 'autre'); assert.equal(T.raison(D, 'puits', .92, .75, [{ id: 'sapin', x: .80, y: .75 }]), null);
  assert.ok(T.taille(D.banc, .5, .4) < T.taille(D.banc, .5, .8)); assert.ok(Math.abs(T.taille(D.banc, ...D.banc.pied) - 1) < 1e-9);
});
test('chaque raison a sa phrase', () => { for (const f of T.ESSAIS) for (const id of S.OBJETS) { const r = T.raison(D, id, ...f); assert.ok(r === null || T.DIRE[r], r); } });
test('l’aménagement, l’album et la livraison en cours sont gardés, et ce qui est faux est écarté', () => {
  const f = S.nouvelleFerme(), etat = S.vide(); etat.fermes[0] = f; const garde = () => S.lire(S.ecrire(etat)).fermes[0];
  f.amenagement = { grange: 'bleu', objets: [{ id: 'banc', x: .4, y: .7, miroir: true }] }; f.route = { dest: 'moulin', phase: 'conduire', mode: 'suivre', charges: [true, true, true], m: [1, 2, .3, .2] };
  const photo = { lieu: 'ferme', saison: 'ete', temps: 'soleil', cadre: [.2, .2, .5], fond: 'images/decors/4x3/ferme.webp', couches: [{ s: 'images/amenagement/banc.webp', x: .1, y: .1, l: .1, k: .1, m: [1, 0, 0, 1] }] }; f.album = [photo]; f.souvenirs = ['ete'];
  const g = garde(); for (const k of ['amenagement', 'route', 'album', 'souvenirs']) assert.deepEqual(g[k], f[k], k);
  f.album = [{ ...photo, fond: 'https://exemple.fr/a.png' }, { ...photo, couches: [{ ...photo.couches[0], s: 'data:text/html;base64,AAAAAAAAAAAAAAAAAAAAAAAA' }] }, ...Array(20).fill(photo)]; f.amenagement.objets = [{ id: 'fusée', x: .4, y: .7 }, { id: 'banc', x: 4, y: .7 }]; f.route.m = [1, 2, 'a', 3];
  const m = garde(); assert.equal(m.album.length, S.PHOTOS); assert.equal(m.album[0].couches.length, 0); assert.equal(m.amenagement.objets.length, 0); assert.equal(m.route, null);
});
