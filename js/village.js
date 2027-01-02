/* Le marché du village : choisir une commande, préparer les produits, charger la remorque, rouler, installer l'étal et servir. Puis décorer son étal, sans rien devoir.
   Les règles sont dans js/projets.js, les débits dans js/sauvegarde.js, la route dans js/route.js. Images : outils/blender/jeu_village.py et jeu_caisses.py.
   Chaque geste validé est gardé : on peut partir à tout moment et retrouver la même étape. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, P = window.Projets, { place, calme, borner } = A, IMG = 'images/village/';
  const M = () => window.VillageMorceaux, R = () => window.Reserve;
  const minuscule = (t) => t.replace(/^./, (x) => x.toLowerCase()), liste = (L) => L.join(', ').replace(/, ([^,]*)$/, ' et $1');
  const NOMS_LIEUX = { moulin: 'Le moulin', cuisine: 'La cuisine', fromagerie: 'La fromagerie', champs: 'Les champs', etable: 'L’étable', pre: 'Le pré', verger: 'Le verger', rucher: 'Le rucher', potager: 'Le potager' };
  const IC_LIEUX = { moulin: 'l-moulin', cuisine: 'l-cuisine', fromagerie: 'l-fromagerie', champs: 'moissonneuse', etable: 'vache', pre: 'mouton', verger: 'l-verger', rucher: 'l-rucher', potager: 'carotte' };
  const AU = { moulin: 'au moulin', cuisine: 'à la cuisine', fromagerie: 'à la fromagerie', champs: 'aux champs', etable: 'à l’étable', pre: 'au pré', verger: 'au verger', rucher: 'au rucher', potager: 'au potager' };
  const OCCUPE = { soupe: 'ta soupe', pain: 'ton pain', farine: 'ta farine', beurre: 'ton beurre', fromage: 'ton fromage' };

  /* --- Les images --- Un élément se pose à un emplacement : même point d'appui, et un peu plus grand s'il est plus près. */
  function cadreElement(id, ou) {
    const { pos, points, ref, taille } = M(), [x, y, l, k] = pos[id], [rx, ry] = ref[id], type = P.ELEMENTS[id].type; if (type === 'nappe' || type === 'auvent') return { pos: [x, y, l, k], pied: .5 };
    const p = points[ou], t = taille[ou] || 1, y0 = type === 'toit' ? ry : p[1]; return { pos: [p[0] - (rx - x) * t, y0 - (ry - y) * t, l * t, k * t], pied: (rx - x) / l };
  }
  const PROFONDEUR = { auvent: 3, 'toit-g': 4, 'toit-d': 4, 'sol-g': 2, 'sol-d': 2, nappe: 5, 'comptoir-g': 6, 'comptoir-d': 6, 'sol-ag': 20, 'sol-ad': 20 };
  function dessinElement(id, ou, miroir) {
    const im = image(`${IMG}${id}.webp`, '', 'morceau'), c = cadreElement(id, ou); im.classList.add('visible'); im.dataset.nom = id; im.dataset.type = P.ELEMENTS[id].type;
    Object.assign(im.style, place(c.pos), { zIndex: PROFONDEUR[ou] || 5, transformOrigin: `${c.pied * 100}% 50%`, transform: miroir ? 'scaleX(-1)' : '' }); return im;
  }
  const dessinDecor = (decor) => Object.entries(decor).map(([id, q]) => dessinElement(id, q.ou, q.m));
  const fond = () => h('div.decor', {}, image('images/decors/4x3/village.webp', 'La place du village : un étal de bois, une fontaine et des maisons de couleur'));
  /* La vue de l'étal, pour l'album vivant. */
  const vue = (decor) => h('div.decor.vue-etal', {}, image('images/decors/4x3/village.webp', ''), dessinDecor(decor));
  /* Quatre places sur le comptoir, entre les éléments fixes. */
  const COMPTOIR = [0, 1, 2, 3].map((i) => [.345 + i * .1035, .572]);
  const voisin = (f, no) => [1, 2, 3, 4].filter((n) => n !== f.avatar)[no % 3];

  function socle(jeu, decor, classe = '', cadre = [.06, .96]) {
    const consigne = A.consigne(), e = h('section.ecran.scene.atelier.au-village.panneau' + classe, {}, decor, h('header.haut', {}, jeu.retour, consigne)), main = A.main(decor, jeu.ferme.avatar, .15), suites = []; let vivant = true;
    e.cadre = cadre; e.quitter = () => { vivant = false; main.quitter(); suites.forEach((fn) => fn()); };
    return { e, decor, consigne, main, suites, vivant: () => vivant, plusTard: (fn, ms) => setTimeout(() => { if (vivant) fn(); }, calme() ? Math.min(ms, 200) : ms),
      panneau(titre, phrase, corps, boutons = [], ic = 'l-marche') { const v = h('div.voile.clair', {}, h('div.decouverte.large', { role: 'group', 'aria-label': titre }, h('header', {}, icone(ic), h('h2', {}, titre), ecouter(`${titre}. ${phrase}`, 'la phrase')), h('p.question', {}, phrase), corps, boutons.length ? h('div.rangee.fin', {}, boutons) : null)); e.append(v); const b = v.querySelector('.premier, .champ-carte'); if (b) b.focus({ preventScroll: true }); return v; } };
  }
  /* Glisser une pièce, ou la toucher puis toucher sa place : les deux marchent partout. lacher(x, y) en fraction du décor ; toucher() : le doigt n'a pas bougé. */
  function glisser(b, decor, { permis, prendre, bouger, lacher, toucher }) {
    let d = null; const ou = (ev) => { const r = decor.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]; };
    b.addEventListener('pointerdown', (ev) => { if (ev.button || !ev.isPrimary || !permis()) return; ev.preventDefault(); d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, bouge: false }; try { b.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } prendre(); });
    b.addEventListener('pointermove', (ev) => { if (!d || ev.pointerId !== d.id) return; if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 10) d.bouge = true; if (d.bouge) bouger(...ou(ev)); });
    const fin = (ev) => { if (!d || ev.pointerId !== d.id) return; const q = d; d = null; if (ev.type === 'pointercancel') { lacher(null); return; } if (q.bouge) lacher(...ou(ev)); else toucher(); }; b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin);
    b.addEventListener('click', (ev) => { if (!ev.detail && permis()) { prendre(); toucher(); } });
  }
  /* Une validation : tout est enregistré ensemble, ou rien ne change. */
  function valider(jeu, L, fn, suite) {
    const r = jeu.valider(fn); if (r === 'oui') { suite(); return true; }
    if (r === 'echec') L.panneau('Ce n’est pas encore gardé', 'L’appareil n’a pas pu enregistrer. Rien n’est perdu, essaie encore.', null, [bouton('Essayer encore', 'retourner', () => jeu.rejouer(), '.premier')]);
    return false;
  }

  /* --- 1. Choisir --- */
  /* Prendre une commande. S'il y en a déjà une, rien ne change sans un oui. */
  function commander(jeu, L, id) {
    const c0 = jeu.ferme.projets.village.cours, niveau = (g) => Math.min(2, g.projets.village.faits); if (!c0) { valider(jeu, L, (g) => S.commander(g, id, niveau(g)), () => jeu.rejouer()); return; }
    jeu.demander('Changer de commande ?', `Tu laisses « ${P.idee(c0.id).nom} ». Tes produits restent dans ta réserve, et ton étal garde sa décoration.${c0.etape === 'preparer' ? '' : ' Tes caisses seront à ranger de nouveau.'}`, 'Oui, changer', 'retourner', () => valider(jeu, L, (g) => S.remplacerCommande(g, id, niveau(g)), () => jeu.rejouer()));
  }
  /* Le marché sur mesure : un habitant donne deux idées, l'enfant cherche un produit pour chacune. Plusieurs réponses sont bonnes, et toutes se font vraiment aujourd'hui. */
  function composer(jeu) {
    const f = jeu.ferme, v = f.projets.village, m = P.surMesure(f); if (!m) return choisir(jeu);
    const decor = fond(); decor.append(...dessinDecor(v.decor)); const L = socle(jeu, decor), pris = [null, null], mot = `${m.familles[0][0]}. Et ${minuscule(m.familles[1][0])}.`;
    const souhaits = m.familles.map(([nom]) => h('div.souhait', {}, h('span', {}, nom), h('i', {}))), choix = h('div.choix-produits', { role: 'group', 'aria-label': 'Les produits' }), dit = h('p.reponse-mesure', { role: 'status' }, 'Touche deux produits.');
    const dire = (t) => { dit.textContent = t; window.Voix.dire(t); }, va = (a, b) => m.paires.some((p) => p[0] === a && p[1] === b);
    const fini = bouton('C’est décidé', 'ok', () => { window.Voix.arreter(); commander(jeu, L, P.composer(pris[0], pris[1], m.trace, m.d)); }, '.premier');
    function toucher(k) {
      const i = m.familles.findIndex(([, l]) => l.includes(k)), nom = P.PORTIONS[k][0].replace(/^./, (x) => x.toUpperCase()); window.Sons.jouer('prendre', .5);
      if (i < 0) { dire(`${nom} ? Ce n’est pas une de ses deux idées. Cherche encore.`); return; }
      const essai = pris.slice(); essai[i] = pris[i] === k ? null : k; if (essai[0] && essai[1] && !va(...essai)) { dire('Tu ne peux pas préparer les deux en ce moment. Essaie un autre produit.'); return; }
      pris[i] = essai[i]; dire(pris[0] && pris[1] ? `${P.PORTIONS[pris[0]][0].replace(/^./, (x) => x.toUpperCase())} et ${P.PORTIONS[pris[1]][0]} : c’est une bonne idée !` : pris[i] ? 'Oui ! Cherche l’autre produit.' : 'Touche deux produits.'); maj();
    }
    /* Mélangés, toujours dans le même ordre pour la même commande. */
    const L1 = [...new Set([...m.familles[1][1], ...m.autres, ...m.familles[0][1]])].sort((a, b) => a.localeCompare(b)), T = L1.map((_, i) => L1[(i + v.faits) % L1.length]);
    choix.append(...T.map((k) => { const b = h('button.produit-mesure', { type: 'button', onclick: () => toucher(k) }, R().dessin(k), h('small', {}, P.PORTIONS[k][0])); b.dataset.k = k; return b; }));
    function maj() { souhaits.forEach((s, i) => { s.classList.toggle('faite', Boolean(pris[i])); s.lastChild.replaceChildren(pris[i] ? R().dessin(pris[i]) : '?'); }); for (const b of choix.children) b.setAttribute('aria-pressed', String(pris.includes(b.dataset.k))); fini.disabled = !(pris[0] && pris[1]); }
    maj(); L.consigne.dire('Compose ta commande.'); L.panneau('Un habitant voudrait…', mot, h('div.sur-mesure', {}, h('div.souhaits', {}, souhaits), choix, dit), [bouton('Retour', 'retour', () => { window.Voix.arreter(); jeu.montrer(v.cours ? 'autres' : null); }, '.doux'), fini]);
    L.e.classList.add('a-composer'); L.e.essai = { m, toucher, pris }; return L.e;
  }
  let page = 0; const petit = window.matchMedia('(max-height: 599px), (max-width: 899px)');
  function choisir(jeu, autres = false) {
    const f = jeu.ferme, v = f.projets.village, decor = fond(); decor.append(...dessinDecor(v.decor)); const L = socle(jeu, decor);
    const c0 = v.cours, O = P.offres(f); if (!c0 && O.join() !== v.offres.join()) { v.offres = O; jeu.enregistrer(); }
    /* Regarder les autres idées ne change rien : la commande commencée attend, jusqu'à ce que l'enfant dise oui. */
    const T = P.possibles(f).filter((id) => !c0 || id !== c0.id), par = petit.matches ? 2 : 3, pages = Math.max(1, Math.ceil(T.length / par)); page %= pages; const vus = autres ? T.slice(page * par, page * par + par) : O;
    const question = !autres ? 'Que veux-tu préparer ?' : !T.length ? 'Il n’y a pas d’autre idée en ce moment.' : c0 ? `« ${P.idee(c0.id).nom} » t’attend. Voici les autres idées.` : 'Choisis l’idée qui te plaît.'; L.consigne.dire(question);
    const prendre = (id) => commander(jeu, L, id);
    const carte = (id) => { const q = P.idee(id), c = P.chemin(f, q.besoin), encore = v.traces.includes(id); return h('button.champ-carte.idee', { type: 'button', onclick: () => { window.Voix.arreter(); prendre(id); } }, h('b', {}, q.nom), image(`images/cartes/village-${id}.webp`, '', 'illustration'), h('span', {}, q.demande), h('small.etat.' + c.etat, {}, trace(c.etat === 'pret' ? 'ok' : 'route'), c.etat === 'pret' ? 'Déjà prêt' : 'À préparer', encore ? null : h('i.cadeau', { title: P.ELEMENTS[q.trace].nom }, trace('cadeau')))); };
    const mien = h('button.champ-carte.idee', { type: 'button', onclick: () => { window.Voix.arreter(); jeu.montrer('etal'); } }, h('b', {}, 'Mon étal'), image('images/cartes/village-etal.webp', '', 'illustration'), h('span', {}, 'Installe-le comme tu veux.'), h('small.etat.pret', {}, trace('ok'), 'Toujours ouvert'));
    const tard = P.plusTard(f), attendent = tard.length ? h('details.plus-tard', {}, h('summary', {}, trace('heure'), `Pour plus tard : ${tard.length}`), h('ul', {}, tard.map((t) => h('li', {}, h('b', {}, P.idee(t.id).nom), ' ', t.raison)))) : null;
    const cartes = autres ? vus.map(carte) : [...vus.map(carte), mien], reste = T.length - O.length, aller = (fn) => () => { window.Voix.arreter(); fn(); };
    const M1 = P.surMesure(f), mesure = M1 ? bouton('Composer ma commande', 'etoile', aller(() => jeu.montrer('mesure')), '.doux') : null;
    const boutons = autres ? [bouton(c0 ? 'Garder ma commande' : 'Retour', 'retour', aller(() => jeu.rejouer()), c0 ? '.premier' : '.doux'), pages > 1 ? bouton('Encore d’autres', 'idee', aller(() => { page += 1; jeu.montrer('autres'); }), '.doux') : null, mesure] : [reste > 0 ? bouton(`Voir les autres : ${reste}`, 'idee', aller(() => { page = 0; jeu.montrer('autres'); }), '.doux') : null, mesure];
    L.panneau('Le marché du village', question, [cartes.length ? h('div.trois-champs' + (cartes.length === 1 ? '.un' : cartes.length === 2 ? '.deux' : ''), {}, cartes) : null, attendent], boutons.filter(Boolean));
    return L.e;
  }

  /* --- 2. Préparer les produits --- */
  function preparer(jeu) {
    const f = jeu.ferme, v = f.projets.village, c = v.cours, q = P.idee(c.id), decor = fond(); decor.append(...dessinDecor(v.decor)); const L = socle(jeu, decor), p = P.prochain(f, q.besoin), pret = p.etat === 'pret';
    const reste = Object.entries(p.manque).map(([k, n]) => R().compter(k, n)), quoi = h('ul.a-preparer', {}, Object.entries(q.besoin).map(([k, n]) => { const s = Math.min(n, S.stock(f, k)); return h('li' + (s === n ? '.faite' : ''), {}, R().dessin(k), h('b', {}, `${s} sur ${n}`), s === n ? trace('ok') : null); }));
    /* Le chemin : ce qui devient quoi, et le lieu où cela se fait. */
    const voie = pret || p.etat === 'tard' ? null : h('ol.chemin-produit', {}, p.pas.slice(0, 5).map((x, i) => h('li' + (i ? '' : '.ici'), {}, x.besoin ? h('span.avant', {}, Object.entries(x.besoin).slice(0, 3).map(([k, n]) => h('span', {}, n > 1 ? h('b', {}, `${n}`) : null, R().dessin(k)))) : null, x.besoin ? trace('jouer') : null, h('span.apres', {}, R().dessin(x.produit)), h('small', {}, NOMS_LIEUX[x.lieu]))));
    let phrase, boutons;
    const abandon = bouton('Autre idée', 'idee', () => { window.Voix.arreter(); page = 0; jeu.montrer('autres'); }, '.doux');
    if (pret) { phrase = 'Tu as tout ! Les produits sont encore dans ta réserve.'; boutons = [abandon, bouton('Charger la remorque', 'jouer', () => valider(jeu, L, (g) => { g.projets.village.cours.etape = 'charger'; }, () => jeu.rejouer()), '.premier')]; }
    else if (p.etat === 'tard') { phrase = `Il manque ${liste(reste)}. ${p.raison} Ta commande t’attend.`; boutons = [abandon, p.aller ? h('button.bouton.premier', { type: 'button', onclick: () => jeu.allerProjet('village', p.aller, null) }, icone(IC_LIEUX[p.aller]), NOMS_LIEUX[p.aller]) : bouton('Décorer mon étal', 'fleur', () => jeu.montrer('etal'), '.premier')]; }
    else if (p.occupe) { const u = p.pas1.lieu; phrase = `Il manque ${liste(reste)}. Finis d’abord ${OCCUPE[p.occupe]} ${AU[u]}.`; boutons = [abandon, h('button.bouton.premier', { type: 'button', onclick: () => jeu.allerProjet('village', u, p.occupe) }, icone(IC_LIEUX[u]), `Finir ${OCCUPE[p.occupe]}`)]; }
    else { const u = p.pas1.lieu, x = p.pas1; phrase = `Il manque ${liste(reste)}. ${x.encours ? 'Continue' : 'Va'} ${AU[u]}${x.encours ? '.' : ` pour avoir ${R().nommer(x.produit)}.`}`; boutons = [abandon, h('button.bouton.premier', { type: 'button', onclick: () => jeu.allerProjet('village', u, x.produit) }, icone(IC_LIEUX[u]), NOMS_LIEUX[u])]; }
    L.consigne.dire(q.demande); L.panneau(q.nom, phrase, h('div.fiche-commande', {}, quoi, voie), boutons); return L.e;
  }

  /* --- 3. Charger la remorque --- plan[place] = numéro de la caisse. */
  function charger(jeu) {
    const f = jeu.ferme, c = f.projets.village.cours, q = P.idee(c.id), C = M().caisses, decor = h('div.decor', {}, image('images/decors/4x3/village-remorque.webp', 'La remorque, vue de côté. Sa porte est à droite.')), L = socle(jeu, decor, '.au-chargement', [.17, .93]);
    let tenue = null, occupe = false; const ou = () => (c.niveau === 2 ? ['bas-g', 'bas-d', 'dessus'] : ['fond', 'milieu', 'porte']);
    const HAUT = .585 * C.metre, point = (n) => (n === 'dessus' ? [C.points['bas-g'][0], C.points['bas-g'][1] - HAUT] : C.points[n]), boite = (i, p, t = 1) => { const [x, y, l, k] = C.pos[q.caisses[i].image], [rx, ry] = C.ref; return [p[0] - (rx - x) * t, p[1] - (ry - y) * t, l * t, k * t]; };
    const cadres = h('div.places-remorque', {}), caisses = q.caisses.map((x, i) => { const im = image(`${IMG}caisse-${x.image}.webp`, ''), b = h('button.caisse-village', { type: 'button', 'aria-label': x.nom }, im, x.sorte === 'lourde' ? image(`${IMG}${q.trace}.webp`, '', 'contenu') : null); decor.append(b); glisser(b, decor, { permis: () => !occupe, prendre: () => saisir(i), bouger: (a, d) => poserA(i, [a, d + .06], 900), lacher: (a, d) => deposer(i, a, d), toucher: () => toucher(i) }); return b; });
    decor.insertBefore(cadres, caisses[0]);
    const chez = (i) => c.plan.indexOf(i), dansPlan = (i) => chez(i) >= 0;
    const centre = (n) => { const p = point(ou()[n]); return [p[0], p[1] - .05]; };
    function poserA(i, p, z, t = 1) { const [x, y, l, k] = boite(i, p, t), b = caisses[i]; Object.assign(b.style, place([x, y, l, k]), { zIndex: z }); }
    function saisir(i) { window.Sons.jouer('prendre', .5); caisses[i].classList.add('tenue'); }
    function proche(x, y) { let m = -1, d = .16; ou().forEach((_, n) => { const [a, b] = centre(n), e = Math.hypot(a - x, (b - y) * .75); if (e < d) { d = e; m = n; } }); return m; }
    /* Poser à une place déjà prise échange les deux caisses. */
    function mettre(i, n) { const avant = chez(i), autre = c.plan[n]; if (avant >= 0) c.plan[avant] = autre; c.plan[n] = i; if (c.niveau === 2 && c.plan[2] !== null && c.plan[0] === null) { c.plan[0] = c.plan[2]; c.plan[2] = null; } tenue = null; window.Sons.jouer('bois'); jeu.enregistrer(); dessiner(); }
    function deposer(i, x, y) { caisses[i].classList.remove('tenue'); if (x === null || x === undefined) { dessiner(); return; } const n = proche(x, y); if (n >= 0) mettre(i, n); else { if (dansPlan(i)) { c.plan[chez(i)] = null; jeu.enregistrer(); } tenue = null; dessiner(); } }
    function toucher(i) { caisses[i].classList.remove('tenue'); if (tenue !== null && tenue !== i && dansPlan(i)) { mettre(tenue, chez(i)); return; } tenue = tenue === i ? null : i; dessiner(); }
    const pret = bouton('En route !', 'route', () => { const r = P.jugerPlan(c.id, c.niveau, c.plan); if (r) { refuser(r); return; } partir(); }, '.valider');
    const niveaux = h('div.niveaux-village', { role: 'radiogroup', 'aria-label': 'Ta façon de charger' }, P.NIVEAUX.map((n, i) => h('button.pastille', { type: 'button', role: 'radio', onclick: () => { if (occupe || c.niveau === i) return; c.niveau = i; c.plan = [null, null, null]; tenue = null; jeu.enregistrer(); dessiner(); } }, trace(['main', 'idee', 'etoile'][i]), n))); L.e.append(niveaux, pret);
    function refuser([n, phrase]) { L.consigne.dire(phrase); window.Sons.jouer('prendre', .4); if (Number.isInteger(n) && c.plan[n] !== null) { const b = caisses[c.plan[n]]; b.classList.add('non'); L.plusTard(() => b.classList.remove('non'), 900); } }
    function dessiner() {
      const O = ou(); cadres.replaceChildren(...O.map((n, k) => { const i = c.niveau === 0 ? k : null, b = boite(i === null ? q.caisses.findIndex((x) => x.sorte !== 'lourde') : i, point(n)), vide = c.plan[k] === null, el = h('button.place-caisse' + (vide ? '' : '.pleine') + (tenue !== null ? '.cible' : ''), { type: 'button', 'aria-label': { fond: 'La place du fond', milieu: 'La place du milieu', porte: 'La place près de la porte', 'bas-g': 'En bas à gauche', 'bas-d': 'En bas, près de la porte', dessus: 'Sur la caisse de gauche' }[n], tabindex: tenue === null ? '-1' : '0', onclick: () => { if (tenue !== null && !occupe) mettre(tenue, k); } }, i !== null && vide ? image(`${IMG}caisse-${q.caisses[i].image}.webp`, '', 'silhouette-caisse') : null); Object.assign(el.style, place(b)); return el; }));
      caisses.forEach((b, i) => { const n = chez(i), sol = C.points['sol' + i]; poserA(i, n >= 0 ? point(O[n]) : sol, n >= 0 ? (O[n] === 'dessus' ? 12 : 10) : 20, n >= 0 ? 1 : C.sol); b.classList.toggle('choisie', tenue === i); b.classList.toggle('brille', tenue === null && n < 0); b.setAttribute('aria-pressed', String(tenue === i)); });
      [...niveaux.children].forEach((b, i) => b.setAttribute('aria-checked', String(i === c.niveau)));
      const plein = !c.plan.includes(null); pret.hidden = !plein; pret.classList.toggle('appel', plein); const premier = q.caisses[q.premier].nom;
      L.consigne.dire(tenue !== null ? `C’est ${q.caisses[tenue].nom}. Touche sa place.` : plein ? 'Tout est chargé. En route !' : c.niveau === 0 ? 'Pose chaque caisse sur son dessin.' : c.niveau === 1 ? `On décharge d’abord ${premier}. Où mettre sa caisse ?` : 'Deux caisses en bas, une légère au-dessus.');
      const i = [0, 1, 2].find((k) => !dansPlan(k)); if (i === undefined || tenue !== null) { L.main.montrer(null); return; } const bon = P.plansBons(c.id, c.niveau)[0], [x, y] = C.points['sol' + i], [a, b] = centre(bon.indexOf(i)); L.main.montrer([{ x, y: y - .06, pose: 'ouverte', objet: null, duree: 600 }, { x: a, y: b, duree: 900 }]);
    }
    /* Qui conduit ? La route classique n'est pas touchée : celle du village est gardée à part. */
    function partir() {
      occupe = true; const classique = f.route ? ' Ton autre livraison t’attendra au même endroit.' : '', phrase = `Comment veux-tu aller au village ?${classique}`;
      const rouler = (mode) => valider(jeu, L, (g) => { const k = g.projets.village.cours; k.etape = 'route'; k.route = { dest: 'marche', phase: 'conduire', mode, charges: [true, true, true], m: [...window.Route.DEPART, .1] }; }, () => jeu.allerProjet('village', 'route'));
      L.panneau('En route !', phrase, h('div.trois-champs', {}, [['conduire', 'Je conduis', 'avancer', 'Tu tiens le tracteur du doigt.', () => rouler('conduire')], ['suivre', 'Accompagne-moi', 'route', 'Il roule, tu lis les panneaux.', () => rouler('suivre')], ['direct', 'On y est !', 'panier', 'Installe ton étal tout de suite.', () => valider(jeu, L, arriver, () => jeu.rejouer())]].map(([, nom, ic, dit, fn]) => h('button.champ-carte', { type: 'button', onclick: () => { window.Voix.arreter(); fn(); } }, trace(ic), h('b', {}, nom), h('span', {}, dit)))), [], 'remorque');
    }
    L.e.essai = { mettre, c, partir }; dessiner(); return L.e;
  }
  /* L'arrivée au village : les caisses sont posées devant l'étal. */
  function arriver(f) { const c = f.projets.village.cours; if (!c || !['charger', 'route'].includes(c.etape)) return false; c.etape = 'installer'; c.route = null; return true; }

  /* --- 4. La route est commencée --- */
  function enRoute(jeu) {
    const decor = fond(); decor.append(...dessinDecor(jeu.ferme.projets.village.decor)); const L = socle(jeu, decor); L.consigne.dire('Ta remorque est en route.');
    L.panneau('Ta remorque est en route', 'Tes caisses sont bien rangées. On continue ?', null, [bouton('On y est !', 'panier', () => valider(jeu, L, arriver, () => jeu.rejouer()), '.doux'), bouton('Continuer la route', 'jouer', () => jeu.allerProjet('village', 'route'), '.premier')], 'remorque'); return L.e;
  }

  /* --- 5. Installer l'étal, puis servir --- */
  function installer(jeu) {
    const f = jeu.ferme, v = f.projets.village, c = v.cours, q = P.idee(c.id), el = P.ELEMENTS[q.trace], articles = P.articles(c.id), decor = fond(), L = socle(jeu, decor, '.a-installer', [.13, 1]);
    let tenu = null, occupe = false; const SOL = [[.27, .93], [.50, .94], [.73, .93]], deja = { ...v.decor };
    const fixes = h('div.semis', {}), places = h('div.semis', {}), produits = h('div.semis', {}), caisses = h('div.semis', {}); decor.append(fixes, places, produits, caisses);
    const ordre = c.plan, chezQui = (k) => { let vu = articles.slice(0, k).filter((x) => x === articles[k]).length; return q.caisses.findIndex((x) => { const n = x.contient[articles[k]] || 0; if (n > vu) return true; vu -= n; return false; }); };      // la caisse d'où sort chaque produit
    const lourde = q.caisses.findIndex((x) => x.sorte === 'lourde'), solDe = (i) => SOL[c.niveau === 2 ? { 0: 0, 1: 2, 2: 1 }[ordre.indexOf(i)] : ordre.indexOf(i)];
    const taille = (k) => ({ pain: .078, fromage: .07, beurre: .066, pomme: .05, miel: .056, jus: .05, soupe: .074 }[k] || .06);
    const vignette = (k, x, y, l) => { const im = R().dessin(k); im.className = 'produit'; Object.assign(im.style, place([x - l / 2, y - l * 1.16, l, l * 4 / 3])); return im; };
    const servir = bouton('Servir', 'ok', () => { const r = P.jugerPoses(c); if (r) { L.consigne.dire(r); return; } const m = P.manquants(f, q.besoin); if (Object.keys(m).length) { manque(m); return; } valider(jeu, L, (g) => S.servir(g, c.no), () => jeu.rejouer()); }, '.valider'); L.e.append(servir);
    function manque(m) { const quoi = liste(Object.entries(m).map(([k, n]) => R().compter(k, n))); L.panneau('Il manque quelque chose', `Il manque ${quoi} dans ta réserve. Ton étal et tes caisses restent en place.`, null, [bouton('Mes projets', 'carnet', () => jeu.aller('projets'), '.doux'), ...(() => { const p = P.prochain(f, q.besoin); return p.pas1 ? [h('button.bouton.premier', { type: 'button', onclick: () => jeu.allerProjet('village', p.pas1.lieu, p.pas1.produit) }, icone(IC_LIEUX[p.pas1.lieu]), NOMS_LIEUX[p.pas1.lieu])] : []; })()]); }
    function monter() { if (occupe || c.monte) return; occupe = true; const [x, y] = solDe(lourde), ou = deja[q.trace] ? deja[q.trace].ou : P.PLACES[el.type].find((n) => !Object.values(deja).some((z) => z.ou === n)) || P.PLACES[el.type][0], k = cadreElement(q.trace, ou).pos; L.main.faire([{ x, y: y - .06, pose: 'ouverte', objet: null, duree: 350 }, { x: k[0] + k[2] / 2, y: k[1] + k[3] / 2, pose: 'ouverte', objet: { src: `${IMG}${q.trace}.webp`, l: k[2] * .8, k: 1, ax: .5, ay: .4 }, duree: 700, fait: () => { c.monte = true; occupe = false; window.Sons.jouer('bois'); jeu.enregistrer(); dessiner(); } }, { objet: null, duree: 80 }]); dessiner(); }
    const libre = (n) => !c.poses.includes(n);
    function poser(k, n) { const avant = c.poses[k], autre = c.poses.indexOf(n); if (autre >= 0 && autre !== k) c.poses[autre] = avant; c.poses[k] = n; tenu = null; window.Sons.jouer('poser'); jeu.enregistrer(); dessiner(); }
    function proche(x, y) { let m = -1, d = .13; COMPTOIR.forEach(([a, b], n) => { const e = Math.hypot(a - x, (b - .04 - y) * .75); if (e < d) { d = e; m = n; } }); return m; }
    function dessiner() {
      const d = { ...deja }; if (c.monte && !d[q.trace]) { const pris = Object.values(d).map((x) => x.ou); d[q.trace] = { ou: P.PLACES[el.type].find((x) => !pris.includes(x)) || P.PLACES[el.type][0], m: false }; }
      /* Les éléments du comptoir laissent les quatre places aux produits : ils attendent derrière, sur le côté. */
      fixes.replaceChildren(...dessinDecor(Object.fromEntries(Object.entries(d).filter(([id]) => P.ELEMENTS[id].type !== 'comptoir' || id === q.trace))));
      places.replaceChildren(...COMPTOIR.map(([x, y], n) => h('button.place-produit' + (tenu !== null ? '.cible' : ''), { type: 'button', tabindex: tenu === null ? '-1' : '0', 'aria-label': `Place ${n + 1} sur le comptoir`, style: place([x - .05, y - .105, .10, .135]), onclick: () => { if (tenu !== null) poser(tenu, n); } })));
      const V = []; articles.forEach((k, i) => {
        const n = c.poses[i], j = chezQui(i), frere = articles.slice(0, i).filter((_, z) => chezQui(z) === j).length, s = solDe(j), p = n !== null ? COMPTOIR[n] : [s[0] - .022 + frere * .046, s[1] - .034], l = taille(k), b = h('button.zone.produit-village' + (tenu === i ? '.choisie' : ''), { type: 'button', 'aria-label': R().compter(k, 1), style: { ...place([p[0] - l * .62, p[1] - l * 1.25, l * 1.24, l * 1.6]), zIndex: 905 } }), im = vignette(k, p[0], p[1] + (n !== null ? .022 : 0), l); im.style.zIndex = n !== null ? 7 : 30; if (tenu === i) im.classList.add('tenue');
        const permis = () => !occupe && (c.monte || !q.dabord); glisser(b, decor, { permis: () => { if (!permis()) { L.consigne.dire(P.jugerPoses({ ...c, poses: [0] })); return false; } return true; }, prendre: () => { window.Sons.jouer('prendre', .5); im.style.zIndex = 900; }, bouger: (x, y) => Object.assign(im.style, place([x - l / 2, y - l * .9, l, l * 4 / 3])), lacher: (x, y) => { const z = x === undefined || x === null ? -1 : proche(x, y); if (z >= 0) poser(i, z); else { c.poses[i] = null; tenu = null; jeu.enregistrer(); dessiner(); } }, toucher: () => { if (tenu !== null && tenu !== i && c.poses[i] !== null) { poser(tenu, c.poses[i]); return; } tenu = tenu === i ? null : i; dessiner(); } }); V.push(im, b);
      });
      produits.replaceChildren(...V);
      caisses.replaceChildren(...q.caisses.map((x, i) => { const [a, b] = solDe(i), C = M().caisses, [px, py, l, k] = C.pos[x.image], t = .86, vide = x.sorte === 'lourde' ? c.monte : false, e = h(x.sorte === 'lourde' && !c.monte ? 'button.caisse-village.brille' : 'div.caisse-village', x.sorte === 'lourde' && !c.monte ? { type: 'button', 'aria-label': `Installer ${minuscule(el.nom)}`, onclick: monter } : {}, image(`${IMG}caisse-${x.image}.webp`, ''), x.sorte === 'lourde' && !vide ? image(`${IMG}${q.trace}.webp`, '', 'contenu') : null); Object.assign(e.style, place([a - (C.ref[0] - px) * t, b - (C.ref[1] - py) * t, l * t, k * t]), { zIndex: 22 }); if (x.sorte !== 'lourde') e.style.opacity = articles.some((_, z) => chezQui(z) === i && c.poses[z] === null) ? '' : '0'; else if (vide) e.style.opacity = '0'; return e; }));
      const r = P.jugerPoses(c); servir.hidden = !c.monte || c.poses.includes(null); servir.classList.toggle('appel', !r); const env = P.ENVIES[P.envie(c)], k = c.poses.findIndex((x) => x === null);
      L.consigne.dire(tenu !== null ? 'Touche une place sur le comptoir.' : !c.monte && (q.dabord || k < 0) ? `Installe ${minuscule(el.nom)}.` : k >= 0 ? (env && !c.poses.some((x) => x !== null) ? `« ${env[0]} »` : 'Pose les produits sur le comptoir.') : r || 'Ton étal est prêt. Touche « Servir ».', env && k >= 0 ? `Un habitant demande : ${env[0]}` : undefined);
      if (!c.monte && (q.dabord || k < 0)) { const [x, y] = solDe(lourde); L.main.montrer([{ x, y: y - .05, pose: 'ouverte', objet: null, duree: 500 }, { x, y: y - .08, duree: 400 }]); } else if (k >= 0 && tenu === null) { const [x, y] = solDe(chezQui(k)), [a, b] = COMPTOIR[[0, 1, 2, 3].find(libre)]; L.main.montrer([{ x, y: y - .09, pose: 'pince', objet: null, duree: 600 }, { x: a, y: b - .03, duree: 900 }]); } else L.main.montrer(null);
    }
    L.e.essai = { c, monter, poser, servir: () => servir.click() }; dessiner(); return L.e;
  }

  /* --- 6. C'est servi --- La remise est déjà gardée : rejouer cette scène ne change aucun compte. */
  function fete(jeu) {
    const f = jeu.ferme, v = f.projets.village, c = v.cours, q = P.idee(c.id), decor = fond(), L = socle(jeu, decor, '.a-installer', [0, .95]), articles = P.articles(c.id); decor.append(...dessinDecor(v.decor));
    const P0 = articles.map((k, i) => { const l = .07, [x, y] = COMPTOIR[c.poses[i] ?? i], im = R().dessin(k); im.className = 'produit'; Object.assign(im.style, place([x - l / 2, y - l * 1.16 + .022, l, l * 4 / 3]), { zIndex: 7 }); decor.append(im); return im; });
    const habitant = image(`images/avatars/avatar${voisin(f, c.no)}.webp`, '', 'habitant' + (P.envie(c) === 'libre-g' ? ' a-gauche' : '')); decor.append(habitant);      /* il vient par le côté laissé libre */ L.consigne.dire(`« ${q.dit} »`, q.dit); window.Sons.jouer('juste');
    L.plusTard(() => habitant.classList.add('la'), 60); P0.forEach((im, i) => L.plusTard(() => { im.classList.add('emporte'); window.Sons.jouer('prendre', .5); }, 1700 + i * 650));
    L.plusTard(() => {
      const suite = () => { const el = P.ELEMENTS[q.trace]; valider(jeu, L, (g) => S.finirCommande(g, c.no), () => L.panneau('Ton étal est magnifique !', q.sur ? 'C’est toi qui as tout choisi, et l’habitant est ravi.' : `${el.nom} reste sur ton étal. Tu peux ${/^Le /.test(el.nom) ? 'le' : 'la'} changer de place.`, null, [h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('projets') }, trace('carnet'), 'Mes projets'), bouton('Autre commande', 'route', () => jeu.rejouer(), '.doux'), bouton('Décorer mon étal', 'fleur', () => jeu.montrer('etal'), '.premier')])); };
      window.Decouvertes.montrer(L.e, 'village', f.decouvertes.village, () => { jeu.enregistrer(); suite(); });
    }, 2600 + articles.length * 650);
    return L.e;
  }

  /* --- 7. Mon étal --- Déplacer, retourner, ranger : gratuit. Quatre éléments s'achètent, une seule fois, après les avoir vus sur place. */
  function decorer(jeu) {
    const f = jeu.ferme, decor = fond(), L = socle(jeu, decor, '.a-decorer', [.01, .94]), fixes = h('div.semis', {}), places = h('div.semis', {}); decor.append(places, fixes); let tenu = null, essai = null, avant = null;
    const v = () => f.projets.village, nomPlace = { 'toit-g': 'Sur le toit, à gauche', 'toit-d': 'Sur le toit, à droite', 'comptoir-g': 'Sur le comptoir, à gauche', 'comptoir-d': 'Sur le comptoir, à droite', 'sol-g': 'Derrière, à gauche', 'sol-d': 'Derrière, à droite', 'sol-ag': 'Devant, à gauche', 'sol-ad': 'Devant, à droite', nappe: 'Le comptoir', auvent: 'Le toit' };
    const barre = h('div.rangee.amenager-barre'), liste2 = h('div.catalogue', { role: 'group', 'aria-label': 'Les éléments de ton étal' }); L.e.append(liste2, barre);
    const garder = () => { avant = JSON.stringify(v().decor); };
    function prendre(id) { const e = P.ELEMENTS[id]; window.Sons.jouer('prendre', .5); if (!P.possede(v(), id)) { if (!e.prix) { L.consigne.dire(`${e.nom} se gagne avec « ${P.idee(e.de).nom} ».`); return; } essai = essai === id ? null : id; tenu = null; dessiner(); return; } essai = null; if (P.PLACES[e.type].length === 1) { garder(); if (v().decor[id]) S.retirerElement(f, id); else S.placer(f, id); tenu = null; jeu.enregistrer(); window.Sons.jouer('poser'); dessiner(); return; } tenu = tenu === id ? null : id; dessiner(); }
    function poser(ou) { garder(); const m = v().decor[tenu] ? v().decor[tenu].m : false; if (S.placer(f, tenu, ou, m)) { window.Sons.jouer('poser'); jeu.enregistrer(); } dessiner(); }
    function acheter() { const id = essai; valider(jeu, L, (g) => S.acheterVillage(g, id, libre(id)), () => { essai = null; window.Sons.jouer('reussite'); dessiner(); L.consigne.dire(`${P.ELEMENTS[id].nom} est à toi. Il te reste ${S.paniers(f)} paniers.`); }); }
    const libre = (id) => P.PLACES[P.ELEMENTS[id].type].find((x) => !Object.values(v().decor).some((q) => q.ou === x)) || P.PLACES[P.ELEMENTS[id].type][0];
    function dessiner() {
      const d = { ...v().decor }; if (essai) { const ou = libre(essai); for (const k of Object.keys(d)) if (d[k].ou === ou) delete d[k]; d[essai] = { ou, m: false }; }
      fixes.replaceChildren(...Object.entries(d).map(([id, q]) => { const im = dessinElement(id, q.ou, q.m); if (id === essai) im.classList.add('essai'); if (id === tenu) im.classList.add('choisie'); return im; }), ...Object.entries(d).filter(([id]) => id !== essai).map(([id, q]) => { const c = cadreElement(id, q.ou).pos, b = h('button.zone', { type: 'button', 'aria-label': `${P.ELEMENTS[id].nom} : déplacer`, style: { ...place(P.ELEMENTS[id].type === 'auvent' ? [c[0] + c[2] * .3, c[1], c[2] * .4, c[3] * .7] : c), zIndex: 905 + (PROFONDEUR[q.ou] || 0) }, onclick: () => { if (tenu && tenu !== id && P.ELEMENTS[tenu].type === P.ELEMENTS[id].type) { poser(q.ou); return; } prendre(id); } }); return b; }));
      const L2 = tenu ? P.PLACES[P.ELEMENTS[tenu].type] : []; places.replaceChildren(...[...L2.map((ou) => { const c = cadreElement(tenu, ou).pos; return h('button.place-element.cible', { type: 'button', 'aria-label': nomPlace[ou], style: { ...place(c), zIndex: 950 }, onclick: () => poser(ou) }); }), tenu && P.ELEMENTS[tenu].type === 'sol' ? h('button.place-element.passage', { type: 'button', 'aria-label': 'Le passage des clients', style: { ...place([.40, .80, .20, .12]), zIndex: 949 }, onclick: () => { L.consigne.dire('Ici, on laisse le passage aux clients.'); window.Sons.jouer('prendre', .4); } }) : null].filter(Boolean)); places.style.zIndex = tenu ? 950 : 1;
      liste2.replaceChildren(...Object.entries(P.ELEMENTS).map(([id, e]) => { const a = P.possede(v(), id), pose = Boolean(v().decor[id]); return h('button.outil' + (a ? '' : '.a-gagner') + (pose ? '.pose-la' : ''), { type: 'button', 'aria-pressed': String(tenu === id || essai === id), onclick: () => prendre(id) }, image(`${IMG}${id}.webp`), h('span', {}, e.nom.replace(/^(Le |La |L’)/, '').replace(/^./, (x) => x.toUpperCase())), a ? (pose ? h('span.coche', {}, trace('ok')) : null) : e.prix ? h('b.prix', {}, trace('panier'), `${e.prix}`) : h('b.prix', {}, trace('cadeau'))); }));
      const j = S.paniers(f);
      if (essai) { const e = P.ELEMENTS[essai], ok = j >= e.prix; barre.replaceChildren(bouton('Garder mon étal', 'retour', () => { essai = null; dessiner(); }, '.doux'), ok ? bouton(`Installer : ${e.prix} paniers`, 'panier', acheter, '.premier') : ''); L.consigne.dire(ok ? `${e.nom} : ${e.prix} paniers. Il t’en restera ${j - e.prix}.` : `${e.nom} : ${e.prix} paniers. Tu en as ${j}. Il reste ici, pour plus tard.`); }
      else if (tenu) { const la = v().decor[tenu]; barre.replaceChildren(...[la ? h('button.pastille', { type: 'button', onclick: () => { garder(); la.m = !la.m; jeu.enregistrer(); dessiner(); } }, trace('retourner'), 'Retourner') : null, la ? h('button.pastille', { type: 'button', onclick: () => { garder(); S.retirerElement(f, tenu); tenu = null; jeu.enregistrer(); window.Sons.jouer('prendre'); dessiner(); } }, trace('reposer'), 'Ranger') : null, bouton('C’est bien', 'ok', () => { tenu = null; dessiner(); }, '.premier')].filter(Boolean)); L.consigne.dire(`${P.ELEMENTS[tenu].nom} : touche une place.`); }
      else { const rien = !Object.keys(P.ELEMENTS).some((id) => P.possede(v(), id)); barre.replaceChildren(...[avant ? h('button.pastille', { type: 'button', onclick: () => { v().decor = JSON.parse(avant); avant = null; jeu.enregistrer(); window.Sons.jouer('prendre'); dessiner(); } }, trace('retourner'), 'Annuler') : null, h('button.pastille', { type: 'button', onclick: inaugurer }, trace('cadeau'), 'Inaugurer'), v().cours ? null : bouton('Une commande', 'route', () => jeu.rejouer(), '.doux')].filter(Boolean)); L.consigne.dire(rien ? 'Ton étal est tout neuf. Chaque commande lui donne un objet.' : 'Touche un objet pour le déplacer ou le ranger.'); }
      L.main.montrer(null);
    }
    /* Une petite fête, autant de fois que l'on veut : rien à gagner, rien à dépenser. */
    let tour = 0; const MOTS = ['Quel bel étal ! Je reviendrai.', 'Comme c’est joli ici !', 'Tu as tout installé ? Bravo !', 'Je vais le dire à tout le village.'];
    function inaugurer() { if (decor.querySelector('.habitant')) return; const a = image(`images/avatars/avatar${voisin(f, tour)}.webp`, '', 'habitant'), t = MOTS[tour++ % MOTS.length]; decor.append(a); window.Sons.jouer('reussite'); setTimeout(() => a.classList.add('la'), 40); L.consigne.dire(`« ${t} »`, t); L.plusTard(() => { a.classList.remove('la'); L.plusTard(() => { a.remove(); dessiner(); }, 700); }, 3600); }
    L.e.essai = { prendre, poser, acheter, get essai() { return essai; } }; dessiner(); return L.e;
  }

  const VUES = { preparer, charger, route: enRoute, installer, servi: fete };
  const ecran = (jeu) => { const c = jeu.ferme.projets.village.cours; if (jeu.vue === 'etal') return decorer(jeu); if (jeu.vue === 'mesure' && !(c && c.etape === 'servi')) return composer(jeu); if (jeu.vue === 'autres' && !(c && c.etape === 'servi')) return choisir(jeu, true); return c ? VUES[c.etape](jeu) : choisir(jeu); };
  window.Village = { COMPTOIR, ecran, vue, arriver, dessinDecor, cadreElement, NOMS_LIEUX, IC_LIEUX, resume: (_, n, f) => P.avancement(f, 'village').geste };
})();
