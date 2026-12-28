/* L'étable : ramasser le fumier à la pelle, étaler la paille, nourrir, donner à boire, brosser et traire, puis une découverte.
   Pour chaque travail, l'enfant prend d'abord l'objet, puis s'en sert. Positions en fraction du décor 4:3 (js/morceaux.js). */
(function () {
  'use strict';
  const { h, image, icone } = window.Interface;
  const A = window.Atelier, { calme, entre, place, bordOvale, bordPoints } = A;
  const S = window.Sauvegarde, { articuler, oreille, doux } = window.Marionnettes;
  const IMG = 'images/etable/', M = window.Morceaux.etable, P = window.Morceaux.etablePoints, V = window.BetesGrandes.vache, Q = V.points;

  const TRAVAUX = [['nettoyer', 'Nettoyer', 'pelle'], ['pailler', 'Paille', 'paille'], ['nourrir', 'Nourrir', 'foin'], ['abreuver', 'Eau', 'arrosoir'], ['brosser', 'Brosser', 'brosse'], ['traire', 'Traire', 'seau']];
  const BRASSEES = 3, JETS = 8;
  const MANGEOIRE = [.655, .47, .26, .21], BASSINE = [.755, .665, .19, .135], PIS = [.345, .505, .115, .2], BIDON_ZONE = [.57, .57, .11, .21], COULEE = 3;      // COULEE : secondes pour vider le seau
  /* Bouts des pis, bord du seau, col du bidon. */
  const TETINES = [Q.tetine0, Q.tetine1], SEAU = [.4065, .625], BIDON = [.624, .59];

  const FAIT = {
    nettoyer: (p) => !p.crottes.some(Boolean),
    pailler: (p) => p.litiere.every(Boolean),
    nourrir: (p) => p.foin >= BRASSEES,
    abreuver: (p) => p.eau,
    brosser: (p) => p.propre,
    traire: (p) => p.verse,
  };
  const prochain = (p) => TRAVAUX.map((t) => t[0]).find((o) => !FAIT[o](p));
  /* L'objet qu'il faut avoir en main. Pour traire, les mains suffisent. */
  const objet = (o, p) => ({ nettoyer: 'pelle', pailler: 'paille', nourrir: 'foin', abreuver: 'arrosoir', brosser: 'brosse', traire: !p.seau ? 'seau' : p.lait === JETS ? 'plein' : null }[o]);

  function resume(p, noms, f) {
    const o = prochain(p);
    if (S.attente(f, 'etable')) return `${noms.marguerite} se repose`;
    return p.fini ? `${noms.marguerite} a faim` : !o ? `${noms.marguerite} est contente` : { nettoyer: 'L’étable est à nettoyer', pailler: 'Il faut de la paille', nourrir: `${noms.marguerite} a faim`, abreuver: `${noms.marguerite} a soif`, brosser: `${noms.marguerite} est à brosser`, traire: 'C’est l’heure de la traite' }[o];
  }

  /* charge : du fumier attend sur la pelle. */
  function phrase(o, p, tenu, charge) {
    if (FAIT[o](p)) return { nettoyer: 'Le sol est tout propre !', pailler: 'Quel bon lit de paille !', nourrir: '{marguerite} se régale !', abreuver: '{marguerite} a de l’eau fraîche !', brosser: '{marguerite} est toute propre !', traire: 'Le bidon est plein de bon lait !' }[o];
    if (objet(o, p) && tenu !== objet(o, p)) {
      return { nettoyer: 'Prends la pelle pour ramasser le fumier.', pailler: p.litiere.some(Boolean) ? 'Reprends de la paille.' : 'Prends de la paille dans la botte.', nourrir: p.foin ? 'Reprends du foin.' : '{marguerite} a faim. Prends du foin, en haut de la botte.', abreuver: 'Prends l’arrosoir pour remplir la bassine.', brosser: 'Prends la brosse, sur la barrière.', traire: p.seau ? 'Le seau est plein. Prends-le.' : 'Prends le seau vide.' }[o];
    }
    if (o === 'traire') return !p.seau ? 'Pose le seau sous {marguerite}.' : p.lait === JETS ? 'Verse le lait dans le bidon.' : p.lait ? 'Continue, le seau se remplit !' : 'Touche les pis de {marguerite} pour la traire.';
    return { nettoyer: charge ? 'Vide la pelle dans la brouette.' : 'Glisse la pelle sous le fumier.', pailler: 'Étale la paille sur le sol propre.', nourrir: 'Mets le foin dans la mangeoire.', abreuver: 'Verse l’eau dans la bassine.', brosser: 'Frotte la boue avec la brosse.' }[o];
  }

  /* jeu : { ferme, retour, avecNoms, portrait, enregistrer, rejouer, aller } */
  function ecran(jeu) {
    const f = jeu.ferme, p = S.reveiller(f, 'etable'), repos = p.fini;
    if (repos) Object.assign(p, { crottes: p.crottes.map(() => false), litiere: p.litiere.map(() => true), foin: BRASSEES, eau: true });
    let travail = (jeu.but && { lait: 'traire', fumier: 'nettoyer' }[jeu.but.produit]) || prochain(p) || 'traire', vivant = true, occupe = repos, minuteur = 0, trame = 0;
    /* Ce que l'écran montre : la partie change tout de suite, l'image quand la main a fini son geste. */
    const vu = { crottes: [...p.crottes], litiere: [...p.litiere], brouette: 3 - p.crottes.filter(Boolean).length, foin: p.foin, eau: p.eau, seau: p.seau, lait: p.lait, verse: p.verse, porte: false };
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);

    const morceau = (nom) => { const i = image(`${IMG}${nom}.webp`), [x, y, l, k] = M[nom].pos; i.className = 'morceau'; Object.assign(i.style, place([x, y, l, k]), { zIndex: 2 }); return i; };
    const NOMS = ['ballot', 'tasfoin', 'pelle', 'brosse', 'arrosoir', 'crotte0', 'crotte1', 'crotte2', 'paille0', 'paille1', 'paille2', 'foin1', 'foin2', 'foin3', 'eau', 'bidon1', 'seau0', 'seau1', 'seau2', 'seau3', 'brouette0', 'brouette1', 'brouette2', 'brouette3'];
    const images = Object.fromEntries(NOMS.map((n) => [n, morceau(n)])), attend = morceau('seau-attend'), derriere = ['crotte0', 'crotte1', 'crotte2', 'paille0', 'paille1', 'paille2'];
    const zone = (pos, action, nom) => h('button.zone.' + nom, { type: 'button', style: place(pos), onclick: action });
    const sales = [0, 1, 2].map((i) => { const [x, y] = P['sale' + i]; return zone([x - .07, y - .06, .14, .1], () => auSol(i), 'sale'); });
    const mangeoire = zone(MANGEOIRE, nourrir, 'mangeoire'), bassine = zone(BASSINE, abreuver, 'bassine'), pis = zone(PIS, traire, 'pis'), bidon = zone(BIDON_ZONE, verser, 'bidon');
    const effets = h('canvas.couche.effets', { 'aria-hidden': 'true' });
    const decor = h('div.decor', {}, image('images/decors/4x3/etable.webp', 'Une étable en bois : une vache noire et blanche, une mangeoire, une bassine, un bidon, de la paille et une brouette.'), derriere.map((n) => images[n]));
    const vache = window.Marionnettes.creer(decor, 1);
    decor.append(...NOMS.filter((n) => !derriere.includes(n)).map((n) => images[n]), attend);
    decor.append(...A.pile(f, 'etable', [[.865, .455, .15], [.88, .375, .14]]), ...window.Petits.dansLAtelier('etable', f));
    images.ballot.classList.add('visible'); images.tasfoin.classList.add('visible');
    const consigne = A.consigne(), barre = A.barre(TRAVAUX, choisir);
    const versPre = h('button.pastille.droite', { type: 'button', onclick: () => jeu.aller('pre') }, icone('mouton'), 'Le pré');
    const e = h('section.ecran.scene.atelier.serre' + (repos ? '' : '.panneau'), {}, decor, h('header.haut', {}, jeu.retour, consigne, versPre), repos ? null : barre);

    const main = A.main(decor, f.avatar, .17), lueurs = A.lueurs(decor);
    const PELLE = { pose: 'poing', objet: A.TENUS.pelle(.22) }, PLEINE = { pose: 'poing', objet: A.TENUS.pellePleine(.22) }, PAILLE = { src: 'images/icones/brassee-paille.png', l: .15, ax: .5, ay: .22 }, FOIN = { src: 'images/icones/brassee-foin.png', l: .15, ax: .5, ay: .25 };
    const BROSSE = A.TENUS.brosse(.09), PLEIN = { src: IMG + 'seau-plein.webp', l: .085, k: 92 / 105, ax: .5, ay: .1, bout: [.965, .19] }, VIDE = { ...PLEIN, src: IMG + 'seau-vide.webp' }, ARROSOIR = A.arrosoir(.15);
    const large = ([x, y, l, k], m = .015) => [x - m, y - m, l + 2 * m, k + 2 * m], SEAU_POS = M.seau0.pos;
    const utile = (id) => () => !occupe && TRAVAUX.some(([t]) => objet(t, p) === id && !FAIT[t](p));
    const prises = A.prises({ decor, main,
      objets: {
        pelle: { nom: 'La pelle', zone: M.pelle.pos, bord: M.pelle.bord, marge: .028, z: 907, image: images.pelle, ici: [M.pelle.pos[0] + M.pelle.pos[2] * .72, M.pelle.pos[1] + M.pelle.pos[3] * .38], tenu: PELLE, permis: utile('pelle'), glisser: pelleter, repose: renverser },
        paille: { nom: 'La botte de paille', zone: M.ballot.pos, bord: M.ballot.bord, reserve: true, ici: [.17, P.ballot[1]], tenu: { pose: 'poing', objet: PAILLE }, permis: utile('paille'), refus: () => { if (FAIT.nettoyer(p)) return false; choisir('pailler'); return true; } },
        foin: { nom: 'Le foin', zone: M.tasfoin.pos, bord: M.tasfoin.bord, z: 906, reserve: true, ici: [.17, P.foin[1]], tenu: { pose: 'poing', objet: FOIN }, permis: utile('foin') },
        arrosoir: { nom: 'L’arrosoir', zone: M.arrosoir.pos, bord: M.arrosoir.bord, image: images.arrosoir, ici: [M.arrosoir.pos[0] + M.arrosoir.pos[2] * .62, M.arrosoir.pos[1] + .03], tenu: { pose: 'poing', objet: ARROSOIR }, permis: utile('arrosoir') },
        brosse: { nom: 'La brosse', zone: large(M.brosse.pos, .02), image: images.brosse, ici: [M.brosse.pos[0] + M.brosse.pos[2] / 2, M.brosse.pos[1] + M.brosse.pos[3] / 2], tenu: { pose: 'poing', objet: BROSSE }, permis: utile('brosse') },
        seau: { nom: 'Le seau vide', zone: M['seau-attend'].pos, image: attend, ici: [SEAU[0] + M['seau-attend'].pos[0] - SEAU_POS[0], SEAU[1] + M['seau-attend'].pos[1] - SEAU_POS[1] - .01], tenu: { pose: 'poing', objet: VIDE }, permis: () => !occupe && !p.seau },
        plein: { nom: 'Le seau plein de lait', zone: SEAU_POS, z: 907, ici: [SEAU[0], SEAU[1] - .03], tenu: { pose: 'poing', objet: PLEIN }, permis: () => !occupe && p.lait === JETS && !p.verse },
      },
      pris(id) {
        window.Sons.jouer(id === 'paille' || id === 'foin' ? 'paille' : 'prendre');
        if (id === 'plein') { vu.porte = true; }
        const o = TRAVAUX.map((t) => t[0]).find((t) => objet(t, p) === id && !FAIT[t](p));
        clearTimeout(minuteur); avis = ''; if (o) travail = o;
        afficher();
      } });
    prises.zones.plein.classList.add('cachee');

    /* --- La vache vit --- */
    const un = (n, d) => ({ p: Q[n + '0'], q: Q[n + '1'], l: V.os[n], d, a: 0 });
    const os = { oreille: un('oreille', .7), machoire: un('machoire', .8), tete: un('tete', .5), cou: un('cou', .95), queue: { ...un('queue', .9), seul: true } }, OS = Object.values(os), souffle = { x: Q.corps[0], y: Q.corps[1], rx: .15, ry: .12, a: 0 };
    os.cou.epaule = true;
    const corps = vache.ajouter({ source: IMG + 'vache.webp', pos: M.vache.pos, os: OS, souffle, grille: [44, 34] });
    corps.visible = true;
    const mimiques = window.Marionnettes.animer(decor,corps,'etable');
    let consomme = 0, rides = 0, repasVu = false;
    let mange = 0, prochaineBouchee = 1, attention = 0, coupOreille = 2, coupQueue = 1.5, tQueue = 0, tOreille = 9;
    const but = { cou: 0, tete: 0 };
    function vivre(dt, t) {
      souffle.a = calme() ? 0 : .0045 * Math.sin(t * 1.5);
      prochaineBouchee -= dt; attention = Math.max(0, attention - dt);
      if (vu.foin >= BRASSEES && !attention && prochaineBouchee <= 0) { mange = mange ? 0 : 1; prochaineBouchee = mange ? entre(4, 6) : entre(5, 9); if (mange && !repos) window.Sons.jouer('paille', .4); }
      if (attention) mange = 0;
      const reduit = calme(), contact = doux((os.cou.a - .48) / .2);
      const tire = mange && !reduit ? contact * .035 * (1 + Math.sin(t * 2.6)) : 0;
      if (mange && !repasVu && !prises.tenu && !main.occupee && depart===null) {
        repasVu = true; window.Marionnettes.rapprocher(decor,.67,.47,2100);
      }
      if (mange && contact && !reduit && consomme < 1) {
        consomme = Math.min(1,consomme+contact*dt*.058);
        images.foin3.style.transformOrigin = '50% 63%';
        images.foin3.style.scale = '1 '+(1-.48*consomme);
      }
      but.cou = mange ? .74 - tire : attention ? -.10 : reduit ? 0 : .035 * Math.sin(t * .5) + mimiques.nez;
      but.tete = mange ? .32 + tire * 1.6 : attention ? -.08 + (reduit ? 0 : .03 * Math.sin(t * 3)) : reduit ? 0 : .05 * Math.sin(t * .37 + 1);
      articuler(os.cou, but.cou, 6, dt);
      articuler(os.tete, but.tete, 8, dt);
      const mastication = mange && !reduit ? contact * doux((Math.sin(t * 1.25) + .6) / .55) : !reduit && !attention && vu.foin ? .58*doux(Math.sin(t*.85)) : 0;
      articuler(os.machoire, .055 * mastication * Math.sin(t * 5.2), 19, dt);
      if (reduit) { os.oreille.a = os.queue.a = 0; return; }
      coupOreille -= dt; if (coupOreille < 0) { coupOreille = entre(2, 6); tOreille = 0; } tOreille += dt; os.oreille.a = .31 * oreille(tOreille);
      coupQueue -= dt; if (coupQueue < 0) { coupQueue = entre(3, 8); tQueue = 0; } tQueue += dt;
      const fort = tQueue < 2.4 ? Math.sin(Math.PI * tQueue / 2.4) : 0; os.queue.a = .03 * Math.sin(t * 1.1) + fort * .30 * Math.sin(tQueue * 5.2) + fort * .12;
    }
    const caresse = h('button.zone.corps', { type: 'button', 'aria-label': `Caresser ${f.noms.marguerite}`, style: { ...place([.60, .27, .17, .2]), zIndex: 1 }, onclick: () => {
      if (main.occupee) return;
      mimiques.toucher(); attention = 3.2; window.Sons.jouer('vache', .6);
      if (!prises.tenu) main.faire([{ x: .69, y: .36, pose: 'ouverte', objet: null, duree: 350 }, { x: .73, y: .41, tourne: -8, duree: 320 }, { x: .69, y: .36, duree: 320 }, { x: .73, y: .41, tourne: -8, duree: 320 }]);
    } });
    decor.append(caresse);

    /* --- Brosser --- */
    let boue = null, couleBoue = null;
    if (!p.propre) {
      boue = A.frotter({
        decor, main, libelle: `Brosser ${f.noms.marguerite}`, src: IMG + 'boue.webp', pos: M.boue.pos, cases: M.boue.cases, colonnes: S.FROTTE[0], fait: S.deplier(p.boue, S.FROTTE[0] * S.FROTTE[1]), rayon: .042,
        outil: { pose: 'poing', objet: BROSSE }, tenu: () => !occupe && prises.tenu === 'brosse', permis: () => !occupe && avoir('brosser'), pret: () => { couleBoue.change(); },
        trait: (x, y, long) => { mimiques.brosser(x,y); couleBoue.change(); window.Sons.tenir('brosse', .5); poussiere(x, y, long); }, garder: () => { if (!p.propre) { p.boue = S.plier(boue.fait); jeu.enregistrer(); } },
        fini: () => { p.propre = true; p.boue = ''; disparait = true; prises.ranger(); attention = 3; geste(); } });
      couleBoue = vache.ajouter({ source: boue.toile, pos: M.boue.pos, os: OS, souffle, grille: [44, 34] });
      decor.append(boue.zone);
    }
    let disparait = false;
    const brouette = h('button.zone.cachee', { type: 'button', 'aria-label': 'La brouette : vider la pelle', style: { zIndex: 909 }, onclick: vider }); A.silhouette(brouette, M.brouette0.bord, .02);
    decor.append(...sales, brouette, mangeoire, bassine, bidon, pis, effets);

    for (const z of [mangeoire, bassine, bidon]) z.style.zIndex = 903;

    /* --- Contours --- */
    const T = M.foin3.pos;
    lueurs.lier({ ...prises.zones, brouette3: brouette, sale0: sales[0], sale1: sales[1], sale2: sales[2], mangeoire, bassine, bidon, pis, sous: pis });
    for (const id of ['pelle', 'arrosoir', 'brosse', 'vache', 'brouette3']) lueurs.tracer(id, M[id].bord);
    lueurs.tracer('paille', M.ballot.bord); lueurs.tracer('foin', M.tasfoin.bord); lueurs.tracer('seau', M['seau-attend'].bord); lueurs.tracer('plein', M.seau3.bord);
    lueurs.tracer('mangeoire', bordPoints([[.655, .515], [.672, .495], [.905, .495], [.915, .535], [.912, .68], [.668, .68], [.660, .60]])); lueurs.tracer('bassine', M.eau.bord && bordPoints([[.758, .682], [.80, .664], [.85, .660], [.90, .664], [.942, .684], [.930, .775], [.89, .798], [.85, .802], [.80, .796], [.768, .772]]));
    lueurs.tracer('bidon', bordPoints([[.600, .578], [.625, .572], [.650, .580], [.656, .600], [.672, .604], [.666, .640], [.664, .765], [.62, .776], [.584, .765], [.582, .640], [.574, .604], [.592, .600]]));
    lueurs.tracer('pis', bordOvale(Q.pis[0], Q.pis[1], .036, .044)); lueurs.tracer('sous', bordOvale(SEAU[0], SEAU[1] + .055, .042, .03));
    [0, 1, 2].forEach((i) => { const [x, y] = P['sale' + i]; lueurs.tracer('sale' + i, bordOvale(x, y - .008, .052, .036)); });

    function choisir(id) {
      if (occupe) return;
      clearTimeout(minuteur); avis = '';
      if (id === 'pailler' && !FAIT.nettoyer(p)) { id = 'nettoyer'; avis = 'Nettoie le sol avant d’étaler la paille.'; }
      if (prises.tenu && prises.tenu !== objet(id, p)) { renverser(); prises.ranger(); }
      travail = id; afficher();
    }
    /* L'enfant touche la cible sans l'objet : on lui montre ce qu'il doit prendre. */
    function avoir(o) {
      if (FAIT[o](p)) return false;
      const il = objet(o, p); if (!il || prises.tenu === il) { if (travail !== o) { travail = o; afficher(); } return true; }
      if (travail !== o) { if (prises.tenu) { renverser(); prises.ranger(); } travail = o; afficher(); }
      main.vite(); return false;
    }

    /* --- Ce que la main mime quand l'enfant ne sait pas quoi faire --- */
    const tirer = (n) => { const [x, y] = TETINES[n % 2]; return [{ x: x + .004, y: y - .012, pose: 'poing', objet: null, duree: 200 }, { x: x + .004, y: y + .008, duree: 170 }]; };
    /* Le bord avant de la pelle glisse sous le tas, de droite à gauche ; puis elle se vide au-dessus de la brouette. */
    const pelleterVers = ([x, y]) => [{ x: x + .055, y: y + .012, bout: true, duree: 420 }, { x: x - .045, y: y + .012, bout: true, duree: 420 }], versBrouette = () => { const [x, y] = P.brouette; return [{ x: x + .02, y: y - .06, bout: true, duree: 560 }, { x: x - .01, y: y - .02, bout: true, tourne: -26, duree: 300 }]; };
    const auFoin = { x: .785, y: .50 }, penche = [{ x: .755, y: .535, duree: 450 }, { x: .765, y: .56, tourne: 28, duree: 350 }];
    /* Le seau pivote autour de son bord : c'est de là que part le lait. */
    const BEC = { x: BIDON[0] - .010, y: BIDON[1] - .055 }, porter = [{ ...BEC, y: BEC.y - .03, bout: true, duree: 700 }];
    function exemple() {
      if (occupe || FAIT[travail](p)) return null;
      const il = objet(travail, p);
      if (il && prises.tenu !== il) return prises.exemple(il);
      if (travail === 'nettoyer') return charge < 0 ? pelleterVers(P['sale' + p.crottes.indexOf(true)]) : versBrouette();
      if (travail === 'pailler') { const [x, y] = P['sale' + p.litiere.indexOf(false)]; return [{ x, y: y - .04, duree: 900 }, { x: x + .02, y: y - .03, duree: 300 }]; }
      if (travail === 'nourrir') return [{ ...auFoin, duree: 1000 }, { ...auFoin, y: .52, duree: 300 }];
      if (travail === 'abreuver') return penche;
      if (travail === 'brosser') return [[.34, .42, 500], [.5, .42, 600], [.36, .48, 600], [.5, .49, 600]].map(([x, y, duree]) => ({ x, y, duree, bout: true }));
      return !p.seau ? [{ x: SEAU[0], y: SEAU[1] - .02, duree: 800 }] : p.lait === JETS ? porter : [...tirer(0), ...tirer(1), ...tirer(0)];
    }

    function afficher() {
      const montrer = (n, oui) => images[n].classList.toggle('visible', Boolean(oui)), niveau = Math.ceil(vu.lait / JETS * 3), tenu = prises.tenu;
      for (const i of [0, 1, 2]) { montrer('crotte' + i, vu.crottes[i]); montrer('paille' + i, vu.litiere[i]); }
      for (const n of [1, 2, 3]) { montrer('foin' + n, vu.foin === n); montrer('seau' + n, vu.seau && !vu.verse && !vu.porte && niveau === n); }
      montrer('seau0', vu.seau && !vu.porte && (vu.verse || !niveau)); attend.classList.toggle('visible', !vu.seau && tenu !== 'seau');
      for (const n of [0, 1, 2, 3]) montrer('brouette' + n, vu.brouette === n && !vu.litiere.some(Boolean));      // une fois le sol propre, la brouette s'en va
      for (const o of ['pelle', 'arrosoir', 'brosse']) montrer(o, !prises.sorti(o) && !(o === 'pelle' && FAIT.nettoyer(p) && vu.litiere.some(Boolean)));
      brouette.classList.toggle('cachee', charge < 0);
      montrer('eau', vu.eau); montrer('bidon1', vu.verse || coulee);
      prises.zones.plein.classList.toggle('cachee', p.lait < JETS || p.verse); prises.zones.seau.classList.toggle('cachee', p.seau);
      sales.forEach((z, i) => { z.style.zIndex = 908; z.classList.toggle('cachee', !p.crottes[i] && p.litiere[i]); z.setAttribute('aria-label', p.crottes[i] ? `Fumier ${i + 1} : ramasser à la pelle` : `Sol propre ${i + 1} : étaler de la paille`); });
      mangeoire.setAttribute('aria-label', p.foin < BRASSEES ? 'La mangeoire : mettre du foin' : 'La mangeoire pleine'); bassine.setAttribute('aria-label', p.eau ? 'La bassine d’eau' : 'La bassine vide : verser de l’eau');
      pis.setAttribute('aria-label', !p.seau ? 'Sous la vache : poser le seau' : 'Les pis : traire'); bidon.setAttribute('aria-label', p.verse ? 'Le bidon plein' : 'Le bidon : verser le lait');
      pis.style.zIndex = travail === 'brosser' ? 1 : 907;      // sous la brosse, le ventre se frotte aussi
      if (boue) boue.zone.classList.toggle('actif', travail === 'brosser');
      prises.maj(); if (main.occupee) lueurs.eteindre(travail === 'traire' && p.seau && p.lait < JETS ? 'pis' : null);
      main.apres(annoncer);
    }
    /* Consigne, contours et tâche suivante : seulement quand la main a fini son geste. */
    function annoncer() {
      const tenu = prises.tenu, il = objet(travail, p), actif = !occupe && !FAIT[travail](p), pret = actif && (!il || tenu === il);
      for (const id of ['pelle', 'paille', 'foin', 'arrosoir', 'brosse', 'seau', 'plein']) lueurs.montrer(id, actif && il === id && tenu !== id);
      [0, 1, 2].forEach((i) => lueurs.montrer('sale' + i, pret && ((travail === 'nettoyer' && charge < 0 && p.crottes[i]) || (travail === 'pailler' && !p.litiere[i]))));
      lueurs.montrer('brouette3', pret && travail === 'nettoyer' && charge >= 0);
      lueurs.montrer('mangeoire', pret && travail === 'nourrir'); lueurs.montrer('bassine', pret && travail === 'abreuver'); lueurs.montrer('vache', pret && travail === 'brosser');
      lueurs.montrer('sous', pret && travail === 'traire' && !p.seau); lueurs.montrer('pis', pret && travail === 'traire' && p.seau && p.lait < JETS); lueurs.montrer('bidon', pret && travail === 'traire' && p.lait === JETS);
      barre.maj(travail, (id) => FAIT[id](p));
      if (repos) return;
      if (coulee) { consigne.dire('Le lait coule dans le bidon.'); main.montrer(null); return; }
      consigne.dire(jeu.avecNoms(avis || phrase(travail, p, tenu, charge >= 0)));
      main.montrer(exemple()); clearTimeout(minuteur);
      if (!prochain(p)) { if (!fin) { fin = true; plusTard(decouverte, 2400); } } else if (FAIT[travail](p)) minuteur = plusTard(() => { travail = prochain(p); afficher(); }, 1900);
    }

    let fin = false;
    function geste() { avis = ''; if (!prochain(p)) occupe = true; jeu.enregistrer(); afficher(); }

    function decouverte() {
      window.Decouvertes.montrer(e, 'etable', f.decouvertes.etable, () => {
        S.finirAtelier(f, 'etable'); S.choisir(f, 'sortie', 'etable'); jeu.enregistrer();
        attention = 4; window.Sons.jouer('vache', .7);
        consigne.remove(); barre.remove();
        /* Elle a bien mangé : l'enfant décide où elle va. En hiver, elle reste au chaud. */
        const merci = (id) => { S.choisir(f, 'sortie', id); jeu.enregistrer(); if (id === 'pre') partir(); mot = A.repos(jeu, 'etable', e, jeu.avecNoms(id === 'pre' ? '{marguerite} part brouter dans le pré. Va la voir !' : 'Merci ! {marguerite} se repose.')); jeu.retour.focus({ preventScroll: true }); };
        if (f.saison === 'hiver') merci('etable'); else A.choix(e, jeu.avecNoms('Où va {marguerite} maintenant ?'), [{ id: 'pre', nom: 'Dans le pré', icone: 'herbe', texte: 'Elle broute avec les moutons.' }, { id: 'etable', nom: 'Dans l’étable', icone: 'foin', texte: 'Elle se repose sur la paille.' }], merci);
      }, 1);
    }

    /* --- Gestes --- */
    let charge = -1, avis = '', mot = null;      // charge : tas posé sur la pelle ; il quitte la partie seulement une fois dans la brouette
    function charger(i) { charge = i; vu.crottes[i] = false; avis = ''; prises.changer(PLEINE); window.Sons.jouer('paille', .5); afficher(); }
    function renverser() { if (charge < 0) return; vu.crottes[charge] = true; charge = -1; afficher(); }
    function verserPelle() {
      if (charge < 0) return;
      p.crottes[charge] = false; if (!p.crottes.some(Boolean)) S.ramasser(f, 'fumier'); charge = -1; vu.brouette += 1; prises.changer(PELLE); window.Sons.jouer('poser', .7);
      if (FAIT.nettoyer(p)) prises.ranger();
      geste();
    }
    /* La pelle tenue et glissée : elle se charge en passant sous un tas, et se vide en arrivant sur la brouette. */
    function pelleter(x, y) {
      if (occupe || main.occupee) return;
      if (charge < 0) { const i = p.crottes.findIndex((oui, n) => oui && Math.hypot(P['sale' + n][0] - x, (P['sale' + n][1] - y) * .75) < .045); if (i >= 0) charger(i); return; }
      const [bx, by] = P.brouette; if (Math.abs(x - bx) < .085 && Math.abs(y - by) < .09) verserPelle();
    }
    function vider() {
      if (occupe || charge < 0 || main.occupee) return;
      const [a, b] = versBrouette(), n = charge;
      main.faire([a, { ...b, fait: () => { if (charge === n) verserPelle(); } }, { ...a, duree: 260 }]);
    }
    function auSol(i) {
      if (occupe) return;
      if (p.crottes[i]) {
        if (!avoir('nettoyer') || main.occupee) return;
        if (charge >= 0) { main.vite(); return; }
        const [a, b] = pelleterVers(P['sale' + i]);
        main.faire([a, { ...b, fait: () => { if (charge < 0 && prises.tenu === 'pelle') charger(i); } }, { x: b.x + .03, y: b.y - .05, bout: true, objet: PLEINE.objet, duree: 260 }]);
        return;
      }
      if (!FAIT.nettoyer(p)) { avoir('nettoyer'); return; }
      if (p.litiere[i] || !avoir('pailler')) return;
      p.litiere[i] = true;
      const [x, y] = P['sale' + i]; prises.vider();
      main.faire([{ x, y: y - .05, duree: 420 }, { x: x + .025, y: y - .04, tourne: 8, duree: 200, fait: () => { vu.litiere[i] = true; window.Sons.jouer('paille'); afficher(); } }, { x: x - .02, y: y - .04, tourne: -8, duree: 220 }, { pose: 'ouverte', objet: null, duree: 220 }]);
      geste();
    }
    function nourrir() {
      if (occupe || !avoir('nourrir')) return;
      const n = p.foin += 1; prises.vider();
      main.faire([{ ...auFoin, duree: 500, fait: () => { vu.foin = n; window.Sons.jouer('paille'); if (n === BRASSEES) prochaineBouchee = .6; afficher(); } }, { pose: 'ouverte', objet: null, duree: 240 }]);
      geste();
    }
    function abreuver() {
      if (occupe || !avoir('abreuver')) return;
      p.eau = true;
      const [a, b] = penche;
      main.faire([{ ...a, duree: 320 }, { ...b, duree: 260, fait: () => { pluie = 1.5; } }, { ...b, duree: 1400, fait: () => { vu.eau = true; rides = 1.6; afficher(); } }, { x: a.x, y: a.y, duree: 260 }]);
      prises.ranger(); geste();
    }
    function traire() {
      if (occupe || p.verse || p.lait === JETS || !avoir('traire')) return;
      if (!p.seau) {
        p.seau = true; prises.vider();
        main.faire([{ x: SEAU[0], y: SEAU[1] - .01, duree: 480, fait: () => { vu.seau = true; window.Sons.jouer('poser'); afficher(); } }, { pose: 'ouverte', objet: null, duree: 200 }]);
        geste(); return;
      }
      const n = p.lait += 1, [a, b] = tirer(n), [x, y] = TETINES[n % 2];
      main.faire([{ ...a, duree: 110 }, { ...b, duree: 130, fait: () => { jets.push({ x, y, t: 0 }); window.Sons.jouer('lait'); } }, { duree: 130, fait: () => { vu.lait = n; afficher(); } }]);
      geste();
    }
    function verser() {
      if (occupe || !p.seau || p.lait < JETS || !avoir('traire')) return;
      p.verse = true; S.ramasser(f, 'lait');
      prises.vider(); occupe = true;
      /* Une seule horloge pour l'angle du seau, le filet, le niveau et le bruit : voir couler(). */
      main.faire([{ ...porter[0], objet: PLEIN, duree: 480, fait: () => { coulee = { t: 0, objet: PLEIN }; afficher(); } }]);
      jeu.enregistrer(); afficher();
    }
    let coulee = null;
    const douce = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
    function couler(c, dt) {
      const q = coulee; q.t += dt;
      const angle = 52 * douce(q.t / .7) + 34 * douce((q.t - .7) / 1.8), plein = 1 - douce((q.t - .5) / 2), debit = q.t < .5 ? 0 : Math.min(1, Math.sin(Math.PI * Math.min(1, (q.t - .5) / 2)) * 1.25), objet = plein > .12 ? PLEIN : VIDE;
      main.suivre({ ...BEC, y: BEC.y - .03 * (1 - douce(q.t / .5)), bout: true, tourne: angle, pose: 'poing', objet });
      images.bidon1.style.opacity = 1 - plein;
      if (debit > .02) {
        window.Sons.tenir('eau', .12 + .4 * debit, .8);
        c.save(); c.beginPath(); c.rect(0, 0, W, BIDON[1] * H + H * .004); c.clip(); A.filet(c, BEC.x * W, BEC.y * H, (BIDON[0] + .001) * W, BIDON[1] * H, W * (.005 + .012 * debit), temps, Math.min(1, debit * 3)); c.restore();
        A.mousse(c, BIDON[0] * W, BIDON[1] * H, W * .018, H * .006, temps, debit * .8);
      } else if (q.t > 2.4 && !q.gouttes) { q.gouttes = 1; for (const ms of [0, 170, 390]) plusTard(() => gouttes.push({ x: BEC.x, y: BEC.y, vx: .012, vy: 0, sol: BIDON[1], l: .0016 }), calme() ? 0 : ms); }
      if (q.t < COULEE) return;
      coulee = null; images.bidon1.style.opacity = ''; vu.verse = true; occupe = !prochain(p);
      main.lacher([{ x: BIDON[0] - .06, y: BIDON[1] - .16, pose: 'poing', objet: VIDE, duree: 260 }, { x: SEAU[0], y: SEAU[1] - .03, duree: 600, fait: () => { vu.porte = false; afficher(); } }, { pose: 'ouverte', objet: null, duree: 160 }]);
      afficher();
    }

    /* --- Poussière, lait et eau --- */
    let pluie = 0, W = 0, H = 0, r = 1, propre = true, temps = 0;
    const jets = [], grains = [], gouttes = [];
    function poussiere(x, y, long) {
      if (calme() || long < .002) return;
      for (let i = 0; i < 2 && grains.length < 90; i++) grains.push({ x: x + entre(-.03, .03), y: y + entre(-.02, .03), vx: entre(-.05, .05), vy: entre(-.04, .02), t: entre(.5, .9), l: entre(.0012, .0032) });
    }
    const goutter = (x, y, sol, n, vite) => { if (!calme()) for (let i = 0; i < n && gouttes.length < 60; i++) gouttes.push({ x, y, vx: entre(-vite, vite), vy: entre(-.30, -.10), sol, l: entre(.0008, .0019) }); };
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; r = Math.min(2, devicePixelRatio || 1); effets.width = W * r; effets.height = H * r; });
    observateur.observe(decor);
    function dessiner(dt) {
      temps += dt;
      const actif = rides>0 || pluie > 0 || coulee || jets.length || grains.length || gouttes.length;
      if (!actif && propre) return;
      propre = !actif;
      const c = effets.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, effets.width, effets.height); c.setTransform(r, 0, 0, r, 0, 0);
      if (pluie > 0) { pluie -= dt; A.eau(c, r, W, H, .855, .60, .70, .02); }
      if (rides>0) { rides -= dt; if (!calme()) { c.setTransform(r,0,0,r,0,0); window.Marionnettes.ondes(c,W,H,.853,.699,.07,rides); } }
      /* Un jet fin sort du pis, vise le seau et fait de la mousse. */
      const surface = SEAU[1] + .030 - .022 * p.lait / JETS;
      for (let i = jets.length; i--;) {
        const j = jets[i], avant = j.t; j.t += dt; if (j.t > .42) { jets.splice(i, 1); continue; }
        const force = Math.sin(Math.PI * Math.min(1, j.t / .42)), tete = Math.min(1, j.t / .09), queue = Math.max(0, (j.t - .30) / .12), x1 = SEAU[0] + (j.x - SEAU[0]) * .45, y0 = j.y + .004;
        const x = (k) => (j.x + (x1 - j.x) * k) * W, y = (k) => (y0 + (surface - y0) * k) * H;
        A.filet(c, x(queue), y(queue), x(tete), y(tete), W * .0034, temps, .5 + force * .5);
        if (tete === 1) { A.mousse(c, x1 * W, surface * H, W * .022, H * .0085, temps, force); if (avant < .09) goutter(x1, surface, surface, 5, .05); }
      }
      if (coulee) couler(c, dt);
      for (let i = gouttes.length; i--;) {
        const g = gouttes[i]; g.vy += 1.5 * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.y > g.sol && g.vy > 0) { gouttes.splice(i, 1); continue; }
        const l = g.l * W, a = Math.atan2(g.vy * H, g.vx * W); c.fillStyle = '#fffdf6'; c.strokeStyle = 'rgba(170,160,140,.55)'; c.lineWidth = .6; c.beginPath(); c.ellipse(g.x * W, g.y * H, l * 1.5, l, a, 0, 7); c.fill(); c.stroke();
      }
      for (let i = grains.length; i--;) {
        const g = grains[i]; g.t -= dt; g.vy += .25 * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.t <= 0) { grains.splice(i, 1); continue; }
        c.fillStyle = `rgba(118,80,46,${Math.min(.8, g.t * 1.6)})`; c.beginPath(); c.arc(g.x * W, g.y * H, g.l * W, 0, 7); c.fill();
      }
    }
    let avant = 0;
    function boucle(t) {
      if (!vivant) return;
      trame = requestAnimationFrame(boucle);
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; dessiner(dt);
      mimiques.pas(dt,calme(),!mange && !attention && !prises.tenu && depart===null,couleBoue);
      /* Pendant qu'on la brosse, elle reste bien en place. */
      if (travail === 'brosser' && !p.propre && !occupe) { for (const o of OS) articuler(o, 0, 14, dt); souffle.a = 0; } else vivre(dt, temps);
      if (couleBoue && disparait) { couleBoue.opacite = Math.max(0, couleBoue.opacite - dt * 1.7); if (!couleBoue.opacite) couleBoue.visible = false; }
      if (depart !== null) avancerVersPre(dt);
      vache.dessiner();
    }
    /* Elle est sortie : l'étable reste vide jusqu'à ce qu'elle ait faim. */
    let depart = null;
    function partir() {
      if (calme()) { vache.sortir(); return; }
      depart = 0; attention = 3;
    }
    // Les quatre sabots avancent successivement. Un sabot posé compense
    // l'avance du corps jusqu'au moment de lever la patte.
    function avancerVersPre(dt) {
      depart += dt;
      if (depart >= 1.9 || calme()) { depart = null; corps.geste = null; vache.sortir(); return; }
      const t = depart - .26, avance = doux(t / 1.4);
      const pas = [0, .31, .62, .93].map(debut => {
        const u = doux((t - debut) / .46);
        return { x: .014 * (u - avance), leve: 4 * u * (1 - u) };
      });
      vache.toile.style.transform = 'translateX(' + 1.4 * avance + '%)';
      corps.opacite = 1 - doux((depart - 1.32) / .58);
      corps.geste = (xy, u, v) => {
        if (v < .62) return;
        const avant = u > .39, loin = u > (avant ? .546 : .209);
        const p = pas[(avant ? 1 : 0) + (loin ? 0 : 2)];
        const bas = doux((v - .63) / .22), pli = 4 * bas * (1 - bas);
        xy[0] += bas * p.x + (avant ? .004 : -.004) * pli * p.leve;
        xy[1] -= .015 * bas * p.leve;
      };
    }
    const dehors = repos && f.choix.sortie === 'pre';
    if (dehors) vache.sortir();
    trame = requestAnimationFrame(boucle);
    afficher();
    if (repos) { consigne.remove(); mot = A.repos(jeu, 'etable', e, jeu.avecNoms(dehors ? '{marguerite} broute dans le pré.' : '{marguerite} se repose.')); } else if (!prochain(p)) { occupe = true; afficher(); }

    e.quitter = () => { vivant = false; cancelAnimationFrame(trame); clearTimeout(minuteur); observateur.disconnect(); vache.quitter(); main.quitter(); if (mot) mot.quitter(); };
    return e;
  }

  window.Etable = { ecran, resume };
})();
