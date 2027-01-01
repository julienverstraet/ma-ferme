/* Les gros fichiers de données arrivent après le premier écran : sinon, sur une connexion lente, on attend devant un écran vide.
   Chaque lieu ne demande que ce qu'il utilise (besoins) : un fichier en panne ne ferme jamais un lieu qui s'en passe.
   Ce que l'enfant attend part tout de suite ; le reste vient derrière, un par un, quand l'écran ouvert a toutes ses images. */
(function () {
  'use strict';
  /* Les pièces 3D se rangent toutes au même endroit, dans n'importe quel ordre d'arrivée. */
  const pieces3d = {};
  Object.defineProperty(window, 'EnginsDonnees', { configurable: true, get: () => pieces3d, set(v) { Object.assign(pieces3d, v); } });
  /* Les ateliers que l'on n'ouvre jamais en premier : « Les autres lieux » les demande ensemble, et ils s'exécutent dans cet ordre (chacun se sert des précédents). */
  const AUTRES = ['troupeau', 'mysteres', 'enquetes-plus', 'enquetes', 'route', 'cour', 'construire', 'remorque', 'chien'];
  const SUIT = { 'enquetes-plus': ['mysteres'], enquetes: ['mysteres', 'enquetes-plus'], chien: ['troupeau'] };      // arrivé sans eux, un atelier est à refaire : il n'a pas pu s'installer
  const TOUT = [...AUTRES, 'apercus-lieux', 'decouvertes', 'betes-grandes-images', 'sons-donnees', 'betes-petits-images', 'engins-donnees', 'moissonneuse-donnees', 'remorque-donnees', 'chargeur-donnees', 'construire-donnees', 'chien-donnees',
    'debout-donnees', 'debout', 'mes-projets', 'village-morceaux', 'village', 'tricot-donnees', 'bonnet', 'tricot', 'paires', 'fete'];
  const GRANDES = ['betes-grandes-images'], PETITES = ['betes-petits-images'], DEBOUT = [...PETITES, 'debout-donnees', 'debout'];
  const BESOINS = { etable: GRANDES, pre: GRANDES, poney: GRANDES, chevre: GRANDES, lapins: GRANDES, oies: GRANDES, petits: PETITES, chat: DEBOUT, niche: DEBOUT, carnet: ['decouvertes'],
    lieux: AUTRES, enquetes: AUTRES, remorque: AUTRES, route: [...AUTRES, 'engins-donnees', 'remorque-donnees'], cour: [...AUTRES, 'engins-donnees', 'chargeur-donnees'], tuyaux: [...AUTRES, 'construire-donnees'], enclos: [...AUTRES, 'construire-donnees'], chien: [...AUTRES, 'construire-donnees', 'chien-donnees'],
    projets: ['fete', 'mes-projets'], fete: ['fete', 'village-morceaux', 'village', 'tricot-donnees', 'bonnet', 'paires'], village: ['route', 'village-morceaux', 'village'], tricot: ['tricot-donnees', 'bonnet', 'tricot'], paires: ['village-morceaux', 'village', 'paires'] };
  /* Les champs : seulement l'engin du champ choisi (js/champs.js les demande lui-même, pour montrer les trois champs sans attendre). */
  const CHAMPS = { labourer: ['engins-donnees'], semer: ['engins-donnees'], arroser: ['engins-donnees'], moissonner: ['moissonneuse-donnees'] };
  const la = new Set(), suites = {}, enRoute = new Map();
  /* Une demande en cours est partagée ; une panne n'efface rien de ce qui est déjà là, et l'on peut redemander. */
  function un(n) {
    if (la.has(n)) return Promise.resolve();
    if (!enRoute.has(n)) enRoute.set(n, new Promise((oui, non) => {
      const s = document.createElement('script'); s.src = `js/${n}.js`; if (AUTRES.includes(n)) s.async = false; s.onload = () => { if (!prets(SUIT[n] || [])) { s.remove(); non(new Error('à refaire : ' + n)); return; } la.add(n); for (const fn of suites[n] || []) fn(); delete suites[n]; oui(); }; s.onerror = () => { s.remove(); non(new Error('fichier absent : ' + n)); }; document.head.append(s);
    }).finally(() => enRoute.delete(n)));
    return enRoute.get(n);
  }
  /* L'écran ouvert passe avant tout : tant que ses images arrivent, rien d'autre ne part (20 secondes au plus, pour ne jamais rester bloqué). */
  let presse = 0;
  const patienter = (ms) => new Promise((r) => setTimeout(r, ms));
  function occuper(images) {
    const moi = {}; presse = moi; const fin = Date.now() + 20000;
    (async () => { while (presse === moi && Date.now() < fin && images.some((i) => i.isConnected && !i.complete)) { if (window.Suite.prevenir) window.Suite.prevenir(1500); await patienter(400); } if (presse === moi) presse = 0; })();
  }
  const charger = (L) => Promise.all(L.map(un));
  /* Tout le reste, sans se presser. Un fichier en panne n'arrête pas les suivants. */
  let fond = null;
  const reste = () => fond || (fond = (async () => { let manque = null; while (presse || enRoute.size) await patienter(200); try { await charger(AUTRES); } catch (e) { manque = e; }
    for (const n of TOUT) { while (presse || enRoute.size) await patienter(200); try { await un(n); } catch (e) { manque = e; } } fond = null; if (manque) throw manque; })());
  const besoins = (id) => BESOINS[id] || [], prets = (L) => L.every((n) => la.has(n));
  /* Une découverte demandée avant que le carnet soit arrivé : elle attend son fichier, puis s'ouvre. S'il manque, le jeu continue sans elle. */
  window.Decouvertes = { SERIES: {}, montrer: (parent, atelier, suivi, fini, gain) => { un('decouvertes').then(() => { if (parent.isConnected) window.Decouvertes.montrer(parent, atelier, suivi, fini, gain); }, () => { if (parent.isConnected) fini(); }); } };
  window.Suite = { TOUT, CHAMPS, charger, reste, occuper, besoins, prets, prete: (id) => prets(besoins(id)), apres(n, fn) { if (la.has(n)) fn(); else (suites[n] = suites[n] || []).push(fn); } };
})();
