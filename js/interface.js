/* Petits outils d'affichage partagés par tous les écrans. */
(function () {
  'use strict';

  /* h('p.note', {…}, enfants) : le texte passe toujours par des nœuds de texte, jamais par du HTML. */
  function h(nom, props = {}, ...enfants) {
    const [balise, ...classes] = nom.split('.');
    const e = document.createElement(balise);
    if (classes.length) e.className = classes.join(' ');
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') Object.assign(e.style, v);
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    /* Espace insécable avant « ? ! : ; » : le signe ne passe jamais seul à la ligne. */
    e.append(...enfants.flat().filter((x) => x != null).map((x) => (typeof x === 'string' ? x.replace(/ ([?!:;])/g, '\u00a0$1') : x)));
    return e;
  }

  const TRACES = {
    retour: 'M22 6 11 17l11 11',
    son: 'M5 13h5l7-6v20l-7-6H5zM22 12c2.5 3 2.5 7 0 10M26 8c5 5 5 13 0 18',
    ok: 'M6 18l8 8L28 9',
    crayon: 'M6 28l2-8L22 6l6 6-14 14zM19 9l6 6',
    fermer: 'M9 9l16 16M25 9 9 25',
    jouer: 'M11 6l16 11-16 11z',
    pousse: 'M17 30V16M17 17C17 10 12 7 5 7c0 7 5 10 12 10zM17 14c0-6 4-9 11-9 0 7-4 9-11 9z',
    soleil: 'M11 17a6 6 0 1 0 12 0 6 6 0 1 0-12 0M17 4v3M17 27v3M4 17h3M27 17h3M8 8l2 2M24 24l2 2M26 8l-2 2M10 24l-2 2',
    sortir: 'M17 5v17M10 15l7 7 7-7M6 29h22',
    entrer: 'M17 22V5M10 12l7-7 7 7M6 29h22',
    effacer: 'M6 10h22M13 10V6h8v4M9 10l2 19h12l2-19M15 15v9M19 15v9',
    fleur: 'M14 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M17.0 14.0C11.0 12.0 12.0 3.0 17.0 3.5C22.0 3.0 23.0 12.0 17.0 14.0M19.9 16.1C19.9 9.7 28.8 7.9 29.8 12.8C31.9 17.4 23.6 21.2 19.9 16.1M18.8 19.4C24.8 17.5 29.3 25.4 24.9 27.9C21.2 31.3 15.1 24.6 18.8 19.4M15.2 19.4C18.9 24.6 12.8 31.3 9.1 27.9C4.7 25.4 9.2 17.5 15.2 19.4M14.1 16.1C10.4 21.2 2.1 17.4 4.2 12.8C5.2 7.9 14.1 9.7 14.1 16.1',
    racine: 'M17 12c-5 0-7 2-6 7l4 10c1 2 3 2 4 0l4-10c1-5-1-7-6-7zM17 12V4M13 5l4 7 4-7M12 18h4M18 23h3',
    heure: 'M5 17a12 12 0 1 0 24 0 12 12 0 1 0-24 0M17 10v7l5 3',
    mois: 'M5 11a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM5 14h24M11 4v6M23 4v6M11 20h2M17 20h2M11 25h2M17 25h2',
    lune: 'M27 21A12 12 0 1 1 14 6a10 10 0 0 0 13 15z',
    goutte: 'M17 4c6 8 9 11 9 16a9 9 0 0 1-18 0c0-5 3-8 9-16z',
    chocolat: 'M9 4h16v13H9zM17 4v13M9 10.500h16M6 17h22v12H6zM6 17l3.600 3 3.700-3 3.700 3 3.700-3 3.700 3 3.600-3',
    ciseaux: 'M12 22 26 5M22 22 8 5M5.500 25.500a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0M21.500 25.500a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0',
    fer: 'M9 29c-3-5-4-9-4-13a12 12 0 0 1 24 0c0 4-1 8-4 13h-5c3-5 4-9 4-13a7 7 0 0 0-14 0c0 4 1 8 4 13z',
    biscuit: 'M5 17a12 12 0 1 0 24 0 12 12 0 1 0-24 0M12 13h.1M20 11h.1M17 18h.1M11 21h.1M22 21h.1',
    patte: 'M17 17c-4 0-8 5-8 8 0 4 4 4 8 3 4 1 8 1 8-3 0-3-4-8-8-8zM4 15a2.500 3 0 1 0 5 0 2.500 3 0 1 0-5 0M10.500 8.500a2.500 3 0 1 0 5 0 2.500 3 0 1 0-5 0M18.500 8.500a2.500 3 0 1 0 5 0 2.500 3 0 1 0-5 0M25 15a2.500 3 0 1 0 5 0 2.500 3 0 1 0-5 0',
    poisson: 'M4 17c5-8 14-8 20-1l6-5v12l-6-5c-6 7-15 7-20-1zM10 15.500h.1',
    verre: 'M9 5h16l-2 24H11zM10 14h14',
    ver: 'M4 23c2-9 7-9 9-3s6 6 8-1 5-8 9-7M27 9.500v.1',
    cailloux: 'M4 27c0-5 3-8 7-8s7 3 7 8zM17 27c0-4 2-7 6-7s7 3 7 7zM11 17c0-4 2-7 6-7s6 3 6 7',
    perchoir: 'M3 24h28M8 24v7M26 24v7M12 24v-4c-3-1-4-4-4-7l5 2c2-4 5-6 9-6l3 2-3 1c0 5-2 8-6 8v4',
    route: 'M12 4 5 30M22 4l7 26M17 5v4M17 14v4M17 23v5',
    terre: 'M3 12h28M7 12c1 9 5 17 10 17s9-8 10-17M12 18h2M19 21h2M15 25h2',
    carnet: 'M17 9c-3-3-8-3-12-2v19c4-1 9-1 12 2 3-3 8-3 12-2V7c-4-1-9-1-12 2zM17 9v19',
    main: 'M11 17V7a2 2 0 0 1 4 0v8M15 14V5a2 2 0 0 1 4 0v9M19 14V7a2 2 0 0 1 4 0v12c0 6-3 10-8 10-4 0-6-2-8-6l-3-6a2 2 0 0 1 3-2l3 3',
    photo: 'M5 11h6l2.5-4h7l2.5 4h6v16H5zM11.5 18.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M26 14.5v.1',
    arc: 'M4 27a13 13 0 0 1 26 0M9 27a8 8 0 0 1 16 0M14 27a3 3 0 0 1 6 0',
    loupe: 'M14 6a8 8 0 1 0 0 16a8 8 0 1 0 0-16M20 20l8 8',
    etoile: 'M16 4l3.6 8 8.4 1-6.2 5.8L23.500 28 16 23.600 8.500 28l1.700-9.200L4 13l8.400-1z',
    idee: 'M12 24c0-4-4-5-4-11a9 9 0 0 1 18 0c0 6-4 7-4 11zM13 29h8',
    feuille: 'M7 28C5 14 12 6 28 5c0 15-6 23-18 21M7 28C11 21 16 15 22 11',
    flocon: 'M17 3v28M5 10l24 14M5 24l24-14M13 5l4 4 4-4M13 29l4-4 4 4M5 15l5-2-1-5M29 19l-5 2 1 5M29 15l-5-2 1-5M5 19l5 2-1 5',
    oiseau: 'M3 13c6-4 10-1 14 4 4-5 8-8 14-4-6 0-9 3-11 8l5 7-8-4-8 4 5-7c-2-5-5-8-11-8z',
    pomme: 'M17 11c-4-4-12-2-12 6s6 13 12 11c6 2 12-3 12-11s-8-10-12-6zM17 11c0-4 1-6 4-8',
    panier: 'M4 15h26l-3 13H7zM9 15c0-13 16-13 16 0M13 19v5M21 19v5M17 19v5',
    cadeau: 'M5 15h24v14H5zM3 9h28v6H3zM17 9v20M17 9c-3-7-11-6-8 0M17 9c3-7 11-6 8 0',
    reculer: 'M17 6v20M7 17l10 10 10-10',
    avancer: 'M17 28V8M7 17 17 7l10 10',
    retourner: 'M10 5 4 12l7 6M4 12h16a9 8 0 0 1 0 17H9',
    lever: 'M10 5v24M10 21h20M20 15V4M14 10l6-6 6 6',
    baisser: 'M10 5v24M10 27h20M20 4v13M14 11l6 6 6-6',
    pluie: 'M10 18a6 6 0 1 1 2-11.500A8 8 0 0 1 27 9a5 5 0 0 1-1 9zM11 23l-2 6M18 23l-2 6M25 23l-2 6',
    vent: 'M4 12h16a4 4 0 1 0-4-4M4 18h23a4 4 0 1 1-4 4M4 24h11a3.500 3.500 0 1 1-3.500 3.500',
    brouillard: 'M6 9h22M4 15h18M12 21h18M5 27h20',
    gel: 'M17 4v26M6 10.500l22 13M6 23.500l22-13M17 4l-3 4M17 4l3 4M17 30l-3-4M17 30l3-4',
    ondes: 'M8 12c2.500 3 2.500 7 0 10M14 8c4.500 5 4.500 13 0 18M20 4c7 7 7 19 0 26',
    pause: 'M11 7v20M23 7v20',
    suite: 'M17 13a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM17 3v6M14 6.500l3 3 3-3M4 28l5-4M8.500 28.500 9 24l-4.500.500M30 28l-5-4M25.500 28.500 25 24l4.500.500',
    droit: 'M3 12h28M3 22h28M7 9v16M27 9v16',
    coude: 'M31 22H20a8 8 0 0 1-8-8V3M31 12h-6a3 3 0 0 1-3-3V3M27 9v16M9 7h16',
    te: 'M3 13h9V3M22 3v10h9M3 23h9v8M22 31v-8h9M9 7h16M9 28h16',
    barriere: 'M7 6v24M27 6v24M3 12h28M3 21h28',
    portail: 'M5 4v26M29 4v26M9 10h16v15H9zM9 25l16-15',
    points: 'M7 17h.1M17 17h.1M27 17h.1',
    info: 'M5 17a12 12 0 1 0 24 0 12 12 0 1 0-24 0M17 16v7M17 11h.1',
    reposer: 'M17 4v15M10 13l7 7 7-7M5 29h24',
    ecran: 'M5 12V6h6M23 6h6v6M29 22v6h-6M11 28H5v-6',
    cle: 'M5 11a6 6 0 1 0 12 0 6 6 0 1 0-12 0M15.500 15.500 28 28M24 24l3-3M20 20l3-3',
  };
  const PLEINS = { jouer: 'currentColor', pousse: '#5aa83f', soleil: '#ffc933', lune: '#ffc933', goutte: '#8cc7e8', pluie: '#cfe4f2', idee: '#ffc933', carnet: '#ffffff', feuille: '#e58a2c', fleur: '#f7b6cb', pomme: '#e0533d', panier: '#e3b23c', cadeau: '#f7b6cb' };
  function trace(nom) {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 34 34'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', TRACES[nom]);
    if (nom in PLEINS) p.setAttribute('fill', PLEINS[nom]);
    s.append(p);
    return s;
  }

  /* Appui long : ni menu de l'appareil, ni image soulevée, ni texte surligné. Le prénom et les noms gardent leur menu, pour coller un mot.
     Une prise se saisit dès que le doigt se pose : elle n'attend aucun clic, on peut donc retirer à la tablette tout le geste. */
  const ecrit = (ev) => ev.target.closest && ev.target.closest('input, textarea');
  for (const type of ['contextmenu', 'dragstart', 'selectstart']) document.addEventListener(type, (ev) => { if (!ecrit(ev)) ev.preventDefault(); });
  document.addEventListener('touchstart', (ev) => { if (ev.cancelable && ev.target.closest && ev.target.closest('.prise, .frotter')) ev.preventDefault(); }, { passive: false });

  const image = (src, alt = '', classe = '') => h(classe ? 'img.' + classe : 'img', { src, alt, draggable: 'false' });
  /* Les icônes d-…, l-… et e-… sont en WebP (outils/alleger_icones.py), les autres en PNG. */
  const cheminIcone = (nom) => `images/icones/${nom}.${/^[del]-/.test(nom) ? 'webp' : 'png'}`, icone = (nom) => image(cheminIcone(nom));
  const bouton = (texte, ic, action, classe = '') => h('button.bouton' + classe, { type: 'button', onclick: action }, trace(ic), texte);

  function ecouter(phrase, quoi) {
    const b = h('button.ecouter', { type: 'button', 'aria-label': `Écouter ${quoi}`, 'aria-pressed': 'false' }, trace('son'));
    b.addEventListener('click', () => {
      const parle = b.getAttribute('aria-pressed') === 'true';
      document.querySelectorAll('.ecouter').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      if (parle) { Voix.arreter(); return; }
      b.setAttribute('aria-pressed', 'true');
      Voix.dire(phrase, () => b.setAttribute('aria-pressed', 'false'));
    });
    return b;
  }

  window.Interface = { h, trace, image, icone, cheminIcone, bouton, ecouter };
})();
