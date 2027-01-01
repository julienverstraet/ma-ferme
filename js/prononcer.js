/* Ce que dit la voix : la phrase reste bien écrite à l'écran, mais certaines voix d'appareil lisent mal « œ » (« œufs » devient « uf ») et épellent autour des traits d'union (« dure-t-il » devient « dure té il »).
   Avant de lire, on écrit donc ces mots autrement. Rien d'affiché ne change. Mesuré avec la voix Hortense de Windows : « est-ce » doit garder son trait d'union (sinon « esseu »). */
(function (racine) {
  'use strict';
  const FIN = '(?![\\p{L}])', SUJETS = { il: 'til', ils: 'til', elle: 'telle', elles: 'telle', on: 'thon' };      // « thon » et non « ton », qui ajoute un « n » devant une voyelle
  const LIAISON = new RegExp(`(?:-t-|(?<=[td])-)(ils?|elles?|on)${FIN}`, 'giu');       // « a-t-il », « peut-on » : le « t » s'entend avec le mot d'après
  const TRAIT = new RegExp(`(?<=[\\p{L}\\d])-(?!ce${FIN})(?=[\\p{L}\\d])`, 'giu');
  const PONEY = new RegExp(`(?<![\\p{L}])(p)oney(s?)${FIN}`, 'giu');      // « poney » se lisait « ponnè »
  function prononcer(phrase) {
    return String(phrase).normalize('NFC').replace(/[\u2010\u2011]/g, '-').replace(/œ/g, 'oe').replace(/Œ/g, 'Oe')
      .replace(PONEY, (_, p, fin) => `${p}oné${fin}`).replace(LIAISON, (_, s) => ` ${SUJETS[s.toLowerCase()]}`).replace(TRAIT, ' ')
      .replace(/[«»]/g, ' ').replace(/[ \u00a0\u202f]+/g, ' ').trim();
  }
  racine.Prononcer = prononcer;
  if (typeof module !== 'undefined') module.exports = prononcer;
})(typeof window !== 'undefined' ? window : globalThis);
