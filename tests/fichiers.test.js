// Lancer depuis le dossier Farm : node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

test('la liste des fichiers gardés hors connexion est à jour (sinon : python3 outils/fichiers.py)', () => {
  const racine = path.join(__dirname, '..'), self = {};
  new Function('self', fs.readFileSync(path.join(racine, 'fichiers.js'), 'utf8'))(self);
  const vus = ['css', 'images', 'js', 'polices'].flatMap((d) => fs.readdirSync(path.join(racine, d), { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && !e.name.endsWith('.jpg')).map((e) => path.relative(racine, path.join(e.parentPath, e.name)).split(path.sep).join('/')));
  assert.deepEqual([...self.FICHIERS].sort(), [...vus, 'index.html', 'manifest.webmanifest'].sort());
  /* Une empreinte fausse empêcherait le jeu de se garder sur l'appareil. */
  assert.deepEqual(self.FICHIERS.filter((f, i) => createHash('sha256').update(fs.readFileSync(path.join(racine, f))).digest('hex').slice(0, 16) !== self.EMPREINTES[i]), []);
});
