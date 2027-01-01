/* Le marché : un client demande plusieurs choses, l'enfant les compte et les pose dans le panier. Rien ne presse, et on peut toujours reposer.
   Le panier est gardé dans f.lieux.marche.e : { produit: '111' } pour trois. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, { place } = A;
  const IMG = 'images/lieux/marche/', PLACES = 8, OEUFS = 12;

  /* besoin : ce que demande le client. dit : sa phrase. */
  const COMMANDES = [
    { id: 'soupe', nom: 'Pour une soupe', icone: 'd-soupe', besoin: { carotte: 3, tomate: 2 }, dit: 'Je prépare une bonne soupe.' },
    { id: 'gateau', nom: 'Pour un gâteau', icone: 'oeufs', besoin: { oeufs: 4, farine: 2, beurre: 1 }, dit: 'Je vais faire un gros gâteau.' },
    { id: 'tartines', nom: 'Pour des tartines', icone: 'd-pain', besoin: { pain: 2, beurre: 1, miel: 1 }, dit: 'Je veux faire des tartines.' },
    { id: 'pique-nique', nom: 'Pour un pique-nique', icone: 'd-pomme', besoin: { pomme: 4, pain: 1, fromage: 2 }, dit: 'On part en pique-nique !' },
    { id: 'omelette', nom: 'Pour une omelette', icone: 'oeufs', besoin: { oeufs: 6, salade: 1 }, dit: 'Ce soir, je fais une omelette.' },
    { id: 'gouter', nom: 'Pour le goûter', icone: 'd-jus', besoin: { jus: 2, pomme: 3 }, dit: 'C’est bientôt l’heure du goûter.' },
    { id: 'salade', nom: 'Pour une salade', icone: 'salade', besoin: { salade: 2, tomate: 4 }, dit: 'J’aimerais une grande salade.' },
    { id: 'jardin', nom: 'Pour le jardin', icone: 'd-plants', besoin: { plants: 4, compost: 1 }, dit: 'Je plante mon petit jardin.' },
    { id: 'tricot', nom: 'Pour un tricot', icone: 'd-laine', besoin: { laine: 3 }, dit: 'Je tricote une écharpe.' },
    { id: 'citrouilles', nom: 'Pour une purée', icone: 'citrouille', besoin: { citrouille: 2, carotte: 4 }, dit: 'Je fais une belle purée orange.' },
  ];
  const PAR = Object.fromEntries(COMMANDES.map((c) => [c.id, c]));
  /* Trois clients : d'abord ceux que la ferme peut servir ; ils changent à chaque marché. */
  function clients(f) {
    const n = f.faits.marche || 0, L = COMMANDES.map((c, i) => [c, (i - n % COMMANDES.length + COMMANDES.length) % COMMANDES.length + (S.assez(f, c.besoin) ? 0 : 100)]);
    return L.sort((a, b) => a[1] - b[1]).slice(0, 3).map((x) => x[0]);
  }
  /* Cinq cagettes : ce qu'il faut, et d'autres produits pour choisir. */
  function etal(besoin, f) {
    const L = Object.keys(besoin), autres = ['tomate', 'salade', 'carotte', 'd', 'pomme', 'pain', 'miel', 'fromage', 'citrouille', 'jus'].filter((k) => k !== 'd' && !L.includes(k)), decale = (f.faits.marche || 0) % autres.length;
    for (const k of [...autres.slice(decale), ...autres.slice(0, decale)]) if (L.length < 5) L.push(k);
    return L.map((k, i) => [(i * 7 + 3) % 5, k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }

  function atelier(def, jeu) {
    const f = jeu.ferme, p = f.lieux.marche, R = window.Reserve, commande = PAR[p.choix] || COMMANDES[0], { pieces: M, points: P } = window.LieuxMorceaux.marche;
    let vivant = true, fini = p.fini, mot = null; const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, ms);
    const nombre = (k) => (p.e[k] || '').length, poser = (k, n) => { if (n) p.e[k] = '1'.repeat(n); else delete p.e[k]; };
    const consigne = A.consigne(), decor = h('div.decor', {}, image('images/decors/4x3/marche.webp', def.alt)), couche = h('div.semis');
    const morceau = (n) => { const im = image(`${IMG}${n}.webp`, '', 'morceau'); Object.assign(im.style, place(M[n].pos), { zIndex: 2 }); return im; };
    const panier = morceau('panier'); panier.classList.add('visible'); decor.append(panier, couche);
    const lignes = h('ul.ardoise', { style: place([.045, .605, .215, .165]) }); decor.append(lignes);
    const pret = bouton('C’est prêt !', 'ok', verifier, '.valider'), e = h('section.ecran.scene.atelier.au-marche', {}, decor, h('header.haut', {}, jeu.retour, consigne), pret);
    const main = A.main(decor, f.avatar, .16), lueurs = A.lueurs(decor), avecOeufs = Boolean(commande.besoin.oeufs), boites = avecOeufs ? ['boite0', 'boite1'].map((n) => { const im = morceau(n); im.classList.add('visible'); decor.insertBefore(im, couche); return im; }) : [];
    const vignette = (k, x, y, l, z) => { const im = R.dessin(k); im.className = 'produit'; Object.assign(im.style, place([x - l / 2, y - l * 2 / 3, l, l * 4 / 3]), { zIndex: z }); return im; };

    /* Les cagettes de l'étal. */
    const produits = etal(commande.besoin, f);
    produits.forEach((k, i) => {
      const [x, y] = P['c' + i], v = .5 - x, haut = x + v * .037, bas = x - v * .025;
      lueurs.tracer('c' + i, A.bordPoints([[bas - .087, y + .062], [haut - .076, y - .052], [haut + .076, y - .052], [bas + .087, y + .062]]));
      const c = h('div.semis', {}, [[-.026, -.014], [.026, -.014], [0, .004]].map(([a, b], n) => vignette(k, x + a, y + b, .056, 3 + n)));
      decor.insertBefore(c, couche);
      decor.append(h('button.zone.cagette', { type: 'button', 'aria-label': `Prendre : ${R.compter(k, 1)}`, style: { ...place([x - .083, y - .085, .166, .14]), zIndex: 903 }, onclick: () => prendre(k, i) }));
    });
    const place1 = (k, n) => { if (k === 'oeufs') { const b = M[`boite${Math.floor(n / 6)}-${n % 6}`].pos; return [b[0] + b[2] / 2, b[1] + b[3] / 2]; } const i = Object.entries(p.e).filter(([q]) => q !== 'oeufs').reduce((a, [q, s]) => (q === k || a.fin ? { n: a.n, fin: true } : { n: a.n + s.length, fin: false }), { n: 0, fin: false }).n + n; return P['p' + i % PLACES]; };
    const dansPanier = () => Object.entries(p.e).reduce((a, [k, s]) => a + (k === 'oeufs' ? 0 : s.length), 0);
    function prendre(k, i) {
      if (fini) return;
      if (k === 'oeufs' ? nombre(k) >= OEUFS : dansPanier() >= PLACES) { consigne.dire('Le panier est plein. Touche un produit pour le reposer.'); return; }
      const [x, y] = P['c' + i], n = nombre(k), objet = { src: window.Interface.cheminIcone(R.image(k)), l: .06, k: 1, ax: .5, ay: .4 }; poser(k, n + 1); jeu.enregistrer(); const [a, b] = place1(k, n);
      main.faire([{ x, y, pose: 'pince', objet: null, duree: 280 }, { x, y: y - .03, objet, duree: 120 }, { x: a, y: b - .04, duree: 420 }, { x: a, y: b, duree: 130, fait: () => { window.Sons.jouer('poser'); afficher(); } }, { objet: null, duree: 60 }]);
    }
    function reposer(k) { if (fini) return; poser(k, nombre(k) - 1); jeu.enregistrer(); window.Sons.jouer('prendre'); afficher(); }
    const bilan = () => { const L = new Set([...Object.keys(commande.besoin), ...Object.keys(p.e)]); return [...L].map((k) => [k, nombre(k) - (commande.besoin[k] || 0)]).filter((x) => x[1]); };
    function verifier() {
      const ecarts = bilan();
      if (ecarts.length) {
        const [k, n] = ecarts[0]; consigne.dire(n < 0 ? `Il manque encore ${R.compter(k, -n)}.` : `Il y a ${R.compter(k, n)} de trop. Touche-${n > 1 ? 'les' : 'le'} dans ${k === 'oeufs' ? 'la boîte' : 'le panier'} pour ${n > 1 ? 'les' : 'le'} reposer.`); return;
      }
      fini = true; S.finirLieu(f, 'marche', { gain: {}, paniers: 1, cle: 'vendre' }); jeu.enregistrer(); window.Sons.jouer('juste'); consigne.dire('Merci beaucoup, le compte est bon !'); pret.remove(); main.montrer(null); plusTard(decouverte, 1700);
    }
    function decouverte() { window.Decouvertes.montrer(e, 'marche', f.decouvertes.marche, () => { S.solder(f, 'marche'); jeu.enregistrer(); saluer(); }, f.dues.marche || 0); }
    function saluer() {
      consigne.remove(); pret.remove();
      mot = A.repos(jeu, 'marche', e, p.vrai ? 'Le client est content. Il reviendra !' : 'Le client est content. Avec les produits de ta ferme, tu pourras gagner un panier.', bouton('Encore', 'jouer', () => { S.reveiller(f, 'marche', true); jeu.enregistrer(); jeu.rejouer(); }));
    }
    function afficher() {
      lignes.replaceChildren(...Object.entries(commande.besoin).map(([k, n]) => h('li' + (nombre(k) === n ? '.faite' : ''), {}, h('b', {}, `${n}`), R.dessin(k), h('span', {}, nombre(k) === n ? trace('ok') : `${nombre(k)}`))));
      const V = []; let z = 5;
      for (const [k, s] of Object.entries(p.e)) for (let n = 0; n < s.length; n++) {
        if (k === 'oeufs') { const im = morceau(`boite${Math.floor(n / 6)}-${n % 6}`); im.classList.add('visible'); V.push(im); } else { const [x, y] = place1(k, n); V.push(vignette(k, x, y - .012, .058, Math.round(y * 1000) - 300 + z++)); }
        const [x, y] = place1(k, n); if (!fini) V.push(h('button.zone.reprise', { type: 'button', 'aria-label': `Reposer : ${R.compter(k, 1)}`, style: { ...place([x - .026, y - .045, .052, .07]), zIndex: 904 }, onclick: () => reposer(k) }));
      }
      couche.replaceChildren(...V);
      produits.forEach((k, i) => lueurs.montrer('c' + i, !fini && nombre(k) < (commande.besoin[k] || 0)));      // les cagettes où il reste à prendre
      if (fini) return;
      const reste = Object.entries(commande.besoin).find(([k, n]) => nombre(k) < n), demande = `${commande.dit} Il me faut ${Object.entries(commande.besoin).map(([k, n]) => R.compter(k, n)).join(', ').replace(/, ([^,]*)$/, ' et $1')}.`;
      consigne.dire(reste ? demande : bilan().length ? 'Compte bien ce qu’il y a dans le panier.' : 'Tout y est ! Touche « C’est prêt ! ».'); pret.classList.toggle('appel', !reste && !bilan().length);
      if (!reste) { main.montrer(null); return; } const [x, y] = P['c' + produits.indexOf(reste[0])], [a, b] = P.panier; main.montrer([{ x, y, pose: 'pince', objet: null, duree: 600 }, { x: a, y: b - .03, duree: 800 }]);
    }
    e.quitter = () => { vivant = false; main.quitter(); if (mot) mot.quitter(); };
    e.essai = { commande, produits, prendre: (k) => prendre(k, produits.indexOf(k)), verifier };      // pour les essais automatiques
    afficher(); if (fini) { pret.remove(); plusTard(() => (Object.hasOwn(f.dues, 'marche') ? decouverte() : saluer()), 300); }
    return e;
  }

  window.Parcours.definir('marche', {
    nom: 'Le marché', icone: 'l-marche', alt: 'Un étal de marché avec cinq cagettes, une ardoise et un grand panier', scene: () => 'marche', libre: true,
    invite: 'Servir les clients', question: 'Quel client veux-tu servir ?', atelier,
    choix: (f) => clients(f).map((c) => ({ id: c.id, nom: c.nom, icone: c.icone, besoin: c.besoin })),
  });
  window.Marche = { COMMANDES, clients, etal };
})();
