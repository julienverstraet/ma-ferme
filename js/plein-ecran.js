/* Le plein écran, et l'installation comme une vraie application.
   Safari sur iPhone refuse le plein écran à une page : il faut ajouter le jeu à l'écran d'accueil depuis son adresse https. */
(function () {
  'use strict';
  const page = document.documentElement, enLigne = location.protocol === 'https:' || location.hostname === 'localhost', dansUnCadre = window.self !== window.top;
  const installe = () => navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  const possible = () => Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const ouvert = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  async function entrer() {
    try {
      await (page.requestFullscreen ? page.requestFullscreen({ navigationUI: 'hide' }) : page.webkitRequestFullscreen());
      if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
    } catch { /* refusé par l'appareil : le jeu continue dans la page */ }
  }
  const sortir = () => { const p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen(); if (p && p.catch) p.catch(() => {}); };

  window.PleinEcran = {
    installe, possible, ouvert, enLigne: enLigne && !dansUnCadre,
    basculer() { if (ouvert()) sortir(); else entrer(); },
    /* À appeler pendant une touche. Sur ordinateur, on ne change rien sans que le joueur le demande. */
    auto() { if (matchMedia('(pointer: coarse)').matches && !installe() && possible() && !ouvert()) entrer(); },
    suivre(fn) { for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, fn); },
  };

  /* Safari, sur iPad, pose sa croix « quitter » en haut à gauche dès qu'une page est en plein écran, et la remontre à chaque touche.
     Une page ne peut ni la déplacer ni la cacher : le jeu lui laisse ce coin (voir data-croix dans css/jeu.css). */
  const safariTactile = /Apple/.test(navigator.vendor || '') && navigator.maxTouchPoints > 0;
  window.PleinEcran.suivre(() => { page.toggleAttribute('data-croix', safariTactile && ouvert()); });

  /* Le jeu se joue l'écran couché. Tenu debout, il montre « Tourne ton écran » ; une fois recouché, il se redessine.
     Safari donne parfois les nouvelles mesures en retard, laisse la page décalée, ou ne repeint pas ce que le message cachait :
     il ne restait alors que le fond vert, jusqu'au rechargement. On remesure donc plusieurs fois, et on repeint. */
  const doigts = matchMedia('(pointer: coarse)'), suites = []; let debout = null, minuteurs = [];
  const mesurer = () => doigts.matches && window.innerHeight > window.innerWidth;
  function repeindre() {
    window.scrollTo(0, 0); document.body.scrollTop = 0;
    const jeu = document.getElementById('jeu'), ecran = jeu && jeu.firstElementChild;
    if (!ecran || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;      // un prénom en cours d'écriture : on n'y touche pas
    const haut = ecran.scrollTop; jeu.style.display = 'none'; void jeu.offsetHeight; jeu.style.display = ''; ecran.scrollTop = haut;
  }
  function verifier() {
    const d = mesurer(); if (d === debout) return;
    const recouche = debout === true; debout = d; page.dataset.sens = d ? 'debout' : 'couche';
    if (recouche) { repeindre(); for (const fn of suites) fn(); }
  }
  /* Tout de suite, puis quand la rotation est finie. */
  function surveiller() {
    minuteurs.forEach(clearTimeout); const avant = debout; verifier();
    minuteurs = [120, 400, 900].map((ms) => setTimeout(() => { verifier(); if (ms === 900 && avant && !debout) repeindre(); }, ms));
  }
  for (const ev of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(ev, surveiller);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', surveiller);
  window.PleinEcran.suivre(surveiller); verifier();
  window.Rotation = { debout: () => debout, recouche(fn) { suites.push(fn); } };

  /* Seulement sur un site : ouvert d'un double-clic, le jeu n'en a pas besoin. */
  if (enLigne && !dansUnCadre) {
    const lien = document.createElement('link'); lien.rel = 'manifest'; lien.href = 'manifest.webmanifest'; document.head.append(lien);
    /* La réserve pour jouer sans internet se remplit en plusieurs fois si la connexion est lente : on relance tant qu'elle n'est pas complète. */
    if (navigator.serviceWorker) {
      const vus = new WeakSet(); let essais = 0;
      const suivre = (reg) => {
        const s = reg.installing; if (!s || vus.has(s)) return; vus.add(s);
        s.addEventListener('statechange', () => { if (s.state === 'redundant' && ++essais <= 12) setTimeout(garder, 5000 * essais); });
      };
      const garder = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.onupdatefound = () => suivre(reg); suivre(reg);
        if (essais && reg.active && !reg.installing) return reg.update();
      }).catch(() => {});
      garder();
    }
  }
})();
