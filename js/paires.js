/* L'album vivant : garder une vue, changer quelque chose, reprendre la même vue, puis chercher la différence.
   Une paire garde deux états du jeu (js/projets.js, js/sauvegarde.js), jamais une capture : les deux vues sont redessinées ici. Les douze photos de l'enfant ne sont pas touchées. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, P = window.Projets, T = window.Terrain, { calme, borner } = A;
  const minuscule = (t) => t.replace(/^./, (x) => x.toLowerCase()), r4 = (v) => Math.round(v * 1e4) / 1e4;
  const LA = { printemps: 'le printemps', ete: 'l’été', automne: 'l’automne', hiver: 'l’hiver' }, DES_CHAMPS = ['du haut', 'du milieu', 'du bas'];
  const COULEURS = { rouge: 'rouge', bleu: 'bleue', vert: 'verte', jaune: 'jaune' };
  /* « Un banc » devient « Le banc », « un banc ». */
  const un = (id) => minuscule(window.Amenager.NOMS[id]), le = (id) => { const [a, ...r] = window.Amenager.NOMS[id].split(' '), m = r.join(' '); return a === 'Des' ? `Les ${m}` : /^[aeiouéèêh]/i.test(m) ? `L’${m}` : `${a === 'Une' ? 'La' : 'Le'} ${m}`; };
  const plusieurs = (id) => window.Amenager.NOMS[id].startsWith('Des ');

  /* --- Dessiner un état --- */
  const IMAGE_CHAMP = (v) => (v.etape === 'labourer' || v.etape === 'ramasser' ? 'chaume' : v.etape === 'semer' ? 'laboure' : v.etape === 'moissonner' ? (v.culture === 'mais' ? 'mais-mur' : 'ble') : v.stade);
  const ETAT_CHAMP = { chaume: 'le champ se repose', laboure: 'la terre est retournée', seme: 'les graines sont dans la terre', pousse: 'le blé sort de terre', vert: 'le blé est tout vert', ble: 'le blé est doré', 'mais-pousse': 'le maïs sort de terre', 'mais-vert': 'le maïs est grand et vert', 'mais-mur': 'le maïs est mûr', bottes: 'les bottes de paille attendent' };
  const etatChamp = (v) => (v.etape === 'ramasser' ? 'bottes' : IMAGE_CHAMP(v)), BOTTES = [[.30, .36], [.56, .30], [.40, .62], [.66, .60]];
  const ADULTES = { poussin: ['poule', 'poulailler', .21], veau: ['vache', 'etable', .46], agneau: ['mouton', 'pre', .32], chevreau: ['chevre', 'chevre', .34], poulain: ['poney', 'poney', .44], lapereau: ['lapin', 'lapins', .21], oison: ['oie', 'oies', .27] };
  const PETITS = { poussin: .09, veau: .25, agneau: .18, chevreau: .19, poulain: .25, lapereau: .12, oison: .13 };
  const SAISONS_DE = { poulailler: ['hiver'], pre: ['printemps', 'automne', 'hiver'], chevre: ['automne', 'hiver'], lapins: ['automne', 'hiver'], oies: ['automne', 'hiver'] };
  const decorAdulte = (e, s) => { const d = ADULTES[e][1]; return `images/decors/4x3/${d}${(SAISONS_DE[d] || []).includes(s) ? '-' + s : ''}.webp`; };
  const pose = (src, [x, y, l, k]) => { const im = image(src, ''); im.className = 'couche'; Object.assign(im.style, { left: x * 100 + '%', top: y * 100 + '%', width: l * 100 + '%', height: k ? k * 100 + '%' : 'auto' }); return im; };
  const PIED = .80, boiteAnimal = (v) => { const l = v.grand ? ADULTES[v.e][2] : PETITS[v.e]; return [.5 - l / 2, PIED - l * 4 / 3, l, l * 4 / 3]; };
  function couches(sujet, v) {
    if (sujet === 'coin' || sujet === 'saisons') return [image(window.Saisons.decor(v.saison), ''), ...window.Amenager.couches({ amenagement: v, saison: v.saison })];
    if (sujet === 'etal') return [image('images/decors/4x3/village.webp', ''), ...window.Village.dessinDecor(v.decor)];
    if (sujet === 'champ') return [image(`images/champs/${IMAGE_CHAMP(v)}.webp`, ''), ...(v.etape === 'ramasser' ? BOTTES.map(([x, y], i) => pose(`images/champs/botte-${i % 2}.webp`, [x - .06, y - .1, .12])) : [])];
    const im = pose(v.grand ? `images/icones/${ADULTES[v.e][0]}.png` : `images/petits/${v.e}.webp`, boiteAnimal(v)); im.style.objectFit = 'contain'; im.style.objectPosition = '50% 100%';
    return [image(v.grand ? decorAdulte(v.e, v.saison) : 'images/decors/4x3/petits.webp', ''), h('i.ombre-animal', { style: { left: (.5 - im.style.width.replace('%', '') / 250) * 100 + '%', width: im.style.width.replace('%', '') * .8 + '%', top: (PIED - .025) * 100 + '%' } }), im];
  }
  const TEXTE = (sujet, v) => ({ coin: 'Ta ferme', saisons: `Ta ferme, ${LA[v.saison]}`, etal: 'Ton étal', champ: `Champ ${DES_CHAMPS[v.i] || ''} : ${ETAT_CHAMP[etatChamp(v)] || ''}`, petit: v.grand ? `${v.nom}, avec les grands` : `${v.nom}, encore bébé` }[sujet]);
  /* Une vue cadrée. Une image qui manque laisse la légende et un dessin : on ne cherche pas une différence invisible. */
  function vue(sujet, v, cadre, manque) {
    const [x, y, t] = cadre, L = couches(sujet, v), monde = h('div.photo-monde', { style: { width: 100 / t + '%', height: 100 / t + '%', left: -x / t * 100 + '%', top: -y / t * 100 + '%' } }, L), e = h('div.photo-vue' + (sujet === 'champ' ? '.large' : ''), { role: 'img', 'aria-label': TEXTE(sujet, v) }, monde);
    for (const im of L) if (im.tagName === 'IMG') im.addEventListener('error', () => { if (!e.querySelector('.absente')) { e.append(h('div.absente', {}, trace('photo'), h('span', {}, TEXTE(sujet, v)))); if (manque) manque(); } });
    return e;
  }

  /* --- Ce qui a changé --- Chaque différence sait où elle se voit, et comment elle se dit. */
  const tailles = (saison) => window.Amenager.tailles(saison), boite = (o, saison) => (o ? T.cadre(tailles(saison)[o.id], o.x, o.y, o.miroir) : null);
  const dansCadre = (b, [x, y, t]) => { if (!b) return false; const l = Math.min(b[0] + b[2], x + t) - Math.max(b[0], x), k = Math.min(b[1] + b[3], y + t) - Math.max(b[1], y); return l > 0 && k > 0 && l * k > .45 * Math.min(b[2] * b[3], t * t); };
  function dire(d, sujet) {
    const etal = sujet === 'etal', L = d.genre === 'grange' ? '' : etal ? P.ELEMENTS[d.id].nom : le(d.id), l = minuscule(L), pl = !etal && d.genre !== 'grange' && plusieurs(d.id), q = (a, b) => (pl ? b : a), chez = etal ? 'mon étal' : 'ma ferme';
    return { grange: () => [`La grange était ${COULEURS[d.a]}, elle est ${COULEURS[d.b]}.`, 'J’ai repeint la grange !', `Une belle grange ${COULEURS[d.b]}.`], deplace: () => [`${L} ${q('a', 'ont')} changé de place.`, `J’ai déplacé ${l}.`, `${L} ${q('est', 'sont')} mieux ici !`], retourne: () => [`${L} ${q('regarde', 'regardent')} de l’autre côté.`, `J’ai retourné ${l}.`],
      ajoute: () => (etal ? [`${L}, c’est nouveau !`, `J’ai installé ${l}.`, `Mon étal est plus beau avec ${l}.`] : [`Regarde : ${un(d.id)} en plus !`, `J’ai installé ${un(d.id)}.`, `Ma ferme est plus belle avec ${un(d.id)}.`]), enleve: () => [`${L} ${q('n’est', 'ne sont')} plus là.`, `J’ai rangé ${l}.`, `Il y a plus de place dans ${chez}.`] }[d.genre]();
  }
  function differences(c) {
    const { sujet, avant: a, apres: b, cadre } = c, plein = (d, A1, B1) => ({ ...d, A: A1, B: B1, dits: d.dits || dire(d, sujet) });
    if (sujet === 'coin') { const G = window.MorceauxAmenagement.grange; return P.differencesCoin(a, b).map((d) => (d.genre === 'grange' ? plein(d, G, G) : plein(d, boite(d.a || d.b, a.saison), boite(d.b || d.a, b.saison)))).filter((d) => dansCadre(d.A, cadre) || dansCadre(d.B, cadre)); }
    if (sujet === 'etal') { const ou = (q, id) => window.Village.cadreElement(id, q.ou).pos; return P.differencesEtal(a.decor, b.decor).map((d) => plein(d, ou(d.a || d.b, d.id), ou(d.b || d.a, d.id))); }
    if (sujet === 'saisons') return a.saison === b.saison ? [] : [plein({ genre: 'saison', partout: true, dits: [`Avant, c’était ${LA[a.saison]}. Maintenant, c’est ${LA[b.saison]}.`, 'Même endroit, autre saison !', { printemps: 'Tout reverdit dans ma ferme.', ete: 'Le soleil brille sur ma ferme.', automne: 'Les feuilles sont orange.', hiver: 'La neige est tombée.' }[b.saison]] }, null, null)];
    if (sujet === 'champ') { const x = etatChamp(a), y = etatChamp(b); return x === y ? [] : [plein({ genre: 'champ', dits: [`Avant, ${ETAT_CHAMP[x]}. Maintenant, ${ETAT_CHAMP[y]}.`, 'C’est le même champ, et il a bien changé !', 'J’ai bien travaillé dans ce champ.'] }, [.04, .1, .92, .88], [.04, .1, .92, .88])]; }
    return a.grand === b.grand ? [] : [plein({ genre: 'petit', dits: [`${b.nom} a bien grandi !`, `Avant, c’était un bébé. Maintenant, ${b.nom} est avec les grands.`, `J’ai pris bien soin de ${b.nom}.`] }, boiteAnimal(a), boiteAnimal(b))];
  }
  /* La saison change tout : on répond à l'endroit touché. */
  function zoneSaison(x, y, s) {
    const X = x * 1600, Y = y * 1200, champ = X > 930 && Y > 360 && Y < 796, etang = ((X - 890) / 122) ** 2 + ((Y - 838) / 82) ** 2 < 1, toit = (X > 85 && X < 350 && Y > 310 && Y < 430) || (X > 530 && X < 860 && Y > 320 && Y < 450), arbre = Y < 310 || (X < 200 && Y > 770 && Y < 980), potager = X > 430 && X < 740 && Y > 765 && Y < 882;
    if (champ) return { printemps: 'Oui, dans les champs, la terre se réveille.', ete: 'Oui, les champs sont pleins de blé et de maïs.', automne: 'Oui, les champs sont récoltés.', hiver: 'Oui, les champs dorment sous la neige.' }[s];
    if (etang) return s === 'hiver' ? 'Oui, l’étang est gelé.' : 'Oui, les canards nagent dans l’étang.'; if (potager) return s === 'hiver' ? 'Oui, le potager est sous la neige.' : 'Oui, les légumes du potager ont changé.';
    if (toit && s === 'hiver') return 'Oui, il y a de la neige sur les toits.'; if (arbre) return { printemps: 'Oui, les arbres ont des feuilles toutes neuves.', ete: 'Oui, les arbres sont bien verts.', automne: 'Oui, les feuilles sont devenues orange.', hiver: 'Oui, les arbres n’ont plus de feuilles.' }[s];
    return { printemps: 'Oui, l’herbe est fraîche et fleurie.', ete: 'Oui, l’herbe a pris le soleil.', automne: 'Oui, l’herbe est plus sombre.', hiver: 'Oui, tout est blanc.' }[s];
  }

  /* --- L'état d'aujourd'hui --- */
  const objets = (f) => f.amenagement.objets.map((o) => ({ id: o.id, x: o.x, y: o.y, miroir: Boolean(o.miroir) }));
  function maintenant(f, sujet, q = {}) {
    const e = { saison: f.saison };
    if (sujet === 'coin' || sujet === 'saisons') return { ...e, grange: f.amenagement.grange, objets: objets(f) };
    if (sujet === 'etal') return { ...e, decor: JSON.parse(JSON.stringify(f.projets.village.decor)) };
    if (sujet === 'champ') { const x = f.champs.parcelles[q.i]; return { ...e, i: q.i, etape: x.etape, culture: x.culture, stade: x.stade }; }
    const g = f.petits.grands.find((x) => x.id === q.id), p = Object.entries(f.petits.la).find(([, x]) => x.id === q.id); if (g) return { ...e, e: g.e, id: g.id, nom: g.nom, grand: true }; return p ? { ...e, e: p[0], id: p[1].id, nom: p[1].nom, grand: false } : null;
  }

  /* --- Les écrans --- */
  function socle(jeu, classe = '', droite = null) {
    const consigne = A.consigne(), plan = h('div.plan-de-jeu.paires' + classe, {}), e = h('section.ecran.scene.atelier.table-de-jeu.album-vivant', {}, h('img.bois', { src: 'images/decors/4x3/table.webp', alt: '' }), h('header.haut', {}, jeu.retour, consigne, droite), plan); let vivant = true;
    e.quitter = () => { vivant = false; }; return { e, plan, consigne, plusTard: (fn, ms) => setTimeout(() => { if (vivant) fn(); }, calme() ? Math.min(200, ms) : ms) };
  }
  const echec = (jeu, e) => A.annonce(e, 'maison', 'Ce n’est pas encore gardé', 'L’appareil n’a pas pu enregistrer. Rien n’est perdu, essaie encore.', [bouton('Essayer encore', 'retourner', () => jeu.rejouer(), '.premier')]);
  const passer = (jeu, e, fn) => { const r = jeu.valider(fn); if (r === 'echec') echec(jeu, e); return r === 'oui'; };
  const carnetPlein = (b) => b.paires.length || b.derniere, versCarnet = (jeu) => (carnetPlein(jeu.ferme.projets.album) ? h('button.pastille.droite', { type: 'button', onclick: () => jeu.montrer('carnet') }, trace('carnet'), 'Mon carnet') : null);
  const commencer = (jeu, e, sujet, cadre, avant, apres = null) => passer(jeu, e, (g) => { const b = g.projets.album; b.cours = { no: ++g.projets.n, sujet, cadre, avant, apres, niveau: Math.min(2, b.n), legende: 0, trouvee: false }; g.projets.vu = 'album'; return true; });
  const ENTIER = [0, 0, 1];

  /* --- Choisir --- */
  let page = 0;
  function choisir(jeu) {
    const f = jeu.ferme, L = socle(jeu, '.choix-paire', versCarnet(jeu)), petits = [...Object.values(f.petits.la), ...f.petits.grands].filter((q) => q.id), etal = Object.keys(P.ELEMENTS).some((id) => P.possede(f.projets.village, id));
    const S2 = [['coin', 'Change un objet ou une couleur.', maintenant(f, 'coin')], ['saisons', 'Le même endroit, à deux saisons.', maintenant(f, 'saisons')], ['champ', 'Regarde-le changer.', maintenant(f, 'champ', { i: f.champs.active || 0 })], petits.length ? ['petit', 'Qui a grandi ?', maintenant(f, 'petit', petits[0])] : null, etal ? ['etal', 'Installe-le autrement.', maintenant(f, 'etal')] : null].filter(Boolean);
    const pages = Math.ceil(S2.length / 3); if (page >= pages) page = 0; const vus = S2.slice(page * 3, page * 3 + 3);
    L.consigne.dire('Quelle vue veux-tu garder ?');
    L.plan.append(h('div.cartes-tricot', {}, vus.map(([id, texte, v], i) => h('button.carte-tricot' + (id === 'coin' ? '.premier' : ''), { type: 'button', onclick: () => { window.Voix.arreter(); window.Sons.jouer('poser'); jeu.montrer({ sujet: id }); } }, vue(id, v, id === 'coin' ? [.28, .25, .5] : id === 'petit' ? [.15, .2, .7] : ENTIER), h('b', {}, P.SUJETS[id]), h('span', {}, texte)))), pages > 1 ? h('div.rangee.fin', {}, bouton('D’autres idées', 'idee', () => { page = (page + 1) % pages; jeu.rejouer(); }, '.doux')) : '');
    return L.e;
  }

  /* --- La première vue --- */
  const modifiable = (f, cadre) => { const D = tailles(f.saison); return dansCadre(window.MorceauxAmenagement.grange, cadre) || f.amenagement.objets.some((o) => dansCadre(boite(o, f.saison), cadre)) || (f.amenagement.objets.length < S.POSES && T.ESSAIS.some(([x, y]) => x > cadre[0] + .05 && x < cadre[0] + cadre[2] - .05 && y > cadre[1] + .05 && y < cadre[1] + cadre[2] && !T.raison(D, 'banc', x, y, f.amenagement.objets))); };
  const TAILLES = [.56, .36];
  function cadrer(jeu, sujet) {      // « Mon coin de ferme » et « Les saisons » : l'enfant déplace le cadre
    const f = jeu.ferme, v = maintenant(f, sujet), decor = h('div.decor', {}, couches(sujet, v)), consigne = A.consigne(), e = h('section.ecran.scene.atelier.panneau.a-cadrer', {}, decor, h('header.haut', {}, h('button.pastille', { type: 'button', onclick: () => jeu.rejouer() }, trace('retour'), 'Les idées'), consigne)); e.cadre = [.10, .95]; e.quitter = () => {};
    let taille = 0, x = .47, y = .52, doigt = null; const cadre = h('div.cadre', { tabindex: '0', role: 'group', 'aria-label': 'Le cadre de la vue. Les flèches le déplacent.' }, h('i'), h('i'), h('i'), h('i')); decor.append(h('div.sur-cadre', {}, cadre));
    const [gx, gy, gl, gk] = window.MorceauxAmenagement.grange, grange = sujet === 'coin' ? h('button.pastille', { type: 'button', onclick: () => { taille = 0; x = gx + gl / 2; y = gy + gk / 2 + .06; placer(); window.Sons.jouer('poser', .5); consigne.dire('La grange est dans le cadre. Tu pourras la repeindre !'); } }, trace('ecran'), h('span', {}, 'Cadrer la grange')) : null;
    const ok = bouton('Garder la première vue', 'photo', garder, '.premier'), zoom = h('button.pastille', { type: 'button', onclick: () => { taille = 1 - taille; placer(); } }, trace('loupe'), h('span', {}, 'Plus près')); e.append(h('div.rangee.barre-cadre', {}, grange, zoom, ok));
    const lu = () => { const t = TAILLES[taille]; return [r4(x - t / 2), r4(y - t / 2), t]; };
    function placer() { const m = TAILLES[taille] / 2; x = borner(x, m, 1 - m); y = borner(y, .11 + m, .96 - m); Object.assign(cadre.style, A.place([x - m, y - m, m * 2, m * 2])); zoom.lastChild.textContent = taille ? 'Plus loin' : 'Plus près'; }
    decor.addEventListener('pointerdown', (ev) => { if (ev.button || !ev.isPrimary) return; doigt = [ev.pointerId, ev.clientX, ev.clientY, x, y]; try { decor.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } });
    decor.addEventListener('pointermove', (ev) => { if (!doigt || doigt[0] !== ev.pointerId) return; const r = decor.getBoundingClientRect(); x = doigt[3] + (ev.clientX - doigt[1]) / r.width; y = doigt[4] + (ev.clientY - doigt[2]) / r.height; placer(); });
    for (const n of ['pointerup', 'pointercancel']) decor.addEventListener(n, () => { doigt = null; });
    cadre.addEventListener('keydown', (ev) => { const k = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[ev.key]; if (k) { ev.preventDefault(); x += k[0]; y += k[1]; placer(); } });
    function garder() { if (sujet === 'coin' && !modifiable(f, lu())) { consigne.dire('Ici, on ne peut rien changer. Touche « Cadrer la grange », ou déplace le cadre.'); return; } window.Sons.jouer('declic'); if (commencer(jeu, e, sujet, lu(), maintenant(f, sujet))) jeu.rejouer(); }
    consigne.dire('Glisse le cadre où tu veux, puis garde la première vue.'); placer(); e.essai = { garder, aller(a, b, t = 0) { taille = t; x = a; y = b; placer(); } }; return e;
  }
  function premiere(jeu, { sujet, i = 0 }) {
    if (sujet === 'coin' || sujet === 'saisons') return cadrer(jeu, sujet);
    const f = jeu.ferme, L = socle(jeu, '.une-vue', h('button.pastille.droite', { type: 'button', onclick: () => jeu.rejouer() }, trace('retour'), 'Les idées')); let corps, choix = [], garder;
    if (sujet === 'champ') { const v = maintenant(f, 'champ', { i }); choix = DES_CHAMPS.map((n, k) => [`Champ ${n}`, k]); corps = vue('champ', v, ENTIER); garder = () => commencer(jeu, L.e, 'champ', ENTIER, v); L.consigne.dire(`Le champ ${DES_CHAMPS[i]} : ${ETAT_CHAMP[etatChamp(v)]}.`); }
    if (sujet === 'etal') { const v = maintenant(f, 'etal'); corps = vue('etal', v, ENTIER); garder = () => commencer(jeu, L.e, 'etal', ENTIER, v); L.consigne.dire('Voici ton étal. Garde cette vue, puis change-le.'); }
    if (sujet === 'petit') {
      const Q = [...Object.values(f.petits.la), ...f.petits.grands.slice(-4)].filter((q) => q.id), q = Q[i] || Q[0], v = maintenant(f, 'petit', q); choix = Q.map((x, k) => [x.nom, k]); corps = vue('petit', { ...v, grand: false }, [.15, .2, .7]);
      garder = () => commencer(jeu, L.e, 'petit', [.15, .2, .7], { ...v, grand: false }, v.grand ? v : null); L.consigne.dire(v.grand ? `${v.nom} est déjà avec les grands. Voici un souvenir de ses premiers jours.` : `Voici ${v.nom}. Garde sa première vue.`);
    }
    L.plan.append(corps, h('div.cote-paire', {}, choix.length > 1 ? h('div.choix-sujet', { role: 'radiogroup', 'aria-label': 'Ce que tu regardes' }, choix.map(([n, k]) => h('button.pastille', { type: 'button', role: 'radio', 'aria-checked': String(k === i), onclick: () => jeu.montrer({ sujet, i: k }) }, n))) : null, bouton('Garder la première vue', 'photo', () => { window.Sons.jouer('declic'); if (garder()) jeu.rejouer(); }, '.premier')));
    return L.e;
  }

  /* --- Changer, puis reprendre --- */
  function reprendre(jeu, e, consigne, rate) {
    const f = jeu.ferme, c = f.projets.album.cours, b = maintenant(f, c.sujet, c.avant); if (!b) { rate(''); return; }
    if (c.sujet === 'coin') b.saison = c.avant.saison;      // on ne cherche que ce que l'enfant a changé, pas la saison
    const L = differences({ ...c, apres: b }); if (!L.length) { rate(c.sujet === 'coin' && P.differencesCoin(c.avant, b).length ? 'Ce changement est en dehors du cadre. Change quelque chose dans le cadre.' : 'Rien n’a changé. Change encore quelque chose !'); return; }
    window.Sons.jouer('declic'); if (passer(jeu, e, (g) => { const q = g.projets.album.cours; if (!q || q.no !== c.no) return false; q.apres = b; return true; })) jeu.rejouer();
  }
  function changer(jeu) {
    const f = jeu.ferme, c = f.projets.album.cours, sur = c.sujet === 'coin' || c.sujet === 'etal';
    if (sur) {      // on change la ferme, ou l'étal, sans quitter la paire : le cadre reste visible
      const prendre = h('button.pastille.reprendre', { type: 'button', onclick: () => reprendre(jeu, e, consigne, (t) => consigne.dire(t)) }, trace('photo'), 'Reprendre', h('span.long', {}, ' la vue')), change = () => { const b = maintenant(f, c.sujet, c.avant); b.saison = c.avant.saison; return differences({ ...c, apres: b }).length; }, maj = () => prendre.classList.toggle('premier', change() > 0);
      const enregistrer = (...x) => { const r = jeu.enregistrer(...x); maj(); return r; }, moi = { ...jeu, enregistrer, montrer: () => {}, vue: 'etal', rejouer: () => {} }, e = c.sujet === 'coin' ? window.Amenager.ecran(moi) : window.Village.ecran(moi), haut = e.querySelector('.haut'), phrase = haut.querySelector('.consigne'), consigne = phrase.dire ? phrase : { dire: (t) => { phrase.textContent = t; } };
      haut.append(prendre); e.classList.add('change-paire'); if (c.sujet === 'coin') e.querySelector('.decor').append(h('div.sur-cadre.leger', {}, h('div.cadre', { style: A.place([c.cadre[0], c.cadre[1], c.cadre[2], c.cadre[2]]) }, h('i'), h('i'), h('i'), h('i')))); maj();
      setTimeout(() => { if (!e.isConnected || change()) return; const coin = c.sujet === 'coin', court = coin ? 'Change quelque chose dans le cadre.' : 'Change ton étal.', long = coin ? 'Change quelque chose dans le cadre : déplace un objet, ou repeins la grange.' : 'Change ton étal : déplace, ajoute ou retourne un objet.'; consigne.dire(window.matchMedia('(max-height: 599px), (max-width: 899px)').matches ? court : long, long); }, 60); return e;
    }
    const L = socle(jeu, '.une-vue', versCarnet(jeu)), b = maintenant(f, c.sujet, c.avant), pret = b && differences({ ...c, apres: b }).length, vers = (texte, ic, ecran) => h('button.bouton', { type: 'button', onclick: () => jeu.allerProjet('album', ecran) }, ic.endsWith('.png') ? icone(ic.slice(0, -4)) : trace(ic), texte); let phrase, boutons = [];
    const saison = vers('Changer de saison', 'feuille', 'saisons'), reprise = bouton('Reprendre la vue', 'photo', () => reprendre(jeu, L.e, L.consigne, (t) => L.consigne.dire(t)), '.premier');
    if (!b) phrase = 'Cette vue n’a pas de suite. Choisis-en une autre : tes souvenirs restent dans le carnet.';
    else if (pret) { phrase = { saisons: `Maintenant, c’est ${LA[f.saison]}. Reprends la vue !`, champ: `Maintenant, ${ETAT_CHAMP[etatChamp(b)]}. Reprends la vue !`, petit: `${b.nom} est maintenant avec les grands. Reprends la vue !` }[c.sujet]; boutons = [reprise]; }
    else if (c.sujet === 'saisons') { phrase = 'Ta première vue est gardée, aussi longtemps que tu veux. À une autre saison, reprends la vue.'; boutons = [saison]; }
    else if (c.sujet === 'champ') { const repos = b.etape === 'attendre' || f.saison === 'hiver'; phrase = repos ? 'Ta première vue est gardée. Ce champ changera à la prochaine saison.' : `Ta première vue est gardée. Travaille dans le champ ${DES_CHAMPS[b.i]}, puis reviens.`; boutons = [repos ? saison : vers('Aller aux champs', 'moissonneuse.png', 'champs')]; }
    else { phrase = `Ta première vue est gardée. ${b.nom} grandit un peu à chaque saison.`; boutons = [vers(`Voir ${b.nom}`, `petit-${b.e}.png`, 'petits'), saison]; }
    L.consigne.dire(phrase); L.plan.append(vue(c.sujet, c.avant, c.cadre), h('div.cote-paire', {}, boutons, h('button.bouton.doux', { type: 'button', onclick: () => jeu.demander('Choisir une autre paire ?', 'Cette première vue s’en va. Ta ferme ne change pas.', 'Oui, changer', 'retourner', () => { passer(jeu, L.e, (g) => { g.projets.album.cours = null; return true; }); jeu.rejouer(); }) }, trace('idee'), 'Une autre paire'))); return L.e;
  }

  /* --- Comparer --- mode 'cours' : la paire que l'on vient de finir. mode 'deviner' : une paire gardée, à faire chercher à quelqu'un. */
  const QUESTIONS = { coin: 'Qu’est-ce qui a changé ?', saisons: 'Touche quelque chose qui a changé.', champ: 'Qu’est-ce qui a changé ?', petit: 'Qui a grandi ?', etal: 'Qu’est-ce qui a changé ?' };
  function comparer(jeu, c, mode) {
    const f = jeu.ferme, cours = mode === 'cours', niveau = cours ? c.niveau : 0, D = differences(c), illustre = c.sujet === 'petit', L = socle(jeu, '.comparer', cours ? null : h('button.pastille.droite', { type: 'button', onclick: () => jeu.montrer('carnet') }, trace('carnet'), 'Mon carnet')), volet = niveau === 1;
    let trouvee = null, essais = 0, incomplet = false, cote = 'apres'; const manque = () => { incomplet = true; if (!trouvee) reveler(true); };
    const figure = (q, nom) => { const v = vue(c.sujet, c[q], c.cadre, manque), b = h('button.vue-paire', { type: 'button', 'data-cote': q, 'aria-label': `${nom} : ${TEXTE(c.sujet, c[q])}`, onclick: (ev) => toucher(ev, q) }, v); return h('figure.vue-cote', { 'data-cote': q }, h('figcaption', {}, nom), b); };
    const A1 = figure('avant', 'Avant'), B1 = figure('apres', 'Après'), vues = h('div.vues' + (volet ? '.volet' : '') + (c.sujet === 'champ' ? '.larges' : ''), {}, A1, B1), panneau = h('div.cote-paire', {});
    /* Avant / Après : deux boutons fixes. Sur un téléphone, la vue change au même endroit ; avec le volet, ils l'ouvrent et le ferment. */
    const cotes = ['avant', 'apres'].map((q) => h('button.pastille', { type: 'button', role: 'radio', onclick: () => { montrer(q); window.Voix.dire(`${q === 'avant' ? 'Avant' : 'Après'} : ${minuscule(TEXTE(c.sujet, c[q]))}.`); } }, q === 'avant' ? 'Avant' : 'Après')), bascule = h('div.bascule-vues', { role: 'radiogroup', 'aria-label': 'La vue' }, cotes);
    const reglette = volet ? h('input.reglette', { type: 'range', min: '0', max: '100', value: '50', 'aria-label': 'Le volet, entre avant et après', oninput: () => ouvrir(+reglette.value) }) : null; if (volet) vues.append(h('i.trait-volet', {}), reglette);
    function ouvrir(v) { vues.style.setProperty('--v', v + '%'); reglette.value = v; cotes[0].setAttribute('aria-checked', String(v >= 95)); cotes[1].setAttribute('aria-checked', String(v <= 5)); }
    function montrer(q) { cote = q; vues.dataset.vue = q; cotes.forEach((b, i) => b.setAttribute('aria-checked', String((i ? 'apres' : 'avant') === q))); if (volet) ouvrir(q === 'avant' ? 100 : 0); }
    const halo = (d, b, v) => { if (!b) return; const [x, y, t] = c.cadre, m = .012; v.querySelector('.photo-vue').append(h('i.halo-paire', { style: A.place([(b[0] - m - x) / t, (b[1] - m - y) / t, (b[2] + 2 * m) / t, (b[3] + 2 * m) / t]) })); };
    function toucher(ev, q) {
      if (!ev.detail) return; if (trouvee) return; const r = ev.currentTarget.querySelector('.photo-vue').getBoundingClientRect(), [x, y, t] = c.cadre, u = x + (ev.clientX - r.left) / r.width * t, v = y + (ev.clientY - r.top) / r.height * t, mx = Math.max(.015, 24 / r.width * t), my = Math.max(.015, 24 / r.height * t);
      const dans = (b) => b && u > b[0] - mx && u < b[0] + b[2] + mx && v > b[1] - my && v < b[1] + b[3] + my, d = D.filter((z) => z.partout || dans(z.A) || dans(z.B)).sort((a, b) => (a.genre === 'grange') - (b.genre === 'grange'))[0];
      if (!d) { essais++; window.Sons.jouer('prendre', .4); L.consigne.dire(essais > 1 ? 'Ici, rien n’a changé. Passe doucement d’une vue à l’autre.' : 'Ici, rien n’a changé. Regarde encore !'); return; }
      trouver(d, d.partout ? zoneSaison(u, v, c.apres.saison) : `Oui ! ${d.dits[0]}`);
    }
    function trouver(d, phrase) { trouvee = d; window.Sons.jouer('juste'); halo(d, d.A, A1); halo(d, d.B, B1); vues.classList.add('trouvee'); if (volet) ouvrir(50); L.consigne.dire(phrase); raconter(d); }
    function reveler() { if (D[0]) trouver(D[0], D[0].dits[0]); else { L.consigne.dire('Une des vues n’existe plus. Choisis une autre paire.'); raconter({ dits: ['Un souvenir de ma ferme.'] }); } }
    /* Une légende, à écouter avant de choisir. */
    function raconter(d) {
      const fin = c.legende < d.dits.length ? c.legende : 0;
      if (!cours) { panneau.replaceChildren(bascule, h('p.legende', {}, d.dits[fin], ecouter(d.dits[fin], 'la légende')), h('div.rangee.fin', {}, bouton('Mon carnet', 'carnet', () => jeu.montrer('carnet'), '.premier'))); return; }
      let choisie = 0; const L2 = d.dits.map((t, i) => h('button.choix-legende', { type: 'button', role: 'radio', 'aria-checked': String(!i), onclick: () => { choisie = i; L2.forEach((b, k) => b.setAttribute('aria-checked', String(k === i))); window.Voix.dire(t); } }, trace('son'), h('span', {}, t)));
      panneau.replaceChildren(bascule, h('b.titre-legende', {}, 'Choisis ta légende'), h('div.legendes', { role: 'radiogroup', 'aria-label': 'La légende' }, L2), h('div.rangee.fin', {}, bouton('C’est ma légende', 'ok', () => { const no = c.no; if (passer(jeu, L.e, (g) => { const q = g.projets.album.cours; if (!q || q.no !== no) return false; q.legende = choisie; return S.finirPaire(g, no); })) { window.Sons.jouer('reussite'); jeu.montrer('fini'); } }, '.premier')));
    }
    function chercher() {
      const indice = h('button.pastille', { type: 'button', onclick: () => { const d = D[0]; if (!d) return; const b = d.B || d.A, [x, y, t] = c.cadre, gauche = b && b[0] + b[2] / 2 < x + t / 2, haut = b && b[1] + b[3] / 2 < y + t / 2; L.consigne.dire(d.partout ? 'Regarde les arbres, puis les champs.' : d.genre === 'champ' ? 'Regarde la terre et les plantes.' : `Regarde ${haut ? 'en haut' : 'en bas'}, ${gauche ? 'à gauche' : 'à droite'}.`); } }, trace('idee'), 'Un indice'), reponse = h('button.pastille', { type: 'button', onclick: () => reveler() }, trace('loupe'), 'Voir la réponse');
      panneau.replaceChildren(...[bascule, h('div.aides-paire', {}, indice, reponse), cours ? h('div.niveaux-paire', { role: 'radiogroup', 'aria-label': 'Comment chercher' }, P.NIVEAUX.map((n, i) => h('button.pastille', { type: 'button', role: 'radio', 'aria-checked': String(i === niveau), onclick: () => { if (i === niveau) return; c.niveau = i; jeu.enregistrer(false); jeu.rejouer(); } }, n))) : null].filter(Boolean));
      L.consigne.dire(niveau === 2 ? 'Touche ce que tu as changé. Après, tu le feras deviner !' : volet ? `${QUESTIONS[c.sujet]} Fais glisser le volet.` : QUESTIONS[c.sujet]);
    }
    L.plan.append(vues, panneau); montrer('apres'); if (volet) ouvrir(50);
    if (cours) chercher(); else { L.consigne.dire('Qu’est-ce qui a changé ? Fais chercher quelqu’un.'); panneau.replaceChildren(bascule, h('div.rangee.fin', {}, bouton('Voir la réponse', 'loupe', () => reveler(), '.doux'), bouton('Chercher', 'jouer', chercher, '.premier'))); }
    if (illustre && cours) vues.append(h('small.note-illustre', {}, 'Souvenir illustré')); L.e.essai = { trouver: () => reveler(), D, get cote() { return cote; }, get incomplet() { return incomplet; } }; return L.e;
  }

  /* --- Fini --- On garde, on fait deviner, ou l'on remet comme avant. */
  function fini(jeu) {
    const f = jeu.ferme, b = f.projets.album, c = b.derniere; if (!c) return choisir(jeu);
    const L = socle(jeu, '.comparer', versCarnet(jeu)), D = differences(c), dit = (D[0] ? D.find((d) => d.dits[c.legende]) || D[0] : { dits: ['Un souvenir de ma ferme.'] }).dits, texte = dit[c.legende] || dit[0], panneau = h('div.cote-paire.suite-paire', {}), gardee = () => b.paires.some((q) => q.no === c.no);
    const vues = h('div.vues' + (c.sujet === 'champ' ? '.larges' : ''), { 'data-vue': 'apres' }, h('figure.vue-cote', { 'data-cote': 'avant' }, h('figcaption', {}, 'Avant'), vue(c.sujet, c.avant, c.cadre)), h('figure.vue-cote', { 'data-cote': 'apres' }, h('figcaption', {}, 'Après'), vue(c.sujet, c.apres, c.cadre)));
    const cotes = ['avant', 'apres'].map((q) => h('button.pastille', { type: 'button', role: 'radio', 'aria-checked': String(q === 'apres'), onclick: () => { vues.dataset.vue = q; cotes.forEach((b2, i) => b2.setAttribute('aria-checked', String((i ? 'apres' : 'avant') === q))); } }, q === 'avant' ? 'Avant' : 'Après')); L.plan.append(vues, h('div.cote-paire', {}, h('div.bascule-vues', { role: 'radiogroup', 'aria-label': 'La vue' }, cotes), panneau));
    const garder = (r = null) => { let plein = false; if (passer(jeu, L.e, (g) => { plein = S.garderPaire(g, r) === 'plein'; return !plein; })) { window.Sons.jouer('reussite'); proposer('Ton souvenir est dans le carnet.'); } else if (plein) remplacer(); };
    function remplacer() { L.consigne.dire('Ton carnet a déjà six paires. Touche celle que tu remplaces.'); panneau.replaceChildren(h('div.grille-paires', {}, b.paires.map((q, i) => h('button.petite-paire', { type: 'button', 'aria-label': `Remplacer : ${P.SUJETS[q.sujet]}`, onclick: () => jeu.demander('Remplacer cette paire ?', 'La nouvelle prend sa place dans le carnet.', 'Oui, remplacer', 'ok', () => garder(i)) }, vue(q.sujet, q.apres, q.cadre)))), h('div.rangee.fin', {}, bouton('Ne pas la garder', 'fermer', () => proposer(), '.doux'))); }
    const defaisable = () => (c.sujet === 'coin' || c.sujet === 'etal') && D.length > 0;
    function comme() {      // seulement la modification de cette paire
      let n = 0; const M = tailles(f.saison), essai = JSON.parse(JSON.stringify({ amenagement: f.amenagement, projets: { village: { decor: f.projets.village.decor } } })), permis = (o, autres) => !T.raison(M, o.id, o.x, o.y, autres);
      if (!P.defaire(essai, c.sujet, D, permis)) { proposer(c.sujet === 'coin' ? 'Tu as changé cet endroit depuis : la place est prise. Ta ferme reste comme elle est.' : 'Ton étal a changé depuis. Il reste comme il est.'); return; }
      if (passer(jeu, L.e, (g) => { n = P.defaire(g, c.sujet, D, permis); return n > 0; })) { window.Sons.jouer('poser'); remis = true; proposer('C’est remis comme avant !'); }
    }
    let remis = false, dansAlbum = false;
    function photo() {      // facultatif : une page de l'album, clairement appelée « Souvenir »
      const v = c.apres, D2 = tailles(v.saison), couche = (s, [x, y, l, k], m) => ({ s, x: r4(m ? x + l : x), y: r4(y), l: r4(l), k: r4(k), m: [m ? -1 : 1, 0, 0, 1] }), q = { lieu: 'ferme', saison: v.saison, temps: 'soleil', souvenir: true, cadre: c.cadre.slice(), fond: window.Saisons.decor(v.saison), couches: window.Amenager.couches({ amenagement: v, saison: v.saison }).map((im, i) => { const src = im.getAttribute('src'); if (v.grange !== 'rouge' && !i) return couche(src, window.MorceauxAmenagement.grange, false); const o = [...v.objets].sort((a, z) => a.y - z.y)[i - (v.grange === 'rouge' ? 0 : 1)]; return couche(src, T.cadre(D2[o.id], o.x, o.y, o.miroir), o.miroir); }) };
      if (passer(jeu, L.e, (g) => { if (g.album.length >= S.PHOTOS) return false; g.album.push(q); return true; })) { dansAlbum = true; window.Sons.jouer('declic'); proposer('Ce souvenir est aussi dans ton album.'); }
    }
    function proposer(mot) {
      L.consigne.dire(mot || (c.niveau === 2 ? 'À toi de faire deviner !' : 'Bravo ! Ta paire est finie.')); const page2 = ['coin', 'saisons'].includes(c.sujet) && f.album.length < S.PHOTOS && !dansAlbum;
      const B = [gardee() ? null : bouton('Dans mon carnet', 'carnet', () => garder(), c.niveau === 2 ? '' : '.premier'), bouton('Faire deviner', 'loupe', () => jeu.montrer({ deviner: c.no }), c.niveau === 2 || gardee() ? '.premier' : ''), defaisable() && !remis ? bouton('Remettre comme avant', 'retourner', comme, '.doux') : null, page2 ? bouton('Aussi dans mon album', 'photo', photo, '.doux') : null, bouton('Une autre paire', 'jouer', () => jeu.rejouer(), '.doux')].filter(Boolean);
      panneau.replaceChildren(h('p.legende', {}, texte, ecouter(texte, 'la légende')), h('div.fin-paire', {}, B));
    }
    if (Object.hasOwn(f.dues, 'paires')) { panneau.replaceChildren(h('p.legende', {}, texte)); L.consigne.dire('Bravo ! Ta paire est finie.'); L.plusTard(() => window.Decouvertes.montrer(L.e, 'paires', f.decouvertes.paires, () => { S.solder(f, 'paires'); jeu.enregistrer(); proposer(); }), 1200); } else proposer();
    L.e.essai = { garder, comme, photo }; return L.e;
  }

  /* --- Mon carnet --- */
  function carnet(jeu) {
    const b = jeu.ferme.projets.album, L = socle(jeu, '.un-carnet'), derniere = b.derniere && !b.paires.some((q) => q.no === b.derniere.no) ? b.derniere : null;
    const carte = (q, nom) => h('button.carte-paire', { type: 'button', onclick: () => jeu.montrer({ deviner: q.no }) }, h('span.duo', {}, vue(q.sujet, q.avant, q.cadre), vue(q.sujet, q.apres, q.cadre)), h('b', {}, nom || P.SUJETS[q.sujet]));
    L.consigne.dire('Touche une paire, puis fais-la deviner.'); L.plan.append(h('div.cartes-paires', {}, b.paires.map((q) => carte(q)), derniere ? carte(derniere, 'La dernière, pas encore gardée') : null), h('div.rangee.fin', {}, h('small.note-carnet', {}, `Souvenirs illustrés : ${b.paires.length} sur ${P.PAIRES}${derniere ? '. « La dernière » laissera sa place à la prochaine.' : ''}`), bouton(b.cours ? 'Continuer ma paire' : 'Une nouvelle paire', 'jouer', () => jeu.rejouer(), '.premier'))); return L.e;
  }

  function ecran(jeu) {
    const b = jeu.ferme.projets.album, v = jeu.vue;
    if (v === 'carnet') return carnet(jeu); if (v === 'fini') return fini(jeu);
    if (v && v.deviner) { const q = [...b.paires, b.derniere].find((x) => x && x.no === v.deviner); if (q) return comparer(jeu, q, 'deviner'); }
    if (b.cours) return b.cours.apres ? comparer(jeu, b.cours, 'cours') : changer(jeu);
    return v && v.sujet ? premiere(jeu, v) : choisir(jeu);
  }
  window.Paires = { couches, ecran, differences, vue, maintenant };
})();
