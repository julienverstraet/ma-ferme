/* Aucun animal ne traverse un objet, quel que soit l'état de l'atelier. */
const test = require('node:test'), assert = require('node:assert'), C = require('../js/chemins.js');
const sol = { x0: 0, x1: 1, y0: 0, y1: 1 }, boite = { x0: .4, x1: .6, y0: .3, y1: .7 };
const suivi = (a, L, obstacles) => { let p = a; for (const q of L) { if (!C.direct(p, q, obstacles)) return false; p = q; } return true; };

test('le chemin est direct quand rien ne gêne, et contourne sinon', () => {
  const a = { x: .1, y: .5 }, b = { x: .9, y: .5 };
  assert.deepStrictEqual(C.trajet(a, b, [], sol), [b]);
  const L = C.trajet(a, b, [boite], sol); assert.ok(L.length >= 2); assert.ok(suivi(a, L, [boite]));
});
test('pas de passage, pas de chemin', () => {
  const mur = { x0: .4, x1: .6, y0: -1, y1: 2 };
  assert.strictEqual(C.trajet({ x: .1, y: .5 }, { x: .9, y: .5 }, [mur], sol), null);
  assert.strictEqual(C.trajet({ x: .1, y: .5 }, { x: .5, y: .5 }, [boite], sol), null);
});
test('surpris par un objet, l’animal en sort au plus court', () => {
  const p = C.sortie({ x: .42, y: .5 }, [boite], sol); assert.ok(C.libre(p, [boite])); assert.ok(p.x < .4 && Math.abs(p.y - .5) < 1e-9);
  const L = C.trajet({ x: .42, y: .5 }, { x: .1, y: .5 }, [boite], sol); assert.strictEqual(L.length, 1);
});
test('mille trajets au hasard entre des objets : jamais une patte dedans', () => {
  let n = 7; const h = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1000; i++) {
    const objets = Array.from({ length: 6 }, () => { const x = h(), y = h(); return { x0: x, x1: x + .05 + h() * .2, y0: y, y1: y + .05 + h() * .2 }; });
    const a = C.sortie({ x: h(), y: h() }, objets, sol), b = { x: h(), y: h() }, L = C.libre(a, objets) && C.trajet(a, b, objets, sol);
    if (L) assert.ok(suivi(a, L, objets));
  }
});
