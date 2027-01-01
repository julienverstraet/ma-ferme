/* L'appareil photo et l'album. Une photo garde ce que l'on voyait (décor, images et dessins, avec leur place), pas une image de l'écran : elle reste légère et rien ne sort de l'appareil.
   Les images dessinées en 3D sont recopiées en petit, juste après leur dessin. Douze photos au plus ; les souvenirs sont de petites idées de photos, sans obligation. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const { calme, borner } = window.Atelier, S = window.Sauvegarde;
  const PLEIN = S.PHOTOS, TAILLES = [.56, .30], PETIT = 520;
  const LIEUX = { ferme: 'La ferme', poulailler: 'Le poulailler', etable: 'L’étable', pre: 'Le pré', poney: 'Le poney', chevre: 'La chèvre', lapins: 'Les lapins', oies: 'Les oies', village: 'Le village' };
  const QUAND = { printemps: 'au printemps', ete: 'en été', automne: 'en automne', hiver: 'en hiver' };
  const a = (l) => (p) => p.lieu === l, dehors = (t) => (p) => p.lieu === 'ferme' && p.temps === t;
  const SOUVENIRS = [
    ['printemps', 'La ferme au printemps', 'fleur', (p) => p.lieu === 'ferme' && p.saison === 'printemps'], ['ete', 'La ferme en été', 'soleil', (p) => p.lieu === 'ferme' && p.saison === 'ete'], ['automne', 'La ferme en automne', 'feuille', (p) => p.lieu === 'ferme' && p.saison === 'automne'], ['hiver', 'La ferme en hiver', 'flocon', (p) => p.lieu === 'ferme' && p.saison === 'hiver'],
    ['pluie', 'La pluie qui tombe', 'pluie', dehors('pluie')], ['vent', 'Le vent dans les feuilles', 'vent', dehors('vent')], ['brume', 'Le brouillard', 'brouillard', dehors('brouillard')], ['arc', 'Un arc-en-ciel', 'arc', dehors('arc')],
    ['poules', 'Les poules', 'poule.png', a('poulailler')], ['vache', 'La vache', 'vache.png', a('etable')], ['moutons', 'Les moutons', 'mouton.png', a('pre')], ['ami', 'Un nouvel ami', 'poney.png', (p) => ['poney', 'chevre', 'lapins', 'oies'].includes(p.lieu)],
  ];
  const nom = (p) => `${p.souvenir ? 'Souvenir : ' : ''}${LIEUX[p.lieu] || 'La ferme'} ${QUAND[p.saison]}`;      // souvenir : une vue dessinée par « L'album vivant », pas une photo prise par l'enfant
  const r4 = (v) => Math.round(v * 1e4) / 1e4;

  /* --- Prendre la photo --- */
  /* La place d'un élément dans le décor, avec les retournements et les rotations de ses parents. */
  function matrice(el, decor) {
    let M = new DOMMatrix();
    for (let n = el; n && n !== decor; n = n.offsetParent) {
      const st = getComputedStyle(n), [ox, oy] = st.transformOrigin.split(' ').map(parseFloat), t = st.transform === 'none' ? null : new DOMMatrix(st.transform);
      let L = new DOMMatrix().translate(n.offsetLeft, n.offsetTop); if (t) L = L.translate(ox, oy).multiply(t).translate(-ox, -oy); M = L.multiply(M);
    }
    return M;
  }
  function relever(decor) {
    const W = decor.clientWidth, H = decor.clientHeight, fond = decor.querySelector(':scope > img'), couches = [];
    [...decor.children].forEach((haut, rang) => {
      if (haut === fond || haut.matches('.main, .lueurs, .zone.sol, .retenir')) return; const z = parseInt(getComputedStyle(haut).zIndex, 10) || 0;
      for (const el of haut.matches('img, canvas') ? [haut] : haut.querySelectorAll('img, canvas')) {
        const st = getComputedStyle(el); if (!el.getClientRects().length || st.visibility === 'hidden' || (+st.opacity < .06 && !(el.matches('.debout') && haut.querySelector('.bande.visible'))) || +getComputedStyle(haut).opacity < .06 || el.closest('.main, .outil, .nom-poule')) continue;
        const M = matrice(el, decor), o = { z, rang, x: r4(M.e / W), y: r4(M.f / H), l: r4(el.offsetWidth / W), k: r4(el.offsetHeight / H), m: [M.a, M.b, M.c, M.d].map(r4) };
        if (el.tagName === 'IMG') { const s = el.getAttribute('src') || ''; if (S.IMAGE.test(s)) couches.push({ ...o, s }); if (!s.startsWith('data:')) continue; }      // un fermier en bonnet est un dessin du jeu : on le recopie en petit
        if (!el.offsetWidth || (el.tagName === 'CANVAS' && !el.width)) continue;
        const q = h('canvas', { width: Math.max(1, Math.round(PETIT * Math.min(1, o.l))), height: Math.max(1, Math.round(PETIT * .75 * Math.min(1, o.k))) });
        try { const c = q.getContext('2d'); c.drawImage(el, 0, 0, q.width, q.height); if (!c.getImageData(0, 0, q.width, q.height).data.some((v, i) => i % 4 === 3 && v > 8)) continue; const s = q.toDataURL('image/webp', .8); if (S.DESSIN.test(s)) couches.push({ ...o, s }); } catch { /* dessin protégé par le navigateur : la photo s'en passe */ }
      }
    });
    return { fond: fond.getAttribute('src'), couches: couches.sort((p, q) => p.z - q.z || p.rang - q.rang).slice(0, 80).map(({ z, rang, ...c }) => c) };
  }

  /* Une photo recomposée, cadrée comme au moment du déclic. */
  function voir(p) {
    const [x, y, t] = p.cadre, monde = h('div.photo-monde', { style: { width: 100 / t + '%', height: 100 / t + '%', left: -x / t * 100 + '%', top: -y / t * 100 + '%' } }, image(p.fond, ''), p.couches.map((c) => { const im = image(c.s, ''); Object.assign(im.style, { left: c.x * 100 + '%', top: c.y * 100 + '%', width: c.l * 100 + '%', height: c.k * 100 + '%', transform: `matrix(${c.m.join(',')},0,0)` }); return im; }));
    return h('div.photo-vue', { role: 'img', 'aria-label': nom(p) }, monde);
  }

  function photo(ecran, { ferme: f, lieu, enregistrer }) {
    if (ecran.querySelector('.viseur')) return; const decor = ecran.querySelector('.decor'); let taille = 0, x = .5, y = .5, prise = null; window.Voix.arreter();
    const cadre = h('div.cadre', { tabindex: '0', role: 'group', 'aria-label': 'Le cadre de la photo. Les flèches le déplacent.' }, h('i'), h('i'), h('i'), h('i'));
    const bZoom = h('button.pastille', { type: 'button', onclick: () => { taille = 1 - taille; placer(); } }, trace('loupe'), h('span', {}, 'Plus près')), clic = bouton('Photo !', 'photo', declic, '.premier'), non = h('button.pastille', { type: 'button', onclick: fermer }, trace('fermer'), 'Annuler');
    const barre = h('div.rangee.viseur-barre', {}, non, bZoom, clic), v = h('div.viseur', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Prendre une photo' }, cadre, barre); ecran.classList.add('en-photo'); ecran.append(v); clic.focus({ preventScroll: true });
    function placer() {
      const d = decor.getBoundingClientRect(), e = v.getBoundingClientRect(), t = TAILLES[taille], bas = barre.offsetHeight < e.height * .8 ? barre.offsetHeight + 14 : 8; const mx = t / 2, x0 = (e.left - d.left) / d.width + mx, x1 = (e.right - d.left) / d.width - mx, y0 = (e.top - d.top + 8) / d.height + mx, y1 = (e.bottom - d.top - bas) / d.height - mx;
      x = borner(x, Math.max(mx, x0), Math.min(1 - mx, x1)); y = y1 < y0 ? (y0 + y1) / 2 : borner(y, Math.max(mx, y0), Math.min(1 - mx, y1));
      Object.assign(cadre.style, { left: d.left - e.left + (x - mx) * d.width + 'px', top: d.top - e.top + (y - mx) * d.height + 'px', width: t * d.width + 'px', height: t * d.height + 'px' }); bZoom.lastChild.textContent = taille ? 'Plus loin' : 'Plus près';
    }
    let doigt = null; v.addEventListener('pointerdown', (ev) => { if (ev.target.closest('button') || prise) return; doigt = [ev.pointerId, ev.clientX, ev.clientY, x, y]; v.setPointerCapture(ev.pointerId); }); v.addEventListener('pointermove', (ev) => { if (!doigt || doigt[0] !== ev.pointerId) return; const d = decor.getBoundingClientRect(); x = doigt[3] + (ev.clientX - doigt[1]) / d.width; y = doigt[4] + (ev.clientY - doigt[2]) / d.height; placer(); });
    for (const n of ['pointerup', 'pointercancel']) v.addEventListener(n, () => { doigt = null; });
    cadre.addEventListener('keydown', (ev) => { const k = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[ev.key]; if (k) { ev.preventDefault(); x += k[0]; y += k[1]; placer(); } });
    const observateur = new ResizeObserver(placer); observateur.observe(v); placer();
    function fermer() { observateur.disconnect(); v.remove(); ecran.classList.remove('en-photo'); }
    function declic() {
      if (prise) return; requestAnimationFrame(() => {      // après le dessin de la scène, avant l'affichage : les dessins 3D sont encore lisibles
        const t = TAILLES[taille], T = window.Meteo, dehors2 = lieu === 'ferme' || T.DEHORS.includes(lieu); prise = { lieu, saison: f.saison, temps: dehors2 ? (T.arc(f) ? 'arc' : T.temps(f)) : 'soleil', cadre: [r4(x - t / 2), r4(y - t / 2), t], ...relever(decor) }; window.Sons.jouer('declic');
        if (!calme()) { const e = h('div.eclair', { 'aria-hidden': 'true' }); ecran.append(e); setTimeout(() => e.remove(), 420); } setTimeout(montrer, calme() ? 0 : 260);
      });
    }
    function montrer() {
      const plein = f.album.length >= PLEIN, neufs = SOUVENIRS.filter((s) => !f.souvenirs.includes(s[0]) && s[3](prise));
      const garder = plein ? null : bouton('Garder', 'ok', () => { f.album.push(prise); for (const s of neufs) f.souvenirs.push(s[0]); if (enregistrer() === false) { f.album.pop(); } window.Sons.jouer('juste'); fermer(); }, '.premier');
      const texte = plein ? `Ton album a déjà ${PLEIN} photos. Enlève une photo dans l’album pour faire de la place.` : neufs.length ? `Nouveau souvenir : ${neufs.map((s) => s[1].toLowerCase()).join(', ')} !` : nom(prise);
      v.classList.add('choix'); v.replaceChildren(h('div.voile.clair', {}, h('div.decouverte.tirage', { role: 'dialog', 'aria-label': 'Ta photo' }, voir(prise), h('p.question', {}, texte), h('div.rangee.fin', {}, h('button.bouton.doux', { type: 'button', onclick: () => { fermer(); photo(ecran, { ferme: f, lieu, enregistrer }); } }, trace('photo'), 'Refaire'), plein ? bouton('D’accord', 'ok', fermer, '.premier') : garder)))); (v.querySelector('.premier')).focus({ preventScroll: true });
    }
  }
  const declencheur = (f, lieu, enregistrer) => h('button.pastille.appareil', { type: 'button', 'aria-label': 'Prendre une photo', onclick: (ev) => photo(ev.currentTarget.closest('.ecran'), { ferme: f, lieu, enregistrer }) }, trace('photo'));

  /* --- L'album --- */
  let ouverte = null, sur = false;
  function corps(f, { enregistrer, rejouer }) {
    if (ouverte !== null && f.album[ouverte]) {
      const p = f.album[ouverte], retour2 = () => { ouverte = null; sur = false; rejouer(); };
      return h('div.corps.album-une', {}, h('div.carte.tirage', {}, voir(p), h('p.question', {}, sur ? 'Enlever cette photo pour toujours ?' : nom(p)), h('div.rangee.fin', {}, sur ? [bouton('Oui, l’enlever', 'effacer', () => { f.album.splice(ouverte, 1); enregistrer(); retour2(); }, '.doux'), bouton('Non, la garder', 'ok', retour2)] : [h('button.bouton.doux', { type: 'button', onclick: () => { sur = true; rejouer(); } }, trace('effacer'), 'Enlever'), bouton('Mon album', 'carnet', retour2)])));
    }
    ouverte = null; const texte = f.album.length ? 'Touche une photo pour la voir en grand.' : 'Touche l’appareil photo, sur la ferme ou chez un animal qui se repose.';
    return h('div.corps.album', {}, h('div.rangee.milieu', {}, trace('photo'), h('p.question', {}, texte), ecouter(texte, 'la phrase')),
      f.album.length ? h('div.photos', {}, f.album.map((p, i) => h('button.tirage-petit', { type: 'button', 'aria-label': `Photo ${i + 1} : ${nom(p)}`, onclick: () => { ouverte = i; rejouer(); } }, voir(p), h('span', {}, nom(p))))) : null,
      h('section', {}, h('h2.titre-groupe', {}, `Mes souvenirs : ${f.souvenirs.length} sur ${SOUVENIRS.length}`), h('ul.souvenirs', {}, SOUVENIRS.map(([id, n, d]) => h('li' + (f.souvenirs.includes(id) ? '.fait' : ''), {}, d.endsWith('.png') ? icone(d.slice(0, -4)) : trace(d), h('span', {}, n), f.souvenirs.includes(id) ? trace('ok') : null)))));
  }
  window.Album = { relever, photo, declencheur, corps, voir, SOUVENIRS, fermer: () => { ouverte = null; sur = false; }, resume: (f) => (f.album.length ? `${f.album.length} photo${f.album.length > 1 ? 's' : ''}` : 'Mes photos de la ferme') };
})();
