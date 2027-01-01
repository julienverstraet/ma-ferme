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

  /* La mise à jour : '' rien de neuf ; 'arrive' une nouvelle version se télécharge ; 'prete' elle servira au prochain chargement. L'accueil le dit, puis recharge tout seul (js/jeu.js). */
  let neuve = ''; const suiveurs = [], annoncer = (v) => { neuve = v; for (const fn of suiveurs) fn(v); };
  /* Le jeu marche-t-il sans internet, ici ? L'installation ne devient active qu'une fois tous les fichiers gardés et vérifiés (sw.js) : c'est la seule preuve. */
  const horsLigne = async () => { if (!enLigne || dansUnCadre || !navigator.serviceWorker) return 'non'; const r = await navigator.serviceWorker.getRegistration().catch(() => null); return r && r.active ? 'pret' : navigator.onLine ? 'prepare' : 'attend'; };
  window.MiseAJour = { horsLigne, etat: () => neuve, suivre(fn) { suiveurs.push(fn); } };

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
     il ne restait alors que le fond vert, jusqu'au rechargement. On remesure donc plusieurs fois, et on repeint.
     Les autres navigateurs de l'iPhone (Vivaldi, Chrome…) préviennent avant d'avoir les bonnes mesures, et parfois ne préviennent plus ensuite
     (bug WebKit 267545) : tant que le message est affiché, on regarde toutes les 400 ms si l'écran est couché. Essayé par tests/rotation.test.js. */
  const doigts = matchMedia('(pointer: coarse)'), portrait = matchMedia('(orientation: portrait)'), suites = []; let debout = null, minuteurs = [], veille = 0, touche = false;
  /* Debout seulement si tout le monde est d'accord : une seule mesure « couchée » suffit à enlever le message. */
  const mesurer = () => doigts.matches && portrait.matches && window.innerHeight > window.innerWidth;
  function repeindre() {
    window.scrollTo(0, 0); document.body.scrollTop = 0;
    const jeu = document.getElementById('jeu'), ecran = jeu && jeu.firstElementChild;
    if (!ecran || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;      // un prénom en cours d'écriture : on n'y touche pas
    const haut = ecran.scrollTop; jeu.style.display = 'none'; void jeu.offsetHeight; jeu.style.display = ''; ecran.scrollTop = haut;
  }
  /* Sur iPhone et iPad, l'image peut rester vide après la rotation alors que tout semble en ordre pour le script : Julien ne voyait que le fond vert, et seul un rechargement le guérissait.
     Si le joueur n'a encore rien touché, il n'a rien à perdre : on recharge donc une fois, l'écran bien couché. En cours de jeu, on ne recharge que si l'écran n'est vraiment pas en place ;
     la ferme est déjà enregistrée. Jamais deux fois en dix secondes, et jamais sans mémoire pour s'en souvenir. */
  const MARQUE = 'ma-ferme-recharge', enPlace = () => { const jeu = document.getElementById('jeu'), b = jeu && jeu.getBoundingClientRect(), l = window.innerWidth, h = window.innerHeight; return !b || (Math.abs(b.left) < l * .1 && Math.abs(b.top) < h * .1 && b.width > l * .9 && b.height > h * .9); };
  function recharger() {
    if (!safariTactile || dansUnCadre || mesurer()) return;
    try { const avant = Number(sessionStorage.getItem(MARQUE)) || 0; if (Date.now() - avant < 10000) return; sessionStorage.setItem(MARQUE, String(Date.now())); } catch { return; }
    location.reload();
  }
  document.addEventListener('pointerdown', () => { if (!debout) touche = true; }, true);
  function verifier() {
    const d = mesurer(); if (d === debout) return;
    const recouche = debout === true; debout = d; page.dataset.sens = d ? 'debout' : 'couche';
    if (d && !veille) veille = setInterval(surveillerDebout, 400); else if (!d && veille) { clearInterval(veille); veille = 0; }
    if (recouche) { const neuf = !touche && !document.querySelector('.attente'); repeindre(); for (const fn of suites) fn(); setTimeout(() => { if (neuf) recharger(); }, 700); setTimeout(() => { if (!enPlace() && !document.querySelector('.attente')) recharger(); }, 2500); }
  }
  const surveillerDebout = () => { if (!mesurer()) surveiller(); };
  /* Tout de suite, puis quand la rotation est finie. */
  function surveiller() {
    minuteurs.forEach(clearTimeout); const avant = debout; verifier();
    minuteurs = [120, 400, 900, 2000].map((ms) => setTimeout(() => { verifier(); if (ms >= 900 && avant && !debout) repeindre(); }, ms));
  }
  for (const ev of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(ev, surveiller);
  if (portrait.addEventListener) portrait.addEventListener('change', surveiller);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', surveiller);
  window.PleinEcran.suivre(surveiller); verifier();
  window.Rotation = { debout: () => debout, recouche(fn) { suites.push(fn); } };

  /* Seulement sur un site : ouvert d'un double-clic, le jeu n'en a pas besoin. */
  if (enLigne && !dansUnCadre) {
    const lien = document.createElement('link'); lien.rel = 'manifest'; lien.href = 'manifest.webmanifest'; document.head.append(lien);
    /* La réserve pour jouer sans internet se remplit en plusieurs fois si la connexion est lente : on relance tant qu'elle n'est pas complète. */
    if (navigator.serviceWorker) {
      const vus = new WeakSet(); let essais = 0;
      /* Sans gardien au départ, c'est une première visite : la page vient déjà du site, rien à recharger. */
      if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => annoncer('prete'));
      const suivre = (reg) => {
        const s = reg.installing; if (s && window.Suite) window.Suite.prevenir = (ms) => { try { s.postMessage({ attends: ms }); } catch { /* installation finie */ } };
        if (!s || vus.has(s)) return; vus.add(s); if (navigator.serviceWorker.controller && neuve !== 'prete') annoncer('arrive');
        s.addEventListener('statechange', () => { if (s.state === 'redundant' && ++essais <= 12) setTimeout(garder, 5000 * essais); });
      };
      const garder = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.onupdatefound = () => suivre(reg); suivre(reg);
        if (essais && reg.active && !reg.installing) return reg.update();
      }).catch(() => {});
      /* Après le premier écran et sa suite (js/suite.js) : la réserve télécharge tout le jeu, et ne doit pas ralentir son arrivée. */
      const apres = () => (window.Suite ? window.Suite.reste() : Promise.resolve()).then(garder, garder);
      if (document.readyState === 'complete') apres(); else window.addEventListener('load', apres);
    }
  }
})();
