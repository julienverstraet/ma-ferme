const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const dire = require('../js/prononcer.js');

test('« œ » est écrit en deux lettres, que toutes les voix savent lire', () => {
  for (const [ecrit, lu] of [['Un œuf, douze œufs.', 'Un oeuf, douze oeufs.'], ['le bœuf, ton cœur', 'le boeuf, ton coeur'], ['Œuf frais', 'Oeuf frais']]) assert.equal(dire(ecrit), lu);
});
test('les questions et les mots composés se lisent sans épeler', () => {
  for (const [ecrit, lu] of [['Combien d’œufs pond-elle ?', 'Combien d’oeufs pond telle ?'], ['A-t-il faim ? Peut-on l’aider ?', 'A til faim ? Peut thon l’aider ?'], ['Sont-ils prêts ? Font-elles du lait ?', 'Sont til prêts ? Font telle du lait ?'], ['Qu’est-ce que c’est ? Veux-tu l’arc-en-ciel ?', 'Qu’est-ce que c’est ? Veux tu l’arc en ciel ?'], ['Un pique-nique, au-delà du pré : pose-le.', 'Un pique nique, au delà du pré : pose le.']]) assert.equal(dire(ecrit), lu);
});
test('« poney » se lit « poné », avec ou sans majuscule', () => {
  for (const [ecrit, lu] of [['Le poney a faim.', 'Le poné a faim.'], ['Poneys et poneys', 'Ponés et ponés'], ['l’abri du poney !', 'l’abri du poné !']]) assert.equal(dire(ecrit), lu);
});
test('aucune phrase du jeu ne garde « œ » ni un trait d’union dans un mot', () => {
  const dossier = path.join(__dirname, '../js');
  for (const f of fs.readdirSync(dossier).filter((n) => n.endsWith('.js') && n !== 'prononcer.js')) for (const [, t] of fs.readFileSync(path.join(dossier, f), 'utf8').matchAll(/'([^'\n]*[ ’][^'\n]*)'/g)) assert.doesNotMatch(dire(t), /œ|\p{L}-(?!ce(?!\p{L}))\p{L}/iu, `${f} : ${t}`);
});
