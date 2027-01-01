/* Le poulailler : fumier, œufs, paille, eau, grain, puis une découverte. L'enfant prend l'objet, puis s'en sert.
   Toutes les positions sont des fractions du décor 4:3 (x et largeur sur la largeur, y et hauteur sur la hauteur). */
(function () {
  'use strict';
  const { h, image } = window.Interface;
  const A = window.Atelier, { calme, entre, borner, place } = A;
  const S = window.Sauvegarde;
  const IMG = 'images/poulailler/';

  const M = window.Morceaux.poulailler, P = window.Morceaux.poulaillerPoints, { vers } = window.Marionnettes, C = window.Chemins;
  const FOULEE = .34;      // distance parcourue en un pas complet, en largeurs d'image

  /* On nettoie d'abord, les poules mangent à la fin. */
  const OUTILS = [['nettoyer', 'Nettoyer', 'pelle'], ['oeufs', 'Œufs', 'oeufs'], ['paille', 'Paille', 'paille'], ['eau', 'Eau', 'arrosoir'], ['grain', 'Grain', 'grain']];
  const objet = (o, p) => ({ nettoyer: 'pelle', oeufs: null, paille: 'botte', eau: p.eau === 1 ? 'arrosoir' : null, grain: 'grain' }[o]);

  /* Morceaux posés sur le décor : [x, y, largeur, hauteur]. Donnés par outils/blender/jeu_poulailler.py. */
  const PAILLE = [[.2219, .3896, .1703, .1125], [.3984, .3896, .1688, .1125], [.5734, .3896, .1703, .1125]];
  const OEUFS = [.2594, .3141, .4313, .4906, .6031, .6578].map((x) => [x, .4333, .05, .0458]);
  const COUVEUSE = [.3984, .3271, .1688, .1688];
  const EAU = [.77, .69, .2, .14];
  const NIDS = [[.215, .325, .18, .185], [.4, .325, .17, .185], [.573, .325, .18, .185]];

  /* L'enclos où marchent les poules, et l'empreinte de chaque objet : une poule qui y poserait les pattes serait dans l'objet, ou cachée derrière. m : la moitié de sa largeur. */
  const SOL = { x0: .28, x1: .75, y0: .665, y1: .83 };
  const EMPREINTES = {
    grain: (m) => ({ x0: -1, x1: .225 + m, y0: 0, y1: .82 }), panier: (m) => ({ x0: .18 - m, x1: .405 + m, y0: .715, y1: .90 }), mur: (m) => ({ x0: .785 - m, x1: 2, y0: 0, y1: .73 }),
    gamelle: (m) => ({ x0: .775 - m, x1: 2, y0: .70, y1: 2 }), bac: (m) => ({ x0: .475 - m, x1: .673 + m, y0: 0, y1: .70 }), crotte: ([x, y], m) => ({ x0: x - .045 - m * .6, x1: x + .045 + m * .6, y0: y - .028, y1: y + .026 }),
  };
  const POIGNEES = 3, GRAINS = 26, MAX_GRAINS = 90;

  /* Image d'une poule : largeur selon la profondeur, pattes et bec dans l'image. */
  const largeur = (y, t = 1) => .85 * (.201 + .506 * (y - .625)) * t;
  const BEC = { x: .39, y: .035 };

  const reste = (p) => p.oeufs.filter(Boolean).length;
  const FAIT = {
    nettoyer: (p) => !p.crottes.some(Boolean),
    grain: (p) => p.grain >= POIGNEES,
    oeufs: (p) => reste(p) === 0,
    eau: (p) => p.eau === 2,
    paille: (p) => p.paille.every(Boolean),
  };
  const prochain = (p) => OUTILS.map((o) => o[0]).find((o) => !FAIT[o](p));

  function resume(p, noms, f) {
    if (S.attente(f, 'poulailler')) return 'Les poules se reposent';
    if (p.fini) return 'Des œufs à ramasser';
    const n = reste(p);
    return n ? `${n} œuf${n > 1 ? 's' : ''} à ramasser` : 'Presque prêt';
  }

  /* charge : des crottes attendent sur la pelle. */
  function phrase(outil, p, tenu, charge) {
    const il = objet(outil, p), sans = il && tenu !== il && !FAIT[outil](p);
    if (outil === 'nettoyer') return FAIT.nettoyer(p) ? 'Le sol est tout propre !' : sans ? 'Prends la pelle pour nettoyer le sol.' : charge ? 'Vide la pelle dans le petit bac.' : 'Glisse la pelle sous les crottes.';
    if (outil === 'grain') return FAIT.grain(p) ? 'Les poules se régalent !' : sans ? (p.grain ? 'Reprends une poignée de grain.' : 'Les poules ont faim. Prends une poignée de grain.') : 'Lance le grain sur le sol.';
    if (outil === 'oeufs') {
      const n = reste(p);
      if (!n) return 'Tous les œufs sont dans le panier !';
      if (p.couveuse && n === 2) return 'Touche {caramel} : elle cache deux œufs !';
      return n === 6 ? 'Touche les nids pour ramasser les œufs.' : `Encore ${n} œuf${n > 1 ? 's' : ''} à ramasser.`;
    }
    if (outil === 'eau') return p.eau === 2 ? 'Les poules ont de l’eau propre !' : !p.eau ? 'L’eau est sale. Touche la gamelle pour la vider.' : sans ? 'Prends l’arrosoir.' : 'Verse de l’eau propre dans la gamelle.';
    return FAIT.paille(p) ? 'Les nids sont tout propres !' : sans ? (p.paille.some(Boolean) ? 'Reprends de la paille.' : 'Prends de la paille dans la botte.') : 'Mets la paille dans un nid.';
  }

  /* jeu : { ferme, retour, avecNoms, portrait, enregistrer, rejouer } */
  function ecran(jeu) {
    const f = jeu.ferme, p = S.reveiller(f, 'poulailler'), repos = p.fini;
    let outil = (jeu.but && jeu.but.produit === 'oeufs' && !FAIT.oeufs(p) && 'oeufs') || prochain(p) || 'grain', vivant = true, occupe = repos, minuteur = 0;
    /* Ce que l'écran montre : la partie change tout de suite, l'image quand la main a fini son geste. */
    const vu = { crottes: [...p.crottes], oeufs: [...p.oeufs], couveuse: p.couveuse, eau: p.eau, paille: [...p.paille], panier: 6 - reste(p), bac: 3 - p.crottes.filter(Boolean).length };
    let charge = -1, avis = '', mot = null;      // charge : tas posé sur la pelle ; il quitte la partie une fois dans le bac
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);

    /* Décor et morceaux : tout est chargé d'avance, seule la visibilité change. */
    const morceau = (nom, pos, z) => { const i = image(`${IMG}${nom}.webp`); i.className = 'morceau'; Object.assign(i.style, place(pos), z && { zIndex: z }); return i; };
    const pailles = PAILLE.map((pos, i) => morceau(`paille${i}`, pos));
    const oeufs = OEUFS.map((pos, i) => morceau(`oeuf${i}`, pos));
    const couveuse = morceau('couveuse', COUVEUSE);
    const paniers = Array.from({ length: 7 }, (_, i) => morceau(`panier${i}`, M[`panier${i}`].pos, 860));
    const eaux = ['sale', 'vide', 'propre'].map((n) => morceau(`eau-${n}`, EAU, 800));
    const crottes = [0, 1, 2].map((i) => morceau('crotte' + i, M['crotte' + i].pos, 3));
    const objets = Object.fromEntries([['pelle', 683], ['botte', 4], ['arrosoir', 707], ['grain', 782]].map(([n, z]) => [n, morceau(n, M[n].pos, z)]));
    const bacs = [0, 1, 2, 3].map((i) => morceau('bac' + i, M['bac' + i].pos, 690));
    const bac = h('button.zone.cachee', { type: 'button', 'aria-label': 'Le petit bac : vider la pelle', style: { zIndex: 907 }, onclick: vider }); A.silhouette(bac, M.bac0.bord, .025);
    const nids = NIDS.map((pos, i) => h('button.zone', { type: 'button', style: place(pos), onclick: (ev) => toucherNid(i, ev) }));
    const gamelle = h('button.zone.gamelle', { type: 'button', style: { ...place(EAU), zIndex: 900 }, onclick: toucherGamelle });
    const sol = h('button.sol', { type: 'button', 'aria-label': 'Le sol : lancer du grain', onclick: toucherSol });
    const sales = crottes.map((_, i) => { const [x, y, l, k] = M['crotte' + i].pos; return h('button.zone', { type: 'button', style: { ...place([x - .02, y - .02, l + .04, k + .04]), zIndex: 899 }, 'aria-label': `Crottes ${i + 1} : ramasser à la pelle`, onclick: () => pelleterTas(i) }); });
    const toile = h('canvas.grains', { 'aria-hidden': 'true' });
    const decor = h('div.decor', {}, image(`images/decors/4x3/poulailler${f.saison === 'hiver' ? '-hiver' : ''}.webp`, 'Trois nids garnis de paille contre le mur du poulailler, un panier et une gamelle d’eau.'), A.pile(f, 'poulailler', [[.885, .445, .14], [.90, .368, .13]]), window.Petits.dansLAtelier('poulailler', f),
      crottes, objets.pelle, objets.botte, pailles, oeufs, couveuse, objets.arrosoir, objets.grain, sol, toile, paniers, eaux, bacs, nids, gamelle, sales, bac);

    const consigne = window.Atelier.consigne(), barre = window.Atelier.barre(OUTILS, choisir);
    const e = h('section.ecran.scene.atelier' + (repos ? '' : '.panneau'), {}, decor, h('header.haut', {}, jeu.retour, consigne), repos ? null : barre);
    const main = window.Atelier.main(decor, f.avatar, .19);

    function choisir(id) {
      if (occupe) return;
      clearTimeout(minuteur); avis = '';
      if (id === 'paille' && reste(p)) { id = 'oeufs'; avis = 'Ramasse les œufs avant la paille.'; }
      if (prises.tenu && prises.tenu !== objet(id, p)) { renverser(); prises.ranger(); }
      outil = id; afficher();
    }
    /* L'enfant touche la cible sans l'objet : la main lui montre ce qu'il doit prendre. */
    function avoir(o) {
      const il = objet(o, p); if (outil !== o) choisir(o);
      if (!il || prises.tenu === il) return true;
      main.vite(); return false;
    }

    /* Ce que la main mime quand l'enfant ne sait pas quoi faire. */
    const OEUF = { src: IMG + 'oeuf.webp', l: .036, ax: .5, ay: .35 }, BRASSEE = { src: 'images/icones/brassee-paille.png', l: .15, ax: .5, ay: .22 }, ARROSOIR = window.Atelier.arrosoir(.15), PELLE = { pose: 'poing', objet: A.TENUS.pelle(.21) }, PLEINE = { pose: 'poing', objet: A.TENUS.pellePleine(.21) };
    const milieu = (n, a = .5, b = .5) => { const [x, y, l, k] = M[n].pos; return [x + l * a, y + k * b]; }, utile = (id) => () => !occupe && OUTILS.some(([o]) => objet(o, p) === id && !FAIT[o](p));
    const lueurs = window.Atelier.lueurs(decor), prises = window.Atelier.prises({ decor, main,
      objets: {
        pelle: { nom: 'La pelle', zone: M.pelle.pos, bord: M.pelle.bord, marge: .028, image: objets.pelle, ici: milieu('pelle', .55, .35), tenu: PELLE, permis: utile('pelle'), glisser: pelleter, repose: renverser },
        botte: { nom: 'La botte de paille', zone: M.botte.pos, bord: M.botte.bord, reserve: true, ici: milieu('botte'), tenu: { pose: 'poing', objet: BRASSEE }, permis: utile('botte'), refus: () => { if (!reste(p)) return false; choisir('paille'); return true; } },
        arrosoir: { nom: 'L’arrosoir', zone: M.arrosoir.pos, bord: M.arrosoir.bord, z: 906, image: objets.arrosoir, ici: milieu('arrosoir', .62, .3), tenu: { pose: 'poing', objet: ARROSOIR }, permis: utile('arrosoir') },
        grain: { nom: 'Le seau de grain', zone: M.grain.pos, bord: M.grain.bord, marge: .02, z: 906, reserve: true, ici: milieu('grain', .45, .3), tenu: { pose: 'poing', objet: null }, permis: utile('grain') },
      },
      pris(id) { if (id === 'grain' && !p.grain) quelGrain(); window.Sons.jouer({ botte: 'paille', grain: 'grains' }[id] || 'prendre'); clearTimeout(minuteur); avis = ''; const o = OUTILS.map((t) => t[0]).find((t) => objet(t, p) === id && !FAIT[t](p)); if (o) outil = o; afficher(); } });
    lueurs.lier({ ...prises.zones, bac, crotte0: sales[0], crotte1: sales[1], crotte2: sales[2], nid0: nids[0], nid1: nids[1], nid2: nids[2], gamelle });
    lueurs.tracer('bac', M.bac0.bord); for (const n of ['pelle', 'botte', 'arrosoir', 'grain', 'crotte0', 'crotte1', 'crotte2']) lueurs.tracer(n, M[n].bord);
    for (const i of [0, 1, 2]) lueurs.tracer('nid' + i, window.Atelier.bordPoints([0, 1, 2, 3].map((k) => P[`nid${i}-${k}`])));
    lueurs.tracer('gamelle', window.Atelier.bordPoints(Array.from({ length: 24 }, (_, i) => P['gamelle' + i]))); lueurs.tracer('sol', window.Atelier.bordOvale(.60, .72, .13, .05));
    const auNid = (i) => ({ x: NIDS[i][0] + NIDS[i][2] / 2, y: .43 });
    function exemple() {
      if (occupe || FAIT[outil](p)) return null;
      const il = objet(outil, p); if (il && prises.tenu !== il) return prises.exemple(il);
      if (outil === 'nettoyer') return charge < 0 ? pelleterVers(p.crottes.indexOf(true)) : versBac();
      if (outil === 'grain') return FAIT.grain(p) ? null : [{ x: .68, y: .74, pose: 'poing', duree: 400 }, { x: .6, y: .68, pose: 'ouverte', tourne: -14, duree: 350 }, { duree: 500, tourne: -14 }];
      if (outil === 'oeufs') {
        const k = p.oeufs.findIndex((o, i) => o && !(p.couveuse && (i === 2 || i === 3)));
        if (k < 0) return p.couveuse ? CARESSE : null;
        const o = { x: OEUFS[k][0] + .025, y: .455 };
        return [{ ...o, pose: 'ouverte', objet: null, duree: 450 }, { ...o, pose: 'pince', duree: 300 }, { x: .35, y: .73, duree: 800 }, { pose: 'ouverte', duree: 300 }];
      }
      if (outil === 'eau') return p.eau === 2 ? null : p.eau ? verser() : [{ x: .8, y: .73, pose: 'poing', objet: null, duree: 450 }, { x: .8, y: .70, tourne: 12, duree: 500 }, { x: .8, y: .73, duree: 400 }];
      const i = p.paille.indexOf(false);
      return reste(p) || i < 0 ? null : [{ ...auNid(i), duree: 900 }, { ...auNid(i), tourne: 6, duree: 300 }];
    }
    const CARESSE = [{ x: .53, y: .40, pose: 'ouverte', objet: null, duree: 400 }, { x: .5, y: .43, tourne: -8, duree: 260 }, { x: .53, y: .40, duree: 260 }];
    const TAS = [0, 1, 2].map((i) => milieu('crotte' + i, .5, .55)), BAC = milieu('bac0', .5, .32);
    const pelleterVers = (i) => { const [x, y] = TAS[i]; return [{ x: x + .05, y: y + .012, bout: true, duree: 420 }, { x: x - .04, y: y + .012, bout: true, duree: 400 }]; }, versBac = () => [{ x: BAC[0] + .02, y: BAC[1] - .05, bout: true, duree: 520 }, { x: BAC[0] - .01, y: BAC[1], bout: true, tourne: -26, duree: 300 }];
    const verser = () => [{ x: .77, y: .55, duree: 450 }, { x: .784, y: .575, tourne: 28, duree: 350 }];

    let fin = false;
    function afficher() {
      const montrer = (el, oui) => el.classList.toggle('visible', oui), tenu = prises.tenu;
      for (const n of Object.keys(objets)) montrer(objets[n], n === 'botte' || n === 'grain' || !prises.sorti(n));
      crottes.forEach((el, i) => { montrer(el, vu.crottes[i]); sales[i].classList.toggle('cachee', !p.crottes[i]); });
      bacs.forEach((el, i) => montrer(el, i === vu.bac && (!FAIT.nettoyer(p) || outil === 'nettoyer'))); bac.classList.toggle('cachee', charge < 0);
      pailles.forEach((el, i) => montrer(el, vu.paille[i]));
      oeufs.forEach((el, i) => montrer(el, vu.oeufs[i]));
      montrer(couveuse, vu.couveuse);
      paniers.forEach((el, i) => montrer(el, i === vu.panier));
      eaux.forEach((el, i) => montrer(el, i === vu.eau));
      nids.forEach((el, i) => {
        const n = p.oeufs.slice(i * 2, i * 2 + 2).filter(Boolean).length, garde = i === 1 && p.couveuse;
        el.setAttribute('aria-label', garde ? `Nid de ${f.noms.caramel}` : `Nid ${i + 1} : ${n ? `${n} œuf${n > 1 ? 's' : ''}` : p.paille[i] ? 'paille propre' : 'vieille paille'}`);
      });
      gamelle.setAttribute('aria-label', ['Gamelle d’eau sale', 'Gamelle vide', 'Gamelle d’eau propre'][p.eau]);
      prises.maj(); if (main.occupee) lueurs.eteindre();
      main.apres(annoncer);
    }
    /* Consigne, contours et tâche suivante : seulement quand la main a fini son geste. */
    function annoncer() {
      const tenu = prises.tenu, il = objet(outil, p), actif = !occupe && !FAIT[outil](p), pret = actif && (!il || tenu === il);
      for (const n of Object.keys(objets)) lueurs.montrer(n, actif && il === n && tenu !== n);
      crottes.forEach((_, i) => lueurs.montrer('crotte' + i, pret && outil === 'nettoyer' && charge < 0 && p.crottes[i])); lueurs.montrer('bac', pret && outil === 'nettoyer' && charge >= 0);
      nids.forEach((_, i) => lueurs.montrer('nid' + i, pret && (outil === 'oeufs' ? p.oeufs[i * 2] || p.oeufs[i * 2 + 1] : outil === 'paille' && !p.paille[i])));
      lueurs.montrer('gamelle', pret && outil === 'eau'); lueurs.montrer('sol', pret && outil === 'grain');
      barre.maj(outil, (id) => FAIT[id](p));
      if (repos) return;
      consigne.dire(jeu.avecNoms(avis || phrase(outil, p, tenu, charge >= 0)));
      main.montrer(exemple()); clearTimeout(minuteur);
      if (!prochain(p)) { if (!fin) { fin = true; plusTard(decouverte, 2400); } } else if (FAIT[outil](p)) minuteur = plusTard(() => choisir(prochain(p)), 1800);
    }

    /* Après chaque geste : on garde la partie, puis on montre ce qui a changé. */
    function geste() { avis = ''; if (!prochain(p)) occupe = true; jeu.enregistrer(); afficher(); }

    function decouverte() {
      window.Decouvertes.montrer(e, 'poulailler', f.decouvertes.poulailler, () => {
        S.finirAtelier(f, 'poulailler'); jeu.enregistrer(); window.Sons.jouer('poule', .7);
        consigne.remove(); barre.remove(); e.classList.add('poules-seules');
        mot = A.repos(jeu, 'poulailler', e, 'Merci ! Les poules ont bien mangé.');
        jeu.retour.focus({ preventScroll: true });
      }, 1);
    }

    /* --- Gestes --- */
    function charger(i) { charge = i; vu.crottes[i] = false; avis = ''; prises.changer(PLEINE); window.Sons.jouer('paille', .5); afficher(); }
    function renverser() { if (charge < 0) return; vu.crottes[charge] = true; charge = -1; afficher(); }
    function verserPelle() {
      if (charge < 0) return;
      p.crottes[charge] = false; charge = -1; vu.bac += 1; prises.changer(PELLE); window.Sons.jouer('poser', .7);
      if (FAIT.nettoyer(p)) prises.ranger();
      geste();
    }
    /* La pelle tenue et glissée se charge en passant sous un tas, et se vide en arrivant sur le bac. */
    function pelleter(x, y) {
      if (occupe || main.occupee) return;
      if (charge < 0) { const i = p.crottes.findIndex((oui, n) => oui && Math.hypot(TAS[n][0] - x, (TAS[n][1] - y) * .75) < .04); if (i >= 0) charger(i); return; }
      if (Math.abs(x - BAC[0]) < .06 && Math.abs(y - BAC[1]) < .06) verserPelle();
    }
    function vider() {
      if (occupe || charge < 0 || main.occupee) return;
      const [a, b] = versBac(), n = charge;
      main.faire([a, { ...b, fait: () => { if (charge === n) verserPelle(); } }, { ...a, duree: 240 }]);
    }
    function pelleterTas(i) {
      if (occupe || !p.crottes[i] || !avoir('nettoyer') || main.occupee) return;
      if (charge >= 0) { main.vite(); return; }
      const [a, b] = pelleterVers(i);
      main.faire([a, { ...b, fait: () => { if (charge < 0 && prises.tenu === 'pelle') charger(i); } }, { x: b.x + .03, y: b.y - .05, bout: true, objet: PLEINE.objet, duree: 240 }]);
    }

    function toucherNid(i, ev) {
      if (occupe) return;
      /* L'œuf le plus proche du doigt. */
      const c = decor.getBoundingClientRect(), u = ev.detail ? (ev.clientX - c.left) / c.width : 0, k = [i * 2, i * 2 + 1].filter((n) => p.oeufs[n]).sort((a, b) => Math.abs(OEUFS[a][0] + .025 - u) - Math.abs(OEUFS[b][0] + .025 - u))[0];
      if (k === undefined) {
        if (reste(p)) { if (prises.tenu === 'botte' || outil === 'paille') choisir('paille'); else choisir('oeufs'); return; }
        if (p.paille[i]) return;
        if (!avoir('paille')) return;
        p.paille[i] = true; prises.vider();
        main.faire([{ ...auNid(i), duree: 420, fait: () => { vu.paille[i] = true; window.Sons.jouer('paille'); afficher(); } }, { ...auNid(i), tourne: 7, duree: 180 }, { pose: 'ouverte', objet: null, duree: 220 }]);
        geste();
        return;
      }
      if (outil !== 'oeufs') choisir('oeufs');
      if (i === 1 && p.couveuse) {
        p.couveuse = false;
        main.faire([...CARESSE.slice(0, 2), { x: .56, y: .5, tourne: -8, duree: 200, fait: () => { vu.couveuse = false; afficher(); descendre(); } }]);
        geste();
        return;
      }
      p.oeufs[k] = false; S.ramasser(f, 'oeuf');
      const o = { x: OEUFS[k][0] + .025, y: .455 };
      main.faire([{ ...o, pose: 'ouverte', objet: null, duree: 260 }, { ...o, pose: 'pince', objet: OEUF, duree: 140, fait: () => { vu.oeufs[k] = false; afficher(); } },
        { x: .29, y: .73, duree: 480, fait: () => { vu.panier += 1; afficher(); } }, { pose: 'ouverte', objet: null, duree: 160 }]);
      geste();
    }

    function toucherGamelle() {
      if (occupe) return;
      if (p.eau === 2 || !avoir('eau')) return;
      p.eau += 1;
      if (p.eau === 1) main.faire([{ x: .8, y: .73, pose: 'poing', objet: null, duree: 280 }, { x: .8, y: .70, tourne: 12, duree: 300, fait: () => { vu.eau = 1; afficher(); } }, { x: .8, y: .73, duree: 260 }]);
      else {
        const [a, b] = verser();
        main.faire([{ ...a, duree: 320 }, { ...b, duree: 260, fait: () => { pluie = 1.3; } }, { x: b.x, y: b.y, tourne: 28, duree: 1200, fait: () => { vu.eau = 2; afficher(); } }, { x: a.x, y: a.y, duree: 260 }]);
        prises.ranger();
      }
      geste();
    }

    /* Premier repas : du blé ou du maïs ? Il sort de la réserve, ou le voisin le prête. Les grains gardent leur couleur. */
    let demande = false;
    function quelGrain() {
      if (demande) return; demande = true;
      A.choix(e, 'Que veux-tu donner aux poules ?', [{ id: 'ble', nom: 'Du blé', icone: 'd-ble', texte: A.enReserve(f, 'ble') }, { id: 'mais', nom: 'Du maïs', icone: 'd-mais', texte: A.enReserve(f, 'mais') }],
        (id) => { window.Sauvegarde.choisir(f, 'repas', id); window.Sauvegarde.retirer(f, { [id]: 1 }); jeu.enregistrer(); afficher(); });
    }

    function toucherSol(ev) {
      if (occupe && !p.fini) return;
      const c = decor.getBoundingClientRect();
      const x = ev.detail ? (ev.clientX - c.left) / c.width : entre(.5, .7), y = ev.detail ? (ev.clientY - c.top) / c.height : entre(.7, .78);
      const poule = [...basseCour].sort((a, b) => b.y - a.y).find((q) => {
        const l = largeur(q.y, q.t);
        return Math.abs(x - q.x) < l * .36 && y < q.y && y > q.y - l * .7 * 4 / 3;
      });
      if (poule && !prises.tenu) { saluer(poule, x); return; }
      if (occupe || FAIT.grain(p) || (outil !== 'grain' && prises.tenu !== 'grain')) return;
      if (!avoir('grain')) return;
      prises.vider();
      main.faire([{ x: borner(x, .1, .95) + .05, y: y - .02, pose: 'poing', objet: null, tourne: 8, duree: 150 }, { x: x - .01, y: y - .09, pose: 'ouverte', tourne: -14, duree: 170, fait: () => { window.Sons.jouer('grains'); lancer(x, y); } }, { tourne: -14, duree: 180 }]);
      if (p.grain < POIGNEES) { p.grain += 1; geste(); }
    }

    /* --- Grains et poules --- */
    let grains = [], brins = [], pluie = 0;   // pluie : secondes d'eau qui restent à verser
    function lancer(x, y) {
      const objets = empreintes(.02), l = C.sortie({ x, y }, empreintes(.05), { ...SOL, x0: SOL.x0 + .04 });
      for (let i = 0; i < GRAINS && grains.length < MAX_GRAINS; i++) {
        const a = entre(0, 2 * Math.PI), r = Math.sqrt(Math.random()), ici = C.sortie({ x: l.x + Math.cos(a) * r * .075, y: l.y + Math.sin(a) * r * .026 }, objets);
        grains.push({ x: ici.x, y: ici.y, a: entre(0, 3), c: Math.random(), haut: calme() ? 0 : entre(.05, .11), v: 0 });
      }
      for (const q of basseCour) if (!q.saut) { q.but = null; q.attente = entre(0, .35); }
    }

    /* Ce qui est vraiment posé par terre en ce moment. Le bac et les crottes viennent et partent pendant le nettoyage. */
    const empreintes = (m) => [EMPREINTES.grain(m), EMPREINTES.panier(m), EMPREINTES.mur(m), EMPREINTES.gamelle(m), ...(bacs.some((b) => b.classList.contains('visible')) ? [EMPREINTES.bac(m)] : []), ...TAS.filter((_, i) => vu.crottes[i]).map((q) => EMPREINTES.crotte(q, m))];
    const pour = (q) => empreintes(q.t < 1 ? .018 : .045), bord = (q) => (q.t < 1 ? { ...SOL, y1: .86 } : SOL);

    const basseCour = [];
    /* t : taille, 1 pour une poule. Les poussins n'ont pas de nom. */
    function arriver(id, x, y, t = 1) {
      const poses = ['debout', 'picore'].map((n) => image(`${IMG}${id}-${n}.webp`, '', n)), bande = h('span.bande', { style: { backgroundImage: `url("${IMG}${id}-marche.webp")` } });
      const el = h('div.poule' + (t < 1 ? '.poussin' : ''), { 'aria-hidden': 'true' }, bande, poses);
      const aile = poses[0].cloneNode();
      Object.assign(aile.style,{clipPath:'ellipse(19% 10% at 35% 44%)', transformOrigin:'49% 42%',pointerEvents:'none'});
      el.append(aile);
      decor.append(el);
      const q = { id, el, aile, poses, bande, ...C.sortie({ x, y }, empreintes(t < 1 ? .018 : .045), t < 1 ? { ...SOL, y1: .86 } : SOL), t, sens: Math.random() < .5 ? -1 : 1, pose: '', but: null, route: [], vit: 0, bec: 0, attente: entre(.5, 3), marche: Math.random(), picore: 0, gratte: 0, bond: 0, saut: 0, tourne: 0, cote: 0, vie: entre(0, 9), regard: 0, attend: entre(1, 4) };
      q.cote = q.sens; basseCour.push(q);
      return q;
    }
    function descendre() {
      const q = arriver('caramel', .57, .72);
      q.saut = calme() ? 0 : .001; q.sens = 1;
    }
    /* Une poule que l'on touche se tourne vers le doigt, fait un petit bond et dit bonjour. */
    function saluer(q, x) {
      nommer(q); window.Sons.jouer('poule', .5); if (q.saut) return;
      q.but = null; q.picore = 0; q.gratte = 0; q.attente = 1.8; if (Math.abs(x - q.x) > .02) q.sens = Math.sign(x - q.x); if (!calme()) q.bond = .45;
    }
    function nommer(q) {
      if (q.nom || !f.noms[q.id]) return;
      q.nom = h('span.nom-poule', {}, f.noms[q.id]);
      q.el.append(q.nom);
      plusTard(() => { q.nom.remove(); q.nom = null; }, 2500);
    }

    /* La place la plus loin des autres poules, parmi quelques essais où l'on peut aller sans traverser un objet. */
    function degage(q, essais, proposer) {
      const autres = basseCour.filter((v) => v !== q).map((v) => v.but || v), objets = pour(q);
      let mieux = null, ecart = -1;
      for (let i = 0; i < essais; i++) {
        const pt = proposer(objets), route = pt && C.trajet(q, pt, objets, bord(q)); if (!route) continue;
        const d = Math.min(1, ...autres.map((v) => Math.hypot(v.x - pt.x, (v.y - pt.y) * 2)));
        if (d > ecart) { ecart = d; mieux = { ...pt, route }; }
      }
      return mieux;
    }

    function decider(q) {
      const poses = grains.filter((g) => !g.haut), s = bord(q);
      if (poses.length) {
        q.but = degage(q, 10, (objets) => {
          const g = poses[Math.floor(Math.random() * poses.length)], l = largeur(g.y, q.t), y = borner(g.y + BEC.y * l * 4 / 3, s.y0, s.y1), cote = Math.random() < .5 ? 1 : -1;
          for (const sens of [cote, -cote]) { const pt = { x: g.x - sens * BEC.x * l, y, sens, grain: true }; if (pt.x > s.x0 && pt.x < s.x1 && C.libre(pt, objets)) return pt; }
          return null;
        });
      } else if (!calme()) q.but = degage(q, 14, (objets) => { const pt = { x: borner(q.x + entre(-.3, .3), s.x0, s.x1), y: entre(s.y0, s.y1) }; return C.libre(pt, objets) ? pt : null; });
    }
    /* Un objet vient d'être posé ou repris : le chemin prévu ne vaut peut-être plus rien. */
    function surveiller(q) {
      const objets = pour(q), signe = objets.map((o) => o.x0.toFixed(2) + o.y1.toFixed(2)).join(); if (signe === q.signe) return; q.signe = signe;
      if (!C.libre(q, objets)) { const pt = C.sortie(q, objets, bord(q)); q.picore = 0; q.gratte = 0; q.but = { x: pt.x, y: pt.y, route: [pt] }; }
      else if (q.but && !C.trajet(q, q.but, objets, bord(q))) q.but = null;
      else if (q.but) q.but.route = C.trajet(q, q.but, objets, bord(q));
    }

    function vivre(q, dt) {
      if (q.saut) {
        q.saut = Math.min(1, q.saut + dt / .75);
        if (q.saut === 1) { q.saut = 0; q.attente = .6; }
        return 'marche';
      }
      surveiller(q);
      if (q.tour) return 'tour';
      /* Elle gratte la paille avec ses pattes, recule un peu, puis regarde ce qu'elle a trouvé. */
      if (q.gratte > 0) {
        q.gratte -= dt; const patte = q.gratte % .34 < .17;
        if (patte && !q.patte) { const l = largeur(q.y, q.t); for (let i = 0; i < 3; i++) brins.push({ x: q.x - q.sens * l * .08, y: q.y - .008, vx: -q.sens * entre(.03, .11), vy: -entre(.05, .14), a: entre(0, 3), t: entre(.35, .6) }); }
        q.patte = patte;
        if (q.gratte <= 0) q.picore = entre(.9, 1.6);
        return patte ? 'gratte' : 'debout';
      }
      if (q.picore > 0) {
        q.picore -= dt;
        const bas = q.picore % .5 < .3;
        if (bas && !q.bas) {
          const l = largeur(q.y, q.t), bx = q.x + q.sens * BEC.x * l, by = q.y - BEC.y * l * 4 / 3;
          const proches = grains.filter((g) => !g.haut && Math.hypot(g.x - bx, (g.y - by) * 1.5) < .035).slice(0, 2);
          if (proches.length) grains = grains.filter((g) => !proches.includes(g));
        }
        q.bas = bas;
        if (q.picore <= 0) q.attente = grains.length ? entre(0, .4) : entre(1, 4);
        return bas ? 'picore' : 'debout';
      }
      if (q.but) {
        const but = q.but.route[0], dx = but.x - q.x, dy = but.y - q.y, d = Math.hypot(dx, dy * 1.4), reste = d + (q.but.route.length > 1 ? 1 : 0);
        if (Math.abs(dx) > .012 && Math.sign(dx) !== q.sens) { q.sens = Math.sign(dx); q.vit = 0; return 'debout'; }
        /* Elle part doucement, et ralentit avant de s'arrêter. */
        q.vit = vers(q.vit, Math.min(q.but.grain ? .2 : .075, .025 + reste * 2.2), 7, dt); const pas = q.vit * dt * (q.t < 1 ? .8 : 1);
        if (d <= pas) {
          q.x = but.x; q.y = but.y;
          if (q.but.route.length > 1) { q.but.route.shift(); return 'marche'; }
          q.vit = 0; if (q.but.sens) q.sens = q.but.sens;
          const sort = Math.random(); if (q.but.grain || sort < .35) q.picore = entre(.9, 2); else if (sort < .7) q.gratte = entre(1, 1.8); else q.attente = entre(1, 4);
          q.but = null;
          return 'debout';
        }
        q.x += dx / d * pas; q.y += dy / d * pas; q.marche += pas / (FOULEE * largeur(q.y, q.t));      // la patte posée ne glisse pas : le pas suit la distance
        return 'marche';
      }
      q.attente -= dt;
      if (q.attente <= 0) { decider(q); if (!q.but) q.attente = 1; }
      return 'debout';
    }

    let W = 0, H = 0;
    const mesurer = () => {
      W = decor.clientWidth; H = decor.clientHeight;
      const r = Math.min(2, devicePixelRatio || 1);
      toile.width = W * r; toile.height = H * .35 * r;
      decor.style.setProperty('--poule', W * .25 + 'px');
    };
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(decor);

    function dessinerGrains(dt) {
      const c = toile.getContext('2d'), r = toile.width / (W || 1);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, toile.width, toile.height);
      for (const g of grains) {
        if (g.haut) { g.v += .55 * dt; g.haut = Math.max(0, g.haut - g.v * dt); }
        const mais = f.choix.repas === 'mais', t = W * (mais ? .0068 : .0052) * largeur(g.y) / .22, x = g.x * W, y = (g.y - g.haut - .62) * H;
        c.setTransform(r * Math.cos(g.a), r * Math.sin(g.a), -r * Math.sin(g.a), r * Math.cos(g.a), x * r, y * r);
        c.fillStyle = 'rgba(50,30,10,.45)'; c.beginPath(); c.ellipse(t * .15, t * .35, t, t * .62, 0, 0, 7); c.fill();
        c.fillStyle = `hsl(${(mais ? 44 : 32) + g.c * 7} ${mais ? 96 : 62}% ${(mais ? 52 : 46) + g.c * 14}%)`; c.beginPath(); c.ellipse(0, 0, t, t * .62, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,248,215,.75)'; c.beginPath(); c.ellipse(-t * .3, -t * .2, t * .35, t * .18, 0, 0, 7); c.fill();
      }
      c.strokeStyle = '#d9b45a'; c.lineCap = 'round'; brins = brins.filter((b) => (b.t -= dt) > 0);
      for (const b of brins) { b.vy += .5 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const l = W * .006; c.setTransform(r * Math.cos(b.a), r * Math.sin(b.a), -r * Math.sin(b.a), r * Math.cos(b.a), b.x * W * r, (b.y - .62) * H * r); c.lineWidth = W * .0013; c.globalAlpha = Math.min(1, b.t * 4); c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.stroke(); } c.globalAlpha = 1;
      if (pluie > 0) {
        pluie -= dt; window.Atelier.eau(c, r, W, H, .873, .005, .125, .02);
      }
    }

    /* L'image à montrer : la bande contient huit moments du pas, deux où le bec descend, et la poule de face pour le demi-tour. */
    const BANDE = { baisse1: 8, baisse2: 9, tourne: 10 };
    function habiller(q, pose, dt) {
      if ((q.sens !== q.cote || q.tour) && !calme()) q.tour = (q.tour || 0) + dt / .34;
      if (q.tour >= .5) q.cote = q.sens;
      if (q.tour >= 1 || q.cote === q.sens && !q.tour) q.tour = 0;
      q.bec = calme() ? (pose === 'picore' ? 1 : 0) : vers(q.bec, pose === 'picore' ? 1 : 0, 16, dt);
      const n = q.tour ? (q.tour > .22 && q.tour < .78 ? BANDE.tourne : Math.floor(q.tour * 8) % 8) : pose === 'marche' ? Math.floor(q.marche * 8) % 8 : pose === 'gratte' ? 5 : q.bec > .15 && q.bec < .5 ? BANDE.baisse1 : q.bec >= .5 && q.bec < .9 ? BANDE.baisse2 : -1;
      const vue = n >= 0 ? n : q.bec >= .9 ? 'picore' : 'debout'; if (vue === q.pose) return; q.pose = vue;
      q.poses[0].classList.toggle('visible', vue === 'debout'); q.poses[1].classList.toggle('visible', vue === 'picore'); q.bande.classList.toggle('visible', n >= 0);
      if (n >= 0) q.bande.style.backgroundPosition = `${n % 4 / 3 * 100}% ${Math.floor(n / 4) / 2 * 100}%`;
    }
    const petit = decor.querySelector('.petit-ferme.en-atelier');
    let avant = 0, image0 = 0;
    function boucle(t) {
      if (!vivant) return;
      image0 = requestAnimationFrame(boucle);
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t;
      dessinerGrains(dt);
      for (const q of basseCour) {
        const pose = vivre(q, dt), s = q.saut;
        /* Le saut part du nid du milieu et finit au sol. */
        const x = s ? .485 + (q.x - .485) * s : q.x, y = s ? .47 + (q.y - .47) * s * s - .05 * Math.sin(Math.PI * s) : q.y;
        const l = s ? .15 + (largeur(q.y) - .15) * s : largeur(q.y, q.t);
        habiller(q, pose, dt);
        if (q===basseCour[0]) petit?.suivre?.(x,pose==='picore',dt,calme());
        const bat = !calme() && q.t===1 && q.pose==='debout' && !s ? Math.max(0,Math.sin(.73*q.vie))**32 : 0;
        if (bat>.01) {
          q.aile.style.opacity = Math.min(1,bat*5);
          q.aile.style.rotate = (bat*(23+18*Math.sin(q.vie*24)))+'deg';
        } else if (q.aile.style.opacity) q.aile.style.opacity = '';
        q.el.style.zIndex = Math.round(s ? 862 : q.y * 1000);
        /* Le corps se balance à chaque pas, plonge pour picorer, tourne la tête de temps en temps et respire. */
        let haut = 0, penche = 0, gonfle = 1;
        if (!calme()) {
          q.vie += dt; q.attend -= dt; if (q.attend < 0) { q.attend = entre(.8, 3.5); q.regard = q.but || q.picore > 0 ? 0 : entre(-5, 5); }
          const pas = q.marche * 2 * Math.PI, va = pose === 'marche';
          haut = va ? (1 - Math.cos(pas * 2)) * .008 : 0; if (q.bond > 0) { q.bond = Math.max(0, q.bond - dt); haut = .13 * Math.sin(Math.PI * q.bond / .45); } gonfle = 1 + .010 * Math.sin(q.vie * 2.3);
          penche = s ? -14 * Math.sin(Math.PI * s) : va ? 1.6 * Math.sin(pas * 2) + 1 : q.picore > 0 ? (q.bec > .9 ? 3 * Math.abs(Math.sin(q.vie * 15)) : 0) : q.regard;
          q.tourne = vers(q.tourne, penche, va ? 22 : 9, dt); 
        } else { q.cote = q.sens; q.tour = 0; }
        const cote = q.cote;
        q.el.style.transform = `translate(${x * W}px, ${(y - haut * l) * H}px) scale(${l / .25 * cote}, ${l / .25 * gonfle}) rotate(${q.tourne}deg)`;
        if (q.nom) q.nom.style.transform = `translate(-50%, -100%) scale(${.25 / l * q.sens}, ${.25 / l}) rotate(${-q.tourne}deg)`;
      }
    }

    [['plume', .545, .82], ['reglisse', .475, .735], ['noisette', .335, .685], ['rubis', .69, .80]].forEach(([id, x, y]) => arriver(id, x, y));
    if (!p.couveuse) arriver('caramel', .68, .73);
    if (f.saison === 'printemps') [[.605, .845], [.635, .825], [.585, .815], [.655, .855]].forEach(([x, y]) => arriver('poussin', x, y, .45));
    image0 = requestAnimationFrame(boucle);
    afficher();
    if (repos) { consigne.remove(); e.classList.add('poules-seules'); mot = A.repos(jeu, 'poulailler', e, 'Les poules ont bien mangé.'); } else if (!prochain(p)) { occupe = true; afficher(); }

    e.quitter = () => { vivant = false; cancelAnimationFrame(image0); clearTimeout(minuteur); observateur.disconnect(); main.quitter(); if (mot) mot.quitter(); };
    return e;
  }

  window.Poulailler = { ecran, resume };
})();
