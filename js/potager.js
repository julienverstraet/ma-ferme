/* Le potager : ratisser, semer, arroser en promenant l'arrosoir, arracher les mauvaises herbes, récolter dans une cagette par légume,
   puis une découverte par bac récolté. L'enfant prend l'objet, puis s'en sert.
   Toutes les positions sont des fractions du décor 4:3. */
(function () {
  'use strict';
  const { h, trace, image, icone } = window.Interface;
  const { calme, entre, borner, place } = window.Atelier;
  const IMG = 'images/potager/';

  /* Le râteau est planté dans le gravier, à droite, là où on le voit aussi sur un téléphone. */
  const DECALE = [.165, .16], RATEAU_ICI = (([x, y, l, k]) => [x + DECALE[0], y + DECALE[1], l, k])(window.Morceaux.potager.rateau.pos);
  const M = { ...window.Morceaux.potager, rateau: { pos: RATEAU_ICI, bord: window.Morceaux.potager.rateau.bord.replace(/(\d+) (\d+)/g, (_, x, y) => `${Math.round(+x + DECALE[0] * 1000)} ${Math.round(+y + DECALE[1] * 750)}`) } }, P = window.Morceaux.potagerPoints;
  const OUTILS = [['preparer', 'Ratisser', 'rateau'], ['semer', 'Semer', 'sachets'], ['arroser', 'Arroser', 'arrosoir'], ['desherber', 'Désherber', 'herbe'], ['recolter', 'Récolter', 'carotte']];
  const OBJET = { preparer: 'rateau', semer: 'sachets', arroser: 'arrosoir' };
  const HERBES = [[.14, .55], [.52, .38], [.87, .62]];      // place des mauvaises herbes dans un bac

  /* stades : images après chaque arrosage ; la dernière est mûre. vide : la plante une fois cueillie.
     grille : [colonnes, rangs]. fruit : image, largeur dans la main. geste : pose de la main qui récolte. */
  const PLANTES = {
    carotte: { nom: 'Carottes', icone: 'carotte', grille: [4, 2], stades: ['pousse', 'carotte-2', 'carotte-3'], fruit: ['r-carotte', .075], geste: 'poing', dire: 'Tire sur les fanes pour sortir les carottes.', reste: 'carotte' },
    salade: { nom: 'Salades', icone: 'salade', grille: [4, 2], stades: ['pousse', 'salade-2', 'salade-3'], fruit: ['r-salade', .065], geste: 'pince', dire: 'Touche les salades pour les cueillir.', reste: 'salade' },
    tomate: { nom: 'Tomates', icone: 'tomate', grille: [3, 2], stades: ['pousse', 'tomate-2', 'tomate-3', 'tomate-4'], vide: 'tomate-vide', fruit: ['r-tomate', .034], hauteur: .07, geste: 'pince', dire: 'Touche les tomates bien rouges pour les cueillir.', reste: 'pied de tomates' },
    citrouille: { nom: 'Citrouilles', icone: 'citrouille', grille: [3, 1], stades: ['pousse', 'citrouille-2', 'citrouille-3', 'citrouille-4'], vide: 'citrouille-vide', fruit: ['r-citrouille', .075], geste: 'ouverte', dire: 'Touche les citrouilles pour les ramasser.', reste: 'citrouille' },
    mais: { nom: 'Maïs', icone: null, grille: [4, 2], stades: ['pousse-mais', 'mais-2', 'mais-3'], vide: 'mais-vide', fruit: ['r-mais', .05], hauteur: .09, geste: 'poing', dire: 'Touche les épis de maïs pour les cueillir.', reste: 'pied de maïs' },
    /* Avec les paniers (js/recompenses.js) */
    radis: { nom: 'Radis', icone: 'radis', grille: [4, 2], stades: ['pousse', 'radis-2', 'radis-3'], fruit: ['r-radis', .06], geste: 'poing', dire: 'Tire sur les fanes pour sortir les radis.', reste: 'radis', cadeau: true },
    fraise: { nom: 'Fraises', icone: 'fraise', grille: [3, 2], stades: ['pousse', 'fraise-2', 'fraise-3', 'fraise-4'], vide: 'fraise-vide', fruit: ['r-fraise', .034], hauteur: .03, geste: 'pince', dire: 'Touche les fraises bien rouges pour les cueillir.', reste: 'fraisier', cadeau: true },
    pois: { nom: 'Petits pois', icone: 'pois', grille: [3, 2], stades: ['pousse', 'pois-2', 'pois-3', 'pois-4'], vide: 'pois-vide', fruit: ['r-pois', .045], hauteur: .07, geste: 'pince', dire: 'Touche les gousses pour les cueillir.', reste: 'pied de petits pois', cadeau: true },
    tournesol: { nom: 'Tournesols', icone: 'tournesol', grille: [3, 2], stades: ['pousse', 'tournesol-2', 'tournesol-3'], vide: 'tournesol-vide', fruit: ['r-tournesol', .06], hauteur: .16, geste: 'poing', dire: 'Touche les tournesols pour les couper.', reste: 'tige', cadeau: true },
  };
  /* Largeur réelle couverte par chaque image, en mètres (voir outils/blender/jeu_potager.py). */
  const COTE = (n) => (/^(tomate|pois)-[34v]/.test(n) ? 1.5 : /^(mais|tournesol)-[34v]/.test(n) ? 1.75 : /^citrouille-[34v]/.test(n) ? 1.3 : .95);
  const PIED = (cote) => .5 + (cote / 2 - (cote === 1.3 ? .36 : .16)) * .809 / cote;   // hauteur du pied dans l'image

  /* Coins de la terre (haut gauche, haut droite, bas droite, bas gauche) et largeur d'un mètre, au fond puis devant. */
  const BACS = [
    { coins: [[.1643, .4972], [.3809, .4972], [.3635, .6256], [.1155, .6256]], metre: [.0989, .1133], eau: [.1094, .4896, .2781, .1437] },
    { coins: [[.4115, .4972], [.6280, .4972], [.6467, .6256], [.3986, .6256]], metre: [.0989, .1133], eau: [.3922, .4896, .2609, .1437] },
    { coins: [[.6587, .4972], [.8752, .4972], [.9298, .6256], [.6818, .6256]], metre: [.0989, .1133], eau: [.6531, .4896, .2828, .1437] },
    { coins: [[.2230, .3431], [.4017, .3431], [.3902, .4283], [.1905, .4283]], metre: [.0816, .0912], eau: [.1844, .3354, .2234, .1021] },
    { coins: [[.4270, .3431], [.6057, .3431], [.6180, .4283], [.4184, .4283]], metre: [.0816, .0912], eau: [.4125, .3354, .2125, .1021] },
    { coins: [[.6310, .3431], [.8096, .3431], [.8459, .4283], [.6463, .4283]], metre: [.0816, .0912], eau: [.6250, .3354, .2266, .1021] },
  ];
  /* Ce qui se sème à chaque saison. En hiver, le potager dort : voir js/hiver.js. */
  const { SEMIS } = window.Sauvegarde;

  const mele = (a, b, t) => a + (b - a) * t;
  /* Place du plant n dans un bac : point au sol et largeur d'un mètre à cet endroit. */
  function plant(bac, grille, n) {
    const [c, r] = grille, u = (n % c + .5) / c, v = r === 1 ? .62 : (Math.floor(n / c) + .55) / (r + .1), q = BACS[bac].coins;
    return { x: mele(mele(q[0][0], q[1][0], u), mele(q[3][0], q[2][0], u), v), y: mele(q[0][1], q[3][1], v), m: 1.18 * mele(BACS[bac].metre[0], BACS[bac].metre[1], v) };   // plantes un peu agrandies, pour mieux les voir
  }
  const nombre = (id) => PLANTES[id].grille[0] * PLANTES[id].grille[1];
  const mur = (b) => Boolean(b.plante) && b.stade >= PLANTES[b.plante].stades.length;
  const etat = (b) => (!b.plante ? (b.pret ? 'semer' : 'preparer') : mur(b) ? 'recolter' : b.herbes.some(Boolean) ? 'desherber' : 'arroser');

  function resume(p) {
    const n = p.bacs.filter(mur).length;
    if (n) return n > 1 ? `${n} bacs à récolter` : 'Un bac à récolter';
    return p.bacs.some((b) => b.plante && b.herbes.some(Boolean)) ? 'Des herbes à arracher' : p.bacs.some((b) => b.plante) ? 'Les plantes ont soif' : p.bacs.some((b) => b.pret) ? 'Prêt à semer' : 'La terre est à ratisser';
  }

  /* n : bacs concernés ; sans : l'enfant n'a pas encore l'objet en main. */
  const phrase = {
    preparer: (n, sans) => (!n ? 'La terre est déjà prête.' : sans ? 'Prends le râteau pour préparer la terre.' : 'Ratisse un bac plein de mauvaises herbes.'),
    semer: (n, sans) => (!n ? 'Aucun bac n’est prêt à semer.' : sans ? 'Prends la caisse de graines.' : 'Touche un bac prêt pour semer.'),
    arroser: (n, sans, reste) => (!n ? 'Aucune plante n’a soif.' : sans ? 'Prends l’arrosoir.' : reste ? 'Il reste de la terre sèche.' : 'Promène l’arrosoir sur un bac.'),
    desherber: (n) => (n ? 'Arrache les mauvaises herbes : elles prennent l’eau des légumes.' : 'Il n’y a plus de mauvaises herbes.'),
    recolter: (n) => (n ? 'Touche un bac mûr pour récolter.' : 'Rien n’est mûr. Arrose encore un peu.'),
  };

  /* jeu : { ferme, retour, avecNoms, portrait, enregistrer, rejouer } */
  function ecran(jeu) {
    const f = jeu.ferme, p = f.potager, graines = (SEMIS[f.saison] || SEMIS.ete).filter((id) => !PLANTES[id].cadeau || window.Sauvegarde.a(f, id)), grand = window.Sauvegarde.a(f, 'grand-arrosoir');
    /* Un bac qu'on vient d'arroser boit tranquillement : on s'occupe d'abord d'un autre, s'il y en a un. */
    let boit = -1;
    const combien = (o) => p.bacs.filter((b, i) => i !== boit && etat(b) === o).length;
    const prochain = () => ['recolter', 'desherber', 'arroser', 'semer', 'preparer'].find(combien) || etat(p.bacs[Math.max(0, boit)]);
    /* Venu pour une mission : les bacs de ce légume d'abord, à l'étape où ils en sont. Sinon, un bac libre pour le semer. */
    const legume = jeu.but && PLANTES[jeu.but.produit] ? jeu.but.produit : null, manque = () => (!legume ? 0 : jeu.but.mission ? window.Missions.manque(f, jeu.but.mission, legume) : jeu.but.projet && !window.Sauvegarde.stock(f, legume) ? 1 : 0), DEST = jeu.but && jeu.but.projet ? 'ta soupe' : 'ta mission', RANG = ['recolter', 'desherber', 'arroser'];
    function bacsVises() {
      if (!manque()) return [];
      const siens = p.bacs.map((b, i) => i).filter((i) => i !== boit && p.bacs[i].plante === legume);
      if (siens.length) { const o = RANG.find((r) => siens.some((i) => etat(p.bacs[i]) === r)); return siens.filter((i) => etat(p.bacs[i]) === o); }
      if (p.bacs.some((b) => b.plante === legume) || !graines.includes(legume)) return [];
      const i = p.bacs.findIndex((b) => etat(b) === 'semer'), j = i < 0 ? p.bacs.findIndex((b) => etat(b) === 'preparer') : i;
      return j < 0 ? [] : [j];
    }
    const pourMission = (sans) => {
      const v = bacsVises(); if (!v.length || etat(p.bacs[v[0]]) !== outil) return null;
      const les = PLANTES[legume].nom.toLowerCase(), n = manque();
      return sans ? { semer: `Prends les graines pour semer des ${les}.`, arroser: `Prends l’arrosoir pour les ${les}.`, preparer: `Prends le râteau pour semer des ${les}.` }[outil] || null : { recolter: `Récolte ${n} ${n > 1 ? les : window.Reserve.compter(legume, 1).slice(2)} pour ${DEST}.`, desherber: `Arrache les herbes autour des ${les}.`, arroser: `Arrose les ${les} pour ${DEST}.`, semer: `Touche ce bac pour semer des ${les}.`, preparer: `Ratisse ce bac pour semer des ${les}.` }[outil];
    };
    const depart = () => { const v = bacsVises(); return v.length ? etat(p.bacs[v[0]]) : prochain(); };
    if (manque() && jeu.but.mission) jeu.but.eu = true;
    let outil = depart(), bacActif = -1, vivant = true, occupe = false, choix = null, pluie = null;
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);

    const mouille = BACS.map((b, i) => { const im = image(`${IMG}mouille${i}.webp`); im.className = 'morceau mouille'; Object.assign(im.style, place(b.eau)); return im; });
    const semis = BACS.map(() => h('div.semis'));
    const zones = BACS.map((b, i) => {
      const [hg, hd, bd, bg] = b.coins, x = Math.min(hg[0], bg[0]) - .008, y = hg[1] - .012;
      return h('button.zone.bac', { type: 'button', style: { ...place([x, y, Math.max(hd[0], bd[0]) + .008 - x, bd[1] + .036 - y]), zIndex: 900 },
        onpointerdown: (ev) => debut(i, ev), onpointermove: (ev) => suite(i, ev), onpointerup: () => fin(i), onpointercancel: () => fin(i, true),
        onclick: (ev) => toucher(i, ev) });
    });
    const morceau = (nom, z) => { const i = image(`${IMG}${nom}.webp`); i.className = 'morceau visible'; Object.assign(i.style, place(M[nom].pos), { zIndex: z }); return i; };
    const objets = { rateau: morceau('rateau', 300), sachets: morceau('sachets', 720), arrosoir: morceau('arrosoir', 720) };
    const recolte = h('div.semis'), toile = h('canvas.pluie', { 'aria-hidden': 'true' });
    /* La terre nourrie avec du compost reste plus foncée jusqu'à la récolte. */
    const riches = BACS.map((b, i) => { const im = image(`${IMG}mouille${i}.webp`); im.className = 'morceau riche'; Object.assign(im.style, place(b.eau)); return im; }), enrichir = (i) => riches[i].classList.toggle('visible', p.bacs[i].compost === true);
    const decor = h('div.decor', {}, image(`images/decors/4x3/potager${SEMIS[f.saison] && f.saison !== 'ete' ? '-' + f.saison : ''}.webp`, 'Six bacs de terre entourés de gravier, une cagette, une barrière et un cabanon.'), riches, mouille, objets.rateau, semis, recolte, objets.sachets, objets.arrosoir, toile, zones);
    const consigne = window.Atelier.consigne(), barre = window.Atelier.barre(OUTILS, choisir);
    const e = h('section.ecran.scene.atelier.panneau', {}, decor, h('header.haut', {}, jeu.retour, consigne), barre);
    const main = window.Atelier.main(decor, f.avatar, .15);
    const TAILLE = grand ? .16 : .12, RATEAU = window.Atelier.TENUS.rateau(.045), SACHETS = { src: 'images/icones/sachets.png', l: .12, ax: .5, ay: .2 }, ARROSOIR = window.Atelier.arrosoir(TAILLE, grand ? 'grand-arrosoir' : 'arrosoir'), POMME = { x: window.Atelier.POMME.x * TAILLE, y: window.Atelier.POMME.y * TAILLE * 4 / 3 };
    const auDessus = (pt) => ({ x: pt.x - POMME.x, y: pt.y - .075 - POMME.y });

    /* --- Les objets à prendre --- */
    const milieu = (n, a = .5, b = .5) => { const [x, y, l, k] = M[n].pos; return [x + l * a, y + k * b]; }, permis = () => !occupe;
    const lueurs = window.Atelier.lueurs(decor), prises = window.Atelier.prises({ decor, main,
      objets: {
        rateau: { nom: 'Le râteau', zone: M.rateau.pos, bord: M.rateau.bord, marge: .03, image: objets.rateau, ici: milieu('rateau'), tenu: { pose: 'poing', objet: RATEAU }, permis },
        sachets: { nom: 'La caisse de graines', zone: M.sachets.pos, bord: M.sachets.bord, image: objets.sachets, ici: milieu('sachets', .45, .4), tenu: { pose: 'poing', objet: SACHETS }, permis },
        arrosoir: { nom: grand ? 'Le grand arrosoir' : 'L’arrosoir', zone: M.arrosoir.pos, bord: M.arrosoir.bord, image: objets.arrosoir, ici: milieu('arrosoir', .62, .3), tenu: { pose: 'poing', objet: ARROSOIR }, permis },
      },
      pris(id) { window.Sons.jouer('prendre'); fermerChoix(); outil = Object.keys(OBJET).find((o) => OBJET[o] === id); bacActif = -1; afficher(); } });
    lueurs.lier(prises.zones);
    for (const n of Object.keys(objets)) lueurs.tracer(n, M[n].bord);
    BACS.forEach((b, i) => lueurs.tracer('bac' + i, window.Atelier.bordPoints(b.coins.map(([x, y], k) => [x + (k === 0 || k === 3 ? -.012 : .012), y + (k < 2 ? -.010 : .034)]))));
    function avoir(o) {
      if (!OBJET[o] || prises.tenu === OBJET[o]) return true;
      choisir(o); main.vite(); return false;
    }

    /* Ce que vise le doigt : le plus proche pour un apprenti, sinon seulement ce qui est vraiment sous le doigt. */
    const DOIGT = 46, portee = () => (f.aide === 'apprenti' ? 9 : Math.max(.04, DOIGT / (decor.clientWidth || 1000)));
    function viser(oui, ou, pt) {
      let n = -1, mieux = pt ? portee() : 99;
      oui.forEach((v, k) => { if (!v) return; const q = ou(k), d = pt ? Math.hypot(q.x - pt.x, (q.y - pt.y) * .75) : k; if (d < mieux) { mieux = d; n = k; } });
      return n;
    }
    /* Légumes que la main est en train de porter : ils ne sont comptés qu'une fois posés dans la cagette. */
    const enRoute = BACS.map(() => new Set()), cueillables = (i) => p.bacs[i].reste.map((v, n) => v && !enRoute[i].has(n));

    /* --- Mauvaises herbes --- */
    const herbes = BACS.map(() => []);
    const placeHerbe = (i, n) => { const q = BACS[i].coins, [u, v] = HERBES[n]; return { x: mele(mele(q[0][0], q[1][0], u), mele(q[3][0], q[2][0], u), v), y: mele(q[0][1], q[3][1], v), m: mele(BACS[i].metre[0], BACS[i].metre[1], v) }; };
    function dessinerHerbes(i, pousse) {
      p.bacs[i].herbes.forEach((oui, n) => {
        if (oui && !herbes[i][n]) { const im = herbes[i][n] = vignette('herbe', placeHerbe(i, n)); semis[i].append(im); if (pousse && !calme()) im.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 700, delay: 500 + n * 120, easing: 'ease-out', fill: 'backwards' }); }
        if (!oui && herbes[i][n]) { herbes[i][n].remove(); herbes[i][n] = null; }
      });
    }
    const enleverHerbe = (i, n) => { const im = herbes[i][n]; herbes[i][n] = null; if (im) im.remove(); };

    /* --- Images des plantes --- */
    const pieds = BACS.map(() => []);
    function vignette(nom, pt, retourne, belle = 1) {
      const im = image(`${IMG}${nom}.webp`), cote = COTE(nom), l = cote * pt.m * belle;
      Object.assign(im.style, { left: (pt.x - l / 2) * 100 + '%', top: (pt.y - PIED(cote) * l * 4 / 3) * 100 + '%', width: l * 100 + '%', zIndex: Math.round(pt.y * 1000), transformOrigin: `50% ${PIED(cote) * 100}%` });
      if (retourne) im.style.scale = '-1 1';
      return im;
    }
    const nomImage = (b, n, stade) => {
      if (!stade) return 'graine';
      const nom = PLANTES[b.plante].stades[stade - 1];
      return b.plante === 'salade' && stade > 1 && Math.floor(n / 4) === 1 ? nom.replace('salade', 'rouge') : nom;
    };
    /* Montre un plant à son étape. pousse : petite animation de croissance. */
    function dessiner(i, n, pousse) {
      const b = p.bacs[i], pl = PLANTES[b.plante], ancien = pieds[i][n], nom = b.reste[n] === false && mur(b) ? pl.vide : nomImage(b, n, b.stade);
      const im = nom ? vignette(nom, plant(i, pl.grille, n), false, b.compost && b.stade ? 1.16 : 1) : null;
      if (im) {
        semis[i].append(im);
        if (pousse && !calme()) im.animate([{ transform: 'scale(.45)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .75 }, { transform: 'scale(1)' }], { duration: 750, delay: n * 45, easing: 'ease-out', fill: 'backwards' });
      }
      if (ancien) { if (pousse && !calme()) { ancien.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 200 + n * 45, fill: 'both' }); plusTard(() => ancien.remove(), 650 + n * 45); } else ancien.remove(); }
      pieds[i][n] = im;
    }
    const toutDessiner = (i, pousse) => { for (let n = 0; n < nombre(p.bacs[i].plante); n++) dessiner(i, n, pousse); };

    p.bacs.forEach((_, i) => enrichir(i));

    /* --- Écran --- */
    function choisir(id) { if (occupe) return; fermerChoix(); if (prises.tenu && prises.tenu !== OBJET[id]) prises.ranger(); outil = id; bacActif = -1; afficher(); }

    function exemple() {
      if (occupe || choix) return null;
      if (OBJET[outil] && combien(outil) && prises.tenu !== OBJET[outil]) return prises.exemple(OBJET[outil]);
      const v = bacsVises(), i = bacActif >= 0 && etat(p.bacs[bacActif]) === outil ? bacActif : v.length && etat(p.bacs[v[0]]) === outil ? v[0] : p.bacs.findIndex((b, k) => k !== boit && etat(b) === outil);
      if (i < 0) return null;
      const b = p.bacs[i], g = b.plante ? PLANTES[b.plante].grille : [4, 2];
      if (outil === 'arroser') { const secs = eauBac[i] ? eauBac[i].map((v, n) => (v ? -1 : n)).filter((n) => n >= 0) : [0, g[0] - 1], a = auDessus(plant(i, g, secs[0])), z = auDessus(plant(i, g, secs[secs.length - 1])); return [{ ...a, tourne: 28, duree: 600 }, { ...z, tourne: 28, duree: 1100 }, { ...a, tourne: 28, duree: 1100 }]; }
      if (outil === 'preparer') return ratisse(i).slice(0, 5);
      if (outil === 'semer') { const a = plant(i, g, 0), z = plant(i, g, 3); return [{ x: a.x, y: a.y - .03, duree: 700 }, { x: z.x, y: z.y - .03, duree: 1100 }]; }
      if (outil === 'desherber') return arracher(i, b.herbes.indexOf(true)).map((et) => ({ ...et, fait: null, duree: (et.duree || 300) * 1.3 }));
      const n = cueillables(i).indexOf(true); return n < 0 ? null : cueillir(i, n).map((et) => ({ ...et, fait: null, duree: (et.duree || 300) * 1.3 }));
    }

    /* Consigne et contours attendent que la main ait fini son geste. */
    function afficher() {
      for (const [n, im] of Object.entries(objets)) im.classList.toggle('visible', !prises.sorti(n));
      prises.maj(); if (main.occupee) lueurs.eteindre();
      main.apres(annoncer);
    }
    function annoncer() {
      const v = bacsVises(), vises = v.length && etat(p.bacs[v[0]]) === outil ? v : null;
      p.bacs.forEach((b, i) => {
        const quoi = etat(b), nom = b.plante ? PLANTES[b.plante].nom : '';
        lueurs.montrer('bac' + i, quoi === outil && (!vises || vises.includes(i)) && i !== boit && !choix && !occupe && (!OBJET[outil] || prises.tenu === OBJET[outil]));
        zones[i].setAttribute('aria-label', `Bac ${i + 1} : ${quoi === 'preparer' ? 'à ratisser' : quoi === 'semer' ? 'prêt, à semer' : quoi === 'desherber' ? `${nom}, mauvaises herbes à arracher` : quoi === 'arroser' ? `${nom}, à arroser` : `${nom}, à récolter`}`);
      });
      for (const n of Object.keys(objets)) { lueurs.montrer(n, OBJET[outil] === n && prises.tenu !== n && combien(outil) > 0 && !choix && !occupe); }
      barre.maj(outil, () => false, (id) => !combien(id));
      const b = p.bacs[bacActif];
      if (choix) consigne.dire(`${{ printemps: 'Au printemps, on sème de tout.', automne: 'En automne, il fait frais.' }[f.saison] || 'En été, il fait chaud.'} Que veux-tu semer ?`);
      else if (b && etat(b) === outil && outil === 'recolter') consigne.dire(PLANTES[b.plante].dire);
      else if (outil === 'arroser' && b && bacActif === boit) consigne.dire('Ce bac boit tranquillement. Occupe-toi d’un autre.');
      else if (legume && jeu.but.eu && !manque()) consigne.dire(`Tu as assez de ${PLANTES[legume].nom.toLowerCase()} ! Touche « ${jeu.but.projet ? jeu.but.nom : 'Ma mission'} ».`.replace(/de ([aeiou])/, 'd’$1'));
      else consigne.dire(pourMission(OBJET[outil] && prises.tenu !== OBJET[outil]) || phrase[outil](combien(outil), OBJET[outil] && prises.tenu !== OBJET[outil], eauBac.some((v, i) => v && v.some(Boolean) && etat(p.bacs[i]) === 'arroser')));
      main.montrer(exemple());
    }
    function ranger() { jeu.enregistrer(); afficher(); }

    /* --- Semer --- */
    function fermerChoix() { if (choix) { choix.remove(); choix = null; } }
    function ouvrirChoix(i) {
      fermerChoix();
      choix = h('div.graines', { role: 'group', 'aria-label': 'Graines' }, graines.map((id) => [id, PLANTES[id]]).map(([id, pl]) =>
        h('button.outil' + (id === legume && manque() ? '.brille' : ''), { type: 'button', onclick: () => { fermerChoix(); if (window.Sauvegarde.stock(f, 'compost')) nourrir(i, id); else semer(i, id); } }, pl.icone ? icone(pl.icone) : image(IMG + 'r-mais.webp'), pl.nom)));
      e.append(choix); afficher();
      choix.firstChild.focus({ preventScroll: true });
    }
    /* Avec du compost, la terre devient plus foncée, les plantes sont plus belles et le bac donne deux légumes de plus. */
    function nourrir(i, id) {
      window.Atelier.choix(e, 'Veux-tu nourrir la terre ?', [{ id: 'oui', nom: 'Oui, avec du compost', icone: 'd-compost', texte: `Les plantes seront plus belles. ${window.Atelier.enReserve(f, 'compost')}` }, { id: 'non', nom: 'Non, pas cette fois', icone: 'sachets', texte: 'Les plantes pousseront aussi.' }],
        (r) => semer(i, id, r === 'oui'));
    }
    function semer(i, id, compost = false) {
      const b = p.bacs[i]; b.plante = id; b.stade = 0; b.reste = Array(nombre(id)).fill(true); b.herbes = b.herbes.map(() => false); b.compost = false; if (compost) window.Sauvegarde.nourrirTerre(f, i); enrichir(i); bacActif = i; eauBac[i] = null; prises.ranger();
      const g = PLANTES[id].grille, l = b.reste.map((_, n) => { const pt = plant(i, g, n); return { x: pt.x, y: pt.y - .015, pose: 'pince', objet: null, droit: n % g[0] > 0, duree: n % g[0] ? 150 : 320, fait: () => { if (n % 2) window.Sons.jouer('grains', .5); dessiner(i, n); } }; });
      occupe = true;
      main.faire([...l, { ...l[l.length - 1], fait: () => { occupe = false; window.Sons.jouer('poser'); outil = 'arroser'; afficher(); } }]);
      ranger();
    }

    /* --- Préparer la terre, désherber --- */
    function ratisse(i) {
      const [hg, hd, bd, bg] = BACS[i].coins, L = [];
      for (let k = 0; k < 4; k++) { const u = .16 + k * .235, a = mele(hg[0], hd[0], u), z = mele(bg[0], bd[0], u); L.push({ x: a, y: hg[1] + .012, bout: true, duree: k ? 220 : 420 }, { x: z, y: bg[1] - .008, bout: true, duree: 380 }); }
      return L;
    }
    function preparer(i) {
      if (!avoir('preparer')) return;
      const b = p.bacs[i]; occupe = true; b.pret = true; b.herbes = b.herbes.map(() => false); boit = -1;
      main.faire(ratisse(i).map((et, k, L) => ({ ...et, fait: () => { if (k % 2) { window.Sons.jouer('paille', .7); enleverHerbe(i, (k - 1) / 2); } if (k === L.length - 1) { [0, 1, 2].forEach((n) => enleverHerbe(i, n)); occupe = false; if (!combien('preparer')) prises.ranger(); outil = 'semer'; bacActif = i; if (prises.tenu) prises.ranger(); afficher(); } } })));
      ranger();
    }
    const HERBE = { src: IMG + 'r-herbe.webp', l: .06, ax: .5, ay: .3 };
    function arracher(i, n) {
      const q = placeHerbe(i, Math.max(0, n)), y = q.y - .02;
      return [{ x: q.x, y, pose: 'ouverte', objet: null, duree: 260 }, { x: q.x, y, pose: 'poing', duree: 160 }, { x: q.x, y: y - .012, tourne: 6, duree: 130 }, { x: q.x, y, tourne: -5, duree: 110 }, { x: q.x, y: y - .07, objet: HERBE, duree: 240, arrache: true }, { x: BACS[i].coins[2][0] + .02, y: q.y + .02, duree: 380 }, { pose: 'ouverte', objet: null, duree: 160 }];
    }
    function desherber(i, pt) {
      const b = p.bacs[i]; if (prises.tenu) prises.ranger();
      const n = viser(b.herbes, (k) => { const q = placeHerbe(i, k); return { x: q.x, y: q.y - .02 }; }, pt);
      if (n < 0) return;
      b.herbes[n] = false;
      const L = arracher(i, n), k = L.findIndex((et) => et.arrache); L.splice(k, 0, { duree: 1, fait: () => { enleverHerbe(i, n); window.Sons.jouer('paille', .5); } });
      const fini = !b.herbes.some(Boolean); if (fini) { occupe = true; L[L.length - 1].fait = () => { occupe = false; outil = 'arroser'; bacActif = i; afficher(); }; }
      main.faire(L); ranger();
    }

    /* --- Arroser --- */
    const eauBac = BACS.map(() => null);
    let geste = null, ignorer = false, pousse = false, attend = -1;      // attend : bac touché pendant que la plante du précédent pousse
    const dansDecor = (ev) => { const c = decor.getBoundingClientRect(); return { x: (ev.clientX - c.left) / c.width, y: (ev.clientY - c.top) / c.height }; };
    /* La terre fonce autour des plants arrosés : les endroits clairs sont encore secs. */
    function imbiber(i) {
      const [x, y, l, k] = BACS[i].eau, g = PLANTES[p.bacs[i].plante].grille, plein = eauBac[i].every(Boolean);
      const u = (BACS[i].coins[2][0] - BACS[i].coins[3][0]) / g[0] * .95 / l * 100, v = (BACS[i].coins[3][1] - BACS[i].coins[0][1]) / g[1] * (g[1] > 1 ? .95 : 1.3) / k * 100;
      const m = plein ? 'none' : eauBac[i].map((oui, n) => { const q = plant(i, g, n); return oui ? `radial-gradient(ellipse ${u.toFixed(1)}% ${v.toFixed(1)}% at ${((q.x - x) / l * 100).toFixed(1)}% ${((q.y - y) / k * 100).toFixed(1)}%, #000 45%, transparent)` : null; }).filter(Boolean).join(',');
      mouille[i].style.webkitMaskImage = mouille[i].style.maskImage = m || 'linear-gradient(transparent, transparent)';
    }
    function verser(i, pt) {
      const b = p.bacs[i], g = PLANTES[b.plante].grille;
      if (!eauBac[i]) eauBac[i] = Array(nombre(b.plante)).fill(false);
      pluie = { x: pt.x, y: pt.y, t: performance.now() };
      eauBac[i] = eauBac[i].map((v, n) => { const q = plant(i, g, n); return v || Math.hypot(q.x - pt.x, (q.y - pt.y) * .75) < (grand ? .085 : .05); });
      const part = eauBac[i].filter(Boolean).length / eauBac[i].length;
      imbiber(i); mouille[i].style.opacity = 1;
      if (part === 1) pousser(i);
    }
    function pousser(i) {
      const b = p.bacs[i];
      eauBac[i] = null; b.stade += 1; geste = null; occupe = pousse = true; attend = -1; boit = -1;
      const herbe = b.stade === 2 && !mur(b); if (herbe) b.herbes = b.herbes.map(() => true);
      main.lacher(); jeu.enregistrer();
      consigne.dire(mur(b) ? 'C’est mûr !' : PLANTES[b.plante].stades[b.stade - 1].endsWith('-3') ? 'Oh, des fleurs !' : 'Ça pousse !');
      main.montrer(null);
      plusTard(() => { toutDessiner(i, true); if (herbe) dessinerHerbes(i, true); }, 350);
      plusTard(() => { mouille[i].style.opacity = 0; }, 3200);
      plusTard(() => {
        occupe = pousse = false;
        if (etat(b) === 'arroser' && p.bacs.some((_, k) => k !== i && k !== boit && etat(p.bacs[k]) !== 'preparer')) boit = i;
        bacActif = i; if (boit === i) bacActif = -1;
        outil = etat(b) === 'arroser' && boit === i ? (combien('arroser') ? 'arroser' : prochain()) : etat(b);
        if (prises.tenu && prises.tenu !== OBJET[outil]) prises.ranger();
        afficher();
        /* Une touche faite pendant que la plante poussait n'est pas perdue. */
        if (attend >= 0 && attend !== i) { const k = attend; attend = -1; if (etat(p.bacs[k]) === outil) toucher(k, { detail: 0 }); }
      }, 1100);
    }
    function debut(i, ev) {
      ignorer = false;
      if (occupe || etat(p.bacs[i]) !== 'arroser' || main.occupee || !ev.isPrimary) return;
      if (i === boit || prises.tenu !== 'arrosoir') return;
      if (choix || outil !== 'arroser') choisir('arroser');
      bacActif = i; geste = { i, depart: dansDecor(ev), bouge: false, large: 0, t: performance.now() };
      if (zones[i].setPointerCapture) try { zones[i].setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ }
    }
    function suite(i, ev) {
      if (!geste || geste.i !== i) return;
      const pt = dansDecor(ev), [hg, , bd, bg] = BACS[i].coins;
      if (!geste.bouge && Math.hypot(pt.x - geste.depart.x, pt.y - geste.depart.y) < .012) return;
      geste.bouge = true; geste.large = Math.max(geste.large, Math.hypot(pt.x - geste.depart.x, pt.y - geste.depart.y));
      pt.x = borner(pt.x, bg[0], bd[0]); pt.y = borner(pt.y, hg[1], bg[1]);
      main.suivre({ ...auDessus(pt), pose: 'poing', objet: ARROSOIR, tourne: 28 });
      verser(i, pt);
    }
    function fin(i, annule) {
      if (!geste || geste.i !== i) return;
      /* Un doigt d'enfant glisse toujours un peu : un geste court est une touche, et la main arrose tout le bac. */
      const touche = geste.bouge && !annule && (geste.large < .05 || performance.now() - geste.t < 350);
      ignorer = geste.bouge || Boolean(annule); geste = null;
      main.lacher(); if (occupe) return; if (touche) arroserTout(i); else afficher();
    }
    /* Une simple touche : la main arrose tout le bac. */
    function arroserTout(i) {
      const g = PLANTES[p.bacs[i].plante].grille, etapes = [], avant = p.bacs[i].stade;
      occupe = true;
      for (let r = 0; r < g[1]; r++) {
        const L = Array.from({ length: g[0] }, (_, c) => plant(i, g, r * g[0] + c)); if (r % 2) L.reverse();
        L.forEach((pt, k) => etapes.push({ ...auDessus(pt), pose: 'poing', objet: ARROSOIR, tourne: 28, droit: true, duree: k || r ? 210 : 420, fait: () => { if (p.bacs[i].stade === avant) verser(i, pt); } }));
      }
      main.faire(etapes);
    }

    /* --- Récolter --- */
    /* Le deuxième rang de salades est rouge. */
    const fruit = (b, n) => (b.plante === 'salade' && n >= 4 ? ['r-rouge', PLANTES.salade.fruit[1]] : PLANTES[b.plante].fruit);
    function cueillir(i, n) {
      const pl = PLANTES[p.bacs[i].plante], pt = plant(i, pl.grille, n), [src, l] = fruit(p.bacs[i], n), y = pt.y - (pl.hauteur || .012);
      const tenu = { src: `${IMG}${src}.webp`, l, ax: .5, ay: pl.geste === 'poing' ? .3 : pl.geste === 'pince' ? .3 : .45 }, but = rang(p.bacs[i].plante);
      const L = [{ x: pt.x, y, pose: 'ouverte', objet: null, duree: 260 }, { x: pt.x, y, pose: pl.geste, duree: 160 }];
      if (pl.geste === 'poing') L.push({ x: pt.x, y: y - .012, tourne: 5, duree: 140 }, { x: pt.x, y, tourne: -4, duree: 120 });
      return [...L, { x: pt.x, y: y - .05, objet: tenu, duree: 240, cueilli: true }, { ...but, duree: 460, but }, { pose: 'ouverte', objet: null, duree: 170 }];
    }
    function recolter(i, pt) {
      if (prises.tenu) prises.ranger();
      const b = p.bacs[i], pl = PLANTES[b.plante];
      const n = viser(cueillables(i), (k) => { const q = plant(i, pl.grille, k); return { x: q.x, y: q.y - (pl.hauteur || .02) }; }, pt);
      if (n < 0) return;
      enRoute[i].add(n);
      const fini = !cueillables(i).some(Boolean), etapes = cueillir(i, n), ancien = pieds[i][n], suite = pl.vide ? vignette(pl.vide, plant(i, pl.grille, n)) : null;
      pieds[i][n] = suite;
      const pris = etapes.find((et) => et.cueilli), pose = etapes.find((et) => et.but);
      /* L'objet apparaît dans la main au moment où la plante le perd. */
      etapes.splice(etapes.indexOf(pris), 0, { duree: 1, fait: () => { ancien.remove(); if (suite) semis[i].append(suite); } });
      const cueilli = fruit(b, n);
      caisse(b.plante).promis += 1; pose.fait = () => { window.Sons.jouer('poser', .6); deposer(cueilli, pose.but); enRoute[i].delete(n); window.Sauvegarde.ranger(f, i, n); jeu.enregistrer(); };
      if (fini) { occupe = true; etapes.push({ duree: 500, fait: () => vider(i) }); }
      main.faire(etapes);
      if (fini) { lueurs.eteindre(); main.montrer(null); consigne.dire('Quelle belle récolte !'); } else afficher();
    }
    /* Une cagette par légume, et chaque légume à sa place : trois ou quatre par rang, le rang du fond d'abord. */
    const caisses = [];
    function caisse(plante) {
      let q = caisses.find((v) => v.plante === plante);
      if (q) return q;
      const libre = [0, 1, 2, 3].find((n) => !caisses.some((v) => v.n === n)), n = libre ?? caisses.shift().n;
      recolte.querySelectorAll(`[data-caisse="${n}"]`).forEach((im) => im.remove());
      q = { plante, n, promis: 0, pose: 0 }; caisses.push(q);
      const nom = 'cagette' + n, haut = P[nom + 'g'][1], [, y, , k] = M[nom].pos, fond = morceau(nom, 700), devant = morceau(nom, 712), carte = h('span.etiquette', { style: { left: (P[nom + 'g'][0] + P[nom + 'd'][0]) * 50 + '%', top: (haut + .004) * 100 + '%' } }, PLANTES[plante].icone ? icone(PLANTES[plante].icone) : image(IMG + 'r-mais.webp'), q.compte = h('b', {}, '0'));
      devant.style.clipPath = `inset(${(haut - y) / k * 100}% 0 0 0)`;
      for (const im of [fond, devant, carte]) { im.dataset.caisse = n; recolte.append(im); }
      return q;
    }
    function rang(plante) {
      const q = caisse(plante), N = nombre(plante), c = N >= 8 ? 4 : 3, k = q.promis % N, u = (k % c + .5) / c, fond = N <= 3 || k < c ? 0 : 1, nom = 'cagette' + q.n;
      return { x: mele(P[nom + 'g'][0], P[nom + 'd'][0], .05 + u * .9), y: mele(P[nom + 'fg'][1], P[nom + 'g'][1], N <= 3 ? .75 : fond ? .95 : .35), caisse: q, k, fond, cote: (P[nom + 'd'][0] - P[nom + 'g'][0]) / c };
    }
    function deposer([src, l], but) {
      const im = image(`${IMG}${src}.webp`), q = but.caisse, t = Math.min(l * .8, but.cote * (/carotte|radis|tournesol/.test(src) ? 2.1 : 1.45));
      if (!but.k) recolte.querySelectorAll(`.range[data-caisse="${q.n}"]`).forEach((v) => v.remove());      // cagette pleine : on repart d'une vide
      Object.assign(im.style, { left: (but.x - t / 2) * 100 + '%', top: (but.y - t * .62) * 100 + '%', width: t * 100 + '%', zIndex: 702 + but.fond * 4 + but.k % 4 });
      im.className = 'range'; im.dataset.caisse = q.n; recolte.append(im); q.pose += 1; q.compte.textContent = q.pose;
      if (!calme()) im.animate([{ transform: 'translateY(-18%)' }, { transform: 'none' }], { duration: 180, easing: 'ease-in' });
    }
    /* Le bac et son panier sont déjà enregistrés (Sauvegarde.ranger) : ici, on montre seulement la suite. */
    function vider(i) {
      pieds[i].forEach((im) => { if (im) { im.style.transition = 'opacity .6s'; im.style.opacity = 0; plusTard(() => im.remove(), 650); } });
      pieds[i] = []; boit = -1; plusTard(() => dessinerHerbes(i, true), 1200);
      main.montrer(null); plusTard(() => decouvrir(() => zones[i].focus({ preventScroll: true })), 700);
    }
    function decouvrir(apres) {
      occupe = true;
      window.Decouvertes.montrer(e, 'potager', f.decouvertes.potager, () => {
        window.Sauvegarde.solder(f, 'potager'); jeu.enregistrer();
        occupe = false; bacActif = -1; outil = prochain(); afficher(); if (apres) apres();
      }, f.dues.potager);
    }

    function toucher(i, ev) {
      if (ignorer) { ignorer = false; return; }
      const quoi = etat(p.bacs[i]);
      if (occupe) { if (pousse) attend = i; return; }
      if (choix) fermerChoix();
      if (quoi === 'arroser' && i === boit) { if (combien('arroser') + combien('desherber') + combien('recolter') + combien('semer')) { bacActif = i; outil = 'arroser'; afficher(); return; } boit = -1; }
      if (quoi === 'preparer') { preparer(i); return; }
      if (!avoir(quoi)) return;
      outil = quoi; bacActif = i;
      if (quoi === 'semer') ouvrirChoix(i);
      else if (quoi === 'desherber') { desherber(i, ev.detail ? dansDecor(ev) : null); }
      else if (quoi === 'arroser') { afficher(); arroserTout(i); }
      else recolter(i, ev.detail ? dansDecor(ev) : null);
    }

    /* --- Filet d'eau --- */
    let W = 0, H = 0, trame = 0;
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; const r = Math.min(2, devicePixelRatio || 1); toile.width = W * r; toile.height = H * r / 2; });
    observateur.observe(decor);
    function boucle(t) {
      if (!vivant) return;
      trame = requestAnimationFrame(boucle);
      if (!pluie) return;
      const c = toile.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, toile.width, toile.height);
      if (t - pluie.t > 260) { pluie = null; return; }
      window.Atelier.eau(c, toile.width / (W || 1), W, H, pluie.x, pluie.y - .075 - .22, pluie.y - .012 - .22, grand ? .03 : .017);
    }

    p.bacs.forEach((b, i) => { if (b.plante) toutDessiner(i); dessinerHerbes(i); });
    trame = requestAnimationFrame(boucle);
    afficher();
    if (f.dues.potager) { occupe = true; plusTard(() => decouvrir(), 500); }      // jeu fermé avant la découverte : elle attendait
    e.quitter = () => { vivant = false; cancelAnimationFrame(trame); observateur.disconnect(); main.quitter(); };
    return e;
  }

  window.Potager = { ecran, resume, PLANTES, SEMIS };
})();
