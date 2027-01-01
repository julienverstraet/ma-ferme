/* Lancer le jeu l'écran debout, puis le coucher : le message « Tourne ton écran » (fond vert) doit toujours disparaître, même quand le navigateur donne ses mesures en retard ou ne prévient pas.
   Vu par Julien sur Safari (iPad), puis sur Vivaldi (iPhone). On imite ici un navigateur, avec une horloge que l'on avance à la main. */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const code = fs.readFileSync(path.join(__dirname, '../js/plein-ecran.js'), 'utf8'), DEBOUT = [393, 659], COUCHE = [852, 307];

function appareil([l, h], doigt = true, memoire = {}) {
  let t = 0, n = 0; const minuteries = new Map(), ecoutes = {}, medias = [], page = { dataset: {}, toggleAttribute() {}, style: { setProperty() {} } }, ecran = { scrollTop: 0 };
  const e = { innerWidth: l, innerHeight: h, vrai: [l, h], dessins: 0, recharges: 0, t: () => t };
  const ecouter = (ou) => (nom, fn) => { (ecoutes[ou + nom] = ecoutes[ou + nom] || []).push(fn); };
  const jeu = { firstElementChild: ecran, style: { set display(v) { if (v === 'none') e.dessins++; } }, offsetHeight: 1, getBoundingClientRect: () => ({ top: 0, left: 0, width: e.innerWidth, height: e.innerHeight }) };
  const planifier = (fn, ms, repete) => { minuteries.set(++n, { fn, quand: t + (ms || 0), repete: repete ? ms : 0 }); return n; }, annuler = (i) => minuteries.delete(i);
  const w = { addEventListener: ecouter('w'), visualViewport: { addEventListener: ecouter('v') }, scrollTo() {}, get innerWidth() { return e.innerWidth; }, get innerHeight() { return e.innerHeight; } }; w.self = w.top = w;
  const media = (q) => ({ get matches() { return /pointer: coarse/.test(q) ? doigt : /orientation: portrait/.test(q) ? e.media[1] > e.media[0] : /orientation: landscape/.test(q) ? e.media[0] >= e.media[1] : false; }, addEventListener: ecouter('m' + q), addListener() {} }); e.media = [l, h];
  const document = { documentElement: page, body: { scrollTop: 0 }, activeElement: { tagName: 'BODY' }, hidden: false, getElementById: () => jeu, querySelector: () => null, addEventListener: ecouter('d') };
  vm.runInNewContext(code, { window: w, document, location: { protocol: 'file:', hostname: '', reload() { e.recharges++; } }, sessionStorage: { getItem: (k) => memoire[k] || null, setItem(k, v) { memoire[k] = v; } }, Date: { now: () => 1e12 + t }, navigator: { vendor: 'Apple Computer, Inc.', maxTouchPoints: 5 }, matchMedia: media, screen: {}, setTimeout: (f, ms) => planifier(f, ms), clearTimeout: annuler, setInterval: (f, ms) => planifier(f, ms, true), clearInterval: annuler, requestAnimationFrame: (f) => planifier(f, 16), Node: {}, console });
  w.Rotation.recouche(() => { e.redessine = (e.redessine || 0) + 1; });
  e.sens = () => page.dataset.sens; e.prevenir = (nom) => (ecoutes[nom] || []).slice().forEach((f) => f({}));
  e.avancer = (ms) => { const fin = t + ms; for (;;) { const [i, m] = [...minuteries].filter(([, q]) => q.quand <= fin).sort((a, b) => a[1].quand - b[1].quand)[0] || []; if (!m) break; t = m.quand; if (m.repete) m.quand += m.repete; else minuteries.delete(i); m.fn(); } t = fin; };
  e.mesures = ([a, b]) => { e.innerWidth = a; e.innerHeight = b; e.media = [a, b]; };
  return e;
}
const fini = (e, quoi) => { assert.strictEqual(e.sens(), 'couche', `${quoi} : le fond vert reste`); assert.ok(e.redessine >= 1, `${quoi} : l’écran n’est pas refait`); assert.ok(e.dessins >= 1, `${quoi} : rien n’est repeint`); };

test('lancé debout puis couché : cas normal', () => { const e = appareil(DEBOUT); assert.strictEqual(e.sens(), 'debout'); e.avancer(3000); e.mesures(COUCHE); e.prevenir('wresize'); e.avancer(1000); fini(e, 'normal'); });
test('le navigateur prévient avant de donner les bonnes mesures', () => { for (const retard of [100, 600, 1500, 4000]) { const e = appareil(DEBOUT); e.avancer(2000); e.prevenir('worientationchange'); e.prevenir('wresize'); e.avancer(retard); e.mesures(COUCHE); e.avancer(1500); fini(e, `mesures ${retard} ms après`); } });
test('le navigateur ne prévient pas du tout', () => { const e = appareil(DEBOUT); e.avancer(5000); e.mesures(COUCHE); e.avancer(1500); fini(e, 'sans prévenir'); });
test('une seule des deux mesures est à jour', () => { for (const m of [[852, 659], [393, 307]]) { const e = appareil(DEBOUT); e.avancer(1000); e.innerWidth = m[0]; e.innerHeight = m[1]; e.media = COUCHE; e.prevenir('wresize'); e.avancer(1500); fini(e, String(m)); } });
test('seule la règle CSS connaît le nouveau sens', () => { const e = appareil(DEBOUT); e.avancer(1000); e.media = COUCHE; e.prevenir('wresize'); e.avancer(1500); fini(e, 'mesures jamais corrigées'); });
test('on peut redresser l’écran, puis le recoucher, dix fois', () => { const e = appareil(COUCHE); for (let i = 0; i < 10; i++) { e.mesures(DEBOUT); e.prevenir('wresize'); e.avancer(1500); assert.strictEqual(e.sens(), 'debout'); e.mesures(COUCHE); e.avancer(1500); assert.strictEqual(e.sens(), 'couche'); } assert.strictEqual(e.redessine, 10); });
test('sur ordinateur, une fenêtre haute et étroite ne demande jamais de tourner', () => { const e = appareil([600, 900], false); e.avancer(3000); assert.strictEqual(e.sens(), 'couche'); });
test('image restée vide après la rotation (Vivaldi sur iPhone) : lancé debout et jamais touché, le jeu se recharge une seule fois', () => {
  const memoire = {}, e = appareil(DEBOUT, true, memoire); e.avancer(3000); e.mesures(COUCHE); e.prevenir('wresize'); e.avancer(5000); assert.strictEqual(e.recharges, 1);
  const suite = appareil(COUCHE, true, memoire); suite.avancer(5000); assert.strictEqual(suite.recharges, 0, 'relancé couché : rien à recharger');
  const boucle = appareil(DEBOUT, true, memoire); boucle.avancer(500); boucle.mesures(COUCHE); boucle.prevenir('wresize'); boucle.avancer(4000); assert.strictEqual(boucle.recharges, 0, 'jamais deux fois de suite');
});
test('partie commencée : la rotation ne recharge pas, le travail en cours reste', () => { const e = appareil(COUCHE); e.avancer(1000); e.prevenir('dpointerdown'); e.mesures(DEBOUT); e.prevenir('wresize'); e.avancer(1500); e.mesures(COUCHE); e.prevenir('wresize'); e.avancer(5000); assert.strictEqual(e.sens(), 'couche'); assert.strictEqual(e.recharges, 0); });
test('écran redressé avant la fin : pas de rechargement debout', () => { const e = appareil(DEBOUT); e.avancer(1000); e.mesures(COUCHE); e.prevenir('wresize'); e.avancer(300); e.mesures(DEBOUT); e.prevenir('wresize'); e.avancer(1500); assert.strictEqual(e.recharges, 0); });
