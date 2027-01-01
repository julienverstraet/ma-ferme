/* Les gros fichiers de données arrivent après le premier écran, un par un : sinon, sur une connexion lente, on attend devant un écran vide.
   Un lieu qui en a besoin les fait passer devant les autres (Suite.charger) ; en attendant, js/jeu.js montre un écran d'attente. */
(function () {
  'use strict';
  /* L'ordre compte : engins-donnees crée EnginsDonnees, que les quatre suivants complètent. */
  const TOUT = ['betes-grandes-images', 'sons-donnees', 'betes-petits-images', 'engins-donnees', 'remorque-donnees', 'chargeur-donnees', 'construire-donnees', 'chien-donnees'];
  const EN_3D = TOUT.slice(3), GRANDES = ['betes-grandes-images'], PETITES = ['betes-petits-images'];
  const BESOINS = { etable: GRANDES, pre: GRANDES, poney: GRANDES, chevre: GRANDES, lapins: GRANDES, oies: GRANDES, petits: PETITES, chat: PETITES, niche: PETITES, champs: EN_3D, route: EN_3D, cour: EN_3D, tuyaux: EN_3D, enclos: EN_3D, chien: EN_3D };
  const la = new Set(), suites = {}; let file = [], enCours = null;
  const un = (n) => new Promise((oui, non) => {
    const s = document.createElement('script'); s.src = `js/${n}.js`; s.onload = () => { la.add(n); if (suites[n]) suites[n](); oui(); }; s.onerror = () => { s.remove(); non(new Error('fichier absent : ' + n)); }; document.head.append(s);
  });
  /* Un seul à la fois : la connexion reste libre pour les images de l'écran ouvert. */
  function avancer() {
    if (enCours) return enCours;
    const n = file.find((x) => !la.has(x)); if (!n) return Promise.resolve();
    return enCours = un(n).finally(() => { enCours = null; });
  }
  async function charger(L = TOUT) {
    file = [...L.filter((n) => !la.has(n)), ...file.filter((n) => !L.includes(n) && !la.has(n))];
    while (!L.every((n) => la.has(n))) { if (!file.some((n) => !la.has(n))) file = L.slice(); await avancer(); }
  }
  const besoins = (id) => BESOINS[id] || [];
  window.Suite = { TOUT, charger, besoins, prete: (id) => besoins(id).every((n) => la.has(n)), apres(n, fn) { if (la.has(n)) fn(); else suites[n] = fn; } };
})();
