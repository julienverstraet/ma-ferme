/* Le lancement ne montre jamais un écran vide : tant que le jeu n'est pas arrivé, index.html affiche « La ferme arrive… » ; un fichier manquant fait recharger deux fois, puis propose « Recommencer ».
   Vu par Julien sur Vivaldi (iPhone) : « Seulement un fond vert après avoir tourné. » */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const page = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), code = /<script>([\s\S]*?)<\/script>/.exec(page)[1];

function lancer({ arrive, memoire = {}, prive = false }) {
  const minuteries = [], texte = { textContent: 'La ferme arrive…' }, bouton = { hidden: true }; let recharges = 0, charge = null;
  const document = { querySelector: (q) => (q === '.depart button' ? bouton : q === '.depart p' ? texte : arrive ? null : {}) };
  const stockage = { getItem: (k) => { if (prive) throw new Error('refusé'); return memoire[k] || null; }, setItem(k, v) { memoire[k] = v; }, removeItem(k) { delete memoire[k]; } };
  vm.runInNewContext(code, { document, window: { addEventListener: (_, f) => { charge = f; } }, sessionStorage: stockage, location: { reload() { recharges++; } }, setTimeout: (f, ms) => minuteries.push([ms, f]) });
  return { charger() { charge(); }, attendre(ms) { for (const [q, f] of minuteries.splice(0)) if (q <= ms) f(); }, bouton, texte, memoire, get recharges() { return recharges; } };
}

test('l’écran d’attente est dans la page, avant tous les scripts', () => { assert.match(page, /<main id="jeu"[^>]*><div class="ecran attente depart"/); assert.ok(page.indexOf('attente depart') < page.indexOf('<script')); });
test('le jeu arrive : rien à recharger, et le compteur repart de zéro', () => { const p = lancer({ arrive: true, memoire: { 'ma-ferme-depart': '1' } }); p.charger(); p.attendre(40000); assert.equal(p.recharges, 0); assert.ok(p.bouton.hidden); assert.deepEqual(p.memoire, {}); });
test('un fichier manque : deux rechargements, puis le bouton', () => { const memoire = {}; for (let i = 0; i < 2; i++) { const p = lancer({ memoire }); p.charger(); p.attendre(5000); assert.equal(p.recharges, 1); } const p = lancer({ memoire }); p.charger(); p.attendre(5000); assert.equal(p.recharges, 0); assert.equal(p.bouton.hidden, false); p.bouton.onclick(); assert.equal(p.recharges, 1); });
test('navigation privée : le bouton tout de suite, sans boucle', () => { const p = lancer({ prive: true }); p.charger(); p.attendre(5000); assert.equal(p.recharges, 0); assert.equal(p.bouton.hidden, false); });
test('chargement très long : le bouton après 30 secondes', () => { const p = lancer({}); p.attendre(30000); assert.equal(p.bouton.hidden, false); assert.equal(p.recharges, 0); });
test('les gros fichiers ne retardent pas le premier écran', () => { assert.ok(!/(engins|remorque|chargeur|construire|chien|sons)-donnees\.js"|-images\.js"/.test(page)); const s = [...page.matchAll(/src="(js\/[^"]+)"/g)].reduce((t, m) => t + fs.statSync(path.join(__dirname, '..', m[1])).size, 0); assert.ok(s < 1.35e6, `${s} octets avant le premier écran`); });
test('un atelier différé arrive toujours après ceux dont il se sert', () => { const s = fs.readFileSync(path.join(__dirname, '../js/suite.js'), 'utf8'), A = eval(/const AUTRES = (\[[^\]]*\])/.exec(s)[1]), D = eval(`(${/const SUIT = (\{[^}]*\})/.exec(s)[1]})`); for (const [n, L] of Object.entries(D)) for (const x of L) assert.ok(A.indexOf(x) >= 0 && A.indexOf(x) < A.indexOf(n), `${x} avant ${n}`); for (const n of A) assert.ok(!page.includes(`js/${n}.js`), n); });
