/* Aménager sa ferme : on choisit un objet, on le glisse sur l'herbe, on regarde, puis on le pose. Un objet rangé revient dans la liste ; rien n'est perdu et rien ne coûte.
   Les places permises sont dans js/terrain.js, les images dans js/amenagement-morceaux.js (outils/blender/jeu_amenagement.py). */
(function () {
  'use strict';
  const { h, trace, image, bouton } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, T = window.Terrain, M = window.MorceauxAmenagement;
  const OBJETS = [['pommier', 'Un pommier'], ['sapin', 'Un sapin'], ['buisson', 'Un buisson'], ['fleurs', 'Des fleurs'], ['barriere', 'Une barrière'], ['dalles', 'Un petit chemin'], ['banc', 'Un banc'], ['puits', 'Un puits'], ['epouvantail', 'Un épouvantail'], ['meule', 'Une botte ronde'], ['lanterne', 'Une lanterne'], ['bain', 'Un bain d’oiseaux']];
  /* Les grands objets, à gagner dans « Mes surprises » (js/recompenses.js). Pas encore gagnés, ils sont montrés avec leur prix. */
  const GAGNES = window.Recompenses.TOUTES.filter((r) => S.GAGNES.includes(r.id)).map((r) => [r.id, r.nom]); OBJETS.push(...GAGNES);
  const NOMS = Object.fromEntries(OBJETS), COULEURS = [['rouge', 'Rouge'], ['bleu', 'Bleue'], ['vert', 'Verte'], ['jaune', 'Jaune']];
  /* L'image de la saison, si elle existe. */
  const forme = (id, saison) => [`${id}-${saison}`, id].find((n) => M.objets[n]) || `${id}-ete`;
  const lien = (n) => `images/amenagement/${n}.webp`;
  function poser(im, id, o, saison) { const n = forme(id, saison); const [x, y, l, k] = T.cadre(M.objets[n], o.x, o.y, o.miroir); Object.assign(im.style, { left: x * 100 + '%', top: y * 100 + '%', width: l * 100 + '%', height: k * 100 + '%', transform: o.miroir ? 'scaleX(-1)' : '' }); im.dataset.nom = 'pose-' + id; return im; }
  const tailles = (saison) => Object.fromEntries(OBJETS.map(([id]) => [id, M.objets[forme(id, saison)]]));
  function grange(couleur, saison) { if (couleur === 'rouge') return null; const im = image(lien(`grange-${couleur}-${saison}`)), [x, y, l, k] = M.grange; im.className = 'couche'; Object.assign(im.style, { left: x * 100 + '%', top: y * 100 + '%', width: l * 100 + '%', height: k * 100 + '%' }); return im; }
  /* Ce que l'enfant a posé, du plus loin au plus près. */
  const objets = (f) => [...f.amenagement.objets].sort((a, b) => a.y - b.y).map((o) => { const im = image(lien(forme(o.id, f.saison))); im.className = 'couche'; return poser(im, o.id, o, f.saison); });
  const couches = (f) => [grange(f.amenagement.grange, f.saison), ...objets(f)].filter(Boolean);

  function ecran(jeu) {
    const f = jeu.ferme, a = f.amenagement, D = tailles(f.saison); let tenu = null, couleur = null, doigt = null;      // tenu : { id, x, y, miroir, rang } ; rang : place dans la liste s'il était déjà posé
    const consigne = A.consigne(), sol = image(window.Saisons.decor(f.saison), 'La ferme vue d’en haut'), decor = h('div.decor', {}, sol, h('div.poses', {}), h('button.zone.terrain', { type: 'button', tabindex: '-1', 'aria-hidden': 'true' })), poses = decor.children[1], zone = decor.children[2];
    const liste = h('div.catalogue', { role: 'group', 'aria-label': 'Les objets à poser' }, h('button.outil', { type: 'button', onclick: peindre }, image(lien('grange-choix')), h('span', {}, 'La grange')), [...OBJETS.filter(([id]) => S.GAGNES.includes(id) && S.a(f, id)), ...OBJETS.filter(([id]) => !S.GAGNES.includes(id)), ...OBJETS.filter(([id]) => S.GAGNES.includes(id) && !S.a(f, id))].map(([id, nom]) => { const loin = S.GAGNES.includes(id) && !S.a(f, id); return h('button.outil' + (loin ? '.a-gagner' : ''), { type: 'button', 'data-id': id, onclick: () => (loin ? promettre(id, nom) : prendre(id)) }, image(lien('i-' + id)), loin ? h('b.prix', { 'aria-label': `${nom} : à gagner, ${S.COUTS[id]} paniers` }, trace('panier'), S.COUTS[id]) : h('span', {}, nom)); }));
    const barre = h('div.rangee.amenager-barre'), e = h('section.ecran.scene.atelier.panneau.amenager', {}, decor, h('header.haut', {}, jeu.retour, consigne), liste, barre);
    const fantome = h('button.fantome', { type: 'button', 'aria-label': 'L’objet à poser. Les flèches le déplacent.' }, image(''));

    const autres = () => a.objets.filter((_, i) => !tenu || i !== tenu.rang), pourquoi = () => T.raison(D, tenu.id, tenu.x, tenu.y, autres());
    const borne = (o) => { o.x = A.borner(o.x, .01, .99); o.y = A.borner(o.y, .36, .80); };
    function prendre(id) {
      if (a.objets.length >= S.POSES && !(tenu && tenu.rang !== undefined)) { finir(); consigne.dire('Ta ferme est bien remplie ! Touche un objet, puis « Ranger ».'); return; }
      const p = T.libre(D, id, a.objets) || [.42, .76]; couleur = null; tenu = { id, x: p[0], y: p[1], miroir: false }; window.Sons.jouer('prendre'); dessiner(); fantome.focus({ preventScroll: true });
    }
    function promettre(id, nom) { if (tenu || couleur) finir(); const n = S.COUTS[id], j = S.paniers(f); consigne.dernier = ''; window.Sons.jouer('prendre', .5); consigne.dire(j >= n ? `${nom} : tu as assez de paniers ! Va dans « Mes surprises ».` : `${nom} : il faut ${n} paniers. Tu en as ${j}.`); }
    function reprendre(i) { couleur = null; tenu = { ...a.objets[i], rang: i }; window.Sons.jouer('prendre'); dessiner(); fantome.focus({ preventScroll: true }); }
    function finir() { tenu = null; couleur = null; doigt = null; dessiner(); }
    function valider() { if (!tenu || pourquoi()) return; const { rang, ...o } = tenu, neuf = { id: o.id, x: Math.round(o.x * 1e4) / 1e4, y: Math.round(o.y * 1e4) / 1e4, miroir: Boolean(o.miroir) }; if (rang === undefined) a.objets.push(neuf); else a.objets[rang] = neuf; jeu.enregistrer(); window.Sons.jouer('poser'); finir(); consigne.dire('C’est posé ! Choisis un autre objet, ou touche un objet pour le déplacer.'); }
    function enlever() { a.objets.splice(tenu.rang, 1); jeu.enregistrer(); window.Sons.jouer('prendre'); finir(); consigne.dire('L’objet est rangé. Tu pourras le reposer quand tu veux.'); }
    function peindre() { tenu = null; couleur = a.grange; dessiner(); }

    /* Glisser l'objet, ou toucher l'herbe pour l'y amener. */
    const lire = (ev) => { const c = decor.getBoundingClientRect(); return [(ev.clientX - c.left) / c.width, (ev.clientY - c.top) / c.height]; };
    function debut(ev, ecart) { if (!tenu || doigt || ev.button) return; const [x, y] = lire(ev); doigt = { id: ev.pointerId, dx: ecart ? tenu.x - x : 0, dy: ecart ? tenu.y - y : 0 }; ev.currentTarget.setPointerCapture(ev.pointerId); bouger(ev); }
    function bouger(ev) { if (!tenu || !doigt || doigt.id !== ev.pointerId) return; const [x, y] = lire(ev); tenu.x = x + doigt.dx; tenu.y = y + doigt.dy; borne(tenu); suivre(); }
    const lever = (ev) => { if (doigt && doigt.id === ev.pointerId) doigt = null; };
    for (const [b, ecart] of [[fantome, true], [zone, false]]) { b.addEventListener('pointerdown', (ev) => debut(ev, ecart)); b.addEventListener('pointermove', bouger); b.addEventListener('pointerup', lever); b.addEventListener('pointercancel', lever); }
    fantome.addEventListener('keydown', (ev) => { const k = { ArrowLeft: [-.012, 0], ArrowRight: [.012, 0], ArrowUp: [0, -.012], ArrowDown: [0, .012] }[ev.key]; if (!k || !tenu) return; ev.preventDefault(); tenu.x += k[0]; tenu.y += k[1]; borne(tenu); suivre(); });

    const ok = bouton('Poser ici', 'ok', valider, '.premier');
    function suivre() {      // l'objet tenu, sa couleur et la phrase
      const r = pourquoi(); poser(fantome, tenu.id, { ...tenu, miroir: false }, f.saison); const c = T.cadre(M.objets[forme(tenu.id, f.saison)], tenu.x, tenu.y, tenu.miroir); fantome.style.left = c[0] * 100 + '%'; fantome.firstChild.style.transform = tenu.miroir ? 'scaleX(-1)' : '';
      fantome.classList.toggle('non', Boolean(r)); ok.disabled = Boolean(r); const texte = r ? T.DIRE[r] : 'Glisse l’objet où tu veux, puis touche « Poser ici ».'; if (consigne.dernier !== texte) { consigne.dernier = texte; consigne.dire(texte); }
    }
    function dessiner() {
      consigne.dernier = ''; const g = grange(couleur || a.grange, f.saison);
      const rec = window.Recompenses.surLaFerme(f), L = a.objets.map((o, i) => ({ o, i })).filter(({ i }) => !tenu || i !== tenu.rang).sort((p, q) => p.o.y - q.o.y).map(({ o, i }) => { const im = image(lien(forme(o.id, f.saison))); const b = h('button.pose', { type: 'button', 'aria-label': `${NOMS[o.id]} : le déplacer ou le ranger`, onclick: () => { if (!tenu && !couleur) reprendre(i); } }, im); poser(b, o.id, { ...o, miroir: false }, f.saison); b.style.left = T.cadre(M.objets[forme(o.id, f.saison)], o.x, o.y, o.miroir)[0] * 100 + '%'; if (o.miroir) im.style.transform = 'scaleX(-1)'; return b; });
      poses.replaceChildren(...[g, ...rec, ...L].filter(Boolean)); if (tenu) { fantome.firstChild.src = lien(forme(tenu.id, f.saison)); if (!fantome.isConnected) decor.append(fantome); } else fantome.remove();
      zone.classList.toggle('actif', Boolean(tenu)); poses.classList.toggle('calme', Boolean(tenu || couleur)); for (const b of liste.children) b.setAttribute('aria-pressed', String(tenu ? b.dataset.id === tenu.id : Boolean(couleur) && !b.dataset.id));
      if (tenu) { const deja = tenu.rang !== undefined; barre.replaceChildren(...[h('button.pastille', { type: 'button', onclick: () => { tenu.miroir = !tenu.miroir; suivre(); } }, trace('retourner'), 'Retourner'), deja ? h('button.pastille', { type: 'button', onclick: enlever }, trace('reposer'), 'Ranger') : null, h('button.pastille', { type: 'button', onclick: finir }, trace('fermer'), 'Annuler'), ok].filter(Boolean)); suivre(); }
      else if (couleur) { barre.replaceChildren(...COULEURS.map(([id, nom]) => h('button.pastille.couleur', { type: 'button', 'aria-pressed': String(id === couleur), 'data-couleur': id, onclick: () => { couleur = id; dessiner(); } }, h('i'), nom)), bouton('Garder', 'ok', () => { a.grange = couleur; jeu.enregistrer(); window.Sons.jouer('juste'); finir(); }, '.premier')); consigne.dire('Choisis une couleur pour la grange.'); }
      else { barre.replaceChildren(); consigne.dire(a.objets.length ? 'Choisis un objet, ou touche un objet posé pour le déplacer.' : 'Choisis un objet à poser dans ta ferme.'); }
      barre.hidden = !barre.children.length;
    }
    dessiner(); e.quitter = () => {}; e.essai = { get tenu() { return tenu; }, deplacer: (x, y) => { tenu.x = x; tenu.y = y; suivre(); }, valider };
    return e;
  }
  window.Amenager = { ecran, couches, NOMS, tailles, resume: (f) => { const n = f.amenagement.objets.length; return n ? `${n} objet${n > 1 ? 's' : ''} dans ta ferme` : 'Arbres, banc, barrières…'; } };
})();
