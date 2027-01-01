/* Les missions : facultatives, sans temps limite, et sans rien perdre quand on les laisse. Une mission réussie donne un panier, une seule fois.
   besoin : ce que l'on donne, pris dans la réserve ; buts : [compteur de travaux (f.faits), combien, phrase, écran] ; saisons, si : quand elle est proposée. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const S = window.Sauvegarde, R = () => window.Reserve;
  const VUES = 3;

  /* Chaque mission a son illustration : images/cartes/<id>.webp (planche de Codex : docs/PLANCHE-CARTES.html). Sur petit écran, elle garde son icône. */
  const petit = matchMedia('(max-height: 599px), (max-width: 899px)');
  const LISTE = [
    { id: 'panier-voisine', nom: 'Le panier de la voisine', icone: 'carotte', texte: 'La voisine prépare un grand repas. Il lui faut des légumes et des œufs.', besoin: { carotte: 3, tomate: 2, oeufs: 4 } },
    { id: 'poules', nom: 'Des nids tout neufs', icone: 'poule', texte: 'Les poules voudraient de la paille propre dans leurs nids.', buts: [['poulailler', 1, 'S’occuper du poulailler', 'poulailler']] },
    { id: 'ble-moulin', nom: 'Le blé au moulin', icone: 'l-moulin', texte: 'Le meunier attend du blé pour faire de la farine.', buts: [['livrer-moulin', 1, 'Porter le blé au moulin', 'route'], ['moudre', 1, 'Faire de la farine', 'moulin']] },
    { id: 'champ-mais', nom: 'Un champ de maïs', icone: 'charrue', saisons: ['printemps'], texte: 'C’est le moment de préparer un champ pour le maïs.', buts: [['labourer', 1, 'Labourer un champ', 'champs'], ['semer-mais', 1, 'Semer du maïs', 'champs']] },
    { id: 'soupe', nom: 'Une bonne soupe', icone: 'd-soupe', texte: 'Il fait faim ! Prépare une soupe avec trois légumes.', buts: [['soupe', 1, 'Faire de la soupe', 'cuisine']] },
    { id: 'moisson', nom: 'La moisson', icone: 'moissonneuse', saisons: ['ete'], texte: 'Le blé est tout doré. Il est temps de le récolter.', buts: [['moissonner-ble', 1, 'Moissonner le blé', 'champs'], ['ramasser-ble', 1, 'Ramasser les bottes de paille', 'champs']] },
    { id: 'planter', nom: 'Un nouveau pommier', icone: 'l-verger', saisons: ['printemps'], texte: 'Le verger a de la place pour un petit arbre.', buts: [['planter', 1, 'Planter un pommier', 'verger']] },
    { id: 'pommes', nom: 'La fête des pommes', icone: 'd-pomme', saisons: ['ete', 'automne'], texte: 'Les pommes sont mûres. On fait du jus pour toute la famille !', buts: [['pommes', 1, 'Cueillir et presser les pommes', 'verger']] },
    { id: 'preparer-hiver', nom: 'Avant l’hiver', icone: 'grain', saisons: ['automne'], texte: 'L’hiver arrive. On sème le blé et on soigne la vache.', buts: [['semer-ble', 1, 'Semer du blé', 'champs'], ['etable', 1, 'S’occuper de l’étable', 'etable']] },
    { id: 'oiseaux', nom: 'Les oiseaux ont faim', icone: 'grain', saisons: ['hiver'], texte: 'Sous la neige, les mésanges ne trouvent plus grand-chose à manger.', buts: [['verger-hiver', 1, 'Remplir la mangeoire du verger', 'verger']] },
    { id: 'deux-amis', nom: 'Deux amis à soigner', icone: 'vache', texte: 'La vache et les moutons ont soif et faim.', buts: [['etable', 1, 'S’occuper de la vache', 'etable'], ['pre', 1, 'S’occuper des moutons', 'pre']] },
    { id: 'douze-oeufs', nom: 'Deux boîtes d’œufs', icone: 'oeufs', texte: 'Le pâtissier a besoin de deux boîtes de six œufs. Cela fait douze œufs !', besoin: { oeufs: 12 } },
    { id: 'marche', nom: 'Jour de marché', icone: 'l-marche', texte: 'Le marché ouvre ce matin. Les clients t’attendent !', buts: [['livrer-marche', 1, 'Porter les légumes au marché', 'route'], ['marche', 1, 'Servir un client', 'marche']] },
    { id: 'abeilles', nom: 'L’or des abeilles', icone: 'd-miel', saisons: ['printemps', 'ete'], texte: 'Les ruches sont pleines de miel.', buts: [['miel', 1, 'Récolter le miel', 'rucher']] },
    { id: 'pain', nom: 'Le pain du matin', icone: 'd-pain', texte: 'Ça sent bon dans la cuisine ! Il manque juste le pain.', buts: [['pain', 1, 'Faire du pain', 'cuisine']] },
    { id: 'roue', nom: 'La roue abîmée', icone: 'l-roue', texte: 'Une roue du tracteur est usée. Il faut la changer.', buts: [['roue', 1, 'Changer la roue', 'mecanique']] },
    { id: 'bon-outil', nom: 'Le bon outil', icone: 'l-hangar', texte: 'Avant d’aller aux champs, on attache un outil derrière le tracteur.', buts: [['hangar', 1, 'Attacher un outil', 'hangar']] },
    { id: 'bonnet', nom: 'Un bonnet bien chaud', icone: 'd-laine', saisons: ['printemps', 'ete'], texte: 'Mamie veut tricoter un bonnet. Il lui faut de la laine.', besoin: { laine: 3 } },
    { id: 'fromager', nom: 'Le fromager', icone: 'd-fromage', texte: 'Ce soir, on mange du fromage de la ferme.', buts: [['fromage', 1, 'Faire du fromage', 'fromagerie']] },
    { id: 'gouter', nom: 'Le grand goûter', icone: 'd-pain', texte: 'Les cousins viennent goûter. On leur prépare du pain, du beurre et du miel.', besoin: { pain: 1, beurre: 1, miel: 1 } },
    { id: 'plants', nom: 'Les plants de la serre', icone: 'd-plants', texte: 'Fais pousser de petits plants bien au chaud.', buts: [['plants', 1, 'Faire pousser des plants', 'serre']] },
    { id: 'paille-etable', nom: 'De la paille pour l’étable', icone: 'paille', texte: 'Marguerite voudrait un lit tout propre.', nomme: true, buts: [['livrer-etable', 1, 'Porter la paille à l’étable', 'route'], ['etable', 1, 'S’occuper de l’étable', 'etable']] },
    { id: 'ami-poney', nom: 'Un poney tout propre', icone: 'poney', si: 'poney', texte: '{poney} est couvert de boue ! Il a besoin de toi.', buts: [['poney', 1, 'S’occuper du poney', 'poney']] },
    { id: 'ami-chevre', nom: 'Le lait de la chèvre', icone: 'chevre', si: 'chevre', texte: '{chevre} attend qu’on la brosse et qu’on la traie.', buts: [['chevre', 1, 'S’occuper de la chèvre', 'chevre']] },
    { id: 'ami-lapins', nom: 'Le repas des lapins', icone: 'lapin', si: 'lapins', texte: '{lapin} et ses amis rêvent d’un bon repas de légumes.', buts: [['lapins', 1, 'S’occuper des lapins', 'lapins']] },
    { id: 'ami-oies', nom: 'Les œufs des oies', icone: 'oie', si: 'oies', texte: '{oie} a pondu ! Va voir dans la petite maison.', buts: [['oies', 1, 'S’occuper des oies', 'oies']] },
    { id: 'ami-chat', nom: 'Le chat a faim', icone: 'chat-roux', si: 'chat', texte: '{chat} attend ses croquettes sur le perron.', buts: [['chat', 1, 'S’occuper du chat', 'chat']] },
    { id: 'un-petit', nom: 'Un petit à dorloter', icone: 'petit-agneau', quand: (f) => Object.keys(f.petits.la).length > 0, texte: 'Un petit de la ferme voudrait un lit de paille, un repas et un peu de jeu.', buts: [['petits', 1, 'S’occuper d’un petit', 'petits']] },
    { id: 'crepes', nom: 'Les crêpes du dimanche', icone: 'd-farine', texte: 'Pour faire des crêpes, il faut de la farine, du lait et des œufs.', besoin: { farine: 1, lait: 2, oeufs: 3 } },
    { id: 'petit-dejeuner', nom: 'Le petit déjeuner', icone: 'd-lait', texte: 'Mamie et Papi dorment encore. Prépare-leur un bon petit déjeuner !', besoin: { lait: 2, pain: 1, beurre: 1 } },
    { id: 'grande-salade', nom: 'La grande salade', icone: 'salade', saisons: ['printemps', 'ete'], texte: 'Il fait chaud ! Ce midi, on mange une salade de toutes les couleurs.', besoin: { salade: 2, tomate: 2, carotte: 2 } },
    { id: 'eau-jardin', nom: 'L’eau au jardin', icone: 'l-tuyaux', saisons: ['printemps', 'ete', 'automne'], texte: 'Les salades ont soif, et la cuve est loin. Il faut poser des tuyaux.', buts: [['tuyaux', 1, 'Amener l’eau aux salades', 'tuyaux']] },
    { id: 'terre-noire', nom: 'La terre magique', icone: 'd-compost', texte: 'Avec du fumier et du temps, on fait de la terre noire que les légumes adorent.', buts: [['compost', 1, 'Faire du compost', 'compost']] },
    { id: 'baratte', nom: 'Tourne la baratte !', icone: 'l-baratte', texte: 'À force de tourner, la crème du lait devient du beurre.', buts: [['beurre', 1, 'Faire du beurre', 'fromagerie']] },
    { id: 'enclos-neuf', nom: 'Un enclos tout neuf', icone: 'l-enclos', texte: 'Les moutons voudraient un enclos à eux, puis un bon repas.', buts: [['enclos', 1, 'Construire l’enclos', 'enclos'], ['pre', 1, 'S’occuper des moutons', 'pre']] },
    { id: 'remorque-rangee', nom: 'La remorque bien rangée', icone: 'l-remorque', texte: 'Demain, on part au marché. Il faut que tout tienne dans la remorque !', buts: [['remorque', 1, 'Ranger la remorque', 'remorque']] },
    { id: 'bottes-cour', nom: 'Les bottes de la cour', icone: 'paille', texte: 'Les bottes de paille traînent devant la grange. Prends le tracteur à fourche.', buts: [['cour', 1, 'Ranger les bottes', 'cour']] },
    { id: 'potager-genereux', nom: 'Trois belles récoltes', icone: 'brouette', saisons: ['printemps', 'ete', 'automne'], texte: 'Le potager donne beaucoup ! Récolte trois bacs de légumes.', buts: [['potager', 3, 'Récolter un bac de légumes', 'potager']] },
    { id: 'detective', nom: 'Le petit détective', icone: 'l-enquetes', texte: 'Il se passe des choses étranges à la ferme. Ouvre l’œil !', buts: [['enquetes', 2, 'Résoudre une enquête', 'enquetes']] },
    { id: 'berger', nom: 'Un bon berger', icone: 'mouton', texte: 'Le soir, les moutons doivent rentrer. Le chien de berger t’aidera.', buts: [['chien', 2, 'Rentrer les moutons', 'chien']] },
    { id: 'soin-chien', nom: 'Merci, bon chien !', icone: 'croquettes', quand: (f) => Boolean(f.chien.robe), texte: '{chien} a bien travaillé. C’est son tour d’être chouchouté.', buts: [['niche', 1, 'Soigner {chien}', 'niche']] },
    { id: 'trois-clients', nom: 'Trois clients contents', icone: 'l-marche', texte: 'Il y a du monde au marché ce matin. Sers trois clients.', buts: [['marche', 3, 'Servir un client', 'marche']] },
    { id: 'tour-animaux', nom: 'Le grand tour des animaux', icone: 'poule', texte: 'Le fermier est parti en ville. Tu t’occupes de tout le monde !', buts: [['poulailler', 1, 'Soigner les poules', 'poulailler'], ['etable', 1, 'Soigner la vache', 'etable'], ['pre', 1, 'Soigner les moutons', 'pre']] },
    { id: 'mais-dore', nom: 'Le maïs doré', icone: 'd-mais', saisons: ['automne'], texte: 'Les épis de maïs sont bien mûrs. À la moissonneuse !', buts: [['moissonner-mais', 1, 'Récolter le maïs', 'champs']] },
    { id: 'citrouilles', nom: 'La fête de la citrouille', icone: 'citrouille', saisons: ['automne'], texte: 'Ce soir, on décore la maison avec des citrouilles et on mange de la soupe.', besoin: { citrouille: 2, soupe: 1 } },
    { id: 'tarte-pommes', nom: 'La tarte aux pommes', icone: 'e-tarte', saisons: ['ete', 'automne'], texte: 'Une tarte, c’est de la farine, du beurre et beaucoup de pommes.', besoin: { pomme: 4, farine: 1, beurre: 1 } },
    { id: 'grande-tournee', nom: 'La grande tournée', icone: 'tracteur-bleu', texte: 'Trois endroits t’attendent : le moulin, le marché et l’étable. En route !', buts: [['livrer-moulin', 1, 'Livrer le moulin', 'route'], ['livrer-marche', 1, 'Livrer le marché', 'route'], ['livrer-etable', 1, 'Livrer l’étable', 'route']] },
    { id: 'buffet-village', nom: 'La fête du village', icone: 'd-jus', saisons: ['ete', 'automne'], texte: 'Tout le village est invité ! On prépare un grand buffet avec ce que fait la ferme.', besoin: { jus: 2, pain: 2, fromage: 2 } },
  ];
  const PAR = Object.fromEntries(LISTE.map((m) => [m.id, m]));
  LISTE.find((m) => m.nomme).texte = '{marguerite} voudrait un lit tout propre.';

  /* Où en est une mission : [phrase, déjà fait, à faire, écran, produit]. */
  const avance = (f, m) => [...Object.entries(m.besoin || {}).map(([k, n]) => [R().compter(k, n), Math.min(n, S.stock(f, k)), n, R().PRODUITS[k][4], k]), ...(m.buts || []).map(([cle, n, phrase, ou]) => [phrase, Math.min(n, S.depuis(f, m.id, cle)), n, ou, null])];
  /* Ce qui ne se récolte pas en ce moment : on le dit, plutôt que de laisser un compte à zéro sans raison. */
  const patience = (f, k) => {
    if (k === 'laine' && !['printemps', 'ete'].includes(f.saison)) return 'On tond les moutons au printemps et en été.';
    if (k === 'miel' && !['printemps', 'ete'].includes(f.saison)) return 'Le miel se récolte au printemps et en été.';
    if (!R().LEGUMES.includes(k)) return '';
    if (f.saison === 'hiver') return 'Le potager se réveille au printemps.';
    return f.potager.bacs.some((x) => x.plante === k) || window.Potager.SEMIS[f.saison].includes(k) ? '' : `On sème ${R().nommer(k).replace('des ', 'les ')} au printemps.`;
  };
  /* On ne propose pas une mission qui ne peut pas avancer en cette saison. */
  const faisable = (f, m) => Object.entries(m.besoin || {}).every(([k, n]) => S.stock(f, k) >= n || !patience(f, k));
  /* Ce que l'enfant vient de rapporter pour une mission en cours. Rend une phrase courte, ou null. avant : comptes au dernier passage. */
  let avant = null;
  function nouvelles(f) {
    const cle = f.prenom + f.avatar, comptes = {}; let phrase = null, produit = null;
    for (const m of actives(f)) for (const [k, n] of Object.entries(m.besoin || {})) {
      const c = comptes[m.id + k] = Math.min(n, S.stock(f, k));
      if (avant && avant.cle === cle && c > (avant.comptes[m.id + k] ?? c)) { produit = k; phrase = prete(f, m) ? 'Tu as tout pour ta mission !' : `Pour ta mission : ${c} sur ${n}`; }
    }
    avant = { cle, comptes }; return phrase && { phrase, produit };
  }
  const prete = (f, m) => avance(f, m).every(([, a, n]) => a >= n);
  const actives = (f) => f.missions.actives.map((id) => PAR[id]).filter(Boolean);
  const possible = (f, m) => !f.missions.faites.includes(m.id) && !f.missions.actives.includes(m.id) && (!m.saisons || m.saisons.includes(f.saison)) && (!m.si || S.a(f, m.si)) && (!m.quand || m.quand(f)) && faisable(f, m);
  /* Trois propositions au plus, toujours les mêmes tant qu'on n'a pas choisi. */
  const proposees = (f) => LISTE.filter((m) => possible(f, m)).slice(0, Math.max(0, VUES - actives(f).length));
  /* Les missions du catalogue encore à réussir. Un nom inconnu dans une vieille partie ne compte pas. */
  const restantes = (f) => LISTE.filter((m) => !f.missions.faites.includes(m.id));
  const reussies = (f) => LISTE.length - restantes(f).length;
  /* Pourquoi une mission n'est pas proposée : une raison vérifiée, et où aller pour la lever. Rend [phrase, écran, texte du bouton]. */
  const QUAND = { printemps: 'au printemps', ete: 'en été', automne: 'en automne', hiver: 'en hiver' };
  const AMIS = { poney: 'le poney', chevre: 'la chèvre', lapins: 'les lapins', oies: 'les oies', chat: 'le chat' };
  function raison(f, m) {
    if (m.si && !S.a(f, m.si)) return [`Pour « ${m.nom} », il faut d’abord accueillir ${AMIS[m.si]}.`, 'recompenses', 'Les surprises', 'cadeau'];
    if (m.id === 'soin-chien' && !f.chien.robe) return ['Le chien de berger attend que tu le choisisses.', 'chien', 'Le chien', 'jouer'];
    if (m.id === 'un-petit' && !m.quand(f)) return ['Une mission viendra quand un petit sera né. Occupe-toi bien des parents.', 'ferme', 'La ferme', 'jouer'];
    let s = f.saison; for (let i = 0; i < 3; i++) { s = S.suivante(s); if (possible({ ...f, saison: s }, m)) return [`« ${m.nom} » t’attend ${QUAND[s]}.`, 'saisons', 'Les saisons', 'feuille']; }
    return null;
  }
  /* Où en sont les missions : une seule décision, pour la carte, le tableau et la voix. */
  function etat(f) {
    const l = actives(f), n = l.filter((m) => prete(f, m)).length, offres = proposees(f).length;
    if (n) return { cas: 'prete', court: n > 1 ? `${n} sont prêtes !` : 'Une est prête !', phrase: 'Ta commande est prête.' };
    if (l.length) return { cas: 'cours', court: `${l.length} en cours`, phrase: 'Tu peux continuer ta mission.' };
    if (offres) return { cas: 'offres', court: 'À choisir', phrase: 'Choisis une mission.' };
    const reste = restantes(f); if (!reste.length) return { cas: 'finies', court: 'Toutes réussies !', phrase: `Tu as réussi les ${LISTE.length} missions !` };
    let pourquoi = null; for (const m of reste) { pourquoi = raison(f, m); if (pourquoi) break; }
    return { cas: 'attente', court: `Encore ${reste.length} à découvrir`, phrase: 'Il reste des missions à découvrir.', pourquoi };
  }
  /* Sur la carte : un projet commencé passe devant quand aucune mission n'attend. */
  const resume = (f) => { const e = etat(f), p = window.Projets ? window.Projets.reprendre(f) : null; return !p ? e.court : e.cas === 'prete' || e.cas === 'cours' ? `${e.court} · ${p.court}` : `Reprendre : ${p.court}`; };

  /* Sur petit écran, une seule mission à la fois : montree est celle que l'enfant regarde. */
  let montree = null, bravo = null;
  function corps(f, { avecNoms, enregistrer, rejouer, aller, allerPour, peutAller }) {
    if (bravo) {      // la réussite d'abord, seule : un second toucher au même endroit ne peut pas prendre une autre mission
      const m = bravo; bravo = null; const derniere = !restantes(f).length, texte = `Merci ! « ${m.nom} » est réussie. Tu gagnes un panier.${derniere ? ` Tu as réussi les ${LISTE.length} missions ! La ferme a encore des projets pour toi.` : ''}`;
      return h('div.corps.missions', {}, h('div.carte.bravo-mission', { role: 'status' }, icone(m.icone), h('h2', {}, 'Mission réussie !'), h('p', {}, texte), ecouter(`Mission réussie ! ${texte}`, 'la phrase'),
        h('div.rangee.milieu', {}, h('button.bouton.doux', { type: 'button', onclick: () => aller('ferme') }, icone('maison'), 'La ferme'), derniere ? bouton('Mes projets', 'suite', () => aller('projets')) : m.id === 'bonnet' && !f.projets.bonnet.n ? bouton('À ton tour de tricoter !', 'suite', () => aller('tricot')) : bouton('Voir les missions', 'suite', rejouer))));
    }
    const l = [...actives(f), ...proposees(f)], nb = reussies(f), projet = window.Projets.reprendre(f);
    if (!l.some((m) => m.id === montree)) montree = l.length ? l[0].id : null;
    const carte = (m, rang) => {
      const prise = f.missions.actives.includes(m.id), fini = prise && prete(f, m), texte = avecNoms(m.texte), but = avance(f, m), attend = ([, a, n, , k]) => (prise && a < n && k ? patience(f, k) : '');
      const partir = ([, , , ou, k]) => { montree = m.id; allerPour(ou, m.id, k); }, reste = prise && !fini ? but.find((x) => x[1] < x[2] && !attend(x) && peutAller(x[3])) : null;
      const lignes = but.map((x) => { const [phrase, a, n, ou, k] = x, dort = attend(x);
        return h('li' + (prise && a >= n ? '.faite' : ''), {}, k ? R().dessin(k) : null, h('span', {}, avecNoms(phrase), prise && (k || n > 1) ? h('small', {}, ` ${a} sur ${n}`, dort ? h('i', {}, dort) : null) : !k && n > 1 ? h('small', {}, ` ${n} fois`) : null), prise && a >= n ? trace('ok') : prise && !dort && peutAller(ou) ? h('button.pastille.y-aller', { type: 'button', 'aria-label': `Y aller : ${avecNoms(phrase)}`, onclick: () => partir(x) }, trace('jouer')) : null); });
      const pas = (n) => () => { montree = l[(rang + n + l.length) % l.length].id; rejouer(); };
      const fleche = (n, nom, ic) => (l.length > 1 ? h('button.pastille.fleche', { type: 'button', onclick: pas(n), 'aria-label': nom }, trace(ic)) : null);
      const action = fini ? bouton(m.besoin ? 'Donner' : 'Terminer', 'ok', () => { if (!S.finirMission(f, m.id, m.besoin)) return; montree = null; enregistrer(); window.Sons.jouer('reussite'); bravo = m; rejouer(); })
        : reste ? bouton('Continuer', 'jouer', () => partir(reste)) : prise ? h('span.patiente', {}, 'À reprendre plus tard') : bouton('Je m’en occupe', 'main', () => { S.accepter(f, m.id); montree = m.id; enregistrer(); window.Sons.jouer('juste'); rejouer(); }, '.doux');
      return h('article.carte.mission' + (fini ? '.prete' : '') + (m.id === montree ? '.montree' : ''), {}, petit.matches ? null : image(`images/cartes/${m.id}.webp`, '', 'illustration'), h('header', {}, icone(m.icone), h('h2', {}, m.nom), l.length > 1 ? h('span.rang', {}, `${rang + 1} sur ${l.length}`) : null, ecouter(`${m.nom}. ${texte} ${avecNoms(but.map((x) => x[0] + (!x[4] && x[2] > 1 ? `, ${x[2]} fois` : '')).join(', '))}.`, 'la mission')),
        h('div.details', {}, h('p', {}, texte), h('ul', {}, lignes), prise && !fini ? h('button.lien', { type: 'button', onclick: () => { S.renoncer(f, m.id); enregistrer(); rejouer(); } }, 'Laisser cette mission') : null),
        h('div.agir', {}, fleche(-1, 'Mission précédente', 'retour'), action, fleche(1, 'Mission suivante', 'jouer')));
    };
    return h('div.corps.missions', {},
      l.length ? h('div.trois-missions', {}, l.map(carte)) : rien(f, { aller, peutAller }),
      h('div.sous-missions', {}, h('p.note', {}, nb ? `${nb} mission${nb > 1 ? 's' : ''} réussie${nb > 1 ? 's' : ''} sur ${LISTE.length}. Rien ne presse : tu peux aussi jouer sans mission.` : 'Rien ne presse : tu peux aussi jouer sans mission.'),
        l.length ? h('div.rangee', {}, h('button.pastille' + (projet ? '.premier' : ''), { type: 'button', onclick: () => aller('projets') }, icone('l-marche'), projet ? `Reprendre : ${projet.court}` : 'Mes projets'), h('button.pastille', { type: 'button', onclick: () => aller('enquetes') }, icone('l-enquetes'), 'Les enquêtes')) : null));
  }
  /* Aucune carte à montrer : on dit la vérité, et on ouvre une autre porte. */
  function rien(f, { aller, peutAller }) {
    const e = etat(f), finies = e.cas === 'finies', p = e.pourquoi, suite = finies ? 'Il y a encore plein de choses à faire à la ferme.' : p ? p[0] : 'Tu peux jouer à autre chose en attendant.';
    return h('div.carte.missions-finies', { role: 'status' }, icone(finies ? 'l-missions' : 'l-enquetes'), h('div', {}, h('h2', {}, e.phrase), h('p', {}, suite)), ecouter(`${e.phrase} ${suite}`, 'la phrase'),
      h('div.rangee', {}, bouton('Mes projets', 'suite', () => aller('projets')), p && peutAller(p[1]) ? bouton(p[2], p[3], () => aller(p[1]), '.doux') : null, h('button.bouton.doux', { type: 'button', onclick: () => aller('enquetes') }, icone('l-enquetes'), 'Rejouer une enquête')));
  }

  /* Ce qui manque encore : pour l'atelier où l'on vient chercher un produit. */
  const manque = (f, id, k) => { const m = PAR[id]; return m && m.besoin && m.besoin[k] ? Math.max(0, m.besoin[k] - S.stock(f, k)) : 0; };

  window.Missions = { etat, raison, restantes, reussies, manque, patience, nouvelles, LISTE, PAR, avance, prete, actives, proposees, resume, corps };
})();
