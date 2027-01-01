/* Les quatre jeux de la maison : niveaux, mots, pièces et adversaire. Rien que des calculs, sans affichage (écrans : js/maison.js). Essayé par tests/jeux.test.js.
   f.jeux[id] : nombre de parties finies. Chaque partie finie rend la suivante un peu plus difficile, jusqu'à 4 étoiles. */
(function (racine) {
  'use strict';
  const IDS = ['memoire', 'puzzle', 'mots', 'ligne'];
  const niveau = (n) => Math.min(4, 1 + Math.floor(n / 2));
  /* Hasard que l'on peut rejouer : la même partie se retrouve si on quitte puis revient. */
  function des(graine) { let a = (graine * 2654435761 + 97) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const melanger = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* --- La mémoire --- [image, nom lu sur la carte, bruit] */
  const CARTES = [['poule', 'la poule', 'poule'], ['vache', 'la vache', 'vache'], ['mouton', 'le mouton', 'mouton'], ['canard', 'le canard', 'canard'], ['lapin', 'le lapin', 'lapin'], ['chevre', 'la chèvre'], ['poney', 'le poney'], ['oie', 'l’oie', 'oie'], ['chat-roux', 'le chat', 'chat'], ['chien-noir', 'le chien', 'chien'],
    ['carotte', 'la carotte'], ['tomate', 'la tomate'], ['salade', 'la salade'], ['citrouille', 'la citrouille'], ['fraise', 'la fraise'], ['radis', 'le radis'], ['d-pomme', 'les pommes'], ['d-pain', 'le pain'], ['d-miel', 'le miel'], ['d-fromage', 'le fromage'], ['tracteur-bleu', 'le tracteur'], ['brouette', 'la brouette'], ['arrosoir', 'l’arrosoir'], ['moissonneuse', 'la moissonneuse']];
  const PAIRES = [4, 6, 8, 8];
  /* Au niveau 4, une image va avec son mot : il faut lire. */
  function memoire(n) {
    const r = des(n + 11), v = niveau(n), choix = melanger(n < 1 ? CARTES.slice(0, 10) : CARTES, r).slice(0, PAIRES[v - 1]);
    return { mots: v === 4, cartes: melanger(choix.flatMap(([image, nom, bruit]) => [{ image, nom, bruit, mot: false }, { image, nom, bruit, mot: v === 4 }]), r) };
  }

  /* Après le niveau 4, au choix : les familles. Une image va avec ce qu'elle devient ; jamais deux réponses possibles dans la même partie. */
  const FAMILLES = [['d-ble', 'le blé', 'd-farine', 'la farine'], ['d-lait', 'le lait', 'd-fromage', 'le fromage'], ['d-laine', 'la laine', 'bonnet', 'le bonnet'], ['d-pomme', 'les pommes', 'd-jus', 'le jus'], ['l-rucher', 'la ruche', 'd-miel', 'le miel'], ['poule', 'la poule', 'd-oeufs', 'les œufs'], ['herbe', 'l’herbe', 'd-foin', 'le foin'], ['d-feuilles', 'les feuilles', 'd-compost', 'le compost'], ['citrouille', 'la citrouille', 'd-soupe', 'la soupe']];
  function familles(n) {
    const r = des(n + 71), choix = melanger(FAMILLES, r).slice(0, 6);
    return { familles: true, couples: choix, cartes: melanger(choix.flatMap(([a, na, b, nb], k) => [{ image: a, nom: na, paire: k }, { image: b, nom: nb, paire: k }]), r) };
  }

  /* --- Le puzzle --- */
  const TAILLES = [[3, 2], [3, 3], [4, 3], [5, 4]];
  const TABLEAUX = [['ferme', 'La ferme'], ['pre', 'Le pré'], ['verger-automne', 'Le verger en automne'], ['cuisine', 'La cuisine'], ['cour', 'La cour'], ['ferme-hiver', 'La ferme sous la neige'], ['marche', 'Le marché'], ['rucher', 'Le rucher'], ['enclos-printemps', 'Le pré au printemps'], ['moulin', 'Le moulin'], ['ferme-automne', 'La ferme en automne'], ['verger-printemps', 'Le verger en fleurs']];
  /* bords : pour chaque pièce, 0 (droit), 1 (bosse) ou -1 (creux), dans l'ordre haut, droite, bas, gauche. */
  function puzzle(n) {
    const r = des(n + 23), [l, c] = TAILLES[niveau(n) - 1], [decor, nom] = TABLEAUX[n % TABLEAUX.length], pieces = [], V = [], H = [];
    for (let y = 0; y < c; y++) { V.push(Array.from({ length: l - 1 }, () => (r() < .5 ? 1 : -1))); H.push(Array.from({ length: l }, () => (r() < .5 ? 1 : -1))); }
    for (let y = 0; y < c; y++) for (let x = 0; x < l; x++) pieces.push({ x, y, bords: [y ? -H[y - 1][x] : 0, x < l - 1 ? V[y][x] : 0, y < c - 1 ? H[y][x] : 0, x ? -V[y][x - 1] : 0] });
    return { decor, nom, l, c, pieces, ordre: melanger(pieces.map((_, i) => i), r) };
  }

  /* --- Les mots --- [mot, image, avec son article] */
  const MOTS = [
    [['OIE', 'oie', 'l’oie'], ['CHAT', 'chat-roux', 'le chat'], ['POULE', 'poule', 'la poule'], ['VACHE', 'vache', 'la vache'], ['LAPIN', 'lapin', 'le lapin'], ['PONEY', 'poney', 'le poney'], ['PAIN', 'd-pain', 'le pain'], ['MIEL', 'd-miel', 'le miel'], ['LAIT', 'd-lait', 'le lait'], ['SEAU', 'seau', 'le seau'], ['CHIEN', 'chien-noir', 'le chien'], ['RADIS', 'radis', 'le radis']],
    [['CANARD', 'canard', 'le canard'], ['MOUTON', 'mouton', 'le mouton'], ['CHÈVRE', 'chevre', 'la chèvre'], ['TOMATE', 'tomate', 'la tomate'], ['SALADE', 'salade', 'la salade'], ['FRAISE', 'fraise', 'la fraise'], ['BEURRE', 'd-beurre', 'le beurre'], ['FARINE', 'd-farine', 'la farine'], ['PELLE', 'pelle', 'la pelle'], ['TARTE', 'e-tarte', 'la tarte'], ['COFFRE', 'e-coffre', 'le coffre'], ['RÂTEAU', 'rateau', 'le râteau']],
    [['CAROTTE', 'carotte', 'la carotte'], ['CHAPEAU', 'e-chapeau', 'le chapeau'], ['FROMAGE', 'd-fromage', 'le fromage'], ['TRACTEUR', 'tracteur-bleu', 'le tracteur'], ['BROUETTE', 'brouette', 'la brouette'], ['ARROSOIR', 'arrosoir', 'l’arrosoir'], ['REMORQUE', 'remorque', 'la remorque'], ['GUIRLANDE', 'guirlande', 'la guirlande'], ['CITROUILLE', 'citrouille', 'la citrouille'], ['TOURNESOL', 'tournesol', 'le tournesol']],
  ];
  /* Niveau 4 : remettre les mots d'une phrase dans l'ordre. */
  const PHRASES = [['La poule pond un œuf blanc.', 'poule'], ['Le mouton mange de l’herbe.', 'mouton'], ['Le fermier conduit son tracteur rouge.', 'moissonneuse'], ['Les canards nagent sur l’étang.', 'canard'], ['Le chat dort près du feu.', 'chat-roux'], ['Les abeilles font du bon miel.', 'd-miel'], ['On arrose les salades le matin.', 'arrosoir'], ['Le chien garde les moutons.', 'chien-noir'], ['La vache donne beaucoup de lait.', 'vache'], ['Les pommes tombent en automne.', 'd-pomme'], ['Le lapin adore les carottes.', 'lapin'], ['Le pain cuit dans le four.', 'd-pain'],
    ['Je tiens la pelle par le manche.', 'pelle'], ['La charrue retourne bien la terre.', 'charrue'], ['Je range les œufs tout en haut.', 'd-oeufs'], ['Le chien rapporte toujours sa balle.', 'chien-noir'], ['Je passe la brosse tout doucement.', 'brosse'], ['La laine devient un long fil.', 'd-laine'], ['Je verse le lait dans le bidon.', 'd-lait'], ['Le tracteur recule très lentement.', 'tracteur-bleu'],
    ['La meule écrase les grains de blé.', 'l-moulin'], ['Je pose le seau sous la vache.', 'seau'], ['Le semoir sème les petites graines.', 'semoir'], ['On cueille les tomates bien rouges.', 'tomate'], ['Je ferme bien la barrière blanche.', 'l-enclos'], ['La poule picore près du panier.', 'poule'], ['Un client achète deux pots de miel.', 'd-miel']];
  /* Les phrases vont par trois. Quand toutes ont servi, on refait d'autres groupes ; une série ne commence jamais comme celle d'avant. */
  function phrases(n) {
    const k = Math.max(0, n - 6), parts = Math.floor(PHRASES.length / 3), ordre = (c) => { if (!c) return PHRASES; const L = melanger(PHRASES, des(c * 131 + 5)), avant = ordre(c - 1)[(parts - 1) * 3]; if (L[0] === avant) L.push(L.shift()); return L; };
    return ordre(Math.floor(k / parts) % 40).slice(k % parts * 3, k % parts * 3 + 3);
  }
  const ALPHABET = 'AEIOULNRSTMPCDBG';
  function mots(n) {
    const v = niveau(n), r = des(n + 37), combien = v === 4 ? 3 : 4, L = MOTS[Math.min(v, 3) - 1], debut = n * combien % L.length, pris = v === 4 ? phrases(n) : Array.from({ length: combien }, (_, i) => L[(debut + i) % L.length]);
    return pris.map((q) => {
      if (v === 4) { const bouts = q[0].split(' '); let m = melanger(bouts, r); if (m.join() === bouts.join()) m = [...m.slice(1), m[0]]; return { phrase: true, lu: q[0], image: q[1], cases: bouts, cartes: m }; }
      const cases = [...q[0]], plus = melanger([...ALPHABET].filter((x) => !cases.includes(x)), r).slice(0, v - 1); let m = melanger([...cases, ...plus], r); if (m.join('').startsWith(q[0])) m.reverse();
      return { phrase: false, lu: q[2], image: q[1], cases, cartes: m };
    });
  }
  /* Ce qui est juste dans une réponse : une liste de oui et de non. Deux mots pareils peuvent s'échanger. */
  const juger = (q, reponse) => q.cases.map((x, i) => reponse[i] === x);

  /* --- Trois en ligne --- grille : 9 cases, null, 'moi' ou 'lui'. Premier à deux manches gagnées. */
  const LIGNES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const gagnant = (g) => LIGNES.find(([a, b, c]) => g[a] && g[a] === g[b] && g[a] === g[c]) || null;
  const libres = (g) => g.flatMap((x, i) => (x ? [] : [i]));
  const finir = (g, qui) => { const l = LIGNES.find((t) => t.filter((i) => g[i] === qui).length === 2 && t.some((i) => !g[i])); return l ? l.find((i) => !g[i]) : null; };
  /* Le chat joue de mieux en mieux, mais il se laisse toujours surprendre de temps en temps. */
  function reponse(g, v, hasard = Math.random) {
    const L = libres(g); if (!L.length) return null; const malin = [0, .3, .5, .65][v - 1], x = finir(g, 'lui'), y = finir(g, 'moi');
    if (x !== null && hasard() < .45 + malin / 2) return x; if (y !== null && hasard() < .25 + malin * .8) return y;
    if (hasard() < malin) { if (!g[4]) return 4; const coins = [0, 2, 6, 8].filter((i) => !g[i]); if (coins.length) return coins[Math.floor(hasard() * coins.length)]; }
    return L[Math.floor(hasard() * L.length)];
  }

  /* Après le niveau 4, au choix : une grille déjà commencée. Plusieurs cases peuvent être bonnes. */
  const QUESTIONS = { gagner: 'Où ta poule peut-elle gagner ?', garder: 'Le chat va gagner ! Où l’arrêter ?', chat: 'Où le chat peut-il gagner ?' };
  const gagnantes = (g, qui) => libres(g).filter((i) => { const s = [...g]; s[i] = qui; return gagnant(s); });
  function position(n, k) {
    const r = des(n * 17 + k * 7 + 301), genre = ['gagner', 'garder', 'chat'][(n + k) % 3];
    for (;;) {
      const g = Array(9).fill(null), coups = genre === 'chat' ? [3, 5, 7][Math.floor(r() * 3)] : [4, 6][Math.floor(r() * 2)], L = melanger([0, 1, 2, 3, 4, 5, 6, 7, 8], r); for (let i = 0; i < coups; i++) g[L[i]] = i % 2 ? 'lui' : 'moi';
      if (gagnant(g)) continue; const moi = gagnantes(g, 'moi'), lui = gagnantes(g, 'lui');
      const bons = genre === 'gagner' ? moi : genre === 'chat' ? lui : moi.length || lui.length !== 1 ? [] : lui; if (bons.length) return { g, genre, question: QUESTIONS[genre], bons };
    }
  }

  const api = { FAMILLES, familles, phrases, position, IDS, niveau, des, melanger, CARTES, MOTS, PHRASES, TABLEAUX, memoire, puzzle, mots, juger, LIGNES, gagnant, libres, finir, reponse };
  racine.Jeux = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
