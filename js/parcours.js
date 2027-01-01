/* Moteur commun des nouveaux lieux (js/lieux.js) et des soins aux nouveaux animaux (js/amis.js).
   Chaque lieu est une liste de travaux, et chaque travail une suite d'étapes. L'enfant prend l'objet, s'en sert, et le résultat reste visible.

   definir(id, {
     nom, icone, alt, scene(f) : nom du décor et du dossier d'images, decor(f) : nom d'un autre fond, par exemple en hiver, libre : on peut recommencer tout de suite (sinon l'animal se repose),
     ferme(f) : phrase si le lieu est fermé en cette saison,
     reposer : 'gauche' si le bouton « Reposer » cacherait une cible à droite,
     choix(f) : recettes proposées [{ id, nom, icone, texte, besoin, gain, paniers, cle, refus }], ou rien,
     travaux(f, choix) : [{ id, nom, icone, avant : travail à finir d'abord, trop : phrase si c'est trop tôt, fini : phrase, etapes }],
     objets(f) : { id: { nom, piece | serie: [pièces], reserve, tenu, ici, l } },
     cibles(f) : { id: { nom, piece, bord, pt, r } },
     ajouts(f, choix) : { nom: { src, x, y, l, k } }, des images qui ne viennent pas du dossier du lieu (légumes de la réserve) ; k : hauteur / largeur,
     voir(v, f) : noms des images visibles ; derriere : images placées sous les animaux, animaux(f) : [...], fin(f, vrai) : phrase de la fin })

   Étape : { id, type, objet, cibles, n, vers, geste, prendre, dire, vider, grain, son, frais }
     poser    : l'objet reste sur la cible (paille, foin, sac vidé)      outil   : l'objet sert, puis reste en main (arrosoir, clé)
     porter   : l'outil ramasse chaque cible, puis se vide dans « vers » cueillir : la main prend chaque cible et la range dans « vers » (ou places[i])
     toucher  : la main seule, n fois au même endroit                    tourner : une manivelle, n tours
     frotter  : on passe l'outil partout                                 glisser : on pousse une image jusqu'à sa place
     puise { outil, contenu, dans, angle, sortie } : avant de verser, la pelle ou la louche plonge dans « dans » et en ressort pleine ; voir.puise(id) compte ce qui est déjà pris.
     geste 'biberon' : le bout de l'objet va à la bouche. jouet { piece, x } : l'image touchée roule jusqu'à x, et l'animal la renvoie.
     attendre : le temps passe, avec un bouton « Voir la suite » ; la saison du jeu ne change pas
   Positions en fraction du décor 4:3. Images et repères : js/lieux-morceaux.js. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, { calme, entre, borner, place } = A;
  const { articuler, doux } = window.Marionnettes;
  const DEFS = {}, IMG = 'images/lieux/';
  const definir = (id, def) => { DEFS[id] = { id, ...def }; };
  const valeur = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
  const TOUR = 8;      // une manivelle enregistre chaque huitième de tour

  const taille = (e) => (e.type === 'tourner' ? e.n * TOUR : e.type === 'frotter' || e.type === 'glisser' || e.type === 'attendre' ? 1 : e.n || e.cibles.length);
  const lire = (p, e) => (p.e[e.id] || '').padEnd(taille(e), '0').slice(0, taille(e));
  const compte = (s) => { let n = 0; for (const c of s) if (c === '1') n++; return n; };
  const cocher = (s, i) => s.slice(0, i) + '1' + s.slice(i + 1);
  const faite = (p, e) => !lire(p, e).includes('0');
  const travailFait = (p, t) => t.etapes.every((e) => faite(p, e));
  const fond = (def, f) => `images/decors/4x3/${(def.decor && def.decor(f)) || def.scene(f)}.webp`;
  /* Recette en cours, ou la seule qui existe. */
  function recette(def, f) {
    const p = f.lieux[def.id], L = def.choix ? def.choix(f) : null;
    return L ? L.find((c) => c.id === p.choix) || null : { id: 'soin', gain: valeur(def.gain, f), paniers: def.paniers, cle: valeur(def.cle, f) };
  }

  function resume(id, f) {
    const def = DEFS[id], p = f.lieux[id];
    if (def.ferme && def.ferme(f)) return valeur(def.dort, f) || 'Fermé en cette saison';
    if (!def.libre && S.attente(f, id)) return valeur(def.repos, f) || 'Tout est fait';
    if (!p.fini && Object.values(p.e).some((s) => s.includes('1'))) return 'À continuer';
    if (Object.hasOwn(f.dues, id)) return 'Une découverte t’attend';
    return valeur(def.invite, f);
  }

  /* jeu : { ferme, retour, avecNoms, enregistrer, rejouer, aller } */
  function ecran(id, jeu) {
    const def = DEFS[id], f = jeu.ferme;
    if (!Object.hasOwn(f.dues, id)) S.reveiller(f, id, def.libre);
    const r = recette(def, f), ferme = def.ferme && def.ferme(f);
    if (def.atelier && !ferme && f.lieux[id].choix) return def.atelier(def, jeu);      // un lieu qui a son propre jeu (js/marche.js)
    return ferme || !r ? accueil(def, jeu, ferme) : atelier(def, jeu, r);
  }

  /* Un ovale en petits traits : la zone à toucher peut alors le suivre, comme les autres contours. */
  const ovale = (x, y, rx, ry) => A.bordPoints(Array.from({ length: 28 }, (_, i) => [x + Math.cos(i * Math.PI / 14) * rx, y + Math.sin(i * Math.PI / 14) * ry]));

  /* --- Avant de commencer : quoi fabriquer, et avec quoi --- */
  const portions = (f, besoin) => h('span.portions', {}, Object.entries(besoin).map(([k, n]) => h('span.portion' + (S.stock(f, k) >= n ? '' : '.manque'), {}, window.Reserve.dessin(k), h('b', {}, `${n}`))));
  function accueil(def, jeu, ferme) {
    const f = jeu.ferme, scene = def.scene(f), decor = h('div.decor', {}, image(fond(def, f), def.alt), (ferme && def.vide ? def.vide : []).map((n) => morceau(scene, n, 'visible', pieces(def, f)[n])));
    const e = h('section.ecran.scene.atelier.lieu-ferme', {}, decor, h('header.haut', {}, jeu.retour));
    if (ferme) { const mot = A.repos(jeu, def.id, e, jeu.avecNoms(ferme)); e.quitter = () => mot.quitter(); return e; }
    const L = def.choix(f), question = valeur(def.question, f) || 'Que veux-tu préparer ?';
    const carte = (c) => {
      const pret = S.assez(f, c.besoin), plein = pret && Object.entries(c.gain || {}).find(([k, n]) => S.stock(f, k) + n > S.PLEIN), manque = Object.keys(c.besoin || {}).filter((k) => S.stock(f, k) < c.besoin[k]);
      return h('button.champ-carte' + (c.conseil || (jeu.but && jeu.but.projet && jeu.but.produit === c.id) ? '.premier' : ''), { type: 'button', onclick: () => {
        if (c.refus) { dire(c.refus); return; }
        S.commencer(f, def.id, c.id, c.besoin); jeu.enregistrer(); jeu.rejouer();
      } }, icone(c.icone), h('b', {}, c.nom), c.besoin ? portions(f, c.besoin) : c.texte ? h('span', {}, c.texte) : null,
      c.besoin ? h('small', {}, plein ? `Ta réserve est presque pleine : ${window.Reserve.compter(plein[0], S.stock(f, plein[0]))}` : pret ? 'Tu as tout ce qu’il faut' : `Le voisin te prête ${window.Reserve.nommer(manque[0])}`) : null);
    };
    const mot = h('p.question', { role: 'status' }, question), boutonSon = h('span', {}, ecouter(question, 'la question'));
    const dire = (t) => { mot.textContent = t; boutonSon.replaceChildren(ecouter(t, 'la phrase')); };
    const besoins = L.some((c) => c.besoin && !S.assez(f, c.besoin));
    e.append(h('div.voile.clair', {}, h('div.decouverte', { role: 'group', 'aria-label': def.nom }, h('header', {}, icone(def.icone), h('h2', {}, def.nom), boutonSon), mot,
      h('div.trois-champs' + (L.length === 1 ? '.un' : L.length === 2 ? '.deux' : L.length === 4 ? '.quatre-cartes' : L.length > 6 ? '.quatre-cartes.serrees' : ''), {}, L.map(carte)),
      def.note && def.note(f) ? h('p.note', {}, def.note(f)) : null, besoins ? h('p.note', {}, 'Avec un ingrédient prêté, tu t’entraînes sans gagner de panier.') : null)));
    return e;
  }

  /* Chaque saison a ses objets découpés : une ombre faite dans l'herbe se verrait sur la neige. Les animaux sont les mêmes toute l'année. */
  function pieces(def, f) {
    const L = window.LieuxMorceaux, scene = def.scene(f), saison = def.decor && def.decor(f), M = { ...L[scene].pieces };
    if (saison && saison.startsWith(scene + '-') && L[saison]) for (const [n, q] of Object.entries(L[saison].pieces)) if (M[n] && !/^(bete|boue)/.test(n)) M[n] = { ...q, d: q.d || saison };
    return M;
  }
  function morceau(scene, n, classe = '', q = window.LieuxMorceaux[scene].pieces[n]) {
    if (!q) throw new Error(`Image inconnue : ${scene}/${n}`);
    const im = image(q.src || `${IMG}${q.d || scene}/${n}.webp`, '', 'morceau'); if (classe) im.classList.add(classe);
    Object.assign(im.style, place(q.pos), { zIndex: 2 }); im.dataset.nom = n; return im;
  }

  /* --- L'atelier --- */
  function atelier(def, jeu, rec) {
    const f = jeu.ferme, p = f.lieux[def.id], scene = def.scene(f), { points: P } = window.LieuxMorceaux[scene], M = pieces(def, f);
    const ajouts = def.ajouts ? def.ajouts(f, rec.id) : {};
    for (const [n, q] of Object.entries(ajouts)) { const l = q.l, k = q.l * q.k * 4 / 3; M[n] = { pos: [q.x - l / 2, q.y - k / 2, l, k], bord: ovale(q.x, q.y, l * .55, k * .55), tenu: { l, k: q.k }, src: q.src }; }
    const travaux = def.travaux(f, rec.id), etapes = travaux.flatMap((t) => t.etapes.map((e) => Object.assign(e, { travail: t.id }))), T = Object.fromEntries(travaux.map((t) => [t.id, t])), E = Object.fromEntries(etapes.map((e) => [e.id, e]));
    const O = def.objets ? def.objets(f, rec.id) : {}, C = def.cibles ? def.cibles(f, rec.id) : {};
    const repos = p.fini;
    if (repos) for (const e of etapes) p.e[e.id] = '1'.repeat(taille(e));
    const fait = (id) => travailFait(p, T[id]), courante = (id) => T[id].etapes.find((e) => !faite(p, e)), libre = (id) => !T[id].avant || fait(T[id].avant);
    const prochain = () => (travaux.find((t) => !fait(t.id) && libre(t.id)) || {}).id;
    let travail = prochain() || travaux[travaux.length - 1].id, vivant = true, occupe = repos, minuteur = 0, trame = 0, avis = '', charge = null, mot = null, fin = false, tourne = null;
    const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms), dire = (x) => valeur(x, { n: (id) => compte(lire(p, E[id])), f });
    /* vu : ce que l'écran montre. La partie change tout de suite, l'image quand la main arrive. */
    const vu = Object.fromEntries(etapes.map((e) => [e.id, lire(p, e)]));
    const voir = { n: (id) => (vu[id] ? compte(vu[id]) : 0), fait: (id, i) => Boolean(vu[id]) && vu[id][i] === '1', fini: (id) => Boolean(vu[id]) && !vu[id].includes('0'), puise: (id) => Math.max(puises[id] || 0, voir.n(id)), get tourne() { return tourne ? tourne.id : null; }, tour: () => tours };
    const puises = {}; let tours = 0;
    /* La pelle pleine doit être déjà chargée quand la main l'échange contre la vide. */
    const avance = etapes.filter((s) => s.puise).flatMap((s) => ['vide', s.puise.contenu].map((c) => image(A.puisoir(s.puise.outil, c).src)));

    /* --- Décor --- */
    const consigne = A.consigne(), barre = travaux.length > 1 ? A.barre(travaux.map((t) => [t.id, t.nom, t.icone]), choisir) : null;
    const images = {}, effets = h('canvas.couche.effets', { 'aria-hidden': 'true' });
    const decor = h('div.decor', {}, image(fond(def, f), def.alt)), dessous = def.derriere || [];
    for (const n of dessous) if (M[n]) { decor.append(images[n] = morceau(scene, n, '', M[n])); images[n].style.zIndex = 1; }      // sous la toile des animaux
    const animaux = def.animaux ? def.animaux(f) : [], theatre = animaux.length ? window.Marionnettes.creer(decor, 1) : null;
    for (const n of Object.keys(M)) if (!images[n] && !M[n].cases && !animaux.some((a) => a.piece === n)) decor.append(images[n] = morceau(scene, n, '', M[n]));
    decor.append(...window.Petits.dansLAtelier(def.id, f));
    const e = h('section.ecran.scene.atelier' + (travaux.length > 5 ? '.serre' : '') + (barre && !repos ? '.panneau' : '') + (def.reposer ? '.reposer-gauche' : ''), {}, decor, h('header.haut', {}, jeu.retour, consigne, valeur(def.voisin, jeu) || null), repos ? null : barre);
    const main = A.main(decor, f.avatar, .17), lueurs = A.lueurs(decor);

    /* --- Objets à prendre --- */
    const logique = (id) => (id ? id.split('#')[0] : null);
    const image1 = (nom, extra = {}) => { const t = M[nom].tenu; return { src: M[nom].src || `${IMG}${M[nom].d || scene}/tenu-${nom}.webp`, l: t.l, k: t.k, ax: .5, ay: .28, bout: [.5, .92], ...extra }; };
    const tenir = (o, nom) => ({ pose: o.pose || 'poing', objet: o.tenu ? valeur(o.tenu) : image1(nom, o.prise) });
    const liste = {};
    const utile = (nom) => () => { if (occupe || charge) return false; return travaux.some((t) => { const x = courante(t.id); return x && libre(t.id) && x.objet === nom; }); };
    for (const [nom, o] of Object.entries(O)) (o.serie || [o.piece]).forEach((piece, i) => {
      const [x, y, l, k] = M[piece].pos, cle = o.serie ? `${nom}#${i}` : nom;
      liste[cle] = { nom: o.serie ? `${o.nom} ${i + 1}` : o.nom, zone: M[piece].pos, bord: M[piece].bord, z: o.z || 905, reserve: o.reserve, image: o.reserve ? null : images[piece], ici: o.ici || [x + l * .5, y + k * .3], tenu: tenir(o, piece),
        permis: o.serie ? () => utile(nom)() && !pris(nom, i) : utile(nom),
        refus: () => { const t = travaux.find((q) => { const s = courante(q.id); return s && s.objet === nom; }); if (!t || libre(t.id)) return false; choisir(t.id); return true; },
        glisser: Object.values(E).some((s) => s.type === 'porter' && s.objet === nom) ? glisserOutil : null, repose: renverser };
    });
    /* Un objet d'une série a déjà servi : son numéro est coché. */
    const pris = (nom, i) => etapes.some((s) => s.objet === nom && s.type === 'poser' && lire(p, s)[i] === '1');
    const prises = A.prises({ decor, main, objets: liste, pris(cle) {
      const nom = logique(cle); window.Sons.jouer(O[nom].son || 'prendre');
      const t = travaux.map((q) => q.id).find((q) => { const s = courante(q); return s && libre(q) && s.objet === nom; });
      const s = t && courante(t); if (s && s.puise) prises.changer({ pose: 'poing', objet: A.puisoir(s.puise.outil, 'vide') });
      clearTimeout(minuteur); avis = ''; if (t) travail = t; afficher();
    } });

    /* --- Cibles --- */
    const cible = {}, infos = (c) => {
      const d = C[c] || {}, piece = d.piece || (M[c] ? c : null), pt = d.point || P[d.pt || c] || (piece && [M[piece].pos[0] + M[piece].pos[2] / 2, M[piece].pos[1] + M[piece].pos[3] / 2]);
      if (!pt) throw new Error(`Cible sans place : ${scene}/${c}`);
      const bord = d.bord ? A.bordPoints(d.bord) : piece && !d.r ? M[piece].bord : ovale(pt[0], pt[1], ...(d.r || [.05, .05]));
      return { nom: d.nom || c, pt, bord };
    };
    const noms = [...new Set(etapes.flatMap((s) => (['frotter', 'tourner', 'glisser', 'attendre'].includes(s.type) ? [] : [...s.cibles, ...(s.vers ? [s.vers] : []), ...(s.puise ? [s.puise.dans] : [])])))];
    let lancer = null;
    const jouets = new Set(etapes.filter(s => s.jouet).map(s => s.jouet.piece));
    for (const c of noms) {
      const q = infos(c); q.zone = h('button.zone', { type: 'button', 'aria-label': jeu.avecNoms(q.nom), style: { zIndex: 903 }, onclick: () => toucher(c) });
      if (jouets.has(c)) {
        let origine;
        q.zone.onpointerdown = ev => {
          origine = [ev.clientX,ev.clientY]; lancer = null;
          q.zone.setPointerCapture(ev.pointerId);
        };
        q.zone.onpointerup = ev => {
          if (!origine) return;
          const dx = (ev.clientX-origine[0])/decor.clientWidth, dy = (ev.clientY-origine[1])/decor.clientHeight;
          origine = null;
          if (Math.hypot(dx,dy)>.03) lancer = { portee: borner(dx*.35,-.18,.128), hauteur: borner(.13-dy*.48,.06,.36), glisse: [dx, dy] };
        };
        q.zone.onpointercancel = () => { origine = lancer = null; };
      }
      A.silhouette(q.zone, q.bord, .02); decor.append(q.zone); lueurs.tracer('c-' + c, q.bord); cible[c] = q;
    }
    for (const [cle, o] of Object.entries(liste)) lueurs.tracer('o-' + cle, o.bord);
    lueurs.lier({ ...Object.fromEntries(Object.entries(prises.zones).map(([k, z]) => ['o-' + k, z])), ...Object.fromEntries(noms.map((c) => ['c-' + c, cible[c].zone])) });
    decor.append(effets);

    /* --- Travaux et consignes --- */
    function choisir(id) {
      if (occupe) return;
      clearTimeout(minuteur); avis = '';
      if (!libre(id)) { avis = jeu.avecNoms(dire(T[id].trop) || 'Finis d’abord ce travail.'); id = T[id].avant; }
      const s = courante(id); if (prises.tenu && (!s || logique(prises.tenu) !== s.objet)) { renverser(); prises.ranger(); }
      travail = id; afficher();
    }
    /* L'étape que sert cette cible : celle du travail choisi, sinon celle d'un autre travail possible. */
    const pour = (c) => [travail, ...travaux.map((t) => t.id)].map((id) => ({ id, s: courante(id) })).find(({ s }) => s && s.cibles && ((s.cibles.includes(c) && !(s.cibles.length > 1 && lire(p, s)[s.cibles.indexOf(c)] === '1')) || s.vers === c || (s.puise && s.puise.dans === c)));
    function phrase() {
      const t = T[travail], s = courante(travail);
      if (!s) return dire(t.fini);
      if (charge) return dire(s.vider);
      if (s.objet && logique(prises.tenu) !== s.objet) return dire(s.prendre);
      return dire(s.dire);
    }

    /* --- Gestes de la main --- */
    const autour = { x: 0, y: 0 };
    /* La pelle plonge, ressort pleine, passe au-dessus du récipient, puis se penche : ça coule de son bord. */
    function puiser(s, [x, y], pris1, fait1) {
      const q = s.puise, [bx, by] = P[q.dans], vide = A.puisoir(q.outil, 'vide'), plein1 = A.puisoir(q.outil, q.contenu), angle = q.angle || 34, sortie = q.sortie || .045, haut = s.haut || .05, bout = true;
      return [
        { x: bx - .015, y: by - .075, bout, tourne: angle * .7, objet: vide, duree: 520 }, { x: bx, y: by + .012, bout, tourne: angle, duree: 300, fait: () => window.Sons.jouer('paille', .5) },
        { x: bx + sortie * .5, y: by + .008, bout, tourne: angle * .3, duree: 260, fait: pris1 }, { x: bx + sortie, y: by - .03, bout, tourne: -6, objet: plein1, duree: 260 }, { x: bx + sortie, y: by - .13, bout, tourne: -8, duree: 320 },
        { x: x - .02, y: y - haut - .03, bout, tourne: -8, duree: 620 }, { x, y: y - haut, bout, tourne: 34, duree: 380, fait: () => couler(s.grain, x + .004, y - haut + .008, y, s.duree || 800) },
        { x, y: y - haut, bout, tourne: 58, duree: (s.duree || 800) * .5 }, { x, y: y - haut, bout, tourne: 62, objet: vide, duree: (s.duree || 800) * .5, fait: fait1 }, { x: x - .03, y: y - haut - .03, bout, tourne: 6, duree: 260 }];
    }
    function geste(s, [x, y], fait1) {
      if (s.puise) return puiser(s, [x, y], () => { puises[s.id] = compte(lire(p, s)); afficherImages(); }, fait1);
      const g = s.geste || (s.type === 'poser' ? 'poser' : s.type === 'toucher' ? 'appuyer' : 'passer'), sorte = s.grain;
      const [dx, dy] = s.ecart || [0, 0]; x += dx; y += dy;
      if (g === 'verser') {
        const cote = s.cote || 1, haut = s.haut || .11, ax = x - .045 * cote;
        return [{ x: ax, y: y - haut, duree: 460 }, { x: ax, y: y - haut, tourne: 62 * cote, duree: 340, fait: () => { if (sorte) couler(sorte, x, y - haut + .03, y, s.duree || 1100); } }, { x: ax, y: y - haut, tourne: 70 * cote, duree: s.duree || 1100, fait: fait1 }, { x: ax, y: y - haut, duree: 220 }];
      }
      if (g === 'arroser') return [{ x: x - .59 * .15, y: y - .13, duree: 420 }, { x: x - .59 * .15, y: y - .13, tourne: 28, duree: 260, fait: () => couler('eau', x, y - .085, y, s.duree || 1000) }, { duree: s.duree || 1000, x: x - .59 * .15, y: y - .13, tourne: 28, fait: fait1 }, { x: x - .59 * .15, y: y - .13, duree: 200 }];
      if (g === 'enfumer') return [{ x, y, bout: true, duree: 420 }, { x: x - .006, y, bout: true, duree: 160, fait: () => { fumer(x, y); window.Sons.jouer('paille', .3); } }, { x, y, bout: true, duree: 420, fait: fait1 }];
      if (g === 'biberon') return [{ x, y, bout: true, duree: 480 }, ...[0, 1, 2, 3].map((i) => ({ x: x + (i % 2) * .004, y: y + (i % 2) * .006, bout: true, duree: 230, ...(i === 1 && { fait: fait1 }) }))];
      if (g === 'visser') return [{ x, y, bout: true, duree: 320 }, { x, y, bout: true, tourne: -40, duree: 260 }, { x, y, bout: true, tourne: 30, duree: 300 }, { x, y, bout: true, tourne: -40, duree: 260, fait: fait1 }];
      if (g === 'semer') return [{ x, y: y - .09, duree: 380 }, { x: x - .01, y: y - .10, tourne: 38, duree: 220, fait: () => couler(sorte || 'graine', x, y - .06, y, 450) }, { x: x + .01, y: y - .10, tourne: 30, duree: 420, fait: fait1 }];
      if (g === 'appuyer') return [{ x, y: y - .015, pose: 'ouverte', objet: null, duree: 170 }, { x, y: y + .008, duree: 150, fait: fait1 }, { x, y: y - .012, duree: 130 }];
      if (g === 'traire') { const k = compte(lire(p, s)) % 2 ? .010 : -.010; return [{ x: x + k, y: y - .02, pose: 'poing', objet: null, duree: 130 }, { x: x + k, y: y + .005, duree: 150, fait: () => { couler('lait', x + k, y + .02, y + (s.chute || .09), 260); fait1(); } }]; }
      if (g === 'petrir') { const k = compte(lire(p, s)) % 2 ? .02 : -.02; return [{ x: x + k, y: y - .035, pose: 'poing', objet: null, duree: 170 }, { x: x + k, y: y + .005, duree: 170, fait: fait1 }, { x: x + k * .4, y: y - .02, duree: 140 }]; }
      if (g === 'pomper') return [{ x, y: y - .02, pose: 'poing', objet: null, duree: 160, fait: () => { pompe = 0; } }, { x, y: y + .045, duree: 220, fait: () => { pompe = 1; fait1(); } }, { x, y: y - .02, duree: 220, fait: () => { pompe = 0; afficherImages(); } }];
      if (g === 'remuer') return [0, 1, 2, 3, 4, 5].map((i) => ({ x: x + Math.cos(i * 1.05) * .035, y: y + Math.sin(i * 1.05) * .014, bout: true, duree: 130, ...(i === 5 && { fait: fait1 }) }));
      if (g === 'caresser') return [{ x: x - .02, y: y - .01, pose: 'ouverte', objet: null, duree: 260 }, { x: x + .03, y: y + .012, tourne: 6, duree: 300 }, { x: x - .02, y: y - .01, duree: 300, fait: fait1 }];
      if (g === 'passer') return [{ x: x - .02, y, bout: true, duree: 340 }, { x: x + .02, y, bout: true, duree: 220, fait: fait1 }];
      return [{ x, y: y - .05, duree: 430 }, { x, y: y - .015, duree: 200, fait: fait1 }, ...(s.type === 'poser' ? [{ pose: 'ouverte', objet: null, duree: 200 }] : [])];
    }
    let pompe = 0;

    /* L'enfant touche une cible sans l'objet : on lui montre ce qu'il doit prendre. */
    function avoir(id, s) {
      if (travail !== id) { if (prises.tenu && logique(prises.tenu) !== s.objet) { renverser(); prises.ranger(); } travail = id; avis = ''; }
      if (!libre(id)) { choisir(id); return false; }
      if (s.objet && logique(prises.tenu) !== s.objet) { afficher(); main.vite(); return false; }
      if (!s.objet && prises.tenu) { renverser(); prises.ranger(); }
      return true;
    }
    function toucher(c) {
      if (occupe) return;
      const q = pour(c); if (!q) { if (jouets.has(c)) relancer(c); return; }
      const { id, s } = q; if (!avoir(id, s)) return;
      const val = lire(p, s); if (s.puise && c === s.puise.dans) c = s.cibles.length > 1 ? s.cibles[val.indexOf('0')] : s.cibles[0];
      const pt = cible[c].pt;
      if (s.type === 'porter') { if (c === s.vers) vider(s); else ramasser(s, s.cibles.indexOf(c)); return; }
      if (s.type === 'cueillir') { if (c === s.vers) { main.vite(); return; } cueillir(s, s.cibles.indexOf(c)); return; }
      let i = s.cibles.length > 1 ? s.cibles.indexOf(c) : s.objet && prises.tenu.includes('#') ? Number(prises.tenu.split('#')[1]) : val.indexOf('0');
      if (val[i] === '1') i = val.indexOf('0');
      p.e[s.id] = cocher(val, i);
      const envoi = s.jouet && { ...s.jouet, lancer };
      if (envoi) lancer = null;
      if (envoi && coureur && (echange || envois.length)) {      // le jouet est encore en route : la relance est prête, et son endroit se voit
        if (envois.length) { p.e[s.id] = val; envois[0].lancer = envoi.lancer || envois[0].lancer; } else { vu[s.id] = cocher(vu[s.id], i); jouer(envoi); reagir(s); }
        marquer(); noter(); return;
      }
      const etapesMain = geste(s, pt, () => { vu[s.id] = cocher(vu[s.id], i); window.Sons.jouer(s.son || (s.type === 'toucher' ? 'poser' : 'paille')); if (s.type === 'outil' && faite(p, s) && !vu[s.id].includes('0')) finOutil(s); afficherImages(); if (envoi) jouer(envoi); reagir(s); });
      if (s.type === 'poser') { prises.vider(); if (O[s.objet].revient) revenir(s.objet); }
      main.faire(etapesMain);
      noter();
    }
    // Un échange à la fois, même si les trois touches arrivent coup sur coup.
    // La patte, le regard et le jouet suivent la même horloge.
    const envois = [];
    let echange = null;
    /* L'ombre du ballon est une image à part : elle glisse au sol sous lui, sans tourner ni monter. */
    const rond = Object.keys(M).find((n) => /ballon[.]webp$/.test(M[n].src || (M[n].d === 'petits' ? n + '.webp' : ''))), ombreBalle = rond && image(`${IMG}petits/ballon-ombre.webp`);
    if (ombreBalle) { ombreBalle.className = 'morceau visible'; ombreBalle.dataset.nom = 'ballon-ombre'; Object.assign(ombreBalle.style, place(M[rond].pos)); images[rond].before(ombreBalle); }
    function jouer({ piece, x, lancer }) {
      envois.push({ piece, x, lancer, t: 0, rang: voir.n('jouer') });
      lueurs.eteindre(); main.montrer(null);
    }
    /* Le chien et le chat se lèvent pour de vrai (js/debout.js). Sans mouvement demandé, l'échange reste une courte image avant et après. */
    const coureur = (def.id === 'chat' || def.id === 'niche') && !calme() && window.Debout ? window.Debout.creer(decor, def.id, def.animaux(f, rec.id)[0].image.replace('bete-', ''), { z: 5 }) : null, COUSSIN = [def.id === 'chat' ? .49 : .46, .765];
    /* Le corps est long : il contourne les bols d'assez loin, et reste sur les dalles. */
    const BOLS = ['bol', 'gamelle'].filter((n) => P[n]).map((n) => ({ x0: P[n][0] - .24, x1: P[n][0] + .24, y0: .795, y1: P[n][1] + .05 })), DALLES = { x0: .14, x1: .86, y0: .76, y1: .925 };
    const chemin = (a, b) => { if (b[0] < DALLES.x0 || b[0] > DALLES.x1 || b[1] > DALLES.y1 + .01) return null; const r = window.Chemins.trajet({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, BOLS, DALLES); return r && r.map((p) => [p.x, p.y]); };
    const CIBLES = [[.58, .905], [.47, .915], [.64, .915]], auSol = ([x, y]) => { const r = .085, q = [borner(x, .24, .84), borner(y, .845, .925)]; for (const n of ['bol', 'gamelle']) if (P[n] && Math.abs(q[0] - P[n][0]) < r + .02 && q[1] < P[n][1] + .07) q[1] = Math.min(.925, P[n][1] + .075); return q; };
    function viser(l, rang, depart) { if (l && l.cible) return auSol(l.cible); if (l && l.glisse) return auSol([depart[0] + Math.abs(l.glisse[0]) * 1.5 + .16, .90 + borner(l.glisse[1], -.06, .03)]); return CIBLES[rang % CIBLES.length]; }
    /* Après le travail, on joue encore si l'on veut : rien ne se compte. Le dernier endroit montré remplace le précédent. */
    let plaisir = 0; const marque = coureur && h('span.endroit', { 'aria-hidden': 'true', hidden: true }); if (marque) decor.append(marque);
    function marquer() { const j = envois[0]; marque.hidden = !j; if (!j) return; const [x, y, l, k] = M[j.piece].pos, [u, v] = viser(j.lancer, j.rang, [x + l / 2, y + k]); marque.style.left = u * 100 + '%'; marque.style.top = v * 100 + '%'; }
    /* Toucher le sol choisit l'endroit où lancer. */
    if (coureur) decor.addEventListener('click', (ev) => {
      if (ev.target.closest('button') || occupe || prises.tenu || (main.occupee && !echange)) return;
      const r = decor.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height, s = courante(travail), piece = [...jouets][0];
      if (y < .79 || !piece || !(fait('jouer') || (s && s.jouet))) return;
      lancer = { cible: [x, y] }; toucher(piece);
    });
    function relancer(piece) { if (!coureur || occupe || prises.tenu || (main.occupee && !echange)) return; envois.length = 0; jouer({ piece, x: .4, lancer }); envois[0].rang = plaisir++; lancer = null; window.Sons.jouer('poser', .5); if (echange) marquer(); }
    function courir(a, dt) {
      if (!echange || (echange.e.libre && envois.length)) {
        const leve = Boolean(echange), j = envois.shift(), [x, y, l, k] = M[j.piece].pos, chien = def.id === 'niche', rayon = chien ? l / 2 : .034, depart = chien ? [x + l / 2, y + k] : [P.pelote[0], P.pelote[1] + rayon * 4 / 3];
        if (!repos && !prises.tenu) { consigne.dire(jeu.avecNoms(chien ? '{chien} court chercher le ballon !' : '{chat} joue avec la pelote !')); if (barre) barre.maj('jouer', fait, (id) => !libre(id)); }      // la consigne suit ce que l'enfant a choisi ; l'eau revient juste après
        marquer(); if (!leve) { coureur.q.x = COUSSIN[0]; coureur.q.y = COUSSIN[1]; coureur.q.sale = a.sale ? a.sale.opacite * (voir.fait('brosser', 0) ? 0 : 1) : 0; }
        echange = { ...j, depart, rayon, haut: 1, e: window.Debout.echanger(coureur, { depart, cible: viser(j.lancer, j.rang, depart), hauteur: (j.lancer && j.lancer.hauteur) || .2, coussin: COUSSIN, chemin, rayon, leve }) };
      }
      const j = echange, e = j.e, im = images[j.piece], [x, y, l, k] = M[j.piece].pos, avant = e.jouet.z; a.attention = .3; if (prises.tenu || (travail && travail !== 'jouer')) e.presser(); e.pas(dt); const b = e.jouet;
      if (avant > 0 && b.z < .012 && j.haut) { j.haut = 0; if (!e.touche) window.Sons.jouer('poser', .28); } else if (b.z > .03) j.haut = 1; if (e.touche && !j.crie) { j.crie = true; crier(a, .45); }
      const dx = b.x - j.depart[0], dy = b.y - b.z - j.depart[1]; im.style.transformOrigin = `${(j.depart[0] - x) / l * 100}% ${(j.depart[1] - j.rayon * 4 / 3 - y) / k * 100}%`; im.style.transform = `translate(${dx / l * 100}%,${dy / k * 100}%) rotate(${def.id === 'chat' ? b.tourne * .12 : b.tourne}deg)`;
      if (ombreBalle) { ombreBalle.style.translate = `${dx / l * 100}% ${(b.y - j.depart[1]) / k * 100}%`; ombreBalle.style.opacity = String(borner(1 - b.z * 4, .15, 1)); }
      const vu = coureur.q.vu; coureur.montrer(vu); coureur.dessiner(); a.corps.opacite = 1 - vu; if (a.sale) a.sale.ombre = 1 - vu; if (a.corps.sol) a.corps.sol.ombre = 1 - vu;
      if (e.rendu && !j.rendu) { j.rendu = true; im.style.transform = ''; if (ombreBalle) ombreBalle.style.translate = ombreBalle.style.opacity = ''; if (!envois.length && !main.occupee) annoncer(); }
      if (e.fini) { echange = null; a.corps.opacite = 1; if (a.sale) a.sale.ombre = 1; if (a.corps.sol) a.corps.sol.ombre = 1; coureur.montrer(0); coureur.dessiner(); }
    }
    function renvoyer(a, dt) {
      if (coureur && coureur.pret()) { courir(a, dt); return; }
      if (!echange) echange = envois.shift();
      const j = echange, chat = def.id === 'chat', chien = def.id === 'niche', compagnon = chat || chien;
      const im = images[j.piece], [x, y, l, h] = M[j.piece].pos;
      const reduit = calme(), duree = reduit ? .32 : (chat ? 2.15 : chien ? 2.75 : 1.65);
      j.t += dt;
      const u = Math.min(1,j.t/duree);
      const { portee, hauteur } = j.lancer || { portee: [0,-.139,.091,-.177][j.rang] ?? -.12, hauteur: .14+j.rang*.048 };
      const r = window.Marionnettes.poursuite(u,chat,portee,hauteur,j.rang);
      const depart = chat ? P.pelote[0] : x+l/2, sol = chat ? P.pelote[1] : y+h/2;
      a.attention = .6;
      if (!j.touche && u >= .46) { j.touche = true; crier(a,.45); }
      let dx, dy;
      if (compagnon && !reduit) {
        a.joue = r.pli;
        if (u>.51 && u<.8) a.tQ = Math.min(a.tQ,.42);
        const geste = (xy,vx,vy) => {
          const avant = doux((vx-.39)/.27), haut = 1-doux((vy-.28)/.56);
          const patte = doux((vy-.52)/.36)*avant;
          const course = r.envol + .38*Math.abs(r.patte);
          xy[0] += course*(.015*haut-.019*(1-avant));
          xy[1] += course*(.055*haut-.032*(1-avant)*doux((.96-vy)/.24));
          const bassin = (1-avant)*doux((vy-.28)/.38);
          xy[1] -= .026*bassin*r.envol;
          xy[0] += .022*r.patte*(2*avant-1)*(1-haut) - .035*patte*r.frappe;
          xy[1] += haut*((chat ? .056 : .065)*r.pli+.006*r.pret*Math.sin(66*u)*(1-avant)) - .024*patte*r.envol;
        };
        a.corps.geste = geste;
        if (a.sale) a.sale.geste = geste;
        window.Marionnettes.bouger(a.corps,a.sale,r.dx,r.dy);
        const cible = (chat ? .49 : .56) + portee;
        dx = (cible-depart)*r.roule*(1-r.renvoi);
        dy = ((chat ? .705 : .706)-sol)*r.roule*(1-r.renvoi)-r.bond;
        if (chien) {
          const bouche = window.Marionnettes.deformer(a.liste,null,.567,.465);
          geste(bouche,.836,.35);
          const tient = doux((u-.34)/.12)*(1-doux((u-.81)/.10));
          dx += (bouche[0]+r.dx-depart-dx)*tient;
          dy += (bouche[1]+r.dy+.042-sol-dy)*tient;
        } else {
          const roule = doux((u-.53)/.15)-doux((u-.69)/.17);
          dx += .047*roule;
        }
      } else {
        const trajet = reduit ? 0 : r.roule*(1-doux((u-.48)/.52));
        dx = (j.x-depart)*trajet; dy = 0;
        if (!reduit) {
          const saut = Math.sin(Math.PI*doux((u-.31)/.4));
          a.corps.geste = (xy,vx,vy) => { xy[0] -= .014*r.frappe*doux((vy-.6)/.3); };
          if (a.sale) a.sale.geste = a.corps.geste;
          window.Marionnettes.bouger(a.corps,a.sale,-.028*saut,-.041*saut);
        }
      }
      if (ombreBalle) Object.assign(ombreBalle.style, { translate: dx / l * 100 + '% 0', opacity: String(borner(1 + dy * 2.6, .25, 1)) });
      im.style.transformOrigin = ((depart-x)/l*100)+'% '+((sol-y)/h*100)+'%';
      im.style.transform = 'translate('+dx/l*100+'%,'+dy/h*100+'%) rotate('+(chat ? 32 : 430)*dx+'deg)';
      if (u < 1) return;
      im.style.transform = ''; if (ombreBalle) ombreBalle.style.translate = ombreBalle.style.opacity = ''; window.Marionnettes.bouger(a.corps,a.sale,0,0); a.corps.geste = null; a.joue = 0;
      if (a.sale) a.sale.geste = null;
      echange = null;
      if (!envois.length && !main.occupee) annoncer();
    }
    /* Un récipient vidé retourne à sa place. */
    function revenir(nom) { const im = images[O[nom].piece]; if (im) plusTard(() => im.classList.add('visible'), 1800); }
    function finOutil(s) { const suite = courante(s.travail); if (logique(prises.tenu) === s.objet && (!suite || suite.objet !== s.objet)) prises.ranger(); }

    /* La pelle se charge sous un tas, puis se vide. Ce qu'elle porte n'est rangé dans la partie qu'une fois versé. */
    const plein = (s, i) => ({ pose: 'poing', objet: s.charge ? valeur(s.charge) : A.TENUS.pellePleine(.2) });
    function charger(s, i) { charge = { s, i }; vu[s.id] = cocher(vu[s.id], i); avis = ''; prises.changer(plein(s, i)); window.Sons.jouer('paille', .5); afficher(); }
    function renverser() { if (!charge) return; const { s } = charge; vu[s.id] = lire(p, s); charge = null; afficher(); }
    function verser() {
      if (!charge) return;
      const { s, i } = charge; charge = null; p.e[s.id] = cocher(lire(p, s), i); vu[s.id] = p.e[s.id]; window.Sons.jouer('poser', .7);
      const o = O[s.objet]; prises.changer(tenir(o, o.piece)); if (faite(p, s)) prises.ranger();
      noter();
    }
    function ramasser(s, i) {
      if (main.occupee) return; if (charge) { main.vite(); return; }
      const [x, y] = cible[s.cibles[i]].pt;
      main.faire([{ x: x + .055, y: y + .012, bout: true, duree: 420 }, { x: x - .045, y: y + .012, bout: true, duree: 420, fait: () => { if (!charge && logique(prises.tenu) === s.objet) charger(s, i); } }, { x: x - .01, y: y - .04, bout: true, objet: plein(s, i).objet, duree: 260 }]);
    }
    function vider(s) {
      if (!charge || main.occupee) { if (!charge) main.vite(); return; }
      const [x, y] = cible[s.vers].pt;
      main.faire([{ x: x + .02, y: y - .06, bout: true, duree: 560 }, { x: x - .01, y: y - .02, bout: true, tourne: -26, duree: 300, fait: verser }, { x: x + .02, y: y - .06, bout: true, duree: 240 }]);
    }
    function glisserOutil(x, y) {
      if (occupe || main.occupee) return;
      const s = charge ? charge.s : courante(travail); if (!s || s.type !== 'porter') return;
      if (!charge) { const val = lire(p, s), i = s.cibles.findIndex((c, n) => val[n] === '0' && Math.hypot(cible[c].pt[0] - x, (cible[c].pt[1] - y) * .75) < .045); if (i >= 0) charger(s, i); return; }
      const [bx, by] = cible[s.vers].pt; if (Math.abs(x - bx) < .085 && Math.abs(y - by) < .09) verser();
    }
    function cueillir(s, i) {
      const val = lire(p, s); if (val[i] === '1') return;
      p.e[s.id] = cocher(val, i);
      const nom = s.cibles[i], [x, y] = cible[nom].pt, [bx, by] = s.places ? P[s.places[i]] : cible[s.vers].pt, n = compte(p.e[s.id]) - 1, decale = s.places || s.cibles.length === 1 ? 0 : ((n % 4) - 1.5) * (s.etale || .02), piece = s.image ? s.image(i) : nom, objet = image1(piece, { ay: .5 }), prise = s.cache ? s.cache(i) : [piece];
      partis.add(nom);
      main.faire([{ x, y, pose: 'pince', objet: null, duree: 380 }, { x, y: y - .02, objet, duree: 180, fait: () => { for (const q of prise) caches.add(q); afficherImages(); window.Sons.jouer('prendre'); } }, { x: bx + decale, y: by - .05, duree: 520 }, { x: bx + decale, y: by - .01, duree: 180, fait: () => { vu[s.id] = cocher(vu[s.id], i); for (const q of prise) caches.delete(q); window.Sons.jouer(s.son || 'poser'); afficherImages(); reagir(s); } }, { objet: null, duree: 80 }]);
      noter();
    }
    const partis = new Set(), caches = new Set();

    /* --- Frotter --- */
    const frottes = {};
    for (const s of etapes.filter((q) => q.type === 'frotter' && !faite(p, q))) {
      const a = animaux.find((q) => q.piece === s.sur), src = `${IMG}${scene}/${s.boue}.webp`, total = S.FROTTE[0] * S.FROTTE[1];
      const b = A.frotter({ decor, main, libelle: jeu.avecNoms(s.nom), src, pos: M[s.boue].pos, cases: M[s.boue].cases, colonnes: S.FROTTE[0], fait: S.deplier(p.f[s.id], total), rayon: s.rayon || .042,
        outil: tenir(O[s.objet], O[s.objet].piece), tenu: () => !occupe && logique(prises.tenu) === s.objet, permis: () => !occupe && courante(s.travail) === s && avoir(s.travail, s), pret: () => { if (a) a.sale.change(); },
        trait: (x, y, long) => { if (a) { a.sale.change(); a.mimiques.brosser(x,y); } window.Sons.tenir('brosse', .5); poussiere(x, y, long); }, garder: () => { if (!faite(p, s)) { p.f[s.id] = S.plier(b.fait); jeu.enregistrer(); } },
        fini: () => { p.e[s.id] = '1'; vu[s.id] = '1'; delete p.f[s.id]; if (a) a.disparait = true; prises.ranger(); reagir(s); noter(); } });
      if (a) a.boue = b; else decor.append(b.toile);
      frottes[s.id] = b; decor.append(b.zone);
    }

    /* --- Manivelles --- */
    const manivelles = {};
    for (const s of etapes.filter((q) => q.type === 'tourner')) {
      const [cx, cy] = P[s.roue || 'roue'], ray = Math.max(.045, Math.abs(P[(s.roue || 'roue') + '_r'][0] - cx)), bord = ovale(cx, cy, ray * 1.12, ray * 1.12 * 4 / 3);
      const ou = (ev) => { const d = decor.getBoundingClientRect(); return Math.atan2((ev.clientX - d.left) / d.width - cx, -((ev.clientY - d.top) / d.height - cy) * .75); };
      let doigt = null, avant = 0, reste = 0;
      const poignee = (a) => ({ x: cx + Math.sin(a) * ray * .92, y: cy - Math.cos(a) * ray * .92 * 4 / 3 });
      const cran = (a) => {
        let val = lire(p, s); const i = val.indexOf('0'); if (i < 0) return;
        p.e[s.id] = cocher(val, i); vu[s.id] = p.e[s.id]; tours++;
        if (s.son) window.Sons.jouer(s.son, .5); if (i % TOUR === TOUR - 1) jeu.enregistrer(); if (faite(p, s)) { lacher(); reagir(s); noter(); } else afficherImages();
      };
      const lacher = () => { if (doigt === null) return; doigt = null; tourne = null; main.lacher(); jeu.enregistrer(); afficher(); };
      const zone = h('button.zone.terrain-roue', { type: 'button', 'aria-label': s.nom ? jeu.avecNoms(s.nom) : 'La manivelle : tourner', style: { zIndex: 906 },
        onpointerdown: (ev) => {
          if (ev.button || !ev.isPrimary || occupe || main.occupee) return; if (!pret(s)) return;
          doigt = ev.pointerId; avant = ou(ev); reste = 0; tourne = s; try { zone.setPointerCapture(doigt); } catch { /* pointeur déjà relâché */ }
          main.suivre({ ...poignee(avant), pose: 'poing', objet: null }); angle[s.id] = avant; lueurs.eteindre(); afficherImages();
        },
        onpointermove: (ev) => {
          if (ev.pointerId !== doigt) return;
          const a = ou(ev); let d = a - avant; d = Math.atan2(Math.sin(d), Math.cos(d)); avant = a; angle[s.id] = a; reste += Math.abs(d);
          main.suivre({ ...poignee(a), pose: 'poing', objet: null }); bouge = .35;
          while (reste > Math.PI * 2 / TOUR && doigt !== null) { reste -= Math.PI * 2 / TOUR; cran(); }
          if (doigt !== null) afficherImages();
        },
        onpointerup: (ev) => { if (ev.pointerId === doigt) lacher(); }, onpointercancel: (ev) => { if (ev.pointerId === doigt) lacher(); },
        /* Une simple touche, ou le clavier : la main fait un tour entier. */
        onclick: (ev) => { if (occupe || main.occupee || (ev.detail && Date.now() - glisse < 250) || !pret(s)) return; seul(); } });
      let glisse = 0; zone.addEventListener('pointerup', () => { if (tours !== depart) glisse = Date.now(); }); let depart = 0; zone.addEventListener('pointerdown', () => { depart = tours; });
      const seul = () => { const a0 = angle[s.id] || 0; tourne = s; main.faire([{ ...poignee(a0), pose: 'poing', objet: null, duree: 260 }, ...Array.from({ length: TOUR }, (_, i) => { const a = a0 + (i + 1) * Math.PI * 2 / TOUR; return { ...poignee(a), duree: 110, droit: true, fait: () => { angle[s.id] = a; bouge = .35; if (!faite(p, s)) cran(); if (i === TOUR - 1) { tourne = null; afficher(); } } }; })]); };
      A.silhouette(zone, bord, .02); decor.append(zone); lueurs.tracer('r-' + s.id, bord); manivelles[s.id] = { zone, poignee, s };
    }
    const angle = {}; let bouge = 0;
    const pret = (s) => { if (courante(s.travail) !== s) { const s2 = courante(s.travail); if (s2) { travail = s.travail; afficher(); main.vite(); } return false; } return avoir(s.travail, s); };

    /* --- Pousser une image jusqu'à sa place (le tracteur recule vers son outil) --- */
    const pousses = {};
    for (const s of etapes.filter((q) => q.type === 'glisser')) {
      const im = images[s.piece], bord = M[s.piece].bord; let doigt = null, x0 = 0, d = s.de;
      const poser = (v) => { d = v; for (const n of [s.piece, ...(s.avec || [])]) images[n].style.transform = `translateX(${v / M[n].pos[2] * 100}%)`; zone.style.transform = `translateX(${v / largeur * 100}%)`; lueurs.decaler('g-' + s.id, v, 0); };
      const fini = () => { doigt = null; p.e[s.id] = vu[s.id] = '1'; const a = d, t0 = performance.now(); const pas = (t) => { const k = calme() ? 1 : Math.min(1, (t - t0) / 350); poser(a * (1 - k)); if (k < 1 && vivant) requestAnimationFrame(pas); }; requestAnimationFrame(pas); window.Sons.jouer('poser'); main.lacher(); reagir(s); noter(); };
      const milieu = () => { const [x, y, l, k] = M[s.piece].pos; return [x + l * .35 + d, y + k * .45]; };
      const zone = h('button.zone.terrain-roue', { type: 'button', 'aria-label': jeu.avecNoms(s.nom), style: { zIndex: 904 },
        onpointerdown: (ev) => { if (ev.button || occupe || main.occupee || faite(p, s) || !pret(s)) return; doigt = ev.pointerId; x0 = ev.clientX - d * decor.clientWidth; try { zone.setPointerCapture(doigt); } catch { /* pointeur déjà relâché */ } },
        onpointermove: (ev) => { if (ev.pointerId !== doigt) return; const v = borner((ev.clientX - x0) / decor.clientWidth, 0, s.de * 1.1); poser(v); window.Sons.tenir('moteur', .22, .9); const [x, y] = milieu(); main.suivre({ x, y, pose: 'ouverte', objet: null }); if (v < .012) fini(); },
        onpointerup: (ev) => { if (ev.pointerId === doigt) { doigt = null; main.lacher(); } }, onpointercancel: () => { doigt = null; main.lacher(); },
        onclick: (ev) => { if (ev.detail || occupe || faite(p, s) || !pret(s)) return; fini(); } });
      A.silhouette(zone, bord, 0); const largeur = parseFloat(zone.style.width) / 100; decor.append(zone); lueurs.tracer('g-' + s.id, bord);
      pousses[s.id] = { zone, s, milieu }; poser(faite(p, s) ? 0 : s.de);
    }

    /* --- Le temps passe : le jour et la nuit défilent, puis l'image change --- */
    const passer = h('button.bouton.voir-suite', { type: 'button', onclick: () => {
      const s = courante(travail); if (occupe || main.occupee || !s || s.type !== 'attendre') return;
      const ciel = h('div.jours', { 'aria-hidden': 'true' }, trace('soleil'), trace('lune')); occupe = true; decor.append(ciel); window.Sons.jouer('prendre'); afficher();
      p.e[s.id] = '1'; jeu.enregistrer();      // quitter pendant ce temps ne fait rien perdre
      plusTard(() => { vu[s.id] = '1'; afficherImages(); }, calme() ? 300 : 2300); plusTard(() => { ciel.remove(); occupe = false; window.Sons.jouer('juste'); noter(); }, calme() ? 700 : 3300);
    } }, trace('soleil'), 'Voir la suite');
    if (etapes.some((s) => s.type === 'attendre')) e.append(passer);

    /* --- Affichage --- */
    /* Un objet posé pour de bon (cric, goupille, petit pommier) n'est plus à sa place de départ. */
    const posee = (nom) => !O[nom].revient && !O[nom].serie && etapes.some((s) => s.type === 'poser' && s.objet === nom && !vu[s.id].includes('0'));
    function afficherImages() {
      const vis = new Set(def.voir(voir, f, rec.id)), tenu = prises.tenu;
      for (const [cle, o] of Object.entries(liste)) { const nom = logique(cle), src = O[nom], piece = src.serie ? src.serie[Number(cle.split('#')[1])] : src.piece; if (src.fond) vis.delete(piece); else if (src.reserve) vis.add(piece); else if (posee(nom) || (src.serie ? pris(nom, Number(cle.split('#')[1])) : src.quand && !src.quand(voir))) vis.delete(piece); else if (prises.sorti(cle)) vis.delete(piece); else vis.add(piece); }
      for (const c of caches) vis.delete(c);
      for (const m of Object.values(manivelles)) { const i = ((Math.round((angle[m.s.id] || 0) / (Math.PI * 2) * 8) % 8) + 8) % 8; for (let k = 0; k < 8; k++) if (i === k) vis.add((m.s.images || 'tour') + k); else vis.delete((m.s.images || 'tour') + k); }
      if (def.pompe && images[def.pompe + '0']) { vis.delete(def.pompe + (pompe ? 0 : 1)); vis.add(def.pompe + (pompe ? 1 : 0)); }
      for (const [n, im] of Object.entries(images)) im.classList.toggle('visible', vis.has(n));
    }
    const servent = (s) => { const val = lire(p, s); return s.cibles.length > 1 || s.type === 'cueillir' || s.type === 'porter' ? s.cibles.filter((_, i) => val[i] === '0') : s.cibles; };
    function afficher() {
      afficherImages();
      const actifs = new Set(); for (const t of travaux) { const s = courante(t.id); if (s && s.cibles && !occupe) { for (const c of servent(s)) if (!partis.has(c) || !faite(p, s)) actifs.add(c); if (s.vers) actifs.add(s.vers); } }
      const en = courante(travail); passer.hidden = true;
      for (const c of noms) { cible[c].zone.classList.toggle('cachee', !actifs.has(c) && !(coureur && jouets.has(c) && fait('jouer'))); cible[c].zone.style.zIndex = en && en.cibles && (en.cibles.includes(c) || en.vers === c) ? 906 : 901; }
      for (const m of Object.values(manivelles)) m.zone.classList.toggle('cachee', occupe || faite(p, m.s) || !T[m.s.travail].etapes.includes(m.s) || courante(m.s.travail) !== m.s);
      for (const g of Object.values(pousses)) g.zone.classList.toggle('cachee', occupe || courante(g.s.travail) !== g.s);
      for (const [k, b] of Object.entries(frottes)) b.zone.classList.toggle('actif', travail === E[k].travail && courante(travail) === E[k]);
      prises.maj(); if (main.occupee) lueurs.eteindre();
      main.apres(annoncer);
    }
    /* Consigne, contours et suite : seulement quand la main a fini son geste. */
    function annoncer() {
      if ((echange && !echange.rendu) || envois.length) { if (prises.tenu && !repos) { consigne.dire(jeu.avecNoms(avis || phrase())); if (barre) barre.maj(travail, fait, (id) => !libre(id)); } return; }
      const s = courante(travail), tenu = logique(prises.tenu), actif = !occupe && s, pretes = actif && (!s.objet || tenu === s.objet);
      for (const cle of Object.keys(liste)) lueurs.montrer('o-' + cle, actif && s.objet === logique(cle) && tenu !== s.objet && (!cle.includes('#') || !pris(logique(cle), Number(cle.split('#')[1]))));
      const val = actif && lire(p, s);
      for (const c of noms) lueurs.montrer('c-' + c, pretes && s.cibles && (s.type === 'porter' ? (charge ? c === s.vers : s.cibles.includes(c) && val[s.cibles.indexOf(c)] === '0') : s.type === 'cueillir' ? s.cibles.includes(c) && val[s.cibles.indexOf(c)] === '0' : servent(s).includes(c)));
      for (const [k, m] of Object.entries(manivelles)) lueurs.montrer('r-' + k, pretes && s === m.s);
      for (const [k, g] of Object.entries(pousses)) lueurs.montrer('g-' + k, pretes && s === g.s);
      if (barre) barre.maj(travail, fait, (id) => !libre(id));
      if (repos) return;
      passer.hidden = !actif || s.type !== 'attendre'; consigne.dire(jeu.avecNoms(avis || phrase()));
      main.montrer(exemple()); clearTimeout(minuteur);
      if (!prochain()) { if (!fin) { fin = true; plusTard(decouverte, 2000); } } else if (!s) minuteur = plusTard(() => { travail = prochain(); afficher(); }, 1700);
    }
    /* Ce que la main mime quand l'enfant ne sait pas quoi faire. */
    function exemple() {
      const s = courante(travail); if (occupe || !s) return null;
      if (s.objet && logique(prises.tenu) !== s.objet) return prises.exemple(Object.keys(liste).find((c) => logique(c) === s.objet && (!c.includes('#') || !pris(s.objet, Number(c.split('#')[1])))));
      if (s.type === 'tourner') { const a0 = angle[s.id] || 0, m = manivelles[s.id]; return Array.from({ length: 9 }, (_, i) => ({ ...m.poignee(a0 + i * Math.PI / 4), pose: 'poing', objet: null, droit: true, duree: 170 })); }
      if (s.type === 'attendre') return null;
      if (s.type === 'glisser') { const [x, y] = pousses[s.id].milieu(); return [{ x, y, pose: 'ouverte', objet: null, duree: 500 }, { x: x - s.de * .8, y, duree: 900 }]; }
      if (s.type === 'frotter') { const [x, y, l, k] = M[s.boue].pos; return [[.3, .3], [.7, .3], [.35, .45], [.7, .5]].map(([u, v]) => ({ x: x + u * l, y: y + v * k, bout: true, duree: 550 })); }
      if (charge) { const [x, y] = cible[s.vers].pt; return [{ x: x + .02, y: y - .06, bout: true, duree: 700 }, { x, y: y - .02, bout: true, tourne: -20, duree: 300 }]; }
      const c = servent(s)[0], [x, y] = cible[c].pt, bout = s.type === 'porter' || (s.type === 'outil' && s.geste !== 'arroser' && s.geste !== 'verser' && s.geste !== 'semer');
      if (s.puise) return puiser(s, [x, y]).map(({ fait: _, ...pas }) => pas);
      if (s.type === 'cueillir') { const [bx, by] = cible[s.vers].pt; return [{ x, y, pose: 'pince', objet: null, duree: 600 }, { x: bx, y: by - .03, duree: 800 }]; }
      return [{ x: x + (s.geste === 'arroser' ? -.09 : 0), y: y - (s.objet && !bout ? .11 : .02), bout, ...(s.objet ? {} : { pose: s.geste === 'caresser' || s.geste === 'appuyer' ? 'ouverte' : 'poing', objet: null }), duree: 800 }, { x: x + (s.geste === 'arroser' ? -.09 : .01), y: y - (s.objet && !bout ? .10 : 0), bout, tourne: s.objet && !bout ? 18 : 0, duree: 350 }];
    }

    /* --- Fin --- */
    /* Dernier geste : le produit, le panier et la découverte à montrer partent dans la même sauvegarde. */
    function noter() {
      avis = ''; if (!prochain() && !p.fini) { occupe = true; S.finirLieu(f, def.id, { gain: rec.gain || {}, paniers: rec.paniers ?? 1, cle: rec.cle || null }); }
      jeu.enregistrer(); afficher();
    }
    function decouverte() {
      const n = f.dues[def.id] || 0;
      window.Decouvertes.montrer(e, def.serie || def.id, f.decouvertes[def.serie || def.id], () => { S.solder(f, def.id); jeu.enregistrer(); saluer(); }, n);
    }
    function saluer() {
      consigne.remove(); if (barre) barre.remove(); for (const a of animaux) { a.attention = 3; }
      mot = A.repos(jeu, def.id, e, jeu.avecNoms(motFin()), def.libre ? bouton('Encore', 'jouer', () => { S.reveiller(f, def.id, true); jeu.enregistrer(); jeu.rejouer(); }) : null);
      jeu.retour.focus({ preventScroll: true });
    }
    const motFin = () => {
      const gain = p.vrai && rec.gain ? Object.entries(rec.gain).map(([k, n]) => window.Reserve.compter(k, n)) : [];
      return [valeur(def.fin, f, rec.id), !p.vrai ? 'Avec les ingrédients de ta ferme, tu pourras en garder.' : gain.length ? `Dans ta réserve : ${gain.join(' et ')} de plus.` : ''].filter(Boolean).join(' ');
    };

    /* --- Les animaux vivent --- */
    for (const a of animaux) {
      const q = M[a.piece], i = a.n === undefined ? '' : '-' + a.n;
      const os = (n, l, d) => (P[n + '0' + i] && P[n + '1' + i] ? { p: P[n + '0' + i], q: P[n + '1' + i], l, d, a: 0 } : null);
      a.os = { oreille: os(P['or0' + i] ? 'or' : 'oreille', a.oreille || .016, .7), tete: os('tete', a.tete || .10, .5), cou: os('cou', a.cou || .15, .95), queue: os('queue', a.queue || .02, .9) }; if (a.os.queue && window.Betes[`${IMG}${scene}/${a.image || a.piece}-queue.webp`]) a.os.queue.seul = true;
      a.liste = Object.values(a.os).filter(Boolean); const c = P['corps' + i] || [q.pos[0] + q.pos[2] * .45, q.pos[1] + q.pos[3] * .45];
      a.souffle = { x: c[0], y: c[1], rx: q.pos[2] * .28, ry: q.pos[3] * .2, a: 0 };
      a.corps = theatre.ajouter({ source: `${IMG}${scene}/${a.image || a.piece}.webp`, pos: q.pos, os: a.liste, souffle: a.souffle, grille: [40, 32] });
      a.mimiques = window.Marionnettes.animer(decor,a.corps,def.id,a.n);
      if (def.id==='petits') {
        const [u,v] = {veau:[.805,.175],agneau:[.753,.189],poulain:[.81,.22],chevreau:[.738,.145],lapereau:[.76,.44],poussin:[.82,.16],oison:[.77,.093]}[scene.split('-')[1]];
        if (scene.includes('agneau')) a.corps.tenue = .25;
        a.corps.yeux = [[(.1+u)/1.2,(.16+v)/1.23,.032,.029]];
      }
      if (a.boue) a.sale = theatre.ajouter({ source: a.boue.toile, pos: a.boue.pos || M[etapes.find((s) => s.type === 'frotter' && s.sur === a.piece).boue].pos, os: a.liste, souffle: a.souffle, grille: [40, 32] });
      Object.assign(a, { attention: 0, bouchee: entre(.5, 2), mange1: 0, cO: entre(1, 3), tO: 9, cQ: entre(1, 3), tQ: 9, phase: entre(0, 6) });
      const t = P['tete1' + i] || P['nez' + i] || c, zone = h('button.zone.corps', { type: 'button', 'aria-label': jeu.avecNoms(`Caresser ${a.nom}`), style: { ...place([t[0] - .06, t[1] - .08, .12, .16]), zIndex: 1 }, onclick: () => {
        if (main.occupee || charge) return; a.attention = 3; a.mimiques.toucher(); a.repos = a.sommeil = 0; crier(a, .6);
        if (!prises.tenu) main.faire([{ x: t[0] - .03, y: t[1] - .03, pose: 'ouverte', objet: null, duree: 320 }, { x: t[0] + .01, y: t[1], tourne: -8, duree: 300 }, { x: t[0] - .03, y: t[1] - .03, duree: 300 }]);
      } }); decor.append(zone);
      a.zoneTete = zone; a.pointTete = t;
      if (def.id==='chat' || def.id==='niche') a.table = window.Repas.creer(decor, def.id, a.image.replace('bete-',''), a, fond(def,f), images);
    }
    const crier = (a, v) => { if (a.cri) window.Sons.jouer(a.cri[0], v, a.cri[1] || 1); };
    const reagir = (s) => {
      if (s.geste==='biberon') {
        const vide = decor.querySelector('.biberon-vide');
        if (vide) vide.style.clipPath = 'inset(36% 6% '+(64-20*voir.n('repas'))+'% 6% round 8%)';
      }
      if (s.geste==='caresser' || s.geste==='biberon') for (const a of animaux) {
        a.mimiques.toucher(); a.attention = 1.3;
        if (s.geste==='biberon') a.teteLait = 1;
      }
      if ((s.grain==='eau' || s.geste==='arroser') && animaux.length) {
        onde = 1.5;
        if (faite(p,s)) animaux[0].soif = 4;
      }
      if (def.id==='petits' && s.id==='repas' && faite(p,s)) animaux[0].repos = 6;
      if (s.content && !s.jouet && faite(p,s) && animaux.length) {
        const [x,y] = animaux[0].os.cou?.q || [.5,.5];
        window.Marionnettes.rapprocher(decor,x,y);
      }
      if (s.content && faite(p, s)) for (const a of animaux) { a.attention = a.table && s.id==='repas' ? .7 : 2.6; if (!s.jouet) a.mimiques.toucher(); crier(a, .55); } };
    function vivre(a, dt, t) {
      const { cou, tete, oreille, queue } = a.os, v = a.vie || {}; t += a.phase; a.souffle.a = calme() ? 0 : (v.souffle || .004) * Math.sin(t * 1.6);
      a.attention = Math.max(0, a.attention - dt); a.bouchee -= dt;
      if (a === animaux[0] && (echange || envois.length)) renvoyer(a, dt);
      const nourri = a.repas && a.repas(voir);
      if (nourri && !a.attention && a.bouchee <= 0) { a.mange1 = a.mange1 ? 0 : 1; a.bouchee = a.mange1 ? entre(3, 5) : entre(4, 8); }
      if (!nourri || a.attention) a.mange1 = 0;
      if (a.table) a.mange1 = 0;      // le chat et le chien mangent dans leur gamelle, pas assis
      const m = a.mange1, vif = calme() ? 0 : 1, sens = v.sens || 1, baisse = v.baisse ?? .45;
      const contact = cou && baisse > 0 ? doux((cou.a * sens / baisse - .55) / .3) : 1;
      a.teteLait = Math.max(0,(a.teteLait||0)-dt);
      const mimiques = a.mimiques;
      mimiques.pas(dt,!vif,!a.attention && !m && !prises.tenu && !echange,a.sale,(a.teteLait || m*contact)*Math.sin(t*10));
      if (a.repos) {
        a.repos = echange || ((main.occupee || prises.tenu) && a.repos<4) ? 0 : Math.max(0,a.repos-dt);
        a.sommeil = vif*doux((5-a.repos)/1.4)*doux(a.repos/.7);
        a.corps.ferme = Math.max(a.corps.ferme,a.sommeil);
        a.souffle.a *= .6;
      }
      const compagnon = Boolean(a.table), table = a.table;
      let auBol = false;
      if (compagnon) {
        // Il mange ou boit seulement quand l'enfant a les mains libres, et revient s'asseoir pour la brosse, les caresses et le jeu.
        const libre = vif && !a.attention && !prises.tenu && !echange && !envois.length && !main.occupee;
        const faim = nourri && (a.reste||0)<1 && !['jouer','caresser','brosser'].includes(travail);
        // Interrompu pendant qu'il boit : il a assez bu. La caresse et le jeu l'attendent assis.
        if ((!libre && table.parti && (table.vers || table.lieu)==='bol') || travail==='caresser' || travail==='jouer') a.soif = 0;
        if (echange) table.arreter();
        else auBol = table.jouer(dt, !libre ? 'coussin' : a.soif>0 ? 'bol' : faim ? 'gamelle' : 'coussin', libre ? 1 : 1.7) && table.penche===1;
        if (auBol && table.lieu==='bol') { a.soif = Math.max(0,a.soif-dt); if (onde<=0) onde = 1; }
        const [x,y] = table.tete(a.pointTete);
        a.zoneTete.style.translate = (100*x/.12)+'% '+(100*y/.16)+'%';
      }
      if (a===animaux[0] && vif && (compagnon ? auBol && table.lieu==='gamelle' : m && contact>.7)) {
        const repas = images['croq'+voir.n('repas')] || images['foin'+voir.n('foin')] || images['grain'+voir.n('grain')];
        if (repas && (!a.reste || a.reste<1)) {
          a.reste = Math.min(1,(a.reste||0)+dt*(compagnon ? .09 : .068));
          repas.style.transformOrigin = '50% 59%';
          repas.style.scale = '1 '+(1-.48*a.reste);
        }
      }
      const tire = m && vif ? Math.min(.03, baisse * .12) * contact * (1 + Math.sin(t * 2.8)) : 0;
      if (cou) articuler(cou, a.sommeil ? .21*a.sommeil : a.joue ? .26 * a.joue : sens * (m ? baisse - tire : a.attention ? -(v.leve ?? .08) : vif * .035 * Math.sin(t * .5) + mimiques.nez), a.joue ? 13 : 6, dt);
      if (tete) articuler(tete, a.joue ? .27 * a.joue : sens * (m ? (v.nez ?? .15) + tire * 1.5 : a.attention ? -.06 + vif * .03 * Math.sin(t * 3) : vif * .05 * Math.sin(t * .37 + 1)), a.joue ? 15 : 8, dt);
      if (!vif) { if (oreille) oreille.a = 0; if (queue) queue.a = 0; return; }
      a.cO -= dt; if (a.cO < 0) { a.cO = entre(2, 6); a.tO = 0; } a.tO += dt; if (oreille) oreille.a = .25 * window.Marionnettes.oreille(a.tO);
      a.cQ -= dt; if (a.cQ < 0) { a.cQ = entre(3, 8); a.tQ = 0; } a.tQ += dt; if (queue) queue.a = (def.id==='niche' ? .19 : .05)*Math.sin(11*t)*(mimiques.plaisir+mimiques.elan) + .03 * Math.sin(t * 1.1) + (a.tQ < 2 ? Math.sin(Math.PI * a.tQ / 2) * (v.queue ?? .28) * Math.sin(a.tQ * 5.2) : 0);
    }

    /* --- Ce qui coule, tombe ou vole --- */
    const TEINTES = { eau: ['rgba(196,226,242,.9)'], lait: ['#fffdf5', '#efe8d8'], jus: ['#e8b23a', '#f3c95e'], soupe: ['#d9822b', '#eda04a'], miel: ['#d98a12', '#f0ac34'], ble: ['#d9a441', '#c98f2c', '#e6bb62'], farine: ['#fbf7ee', '#efe8d9'], grain: ['#d9a441', '#c98f2c'], croquette: ['#8a5226', '#6d3d1a'], graine: ['#e2cf9c', '#cbb27a'], terre: ['#4a3220', '#5d4129'], feuille: ['#a8501c', '#c9922a', '#7b3a16'], sel: ['#ffffff'], tournesol: ['#2d2926', '#57504a'], fumee: ['rgba(236,236,232,.35)'] };
    const LIQUIDES = ['eau', 'lait', 'jus', 'miel', 'soupe'];
    const chutes = [], grains = []; let W = 0, H = 0, res = 1, propre = true, temps = 0;
    function couler(quoi, x, y0, y1, ms) { chutes.push({ quoi, x, y0, y1, t: 0, duree: calme() ? 0 : ms / 1000 }); }
    function fumer(x, y) { if (!calme()) for (let i = 0; i < 16; i++) grains.push({ x: x + entre(-.01, .02), y: y + entre(-.02, .01), vx: entre(.01, .05), vy: entre(-.07, -.02), t: entre(.9, 1.8), l: entre(.008, .016), gonfle: 1.8, c: TEINTES.fumee[0] }); }
    function poussiere(x, y, long) { if (calme() || long < .002) return; for (let i = 0; i < 2 && grains.length < 90; i++) grains.push({ x: x + entre(-.03, .03), y: y + entre(-.02, .03), vx: entre(-.05, .05), vy: entre(-.04, .02), g: .1, t: entre(.5, .9), l: entre(.0012, .0032), c: 'rgba(120,88,55,.6)' }); }
    const observateur = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; res = Math.min(2, devicePixelRatio || 1); effets.width = W * res; effets.height = H * res; });
    observateur.observe(decor);
    let onde = 0;
    function dessiner(dt) {
      temps += dt; bouge = Math.max(0, bouge - dt);
      const s = courante(travail); if (s && s.type === 'tourner' && bouge > 0) { if (s.bruit) window.Sons.tenir(s.bruit, .3, 1); if (s.coule && voir.n(s.id) >= (s.apres || 0)) for (const [q, a, b] of [s.coule]) if (!chutes.some((c) => c.suite)) chutes.push({ quoi: q, x: P[a][0], y0: P[a][1], y1: P[b] ? P[b][1] : P[a][1] + .07, t: 0, duree: .3, suite: true }); }
      if (def.vol) def.vol({ grains, temps, dt, P, voir, W, H });
      const actif = onde>0 || chutes.length || grains.length || def.vol; if (!actif && propre) return; propre = !actif;
      const c = effets.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, effets.width, effets.height); c.setTransform(res, 0, 0, res, 0, 0);
      if (onde>0) {
        onde -= dt;
        const q = M.eau || M.propre;
        if (q && !calme()) {
          const [x,y,l,h] = q.pos;
          window.Marionnettes.ondes(c,W,H,x+l*.5,y+h*.45,l*.23,onde);
        }
      }
      for (let i = chutes.length; i--;) {
        const q = chutes[i]; q.t += dt; if (q.suite && bouge > 0) q.t = Math.min(q.t, .15); if (q.t > q.duree) { chutes.splice(i, 1); continue; }
        const T1 = TEINTES[q.quoi] || TEINTES.terre;
        if (LIQUIDES.includes(q.quoi)) {
          window.Sons.tenir('eau', q.quoi === 'miel' ? .06 : .25, q.quoi === 'eau' ? 1 : .8); const k = Math.min(1, q.t / .12), fin1 = Math.max(0, (q.t - q.duree + .15) / .15);
          if (q.quoi === 'eau') { c.strokeStyle = T1[0]; c.lineWidth = W * .0017; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j < 14; j++) { const a = (q.x + entre(-.018, .018)) * W, b = entre(q.y0, q.y1) * H; c.moveTo(a, b); c.lineTo(a, b + H * .016); } c.stroke(); } else {
            const y0 = (q.y0 + (q.y1 - q.y0) * fin1) * H, y1 = (q.y0 + (q.y1 - q.y0) * k) * H, l = W * (q.quoi === 'miel' ? .0085 : .0065), g = c.createLinearGradient(q.x * W - l, 0, q.x * W + l, 0); g.addColorStop(0, T1[0]); g.addColorStop(.45, T1[1]); g.addColorStop(1, T1[0]);
            c.fillStyle = g; c.beginPath(); c.moveTo(q.x * W - l * .6, y0); const o = Math.sin(temps * 14) * l * .12; c.quadraticCurveTo(q.x * W - l * .35 + o, (y0 + y1) / 2, q.x * W - l * .3, y1); c.lineTo(q.x * W + l * .3, y1); c.quadraticCurveTo(q.x * W + l * .35 + o, (y0 + y1) / 2, q.x * W + l * .6, y0); c.fill();
          }
        } else for (let j = 0; j < 4 && grains.length < 240; j++) grains.push({ x: q.x + entre(-.014, .014), y: q.y0 + entre(-.01, .01), vx: entre(-.02, .02), vy: entre(.02, .1), g: 1.5, sol: q.y1 + entre(-.004, .012), t: 1.2, l: q.quoi === 'farine' || q.quoi === 'sel' ? entre(.0008, .0018) : entre(.0014, .0026), c: T1[Math.floor(Math.random() * T1.length)] });
      }
      for (let i = grains.length; i--;) { const g = grains[i]; g.t -= dt; g.vy += (g.g || 0) * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.t <= 0 || (g.sol && g.y > g.sol)) { grains.splice(i, 1); continue; } c.fillStyle = g.c; c.beginPath(); c.arc(g.x * W, g.y * H, g.l * W * (g.gonfle ? 1 + (g.gonfle - g.t) * 3 : 1), 0, 7); c.fill(); }
      if (def.dessin) def.dessin(c, { W, H, temps, P, voir, calme: calme() });
    }
    let dernier = 0;
    function boucle(t) {
      if (!vivant) return; const dt = Math.min(.05, (t - (dernier || t)) / 1000); dernier = t;
      if (animaux.length) { for (const a of animaux) { vivre(a, dt, temps + dt); if (a.disparait && a.sale) { a.sale.opacite = Math.max(0, a.sale.opacite - dt * 1.7); if (!a.sale.opacite) a.sale.visible = false; } } theatre.dessiner(); }
      dessiner(dt); trame = requestAnimationFrame(boucle);
    }
    trame = requestAnimationFrame(boucle);

    e.quitter = () => { vivant = false; cancelAnimationFrame(trame); clearTimeout(minuteur); observateur.disconnect(); if (theatre) theatre.quitter(); if (coureur) coureur.quitter(); main.quitter(); if (mot) mot.quitter(); };
    e.essai = { avance, p, etapes, travaux, courante: () => courante(travail), cible, prises, main };      // pour les essais automatiques
    afficher();
    if (repos) { plusTard(() => { if (Object.hasOwn(f.dues, def.id)) decouverte(); else saluer(); }, 300); }
    return e;
  }

  window.Parcours = { definir, DEFS, ecran, resume, recette, taille, pieces };
})();
