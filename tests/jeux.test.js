/* Les quatre jeux de la maison : chaque partie peut être finie, à tous les niveaux. */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const J = require('../js/jeux.js'), S = require('../js/sauvegarde.js');
const icone = (n) => fs.existsSync(path.join(__dirname, '../images/icones', n + (/^[del]-/.test(n) ? '.webp' : '.png')));

test('mémoire : chaque carte a sa paire, et son image existe', () => {
  for (let n = 0; n < 12; n++) { const { cartes, mots } = J.memoire(n), c = {}; cartes.forEach((x) => { c[x.nom] = (c[x.nom] || 0) + 1; }); assert.ok(Object.values(c).every((x) => x === 2)); assert.strictEqual(cartes.filter((x) => x.mot).length, mots ? cartes.length / 2 : 0); }
  assert.deepStrictEqual(J.CARTES.filter((c) => !icone(c[0])), []);
});
test('puzzle : les bords de deux pièces voisines s’emboîtent', () => {
  for (let n = 0; n < 12; n++) {
    const p = J.puzzle(n), en = (x, y) => p.pieces.find((q) => q.x === x && q.y === y); assert.strictEqual(p.pieces.length, p.l * p.c); assert.ok(fs.existsSync(path.join(__dirname, '../images/decors/4x3', p.decor + '.webp')), p.decor);
    for (const q of p.pieces) { const d = en(q.x + 1, q.y), b = en(q.x, q.y + 1); assert.strictEqual(q.bords[1], d ? -d.bords[3] : 0); assert.strictEqual(q.bords[2], b ? -b.bords[0] : 0); if (d) assert.ok(q.bords[1]); }
  }
});
test('mots : les lettres suffisent, l’image existe et rien n’est déjà écrit', () => {
  for (let n = 0; n < 16; n++) for (const q of J.mots(n)) { const reste = [...q.cartes]; for (const x of q.cases) { const i = reste.indexOf(x); assert.ok(i >= 0, q.lu); reste.splice(i, 1); } assert.ok(icone(q.image), q.image); assert.notStrictEqual(q.cartes.slice(0, q.cases.length).join(), q.cases.join()); assert.ok(J.juger(q, q.cases).every(Boolean)); }
});
test('trois en ligne : le chat joue toujours une case libre, et l’enfant peut gagner à chaque niveau', () => {
  for (let v = 1; v <= 4; v++) {
    const r = J.des(v); let gagnees = 0;
    for (let p = 0; p < 300; p++) { const g = Array(9).fill(null); let tour = p % 2 ? 'lui' : 'moi'; while (!J.gagnant(g) && J.libres(g).length) { const L = J.libres(g), i = tour === 'lui' ? J.reponse(g, v, r) : J.finir(g, 'moi') ?? J.finir(g, 'lui') ?? (g[4] ? L[Math.floor(r() * L.length)] : 4); assert.ok(L.includes(i)); g[i] = tour; tour = tour === 'lui' ? 'moi' : 'lui'; } const l = J.gagnant(g); if (l && g[l[0]] === 'moi') gagnees++; }
    assert.ok(gagnees > 60, `niveau ${v} : ${gagnees} sur 300`);
  }
});
test('une partie finie donne un panier et rend la suivante plus difficile', () => {
  const f = S.nouvelleFerme(), avant = f.recoltes; S.finirJeu(f, 'puzzle'); S.finirJeu(f, 'puzzle'); assert.strictEqual(f.recoltes, avant + 2); assert.strictEqual(f.jeux.puzzle, 2); assert.strictEqual(J.niveau(f.jeux.puzzle), 2);
  const d = S.vide(); d.fermes[0] = f; const g = S.lire(JSON.stringify(d)).fermes[0]; assert.deepStrictEqual(g.jeux, f.jeux);
  delete d.fermes[0].jeux; assert.deepStrictEqual(S.lire(JSON.stringify(d)).fermes[0].jeux, { memoire: 0, puzzle: 0, mots: 0, ligne: 0 });
});

test('les familles : six couples, et aucune carte ne va avec deux autres', () => {
  for (let n = 7; n < 60; n++) { const L = J.familles(n); assert.ok(L, 'familles ' + n); }
  const noms = J.FAMILLES.flatMap((c) => c.filter((x) => typeof x === 'string')); assert.strictEqual(new Set(noms).size, noms.length);
});
test('les phrases reviennent mélangées, jamais deux fois la même en premier', () => {
  for (let n = 7; n < 400; n++) { const a = J.phrases(n - 1), b = J.phrases(n); assert.strictEqual(b.length, 3); assert.strictEqual(new Set(b.map((x) => x[0])).size, 3); assert.notStrictEqual(a[0][0], b[0][0]); }
});
test('« Où jouer ? » : il y a toujours au moins une bonne case, et elle est libre', () => {
  for (let n = 0; n < 60; n++) for (let k = 0; k < 4; k++) { const p = J.position(n, k); assert.ok(p.bons.length); for (const i of p.bons) { assert.strictEqual(p.g[i], null); const g = [...p.g]; g[i] = p.genre === 'gagner' ? 'moi' : 'lui'; assert.ok(J.gagnant(g)); } }
});
test('un objet en main ne prend jamais le style d’un autre écran', () => { const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../css/jeu.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); for (const [, L] of css.matchAll(/([^{}]+)\{/g)) for (const q of L.split(',')) assert.ok(!/^\.(tenue|choisie|fixe|fini)(?![\w-])/.test(q.trim()), q.trim()); });

test('au puzzle, une pièce déjà rangée ne compte pas une seconde fois', () => {
  const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/maison.js'), 'utf8'), ranger = source.match(/function ranger\(p\) \{[^\n]*/)[0];
  assert.match(ranger, /^function ranger\(p\) \{ if \(p\.fixe \|\| L\.fini\) return;/); assert.ok(!ranger.includes('poses++'), 'le compte vient des pièces en place');
});
