/* Le pré : tondre les trois moutons, ranger la laine, remplir l'auge, nourrir les canards, puis une découverte.
   L'enfant prend l'objet, puis s'en sert.
   Positions en fraction du décor 4:3, données par outils/blender/jeu_etable.py. */
(function () {
  'use strict';
  const { h, image, icone } = window.Interface;
  const { calme, entre, borner, place } = window.Atelier;
  const S = window.Sauvegarde;
  const IMG = 'images/pre/', M = window.Morceaux.pre, P = window.Morceaux.prePoints, { vers } = window.Marionnettes;

  /* Printemps et été : tondre et nourrir. Automne : la laine reste, pour tenir chaud. Hiver : les moutons sont à l'abri, l'étang est gelé autour des canards. */
  const TOUS = [['tondre', 'Tondre', 'tondeuse'], ['ranger', 'Laine', 'mouton'], ['abreuver', 'Eau', 'arrosoir'], ['canards', 'Canards', 'canard']];
  const POIGNEES = 3, GRAINS = 12;
  const ORDRE = [1, 0, 2];      // du mouton le plus loin au plus proche
  /* L'eau où nagent les canards : un ovale. */
  const ETE = { x: .722, y: 0.578, rx: .168, ry: .078 }, GEL = { x: .718, y: .572, rx: .092, ry: .040 }, ETANG = [.52, 0.456, .41, .25];
  const AILLEURS = { printemps: 'Trois moutons dans un pré fleuri, près d’un étang.', ete: 'Trois moutons dans un pré clôturé, près d’un étang.', automne: 'Trois moutons bien laineux près d’un étang, devant des arbres dorés.', hiver: 'Un pré couvert de neige et un étang gelé, avec un trou d’eau au milieu.' };

  /* Cou de chaque mouton : base et tête. sens : 1 s'il regarde à droite. */
  const COUS = window.BetesGrandes.moutons.map((m) => ({ p: m.points.cou0, q: m.points.cou1, l: m.os.cou, sens: m.sens }));
  const FAIT = { tondre: (p) => p.tondus.every(Boolean), ranger: (p) => p.ramasses.every(Boolean), abreuver: (p) => p.auge, canards: (p) => p.grain >= POIGNEES };

  function phrase(outil, p, tenu, il) {
    const sans = il && tenu !== il && !(outil === 'ranger' && /^toison/.test(tenu || ''));
    if (outil === 'canards') return FAIT.canards(p) ? 'Les canards ont bien mangé !' : sans ? (p.grain ? 'Reprends une poignée de grain.' : 'Prends une poignée de grain dans le seau.') : 'Lance le grain sur l’eau, pour les canards.';
    if (outil === 'abreuver') return p.auge ? 'Les moutons ont de l’eau fraîche !' : sans ? 'Prends l’arrosoir pour remplir l’auge.' : 'Verse l’eau dans l’auge des moutons.';
    if (outil === 'ranger') return FAIT.ranger(p) ? 'Toute la laine est dans le panier !' : sans ? 'Ramasse la laine tombée dans l’herbe.' : 'Pose la laine dans le panier.';
    const n = p.tondus.filter((t) => !t).length;
    return !n ? 'Les moutons sont tout légers !' : sans ? 'Prends la tondeuse.' : n === 3 ? 'Passe la tondeuse sur la laine des moutons.' : n === 2 ? 'Bravo ! Encore deux moutons.' : 'Bravo ! Encore un mouton.';
  }

  /* jeu : { ferme, retour, avecNoms, enregistrer, rejouer, aller } */
  function ecran(jeu) {
    const f = jeu.ferme;
    const saison = f.saison, tonte = saison === 'printemps' || saison === 'ete', hiver = saison === 'hiver', p = S.reveiller(f, 'pre'), repos = p.fini;
    /* Les moutons ne sont tondus qu'une fois par saison : ensuite, il reste l'eau et les canards. */
    const dejaTondus = p.tondus.every(Boolean) && p.ramasses.every(Boolean) && !p.auge && !p.grain, OUTILS = TOUS.filter(([id]) => (id === 'canards' ? true : id === 'abreuver' ? !hiver : tonte && !dejaTondus));
    const EAU = saison === 'hiver' ? GEL : ETE, largeur = (y) => .105 + (y - ETE.y) * .22, AVANT = { printemps: 'p-', automne: 'a-' }[saison] || '', L = AVANT + 'laine';
    const prochain = (q) => OUTILS.map((o) => o[0]).find((o) => !FAIT[o](q));
    let outil = prochain(p) || 'canards', vivant = true, occupe = repos, minuteur = 0, trame = 0;
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);

    const etang = h('button.zone.etang', { type: 'button', style: place(ETANG), 'aria-label': 'L’étang : lancer du grain aux canards', onclick: lancer });
    const effets = h('canvas.couche.effets', { 'aria-hidden': 'true' }), ondes = h('canvas.couche', { 'aria-hidden': 'true' });
    for (const c of [effets, ondes]) Object.assign(c.style, place([0, 0, 1, 1]));
    const decor = h('div.decor', {}, image(`images/decors/4x3/pre${saison === 'ete' ? '' : '-' + saison}.webp`, AILLEURS[saison]), ondes);
    /* L'écharpe sèche sur la barrière. La vache est là aussi, si l'enfant l'a envoyée dans le pré. */
    const echarpe = h('div.echarpe', { 'aria-hidden': 'true', style: place([.505, .235, .062, .11]) }), pendre = () => { if (f.choix.echarpe) echarpe.replaceChildren(image(`images/icones/echarpe-${f.choix.echarpe}.png`)); };
    pendre(); decor.append(echarpe);
    if (f.choix.sortie === 'pre' && f.etable.fini && S.attente(f, 'etable')) decor.append(h('div.echarpe.vache-pre', { style: place([.715, .225, .16, .2133]), role: 'img', 'aria-label': jeu.avecNoms('{marguerite} broute au fond du pré') }, image('images/icones/vache.png')));
    const troupeau = window.Marionnettes.creer(decor, 2);
    const consigne = window.Atelier.consigne(), barre = window.Atelier.barre(OUTILS, choisir), versEtable = h('button.pastille.droite', { type: 'button', onclick: () => jeu.aller('etable') }, icone('vache'), 'L’étable');
    const e = h('section.ecran.scene.atelier' + (repos ? '' : '.panneau'), {}, decor, h('header.haut', {}, jeu.retour, consigne, versEtable), repos ? null : barre);
    const main = window.Atelier.main(decor, f.avatar, .17);
    const TONDEUSE = window.Atelier.TENUS.tondeuse(.12);
    let avis = '', mot = null;

    /* --- Les objets à prendre --- */
    const morceau = (nom, pos = M[nom].pos, z = 640) => { const i = image(`${IMG}${nom}.webp`); i.className = 'morceau'; Object.assign(i.style, place(pos), { zIndex: z }); decor.append(i); return i; };
    const vu = { ranges: p.ramasses.filter(Boolean).length, ramasses: [...p.ramasses], auge: p.auge }, objets = {}, images = {};
    const milieu = ([x, y, l, k], a = .5, b = .5) => [x + l * a, y + k * b], permis = () => !occupe;
    /* La toison tombe devant chaque mouton ; son image grandit avec la proximité. Celle de devant passe sur l'ombre du panier, pas dessous. */
    const TOISON = M.toison && [[.225, .665, .72], [.470, .565, .58], [.350, .862, .90]].map(([x, y, t]) => { const [, , l, k] = M.toison.pos; return [x - l * t / 2, y - k * t, l * t, k * t]; });
    if (tonte && !dejaTondus) {
      images.souche = morceau('souche', undefined, 642); images.souche.classList.add('visible');
      const [sx, sy] = P.souche; images.tondeuse = image('images/icones/tondeuse.png'); images.tondeuse.className = 'morceau pose'; Object.assign(images.tondeuse.style, place([sx - .045, sy - .085, .09, .12]), { zIndex: 643 }); decor.append(images.tondeuse);
      objets.tondeuse = { nom: 'La tondeuse', zone: [sx - .06, sy - .10, .12, .16], image: images.tondeuse, ici: [sx, sy - .03], tenu: { pose: 'poing', objet: TONDEUSE }, permis: () => !occupe && !FAIT.tondre(p) };
      for (const n of [0, 1, 2, 3]) images['panier' + n] = morceau('panier' + n);
      TOISON.forEach((pos, i) => { images['toison' + i] = morceau('toison', pos, i === 2 ? 641 : 639); objets['toison' + i] = { nom: `La laine du mouton ${i + 1}`, zone: pos, image: images['toison' + i], ici: milieu(pos, .5, .4), tenu: { pose: 'poing', objet: { src: IMG + 'toison.webp', l: .11, ax: .5, ay: .3 } }, permis: () => !occupe && p.tondus[i] && !p.ramasses[i] }; });
    }
    if (!hiver) {
      images.auge = morceau('auge'); images.augeeau = morceau('augeeau'); images.arrosoir = morceau('arrosoir', undefined, 641); images.auge.classList.add('visible');
      objets.arrosoir = { nom: 'L’arrosoir', zone: M.arrosoir.pos, bord: M.arrosoir.bord, image: images.arrosoir, ici: milieu(M.arrosoir.pos, .62, .3), tenu: { pose: 'poing', objet: window.Atelier.arrosoir(.15) }, permis: () => !occupe && !FAIT.abreuver(p) };
    }
    images.grain = morceau(hiver ? 'grain-hiver' : 'grain'); images.grain.classList.add('visible');
    objets.grain = { nom: 'Le seau de grain', zone: M.grain.pos, bord: M.grain.bord, marge: .02, reserve: true, ici: milieu(M.grain.pos, .45, .3), tenu: { pose: 'poing', objet: null }, permis: () => !occupe && !FAIT.canards(p) };
    const prises = window.Atelier.prises({ decor, main, objets, pris(id) {
      window.Sons.jouer(id === 'grain' ? 'grains' : 'prendre'); clearTimeout(minuteur); avis = '';
      const o = /^toison/.test(id) ? 'ranger' : { tondeuse: 'tondre', arrosoir: 'abreuver', grain: 'canards' }[id]; if (OUTILS.some((t) => t[0] === o) && !FAIT[o](p)) outil = o;
      afficher();
    } });
    const objet = (o) => ({ tondre: 'tondeuse', ranger: 'toison' + Math.max(0, p.ramasses.findIndex((v, i) => !v && p.tondus[i])), abreuver: 'arrosoir', canards: 'grain' }[o]);
    const tientBien = (o) => (o === 'ranger' ? /^toison/.test(prises.tenu || '') : prises.tenu === objet(o));
    function avoir(o) {
      if (occupe || FAIT[o](p) || !OUTILS.some((t) => t[0] === o)) return false;
      if (tientBien(o)) { if (outil !== o) { outil = o; afficher(); } return true; }
      if (outil !== o) choisir(o);
      main.vite(); return false;
    }

    /* --- Les moutons, vivants, leur laine par-dessus --- */
    const moutons = [], touches = [], betes = [];
    if (!hiver) for (const i of ORDRE) {
      const nu = tonte ? AVANT + 'tondu' : L;      // en automne, la laine a repoussé : une seule image, le mouton entier
      const c = COUS[i], cou = { p: c.p, q: c.q, l: c.l, d: .8, a: 0 }, os = [cou], [x, y, l, k] = M[nu + i].pos, souffle = { x: x + l * .45, y: y + k * .4, rx: l * .33, ry: k * .28, a: 0 };
      const b = betes[i] = { i, cou, souffle, sens: c.sens, attente: entre(1, 6), broute: 0, leve: 0, phase: entre(0, 6), corps: troupeau.ajouter({ source: `${IMG}${nu}${i}.webp`, pos: [x, y, l, k], os, souffle }) };
      b.mimiques = window.Marionnettes.animer(decor,b.corps,'pre',i);
      b.arrive = .85+i*.16;
      const garde = !tonte || !p.tondus[i];
      const [cx, cy, cl, ck] = [x + l * .1, y + k * .08, l * .8, k * .8];
      decor.append(h('button.zone.corps', { type: 'button', style: { ...place([cx, cy, cl, ck]), zIndex: 3 }, 'aria-label': `Mouton ${i + 1}`, onclick: () => { b.leve = 2.5; b.mimiques.toucher(); window.Sons.jouer('mouton', .6); if (tonte && !p.tondus[i]) avoir('tondre'); } }));
      if (!garde || !tonte) continue;
      const m = moutons[i] = window.Atelier.frotter({
        decor, main, libelle: `Tondre le mouton ${i + 1}`, src: `${IMG}${L}${i}.webp`, pos: M[L + i].pos, cases: M[L + i].cases, colonnes: S.FROTTE[0], fait: S.deplier(p.laine[i], S.FROTTE[0] * S.FROTTE[1]), rayon: .036,
        outil: { pose: 'poing', objet: TONDEUSE }, tenu: () => !occupe && prises.tenu === 'tondeuse', permis: () => avoir('tondre'), pret: () => { if (b.laine) b.laine.change(); },
        trait: (x_, y_, long) => { for (const v of betes) if (v.laine) v.laine.change(); tomber(x_, y_, long, i); }, voisins: () => moutons.filter(Boolean), garder: () => { moutons.forEach((v, n) => { if (!p.tondus[n]) p.laine[n] = S.plier(v.fait); }); jeu.enregistrer(); },
        fini: () => { p.tondus[i] = true; p.laine[i] = ''; b.secoue = .93; b.efface = true; b.leve = 2; window.Sons.jouer('mouton', .6); if (FAIT.tondre(p)) prises.ranger(); geste(); } });
      b.laine = troupeau.ajouter({ source: m.toile, pos: M[L + i].pos, os, souffle });
      m.zone.classList.add('actif'); decor.append(m.zone);
    }
    function paitre(b, dt, t) {
      b.leve = Math.max(0, b.leve - dt); b.attente -= dt;
      const tond = outil === 'tondre' && tonte && !p.tondus[b.i] && !occupe;
      if (b.attente < 0) { b.broute = b.broute ? 0 : 1; b.attente = b.broute ? entre(4, 8) : entre(3, 9); }
      b.mimiques.pas(dt,calme(),!tond && !b.broute,b.laine);
      b.arrive = Math.max(0,b.arrive-dt);
      b.secoue = Math.max(0,(b.secoue||0)-dt);
      const arrive = calme() || prises.tenu ? 0 : window.Marionnettes.doux(b.arrive/.85);
      const secoue = calme() ? 0 : Math.sin(24*b.secoue)*Math.sin(Math.PI*b.secoue/.93);
      if (arrive || secoue || b.corps.dx || b.corps.dy) {
        window.Marionnettes.bouger(b.corps,b.laine,-b.sens*.045*arrive+.005*secoue,-.009*Math.sin(arrive*2*Math.PI)**2);
      }
      const but = tond ? 0 : b.leve ? -.14+.10*secoue : b.broute ? .82 + .07 * Math.sin(t * 5 + b.phase) : b.mimiques.nez + .05 * Math.sin(t * .6 + b.phase);
      window.Marionnettes.articuler(b.cou, calme() ? 0 : but * b.sens, tond ? 14 : 5, dt);
      b.souffle.a = calme() || tond ? 0 : .0035 * Math.sin(t * 2 + b.phase);
      if (b.efface && b.laine.visible) { b.laine.opacite = Math.max(0, b.laine.opacite - dt * 1.7); if (!b.laine.opacite) b.laine.visible = false; }
    }
    /* Les animaux gagnés avec les paniers viennent aussi au pré. */
    decor.append(...window.Recompenses.dansLePre(f, jeu.avecNoms, (texte) => { if (!consigne.isConnected) versEtable.before(consigne); consigne.dire(texte); }));
    decor.append(...window.Petits.dansLAtelier('pre', f));
    const auge = h('button.zone', { type: 'button', 'aria-label': 'L’auge des moutons : verser de l’eau', onclick: () => abreuver() }), panier = h('button.zone', { type: 'button', 'aria-label': 'Le panier : ranger la laine', onclick: () => poserLaine() });
    if (!hiver) { Object.assign(auge.style, place(M.auge.pos), { zIndex: 642 }); decor.append(auge); }
    if (images.panier0) { Object.assign(panier.style, place(M.panier0.pos), { zIndex: 642 }); decor.append(panier); }
    decor.append(etang, effets);
    const lueurs = window.Atelier.lueurs(decor);
    lueurs.lier({ ...prises.zones, auge, panier, etang });
    lueurs.tracer('etang', hiver ? window.Atelier.bordOvale(GEL.x, GEL.y, GEL.rx * 1.12, GEL.ry * 1.18) : window.Atelier.bordPoints(Array.from({ length: 40 }, (_, i) => P['etang' + i])));
    for (const n of ['grain', 'arrosoir', 'auge']) lueurs.tracer(n, M[n].bord);
    if (images.panier0) {
      const [sx, sy] = P.souche; lueurs.tracer('tondeuse', window.Atelier.bordOvale(sx, sy - .025, .052, .062)); lueurs.tracer('panier', M.panier3.bord);
      TOISON.forEach(([x, y, l, k], i) => { lueurs.tracer('toison' + i, window.Atelier.bordOvale(x + l * .47, y + k * .52, l * .40, k * .40)); lueurs.tracer('mouton' + i, M[AVANT + 'tondu' + i].bord); });
    }

    function choisir(id) {
      if (occupe) return;
      clearTimeout(minuteur); avis = '';
      if (id === 'ranger' && !FAIT.tondre(p) && !p.tondus.some((t, i) => t && !p.ramasses[i])) { id = 'tondre'; avis = 'Tonds un mouton avant de ranger la laine.'; }
      if (prises.tenu && prises.tenu !== objet(id)) prises.ranger();
      outil = id; afficher();
    }
    const jet = (x, y) => [{ x: x + .06, y: y + .05, pose: 'poing', objet: null, tourne: 8 }, { x: x + .02, y: y - .05, pose: 'ouverte', tourne: -14 }];
    const auPanier = () => ({ x: P.panier[0], y: P.panier[1] - .04 }), penche = () => { const [x, y] = P.auge; return [{ x: x - .10, y: y - .17, duree: 450 }, { x: x - .085, y: y - .145, tourne: 28, duree: 350 }]; };
    function exemple() {
      if (occupe || FAIT[outil](p)) return null;
      if (!tientBien(outil)) return prises.exemple(objet(outil));
      if (outil === 'canards') { const [a, b] = jet(EAU.x, EAU.y); return [{ ...a, duree: 700 }, { ...b, duree: 350 }, { tourne: -14, duree: 500 }]; }
      if (outil === 'abreuver') return penche();
      if (outil === 'ranger') return [{ ...auPanier(), duree: 900 }];
      const i = [2, 0, 1].find((n) => !p.tondus[n]); if (i === undefined) return null;
      const [x, y, l, k] = M[L + i].pos;
      return [[.2, .3, 500], [.7, .3, 700], [.7, .5, 250], [.2, .5, 700]].map(([a, b, duree]) => ({ x: x + l * a, y: y + k * b, bout: true, duree }));
    }
    let fin = false;
    function afficher() {
      const tenu = prises.tenu, montrer = (n, oui) => images[n] && images[n].classList.toggle('visible', Boolean(oui));
      if (images.panier0) {
        montrer('tondeuse', !prises.sorti('tondeuse')); for (const n of [0, 1, 2, 3]) montrer('panier' + n, vu.ranges === n);
        for (const i of [0, 1, 2]) { const la = p.tondus[i] && !vu.ramasses[i]; montrer('toison' + i, la && tenu !== 'toison' + i); prises.zones['toison' + i].classList.toggle('cachee', !la); }
      }
      montrer('arrosoir', !prises.sorti('arrosoir')); montrer('augeeau', vu.auge);
      moutons.forEach((m) => m && m.zone.classList.toggle('actif', outil === 'tondre'));
      prises.maj(); if (main.occupee) lueurs.eteindre();
      main.apres(annoncer);
    }
    /* Consigne, contours et tâche suivante : seulement quand la main a fini son geste. */
    function annoncer() {
      const tenu = prises.tenu, actif = !occupe && !FAIT[outil](p), pret = actif && tientBien(outil), sans = (o) => actif && outil === o && !pret;
      if (images.panier0) {
        for (const i of [0, 1, 2]) { lueurs.montrer('toison' + i, sans('ranger') && p.tondus[i] && !p.ramasses[i]); lueurs.montrer('mouton' + i, pret && outil === 'tondre' && !p.tondus[i] && !touches[i]); }
        lueurs.montrer('tondeuse', sans('tondre')); lueurs.montrer('panier', pret && outil === 'ranger');
      }
      lueurs.montrer('arrosoir', sans('abreuver')); lueurs.montrer('auge', pret && outil === 'abreuver');
      lueurs.montrer('grain', sans('canards')); lueurs.montrer('etang', pret && outil === 'canards');
      barre.maj(outil, (id) => FAIT[id](p));
      if (repos) return;
      consigne.dire(avis || phrase(outil, p, tenu, objet(outil)));
      main.montrer(exemple()); clearTimeout(minuteur);
      if (!prochain(p)) { if (!fin) { fin = true; plusTard(decouverte, 3800); } } else if (FAIT[outil](p)) minuteur = plusTard(() => choisir(prochain(p)), 2200);
    }
    function geste() { avis = ''; if (!prochain(p)) occupe = true; jeu.enregistrer(); afficher(); }
    function abreuver() {
      if (!avoir('abreuver')) return;
      p.auge = true;
      const [a, b] = penche();
      main.faire([{ ...a, duree: 320 }, { ...b, duree: 260, fait: () => { pluie = 1.5; } }, { ...b, duree: 1400, fait: () => { vu.auge = true; for (const v of betes) if (v) v.leve = 2; afficher(); } }, { ...a, duree: 260 }]);
      prises.ranger(); geste();
    }
    function poserLaine() {
      if (!avoir('ranger')) return;
      const i = Number(prises.tenu.slice(-1)); p.ramasses[i] = true; S.ramasser(f, 'laine'); prises.vider();
      main.faire([{ ...auPanier(), duree: 480, fait: () => { vu.ramasses[i] = true; vu.ranges += 1; window.Sons.jouer('poser'); afficher(); } }, { pose: 'ouverte', objet: null, duree: 220 }]);
      geste();
    }
    const FIN = () => (tonte && !dejaTondus ? 'Bravo ! Ton écharpe en laine sèche sur la barrière.' : saison === 'automne' ? 'Merci ! Les moutons gardent leur laine.' : 'Merci ! Les canards ont bien mangé.');
    function decouverte() {
      window.Decouvertes.montrer(e, 'pre', f.decouvertes.pre, () => {
        S.finirAtelier(f, 'pre'); jeu.enregistrer(); window.Sons.jouer(hiver ? 'canard' : 'mouton', .6);
        consigne.remove(); barre.remove();
        /* La laine devient une écharpe : l'enfant choisit sa couleur, puis on la voit sur la barrière et près de son fermier. */
        const suite = () => { mot = window.Atelier.repos(jeu, 'pre', e, FIN()); jeu.retour.focus({ preventScroll: true }); };
        if (tonte && !dejaTondus) window.Atelier.choix(e, 'De quelle couleur sera l’écharpe en laine ?', [['rouge', 'Rouge'], ['bleu', 'Bleue'], ['jaune', 'Jaune']].map(([id, nom]) => ({ id, nom, icone: 'echarpe-' + id })), (id) => { S.choisir(f, 'echarpe', id); jeu.enregistrer(); pendre(); suite(); });
        else suite();
      }, 1);
    }

    /* --- La laine tombe en flocons --- */
    const flocons = [], touffes = [], laine = new Image();
    laine.onload = () => {      // trois touffes découpées dans la vraie laine
      for (let n = 0; n < 3; n++) {
        const t = h('canvas', { width: 64, height: 48 }), c = t.getContext('2d'), L = laine.width, K = laine.height;
        for (const [x, y, d] of [[20, 26, 17], [34, 20, 18], [45, 28, 16], [31, 31, 15]]) { const g = c.createRadialGradient(x, y, d * .55, x, y, d); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 48); }
        c.globalCompositeOperation = 'source-in'; c.drawImage(laine, L * (.28 + n * .11), K * .3, L * .16, L * .12, 0, 0, 64, 48); touffes.push(t);
      }
    };
    if (tonte) laine.src = window.Betes[IMG + 'laine2.webp'];
    let pause = 0;
    function tomber(x, y, long, i) {
      if (!touches[i]) { touches[i] = true; lueurs.montrer('mouton' + i, false); }
      clearTimeout(pause); pause = plusTard(() => { touches.fill(false); afficher(); }, 2500);      // la tondeuse s'arrête : le contour revient
      if (calme() || long < .003) return;
      const [, y0, , k] = M[L + i].pos;
      flocons.push({ x: x + entre(-.02, .02), y, sol: y0 + k * entre(.93, 1.02), vx: entre(-.03, .03), vy: entre(-.05, 0), a: entre(0, 6), l: entre(.022, .036), n: flocons.length % 3, t: 7 });
      if (flocons.length > 70) flocons.shift();
    }

    /* --- Les canards --- */
    let grains = [];
    const dedans = (x, y, m = 1) => { const a = (x - EAU.x) / EAU.rx, b = (y - EAU.y) / EAU.ry, d = Math.hypot(a, b); return d <= m ? { x, y } : { x: EAU.x + a / d * m * EAU.rx, y: EAU.y + b / d * m * EAU.ry }; };
    /* Les canetons naissent au printemps ; à l'automne, ils sont grands et volent ailleurs. */
    const canards = [['colvert', .80, 0.546, 1], ['cane', .66, 0.601, 1], ['caneton', .62, 0.594, .62], ['caneton', .595, 0.586, .62], ['caneton', .585, 0.571, .62]].filter(([nom]) => tonte || nom !== 'caneton').map(([nom, x, y, t], n) => {
      const poses = (nom === 'caneton' ? ['nage'] : ['nage', 'plonge']).map((q) => image(`${IMG}${nom}-${q}.webp`));
      const el = h('div.canard', { 'aria-hidden': 'true' }, poses); decor.insertBefore(el, etang);
      return { nom, el, poses, x, y, t, n, sens: 1, but: null, attente: entre(.3, 2), mange: 0, phase: entre(0, 6), pose: -1 };
    });
    const mere = canards[1];
    function lancer(ev) {
      if (p.fini) { window.Sons.jouer('canard', .6); return; }
      if (!avoir('canards')) return;
      prises.vider();
      const c = decor.getBoundingClientRect(), pt = ev.detail ? dedans((ev.clientX - c.left) / c.width, (ev.clientY - c.top) / c.height, .85) : { x: EAU.x + entre(-.08, .08), y: EAU.y + entre(-.03, .03) };
      const [a, b] = jet(pt.x, pt.y);
      main.faire([{ ...a, duree: 150 }, { ...b, duree: 170, fait: () => {
        window.Sons.jouer('grains');
        for (let i = 0; i < GRAINS && grains.length < 60; i++) { const q = dedans(pt.x + entre(-.045, .045), pt.y + entre(-.02, .02), .95); grains.push({ ...q, haut: calme() ? 0 : entre(.05, .1), v: 0, c: Math.random() }); }
        for (const q of canards) if (!q.mange) { q.but = null; q.attente = entre(0, .5); }
      } }, { tourne: -14, duree: 180 }]);
      if (p.grain < POIGNEES) { p.grain += 1; geste(); }
    }
    function vivre(q, dt) {
      if (q.mange > 0) {
        q.mange -= dt;
        if (q.mange <= 0) { grains = grains.filter((g) => g.haut || Math.hypot(g.x - q.x - q.sens * .02 * q.t, (g.y - q.y) * 1.4) > .034); q.attente = grains.length ? entre(0, .3) : entre(.5, 2); }
        return;
      }
      if (!q.but) {
        q.attente -= dt;
        if (q.attente > 0) return;
        const poses = grains.filter((g) => !g.haut);
        if (poses.length) { if (Math.random() < .2) window.Sons.jouer('canard', .4); const g = poses[Math.floor(Math.random() * poses.length)], s = g.x > q.x ? 1 : -1; q.but = { ...dedans(g.x - s * .02 * q.t, g.y, 1), grain: true }; }
        else if (calme()) { q.attente = 1; return; }
        else if (q.nom === 'caneton') { const s = mere.sens; q.but = dedans(mere.x - s * (.035 + .026 * (q.n - 2)), mere.y + (q.n % 2 ? .012 : -.01), .97); q.but.suit = true; }
        else { const a = entre(0, 6.283), d = Math.sqrt(Math.random()) * .85; q.but = { x: EAU.x + Math.cos(a) * d * EAU.rx, y: EAU.y + Math.sin(a) * d * EAU.ry }; }
      }
      const dx = q.but.x - q.x, dy = q.but.y - q.y, d = Math.hypot(dx, dy * 1.4), coup = calme() ? 1 : .8 + .35 * Math.max(0, Math.sin(temps * 5.5 + q.phase));
      /* Il pousse l'eau par à-coups, prend de la vitesse peu à peu et ralentit en arrivant. */
      q.vit = vers(q.vit || 0, Math.min(q.but.grain ? .075 : q.but.suit ? .036 : .024, .008 + d * 1.2), 3, dt); const pas = q.vit * coup * dt;
      if (d <= pas) { q.x = q.but.x; q.y = q.but.y; if (q.but.grain) q.mange = entre(.9, 1.6); else q.attente = q.but.suit ? .1 : entre(.5, 3); q.but = null; return; }
      if (Math.abs(dx) > .012) q.sens = Math.sign(dx);
      q.x += dx / d * pas; q.y += dy / d * pas; q.nage = .4;
    }

    /* Deux canards trop proches s'écartent doucement. */
    function ecarter(dt) {
      for (const a of canards) for (const b of canards) {
        if (a.n >= b.n) continue;
        const dx = b.x - a.x || .001, dy = (b.y - a.y) * 1.9, d = Math.hypot(dx, dy) || .001, min = .054 * (a.t + b.t) * (dx * dx > dy * dy ? 1 : .8);
        if (d >= min) continue;
        const k = Math.min(1, dt * 5) * (min - d) / d / 2;
        for (const [q, s] of [[a, -1], [b, 1]]) Object.assign(q, dedans(q.x + dx * k * s, q.y + dy * k * s / 1.9, 1));
      }
    }

    let W = 0, H = 0, r = 1, temps = 0, pluie = 0;
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; r = Math.min(2, devicePixelRatio || 1); for (const c of [effets, ondes]) { c.width = W * r; c.height = H * r; } decor.style.setProperty('--canard', W * .2 + 'px'); });
    observateur.observe(decor);
    function dessiner(dt) {
      temps += dt;
      const o = ondes.getContext('2d'), c = effets.getContext('2d');
      for (const x of [o, c]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W * r, H * r); x.setTransform(r, 0, 0, r, 0, 0); }
      o.lineWidth = Math.max(1, W * .0011);
      for (const q of canards) {
        q.nage = Math.max(0, (q.nage || 0) - dt); const l = largeur(q.y) * q.t;
        if (q.nage && !calme()) {      // le sillage part de la poitrine et s'ouvre derrière lui
          const px = (q.x + q.sens * l * .42) * W, py = q.y * H, s = -q.sens * l * W, f = Math.min(1, q.nage * 2);
          for (const c1 of [-1, 1]) { o.strokeStyle = `rgba(232,245,250,${.5 * f})`; o.beginPath(); o.moveTo(px, py); o.quadraticCurveTo(px + s * .55, py + c1 * l * W * .10, px + s * 1.45, py + c1 * l * W * .30); o.stroke(); }
        }
        for (let i = 0; i < 2; i++) {      // rides autour du canard, plus vives quand il nage
          const k = (temps * .5 + q.phase + i * .5) % 1; o.strokeStyle = `rgba(225,240,248,${(1 - k) * (q.nage || q.mange > 0 ? .55 : .22)})`;
          o.beginPath(); o.ellipse((q.x - q.sens * l * .12 * (q.nage ? 1 : 0)) * W, q.y * H, l * (.38 + k * .28) * W, l * (.14 + k * .12) * W, 0, 0, 7); o.stroke();
        }
      }
      for (const g of grains) {
        if (g.haut) { g.v += .55 * dt; g.haut = Math.max(0, g.haut - g.v * dt); }
        const x = g.haut ? c : o; x.fillStyle = `hsl(${38 + g.c * 9} 85% ${54 + g.c * 12}%)`; x.beginPath(); x.ellipse(g.x * W, (g.y - g.haut) * H, W * .0026, W * .0017, g.c * 3, 0, 7); x.fill();
      }
      if (pluie > 0) { pluie -= dt; const [x, y] = P.auge; window.Atelier.eau(c, r, W, H, x + .004, y - .10, y + .005, .02); c.setTransform(r, 0, 0, r, 0, 0); }
      for (let i = flocons.length; i--;) {
        const g = flocons[i]; g.t -= dt; if (g.t <= 0) { flocons.splice(i, 1); continue; }
        if (g.y < g.sol) { g.vy += .5 * dt; g.y += g.vy * dt; g.x += g.vx * dt; g.a += dt * .8; }
        c.globalAlpha = Math.min(1, g.t); const l = g.l * W;
        if (touffes[g.n]) { c.save(); c.translate(g.x * W, g.y * H); c.rotate(Math.sin(g.a) * .5); c.drawImage(touffes[g.n], -l / 2, -l * .375, l, l * .75); c.restore(); }
        c.globalAlpha = 1;
      }
    }
    let avant = 0;
    function boucle(t) {
      if (!vivant) return;
      trame = requestAnimationFrame(boucle);
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t;
      ecarter(dt);
      for (const q of canards) {
        vivre(q, dt);
        q.cote = calme() ? q.sens : vers(q.cote ?? q.sens, q.sens, 15, dt);
        const pose = q.mange > .25 && q.poses.length > 1 ? 1 : 0, l = largeur(q.y) * q.t / .72 / .2;
        if (pose !== q.pose) { q.poses.forEach((im, i) => im.classList.toggle('visible', i === pose)); q.pose = pose; }
        const toilette = !q.nage && !q.mange && !calme() ? Math.max(0,Math.sin(temps*.63+q.phase))**18 : 0;
        const balance = calme() ? 0 : toilette*(-9+4*Math.sin(temps*13)) + Math.sin(temps * 2.2 + q.phase) * 1.2 + (q.nage ? Math.sin(temps * 5.5 + q.phase) * 1.3 : 0) + (q.mange > 0 && q.poses.length === 1 ? 14 * Math.abs(Math.sin(q.mange * 9)) : 0);
        q.el.style.transform = `translate(${q.x * W}px, ${q.y * H}px) scale(${l * (Math.abs(q.cote) < .4 ? .4 * (Math.sign(q.cote) || q.sens) : q.cote)}, ${l}) rotate(${balance}deg)`;
        q.el.style.zIndex = Math.round(q.y * 1000);
      }
      for (const b of betes) if (b) paitre(b, dt, temps);
      troupeau.dessiner();
      dessiner(dt);
    }
    trame = requestAnimationFrame(boucle);
    afficher();
    if (repos) { consigne.remove(); mot = window.Atelier.repos(jeu, 'pre', e, 'Les canards ont bien mangé.'); } else if (!prochain(p)) { occupe = true; afficher(); }

    e.quitter = () => { vivant = false; cancelAnimationFrame(trame); clearTimeout(minuteur); observateur.disconnect(); troupeau.quitter(); main.quitter(); if (mot) mot.quitter(); };
    return e;
  }

  window.Pre = { ecran };
})();
