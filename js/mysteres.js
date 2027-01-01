/* Les enquêtes, de la plus facile à la plus difficile : l'histoire, les indices et les solutions. Rien que des calculs, sans affichage (écrans : js/enquetes.js et js/enquetes-plus.js).
   niveau : 1 à 4 étoiles. genre : 'traces' (les trois premières), 'suspects', 'cachette', 'message', 'plan', 'coffre' ou 'trouver' (quatre choses qui se ressemblent, une seule va avec les trois indices).
   f.enquetes.n avance d'une enquête à la fois ; après la dernière, on recommence avec d'autres solutions. Essayé par tests/mysteres.test.js. */
(function (racine) {
  'use strict';
  /* Ce que l'on sait de chaque suspect. pied : forme de la trace ; corps : ce qu'il perd ; robe : sa couleur. */
  const TRAITS = {
    vache: { nom: 'La vache', pied: 'fendu', taille: 'grand', corps: 'poils', robe: 'tachete', elle: true },
    poney: { nom: 'Le poney', pied: 'rond', taille: 'grand', corps: 'poils', robe: 'brun' },
    chevre: { nom: 'La chèvre', pied: 'fendu', taille: 'moyen', corps: 'poils', robe: 'blanc', elle: true },
    mouton: { nom: 'Le mouton', pied: 'fendu', taille: 'moyen', corps: 'laine', robe: 'blanc' },
    lapin: { nom: 'Le lapin', pied: 'saut', taille: 'petit', corps: 'poils', robe: 'gris' },
    oie: { nom: 'L’oie', pied: 'palme', taille: 'petit', corps: 'plumes', robe: 'blanc', elle: true },
    canard: { nom: 'Le canard', pied: 'palme', taille: 'petit', corps: 'plumes', robe: 'gris' },
    poule: { nom: 'La poule', pied: 'doigts', taille: 'petit', corps: 'plumes', robe: 'roux', elle: true },
    chat: { nom: 'Le chat', pied: 'patte', taille: 'petit', corps: 'poils', robe: null },
    chien: { nom: 'Le chien', pied: 'patte', taille: 'moyen', corps: 'poils', robe: null },
  };
  const MOTS = {
    pied: { titre: 'Des traces de pas', fendu: 'Un sabot fendu en deux.', rond: 'Un sabot rond, d’un seul morceau.', saut: 'Deux longues marques et deux petites : cet animal saute.', palme: 'Un pied palmé : il y a de la peau entre les doigts.', doigts: 'Trois doigts fins devant, et un derrière.', patte: 'Quatre petits doigts ronds et un gros coussin.' },
    taille: { titre: 'À quelle hauteur ?', grand: 'La trace est plus haute que ta tête : il est très grand.', moyen: 'La trace est à la hauteur de ton ventre : il est de taille moyenne.', petit: 'La trace est tout en bas : il est petit, plus bas que ton genou.' },
    corps: { titre: 'C’est resté accroché', poils: 'Ce sont des poils.', laine: 'C’est de la laine, toute frisée.', plumes: 'C’est une plume !' },
    robe: { titre: 'De quelle couleur ?', blanc: 'C’est tout blanc.', tachete: 'Il y a du blanc et du noir.', brun: 'C’est brun, couleur caramel.', gris: 'C’est gris.', roux: 'C’est roux, comme une feuille d’automne.' },
    non: { titre: 'Ce qu’il n’y a pas', plumes: 'Pas une seule plume par terre : ce n’est pas un oiseau.' },
  };
  /* Ce que dit un suspect quand un indice ne lui va pas. */
  const ECART = {
    pied: { fendu: 'n’a pas de sabot fendu en deux', rond: 'n’a pas de sabot rond', saut: 'ne saute pas comme cela', palme: 'n’a pas les pieds palmés', doigts: 'n’a pas ces doigts fins', patte: 'n’a pas de coussins sous les pattes' },
    taille: { grand: 'n’est pas aussi grand', moyen: 'n’a pas la bonne taille', petit: 'est trop grand' }, corps: { poils: 'n’a pas de poils', laine: 'n’a pas de laine', plumes: 'n’a pas de plumes' },
    robe: { blanc: 'n’a pas cette couleur', tachete: 'n’a pas ces couleurs', brun: 'n’a pas cette couleur', gris: 'n’a pas cette couleur', roux: 'n’a pas cette couleur' }, non: { plumes: 'a des plumes' },
  };
  const FEMININ = { 'n’est pas aussi grand': 'n’est pas aussi grande', 'est trop grand': 'est trop grande' };

  /* places : où se cachent les indices, dans l'ordre de `indices` ; chemin : les traces de pas ; fin : où apparaît le coupable [x, y du bas, largeur]. */
  const CAS = [
    { id: 'carottes', niveau: 1, genre: 'traces', titre: 'Qui a croqué les carottes ?' },
    { id: 'poussin', niveau: 1, genre: 'traces', titre: 'Où est caché le poussin ?' },
    { id: 'grain', niveau: 1, genre: 'traces', titre: 'Qui a renversé le grain ?' },
    { id: 'pommes', niveau: 2, genre: 'suspects', decor: 'verger-automne', alt: 'Le verger, avec son grand pommier', titre: 'Qui a mangé les pommes ?', suspects: ['lapin', 'vache', 'mouton', 'poney', 'chevre'], coupables: ['chevre', 'vache'], indices: ['pied', 'taille', 'corps', 'reste'],
      chemin: [[.06, .89], [.14, .92], [.22, .90], [.30, .925]], places: [null, [.585, .33], [.70, .50], [.425, .825]], reste: ['d-pomme', 'La caisse de pommes est presque vide. Quelqu’un avait très faim !'], fin: [.70, .97, .22],
      mot: { chevre: 'La chèvre s’est mise debout pour attraper les pommes. Quelle gourmande !', vache: 'La vache adore les pommes. On lui en garde une belle pour demain !' } },
    { id: 'cle', niveau: 2, genre: 'cachette', decor: 'cuisine', alt: 'La cuisine de la ferme', titre: 'Où est la clé de la grange ?', objet: 'e-cle', lieux: [
      { nom: 'La caisse en bois', x: .225, y: .655, l: .25, haut: .13, dit: ['Cherche du côté gauche.', 'Ce n’est pas quelque chose qui chauffe.', 'C’est en bois. On y range les légumes.'] },
      { nom: 'Les petits bols', x: .845, y: .61, l: .22, haut: .14, dit: ['Cherche du côté droit.', 'Ce n’est pas dans le feu !', 'Ils sont trois, ronds et petits.'] },
      { nom: 'L’étagère', x: .395, y: .065, l: .27, haut: .14, dit: ['Regarde en hauteur.', 'On y range des bocaux.', 'C’est une étagère, à côté de la fenêtre.'] },
      { nom: 'Le grand saladier', x: .45, y: .575, l: .19, haut: .16, dit: ['Cherche au milieu de la table.', 'C’est tout rond.', 'C’est grand, blanc et creux.'] },
      { nom: 'La marmite', x: .19, y: .45, l: .19, haut: .20, dit: ['Cherche du côté gauche.', 'On s’en sert pour faire la soupe.', 'Elle est bleue, avec deux poignées.'] },
      { nom: 'Le four à pain', x: .775, y: .30, l: .26, haut: .26, dit: ['Cherche du côté droit.', 'Il est fait de briques.', 'C’est là que l’on cuit le pain. La clé est posée juste devant.'] }] },
    { id: 'barriere', niveau: 2, genre: 'suspects', decor: 'pre', saisons: true, alt: 'Le pré, avec l’étang et la barrière blanche', titre: 'Qui a laissé la barrière ouverte ?', suspects: ['canard', 'mouton', 'oie', 'chevre'], coupables: ['oie', 'mouton'], indices: ['robe', 'pied', 'alibi'],
      chemin: [[.13, .60], [.21, .625], [.30, .605], [.38, .63]], places: [[.43, .25], null, [.60, .80]], temoin: 'chien-noir', fin: [.42, .94, .18],
      mot: { oie: 'L’oie allait faire un tour. On lui montre comment pousser la barrière derrière elle !', mouton: 'Le mouton a cru voir de l’herbe plus verte. On referme bien la barrière !' } },
    { id: 'tarte', niveau: 3, genre: 'suspects', decor: 'cuisine', alt: 'La cuisine de la ferme', titre: 'Qui a goûté la tarte ?', suspects: ['poule', 'chat', 'canard', 'lapin', 'oie'], coupables: ['canard', 'oie'], indices: ['corps', 'pied', 'reste', 'alibi'],
      chemin: [[.10, .86], [.20, .885], [.30, .865], [.40, .89]], places: [[.845, .60], null, [.64, .61], [.155, .17]], reste: ['e-tarte', 'Il manque un gros morceau de tarte ! Et il y a des miettes partout.'], temoin: 'chien-brun', fin: [.62, .93, .17],
      mot: { canard: 'Le canard a suivi la bonne odeur jusqu’à la cuisine. Ce n’est pas grave, on refait une tarte !', oie: 'L’oie a senti la tarte par la fenêtre. On en fera deux la prochaine fois !' } },
    { id: 'message', niveau: 3, genre: 'message', titre: 'Le message secret', cles: 'dessins', mots: [['GRANGE', 'grange'], ['ÉTANG', 'etang'], ['MAISON', 'maison'], ['POTAGER', 'potager']], trouve: 'Bravo ! Il y avait une boîte de billes, cachée là par ton grand-père.' },
    { id: 'lait', niveau: 3, genre: 'suspects', decor: 'fromagerie', alt: 'La fromagerie, avec son bidon de lait', titre: 'Qui a bu le lait du fromager ?', suspects: ['poule', 'chien', 'lapin', 'chevre', 'chat'], coupables: ['chat', 'chien'], indices: ['pied', 'non', 'taille', 'reste', 'alibi'],
      chemin: [[.12, .84], [.22, .865], [.32, .845], [.42, .87]], places: [null, [.56, .84], [.89, .40], [.085, .47], [.60, .23]], reste: ['l-cruche', 'Le bidon est ouvert, et la cruche est vide.'], temoin: 'poule', fin: [.55, .95, .19],
      mot: { chat: 'Le chat croyait que le lait était pour lui. On lui donne plutôt de l’eau fraîche !', chien: 'Le chien avait très soif après sa promenade. On remplit sa gamelle d’eau !' } },
    { id: 'plan', niveau: 3, genre: 'plan', titre: 'Le plan au trésor', colonnes: 10, lignes: 6, cadre: [.03, .30, .94, .54], chemins: [
      { depart: [1, 1], pas: ['d3', 'b2', 'd2', 'b2', 'g1'] }, { depart: [8, 0], pas: ['b3', 'g2', 'b2', 'g3', 'h1'] }, { depart: [0, 4], pas: ['d4', 'h2', 'd3', 'b3', 'd1'] }], trouve: 'Le coffre était enterré juste là. Il est plein de pièces en chocolat !' },
    { id: 'chapeau', niveau: 4, genre: 'suspects', decor: 'rucher', alt: 'Le rucher, avec ses ruches de toutes les couleurs', titre: 'Qui a pris le chapeau du fermier ?', suspects: ['vache', 'lapin', 'mouton', 'poney', 'oie', 'chevre'], coupables: ['mouton', 'chevre'], indices: ['robe', 'non', 'faux', 'taille', 'alibi'],
      places: [[.72, .17], [.17, .86], [.70, .745], [.075, .17], [.44, .86]], faux: ['e-chapeau', 'Le fermier pense que c’est le poney. Mais il n’a rien vu : ce n’est pas une preuve !'], temoin: 'chat-gris', fin: [.50, .96, .21],
      mot: { mouton: 'Le mouton trouvait ce chapeau très élégant. Il lui va bien, non ?', chevre: 'La chèvre a cru que le chapeau de paille se mangeait. Il manque un petit bout !' } },
    { id: 'coffre', niveau: 4, genre: 'coffre', decor: 'hangar', alt: 'Le hangar, avec ses murs en bois', titre: 'Le coffre à trois chiffres', places: [[.155, .50], [.315, .55], [.885, .34]], coffre: [.58, .80], enigmes: [
      [['Combien de pattes a une vache ?', 4], ['Combien de pattes a une poule ?', 2], ['Trois œufs et cinq œufs, cela fait combien d’œufs ?', 8]],
      [['Une vache et une poule : combien de pattes ensemble ?', 6], ['Combien d’oreilles ont deux lapins ?', 4], ['Il y avait dix pommes. On en mange trois. Combien en reste-t-il ?', 7]],
      [['Il y a six œufs dans la boîte. On en casse un. Combien en reste-t-il ?', 5], ['Combien de roues ont deux tracteurs ?', 8], ['Combien de saisons y a-t-il dans une année ?', 4]]], trouve: 'Clic ! Le coffre s’ouvre. Dedans, il y a le vieil album de la ferme et un sac de billes.' },
    { id: 'chiffres', niveau: 4, genre: 'message', titre: 'Le message en chiffres', cles: 'calculs', mots: [['POULAILLER', 'poulailler'], ['CHAMP', 'champ'], ['ÉTANG', 'etang'], ['GRANGE', 'grange']], trouve: 'Tu as tout décodé ! Il y avait une médaille : « Meilleur détective de la ferme ».' },
    { id: 'etal', niveau: 4, genre: 'trouver', sorte: 'etal', decor: 'village', alt: 'La place du village, avec ses maisons de couleur', titre: 'Quel est l’étal de la fermière ?', quoi: 'Les étals', temoins: [['chien-brun', .15, .84], ['chat-gris', .50, .88], ['oie', .86, .84]], trouve: 'C’est bien cet étal ! La fermière peut commencer à vendre.' },
    { id: 'caisse', niveau: 4, genre: 'trouver', sorte: 'caisse', decor: 'hangar', alt: 'Le hangar, avec ses murs en bois', titre: 'Quelle étagère est pour le marché ?', quoi: 'Les étagères', temoins: [['poule', .20, .84], ['chien-noir', .50, .88], ['chat-roux', .82, .84]], trouve: 'C’est la bonne étagère ! Tout part au marché sans une bosse.' },
    { id: 'bonnet', niveau: 4, genre: 'trouver', sorte: 'bonnet', decor: 'pre', saisons: true, alt: 'Le pré, avec l’étang et la barrière blanche', titre: 'Quel bonnet a été perdu ?', quoi: 'Les bonnets', temoins: [['mouton', .22, .72], ['canard', .66, .56], ['lapin', .48, .88]], trouve: 'C’est bien ce bonnet ! Il retourne au chaud sur la bonne tête.' },
  ];
  /* Les endroits de la ferme où mène un message : centre et taille, en fraction du décor vu d'en haut. */
  const ENDROITS = { maison: ['la maison', .135, .335, .17, .20], grange: ['la grange', .435, .345, .22, .17], poulailler: ['le poulailler', .085, .555, .16, .13], etang: ['l’étang', .556, .695, .17, .12], potager: ['le potager', .365, .675, .20, .11], champ: ['le champ', .82, .50, .32, .27] };

  const tour = (n) => Math.floor(n / CAS.length), casDe = (n) => CAS[n % CAS.length];
  const coupable = (k, t) => k.coupables[t % k.coupables.length];
  const liste = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : L[0] || '');
  const petit = (nom) => nom[0].toLowerCase() + nom.slice(1);

  /* Les indices d'une enquête à suspects. va(id) : cet indice peut-il être vrai pour ce suspect ? Le témoin innocente ceux que les autres indices laissent possibles : il ne reste alors qu'un seul coupable. */
  function indicesDe(k, sol) {
    const T = TRAITS[sol], L = k.indices.map((genre, i) => {
      const lieu = k.places[i] || null, base = { id: genre, genre, lieu };
      if (genre === 'reste' || genre === 'faux') return { ...base, titre: genre === 'faux' ? 'Ce que croit le fermier' : 'Regarde de près', icone: k[genre][0], texte: k[genre][1], va: () => true };
      if (genre === 'alibi') return { ...base, titre: 'Un témoin raconte', icone: k.temoin };
      if (genre === 'non') return { ...base, ...MOTS.non, texte: MOTS.non.plumes, valeur: 'plumes', va: (id) => TRAITS[id].corps !== 'plumes' };
      return { ...base, titre: MOTS[genre].titre, texte: MOTS[genre][T[genre]], valeur: T[genre], va: (id) => TRAITS[id][genre] === T[genre] };
    });
    const a = L.find((d) => d.genre === 'alibi');
    if (a) {
      const reste = k.suspects.filter((id) => id !== sol && L.every((d) => d === a || d.va(id))), hors = reste.length ? reste : [k.suspects.find((id) => id !== sol)];
      const noms = hors.map((id) => TRAITS[id].nom), toutes = hors.every((id) => TRAITS[id].elle), un = hors.length === 1;
      a.texte = `« ${[noms[0], ...noms.slice(1).map(petit)].length > 1 ? liste([noms[0], ...noms.slice(1).map(petit)]) : noms[0]} ${un ? 'était' : 'étaient'} avec moi toute la matinée. Ce n’est pas ${un ? (toutes ? 'elle' : 'lui') : toutes ? 'elles' : 'eux'} ! »`; a.hors = hors; a.va = (id) => !hors.includes(id);
    }
    return L;
  }
  const possibles = (k, L) => k.suspects.filter((id) => L.every((d) => d.va(id)));
  /* Pourquoi ce n'est pas lui : le premier indice trouvé qui ne lui va pas. */
  function pourquoi(id, L) {
    const d = L.find((x) => !x.va(id)), T = TRAITS[id]; if (!d) return `Rien ne prouve que c’est ${petit(T.nom)}. Cherche encore un indice.`;
    if (d.genre === 'alibi') return `${T.nom} était avec le témoin. Relis ce qu’il raconte.`;
    const e = ECART[d.genre][d.valeur]; return `${T.nom} ${T.elle ? FEMININ[e] || e : e}. Relis tes indices.`;
  }

  /* --- Le message secret : chaque signe vaut une lettre --- */
  const DESSINS = ['poule', 'carotte', 'vache', 'oeufs', 'tomate', 'lapin', 'mouton', 'd-pomme', 'canard', 'citrouille', 'l-roue', 'oie'], RAB = 'ERSTLUDBV';
  function message(k, t) {
    const [mot, endroit] = k.mots[t % k.mots.length], lettres = [...new Set(mot)]; for (const x of RAB) if (lettres.length < Math.min(12, new Set(mot).size + 3) && !lettres.includes(x)) lettres.push(x);
    lettres.sort((a, b) => a.localeCompare(b, 'fr'));
    const cles = lettres.map((lettre, i) => ({ lettre, signe: k.cles === 'dessins' ? DESSINS[(i * 5 + t) % DESSINS.length] : i + 1 }));
    /* En chiffres : une petite addition à faire d'abord. */
    const signes = [...mot].map((x, i) => { const c = cles.find((q) => q.lettre === x); if (k.cles === 'dessins') return { lettre: x, signe: c.signe }; const n = c.signe, a = n === 1 ? 0 : 1 + (i * 3 + t) % (n - 1); return { lettre: x, signe: n, calcul: [a, n - a] }; });
    return { mot, endroit, cles, signes };
  }

  /* --- Le plan au trésor --- */
  const SENS = { d: [1, 0, 'vers la droite'], g: [-1, 0, 'vers la gauche'], h: [0, -1, 'vers le haut'], b: [0, 1, 'vers le bas'] };
  function plan(k, t) {
    const c = k.chemins[t % k.chemins.length]; let [x, y] = c.depart; const etapes = c.pas.map((p) => { const [u, v, ou] = SENS[p[0]], n = +p[1]; x += u * n; y += v * n; return { dire: `Avance de ${n} case${n > 1 ? 's' : ''} ${ou}.`, sens: p[0], n, x, y }; });
    return { depart: c.depart, etapes };
  }
  /* --- Une seule va avec les trois indices --- Quatre choses : la bonne, et trois autres qui se trompent chacune sur un seul indice. Les trois indices sont donc tous utiles. */
  const NAPPES = { rouge: 'rouge', bleu: 'bleue', vert: 'verte', jaune: 'jaune' }, NAPPE = Object.keys(NAPPES);
  const VENTE = { 'd-miel': 'du miel', 'd-pain': 'du pain', 'd-fromage': 'du fromage', 'd-jus': 'du jus', 'd-pomme': 'des pommes', 'd-oeufs': 'des œufs', tomate: 'des tomates', carotte: 'des carottes' }, PRODUIT = Object.keys(VENTE);
  const LOURD = ['citrouille', 'd-miel', 'd-jus'], FRAGILE = ['d-oeufs', 'd-pain', 'fraise'], NOMME = { ...VENTE, citrouille: 'une citrouille', fraise: 'des fraises' }, RAYURES = { rouge: 'rouge', bleu: 'bleue', jaune: 'jaune', vert: 'verte' }, FOIS = ['', 'une seule rayure', 'deux rayures', 'trois rayures'];
  const LE = { citrouille: 'La citrouille est', 'd-miel': 'Le miel est', 'd-jus': 'Le jus est', 'd-oeufs': 'Les œufs sont', 'd-pain': 'Le pain est', fraise: 'Les fraises sont' };
  function trouver(k, t) {
    let a = (t * 7919 + k.id.length * 104729 + 13) >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return (a >>> 8) / 16777216; }, un = (L) => L[Math.floor(r() * L.length)], trois = (L) => { const q = [...L], s = []; while (s.length < 3) s.push(q.splice(Math.floor(r() * q.length), 1)[0]); return s; };
    const neuf = { etal: () => ({ nappe: un(NAPPE), objets: trois(PRODUIT) }), caisse: () => ({ objets: trois(Object.keys(NOMME)) }), bonnet: () => ({ bandes: Array.from({ length: 5 }, () => un(NAPPE)) }) }[k.sorte];
    const compte = (c, x) => c.bandes.filter((b) => b === x).length, touche = (c) => c.bandes.some((b, i) => i && b === c.bandes[i - 1]);
    for (;;) {
      const s = neuf(); let I;
      if (k.sorte === 'etal') { const sans = un(PRODUIT.filter((x) => !s.objets.includes(x))); I = [[`Sa nappe est ${NAPPES[s.nappe]}.`, (c) => c.nappe === s.nappe], [`À gauche, elle vend ${VENTE[s.objets[0]]}.`, (c) => c.objets[0] === s.objets[0]], [`Elle n’a pas ${VENTE[sans].replace(/^(du|des) /, 'de ').replace('de œufs', 'd’œufs')}.`, (c) => !c.objets.includes(sans)]]; }
      else if (k.sorte === 'caisse') { if (!LOURD.includes(s.objets[2]) || !FRAGILE.includes(s.objets[0])) continue; I = [[`${LE[s.objets[2]]} en bas, car c’est lourd.`, (c) => c.objets[2] === s.objets[2]], [`${LE[s.objets[0]]} en haut, car c’est fragile.`, (c) => c.objets[0] === s.objets[0]], [`Au milieu, il y a ${NOMME[s.objets[1]]}.`, (c) => c.objets[1] === s.objets[1]]]; }
      else { const x = un(s.bandes), n = compte(s, x), t2 = touche(s); if (n > 3 || x === s.bandes[0]) continue; I = [[`La rayure du bas est ${RAYURES[s.bandes[0]]}.`, (c) => c.bandes[0] === s.bandes[0]], [`Il y a ${FOIS[n]} ${RAYURES[x]}${n > 1 ? 's' : ''}.`, (c) => compte(c, x) === n], [t2 ? 'Deux rayures pareilles se touchent.' : 'Deux rayures pareilles ne se touchent jamais.', (c) => touche(c) === t2]]; }
      const autres = [0, 1, 2].map((j) => { for (let n = 0; n < 4000; n++) { const c = neuf(); if (I.every(([, va], i) => va(c) === (i !== j))) return c; } return null; }); if (autres.includes(null)) continue;
      const place = Math.floor(r() * 4), choix = [...autres]; choix.splice(place, 0, s);
      return { choix, bon: place, indices: I.map(([texte, va], i) => ({ id: 'i' + i, texte, va })) };
    }
  }
  const enigmes = (k, t) => k.enigmes[t % k.enigmes.length].map(([texte, chiffre]) => ({ texte, chiffre }));

  const api = { CAS, TRAITS, ENDROITS, tour, casDe, coupable, indicesDe, possibles, pourquoi, message, plan, enigmes, trouver };
  racine.Mysteres = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
