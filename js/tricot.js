/* De la laine au bonnet : choisir, enlever la paille, filer, tricoter les rayures, finir et porter.
   Règles et motifs : js/projets.js. Laine et bonnets gardés : js/sauvegarde.js. Dessin du bonnet sur la tête du fermier : js/bonnet.js.
   Chaque couleur a un dessin et un nom, pour suivre le motif sans voir les couleurs. Une erreur se corrige seule, sans rien effacer d'autre. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, P = window.Projets, { calme, place } = A, IMG = 'images/tricot/';
  const B = () => window.Bonnet, dit = (c) => `${{ rouge: 'rouge', bleu: 'bleu', jaune: 'jaune', vert: 'vert', rose: 'rose', ecru: 'blanc' }[c]} ${P.LAINES[c][0]}`;
  const DESSINS = { etoile: 'M16 4l3.6 8 8.4 1-6.2 5.8L23.5 28 16 23.6 8.5 28l1.7-9.200L4 13l8.400-1z', lune: 'M26 20A11 11 0 1 1 14 6a9 9 0 0 0 12 14z', soleil: 'M10 16a6 6 0 1 0 12 0 6 6 0 1 0-12 0M16 3v4M16 25v4M3 16h4M25 16h4M7 7l2.500 2.500M22.500 22.500 25 25M25 7l-2.500 2.500M9.500 22.500 7 25', feuille: 'M7 26C5 13 12 6 27 5c0 14-6 22-17 20M7 26C11 20 16 14 21 11', fleur: 'M13 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 13c-5-2-4-9 0-9s5 7 0 9M19 16c2-5 9-4 9 0s-7 5-9 0M16 19c5 2 4 9 0 9s-5-7 0-9M13 16c-2 5-9 4-9 0s7-5 9 0', flocon: 'M16 3v26M5 9.500l22 13M5 22.500l22-13M12 5l4 4 4-4M12 27l4-4 4 4' };
  function symbole(c) { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 32 32'); s.setAttribute('aria-hidden', 'true'); s.classList.add('symbole'); p.setAttribute('d', DESSINS[P.LAINES[c][1]]); s.append(p); return s; }
  /* Une pelote grise, coloriée par-dessus : on ne relit aucun pixel, cela marche aussi d'un double-clic. */
  const grise = new Image(); let attente = null; const prete = () => attente || (attente = new Promise((oui) => { grise.onload = oui; grise.onerror = oui; grise.src = `${IMG}pelote.webp`; }));
  function pelote(c) { const t = h('canvas.pelote', { width: 200, height: 200, 'aria-hidden': 'true' }), x = t.getContext('2d'); prete().then(() => { if (!grise.naturalWidth) return; const l = grise.naturalWidth, k = grise.naturalHeight, a = (200 - l) / 2, b = (200 - k) / 2; x.drawImage(grise, a, b); x.globalCompositeOperation = 'multiply'; x.fillStyle = P.LAINES[c][2]; x.fillRect(0, 0, 200, 200); x.globalCompositeOperation = 'destination-in'; x.drawImage(grise, a, b); }); return h('span.pelote-couleur', {}, t, symbole(c)); }
  function portrait(f, m, classe = 'portrait-bonnet') { const im = image(`images/avatars/avatar${f.avatar}.webp`, '', classe); im.maj = (q) => { const n = im.n = (im.n || 0) + 1; if (!q) { im.src = `images/avatars/avatar${f.avatar}.webp`; return; } B().habiller(f.avatar, q).then((u) => { if (im.n === n) im.src = u; }, () => {}); }; im.maj(m); return im; }

  function socle(jeu, classe, droite) {
    const consigne = A.consigne(), plan = h('div.plan-de-jeu.tricot' + classe, {}), e = h('section.ecran.scene.atelier.table-de-jeu.au-tricot', {}, h('img.bois', { src: 'images/decors/4x3/table.webp', alt: '' }), h('header.haut', {}, jeu.retour, consigne, droite || null), plan), fins = []; let vivant = true;
    /* L'ouvrage commence sous la consigne, à sa hauteur réelle : elle grandit quand la phrase est longue ou le texte grand. Il ne remonte pas ensuite, pour ne pas bouger sous le doigt. */
    let bas = 0, large = 0; const veille = new ResizeObserver(() => { const r = consigne.getBoundingClientRect(), k = e.getBoundingClientRect(); if (!r.height) return; if (k.width !== large) { large = k.width; bas = 0; } const b = Math.ceil(r.bottom - k.top) + 6; if (b > bas) { bas = b; e.style.setProperty('--sous', `${b}px`); } }); veille.observe(consigne); veille.observe(e); fins.push(() => veille.disconnect());
    e.quitter = () => { vivant = false; fins.forEach((fn) => fn()); };
    return { e, plan, consigne, fins, plusTard: (fn, ms) => setTimeout(() => { if (vivant) fn(); }, calme() ? Math.min(200, ms) : ms) };
  }
  const passer = (jeu, L, fn) => { const r = jeu.valider(fn); if (r === 'oui') jeu.rejouer(); else if (r === 'echec') A.annonce(L.e, 'pelote', 'Ce n’est pas encore gardé', 'L’appareil n’a pas pu enregistrer. Rien n’est perdu, essaie encore.', [bouton('Essayer encore', 'retourner', () => jeu.rejouer(), '.premier')]); return r === 'oui'; };
  const mesBonnets = (jeu) => (jeu.ferme.projets.bonnet.favoris.length || jeu.ferme.projets.bonnet.porte ? h('button.pastille.droite', { type: 'button', onclick: () => jeu.montrer('bonnets') }, icone('pelote'), 'Mes bonnets') : null);

  /* --- Choisir : la forme, la façon, puis la laine --- */
  const EXEMPLES = { rond: ['rouge', 'bleu'], long: ['vert', 'jaune'], oreilles: ['rose', 'ecru'] };
  let page = 0; const petit = window.matchMedia('(max-height: 599px), (max-width: 899px)');
  let projet = null;      // ce que l'on a déjà touché, tant que rien n'est commencé
  function choisir(jeu) {
    const f = jeu.ferme, b = f.projets.bonnet, L = socle(jeu, '.choix-bonnet', mesBonnets(jeu)); if (!projet || projet.f !== f) projet = { f, forme: null, regle: null };
    const retour = projet.forme ? bouton(projet.regle ? 'Changer de dessin' : 'Changer de bonnet', 'retour', () => { if (projet.regle) projet.regle = null; else projet.forme = null; jeu.rejouer(); }, '.doux') : null;
    const carte = (dessin, nom, texte, fn, classe = '') => h('button.carte-tricot' + classe, { type: 'button', onclick: () => { window.Voix.arreter(); window.Sons.jouer('poser'); fn(); } }, dessin, h('b', {}, nom), texte ? h('span', {}, texte) : null);
    if (!projet.forme) {
      L.consigne.dire('Quel bonnet veux-tu porter ?');
      L.plan.append(h('div.cartes-tricot', {}, Object.entries(P.FORMES).map(([id, nom]) => { const [x, y] = EXEMPLES[id]; return carte(portrait(f, { forme: id, bandes: [x, y, x, y], revers: 'ecru', pompon: id === 'long' ? null : x }), nom, null, () => { projet.forme = id; page = 0; jeu.rejouer(); }); })));
    } else if (!projet.regle) {
      L.consigne.dire('Comment veux-tu le tricoter ?');
      const rang = (bandes, vus) => h('span.mini-motif', {}, bandes.map((c, i) => h('i', { style: { background: vus.includes(i) ? P.LAINES[c][2] : 'transparent' } }, vus.includes(i) ? symbole(c) : '?')));
      const L2 = Object.entries(P.REGLES).map(([id, [nom, texte]]) => { const m = P.motif(id, b.n); return carte(id === 'inventer' ? h('span.mini-motif', {}, P.COULEURS.map((c) => h('i', { style: { background: P.LAINES[c][2] } }, symbole(c)))) : rang(m.bandes, id === 'reproduire' ? m.bandes.map((_, i) => i) : m.montre), nom, texte, () => { projet.regle = id; jeu.rejouer(); }); });
      if (b.patron) L2.push(carte(B().image(b.patron), 'Mon modèle', 'Refais celui que tu as inventé.', () => { projet.regle = 'patron'; jeu.rejouer(); }));
      /* Petit écran : deux dessins à la fois, assez grands pour suivre le motif. */
      const pages = petit.matches ? Math.ceil(L2.length / 2) : 1; page %= pages;
      L.plan.append(h('div.cartes-tricot' + (pages > 1 ? '.par-deux' : '.quatre'), {}, pages > 1 ? L2.slice(page * 2, page * 2 + 2) : L2), h('div.rangee.fin', {}, retour, pages > 1 ? bouton('D’autres dessins', 'idee', () => { page += 1; jeu.rejouer(); }) : null));
    } else {
      const n = S.stock(f, 'laine'), s = P.source(f, 'laine'), mamie = f.missions.actives.includes('bonnet'), but = projet.regle === 'patron' ? b.patron.bandes : projet.regle === 'inventer' ? null : P.motif(projet.regle, b.n).bandes, deja = but && b.favoris.find((m) => m.forme === projet.forme && JSON.stringify(m.bandes) === JSON.stringify(but));
      L.consigne.dire('Quelle laine veux-tu prendre ?');
      const go = (laine) => { const { forme, regle } = projet; if (passer(jeu, L, (g) => S.commencerBonnet(g, { forme, regle: regle === 'patron' ? 'inventer' : regle, laine, patron: regle === 'patron' }))) projet = null; };
      const cartes = [n ? carte(image(`${IMG}laine-brute.webp`), 'Ma laine', `Tu en as ${n}. Il en faut une, pour un vrai bonnet à porter.`, () => go('vraie'), '.premier') : null,
        !n && s.lieu ? carte(icone('mouton'), 'Aller tondre', 'Tes moutons ont de la laine à donner.', () => jeu.allerProjet('bonnet', 'pre', 'laine'), '.premier') : null,
        carte(icone('pelote'), 'Je m’entraîne', 'La laine est prêtée. Tu gardes le modèle, pas le bonnet.', () => go('pret'))].filter(Boolean);
      L.plan.append(h('div.cartes-tricot.deux', {}, cartes), deja ? h('p.note-tricot', {}, B().image(deja), h('span', {}, 'Tu as déjà un bonnet avec ces rayures. Le remettre est gratuit.'), bouton('Le mettre', 'ok', () => { passer(jeu, L, (g) => { S.porter(g, deja); }); jeu.montrer('bonnets'); }, '.doux')) : mamie && n ? h('p.note-tricot', {}, icone('l-missions'), h('span', {}, `Mamie attend 3 laines pour son bonnet. Tu en as ${n}.`)) : !n && !s.lieu ? h('p.note-tricot', {}, icone('mouton'), h('span', {}, `Tu n’as plus de laine. ${s.raison}`)) : '', h('div.rangee.fin', {}, retour));
    }
    const x = L.plan.querySelector('.carte-tricot'); setTimeout(() => x.focus({ preventScroll: true }), 0); return L.e;
  }
  const pret = (c) => (c.laine === 'pret' ? h('span.pastille.droite.pretee', {}, icone('pelote'), 'Laine prêtée') : null);

  /* --- Enlever les brins de paille --- */
  const BRINS = [[.40, .36, -18], [.53, .30, 24], [.62, .46, -40], [.45, .55, 12], [.56, .60, -8]], PANIER = [.865, .70];
  function trier(jeu) {
    const c = jeu.ferme.projets.bonnet.cours, L = socle(jeu, '', pret(c)), scene = h('div.scene-laine', {}, image(`${IMG}laine-brute.webp`, 'Une grosse touffe de laine', 'tas'), h('div.corbeille-laine', {}, trace('feuille'), h('span', {}, 'La paille'))), main = A.main(scene, jeu.ferme.avatar, .13); L.plan.append(scene); L.fins.push(() => main.quitter());
    const brins = BRINS.map(([x, y, a], i) => { const im = image(`${IMG}brin.webp`), b = h('button.brin', { type: 'button', 'aria-label': `Brin de paille ${i + 1}`, style: { left: x * 100 + '%', top: y * 100 + '%' } }, im); im.style.transform = `rotate(${a}deg)`; let d = null;
      b.addEventListener('pointerdown', (ev) => { if (ev.button || c.brins[i]) return; ev.preventDefault(); d = [ev.clientX, ev.clientY]; try { b.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } b.classList.add('tenu'); });
      b.addEventListener('pointermove', (ev) => { if (!d) return; b.style.translate = `calc(-50% + ${ev.clientX - d[0]}px) calc(-50% + ${ev.clientY - d[1]}px)`; });
      /* Il suffit de le sortir de la laine. Une simple touche marche aussi. */
      const fin = (ev) => { if (!d) return; const loin = Math.hypot(ev.clientX - d[0], ev.clientY - d[1]), r = scene.getBoundingClientRect(); d = null; b.classList.remove('tenu'); b.style.translate = ''; if (ev.type !== 'pointercancel' && (loin < 10 || loin > r.width * .12)) enlever(i); };
      b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin); b.addEventListener('click', (ev) => { if (!ev.detail) enlever(i); }); scene.append(b); return b; });
    function enlever(i) {
      if (c.brins[i]) return; c.brins[i] = true; window.Sons.jouer('paille', .5); const b = brins[i]; b.classList.add('parti'); b.style.left = (PANIER[0] + (i - 2) * .018) * 100 + '%'; b.style.top = (PANIER[1] - .05 + (i % 2) * .03) * 100 + '%'; b.disabled = true;
      if (c.brins.every(Boolean)) { c.etape = 'filer'; jeu.enregistrer(); window.Sons.jouer('juste'); L.consigne.dire('La laine est toute propre !'); main.montrer(null); L.plusTard(() => jeu.rejouer(), 1300); return; } jeu.enregistrer(); dire();
    }
    function dire() { const r = c.brins.filter((x) => !x).length, i = c.brins.indexOf(false), [x, y] = BRINS[i]; L.consigne.dire(r === P.BRINS ? 'Enlève les brins de paille.' : `Encore ${r} brin${r > 1 ? 's' : ''} de paille.`); main.montrer([{ x, y, pose: 'pince', objet: null, duree: 600 }, { x: PANIER[0], y: PANIER[1] - .1, duree: 900 }]); }
    c.brins.forEach((v, i) => { if (v) { const b = brins[i]; b.classList.add('parti'); b.disabled = true; b.style.left = (PANIER[0] + (i - 2) * .018) * 100 + '%'; b.style.top = (PANIER[1] - .05 + (i % 2) * .03) * 100 + '%'; } }); dire(); L.e.essai = { enlever, c }; return L.e;
  }

  /* --- Filer --- La touffe diminue pendant que la bobine grossit. On tire le fil vers la bobine, ou on touche les trois repères. */
  function filer(jeu) {
    const c = jeu.ferme.projets.bonnet.cours, L = socle(jeu, '', pret(c)), roue = image(`${IMG}rouet-roue.webp`, '', 'roue'), bobine = image(`${IMG}bobine-${c.fil}.webp`, '', 'bobine'), tas = image(`${IMG}laine-brute.webp`, '', 'touffe'), fil = h('div.fil', {}), scene = h('div.scene-laine.au-rouet', {}, image(`${IMG}rouet.webp`, 'Un rouet', 'rouet'), roue, bobine, tas, fil), main = A.main(scene, jeu.ferme.avatar, .13); L.plan.append(scene); L.fins.push(() => main.quitter());
    const DE = .17, A1 = .67, Y = .435; let occupe = false, tour = c.fil;
    const points = [0, 1, 2].map((i) => { const x = DE + .1 + i * .155, b = h('button.repere-fil', { type: 'button', 'aria-label': `Tirer le fil, ${i + 1} sur 3`, style: { left: x * 100 + '%', top: Y * 100 + '%' }, onclick: (ev) => { if (!ev.detail) tirer(); } }, String(i + 1)); scene.append(b); return b; });
    let d = null; scene.addEventListener('pointerdown', (ev) => { if (ev.button || occupe || c.fil >= P.TOURS) return; const r = scene.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height; if (x > .72 || Math.abs(y - Y) > .28) return; ev.preventDefault(); d = { id: ev.pointerId, x }; try { scene.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } });
    scene.addEventListener('pointermove', (ev) => { if (!d || occupe) return; const r = scene.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width; if (x - d.x > .12) { d = null; tirer(); } });
    scene.addEventListener('pointerup', (ev) => { if (!d) return; d = null; const r = scene.getBoundingClientRect(); if (ev.clientX - r.left < r.width * .72) tirer(); }); scene.addEventListener('pointercancel', () => { d = null; });
    function tirer() {
      if (occupe || c.fil >= P.TOURS) return; occupe = true; c.fil += 1; tour += 1; const fini = c.fil >= P.TOURS; if (fini) c.etape = 'composer'; jeu.enregistrer(); window.Sons.jouer('prendre', .5); main.montrer(null);
      roue.style.transform = `rotate(${tour * 360}deg)`; scene.classList.add('file'); L.plusTard(() => { bobine.src = `${IMG}bobine-${c.fil}.webp`; maj(); window.Sons.jouer('poser', .5); }, 700);
      L.plusTard(() => { occupe = false; scene.classList.remove('file'); if (fini) { window.Sons.jouer('juste'); L.consigne.dire('La bobine est pleine ! On peut tricoter.'); L.plusTard(() => jeu.rejouer(), 1500); } else dire(); }, 1400);
    }
    function maj() { tas.style.scale = String(1 - c.fil * .29); points.forEach((b, i) => { b.classList.toggle('fait', i < c.fil); b.classList.toggle('ici', i === c.fil); b.disabled = i !== c.fil; }); }
    function dire() { L.consigne.dire(c.fil ? `Tire encore le fil. ${c.fil} sur ${P.TOURS}.` : 'Fais tourner le rouet : tire le fil vers la bobine.'); main.montrer([{ x: DE + .05, y: Y, pose: 'pince', objet: null, duree: 600 }, { x: A1 - .05, y: Y, duree: 1000 }]); }
    roue.style.transform = `rotate(${tour * 360}deg)`; maj(); dire(); L.e.essai = { tirer, c }; return L.e;
  }

  /* --- Tricoter les rayures --- Le premier rang est en bas, comme sur le bonnet. */
  function composer(jeu) {
    const f = jeu.ferme, c = f.projets.bonnet.cours, libre = c.regle === 'inventer', m = P.motif(c.regle, c.motif), L = socle(jeu, '.composer', pret(c)), dessin = h('div.apercu-bonnet', {}), rangs = h('ol.rangs', {}), pelotes = h('div.pelotes', { role: 'radiogroup', 'aria-label': 'Les pelotes' }), outils = h('div.rangee.outils-tricot', {}); let prise = null; const pas = [];
    const fixe = (i) => m.montre.includes(i), vu = () => ({ forme: c.forme, bandes: c.bandes, revers: c.revers, pompon: null }), lireMotif = (B2) => B2.map(dit).join(', ');
    const modele = c.regle === 'reproduire' ? { forme: c.forme, bandes: m.bandes, revers: c.revers, pompon: null } : c.patron || null;
    L.plan.append(h('div.cote-modele', {}, modele ? h('figure.modele-tricot', {}, B().image(modele, 'Le modèle'), h('figcaption', {}, 'Le modèle'), h('span.mini-motif.debout', {}, modele.bandes.slice().reverse().map((x) => h('i', { style: { background: P.LAINES[x][2] } }, symbole(x))))) : null, dessin), h('div.metier', {}, rangs), h('div.cote-pelotes', {}, pelotes, outils));
    for (const x of P.COULEURS) { const b = h('button.choix-pelote', { type: 'button', role: 'radio', 'aria-label': dit(x), onclick: () => { prise = prise === x ? null : x; window.Sons.jouer('prendre', .5); window.Voix.dire(dit(x)); maj(); } }, pelote(x)); b.dataset.c = x; pelotes.append(b); }
    /* Sur un petit écran, la phrase écrite est courte : la pelote entourée dit déjà la couleur. La voix garde la phrase entière. */
    const dire = (court, long) => L.consigne.dire(petit.matches ? court : long, long);
    const noter = () => { pas.push(c.bandes.slice()); if (pas.length > 20) pas.shift(); };
    function poser(i) { if (fixe(i)) { dire('Ce rang est déjà fait.', 'Ce rang est déjà tricoté. Il te montre le motif.'); return; } if (!prise) { if (c.bandes[i] && !libre) { L.consigne.dire('Choisis d’abord une pelote.'); return; } L.consigne.dire('Choisis d’abord une pelote.'); pelotes.classList.add('appel'); L.plusTard(() => pelotes.classList.remove('appel'), 1200); return; }
      noter(); c.bandes[i] = prise; window.Sons.jouer('poser', .5); jeu.enregistrer(); pourquoi = null; maj(); }
    /* « Pourquoi ? » montre le rang qui lui répond : le même dans le groupe d'avant, ou celui d'en face dans le miroir. */
    let pourquoi = null; const reponse = (i) => (c.regle === 'refleter' ? m.bandes.length - 1 - i : c.regle === 'prolonger' ? i - m.groupe : i - m.groupe >= 0 ? i - m.groupe : i);
    function expliquer() { const faux = P.aCorriger(c), i = faux.length ? faux[0] : c.bandes.indexOf(null); if (i < 0) return; const j = reponse(i); pourquoi = [i, j]; maj(); const x = dit(m.bandes[j]); dire(`C’est ${x}.`, c.regle === 'refleter' ? `Dans le miroir : ${x} des deux côtés.` : c.regle === 'prolonger' ? `Comme plus bas : ${x}.` : `Sur le modèle : ${x}.`); }
    function maj() {
      const faux = P.aCorriger(c), n = c.bandes.length; dessin.replaceChildren(B().image(vu(), 'Ton bonnet')); for (const b of pelotes.children) b.setAttribute('aria-checked', String(b.dataset.c === prise));
      rangs.style.setProperty('--n', n); rangs.style.setProperty('--plus', libre ? '0px' : '16px');
      rangs.replaceChildren(...c.bandes.map((x, i) => h('li' + (c.regle === 'refleter' && i === n / 2 - 1 ? '.axe' : c.regle !== 'inventer' && c.regle !== 'refleter' && i % m.groupe === m.groupe - 1 && i < n - 1 ? '.groupe' : ''), {}, h('button.rang-tricot' + (fixe(i) ? '.fixe' : '') + (x ? '' : '.vide') + (faux.includes(i) ? '.faux' : '') + (pourquoi && pourquoi.includes(i) ? '.montre' : ''), { type: 'button', 'aria-label': `Rang ${i + 1} : ${x ? dit(x) : 'vide'}`, style: x ? { background: P.LAINES[x][2] } : {}, onclick: () => poser(i) }, x ? [symbole(x), symbole(x), symbole(x)] : h('span', {}, '?')))).reverse());
      const complet = P.complet(c), vide = c.bandes.indexOf(null);
      outils.replaceChildren(...[pas.length ? h('button.pastille', { type: 'button', onclick: () => { c.bandes = pas.pop(); pourquoi = null; jeu.enregistrer(); window.Sons.jouer('prendre', .5); maj(); } }, trace('retourner'), 'Défaire') : null,
        libre || complet ? null : h('button.pastille', { type: 'button', onclick: expliquer }, trace('idee'), 'Pourquoi ?'), complet ? null : h('button.pastille', { type: 'button', onclick: () => window.Voix.dire((modele ? modele.bandes : c.bandes.filter(Boolean)).length ? lireMotif(modele ? modele.bandes : c.bandes.filter(Boolean)) : 'Aucune rayure pour le moment.') }, trace('son'), 'Le motif'),
        libre && !c.patron && n < P.BANDES[1] ? h('button.pastille', { type: 'button', onclick: () => { noter(); c.bandes.push(null); jeu.enregistrer(); maj(); } }, trace('avancer'), 'Plus long') : null, libre && !c.patron && n > P.BANDES[0] ? h('button.pastille', { type: 'button', onclick: () => { noter(); c.bandes.pop(); jeu.enregistrer(); maj(); } }, trace('reculer'), 'Plus court') : null,
        complet ? bouton('C’est tricoté', 'ok', () => { passer(jeu, L, (g) => { g.projets.bonnet.cours.etape = 'finir'; }); }, '.premier.appel') : null].filter(Boolean));
      if (pourquoi) return; dire(...(complet ? ['Tout est là !', 'Toutes les rayures sont là !'] : faux.length && vide < 0 ? ['Change le rang entouré.', 'Un rang ne suit pas le motif. Change seulement celui-là.'] : prise ? ['Touche un rang.', `Touche un rang pour tricoter : ${dit(prise)}.`] : vide >= 0 && c.bandes.some(Boolean) && !fixe(0) ? ['Choisis une pelote.', 'Choisis la pelote du rang suivant.'] : libre ? (c.patron ? ['Refais ton modèle.', 'Refais ton modèle, ou change-le.'] : ['Choisis une pelote.', 'Choisis une pelote, puis un rang.']) : [{ reproduire: 'Copie le modèle.', prolonger: 'Trouve la suite.', refleter: 'Fais l’autre moitié.' }[c.regle], P.REGLES[c.regle][1]]));
    }
    maj(); L.e.essai = { c, prendre: (x) => { prise = x; maj(); }, poser, m }; return L.e;
  }

  /* --- Le bord et le pompon --- */
  function finir(jeu) {
    const f = jeu.ferme, c = f.projets.bonnet.cours, L = socle(jeu, '.finir', pret(c)), im = portrait(f, P.modele(c), 'grand-portrait'), choix = h('div.choix-finir', {}); L.plan.append(im, choix);
    const rang = (titre, L2, lu, poser) => h('div.ligne-finir', {}, h('b', {}, titre), h('div.pelotes', { role: 'radiogroup', 'aria-label': titre }, L2.map((x) => h('button.choix-pelote', { type: 'button', role: 'radio', 'aria-label': x ? dit(x) : 'Sans pompon', 'aria-checked': String(lu() === x), onclick: () => { poser(x); window.Sons.jouer('poser', .5); jeu.enregistrer(); im.maj(P.modele(c)); maj(); } }, x ? pelote(x) : h('span.sans', {}, trace('fermer'))))));
    function maj() { const g = f.projets.bonnet, deja = g.favoris.some((x) => P.pareils(x, P.modele(c))); choix.replaceChildren(rang('Le bord', P.COULEURS, () => c.revers, (x) => { c.revers = x; }), rang('Le pompon', [null, ...P.COULEURS], () => c.pompon, (x) => { c.pompon = x; }), deja ? h('p.note-tricot', {}, h('span', {}, 'Tu as déjà ce bonnet. Change une couleur, si tu veux.')) : '', h('div.rangee.fin', {}, bouton('Mon bonnet est fini', 'ok', () => passer(jeu, L, (q) => S.finirBonnet(q, c.no)), '.premier'))); }
    L.consigne.dire('Choisis le bord et le pompon.'); maj(); return L.e;
  }

  /* --- Fini --- La découverte d'abord, puis « Tu veux le mettre ? » --- */
  function fini(jeu) {
    const f = jeu.ferme, b = f.projets.bonnet, c = b.cours, m = P.modele(c), vraie = c.laine === 'vraie', L = socle(jeu, '.finir', pret(c)), im = portrait(f, m, 'grand-portrait'), choix = h('div.choix-finir', {}); L.plan.append(im, choix); L.consigne.dire(vraie ? 'Ton bonnet est fini ! Il te va très bien.' : 'Bravo ! Ton modèle est fini.');
    function proposer() {
      if (!vraie) { const s = S.stock(f, 'laine'), t = 'La laine était prêtée. Ton modèle est gardé : avec ta laine, tu pourras le refaire et le porter.'; choix.replaceChildren(h('h2', {}, 'Ton modèle est gardé'), h('p', {}, t, ' '), ecouter(t, 'la phrase'), h('div.rangee.fin', {}, h('button.bouton.doux', { type: 'button', onclick: () => { passer(jeu, L, (g) => Boolean(S.garderBonnet(g, c.no))) && jeu.aller('projets'); } }, trace('carnet'), 'Mes projets'), s ? bouton('Le refaire avec ma laine', 'jouer', () => { const forme = c.forme; passer(jeu, L, (g) => Boolean(S.garderBonnet(g, c.no)) && S.commencerBonnet(g, { forme, regle: 'inventer', laine: 'vraie', patron: true })); }, '.premier') : bouton('Un autre modèle', 'jouer', () => passer(jeu, L, (g) => Boolean(S.garderBonnet(g, c.no))), '.premier'))); return; }
      const plein = b.favoris.length >= P.FAVORIS && !b.favoris.some((x) => P.pareils(x, m)), t = plein ? 'Tes douze places sont prises. Touche le bonnet que celui-ci remplace.' : 'Tu veux le mettre ? Il reste aussi dans tes bonnets.', garder = (mettre, r = null) => { if (passer(jeu, L, (g) => { if (S.garderBonnet(g, c.no, r) !== 'oui') return false; if (mettre) S.porter(g, m); return true; })) { window.Sons.jouer('reussite'); jeu.montrer('bonnets'); } };
      choix.replaceChildren(h('h2', {}, plein ? 'Quelle place prend-il ?' : 'Ton bonnet est fini'), h('p', {}, t), ecouter(t, 'la phrase'), plein ? h('div.grille-bonnets', {}, b.favoris.map((x, i) => h('button.un-bonnet', { type: 'button', 'aria-label': `Remplacer le bonnet ${i + 1}`, onclick: () => jeu.demander('Remplacer ce bonnet ?', b.porte && P.pareils(b.porte, x) ? 'C’est celui que tu portes. Tu le gardes sur la tête, mais il quitte tes bonnets.' : 'Le nouveau prend sa place. L’autre est défait.', 'Oui, remplacer', 'ok', () => garder(true, i)) }, B().image(x))), h('button.un-bonnet.porter-seul', { type: 'button', onclick: () => passer(jeu, L, (g) => { S.porter(g, m); g.projets.bonnet.cours = null; }) }, 'Juste le porter')) : h('div.rangee.fin', {}, bouton('Le ranger', 'reposer', () => garder(false), '.doux'), bouton('Le mettre', 'ok', () => garder(true), '.premier')));
      const p = choix.querySelector('.premier'); if (p) p.focus({ preventScroll: true });
    }
    if (Object.hasOwn(f.dues, 'tricot')) L.plusTard(() => window.Decouvertes.montrer(L.e, 'tricot', f.decouvertes.tricot, () => { S.solder(f, 'tricot'); jeu.enregistrer(); proposer(); }), 1500); else proposer();
    return L.e;
  }

  /* --- Mes bonnets --- */
  function bonnets(jeu) {
    const f = jeu.ferme, b = f.projets.bonnet, L = socle(jeu, '.finir'), im = portrait(f, b.porte, 'grand-portrait'), choix = h('div.choix-finir', {}); L.plan.append(im, choix);
    function maj() {
      const porte = (x) => b.porte && P.pareils(b.porte, x), mettre = (x) => { S.porter(f, x); jeu.enregistrer(); window.Sons.jouer('poser'); im.maj(x); maj(); };
      L.consigne.dire(b.porte ? 'Ce bonnet te va bien !' : 'Touche un bonnet pour le mettre.');
      choix.replaceChildren(h('div.grille-bonnets', {}, b.favoris.map((x, i) => h('button.un-bonnet', { type: 'button', 'aria-pressed': String(Boolean(porte(x))), 'aria-label': `Bonnet ${i + 1} : ${x.bandes.map(dit).join(', ')}`, onclick: () => mettre(x) }, B().image(x))), h('button.un-bonnet', { type: 'button', 'aria-pressed': String(!b.porte), 'aria-label': 'Mon chapeau de paille', onclick: () => mettre(null) }, icone('e-chapeau'))),
        h('div.rangee.fin', {}, b.porte && !b.favoris.some(porte) ? h('span.note-tricot', {}, 'Ce bonnet n’a pas de place : il reste sur ta tête.') : null, h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller('ferme') }, icone('maison'), 'Montrer à la ferme'), bouton(b.cours ? 'Continuer mon bonnet' : 'Un nouveau bonnet', 'jouer', () => jeu.rejouer(), '.premier')));
    }
    maj(); return L.e;
  }

  const VUES = { trier, filer, composer, finir, fini };
  window.Tricot = { ecran: (jeu) => { const c = jeu.ferme.projets.bonnet.cours; return jeu.vue === 'bonnets' ? bonnets(jeu) : c ? VUES[c.etape](jeu) : choisir(jeu); }, pelote, symbole };
})();
