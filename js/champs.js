/* Les champs : choisir un champ, y conduire son engin en gardant le doigt devant lui, puis ramasser les bottes de paille.
   La conduite est calculée dans js/conduite.js, les engins sont dessinés par js/engins3d.js.
   Le champ est un vrai plan de 24 × 16 mètres ; la caméra de outils/blender/jeu_champs.py donne la place de chaque point dans l'image. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const { calme, entre, borner, place } = window.Atelier;
  const IMG = 'images/champs/';

  /* --- Du sol à l'image, et retour. x : vers la droite, y : vers le fond, z : hauteur, en mètres. Valeurs de champs.json --- */
  const L = 24, P = 16, CAM = { x: -1, y: -20, z: 28, vise: 7, focale: 33 / 36 };
  /* Une vue : ce que voit une caméra. Les champs, la cour et le jardin ont la même ; l'enclos est vu d'un peu plus près (js/construire.js, js/chien.js). */
  function vue(CAM) {
    const N = Math.hypot(CAM.vise - CAM.y, CAM.z), AY = (CAM.vise - CAM.y) / N, AZ = CAM.z / N;   // direction visée
    return { CAM,
      image2(x, y, z = 0) {
        const vy = y - CAM.y, vz = CAM.z - z, d = vy * AY + vz * AZ;
        return { x: .5 + (x - CAM.x) / d * CAM.focale, y: .5 - (vy * AZ - vz * AY) / d * CAM.focale * 4 / 3, m: CAM.focale / d };   // m : largeur d'un mètre
      },
      sol(u, v) {
        const a = (u - .5) / CAM.focale, b = (.5 - v) * .75 / CAM.focale, dy = AY + b * AZ, dz = -AZ + b * AY, t = CAM.z / -dz;
        return { x: CAM.x + a * t, y: CAM.y + dy * t };
      } };
  }
  const { image2, sol } = vue(CAM), PRES = vue({ ...CAM, focale: 44 / 36 });

  /* Partie du décor redessinée : le champ et un petit bord. Même cadre dans preparer_champs.py. */
  const CADRE = [.17, .25, .71, .46], TOILE = [1300, 632];
  /* Case du sol : 50 cm. Une partie en cours est enregistrée case par case. */
  const NX = window.Sauvegarde.CASES[0], NY = window.Sauvegarde.CASES[1], ASSEZ = .82;   // au-delà, l'engin finit tout seul

  /* Place de l'engin autour du champ, en mètres : de quoi faire demi-tour des deux côtés. */
  const BORDS = { x0: -17.5, x1: 15.6, y0: -4.4, y1: 20.5 };

  /* Un tracteur ou une moissonneuse. taille : agrandi, pour mieux le voir ; axe : essieu qui ne tourne pas, dans le modèle ; vite, reculer : m/s. */
  const T = { modele: 'tracteur', taille: 1.35, axe: -.75, base: 2.1 * 1.35, braque: .70, vite: 3.9, reculer: 2, avant: 4.6, arriere: 2 };
  const M = { modele: 'moissonneuse', taille: 1.2, axe: .9, base: 3.05 * 1.2, braque: .75, vite: 3.3, reculer: 1.8, avant: 5.4, arriere: 4.2, moulinet: true };
  /* Un outil. Porté : il est tenu par le tracteur. Tiré (timon) : il roule derrière. large : élargi ; copies : décalage de chaque élément sur le côté ;
     arriere : du pont arrière du tracteur jusqu'au bout de l'outil ; recul : du pont arrière, ou du crochet, jusqu'au travail ; decale : milieu du travail sur le côté ; demi : moitié de la largeur travaillée. */
  const OUTILLAGE = {
    charrue: { modele: 'charrue', large: 1.8, copies: [0], recul: -2.63, decale: -.39, demi: 1.9, arriere: 4.8 },
    'grande-charrue': { modele: 'charrue', large: 1.8, copies: [1.15, -1.15], recul: -2.63, decale: -.39, demi: 3.4, arriere: 4.8 },
    semoir: { modele: 'semoir', large: 1.2, copies: [0], crochet: -1.2, attache: .61, timon: 1.35, recul: -1.62, decale: 0, demi: 2.45, arriere: 3.8 },
    citerne: { modele: 'citerne', large: 1, copies: [0], crochet: -1.3, attache: .74, timon: 2.7, recul: -4.66, decale: 0, demi: 3.2, arriere: 6.4 },
  };
  const engin = (tracteur, outil) => ({ ...tracteur, outil: OUTILLAGE[outil], attache: 0, timon: 0, ...(outil && OUTILLAGE[outil].timon && { attache: OUTILLAGE[outil].attache, timon: OUTILLAGE[outil].timon }) });
  const TRAVAUX = {
    labourer: { engin: engin(T, 'charrue'), avant: 'chaume', apres: 'laboure', haut: .15, dire: 'Laboure : retourne toute la terre avec la charrue.', fini: 'La terre est bien retournée !' },
    semer: { engin: engin(T, 'semoir'), avant: 'laboure', apres: 'seme', haut: .1, dire: 'Sème les grains de maïs dans tout le champ.', fini: 'Tous les grains sont semés !' },
    arroser: { engin: engin(T, 'citerne'), avant: 'seme', apres: 'mouille', haut: 0, dire: 'Arrose tout le champ pour faire pousser le maïs.', fini: 'Le maïs a bien bu !', pousse: ['mais-pousse', 'Le maïs sort de terre !'] },
    moissonner: { engin: { ...M, recul: 3.75, demi: 2.9 }, avant: 'ble', apres: 'chaume', cote: 'ble-cote', haut: 1, dire: 'Le blé est mûr. Moissonne tout le champ !', fini: 'Tout le blé est récolté !' },
  };
  /* Ce qui change selon la culture et la saison. */
  const VARIANTES = {
    'semer ble': { dire: 'Sème les grains de blé dans tout le champ.', pousse: ['pousse', 'Le blé sort de terre avec la pluie d’automne.'] },
    'arroser mais-pousse': { avant: 'mais-pousse', apres: 'mais-mouille', haut: .3, dire: 'Le maïs a soif. Arrose tout le champ.', pousse: ['mais-vert', 'Le maïs grandit, grandit !'] },
    'moissonner mais': { avant: 'mais-mur', cote: 'mais-cote', haut: 1.9, dire: 'Le maïs est mûr. Moissonne tout le champ !', fini: 'Tout le maïs est récolté !' },
  };
  const travail = (q, f) => {
    const t = TRAVAUX[q.etape] && { ...TRAVAUX[q.etape], ...VARIANTES[`${q.etape} ${q.etape === 'arroser' ? q.stade : q.culture}`] };
    if (t && f && q.etape === 'labourer' && window.Sauvegarde.a(f, 'grande-charrue')) t.engin = engin(T, 'grande-charrue');
    return t;
  };
  /* Hauteur des plantes sur chaque image, en mètres : hors de l'été, seul le champ est repris de l'image, pas l'herbe autour. */
  const HAUTEUR = { pousse: .4, vert: .9, ble: 1.1, 'ble-cote': 1.1, 'mais-pousse': .5, 'mais-mouille': .5, 'mais-vert': 2.1, 'mais-mur': 2.2, 'mais-cote': 2.2 };
  /* Les trois champs, comme sur la vue de la ferme, et les étapes de chaque culture dans l'ordre. */
  const NOMS = ['du haut', 'du milieu', 'du bas'];
  const ETAPES = { mais: [['labourer', 'charrue'], ['semer', 'semoir'], ['arroser', 'citerne'], ['moissonner', 'moissonneuse']], ble: [['labourer', 'charrue'], ['semer', 'semoir'], ['moissonner', 'moissonneuse'], ['ramasser', 'remorque']] };
  const BLEUS = ['charrue', 'semoir', 'citerne'];      // images/icones/<nom>-bleu.webp
  const CULTURES = { ble: 'Blé', mais: 'Maïs' };
  const VERBES = { labourer: 'Labourer', semer: 'Semer', arroser: 'Arroser', moissonner: 'Moissonner', ramasser: 'Ramasser la paille' };
  const COURTS = { ...VERBES, ramasser: 'Ramasser' };
  const AFAIRE = { labourer: 'à labourer', semer: 'à semer', arroser: 'à arroser', moissonner: 'à moissonner', ramasser: 'paille à ramasser' };
  const AVEC = { labourer: 'La charrue retourne la terre.', semer: 'Le semoir pose les grains dans la terre.', arroser: 'La citerne donne à boire aux plantes.', moissonner: 'La moissonneuse coupe et ramasse les grains.', ramasser: 'Pose les bottes sur la remorque.' };
  const FINIS = { labourer: 'labouré', semer: 'semé', arroser: 'arrosé', moissonner: 'moissonné' };
  const ENSUITE = { labourer: 'labourer', semer: 'semer', arroser: 'arroser', moissonner: 'moissonner', ramasser: 'ramasser la paille' };
  const ICI = { labourer: 'Labourer ici', semer: 'Semer ici', arroser: 'Arroser ici', moissonner: 'Moissonner ici', ramasser: 'Ramasser ici' };
  /* Nombre d'étapes déjà faites. */
  const faites = (q) => (q.etape !== 'attendre' ? ETAPES[q.culture].findIndex(([e]) => e === q.etape) : q.stade === 'chaume' ? 0 : q.culture === 'mais' ? 3 : 2);
  function repos(q, saison) {
    if (q.stade === 'chaume') return 'Ce champ se repose. On le labourera au printemps.';
    return q.culture === 'ble' ? 'Le blé pousse tranquillement. Il sera mûr en été.' : `Le maïs grandit tout seul. ${saison === 'printemps' ? 'Il aura soif en été.' : 'Il sera mûr en automne.'}`;
  }
  const AILLEURS = { printemps: 'Un champ entouré d’herbe fraîche, devant une rangée d’arbres.', ete: 'Un champ entouré d’herbe et de coquelicots, devant une rangée d’arbres.', automne: 'Un champ devant une rangée d’arbres dorés.' };
  const BOTTES = [[-7, 11.5], [1.5, 12.5], [8, 9], [7.5, 3.8]], REMORQUE = [-4.5, 3.2];

  /* Sous « Les champs », sur la vue de la ferme : un seul champ est nommé ; au-delà, on les compte. */
  function resume(p) {
    const L = p.parcelles.map((q, i) => [q, i]).filter(([q]) => q.etape !== 'attendre');
    if (!L.length) return 'Tout pousse tranquillement';
    const commence = L.find(([q, i]) => i === p.active && /[1-9a-f]/.test(q.fait)), [q, i] = commence || L[0];
    if (commence || L.length === 1) return q.etape === 'ramasser' ? 'De la paille à ramasser' : `Champ ${NOMS[i]} ${AFAIRE[q.etape]}`;
    return L.every(([x]) => x.etape === 'labourer' || x.etape === 'semer') ? `${L.length} champs à préparer` : `Du travail dans ${L.length} champs`;
  }

  const charger = (nom) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `${IMG}${nom}.webp`; });

  /* jeu : { ferme, retour, enregistrer, aller } */
  function ecran(jeu) {
    const f = jeu.ferme, p = f.champs;
    let vivant = true, occupe = true, trame = 0;
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);
    const attendre = (ms) => new Promise((r) => { plusTard(r, ms); });
    const q = () => p.parcelles[p.active], ete = f.saison === 'ete' || !AILLEURS[f.saison], libre = (i) => p.parcelles[i].etape !== 'attendre';

    /* Du dessous vers le dessus : sol travaillé, tiges vues de côté, sol à travailler. */
    const cadre = () => ({ style: place(CADRE), 'aria-hidden': 'true', width: TOILE[0], height: TOILE[1] });
    const dessous = h('canvas.couche', cadre()), mur = h('canvas.couche', cadre()), dessus = h('canvas.couche', cadre());
    const vehicules = h('canvas.couche.vehicules', { 'aria-hidden': 'true' }), objets = h('div.semis'), effets = h('canvas.couche.effets', { 'aria-hidden': 'true' });
    const zone = h('button.zone.terrain', { type: 'button', 'aria-label': 'Le champ. Flèche du haut pour avancer, du bas pour reculer, gauche et droite pour tourner.',
      onpointerdown: debut, onpointermove: suite, onpointerup: fin, onpointercancel: fin, onlostpointercapture: fin });
    const decor = h('div.decor', {}, image(`images/decors/4x3/champs${ete ? '' : '-' + f.saison}.webp`, AILLEURS[ete ? 'ete' : f.saison]), dessous, mur, dessus, zone, objets, vehicules, effets);
    const consigne = window.Atelier.consigne(), bandeau = h('div.bandeau'), versChamps = h('button.pastille.droite', { type: 'button', onclick: () => choix() }, icone('semoir'), 'Champs');
    const e = h('section.ecran.scene.atelier.aux-champs', {}, decor, h('header.haut', {}, jeu.retour, consigne, versChamps), bandeau);
    const main = window.Atelier.main(decor, f.avatar, .15);

    /* --- Le sol --- */
    const [dc, mc, tc] = [dessous, mur, dessus].map((c) => c.getContext('2d'));
    const pixel = (x, y, z) => { const i = image2(x, y, z); return [(i.x - CADRE[0]) / CADRE[2] * TOILE[0], (i.y - CADRE[1]) / CADRE[3] * TOILE[1]]; };
    function peindre(c, img, nom) {
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, ...TOILE);
      if (!img) return;
      c.save();
      if (!ete) {
        const z = HAUTEUR[nom] || .15, a = L / 2 + .1; c.beginPath();
        [[-a, -.15, 0], [-a, -.15, z], [-a, P + .1, z], [a, P + .1, z], [a, -.15, z], [a, -.15, 0]].forEach((o, i) => c[i ? 'lineTo' : 'moveTo'](...pixel(...o)));
        c.clip();
      }
      c.drawImage(img, 0, 0, ...TOILE); c.restore();
    }
    function trouer(c, coins, z) {
      c.globalCompositeOperation = 'destination-out'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath();
      coins.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](...pixel(x, y, z)));
      c.closePath(); c.fill(); c.stroke();
    }
    /* Le travail en cours, figé du départ jusqu'au dessin final : la parcelle change tout de suite, pas l'engin qu'on voit. { etape, t, E } */
    let course = null;
    /* Le blé a une hauteur : on enlève ses épis à un mètre du sol, et ses tiges au sol. Entre les deux, on voit le blé de côté. */
    function enlever(coins) {
      trouer(tc, coins, course.t.haut);
      if (course.etape === 'moissonner') trouer(mc, coins, 0);
    }
    let cases = new Uint8Array(NX * NY), nombre = 0;
    const centre = (i, j) => [-L / 2 + (i + .5) * L / NX, (j + .5) * P / NY];
    /* coins : quadrilatère convexe */
    function noter(coins) {
      const xs = coins.map((c) => c[0]), ys = coins.map((c) => c[1]), px = L / NX, py = P / NY;
      const i0 = Math.max(0, Math.floor((Math.min(...xs) + L / 2) / px)), i1 = Math.min(NX - 1, Math.floor((Math.max(...xs) + L / 2) / px));
      const j0 = Math.max(0, Math.floor(Math.min(...ys) / py)), j1 = Math.min(NY - 1, Math.floor(Math.max(...ys) / py));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        if (cases[j * NX + i]) continue;
        const [x, y] = centre(i, j); let plus = false, moins = false;
        coins.forEach(([ax, ay], n) => { const [bx, by] = coins[(n + 1) % 4], s = (bx - ax) * (y - ay) - (by - ay) * (x - ax); if (s > 1e-9) plus = true; else if (s < -1e-9) moins = true; });
        if (!(plus && moins)) { cases[j * NX + i] = 1; nombre++; }
      }
    }
    const rectangle = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

    /* Les trois champs se choisissent sans attendre les engins. Celui du champ choisi arrive pendant ce temps ; '' : là, 'vient', ou 'manque' (à redemander). */
    let venue = '';
    function amener() {
      const L = (window.Suite && window.Suite.CHAMPS[q().etape]) || [], moi = q(); if (!window.Suite || window.Suite.prets(L)) { venue = ''; return; }
      venue = 'vient';
      window.Suite.charger(L).then(() => '', () => 'manque').then((v) => { if (!vivant || moi !== q()) return; venue = v; refaire = 3; afficher(); if (v && !panneau) redemander(); });
    }
    function redemander() {
      const texte = 'L’engin n’est pas encore arrivé. Vérifie la connexion, puis recommence.';
      ouvrir('Il manque quelque chose', texte, h('p.question', {}, texte), [bouton('Autre champ', 'terre', choix, '.doux'), bouton('Recommencer', 'retourner', () => { fermer(); amener(); afficher(); }, '.premier')], ferme());
    }
    /* Charge et dessine la parcelle active. L'engin attend au bord, ou là où l'enfant l'avait laissé. */
    async function preparer() {
      const moi = q(), t = travail(moi, f), seul = moi.etape === 'attendre' ? moi.stade : 'chaume';
      occupe = true; arreter(); fumee.length = 0; m3 = null; course = null; objets.replaceChildren(); remorque = null; refaire = 3; amener(); afficher();
      const [apres, avant, cote] = await Promise.all(t ? [charger(t.apres), charger(t.avant), t.cote ? charger(t.cote) : null] : [charger(seul)]);
      if (!vivant || moi !== q()) return false;
      for (const c of [dessous, mur, dessus]) { c.style.transition = 'none'; c.style.opacity = 1; }
      peindre(dc, apres, t ? t.apres : seul); peindre(tc, avant, t && t.avant); peindre(mc, cote, t && t.cote);
      if (!calme()) for (const c of [dessous, mur, dessus]) c.animate([{ opacity: 0 }, { opacity: 1 }], 350);
      occupe = false; compris = false; arriere = false;
      if (!t) { if (moi.etape === 'ramasser') poserBottes(); afficher(); return true; }
      course = { etape: moi.etape, t, E: t.engin };
      cases = window.Sauvegarde.deplier(moi.fait); nombre = cases.reduce((a, b) => a + b, 0);
      const px = L / NX / 2 + .04, py = P / NY / 2 + .04;
      cases.forEach((v, n) => { if (v) { const [x, y] = centre(n % NX, Math.floor(n / NX)); enlever(rectangle(x - px, y - py, x + px, y + py)); } });
      const [x, y, a] = moi.ou && nombre ? moi.ou : [-15.2, 2.2, 0];
      m3 = C.nouveau(borner(x, BORDS.x0, BORDS.x1), borner(y, BORDS.y0, BORDS.y1), a); dernier = null; leve = 1; refaire = 3;
      afficher();
      return true;
    }

    /* --- L'engin --- */
    const C = window.Conduite, G = window.Engins3D, moteur3d = G.creer(vehicules, CAM), fleches = new Set();
    let refaire = 3, m3 = null, cible = null, doigt = null, dernier = null, depuis = 0, leve = 1, arriere = false, arrive = false, compris = false, temps = 0, secours = null;
    /* Les deux bouts du travail au sol. */
    function bout(E) {
      const o = E.outil || E, a = o.timon ? m3.b : m3.a, c = Math.cos(a), s = Math.sin(a), ax = m3.x - (o.timon ? Math.cos(m3.a) * o.attache : 0), ay = m3.y - (o.timon ? Math.sin(m3.a) * o.attache : 0), y = o.decale || 0;
      const p1 = (k) => [ax + c * o.recul - s * (y + k), ay + s * o.recul + c * (y + k)];
      return [p1(o.demi), p1(-o.demi)];
    }
    const longueur = (E) => (arriere ? (E.outil ? E.outil.arriere : E.arriere) : E.avant);
    function avancer(dt) {
      const E = course.E; let gaz = 0, tour = 0;
      if (peutConduire() && fleches.size) {
        tour = (fleches.has('ArrowRight') ? .8 : 0) - (fleches.has('ArrowLeft') ? .8 : 0);
        gaz = fleches.has('ArrowDown') ? -1 : fleches.has('ArrowUp') ? 1 : 0;
      } else if (peutConduire() && cible) {
        /* Le doigt est rejoint : l'engin attend qu'il s'éloigne. */
        const reste = Math.hypot(cible.x - m3.x, cible.y - m3.y) - (arriere ? longueur(E) - 1.5 : 1);
        arrive = arrive ? reste < 1.1 : reste < .5;
        if (!arrive) { gaz = arriere ? -1 : 1; tour = C.versLePoint(m3, E, cible.x, cible.y, arriere); }
      }
      const [g, d] = bout(E), mx = (g[0] + d[0]) / 2, my = (g[1] + d[1]) / 2, dedans = Math.abs(mx) < L / 2 + .9 && my > -(E.outil || E).demi - .5 && my < P + 1;
      /* L'outil descend dans le champ, et se relève au bout du rang ou en marche arrière. */
      const but = dedans && !arriere ? 0 : 1; leve += borner(but - leve, -1.9 * dt, 1.5 * dt);
      C.avancer(m3, E, { volant: gaz ? C.redresser(m3, tour, arriere) : tour, gaz }, dt, BORDS, leve < .5 ? .88 : 1);
      window.Sons.tenir('moteur', .10 + .22 * Math.abs(m3.v) / E.vite, .78 + .5 * Math.abs(m3.v) / E.vite);
      if (occupe || leve > .35 || m3.v < .05) { dernier = null; return; }
      const [g2, d2] = bout(E), coins = [g, d, d2, g2];
      if (dernier) { enlever(coins); noter(coins); }
      dernier = true; projeter(g2, d2);
      depuis += dt;
      if (depuis > 1) { depuis = 0; ranger(); }
      if (nombre >= NX * NY * ASSEZ) terminer();
    }
    /* Toutes les pièces, à leur place : caisse qui balance, roues qui tournent et braquent, outil qui se lève. */
    function dessinerEngin(dt) {
      const plat = !moteur3d || moteur3d.perdu;      // sans carte graphique : un dessin simple, mais on voit toujours ce que l'on conduit
      if (plat && !secours) { secours = h('canvas.couche.vehicules', { 'aria-hidden': 'true', width: vehicules.width, height: vehicules.height }); vehicules.after(secours); }
      if (secours) secours.style.display = plat ? '' : 'none';
      const bleu = window.Sauvegarde.a(f, 'tracteur-bleu');
      if (plat) { G.croquis(secours, image2, m3 && course ? { m: m3, E: course.E, leve, bleu } : null); return; }
      const la = window.EnginsDonnees || {};
      if (!m3 || !course || !la[course.E.modele] || (course.E.outil && !la[course.E.outil.modele])) { moteur3d.dessiner([]); return; }
      temps += dt;
      const E = course.E, D = window.EnginsDonnees, { suite: S3, bouger, grandir, tx, ty, tz } = G, liste = [], allure = Math.abs(m3.v) / E.vite, vif = calme() ? 0 : 1;
      const cahot = vif * allure * .010, base = S3(bouger(m3.x, m3.y), tz(m3.a), grandir(E.taille));
      const caisse = S3(base, bouger(0, 0, vif * .004 * Math.sin(temps * 47) + cahot * Math.sin(temps * 11)), ty(-borner(m3.elan, -3, 3) * .008 + cahot * .5 * Math.sin(temps * 7.3)), tx(cahot * Math.sin(temps * 8.7) - m3.v * Math.tan(m3.d) * .008), bouger(-E.axe, 0));
      const roues = (modele, repere, large, taille, cote = 0) => D[modele].roues.map((r) => { const devant = E.modele === modele && Math.abs(r.p[0] - E.axe) > 1; return { engin: modele, piece: r.m, bleu: bleu && modele === 'tracteur', M: S3(repere, bouger(r.p[0], r.p[1] * large + cote, r.p[2]), tz(devant ? (E.moulinet ? -m3.d : m3.d) : 0), ty(m3.route / (r.r * taille))) }; });
      liste.push({ engin: E.modele, piece: 'corps', M: caisse, bleu: bleu && E.modele === 'tracteur' }, ...roues(E.modele, S3(base, bouger(-E.axe, 0)), 1, E.taille));
      if (E.moulinet) liste.push({ engin: E.modele, piece: 'rabatteur', M: S3(caisse, bouger(3.86, 0, .98), ty(moulin)) });
      const o = E.outil;
      if (o) for (const cote of o.copies) {
        const repere = o.timon ? S3(bouger(m3.x - Math.cos(m3.a) * o.attache, m3.y - Math.sin(m3.a) * o.attache), tz(m3.b), grandir(E.taille), bouger(-o.crochet, 0))
          : S3(base, bouger(-E.axe - 1.2, 0, .6), ty(leve * .17), bouger(1.2, 0, -.6 + leve * .10));
        liste.push({ engin: o.modele, piece: 'corps', M: S3(repere, bouger(0, cote), grandir(1, o.large, 1)) }, ...roues(o.modele, repere, o.large, E.taille, cote));
      }
      moulin += dt * (leve < .5 ? 3.2 + m3.v * .8 : .6 * allure);
      moteur3d.dessiner(liste);
    }
    let moulin = 0;
    const deux = (v) => Math.round(v * 100) / 100;
    const ranger = () => { const x = q(); x.fait = window.Sauvegarde.plier(cases); if (m3) x.ou = [deux(m3.x), deux(m3.y), deux(m3.a)]; jeu.enregistrer(); };

    /* --- Conduite ---
       L'engin roule tant que le doigt reste posé, et s'arrête dès qu'il se lève. « Avancer » et « Reculer » choisissent le sens. */
    const auSol = (ev) => { const c = decor.getBoundingClientRect(); return [(ev.clientX - c.left) / c.width, (ev.clientY - c.top) / c.height]; };
    let panneau = null;
    const peutConduire = () => !occupe && !panneau && !venue && Boolean(m3) && Boolean(course);
    function arreter() { cible = null; doigt = null; arrive = false; fleches.clear(); }
    const sens = [['Avant', 'avancer', false], ['Arrière', 'reculer', true]].map(([nom, ic, recule]) => h('button.pastille.sens', { type: 'button', 'aria-pressed': 'false', onclick: () => changerSens(recule) }, trace(ic), nom));
    const poste = h('div.poste', { role: 'group', 'aria-label': 'Sens de la marche' }, sens); e.append(poste);
    /* Changer de sens en roulant : l'engin freine, puis attend une nouvelle pression. */
    function changerSens(recule) { if (!peutConduire()) return; arreter(); if (arriere !== recule) { arriere = recule; afficher(); } zone.focus({ preventScroll: true }); }
    function viser(ev) { const [u, v] = auSol(ev), s = sol(u, Math.max(.12, v)); cible = { x: borner(s.x, BORDS.x0, BORDS.x1), y: borner(s.y, BORDS.y0, BORDS.y1) }; }
    function debut(ev) {
      if (!peutConduire() || doigt !== null || ev.button) return;
      doigt = ev.pointerId; fleches.clear(); viser(ev); parti();
      try { zone.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ }
    }
    function suite(ev) { if (ev.pointerId === doigt) viser(ev); }
    function fin(ev) { if (ev.pointerId !== doigt) return; arreter(); if (peutConduire()) ranger(); }
    const appui = (ev) => {
      if (!ev.key.startsWith('Arrow') || !peutConduire() || ev.target.closest('dialog, input')) return;
      ev.preventDefault(); cible = null; doigt = null; fleches.add(ev.key);
      const recule = ev.key === 'ArrowDown' ? true : ev.key === 'ArrowUp' ? false : arriere;
      if (recule !== arriere) { arriere = recule; afficher(); }
      parti();
    };
    const relache = (ev) => { if (fleches.delete(ev.key) && !fleches.size && peutConduire()) ranger(); };
    const partir = () => { if (doigt !== null || fleches.size) { arreter(); if (peutConduire()) ranger(); } };
    const cacher = () => { if (document.hidden) partir(); };
    document.addEventListener('keydown', appui); document.addEventListener('keyup', relache); window.addEventListener('blur', partir); document.addEventListener('visibilitychange', cacher);
    function parti() { if (!compris) { compris = true; afficher(); } }

    /* --- Fin d'un travail --- */
    async function terminer() {
      const i = p.active, moi = q(), { t } = course;
      /* Les commandes d'abord : plus rien ne bouge l'engin. Puis l'étape suivante, le gain et la découverte, dans une seule sauvegarde. */
      occupe = true; arreter(); main.montrer(null);
      window.Sauvegarde.finirTravail(f, i); jeu.enregistrer(); afficher(); consigne.dire(t.fini);
      for (const c of [dessus, mur]) { c.style.transition = 'opacity .7s'; c.style.opacity = 0; }
      await attendre(800);
      if (t.pousse) {
        const [nom, phrase] = t.pousse, img = await charger(nom); if (!vivant) return;
        m3 = null; consigne.dire(phrase);
        peindre(tc, img, nom); dessus.style.transition = `opacity ${calme() ? 0 : .9}s`; void dessus.offsetWidth; dessus.style.opacity = 1;
        await attendre(1000); peindre(dc, img, nom); dessus.style.transition = 'none'; dessus.style.opacity = 0; await attendre(1400);
      } else await attendre(900);
      await preparer(); if (vivant) apresTout(i, moi.etape);
    }
    /* La découverte due, une seule fois, puis ce que l'on peut faire maintenant. */
    function apresTout(i, etape) {
      const suite = () => (etape === 'ramasser' ? rangerPaille(i) : etape ? bilan(i, etape) : choix());
      if (!f.dues.champs) { suite(); return; }
      panneau = true;
      window.Decouvertes.montrer(e, 'champs', f.decouvertes.champs, () => { panneau = null; window.Sauvegarde.solder(f, 'champs'); jeu.enregistrer(); suite(); }, f.dues.champs);
    }

    /* --- Les bottes de paille --- */
    let remorque = null, portees = new Set();
    function vignette(nom, x, y, cote, z) {
      const im = image(`${IMG}${nom}.webp`), i = image2(x, y, z), l = cote * i.m;
      Object.assign(im.style, { left: (i.x - l / 2) * 100 + '%', top: (i.y - l * 2 / 3) * 100 + '%', width: l * 100 + '%', zIndex: Math.round(i.y * 1000) });
      return im;
    }
    const chargees = () => (course || q().etape !== 'ramasser' ? BOTTES.length : q().bottes.filter((b) => !b).length);
    function poserBottes() {
      const i = p.active; portees = new Set(); objets.replaceChildren();
      const montrerRemorque = (n) => { const im = vignette(`remorque-${n}`, ...REMORQUE, 9.6 * 1.25, 1.25); if (remorque) remorque.replaceWith(im); else objets.append(im); remorque = im; };
      montrerRemorque(chargees());
      BOTTES.forEach(([x, y], n) => {
        if (!q().bottes[n]) return;
        const im = vignette(`botte-${n % 2}`, x, y, 2.6 * 1.25, .875), c = image2(x, y, .9), l = 2.6 * c.m;
        const tenue = { src: `${IMG}botte-0.webp`, l: 2.6 * 1.25 * c.m, ax: .5, ay: .3 };
        /* La botte reste dans le champ, pour la sauvegarde, jusqu'à ce qu'elle soit posée sur la remorque. */
        const prendre = () => { portees.add(n); b.classList.add('prise'); main.montrer(null); };
        /* Du doigt levé, ou de la botte, jusqu'à la remorque : aucun lâcher n'est raté. */
        const porter = (duree) => {
          const k = chargees() + [...portees].indexOf(n), z = image2(REMORQUE[0] + (-2.25 + k * 1.5 - .5) * 1.25, REMORQUE[1], 3);
          return [{ x: z.x, y: z.y - .06, pose: 'ouverte', objet: tenue, duree }, { x: z.x, y: z.y, duree: 220, fait: () => {
            portees.delete(n); b.remove(); const avant = chargees(), gain = window.Sauvegarde.chargerBotte(f, i, n); jeu.enregistrer(); montrerRemorque(avant + 1); window.Sons.jouer('poser');
            if (gain) { occupe = true; consigne.dire('La paille est rangée !'); plusTard(() => preparer().then(() => { if (vivant) apresTout(i, 'ramasser'); }), 1500); }
          } }, { x: z.x + .05, y: z.y - .05, objet: null, duree: 260, fait: () => { if (!occupe) afficher(); } }];
        };
        const seule = () => { prendre(); main.faire([{ x: c.x, y: c.y - .02, pose: 'ouverte', objet: null, duree: 450, fait: () => im.remove() }, ...porter(750)]); };
        let tient = null;
        const suivreDoigt = (ev) => { const [a, d] = auSol(ev); main.suivre({ x: a, y: d - .02, pose: 'ouverte', objet: tenue }); };
        const poser = (ev) => { if (tient === null || ev.pointerId !== tient) return; tient = null; main.lacher(porter(450)); };
        const b = h('button.zone.botte', { type: 'button', 'aria-label': `Botte de paille ${n + 1}`, style: { ...place([c.x - l * .65, c.y - l * .8, l * 1.3, l * 1.65]), zIndex: 900 },
          onpointerdown: (ev) => {
            if (occupe || panneau || portees.has(n) || !ev.isPrimary || ev.button) return;
            if (main.occupee) { seule(); return; }      // la main porte déjà une botte : celle-ci suivra
            tient = ev.pointerId; prendre(); im.remove(); suivreDoigt(ev);
            try { b.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ }
          },
          onpointermove: (ev) => { if (ev.pointerId === tient) suivreDoigt(ev); }, onpointerup: poser, onpointercancel: poser, onlostpointercapture: poser,
          onclick: (ev) => { if (!ev.detail && !occupe && !panneau && !portees.has(n)) seule(); } });
        objets.append(im, b);
      });
    }

    /* --- Panneaux : choisir un champ, voir son travail, puis ce que l'on a fait --- */
    function ouvrir(titre, texte, corps, boutons, dessin) {
      fermer(); arreter(); if (m3 && course && nombre && !occupe) ranger();
      panneau = h('div.voile', {}, h('div.decouverte.large', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, h('header', {}, dessin || null, h('h2', {}, titre), ecouter(texte, 'la phrase')), corps, boutons.some(Boolean) ? h('div.rangee.fin', {}, boutons) : null));
      e.append(panneau); afficher(); (panneau.querySelector('.premier') || panneau.querySelector('.bouton')).focus({ preventScroll: true });
    }
    function fermer() { if (!panneau) return; window.Voix.arreter(); if (panneau.remove) panneau.remove(); panneau = null; }
    const ferme = () => h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'La ferme');
    /* Où se trouve le champ : en haut, au milieu ou en bas. */
    const position = (i) => h('span.position', { 'aria-hidden': 'true' }, [0, 1, 2].map((n) => h('i' + (n === i ? '.ici' : ''))));
    /* L'engin du champ, avec la couleur du tracteur de l'enfant ; une pousse quand la terre travaille toute seule. */
    const materiel = (x) => { if (x.etape === 'attendre') { const t = trace('pousse'); t.classList.add('en-pousse'); return t; } const n = ETAPES[x.culture].find(([k]) => k === x.etape)[1]; return BLEUS.includes(n) && window.Sauvegarde.a(f, 'tracteur-bleu') ? image(`images/icones/${n}-bleu.webp`) : icone(n); };
    const etat = (x) => (x.etape === 'attendre' ? (x.stade === 'chaume' ? 'se repose' : 'pousse') : AFAIRE[x.etape]);
    function choix() {
      const n = p.parcelles.filter((x) => x.etape !== 'attendre').length;
      const texte = n ? 'Dans quel champ veux-tu travailler ?' : 'Tout pousse tranquillement. Quand tu veux, passe à la saison suivante.';
      const carte = (x, i) => h('button.champ-carte' + (i === p.active && libre(i) ? '.premier' : ''), { type: 'button', 'aria-label': `Champ ${NOMS[i]}, ${CULTURES[x.culture]}, ${etat(x)}`, onclick: () => fiche(i) },
        h('b', {}, `Champ ${NOMS[i]}`), h('small' + (libre(i) ? '.travail' : ''), {}, etat(x)), materiel(x), h('span', {}, CULTURES[x.culture]), position(i));
      ouvrir('Les champs', texte, [h('p.question', {}, texte), h('div.trois-champs', {}, p.parcelles.map(carte))], [n ? null : bouton('Les saisons', 'soleil', () => jeu.aller('saisons'))], ferme());
    }
    function etapes(x) {
      const n = faites(x);
      return h('div.etapes', { 'aria-hidden': 'true' }, ETAPES[x.culture].map(([k, ic], i) => h('span.etape' + (i < n ? '.faite' : i === n && x.etape !== 'attendre' ? '.encours' : ''), {}, icone(ic), h('small', {}, COURTS[k]), i < n ? h('i', {}, trace('ok')) : null)));
    }
    function fiche(i) {
      const x = p.parcelles[i], change = p.active !== i, attend = x.etape === 'attendre', reprend = Boolean(x.fait) && x.fait.replace(/0/g, '') !== '';
      if (change) { if (m3 && course && !occupe) ranger(); fermer(); p.active = i; jeu.enregistrer(); preparer(); }
      const titre = `Champ ${NOMS[i]} · ${CULTURES[x.culture]}`, texte = attend ? repos(x, f.saison) : `${VERBES[x.etape]}${reprend ? ' : continue là où tu t’es arrêté.' : `. ${AVEC[x.etape]}`}`;
      ouvrir(titre, texte, h('div.fiche', {}, h('div.dessin', {}, materiel(x)), h('div', {}, h('p.question', {}, texte), etapes(x))),
        [bouton('Autre champ', 'terre', choix, '.doux'), bouton(attend ? 'Regarder' : x.etape === 'ramasser' ? 'C’est parti' : 'Conduire', attend ? 'loupe' : 'jouer', travailler, '.premier')], position(i));
    }
    function travailler() { fermer(); if (venue === 'manque') { redemander(); return; } afficher(); zone.focus({ preventScroll: true }); }
    /* Ce qui vient d'être fait, et la suite. */
    /* La paille est ramassée : l'enfant choisit où la ranger. On retrouve ses bottes là-bas. */
    function rangerPaille(i) {
      window.Atelier.choix(e, 'Où veux-tu ranger la paille ?', [{ id: 'poulailler', nom: 'Au poulailler', icone: 'poule', texte: 'Pour les nids des poules.' }, { id: 'etable', nom: 'À l’étable', icone: 'vache', texte: 'Pour le lit de la vache.' }],
        (id) => { window.Sauvegarde.choisir(f, 'paille', id); jeu.enregistrer(); bilan(i, 'ramasser', id); });
    }
    function bilan(i, etape, paille = f.choix.paille) {
      const x = p.parcelles[i], suite = x.etape !== 'attendre', ailleurs = p.parcelles.some((y, n) => n !== i && y.etape !== 'attendre');
      const titre = etape === 'ramasser' ? `La paille est rangée ${paille === 'etable' ? 'à l’étable' : 'au poulailler'} !` : `Champ ${NOMS[i]} ${FINIS[etape]} !`, texte = suite ? `Maintenant, tu peux ${ENSUITE[x.etape]} dans ce champ.${['semer', 'arroser', 'ramasser'].includes(x.etape) ? ' Le panier viendra à la fin.' : ''}` : repos(x, f.saison);
      ouvrir(titre, `${titre} ${texte}`, h('div.fiche', {}, h('div.dessin', {}, materiel(x)), h('div', {}, h('p.question', {}, texte), etapes(x))),
        [ferme(), ailleurs || !suite ? bouton('Autre champ', 'terre', choix, suite ? '.doux' : '.premier') : null, suite ? bouton(ICI[x.etape], 'jouer', travailler, '.premier') : null], position(i));
    }

    /* --- Écran --- */
    function exemple() {
      if (occupe || panneau || q().etape !== 'ramasser') return null;
      const i = q().bottes.findIndex((v, n) => v && !portees.has(n)); if (i < 0) return null;
      const a = image2(...BOTTES[i], .9), z = image2(...REMORQUE, 3);
      return [{ x: a.x, y: a.y, pose: 'ouverte', objet: null, duree: 400 }, { x: z.x, y: z.y, duree: 1100 }];
    }
    const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
    function afficher() {
      const x = q(), t = travail(x, f), roule = peutConduire();
      bandeau.replaceChildren(position(p.active), h('span', {}, h('b', {}, `Champ ${NOMS[p.active]} · ${CULTURES[x.culture]}`), h('small', {}, course ? VERBES[course.etape] : x.etape === 'attendre' ? etat(x) : VERBES[x.etape])));
      zone.classList.toggle('actif', roule); zone.tabIndex = roule ? 0 : -1;
      poste.hidden = !course || Boolean(panneau); sens.forEach((b, i) => { b.setAttribute('aria-pressed', String(arriere === Boolean(i))); });
      if (occupe) return;
      const engin1 = t && t.engin.modele === 'moissonneuse' ? 'la moissonneuse' : 'le tracteur';
      consigne.dire(x.etape === 'attendre' ? repos(x, f.saison) : venue ? `On prépare ${engin1}…` : !t ? 'Attrape les bottes et pose-les sur la remorque.' : arriere && !place2 ? 'Avance d’abord : il n’y a pas de place derrière.' : arriere || !compris ? `Garde ${souris ? 'le clic' : 'le doigt'} ${arriere ? `derrière ${engin1}` : `devant ${engin1}`}.` : t.dire);
      main.montrer(exemple());
    }

    /* --- Poussière, graines, eau et brins de paille --- */
    const fumee = [], GENRE = { labourer: ['120,84,58', .6, 2.4], semer: ['226,180,84', .8, 1.6], arroser: ['205,232,246', 1.25, 2.6], moissonner: ['232,196,112', 1.6, 2.2] };
    function projeter(g, d) {
      if (calme()) return;
      const [couleur, z, t] = GENRE[course.etape], paille = course.etape === 'moissonner', eau = course.etape === 'arroser', c = Math.cos(m3.a), s = Math.sin(m3.a);
      for (let i = eau ? 7 : 2; i--;) {
        const k = Math.random(), x = paille ? m3.x - c * 5 + entre(-.9, .9) : g[0] + (d[0] - g[0]) * k, y = paille ? m3.y - s * 5 + entre(-.9, .9) : g[1] + (d[1] - g[1]) * k;
        fumee.push({ x, y, z: z * entre(.6, 1), vz: eau ? -.4 : entre(.2, 1.4), t: entre(.7, 1.1), r: t, c: couleur });
      }
      if (fumee.length > 160) fumee.splice(0, fumee.length - 160);
    }
    let W = 0, H = 0, propre = true;
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; effets.width = W; effets.height = H; const r = Math.min(1.5, (devicePixelRatio || 1) * (W < 1000 ? 1 : .8)); for (const v of [vehicules, secours]) if (v) { v.width = W * r; v.height = H * r; } refaire = 3; });
    observateur.observe(decor);
    /* Le repère au sol montre où poser le doigt : devant l'engin pour avancer, derrière pour reculer. */
    function chevrons(c, t) {
      const E = course.E, a = (arriere && E.outil && E.outil.timon ? m3.b : m3.a) + (arriere ? Math.PI : 0), cs = Math.cos(a), sn = Math.sin(a), roule = Math.abs(m3.v) > .3;
      const pt = (u, v) => { const i = image2(m3.x + cs * u - sn * v, m3.y + sn * u + cs * v); return [i.x * W, i.y * H]; };
      const libre = window.Atelier.repere(c, W, H, pt, longueur(E) + .9, t, { large: 1.25, pas: 1.35, pale: roule ? .45 : 1 }) || !arriere;
      if (libre !== place2) { place2 = libre; afficher(); }
    }
    let place2 = true, montrerFleches = f.aide !== 'expert', oubli = 0;
    const cesser = window.Atelier.aider(() => { montrerFleches = true; clearTimeout(oubli); if (f.aide === 'expert') oubli = plusTard(() => { montrerFleches = false; }, 6000); });
    function dessinerEffets(dt, t) {
      const fleche = montrerFleches && peutConduire();
      if (!fumee.length && propre && !fleche) return;
      const c = effets.getContext('2d'); c.clearRect(0, 0, W, H); propre = !fumee.length && !fleche;
      if (fleche) chevrons(c, t);
      for (let n = fumee.length; n--;) {
        const o = fumee[n]; o.vz -= 5 * dt; o.z += o.vz * dt; o.t -= dt * 1.6;
        if (o.t <= 0 || o.z < 0) { fumee.splice(n, 1); continue; }
        const i = image2(o.x, o.y, o.z); c.fillStyle = `rgba(${o.c},${Math.min(.85, o.t * 1.6)})`; c.beginPath(); c.arc(i.x * W, i.y * H, Math.max(1, o.r * W / 1000), 0, 7); c.fill();
      }
    }
    /* Derrière un panneau, rien ne bouge : l'image est dessinée, puis laissée tranquille. refaire : images encore à dessiner après un changement. */
    let avant = 0;
    function boucle(t) {
      e.classList.toggle('roule', Boolean(cible || fleches.size));      // petit écran : les boutons s'effacent
      if (!vivant) return;
      trame = requestAnimationFrame(boucle);
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t;
      if (panneau && !fumee.length) { if (!refaire) return; if (!moteur3d || moteur3d.perdu || moteur3d.pret) refaire--; } else refaire = 3;
      if (m3 && course && dt) avancer(dt);
      dessinerEngin(dt);
      dessinerEffets(dt, t / 1000);
    }

    trame = requestAnimationFrame(boucle);
    if (q().etape === 'attendre') p.active = Math.max(0, p.parcelles.findIndex((x) => x.etape !== 'attendre'));
    preparer(); apresTout();
    e.quitter = () => {
      if (m3 && course && nombre && !occupe) ranger();
      vivant = false; if (moteur3d) moteur3d.fermer(); cancelAnimationFrame(trame); observateur.disconnect(); main.quitter(); cesser();
      document.removeEventListener('keydown', appui); document.removeEventListener('keyup', relache); window.removeEventListener('blur', partir); document.removeEventListener('visibilitychange', cacher);
    };
    return e;
  }

  window.Champs = { ecran, resume, TRAVAUX, image2, sol, CAM, PRES, BOTTES, BORDS };
})();
