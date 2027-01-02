/* Écrans et navigation. L'adresse (#ferme, #etable...) indique l'écran affiché. */
(function () {
  'use strict';
  const { ANIMAUX, SAISONS, FERME } = window.Donnees;
  const S = window.Sauvegarde, Voix = window.Voix;
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const { Recompenses, PleinEcran, Sons } = window;
  const jeu = document.getElementById('jeu');

  let stock = null;
  try { stock = window.localStorage; } catch (e) { /* stockage interdit par le navigateur */ }
  let etat = S.charger(stock);
  let sauvegardeOk = (() => { try { stock.setItem('ferme.essai', '1'); stock.removeItem('ferme.essai'); return true; } catch { return false; } })();
  /* Ferme en train d'être créée : elle ne prend une place qu'après « C'est prêt ». { place, ferme } */
  let brouillon = null;
  const ferme = () => (brouillon ? brouillon.ferme : etat.active === null ? null : etat.fermes[etat.active]);

  /* Jeu ouvert dans deux onglets : chacun n'écrit que sa ferme, et reprend les autres telles qu'elles sont sur l'appareil.
     tout : remplace aussi les autres fermes (fichier repris, ferme effacée). */
  function enregistrer(modifiee = true, tout = false) {
    if (brouillon) return;
    if (modifiee && ferme()) ferme().modifiee = new Date().toISOString();
    if (!tout) { if (perime()) { signaler(); return false; } relire(); }
    sauvegardeOk = S.enregistrer(stock, etat); connu = lu();
    if (ferme()) { annoncer(window.Missions.nouvelles(ferme())); rapporter(); }
    return sauvegardeOk;
  }
  /* Un autre onglet a changé la même ferme depuis notre dernière lecture : écrire maintenant effacerait son travail. On n'écrit rien, et l'on reprend la ferme enregistrée. */
  function perime() {
    const n = lu(); if (n === connu || !n || etat.active === null) return false;
    const la = (t) => { try { return JSON.stringify(S.lire(t).fermes[etat.active]); } catch { return ''; } };
    return la(n) !== la(connu);
  }
  let signale = null;
  function signaler() {
    if (signale && signale.isConnected) return; Voix.arreter(); const t = 'Tu as joué à cette ferme dans une autre fenêtre. On la reprend comme elle est là-bas.';
    signale = h('dialog', { 'aria-label': 'Retrouver ma ferme' }, h('h2', {}, 'Ta ferme a changé'), h('p', {}, t), h('div.rangee', {}, ecouter(t, 'la phrase'), bouton('Retrouver ma ferme', 'jouer', () => { const d = signale; signale = null; d.close(); d.remove(); reprendre(); afficher(); })));
    signale.addEventListener('cancel', (ev) => ev.preventDefault()); document.body.append(signale); signale.showModal();
  }
  /* Une validation qui compte (servir, acheter, prendre une laine) : tout s'écrit ensemble. Si l'appareil refuse, la ferme redevient ce qu'elle était.
     Rend 'oui', 'non' (la règle a refusé), 'echec' (rien n'est écrit) ou 'perime' (autre fenêtre). */
  function valider(fn) {
    if (perime()) { signaler(); return 'perime'; }
    const f = ferme(), avant = JSON.stringify(f); if (fn(f) === false) return 'non'; if (enregistrer()) return 'oui';
    for (const k of Object.keys(f)) delete f[k]; Object.assign(f, JSON.parse(avant)); return 'echec';
  }
  /* Une petite étiquette dit qu'un objet rangé compte pour la mission. Elle s'efface seule et ne bloque rien. */
  let etiquette = null, fermeture = 0;
  function annoncer(n) {
    if (!n) return;
    if (etiquette) etiquette.remove(); clearTimeout(fermeture);
    etiquette = h('p.etiquette-mission', { role: 'status' }, window.Reserve.dessin(n.produit), n.phrase); document.body.append(etiquette);
    const haut = but && but.produit === n.produit && !window.Missions.manque(ferme(), but.mission, but.produit) && jeu.querySelector('.atelier .haut > .pastille');
    if (haut) haut.classList.add('premier');      // tout est là : le retour vers la mission s'allume
    fermeture = setTimeout(() => { if (etiquette) etiquette.remove(); etiquette = null; }, 3200);
  }
  function relire() {
    let garde = null;
    try { garde = stock && stock.getItem(S.CLE) ? S.lire(stock.getItem(S.CLE)) : null; } catch { /* sauvegarde abîmée ou refusée : on garde ce qui est en mémoire */ }
    if (garde) etat.fermes = etat.fermes.map((f, i) => (i === etat.active ? f : garde.fermes[i]));
  }

  /* Ce que l'appareil a gardé, et ce que cet onglet croit qu'il a gardé. */
  const lu = () => { try { return stock.getItem(S.CLE); } catch { return null; } };
  let connu = lu();

  /* Taille des textes, choisie par les parents pour cet appareil. */
  const TAILLE = 'ferme.texte';
  const taille = () => document.documentElement.dataset.texte || 'normal';
  function reglerTexte(t) { document.documentElement.dataset.texte = t; try { stock.setItem(TAILLE, t); } catch { /* le réglage ne dure que cette fois */ } }
  try { if (stock.getItem(TAILLE) === 'grand') document.documentElement.dataset.texte = 'grand'; } catch { /* stockage interdit */ }

  /* ---------- Construction des écrans ---------- */

  const portrait = (id) => (id === 'chien' ? icone('chien-' + (ferme().chien.robe || 'noir')) : id === 'chat' ? icone('chat-' + (ferme().chat.robe || 'roux')) : image(`images/portraits/${id}.webp`));
  /* Le fermier, avec le bonnet qu'il porte dans cette ferme. Sans bonnet, rien de plus n'est chargé. */
  const avatar = (n, classe, f = null) => {
    const im = image(`images/avatars/avatar${n}.webp`, '', classe), m = f && f.projets.bonnet.porte;
    if (m) window.Suite.charger(['tricot-donnees', 'bonnet']).then(() => window.Bonnet.habiller(n, m)).then((u) => { im.src = u; }, () => { /* le chapeau de paille reste */ });
    return im;
  };
  const aller = (ecran) => { location.hash = ecran; };
  /* Le but d'une mission suit l'enfant jusque dans l'atelier : { ecran, mission, produit }. L'atelier montre le bon travail, et le retour ramène à la mission. */
  let but = null;
  const allerPour = (ecran, mission, produit) => { but = { ecran, mission, produit }; aller(ecran); };
  /* Un projet envoie lui aussi dans un atelier, avec son propre retour : « Retour au goûter ». Une mission en cours n'est pas touchée. */
  const AU_PROJET = { boulangerie: 'à la boulangerie', gouter: 'au goûter', jus: 'au bar à jus', piquenique: 'au pique-nique', cremerie: 'à la crèmerie', soupe: 'à la soupe' };
  const ECRAN_PROJET = { village: 'village', bonnet: 'tricot', album: 'paires' };
  function allerProjet(famille, ecran, produit) {
    const f = ferme(), c = f.projets.village.cours, V = famille === 'village' && c; f.projets.vu = famille;
    but = { ecran, projet: famille, produit, retour: ECRAN_PROJET[famille], nom: V ? window.Projets.idee(c.id).nom : famille === 'bonnet' ? 'Mon bonnet' : 'Mon album', long: V ? `Retour ${AU_PROJET[c.id] || 'à ma commande'}` : famille === 'bonnet' ? 'Retour au bonnet' : 'Retour à l’album', icone: V ? 'l-marche' : famille === 'bonnet' ? 'pelote' : 'maison', avant: produit ? S.stock(f, produit) : 0, eu: false }; aller(ecran);
  }
  /* Le produit que l'on venait chercher est rangé : le retour vers le projet s'allume. */
  function rapporter() {
    if (!but || !but.projet || but.eu || !but.produit || S.stock(ferme(), but.produit) <= but.avant) return;
    but.eu = true; const b = jeu.querySelector('.atelier .haut > .pastille'); if (b) b.classList.add('premier');
  }
  const retourBut = () => (but.mission ? retour('missions', 'Ma mission') : h('button.pastille' + (but.eu ? '.premier' : ''), { type: 'button', 'aria-label': but.long, onclick: () => aller(but.retour) }, trace('retour'), icone(but.icone), but.nom));

  /* {marguerite} -> nom choisi par l'enfant */
  const avecNoms = (phrase) => phrase.replace(/\{(\w+)\}/g, (_, id) => ferme().noms[id]);

  const titreFerme = (f, i) => {
    if (!f || !f.prenom) return `Ferme ${i + 1}`;
    return `La ferme ${/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(f.prenom) ? 'd’' : 'de '}${f.prenom}`;
  };

  const retour = (vers = 'ferme', texte = 'La ferme') =>
    h('button.pastille', { type: 'button', onclick: () => aller(vers) }, trace('retour'), icone({ missions: 'l-missions', lieux: 'l-moulin', projets: 'l-marche' }[vers] || 'maison'), texte);

  function page(titre, corps, lien, action) {
    return h('section.ecran.page', {}, h('header.entete', {}, lien, h('h1', {}, titre), action), corps);
  }

  function demander(titre, texte, oui, icOui, action) {
    const d = h('dialog', { 'aria-label': titre });
    const fermer = () => { d.close(); d.remove(); };
    d.append(h('h2', {}, titre), h('p', {}, texte), h('div.rangee', {},
      bouton('Annuler', 'fermer', fermer, '.doux'),
      bouton(oui, icOui, () => { fermer(); action(); })));
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
  }

  /* ---------- Décors à toucher ---------- */

  function scene(donnees, haut, lieux = []) {
    const e = h('section.ecran.scene');
    let bulle = null;

    const fermerBulle = () => {
      if (!bulle) return;
      const { boite, point } = bulle;
      bulle = null;
      Voix.arreter(); boite.remove(); point.setAttribute('aria-expanded', 'false');
    };
    const ouvrir = (p, point) => {
      const memes = bulle && bulle.point === point;
      fermerBulle();
      if (memes) return;
      if (p.bruit) Sons.jouer(p.bruit);
      const titre = p.animal ? ferme().noms[p.animal] : p.titre, phrase = avecNoms(p.dire ? p.dire() : p.phrase);
      const boite = h('aside.bulle', { role: 'status' },
        p.animal ? portrait(p.animal) : p.icone ? icone(p.icone) : null,
        h('div', {}, h('h2', {}, titre), h('p', {}, phrase)),
        ecouter(phrase, 'la phrase'),
        h('button.fermer', { type: 'button', 'aria-label': 'Fermer', onclick: () => { fermerBulle(); point.focus({ preventScroll: true }); } }, trace('fermer')));
      bulle = { boite, point };
      point.classList.add('vu'); point.setAttribute('aria-expanded', 'true');
      e.append(boite);
    };

    const decor = h('div.decor', {}, image(donnees.decor, donnees.alt), donnees.couches);
    /* Sur téléphone, les zones de deux animaux voisins se chevauchent : c'est le plus proche du doigt qui répond. */
    const zones = new Map(), proche = (ev) => {
      if (!ev.detail) return ev.currentTarget; let b = ev.currentTarget, mieux = Infinity;
      for (const z of zones.keys()) { const r = z.getBoundingClientRect(), d = Math.hypot(ev.clientX - r.x - r.width / 2, ev.clientY - r.y - r.height / 2) / r.width; if (d < mieux) { mieux = d; b = z; } }
      return b;
    };
    for (const p of donnees.points) {      // hote : l'élément qui porte la zone, quand il se déplace
      const nom = p.animal ? ferme().noms[p.animal] : p.titre;
      /* Un animal brille sur son propre contour, un lieu s'entoure d'un trait lumineux. */
      const forme = p.forme && decor.querySelector(`[data-nom="${p.forme}"]`);
      /* Une fois touché, il ne brille plus, même quand on revient sur la ferme (f.touches, dans la sauvegarde). */
      const cle = p.cle || p.forme, deja = Boolean(cle) && ferme().touches.includes(cle);
      if (forme) forme.classList.add('brille');
      if (forme && deja) forme.classList.add('vu');
      const point = h('button.point' + (forme || p.hote ? '.sans-trait' : '') + (deja ? '.vu' : ''), {
        type: 'button', 'aria-label': nom, 'aria-expanded': 'false',
        style: p.hote ? {} : { left: p.x * 100 + '%', top: p.y * 100 + '%', width: p.r * 100 + '%', ...(p.h && { height: p.h * 100 + '%', aspectRatio: 'auto' }) },
        onclick: (ev) => zones.get(proche(ev))(),
      });
      zones.set(point, () => { if (forme) forme.classList.add('vu'); ouvrir(p, point); if (cle && !ferme().touches.includes(cle)) { ferme().touches.push(cle); enregistrer(); } }); (p.hote || decor).append(point);
    }
    decor.firstChild.addEventListener('click', fermerBulle);
    e.append(decor, h('header.haut', {}, haut), ...lieux);

    /* Les étiquettes suivent le décor, mais restent toujours entières dans l'écran. */
    const placer = () => {
      const c = decor.getBoundingClientRect(), v = e.getBoundingClientRect(), t = e.querySelector('.haut').getBoundingClientRect();
      for (const l of e.querySelectorAll('.lieu')) {
        const w = l.offsetWidth / 2 + 12, k = l.offsetHeight / 2 + 12;
        l.style.left = Math.min(v.width - w, Math.max(w, c.left + l.dataset.x * c.width)) + 'px';
        l.style.top = Math.min(v.height - k, Math.max(t.bottom + k, c.top + l.dataset.y * c.height)) + 'px';
      }
    };
    const observateur = new ResizeObserver(placer);
    observateur.observe(e);
    e.querySelectorAll('.lieu').forEach((l) => observateur.observe(l));
    e.quitter = () => observateur.disconnect();
    deuxTouches(e);
    return e;
  }

  /* Sur petit écran, les étiquettes sont petites. Au doigt, la première touche en choisit une et l'affiche en grand en haut, où elle ne cache aucun autre lieu ;
     la seconde, sur l'étiquette ou en haut, fait entrer. Toucher ailleurs la referme. À la souris et au clavier, un seul clic : le survol suffit pour lire. */
  function deuxTouches(e) {
    const petit = window.matchMedia('(max-height: 599px), (max-width: 899px)'), L = [...e.querySelectorAll('.lieu')]; let vise = null, grand = null;
    const ouvrir = (l) => {
      if (l === vise) return;
      vise = l; if (grand) grand.remove(); grand = null; e.classList.toggle('apercu', Boolean(l));
      for (const x of L) x.classList.toggle('vise', x === l);
      if (!l) return;
      grand = h('button.grand-lieu', { type: 'button', tabindex: '-1', 'aria-hidden': 'true', onclick: () => l.click() }, [...l.childNodes].map((n) => n.cloneNode(true)), h('span.entrer', {}, 'Entrer', trace('jouer')));
      e.append(grand);
    };
    for (const l of L) {
      l.addEventListener('pointerenter', (ev) => { if (petit.matches && ev.pointerType === 'mouse') ouvrir(l); });
      l.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse') ouvrir(null); });
    }
    e.addEventListener('click', (ev) => {
      const l = ev.target.closest('.lieu');
      if (!petit.matches || !ev.detail || ev.pointerType === 'mouse' || (l && l === vise) || (grand && grand.contains(ev.target))) return;
      ouvrir(l); if (l) ev.stopPropagation();
    }, true);
  }

  /* Le chien, quand l'enfant a choisi « Avec moi » : assis près de la maison. */
  const CHIEN = [.268, .398, .034, .046], SUIT = ['Je m’appelle {chien}. Aujourd’hui, je reste avec toi !', 'Ouaf ! J’ai fini ma sieste. On va voir les moutons ?', 'Une caresse derrière les oreilles, c’est ce que je préfère.'];
  let tourChien = 0;
  function compagnon(f) {
    if (!f.chien.robe || !f.chien.avec) return []; const im = icone('chien-' + f.chien.robe); im.className = 'couche ombre-chien'; im.dataset.nom = 'ferme-chien';
    Object.assign(im.style, window.Atelier.place(CHIEN)); return [im];
  }

  function ecranFerme() {
    const f = ferme();
    let points = f.saison === 'hiver' ? FERME.points.map((p) => ({ ...p, cle: 'etang-gele', phrase: 'L’étang est gelé, mais les canards gardent un petit trou d’eau pour nager.' })) : FERME.points;
    points = [...points, ...Recompenses.points(f), ...(f.chien.robe && f.chien.avec ? [{ x: CHIEN[0] + CHIEN[2] / 2, y: CHIEN[1] + CHIEN[3] / 2, r: .045, animal: 'chien', forme: 'ferme-chien', dire: () => { window.Sons.jouer('chien', .6); return SUIT[tourChien++ % SUIT.length]; } }] : [])];
    points.push(...window.Petits.points(f)); const chat = window.Petits.chat(f);
    if (chat) points.push({ hote: chat.e, animal: 'chat', dire: () => { chat.parler(); return Recompenses.parler('chat'); } });
    const e = scene({ ...FERME, points, couches: [...window.Amenager.couches(f), ...Recompenses.surLaFerme(f), ...window.Petits.surLaFerme(f), ...compagnon(f), ...(chat ? [chat.e] : [])], decor: window.Saisons.decor(f.saison), alt: `Vue d’ensemble de la ferme : ${SAISONS[f.saison].toLowerCase()}` }, [
      h('button.pastille', { type: 'button', 'aria-label': `${titreFerme(f, etat.active)} : changer mon fermier`, onclick: () => aller('fermier') }, avatar(f.avatar, 'tete', f), titreFerme(f, etat.active)),
      h('button.pastille.saison', { type: 'button', 'aria-label': `${SAISONS[f.saison]} : voir les saisons`, onclick: () => aller('saisons') }, trace(window.Saisons.INFOS[f.saison].trace), SAISONS[f.saison]),
      h('button.pastille.meteo', { type: 'button', 'aria-label': `${window.Meteo.TEMPS[window.Meteo.temps(f)].nom} : voir le temps qu’il fait`, onclick: () => aller('meteo') }, trace(window.Meteo.TEMPS[window.Meteo.temps(f)].trace)),
      pastillePaniers(f),
      window.Album.declencheur(f, 'ferme', enregistrer),
    ], FERME.lieux.map((l) => h('button.lieu', { type: 'button', 'data-x': l.x, 'data-y': l.y, onclick: () => aller(l.id) },
      icone(l.icone), h('span', {}, h('b', {}, l.nom), h('small', {}, l.id === 'missions' ? window.Missions.resume(f) : ATELIERS[l.id] ? resume(l.id, f) : avecNoms(l.sous || sousLieux(f)))))));
    e.classList.add('vue-ferme');
    const finir = window.Saisons.chute(f.saison, e.querySelector('.decor')), quitter = e.quitter;
    const jeuPetits = { ferme: f, avecNoms, enregistrer, rejouer: afficher, aller }, surprise = arrivee ? null : window.Petits.surprise(e, jeuPetits); let suite = surprise;
    e.quitter = () => { finir(); if (chat) chat.quitter(); if (suite) suite(); quitter(); };
    /* Une découverte accueille chaque nouvelle saison ; un petit devenu grand s'annonce juste après. */
    if (arrivee) {
      arrivee = false;
      const patience = setTimeout(() => window.Decouvertes.montrer(e, f.saison, f.decouvertes[f.saison], () => { enregistrer(); jeu.focus({ preventScroll: true }); suite = window.Petits.surprise(e, jeuPetits); }), 1800);
      const avant = e.quitter; e.quitter = () => { clearTimeout(patience); avant(); };
    }
    return e;
  }

  const ecranMeteo = () => page('Le temps qu’il fait', window.Meteo.corps(ferme(), { enregistrer, rejouer: afficher, aller, apprendre: () => window.Decouvertes.montrer(jeu.firstChild, 'meteo', ferme().decouvertes.meteo, () => { enregistrer(); jeu.focus({ preventScroll: true }); }) }), retour());

  let arrivee = false;
  function ecranSaisons() {
    const f = ferme(), suite = window.Saisons.INFOS[S.suivante(f.saison)];
    const changer = () => demander('Passer à la saison suivante\u00a0?', `On passe ${suite.vers}. Tes plantes et tes animaux t’attendent, rien n’est perdu.`, 'C’est parti', 'jouer', () => { S.changerSaison(f); enregistrer(); arrivee = true; aller(but && but.ecran === 'saisons' ? but.retour : 'ferme'); });
    return page('Les saisons', window.Saisons.corps(f, changer), but && but.ecran === 'saisons' ? retourBut() : retour());
  }

  /* Les nouveaux lieux et les soins aux animaux gagnés (js/parcours.js), et la route des livraisons. */
  const LIEUX = Object.fromEntries(S.LIEUX.map((id) => [id, { ecran: (jeu) => window.Parcours.ecran(id, jeu), resume: (_, noms, f) => avecNoms(window.Parcours.resume(id, f)) }]));
  const LENTS = (L) => Object.fromEntries(L.map(([id, M, sous]) => { const la = () => (sous ? window[M][sous] : window[M]); return [id, { ecran: (jeu) => la().ecran(jeu), resume: (...x) => la().resume(...x) }]; }));      // arrivés après le premier écran (js/suite.js)
  const ATELIERS = { poulailler: window.Poulailler, potager: window.Potager, champs: window.Champs, etable: window.Etable, pre: window.Pre, ...LIEUX, chat: { ...LIEUX.chat, ecran: window.Petits.ecranChat }, ...LENTS([['route', 'Route'], ['cour', 'Cour'], ['tuyaux', 'Construire', 'tuyaux'], ['enclos', 'Construire', 'enclos'], ['remorque', 'Remorque'], ['chien', 'Chien'], ['enquetes', 'Enquetes']]), amenager: window.Amenager, ...window.Maison.JEUX,
    /* Les trois projets arrivent à la demande (js/suite.js). */
    ...Object.fromEntries([['village', 'Village'], ['tricot', 'Tricot'], ['paires', 'Paires']].map(([id, M]) => [id, { ecran: (jeu) => window[M].ecran(jeu), resume: (_, n, f) => window.Projets.avancement(f, { village: 'village', tricot: 'bonnet', paires: 'album' }[id]).geste }])), fete: { ecran: (jeu) => window.Fete.ecran(jeu) } };
  /* Un animal qui n'est pas encore arrivé à la ferme n'a pas de soins. */
  const AMIS = ['poney', 'chevre', 'lapins', 'oies', 'chat'], peutAller = (id) => Boolean(ATELIERS[id] || ECRANS[id]) && (!AMIS.includes(id) || S.a(ferme(), id)) && (id !== 'niche' || Boolean(ferme().chien.robe));
  const sousLieux = (f) => (AMIS.some((id) => S.a(f, id) && !S.attente(f, id)) ? 'Tes amis t’attendent' : 'Moulin, cuisine, marché…');
  /* Quatre familles. La carte touchée est gardée : au retour, on la retrouve au même endroit. */
  /* Nom et lieux. L'illustration de chaque famille est dans images/cartes/. */
  const FAMILLES = {
    animaux: ['Les animaux', ['petits', 'poney', 'chevre', 'lapins', 'oies', 'chat', 'chien', 'niche', 'enclos']],
    cultures: ['Les cultures', ['verger', 'rucher', 'serre', 'compost', 'tuyaux']],
    produits: ['Fabriquer et vendre', ['moulin', 'cuisine', 'fromagerie', 'marche']],
    machines: ['Les machines', ['hangar', 'mecanique', 'cour', 'remorque', 'route']],
  };
  const NOMS = { route: 'Les livraisons', cour: 'La cour de la grange', tuyaux: 'L’eau du jardin', enclos: 'L’enclos des moutons', remorque: 'La remorque à ranger', chien: 'Le chien de berger', chat: '{chat}', niche: 'Soigner {chien}', enquetes: 'Les petites enquêtes', poney: '{poney}', chevre: '{chevre}', lapins: 'Les lapins', oies: 'Les oies' };
  /* L'illustration d'un lieu : images/cartes/lieux/<id>.webp, dans un dossier à part, car « marche » est aussi une mission. Quelques lieux partagent l'image d'une carte de même sujet. */
  const COMMUNES = { moulin: 'ble-moulin', cuisine: 'soupe', fromagerie: 'fromager', marche: 'marche', hangar: 'bon-outil', mecanique: 'roue', petits: 'un-petit' };
  const SEULES = ['poulailler', 'potager', 'champs', 'etable', 'pre', 'verger', 'rucher', 'serre', 'compost', 'tuyaux', 'poney', 'chevre', 'lapins', 'oies', 'enclos', 'cour', 'remorque', 'route', 'enquetes'];
  function dessinLieu(id, f) {
    if (COMMUNES[id]) return `images/cartes/${COMMUNES[id]}.webp`;
    const robe = id === 'chat' ? f.chat.robe || 'roux' : id === 'chien' || id === 'niche' ? f.chien.robe || 'noir' : f.saison === 'hiver' && window.Hiver[id] ? 'hiver' : '';
    return robe || SEULES.includes(id) ? `images/cartes/lieux/${id}${robe && '-' + robe}.webp` : null;
  }
  let famille = null, carteVue = null;
  const changerFamille = (id) => { famille = id; carteVue = null; afficher(); jeu.focus({ preventScroll: true }); };
  function ecranLieux() {
    if (!window.Suite.prete('lieux')) return ecranAttente('lieux');
    const f = ferme(), D = window.Parcours.DEFS, ouverts = (l) => l.filter(peutAller);
    const carte = (id) => {
      const nom = NOMS[id] || D[id].nom, dort = D[id] && D[id].ferme && D[id].ferme(f);
      return h('button.carte.rubrique' + (dort ? '.dort' : ''), { type: 'button', 'data-lieu': id, onclick: () => { carteVue = id; aller(id); } }, image(dessinLieu(id, f), '', 'illustration'), h('b', {}, avecNoms(nom)), h('span', {}, resume(id, f)));
    };
    const reserve = h('button.pastille.droite', { type: 'button', onclick: () => aller('reserve') }, icone('d-farine'), 'Ma réserve');
    if (famille) {
      const tous = famille === 'tout', l = ouverts(tous ? [...Object.values(FAMILLES).flatMap((q) => q[1]), 'enquetes'] : FAMILLES[famille][1]);
      return page(tous ? 'Tous les lieux' : FAMILLES[famille][0], h('div.corps', {}, h('div.corps.lieux-cartes', {}, l.map(carte))), h('button.pastille', { type: 'button', onclick: () => changerFamille(null) }, trace('retour'), icone('l-moulin'), 'Les lieux'), reserve);
    }
    /* Un travail commencé passe devant. */
    const encours = ouverts(Object.values(FAMILLES).flatMap((q) => q[1])).find((id) => /^À continuer|t’attend :/.test(resume(id, f)));
    return page('Les autres lieux', h('div.corps', {},
      encours ? h('div.reprendre', {}, h('h2.titre-groupe', {}, 'Reprendre'), carte(encours)) : null,
      h('div.corps.familles', {}, Object.entries(FAMILLES).map(([id, [nom, l]]) => h('button.carte.famille', { type: 'button', 'data-lieu': id, onclick: () => changerFamille(id) }, image(`images/cartes/${id === 'animaux' && !(peutAller('poney') && peutAller('chevre')) ? 'animaux-depart' : id}.webp`, '', 'illustration'), h('span', {}, h('b', {}, nom), h('small', {}, `${ouverts(l).length} activités`))))),
      h('div.rangee.milieu', {}, h('button.pastille', { type: 'button', 'data-lieu': 'enquetes', onclick: () => { carteVue = 'enquetes'; aller('enquetes'); } }, icone('l-enquetes'), 'Les petites enquêtes'), h('button.pastille', { type: 'button', onclick: () => changerFamille('tout') }, trace('loupe'), 'Tout voir'))),
    retour(), reserve);
  }
  const ecranReserve = () => page('Ma réserve', window.Reserve.corps(ferme(), { aller, peutAller }), venuDe === 'missions' ? retour('missions', 'Les missions') : venuDe === 'lieux' ? retour('lieux', 'Les lieux') : retour('maison', 'La maison'));
  const ecranMissions = () => page('Les missions', window.Missions.corps(ferme(), { avecNoms, enregistrer, rejouer: afficher, aller, allerPour, peutAller }), retour(), h('button.pastille.droite', { type: 'button', onclick: () => aller('reserve') }, icone('d-farine'), 'Ma réserve'));
  /* En hiver, le potager et les champs dorment sous la neige : on prépare le printemps. */
  const enHiver = (id, f) => f.saison === 'hiver' && window.Hiver[id];
  const resume = (id, f) => (enHiver(id, f) ? window.Hiver[id].resume(f.hiver) : ATELIERS[id].resume(f[id], f.noms, f));
  /* Les images des animaux et les pièces des engins finissent parfois d'arriver (js/suite.js). */
  function ecranAttente(id) {
    const TEXTE = ['projets', 'village', 'tricot', 'paires', 'fete'].includes(id) ? 'On ouvre ton projet…' : ['route', 'cour', 'tuyaux', 'enclos'].includes(id) ? 'On prépare le matériel…' : id === 'carnet' ? 'On cherche le carnet…' : 'Les animaux arrivent…';
    const texte = h('p', {}, TEXTE), refaire = bouton('Recommencer', 'retourner', () => lancer(), '.principal'), e = h('section.ecran.attente', { role: 'status' }, h('div.haut', {}, but ? retourBut() : ['village', 'tricot', 'paires', 'fete'].includes(id) ? retour('projets', 'Mes projets') : retour()), image('images/icones/maison.png', ''), texte, h('i', {}), refaire);
    const lancer = () => { refaire.hidden = true; texte.textContent = TEXTE; window.Suite.charger(window.Suite.besoins(id)).then(() => { if (jeu.firstChild === e) afficher(); }, () => { texte.textContent = 'Il manque quelque chose. Vérifie la connexion.'; refaire.hidden = false; }); };
    lancer(); return e;
  }
  /* Les images d'un lieu arrivent : son décor flou d'abord (js/apercus.js), puis tout à la fois. Pas d'outil réduit à son contour, pas d'ancienne cible sous le doigt.
     Le bouton de retour marche tout de suite, et une image trop lente ne bloque personne : après 6 secondes, on joue avec ce qui est là. */
  function arriver(e, cacher) {
    const decor = e.querySelector('.decor'), fond = decor && decor.querySelector(':scope > img:first-child'); if (!fond) return;
    const nom = /4x3\/([^/]+)\.webp$/.exec(fond.getAttribute('src') || ''), flou = nom && window.Apercus[nom[1]];
    const L = [...e.querySelectorAll('img')], manque = () => L.filter((i) => i.isConnected && !i.complete); if (!manque().length) return;
    if (flou) { decor.style.backgroundImage = `url(data:image/webp;base64,${flou})`; decor.classList.add('flou'); }
    window.Suite.occuper(L); const debut = Date.now(); let fini = false;
    const pret = () => { if (fini) return; fini = true; clearInterval(veille); e.classList.remove('arrive'); decor.classList.remove('flou'); decor.style.backgroundImage = ''; };
    const voir = () => { if (!e.isConnected && Date.now() - debut > 500) { fini = true; clearInterval(veille); return; } const q = manque(); if (!q.length || (Date.now() - debut > 6000 && fond.complete) || Date.now() - debut > 20000) pret(); };
    const veille = setInterval(voir, 60); if (cacher) setTimeout(() => { if (!fini) e.classList.add('arrive'); }, 0);
  }
  let vueDemandee = null, vueLibre = null;      // une vue ouverte à l'intérieur d'un projet (« Mon étal »), gardée si l'on tourne l'appareil
  /* « Mes projets ». Le retour ramène là d'où l'on est venu, même après avoir visité un projet. */
  let origineProjets = 'ferme';
  function ecranProjets() {
    if (['missions', 'maison', 'recompenses', 'ferme'].includes(venuDe)) origineProjets = venuDe;
    if (!window.Suite.prete('projets')) return ecranAttente('projets');
    const o = { missions: ['missions', 'Les missions'], maison: ['maison', 'La maison'], recompenses: ['recompenses', 'Les surprises'] }[origineProjets];
    return page('Mes projets', window.MesProjets.corps(ferme(), { aller, enregistrer, rejouer: afficher, demander, valider, ouvrir: (famille) => { ferme().projets.vu = famille; enregistrer(false); aller(ECRAN_PROJET[famille]); }, autres: () => { ferme().projets.vu = 'village'; enregistrer(false); aller('village'); vueDemandee = 'autres'; } }), o ? retour(...o) : retour());
  }
  function ecranAtelier(id) {
    if (!enHiver(id, ferme()) && !window.Suite.prete(id)) return ecranAttente(id);
    window.Atelier.regler(ferme().aide);
    const jeuAtelier = { ferme: ferme(), but, vue: vueLibre, montrer: (v) => { vueLibre = v; afficher(); jeu.focus({ preventScroll: true }); }, valider, demander, allerProjet, retour: but ? retourBut() : ['village', 'tricot', 'paires', 'fete'].includes(id) ? retour('projets', 'Mes projets') : id === 'amenager' || window.Maison.JEUX[id] ? retour('maison', 'La maison') : S.LIEUX.includes(id) || ['route', 'cour', 'tuyaux', 'enclos', 'remorque', 'chien', 'enquetes'].includes(id) ? retour('lieux', 'Les lieux') : retour(), avecNoms, portrait, avatar, enregistrer, rejouer: () => { vueLibre = null; afficher(); }, aller: (ou, vue) => { aller(ou); if (vue) vueDemandee = vue; }, peutAller };
    const e = (enHiver(id, ferme()) || ATELIERS[id]).ecran(jeuAtelier); window.Atelier.cadrer(e, id); arriver(e, true);
    const stop = window.Noms.rencontre(e, id, jeuAtelier), quitter = e.quitter;
    e.quitter = () => { stop(); if (quitter) quitter(); };
    return e;
  }

  /* Le carnet : une rubrique par lieu et par saison, puis ses découvertes. */
  let rubrique = null;
  function ecranCarnet() {
    if (!window.Suite.prete('carnet')) return ecranAttente('carnet');
    const f = ferme(), SERIES = window.Decouvertes.SERIES, dessin = (serie) => (serie.trace ? trace(serie.trace) : icone(serie.icone));
    const compte = (id) => `${f.decouvertes[id].vues.length} sur ${SERIES[id].liste.length}`;
    if (!rubrique) {
      return page('Mon carnet', h('div.corps.rubriques', {}, Object.entries(SERIES).map(([id, serie]) =>
        h('button.carte.rubrique', { type: 'button', onclick: () => { rubrique = id; afficher(); jeu.focus({ preventScroll: true }); } }, dessinLieu(id, f) ? image(dessinLieu(id, f), '', 'illustration') : dessin(serie), h('b', {}, serie.nom), h('span', {}, compte(id))))), retour('maison', 'La maison'));
    }
    const serie = SERIES[rubrique], vues = serie.liste.filter((d) => f.decouvertes[rubrique].vues.includes(d.id)), reste = serie.liste.length - vues.length;
    return page(serie.nom, h('div.corps', {},
      h('div.carnet', {}, vues.map((d) => h('div.trouvee', {}, h('p', {}, d.texte), ecouter(d.texte, 'cette découverte'))),
        reste ? h('div.adecouvrir', {}, trace('idee'), h('p', {}, vues.length ? `Encore ${reste} à découvrir.` : 'Rien ici pour le moment. Une découverte arrive à la fin de chaque travail.')) : null)),
    h('button.pastille', { type: 'button', onclick: () => { rubrique = null; afficher(); jeu.focus({ preventScroll: true }); } }, trace('retour'), trace('carnet'), 'Le carnet'), h('span.pastille.droite', {}, compte(rubrique)));
  }

  function ecranRecompenses() {
    return page('Les surprises', Recompenses.corps(ferme(), { avecNoms, portrait, enregistrer, rejouer: afficher, aller }), retour());
  }

  /* ---------- Maison, fermes, fermier ---------- */

  /* La maison : on entre dans la pièce et on touche les objets (js/maison.js). Les quatre jeux sont sur la table. */
  /* Le compte des paniers, en haut de la ferme et de la maison. Il saute quand un panier vient d'être gagné. */
  let vusPaniers = null;
  function pastillePaniers(f) {
    const n = S.paniers(f), b = h('button.pastille.paniers', { type: 'button', 'aria-label': `${Recompenses.nombre(n)} : voir les surprises`, onclick: () => aller('recompenses') }, trace('panier'), h('b', {}, n), h('span', {}, n > 1 ? 'paniers' : 'panier'), trace('cadeau'));
    if (vusPaniers && vusPaniers.f === f && n > vusPaniers.n) b.classList.add('gagne'); vusPaniers = { f, n }; return b;
  }
  function ecranMaison() {
    const f = ferme(), M = window.Maison; let e = null;
    e = scene({ decor: 'images/decors/4x3/maison.webp', alt: 'La pièce à vivre de la ferme, avec quatre jeux sur la grande table', points: [], couches: [...M.couches(f, avatar(f.avatar, 'portrait', f)), ...M.zones(aller, () => e)] }, [
      retour(), h('button.pastille', { type: 'button', onclick: () => aller('fermes') }, icone('maison'), 'Mes fermes'), pastillePaniers(f), h('button.pastille', { type: 'button', onclick: () => aller('parents') }, trace('cle'), 'Parents'),
    ], M.etiquettes(aller));
    e.classList.add('vue-maison', 'panneau'); window.Atelier.cadrer(e, 'maison'); return e;
  }

  const ecranAnimaux = () => page('Mes animaux', window.Noms.page(ferme(), { ferme: ferme(), portrait, enregistrer, rejouer: afficher }), retour('maison', 'La maison'));
  const ecranAlbum = () => page('Mon album', window.Album.corps(ferme(), { enregistrer, rejouer: () => { afficher(); jeu.focus({ preventScroll: true }); } }), retour('maison', 'La maison'));

  function creer(place) { brouillon = { place, ferme: S.nouvelleFerme() }; PleinEcran.auto(); aller('fermier'); }
  function continuer(i, ecran = 'ferme') { etat.active = i; enregistrer(false); PleinEcran.auto(); setTimeout(() => Sons.jouer('coq', .5), 250); aller(ecran); }

  /* La partie gardée sur l'appareil vient d'un jeu plus récent (onglet resté ouvert, ancienne copie) : on n'écrit rien, et l'on recharge le bon jeu. */
  function copier() { const nom = `ma-ferme-${new Date().toLocaleDateString('fr-CA')}.json`, url = URL.createObjectURL(new Blob([lu()], { type: 'application/json' })), a = h('a', { href: url, download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000); }
  function ecranRecente() {
    const t = 'Ta ferme est bien gardée. Elle a été ouverte avec un jeu plus récent. Recharge le jeu pour la retrouver.';
    return h('section.ecran.scene.accueil', {}, h('div.decor', {}, image(window.Saisons.decor('printemps'), 'La ferme vue d’en haut')), h('header.haut', {}, h('h1.enseigne', {}, icone('favori-64'), 'Ma ferme')),
      h('div.entree', {}, h('p.message', { role: 'alert' }, t, ' ', ecouter(t, 'la phrase')), h('button.bouton.grand', { type: 'button', onclick: () => location.reload() }, trace('retourner'), h('span.agir', {}, 'Recharger')), window.self !== window.top ? null : h('button.pastille', { type: 'button', onclick: copier }, trace('sortir'), 'Garder une copie (parents)')));
  }
  /* Accueil : la ferme elle-même, et un seul grand bouton. */
  function ecranAccueil() {
    if (S.plusRecente(stock)) return ecranRecente();
    const derniere = etat.active !== null && etat.fermes[etat.active] ? etat.active : etat.fermes.findIndex(Boolean), f = etat.fermes[derniere], S0 = f ? f.saison : 'printemps', projet = f && window.Projets.reprendre(f);
    const e = h('section.ecran.scene.accueil', {}, h('div.decor', {}, image(window.Saisons.decor(S0), 'La ferme vue d’en haut')),
      h('header.haut', {}, h('h1.enseigne', {}, icone('favori-64'), 'Ma ferme'), h('button.pastille', { type: 'button', onclick: () => aller('parents') }, trace('cle'), 'Parents')),
      h('div.entree', {},
        sauvegardeOk ? null : h('p.message', { role: 'alert' }, 'Cet appareil refuse d’enregistrer la partie. Demande à un parent.'),
        f ? h('button.bouton.grand', { type: 'button', onclick: () => continuer(derniere) }, avatar(f.avatar, 'tete', f), h('span', {}, h('span.agir', {}, trace('jouer'), 'Continuer'), h('small', {}, `${titreFerme(f, derniere)} · ${SAISONS[f.saison]}`)))
          : h('button.bouton.grand', { type: 'button', onclick: () => creer(0) }, trace('jouer'), h('span.agir', {}, 'Jouer')),
        f ? h('div.rangee', {}, projet ? h('button.pastille.reprise', { type: 'button', onclick: () => { f.projets.vu = projet.famille; continuer(derniere, ECRAN_PROJET[projet.famille]); } }, icone({ village: 'l-marche', bonnet: 'pelote', album: 'maison' }[projet.famille]), `Reprendre : ${projet.court}`) : null, h('button.pastille', { type: 'button', onclick: () => aller('fermes') }, icone('maison'), 'Mes fermes')) : null));
    const finir = window.Saisons.chute(S0, e.querySelector('.decor')); e.quitter = finir; e.append(h('p.maj', { role: 'status', hidden: true })); mettreAJour(window.MiseAJour.etat(), e);
    return e;
  }
  /* Une nouvelle version : on le dit à l'accueil, et là seulement on recharge. Rien n'est en cours, et la ferme est déjà enregistrée. Jamais deux fois en une minute. */
  function mettreAJour(v, e = jeu.firstChild) {
    const p = e && e.querySelector('.maj'); if (!v || !p) return;
    p.textContent = v === 'prete' ? 'La nouvelle version est là !' : 'Une nouvelle version arrive…'; p.hidden = false; if (v !== 'prete') return;
    setTimeout(() => {
      if (!p.isConnected || document.querySelector('dialog[open]')) return;
      try { if (Date.now() - (Number(sessionStorage.getItem('ma-ferme-maj')) || 0) < 60000) return; sessionStorage.setItem('ma-ferme-maj', String(Date.now())); } catch { return; }
      location.reload();
    }, 900);
  }
  window.MiseAJour.suivre((v) => mettreAJour(v));

  function ecranFermes() {
    return page('Mes fermes', h('div.corps.trois', {}, etat.fermes.map((f, i) => (f
      ? h('button.carte.ferme.tactile', { type: 'button', onclick: () => continuer(i) }, avatar(f.avatar, 'portrait', f), h('div', {}, h('h2', {}, titreFerme(f, i)), h('p', {}, SAISONS[f.saison])), h('span.bouton', {}, trace('jouer'), 'Continuer'))
      : h('button.carte.ferme.tactile', { type: 'button', onclick: () => creer(i) }, image('images/decors/4x3/moisson.webp'), h('div', {}, h('h2', {}, `Ferme ${i + 1}`), h('p', {}, 'Un champ tout neuf')), h('span.bouton.doux', {}, trace('pousse'), 'Commencer'))))),
    retour('accueil', 'Accueil'), h('button.pastille.droite', { type: 'button', onclick: () => aller('parents') }, trace('cle'), 'Parents'));
  }

  function ecranFermier() {
    const f = ferme();
    const pret = () => {
      if (brouillon) { const { place } = brouillon; brouillon = null; etat.fermes[place] = f; etat.active = place; enregistrer(); setTimeout(() => Sons.jouer('coq', .5), 250); }
      aller('ferme');
    };
    const avatars = [1, 2, 3, 4].map((n) => h('button.avatar', { type: 'button', role: 'radio', 'aria-label': `Fermier ${n}`, 'aria-checked': String(n === f.avatar), tabindex: n === f.avatar ? 0 : -1, onclick: () => choisir(n) }, avatar(n, '', f), trace('ok')));
    const choisir = (n) => {
      f.avatar = n; enregistrer();
      avatars.forEach((b, i) => { b.setAttribute('aria-checked', String(i + 1 === n)); b.tabIndex = i + 1 === n ? 0 : -1; });
    };
    const aides = [['apprenti', 'Montre-moi', 'main'], ['fermier', 'Je cherche un peu', 'loupe'], ['expert', 'Tout seul !', 'etoile']].map(([id, nom, ic]) => h('button.aide-choix', { type: 'button', role: 'radio', 'aria-checked': String(f.aide === id), onclick: (ev) => { f.aide = id; enregistrer(); for (const b of ev.currentTarget.parentNode.children) b.setAttribute('aria-checked', String(b === ev.currentTarget)); } }, trace(ic), nom));
    const groupe = h('div.avatars', { role: 'radiogroup', 'aria-label': 'Ton fermier', onkeydown: (ev) => {
      const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!pas) return;
      ev.preventDefault();
      choisir(((f.avatar - 1 + pas + 4) % 4) + 1); avatars[f.avatar - 1].focus();
    } }, avatars);
    /* Chaque lettre est enregistrée. Les animaux reçoivent leur nom plus tard, à la première rencontre (js/noms.js). */
    const prenom = h('input.champ', { id: 'prenom', type: 'text', maxlength: S.LONGUEUR_NOM, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', value: f.prenom, placeholder: 'Écris-le ici',
      oninput: (ev) => { f.prenom = S.texte(ev.target.value); enregistrer(); }, onkeydown: (ev) => { if (ev.key === 'Enter') ev.target.blur(); } });
    return page('Choisis ton fermier', h('div.corps', {}, groupe,
      h('div.corps.identite', {},
        h('div.carte', {}, h('h2', {}, h('label', { for: 'prenom' }, 'Ton prénom')), prenom, h('p.note', {}, 'Ton prénom reste sur cet appareil.'), f.projets.bonnet.porte || f.projets.bonnet.favoris.length ? h('div.rangee', {}, f.projets.bonnet.porte ? h('button.pastille', { type: 'button', onclick: () => { S.porter(f, null); enregistrer(); afficher(); } }, icone('e-chapeau'), 'Remettre mon chapeau') : h('button.pastille', { type: 'button', onclick: () => { S.porter(f, f.projets.bonnet.favoris[f.projets.bonnet.favoris.length - 1]); enregistrer(); afficher(); } }, icone('pelote'), 'Mettre mon bonnet')) : null, f.choix.echarpe ? h('p.mon-echarpe', {}, icone('echarpe-' + f.choix.echarpe), 'Ton écharpe, en laine de tes moutons') : null),
        h('div.carte', {}, h('h2', {}, 'Ton aide'), h('div.aides', { role: 'radiogroup', 'aria-label': 'Ton aide' }, aides)))),
    brouillon ? h('button.pastille', { type: 'button', onclick: () => aller('accueil') }, trace('retour'), 'Accueil') : retour(), bouton('C’est prêt', 'ok', pret, '.droite'));
  }

  /* ---------- Coin des parents ---------- */

  /* Page d'essai affichée dans un cadre (claude.ai) : le navigateur y refuse les téléchargements. */
  const incrustee = window.self !== window.top;
  function sansInternet() {
    const DIT = { pret: 'Prêt sur cet appareil : le jeu marche aussi sans connexion.', prepare: 'Préparation en cours. On peut jouer pendant ce temps ; laisse le jeu ouvert quelques minutes.', attend: 'À terminer : connecte cet appareil à internet, puis rouvre le jeu.', non: 'Le jeu ouvert ici ne se garde pas tout seul sur l’appareil.' }, p = h('p', { role: 'status' }, '…');
    const voir = () => window.MiseAJour.horsLigne().then((v) => { if (p.textContent !== DIT[v]) p.textContent = DIT[v]; if (v === 'prepare') setTimeout(() => { if (p.isConnected) voir(); }, 3000); }); voir(); return h('div.carte', {}, h('h2', {}, 'Sans internet'), p);
  }
  let messageParents = '';
  function ecranParents() {
    const dire = (m) => { messageParents = m; afficher(); };
    const pleines = etat.fermes.map((f, i) => [f, i]).filter(([f]) => f);
    const liste = (e) => e.fermes.map((f, i) => (f ? titreFerme(f, i) : null)).filter(Boolean).join(', ') || 'aucune ferme';

    const sortir = async () => {
      const nom = `ma-ferme-${new Date().toLocaleDateString('fr-CA')}.json`;
      const fichier = new File([S.ecrire(etat)], nom, { type: 'application/json' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [fichier] })) {
        try { await navigator.share({ files: [fichier] }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      const url = URL.createObjectURL(fichier), a = h('a', { href: url, download: nom });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    };
    const choix = h('input', { type: 'file', accept: '.json,application/json', hidden: '', onchange: async () => {
      const f = choix.files[0];
      choix.value = '';
      if (!f) return;
      let lu;
      try { lu = S.lire(await f.text()); } catch (e) {
        dire(e.message === 'version' ? 'Ce fichier vient d’une version plus récente du jeu.' : 'Ce fichier n’est pas une sauvegarde du jeu. Rien n’a changé.');
        return;
      }
      const remplacer = () => { etat = lu; enregistrer(false, true); dire('Les fermes du fichier sont en place.'); };
      if (!pleines.length) { remplacer(); return; }
      demander('Remplacer les fermes\u00a0?', `Le fichier contient : ${liste(lu)}. Il remplace celles de cet appareil : ${liste(etat)}.`, 'Remplacer', 'entrer', remplacer);
    } });

    return page('Pour les parents', h('div.corps.parents', {},
      h('p.message', { role: 'status' }, sauvegardeOk ? messageParents : 'Ce navigateur refuse l’enregistrement. Quitte la navigation privée, ou garde un fichier de secours.'),
      h('div.carte', {}, h('h2', {}, 'Fichier de secours'),
        h('p', {}, 'Le jeu s’enregistre tout seul sur cet appareil. Ce fichier protège les trois fermes et permet de les retrouver sur un autre appareil.'),
        incrustee ? h('p.note', {}, 'Dans cette version d’essai en ligne, seul « Reprendre un fichier » fonctionne.') : null,
        h('div.rangee', {}, incrustee ? null : bouton('Enregistrer un fichier', 'sortir', sortir), bouton('Reprendre un fichier', 'entrer', () => choix.click(), '.doux'), choix)),
      h('div.carte', {}, h('h2', {}, 'Taille des textes'), h('p', {}, 'Exemple : « Touche un bac mûr pour récolter. »'),
        h('div.rangee', { role: 'radiogroup', 'aria-label': 'Taille des textes' }, [['normal', 'Normal'], ['grand', 'Grand']].map(([t, nom]) => h('button.aide-choix.large', { type: 'button', role: 'radio', 'aria-checked': String(taille() === t), onclick: () => { reglerTexte(t); afficher(); } }, nom)))),
      h('div.carte', {}, h('h2', {}, 'Voix'),
        h('p', {}, Voix.disponible() ? 'Les consignes sont lues par la voix française de cet appareil.' : 'Aucune voix française n’a été trouvée sur cet appareil. Elle s’ajoute dans ses réglages de langue.'),
        h('div.rangee', {}, ecouter('Bonjour ! Bienvenue à la ferme.', 'un essai de la voix'), h('span', {}, 'Essayer la voix'))),
      h('div.carte', {}, h('h2', {}, 'Bruits de la ferme'),
        h('p', {}, Sons.actif ? 'Les animaux, l’eau et les moteurs font du bruit. Sur iPhone et iPad, vérifie aussi que le mode silencieux est coupé.' : 'Les bruits sont coupés. La voix qui lit les consignes marche toujours.'),
        h('div.rangee', {}, bouton(Sons.actif ? 'Couper les bruits' : 'Remettre les bruits', Sons.actif ? 'fermer' : 'son', () => { Sons.regler(!Sons.actif); afficher(); }, '.doux'), Sons.actif ? bouton('Essayer', 'son', () => Sons.jouer('coq', .5), '.doux') : null)),
      h('div.carte', {}, h('h2', {}, 'Plein écran'), ...(PleinEcran.installe() ? [h('p', {}, 'Le jeu est installé sur cet appareil.')] : [
        PleinEcran.possible() ? h('div.rangee', {}, bouton('Plein écran', 'ecran', PleinEcran.basculer, '.doux')) : null,
        h('p', {}, PleinEcran.enLigne ? 'Pour l’ouvrir comme une application : dans Safari, touche « Partager », puis « Sur l’écran d’accueil ». Sur Android, ouvre le menu, puis « Installer ».'
          : 'Sur iPhone, le plein écran demande que le jeu ait sa propre adresse internet. Il pourra alors être ajouté à l’écran d’accueil.')])),
      sansInternet(),
      pleines.length ? h('div.carte', {}, h('h2', {}, 'Effacer une ferme'), pleines.map(([f, i]) => h('div.rangee', {}, h('b', {}, titreFerme(f, i)),
        bouton('Effacer', 'effacer', () => demander(`Effacer «\u00a0${titreFerme(f, i)}\u00a0»\u00a0?`, 'Cette ferme sera perdue, sauf si elle est dans un fichier de secours.', 'Effacer', 'effacer', () => {
          etat.fermes[i] = null;
          if (etat.active === i) etat.active = null;
          enregistrer(false, true); dire('La ferme est effacée.');
        }), '.doux')))) : null,
      h('p.version', {}, `Ma ferme, version ${window.Donnees.VERSION}.`)), ferme() && venuDe !== 'accueil' && venuDe !== 'fermes' ? retour('maison', 'La maison') : retour('accueil', 'Accueil'));
  }

  /* ---------- Navigation ---------- */

  const ECRANS = { accueil: ecranAccueil, fermes: ecranFermes, fermier: ecranFermier, lieux: ecranLieux, missions: ecranMissions, reserve: ecranReserve, ferme: ecranFerme, saisons: ecranSaisons, meteo: ecranMeteo, maison: ecranMaison, album: ecranAlbum, animaux: ecranAnimaux, carnet: ecranCarnet, recompenses: ecranRecompenses, parents: ecranParents, projets: ecranProjets };
  const HORS = ['accueil', 'fermes', 'parents'];      // écrans qui n'ont pas besoin d'une ferme ouverte
  let precedent = null, venuDe = null;

  function afficher() {
    if (etiquette) { etiquette.remove(); etiquette = null; }
    let nom = location.hash.slice(1);
    if (!ECRANS[nom] && !ATELIERS[nom]) nom = 'accueil';
    if (nom !== 'fermier') brouillon = null;
    if (nom !== 'accueil' && S.plusRecente(stock)) nom = 'accueil';
    if (!ferme() && !HORS.includes(nom)) nom = 'accueil';
    if (ferme() && !HORS.includes(nom) && !peutAller(nom)) nom = 'lieux';
    if (but && nom !== but.ecran) but = null;
    if (precedent !== nom) { vueLibre = vueDemandee; vueDemandee = null; if (nom === 'lieux' && !ATELIERS[precedent] && precedent !== 'reserve') { famille = null; carteVue = null; } venuDe = precedent; rubrique = null; window.Album.fermer(); }
    Voix.arreter();
    if (jeu.firstChild && jeu.firstChild.quitter) jeu.firstChild.quitter();
    if (nom !== 'parents') messageParents = '';
    const haut = precedent === nom && jeu.firstChild ? jeu.firstChild.scrollTop : 0;
    jeu.replaceChildren(ECRANS[nom] ? ECRANS[nom]() : ecranAtelier(nom));
    if (ferme() && window.Meteo.DEHORS.includes(nom) && !(nom === 'potager' && ferme().saison === 'hiver')) {      // en hiver, on trie les graines dans la cabane : la neige n'y tombe pas
      const e = jeu.firstChild, arreter = window.Meteo.ciel(e, ferme(), nom === 'ferme' ? 1 : .55), quitter = e.quitter; e.quitter = () => { arreter(); if (quitter) quitter(); }; }
    if (ECRANS[nom]) arriver(jeu.firstChild, false);
    if (nom === 'parents' || nom === 'animaux') jeu.firstChild.scrollTop = haut;
    if (precedent !== null && precedent !== nom) jeu.focus({ preventScroll: true });
    const vue = nom === 'lieux' && carteVue && precedent !== nom && jeu.querySelector(`[data-lieu="${carteVue}"]`);
    if (vue) { vue.scrollIntoView({ block: 'center' }); vue.focus({ preventScroll: true }); }
    precedent = nom; dessineDebout = window.Rotation.debout();
    Sons.ambiance(!ferme() ? '' : ['accueil', 'ferme', 'potager', 'champs', 'pre', 'route', 'cour', 'tuyaux', 'enclos', 'remorque', 'chien', 'enquetes', 'verger', 'rucher', 'marche'].includes(nom) ? ferme().saison : ['chevre', 'lapins', 'oies'].includes(nom) ? 'amis-' + ferme().saison : nom);
  }

  window.addEventListener('hashchange', afficher);
  /* Un écran préparé pendant que l'appareil était debout est refait une fois couché. Les autres sont gardés, avec le travail en cours. */
  let dessineDebout = false;
  window.Rotation.recouche(() => { if (dessineDebout && !document.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) afficher(); });
  /* Un autre onglet vient d'enregistrer. On garde la ferme ouverte ici ; l'écran ne change que si c'est elle qui a changé. */
  function reprendre() {
    connu = lu();
    const ici = etat.active, avant = ici === null ? '' : JSON.stringify(etat.fermes[ici]), neuf = S.charger(stock);
    neuf.active = ici !== null && neuf.fermes[ici] ? ici : null; etat = neuf;
    if (HORS.includes(precedent) || avant !== (neuf.active === null ? '' : JSON.stringify(neuf.fermes[ici]))) afficher();
  }
  window.addEventListener('storage', (ev) => { if (ev.key === S.CLE) reprendre(); });
  /* Un téléphone endort l'onglet caché, qui ne reçoit alors aucune nouvelle : on compare en revenant. Sinon, le prochain geste effacerait ce qui a été gagné à côté. */
  const revenir = () => { const n = lu(); if (!document.hidden && sauvegardeOk && n && n !== connu) reprendre(); };
  for (const ev of ['focus', 'pageshow']) window.addEventListener(ev, revenir);
  document.addEventListener('visibilitychange', revenir);
  document.addEventListener('visibilitychange', () => { if (document.hidden) Voix.arreter(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  /* Au lancement : l'accueil, puis la dernière ferme en une touche. */
  history.replaceState(null, '', '#accueil');
  afficher();
  /* Le premier écran est là : la suite peut venir, sans gêner. */
  window.addEventListener('load', () => window.Suite.reste().catch(() => {}));
})();
