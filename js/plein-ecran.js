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

  /* Seulement sur un site : ouvert d'un double-clic, le jeu n'en a pas besoin. */
  if (enLigne && !dansUnCadre) {
    const lien = document.createElement('link'); lien.rel = 'manifest'; lien.href = 'manifest.webmanifest'; document.head.append(lien);
    if (navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
