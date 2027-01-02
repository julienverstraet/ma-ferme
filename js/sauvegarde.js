/* Sauvegarde : trois fermes dans le navigateur, et un fichier de secours.
   Si le format change : augmenter VERSION et ajouter la conversion dans `lire`. */
(function (racine) {
  'use strict';
  const F = typeof module !== 'undefined' ? require('./fourche.js') : racine.Fourche;
  const R = typeof module !== 'undefined' ? require('./reseau.js') : racine.Reseau;
  const P = typeof module !== 'undefined' ? require('./projets.js') : racine.Projets;

  const CLE = 'ferme.sauvegarde';
  const CLE_ABIMEE = 'ferme.sauvegarde.abimee';
  const VERSION = 15;   // 2 : poulailler et découvertes ; 3 : potager ; 4 : champs ; 5 : étable et pré ; 6 : saisons ; 7 : récompenses ; 8 : fumier, paille, mauvaises herbes, et repos des animaux ; 9 : ateliers comptés à part des paniers, découvertes en attente, place de l'engin ; 10 : réserve, nouveaux lieux, missions et compteurs ; 11 : la cour et la fourche du tracteur, le fumier et le compost séparés, les tuyaux, l'enclos et la météo ; 12 : chaque légume, œuf, pot de lait ou laine compte dès qu'il est rangé (direct) ; 13 : petits des animaux, chat, soins du chien, animaux rencontrés ; 14 : prix payés, jeux de la maison ; 15 : « Mes projets » (village, bonnet, album vivant), petits suivis par un numéro
  const PLACES = 3;
  const LONGUEUR_NOM = 16;

  const NOMS_PROPOSES = {
    chien: 'Filou', marguerite: 'Marguerite', caramel: 'Caramel', plume: 'Plume',
    reglisse: 'Réglisse', noisette: 'Noisette', rubis: 'Rubis',
    chat: 'Mistigri', lapin: 'Câlin', oie: 'Blanchette', chevre: 'Biquette', poney: 'Éclair',
  };
  const SAISONS = ['printemps', 'ete', 'automne', 'hiver'];
  /* Ce qui se sème à chaque saison. En hiver, le potager dort. */
  const SEMIS = { printemps: ['carotte', 'salade', 'tomate', 'citrouille', 'mais', 'radis', 'fraise', 'pois', 'tournesol'], ete: ['carotte', 'salade', 'mais', 'radis', 'fraise', 'tournesol'], automne: ['carotte', 'salade', 'radis'] };

  /* Prix de chaque récompense, en paniers. Un atelier terminé donne un panier. */
  const COUTS = {
    fleurs: 2, nichoir: 2, guirlande: 3, girouette: 3,
    lapins: 5, oies: 5, chat: 6, chevre: 6, poney: 8,
    radis: 2, fraise: 3, pois: 3, tournesol: 3,
    'grand-arrosoir': 4, 'tracteur-bleu': 5, remorque: 6, 'grande-charrue': 6,
    fanions: 3, arche: 4, piquenique: 4, charrette: 5, tipi: 6, balancoire: 6, bassin: 7, ecureuil: 7, pigeonnier: 8, fontaine: 8, eolienne: 9, kiosque: 10, cabane: 12, montgolfiere: 15,
  };
  /* Prix d'avant la version 14. Les surprises déjà prises gardent leur prix : changer COUTS n'enlève jamais un panier à une partie commencée. */
  const ANCIENS_COUTS = { fleurs: 1, nichoir: 1, guirlande: 2, girouette: 2, lapins: 3, oies: 3, chat: 3, chevre: 3, poney: 4, radis: 1, fraise: 2, pois: 2, tournesol: 2, 'grand-arrosoir': 2, 'tracteur-bleu': 2, remorque: 3, 'grande-charrue': 3 };
  /* recoltes compte tous les paniers gagnés depuis le début ; ceux qui restent s'en déduisent. */
  const a = (f, id) => f.recompenses.includes(id);
  const prixPaye = (f, id) => (Number.isInteger(f.payes[id]) ? f.payes[id] : COUTS[id]);      // f.payes : { surprise: prix payé ce jour-là }
  /* Les éléments achetés pour l'étal du village sont comptés à part : ils ne sont pas des surprises. Leur prix reste celui du jour de l'achat. */
  const village = (f) => (f.projets ? Object.values(f.projets.village.achats).reduce((n, v) => n + v, 0) : 0);
  const paniers = (f) => Math.max(0, f.recoltes - f.recompenses.reduce((n, id) => n + prixPaye(f, id), 0) - village(f));
  const verifierPayes = (q, L) => Object.fromEntries(L.map((id) => [id, q && Number.isInteger(q[id]) && q[id] >= 0 && q[id] < 100 ? q[id] : ANCIENS_COUTS[id] || COUTS[id]]));
  function obtenir(f, id) {
    if (!Object.hasOwn(COUTS, id) || a(f, id) || paniers(f) < COUTS[id]) return false;
    f.recompenses.push(id); f.payes[id] = COUTS[id];
    return true;
  }

  const texte = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, LONGUEUR_NOM).trim() : '');
  const vide = () => ({ version: VERSION, active: null, fermes: Array(PLACES).fill(null) });

  /* Les animaux n'ont pas faim deux fois de suite : après un atelier fini, il faut en finir REPOS autres, ou changer de saison.
     ateliers : nombre de travaux finis depuis le début ; quand : ce nombre au moment où l'atelier a été fini. Un travail qui donne deux paniers ne compte qu'une fois. */
  const REPOS = 2;
  const suiviDe = (f, id) => f[id] || f.lieux[id];
  const attente = (f, id) => { const p = suiviDe(f, id); return p.fini ? Math.max(0, REPOS - (f.ateliers - p.quand)) : 0; };
  function finirAtelier(f, id) { f.recoltes += 1; f.ateliers += 1; f[id].fini = true; f[id].quand = f.ateliers; compter(f, id); attendrePetit(f, id); }
  /* Ce que rapporte chaque geste, en portions. Cela va dans la réserve dès que l'objet est rangé, sans attendre la fin du travail : une mission en cours le voit tout de suite. */
  const DONNE = { oeuf: { oeufs: 1 }, lait: { lait: 4 }, fumier: { fumier: 2 }, laine: { laine: 1 } };
  const ramasser = (f, quoi) => recolter(f, DONNE[quoi]);
  /* Travail fini : le gain et la découverte à montrer sont notés dans la même sauvegarde que le travail lui-même.
     Quitter à ce moment-là ne perd rien, et ne donne rien deux fois. dues : { lieu: paniers gagnés } ; soldée quand la découverte est rangée. */
  function gagner(f, lieu, gain = 1) { f.recoltes += gain; f.ateliers += 1; f.dues[lieu] = gain; return gain; }
  /* --- La réserve : une seule pour toute la ferme ---
     f.reserve : { produit: portions }. On retire et on ajoute seulement ici, dans la même sauvegarde que le travail qui en est la cause. */
  const PLEIN = 99, PRODUITS = ['ble', 'mais', 'paille', 'foin', 'lait', 'oeufs', 'laine', 'fumier', 'compost', 'farine', 'pain', 'beurre', 'fromage', 'pomme', 'jus', 'miel', 'soupe', 'plants', 'carotte', 'salade', 'tomate', 'citrouille', 'radis', 'fraise', 'pois', 'tournesol'];
  const stock = (f, produit) => f.reserve[produit] || 0;
  const assez = (f, besoin) => Object.entries(besoin || {}).every(([k, n]) => stock(f, k) >= n);
  function recolter(f, gain) { for (const [k, n] of Object.entries(gain || {})) if (n) f.reserve[k] = Math.min(PLEIN, stock(f, k) + n); }
  function retirer(f, besoin) {
    if (!assez(f, besoin)) return false;
    for (const [k, n] of Object.entries(besoin || {})) { f.reserve[k] = stock(f, k) - n; if (!f.reserve[k]) delete f.reserve[k]; }
    return true;
  }
  /* f.faits : combien de fois chaque travail a été fait. Les missions s'en servent. */
  function compter(f, cle, n = 1) { f.faits[cle] = (f.faits[cle] || 0) + n; }

  /* --- Nouveaux lieux et soins aux nouveaux animaux (js/parcours.js) ---
     e : { étape: '0101' }, une case par geste ; f : { étape: cases frottées } ; choix : recette commencée ;
     pris : ce qui a été sorti de la réserve ; vrai : faux quand on s'exerce avec des ingrédients prêtés (ni panier, ni produit). */
  const LIEUX = ['poney', 'chevre', 'lapins', 'oies', 'moulin', 'cuisine', 'fromagerie', 'marche', 'verger', 'rucher', 'serre', 'compost', 'hangar', 'mecanique', 'petits', 'chat', 'niche'];
  const nouveauLieu = () => ({ e: {}, f: {}, choix: null, pris: {}, vrai: true, fini: false, quand: 0 });
  /* Commence une recette. Les ingrédients sortent de la réserve tout de suite ; s'il en manque, le voisin les prête. */
  function commencer(f, id, choix, besoin = {}) {
    if (!abandonner(f, id)) return f.lieux[id];
    const p = f.lieux[id] = nouveauLieu(); p.choix = choix; p.vrai = retirer(f, besoin); if (p.vrai) p.pris = { ...besoin };
    return p;
  }
  /* Une recette laissée en route rend ses ingrédients. */
  /* Si la réserve n'a plus de place pour les reprendre, la recette attend : rien ne se perd en silence. */
  const rend = (f, pris) => Object.entries(pris || {}).every(([k, n]) => stock(f, k) + n <= PLEIN);
  function abandonner(f, id) { const p = f.lieux[id]; if (!p.fini && !rend(f, p.pris)) return false; if (!p.fini) recolter(f, p.pris); f.lieux[id] = nouveauLieu(); return true; }
  /* Dernier geste : produit, panier, compteur et découverte à montrer, d'un seul coup et une seule fois. */
  function finirLieu(f, id, { gain = {}, paniers: n = 1, cle = null } = {}) {
    const p = f.lieux[id]; if (p.fini) return 0;
    const donne = p.vrai ? n : 0; if (p.vrai) recolter(f, gain);
    gagner(f, id, donne); p.pris = {}; p.fini = true; p.quand = f.ateliers; compter(f, id); if (cle) compter(f, cle); attendrePetit(f, id); if (id === 'petits' && f.petits.la[p.choix]) f.petits.la[p.choix].quand = f.ateliers;
    return donne;
  }

  /* --- « Mes projets » (règles dans js/projets.js) --- Ici, les seuls débits et les seuls gains. Chaque validation demande le numéro de la réalisation : la refaire ne change rien. */
  function commander(f, id, niveau = 0) {
    const q = f.projets, v = q.village; const k = P.idee(id); if (v.cours || !k || (k.sur && !P.possede(v, k.trace))) return false;
    v.cours = { no: ++q.n, id, etape: 'preparer', niveau, plan: [null, null, null], poses: Array(P.articles(id).length).fill(null), monte: P.possede(v, k.trace) && Boolean(v.decor[k.trace]), route: null }; q.vu = 'village'; return true;
  }
  /* La remise : tout le besoin sort de la réserve d'un seul coup, ou rien. L'élément gagné rejoint l'étal. */
  function servir(f, no) {
    const v = f.projets.village, c = v.cours; if (!c || c.no !== no || c.etape !== 'installer' || P.jugerPoses(c) || !retirer(f, P.idee(c.id).besoin)) return false;
    c.etape = 'servi'; v.faits += 1; compter(f, 'village'); const sur = P.idee(c.id).sur; if (!sur && !v.traces.includes(c.id)) v.traces.push(c.id); placer(f, P.idee(c.id).trace); if (sur) return true;      // sur mesure : aucun élément à gagner, les idées conseillées ne bougent pas
    v.recents = [...v.recents.filter((x) => x !== c.id), c.id].slice(-3); v.offres = v.offres.filter((x) => x !== c.id); return true;
  }
  function finirCommande(f, no) { const v = f.projets.village; if (!v.cours || v.cours.no !== no || v.cours.etape !== 'servi') return false; v.cours = null; return true; }
  /* L'enfant veut autre chose : cette idée laisse sa place à une autre, et ne revient qu'après. */
  const renoncerCommande = (f) => { const v = f.projets.village, c = v.cours; if (!c || c.etape === 'servi') return false; if (!P.idee(c.id).sur) v.recents = [...v.recents.filter((x) => x !== c.id), c.id].slice(-3); v.offres = v.offres.filter((x) => x !== c.id); v.cours = null; return true; };
  const remplacerCommande = (f, id, niveau = 0) => Boolean(P.idee(id)) && renoncerCommande(f) && commander(f, id, niveau);
  /* Pose un élément à la première place libre de son genre. Rend faux s'il n'y en a pas. */
  function placer(f, id, ou = null, m = false) {
    const v = f.projets.village, L = P.PLACES[P.ELEMENTS[id].type], pris = (x) => Object.keys(v.decor).find((k) => k !== id && v.decor[k].ou === x); if (!P.possede(v, id)) return false;
    const place = ou || (v.decor[id] && v.decor[id].ou) || L.find((x) => !pris(x)); if (!place || !L.includes(place)) return false;
    const autre = pris(place), avant = v.decor[id] && v.decor[id].ou; if (autre) { if (avant) v.decor[autre].ou = avant; else delete v.decor[autre]; }      // la place est prise : les deux objets échangent
    v.decor[id] = { ou: place, m }; return true;
  }
  const retirerElement = (f, id) => { delete f.projets.village.decor[id]; };
  function acheterVillage(f, id, ou = null) {
    const v = f.projets.village, e = P.ELEMENTS[id]; if (!e || !e.prix || P.possede(v, id) || paniers(f) < e.prix) return false;
    v.achats[id] = e.prix; placer(f, id, ou); return true;
  }
  /* Le bonnet : une seule laine, prise au début et gardée par le travail. Prêtée, elle ne donne pas de bonnet à garder. */
  function commencerBonnet(f, { forme, regle, laine, patron = false }) {
    const q = f.projets, b = q.bonnet; if (b.cours || !P.FORMES[forme] || !P.REGLES[regle] || (patron && !b.patron) || (laine === 'vraie' && !retirer(f, { laine: 1 }))) return false;
    const n = b.n++; b.cours = { no: ++q.n, forme, regle, motif: n, laine: laine === 'vraie' ? 'vraie' : 'pret', brins: Array(P.BRINS).fill(false), fil: 0, bandes: patron ? b.patron.bandes.map(() => null) : P.bandesDepart(regle, n), revers: patron ? b.patron.revers : 'ecru', pompon: patron ? b.patron.pompon : null, patron: patron ? { ...b.patron, bandes: b.patron.bandes.slice() } : null, etape: 'trier' }; q.vu = 'bonnet'; return true;
  }
  /* Arrêter : la laine entière est rendue tant qu'elle n'est pas filée. */
  function abandonnerBonnet(f) { const b = f.projets.bonnet, c = b.cours; if (!c) return false; if (c.laine === 'vraie' && P.laineEntiere(c)) { if (!rend(f, { laine: 1 })) return false; recolter(f, { laine: 1 }); } b.cours = null; return true; }
  function finirBonnet(f, no) {
    const b = f.projets.bonnet, c = b.cours; if (!c || c.no !== no || c.etape !== 'finir' || !P.complet(c)) return false;
    c.etape = 'fini'; compter(f, c.laine === 'vraie' ? 'mon-bonnet' : 'bonnet-essai'); if (!f.dues.tricot) f.dues.tricot = 0; return true;
  }
  /* Ranger le bonnet fini : rend 'plein' si les douze places sont prises et qu'aucune n'est donnée. */
  function garderBonnet(f, no, remplace = null) {
    const b = f.projets.bonnet, c = b.cours; if (!c || c.no !== no || c.etape !== 'fini') return ''; const m = P.modele(c);
    if (c.laine === 'vraie' && !b.favoris.some((x) => P.pareils(x, m))) { if (b.favoris.length < P.FAVORIS) b.favoris.push(m); else if (Number.isInteger(remplace) && b.favoris[remplace]) b.favoris[remplace] = m; else return 'plein'; }
    if (c.laine !== 'vraie') b.patron = m;      // un essai avec la laine prêtée laisse son modèle, pas de bonnet
    b.cours = null; return 'oui';
  }
  const porter = (f, m) => { f.projets.bonnet.porte = m ? P.verifierModele(m) : null; };
  /* L'album vivant : six paires, et une en cours. */
  function verifierVue(sujet, v) {
    if (!v || typeof v !== 'object' || !SAISONS.includes(v.saison)) return null; const e = { saison: v.saison };
    if (sujet === 'coin' || sujet === 'saisons') Object.assign(e, verifierAmenagement(v));
    if (sujet === 'champ') { if (!ETAPES.includes(v.etape) || !CULTURES.includes(v.culture) || !STADES.includes(v.stade)) return null; Object.assign(e, { i: entier(v.i, 2), etape: v.etape, culture: v.culture, stade: v.stade }); }
    if (sujet === 'petit') { if (!Object.hasOwn(ESPECES, v.e) || !Number.isInteger(v.id) || v.id < 1) return null; Object.assign(e, { e: v.e, id: v.id, nom: texte(v.nom) || ESPECES[v.e].nom, grand: v.grand === true }); }
    if (sujet === 'etal') e.decor = P.verifier({ village: { traces: Object.keys(P.IDEES), achats: { jardiniere: 0, panneau: 0, auvent: 0, meuble: 0 }, decor: v.decor } }, { route: () => null }).village.decor;
    return e;
  }
  function verifierPaire(q) {
    if (!q || !Object.hasOwn(P.SUJETS, q.sujet) || !Number.isInteger(q.no) || q.no < 1) return null; const avant = verifierVue(q.sujet, q.avant), apres = q.apres ? verifierVue(q.sujet, q.apres) : null; if (!avant || (q.apres && !apres)) return null;
    const c = Array.isArray(q.cadre) && q.cadre.length === 3 && q.cadre.every((v) => Number.isFinite(v) && v >= 0 && v <= 1) && q.cadre[2] >= .1 ? q.cadre.slice() : [0, 0, 1];
    return { no: q.no, sujet: q.sujet, cadre: c, avant, apres, niveau: entier(q.niveau, 2), legende: entier(q.legende, 9), trouvee: q.trouvee === true && Boolean(apres) };
  }
  function verifierAlbum(a) {
    const e = { n: 0, cours: null, paires: [], derniere: null }; if (!a || typeof a !== 'object') return e;
    e.n = entier(a.n, 1e6); e.cours = verifierPaire(a.cours); e.paires = (Array.isArray(a.paires) ? a.paires : []).map(verifierPaire).filter((q) => q && q.trouvee).slice(0, P.PAIRES); const d = verifierPaire(a.derniere); e.derniere = d && d.trouvee ? d : null; return e;
  }
  /* Le bouton « J'ai trouvé » garde la paire comme la dernière ; les six favorites ne changent que si l'enfant le demande. */
  function finirPaire(f, no) { const b = f.projets.album, c = b.cours; if (!c || c.no !== no || !c.apres) return false; c.trouvee = true; b.derniere = c; b.cours = null; b.n += 1; compter(f, 'paire'); if (!Object.hasOwn(f.dues, 'paires')) f.dues.paires = 0; return true; }
  function garderPaire(f, remplace = null) { const b = f.projets.album, d = b.derniere; if (!d || b.paires.some((q) => q.no === d.no)) return 'oui'; if (b.paires.length < P.PAIRES) b.paires.push(d); else if (Number.isInteger(remplace) && b.paires[remplace]) b.paires[remplace] = d; else return 'plein'; return 'oui'; }

  /* --- Les petits ---
     Un petit peut naître quand on s'est bien occupé de ses parents : après SOINS travaux finis dans leur atelier, à la bonne saison, un seul à la fois. Il ne lui arrive jamais rien de triste.
     la : { espèce: { nom, age : saisons passées, quand : dernier soin } } ; nee : naissance à montrer ; soins : travaux finis depuis la dernière naissance ;
     grands : ceux qui ont rejoint les adultes ; partis : à annoncer. */
  const SOINS = 2, GRAND = 3, BEAU = ['printemps', 'ete'];
  const ESPECES = {
    poussin: { chez: 'poulailler', nom: 'Pompon', saisons: BEAU }, veau: { chez: 'etable', nom: 'Praline', saisons: [...BEAU, 'automne'] }, agneau: { chez: 'pre', nom: 'Flocon', saisons: BEAU }, chevreau: { chez: 'chevre', nom: 'Cabriole', saisons: BEAU },
    poulain: { chez: 'poney', nom: 'Galop', saisons: BEAU }, lapereau: { chez: 'lapins', nom: 'Noisette', saisons: [...BEAU, 'automne'] }, oison: { chez: 'oies', nom: 'Duvet', saisons: BEAU },
  };
  const sansPetits = () => ({ n: 0, la: {}, nee: null, soins: {}, grands: [], partis: [] });
  function attendrePetit(f, id) {
    const e = Object.keys(ESPECES).find((k) => ESPECES[k].chez === id), p = f.petits; if (!e || p.la[e] || p.nee === e) return;
    p.soins[e] = (p.soins[e] || 0) + 1; if (p.soins[e] >= SOINS && !p.nee && ESPECES[e].saisons.includes(f.saison)) { p.nee = e; delete p.soins[e]; }
  }
  /* L'enfant a donné un nom au petit. Il a déjà faim. */
  function accueillir(f, nom) { const p = f.petits, e = p.nee; if (!e) return null; p.nee = null; p.la[e] = { nom: texte(nom) || ESPECES[e].nom, age: 0, quand: -REPOS, id: ++p.n }; return e; }
  const attentePetit = (f, e) => (f.petits.la[e] ? Math.max(0, REPOS - (f.ateliers - f.petits.la[e].quand)) : 0);
  /* Une saison de plus : le petit grandit, puis rejoint les adultes. */
  function grandir(f) {
    const p = f.petits;
    for (const [e, q] of Object.entries(p.la)) { q.age += 1; q.quand = -REPOS; if (q.age >= GRAND) { delete p.la[e]; const g = { e, nom: q.nom, ...(q.id ? { id: q.id } : {}) }; p.grands.push(g); p.partis.push({ ...g }); if (f.lieux.petits.choix === e) f.lieux.petits = nouveauLieu(); } }
    p.grands = p.grands.slice(-40);
  }
  function verifierPetits(q) {
    const p = sansPetits(); if (!q || typeof q !== 'object') return p; const numero = (x) => (Number.isInteger(x.id) && x.id > 0 ? { id: x.id } : {}), bon = (e) => typeof e === 'string' && Object.hasOwn(ESPECES, e), liste = (l) => (Array.isArray(l) ? l.filter((x) => x && bon(x.e)).map((x) => ({ e: x.e, nom: texte(x.nom) || ESPECES[x.e].nom, ...numero(x) })) : []);
    for (const [e, x] of Object.entries(q.la || {})) if (bon(e) && x) p.la[e] = { nom: texte(x.nom) || ESPECES[e].nom, age: entier(x.age, GRAND - 1), quand: Number.isInteger(x.quand) ? x.quand : -REPOS, ...numero(x) };
    for (const [e, n] of Object.entries(q.soins || {})) if (bon(e) && entier(n, 1e6)) p.soins[e] = entier(n, 1e6);
    if (bon(q.nee) && !p.la[q.nee]) p.nee = q.nee; p.grands = liste(q.grands).slice(-40); p.partis = liste(q.partis).slice(0, 7);
    /* Le numéro suit le petit chez les grands. Un petit d'une ancienne partie en reçoit un s'il est encore là ; un grand d'avant n'en a pas, et on n'en invente pas. */
    p.n = Math.max(entier(q.n, 1e9), ...Object.values(p.la).map((x) => x.id || 0), ...p.grands.map((x) => x.id || 0), 0); for (const x of Object.values(p.la)) if (!x.id) x.id = ++p.n; return p;
  }
  /* Les animaux que l'enfant a déjà rencontrés, et donc nommés (js/noms.js). Dans une ferme d'avant la version 13, tous ceux qui sont là sont déjà connus : on ne pose pas dix questions. */
  const VIENT = { lapin: 'lapins', oie: 'oies', chat: 'chat', chevre: 'chevre', poney: 'poney' };
  function rencontrer(f, id) { if (!f.connus.includes(id)) f.connus.push(id); }
  const verifierConnus = (f, recompenses) => (Array.isArray(f.connus) ? [...new Set(textes(f.connus).filter((id) => Object.hasOwn(NOMS_PROPOSES, id)))]
    : Object.keys(NOMS_PROPOSES).filter((id) => (id === 'chien' ? verifierChien(f.chien).robe : !VIENT[id] || (id !== 'chat' && recompenses.includes(VIENT[id])))));
  /* Le chat : pelage choisi à son arrivée ; avec : il se promène dans la ferme. */
  const nouveauChat = () => ({ robe: null, avec: true }), PELAGES = ['roux', 'gris', 'noir', 'brun'];
  const verifierChat = (q) => (q && PELAGES.includes(q.robe) ? { robe: q.robe, avec: q.avec !== false } : nouveauChat());

  /* --- La cour de la grange (js/cour.js) ---
     n : numéro de l'exercice ; m : tracteur [x, y, cap] ; h : hauteur de la fourche ; b : la botte à ranger [x, y, cap, hauteur] ; charge : elle est sur la fourche ; rangees : les bottes posées sur les trois estrades, ou null. */
  const nouvelleCour = (n = 0) => { const e = F.nouvelle(n); return ecrireCour(e); };
  const quatre = (b) => (b ? [b.x, b.y, b.a, b.z].map((v) => Math.round(v * 1000) / 1000) : null), enBotte = (q) => q && { x: q[0], y: q[1], a: q[2], z: q[3] };
  const ecrireCour = (e) => ({ n: e.n, m: [e.m.x, e.m.y, e.m.a], h: e.h, b: quatre(e.b), charge: e.charge, rangees: e.rangees.map(quatre) });
  function garderCour(f, e) { f.cour = ecrireCour(e); }
  /* L'engin repart toujours à l'arrêt. */
  function lireCour(f) { const c = f.cour, e = F.nouvelle(c.n); Object.assign(e.m, { x: c.m[0], y: c.m[1], a: c.m[2], b: c.m[2] }); e.h = c.h; e.b = enBotte(c.b); e.charge = c.charge; e.rangees = c.rangees.map(enBotte); return e; }
  function finirCour(f, e) { garderCour(f, e); gagner(f, 'cour'); compter(f, 'cour'); }

  /* --- Les tuyaux du jardin et l'enclos (js/construire.js), et la remorque (js/remorque.js) : le travail fini donne un panier, une seule fois --- */
  function finirConstruction(f, id, gain = 1) { if (f[id].fini) return false; f[id].fini = true; gagner(f, id, gain); compter(f, id); return true; }
  /* Le chien : robe choisie, leçons apprises (0 à 3), n : partie, t : moutons laissés en route [x, y, rentré], avec : il se promène dans la ferme. */
  const nouveauChien = () => ({ robe: null, lecon: 0, n: 0, fini: false, t: null, avec: true });
  function verifierChien(q) {
    const e = nouveauChien(); if (!q || !['noir', 'brun', 'fauve'].includes(q.robe)) return e;
    Object.assign(e, { robe: q.robe, lecon: entier(q.lecon, 3), n: entier(q.n, 1e6), fini: q.fini === true, avec: q.avec !== false });
    if (Array.isArray(q.t) && q.t.length === (e.n ? 3 : 1) && q.t.every((m) => Array.isArray(m) && m.length === 3 && m.every(Number.isFinite) && Math.abs(m[0]) < 12 && m[1] >= 0 && m[1] < 12)) e.t = q.t.map(([x, y, d]) => [x, y, d ? 1 : 0]); return e;
  }
  /* Les jeux de la maison (js/jeux.js, js/maison.js) : nombre de parties finies, un panier à chacune. */
  const JEUX = ['memoire', 'puzzle', 'mots', 'ligne'], nouveauxJeux = (j) => Object.fromEntries(JEUX.map((id) => [id, entier(j && j[id], 1e6)]));
  function finirJeu(f, id) { f.jeux[id] += 1; f.recoltes += 1; f.ateliers += 1; compter(f, id); return 1; }
  function nouvelleConstruction(f, id) { f[id] = id === 'tuyaux' ? R.nouvelleEau(f[id].n + 1) : id === 'remorque' ? R.nouvelleRemorque(f[id].n + 1) : id === 'enquetes' ? { n: f.enquetes.n + 1, vus: [], fini: false } : id === 'chien' ? { ...f.chien, n: f.chien.n + 1, fini: false, t: null } : R.nouvelEnclos(f[id].n + 1); }

  /* --- La météo --- Le temps suit toujours le même ordre dans une saison : la prévision ne change pas quand on recharge la page. */
  const CIELS = { printemps: ['soleil', 'pluie', 'soleil', 'vent', 'soleil', 'brouillard'], ete: ['soleil', 'vent', 'soleil', 'pluie'], automne: ['soleil', 'vent', 'brouillard', 'pluie'], hiver: ['neige', 'gel', 'soleil', 'brouillard'] };
  const temps = (f, plus = 0) => { const L = CIELS[f.saison]; return f.meteo.calme ? 'soleil' : L[(f.meteo.n + plus + L.length) % L.length]; };
  /* La pluie arrose une fois chaque bac qui a soif. Rend le nombre de bacs arrosés. */
  function changerTemps(f) {
    f.meteo.n += 1; if (temps(f) !== 'pluie') return 0; let n = 0;
    for (const b of f.potager.bacs) if (b.plante && !estMur(b) && !b.herbes.some(Boolean)) { b.stade += 1; n++; if (b.stade === 2 && !estMur(b)) b.herbes = b.herbes.map(() => true); }
    return n;
  }

  /* --- Missions : facultatives, sans temps limite, une seule récompense --- */
  const nouvellesMissions = () => ({ actives: [], faites: [], base: {} });
  function accepter(f, id) { const m = f.missions; if (m.actives.includes(id) || m.faites.includes(id)) return false; m.actives.push(id); m.base[id] = { ...f.faits }; return true; }
  function renoncer(f, id) { const m = f.missions; m.actives = m.actives.filter((x) => x !== id); delete m.base[id]; }
  /* besoin : ce que la commande retire de la réserve. */
  function finirMission(f, id, besoin = {}) {
    const m = f.missions; if (!m.actives.includes(id) || !retirer(f, besoin)) return false;
    renoncer(f, id); m.faites.push(id); f.recoltes += 1; compter(f, 'missions');
    return true;
  }
  /* Combien de fois ce travail a été fait depuis que la mission est acceptée. */
  const depuis = (f, id, cle) => (f.faits[cle] || 0) - (((f.missions.base[id] || {})[cle]) || 0);

  /* --- Les choix de l'enfant, un par atelier : l'effet reste visible ---
     repas : grain des poules ; paille : où la dernière récolte est rangée ; echarpe : couleur de la laine ; sortie : où est la vache quand elle se repose. */
  const CHOIX = { repas: ['ble', 'mais'], paille: ['poulailler', 'etable'], echarpe: ['rouge', 'bleu', 'jaune'], sortie: ['etable', 'pre'] };
  function choisir(f, quoi, id) { if (CHOIX[quoi] && CHOIX[quoi].includes(id)) f.choix[quoi] = id; }
  const verifierChoix = (c) => Object.fromEntries(Object.entries(CHOIX).map(([k, l]) => [k, c && l.includes(c[k]) ? c[k] : null]));
  const EN_PLUS = 2;      // légumes de plus quand la terre a reçu du compost
  function nourrirTerre(f, i) { const b = f.potager.bacs[i]; if (!b.plante || b.compost || !retirer(f, { compost: 1 })) return false; b.compost = true; return true; }

  const solder = (f, lieu) => { delete f.dues[lieu]; };
  /* Prépare la visite suivante quand l'animal a de nouveau besoin de soins. Les moutons ne sont tondus qu'une fois par saison. */
  function reveiller(f, id, libre = false) {      // libre : un lieu où l'on peut recommencer tout de suite
    if (LIEUX.includes(id)) { if (f.lieux[id].fini && (libre || !attente(f, id))) f.lieux[id] = nouveauLieu(); return f.lieux[id]; }
    if (!f[id].fini || attente(f, id)) return f[id];
    if (id === 'poulailler') f.poulailler = nouveauPoulailler();
    if (id === 'etable') f.etable = nouvelleEtable();
    if (id === 'pre') f.pre = { ...nouveauPre(), laine: f.pre.laine, tondus: f.pre.tondus, ramasses: f.pre.ramasses };
    return f[id];
  }

  /* crottes : encore par terre ; oeufs : encore dans les nids ; eau : 0 sale, 1 vidée, 2 propre ; fini : la découverte a été rangée. */
  const nouveauPoulailler = () => ({ crottes: Array(3).fill(true), grain: 0, oeufs: Array(6).fill(true), couveuse: true, eau: 0, paille: Array(3).fill(false), fini: false, quand: 0 });
  /* Bac : pret = terre ratissée ; herbes = mauvaises herbes encore là ; plante semée ou null, stade = nombre d'arrosages, reste = plants encore à cueillir. */
  const PLANTS = { carotte: [8, 3], salade: [8, 3], tomate: [6, 4], citrouille: [3, 4], mais: [8, 3], radis: [8, 3], fraise: [6, 4], pois: [6, 4], tournesol: [6, 3] };   // nombre de plants, stade mûr
  const HERBES = 3;
  const bac = (plante = null, stade = 0, pret = false) => ({ plante, stade, compost: false, pret: pret || Boolean(plante), herbes: Array(HERBES).fill(plante ? stade === 2 : !pret), reste: plante ? Array(PLANTS[plante][0]).fill(true) : [] });
  const estMur = (b) => Boolean(b.plante) && b.stade >= PLANTS[b.plante][1];
  /* Un légume est posé dans sa cagette. Le dernier vide le bac et donne le panier, d'un seul coup. Rend vrai si le bac est fini. */
  function ranger(f, i, n) {
    const b = f.potager.bacs[i];
    if (!estMur(b) || !b.reste[n]) return false;
    b.reste[n] = false; recolter(f, { [b.plante]: 1 });
    if (b.reste.some(Boolean)) return false;
    f.potager.bacs[i] = bac(); if (b.compost) recolter(f, { [b.plante]: EN_PLUS }); compter(f, 'potager'); compter(f, 'recolter-' + b.plante); gagner(f, 'potager');
    return true;
  }
  const nouveauPotager = () => ({ bacs: [bac('salade', 3), bac('carotte', 2), bac(), bac('tomate', 3), bac('citrouille', 1), bac()] });
  /* Parcelle : culture en place ou à semer ; etape = travail à faire (attendre : rien avant une autre saison) ;
     stade = image du champ quand on attend ou qu'on arrose ; fait = cases déjà travaillées, en hexadécimal ('' : aucune) ; bottes encore dans le champ ; ou = place de l'engin [x, y, cap] quand on a quitté le champ. */
  const ETAPES = ['labourer', 'semer', 'arroser', 'moissonner', 'ramasser', 'attendre'], CULTURES = ['ble', 'mais'], STADES = ['chaume', 'seme', 'pousse', 'vert', 'mais-pousse', 'mais-vert'], CASES = [48, 32], BOTTES = 4;
  const parcelle = (culture, etape, stade = etape === 'arroser' ? 'seme' : 'chaume') => ({ culture, etape, stade, fait: '', bottes: Array(BOTTES).fill(etape === 'ramasser'), ou: null });
  const nouveauxChamps = () => ({ active: 0, parcelles: [parcelle('mais', 'labourer'), parcelle('mais', 'semer'), parcelle('ble', 'attendre', 'vert')] });
  function plier(cases) {
    let s = '';
    for (let i = 0; i < cases.length; i += 4) s += (cases[i] * 8 + cases[i + 1] * 4 + cases[i + 2] * 2 + cases[i + 3]).toString(16);
    return s;
  }
  function deplier(s, n = CASES[0] * CASES[1]) {
    const cases = new Uint8Array(n);
    if (faitValable(s, n)) for (let i = 0; i < s.length; i++) { const v = parseInt(s[i], 16); for (let k = 0; k < 4; k++) cases[i * 4 + k] = (v >> (3 - k)) & 1; }
    return cases;
  }
  const faitValable = (s, n = CASES[0] * CASES[1]) => typeof s === 'string' && s.length === n / 4 && /^[0-9a-f]+$/.test(s);
  /* Étable : crottes encore par terre, litiere = coins remis en paille propre, seau posé sous la vache, foin = brassées, eau versée, lait = 0 à 8 jets, verse = seau vidé dans le bidon, boue = cases brossées, propre = tout est brossé.
     Pré : laine = cases tondues de chaque mouton, tondus, ramasses = toisons dans le panier, auge remplie, grain = poignées pour les canards. */
  const FROTTE = [16, 12], MOUTONS = 3, fraction = FROTTE[0] * FROTTE[1];
  const nouvelleEtable = () => ({ crottes: Array(3).fill(true), litiere: Array(3).fill(false), foin: 0, eau: false, seau: false, lait: 0, verse: false, boue: '', propre: false, fini: false, quand: 0 });
  const nouveauPre = () => ({ laine: Array(MOUTONS).fill(''), tondus: Array(MOUTONS).fill(false), ramasses: Array(MOUTONS).fill(false), auge: false, grain: 0, fini: false, quand: 0 });
  /* Hiver : boue = cases nettoyées de chaque engin, propres, sachets remplis ; finis = découvertes rangées. */
  const ENGINS = 2, GRAINES = ['tomate', 'mais', 'carotte', 'citrouille', 'salade'];
  const nouvelHiver = () => ({ boue: Array(ENGINS).fill(''), propres: Array(ENGINS).fill(false), enginsFinis: false, sachets: Array(GRAINES.length).fill(false), grainesFinies: false });
  /* L'album : douze photos au plus. Une photo = le décor, les images posées dessus (place, taille, sens) et le cadre choisi ; on ne garde que des images du jeu ou des dessins faits par le jeu. */
  const PHOTOS = 12, IMAGE = /^images\/[\w/@.-]{1,90}\.(?:webp|png|jpg)$/, DESSIN = /^data:image\/(?:webp|png);base64,[A-Za-z0-9+/=]{20,260000}$/;
  const LIEUX_PHOTO = ['ferme', 'poulailler', 'etable', 'pre', 'poney', 'chevre', 'lapins', 'oies', 'village'];
  function verifierPhoto(p) {
    const nombres = (l, n, max) => Array.isArray(l) && l.length === n && l.every((v) => Number.isFinite(v) && Math.abs(v) <= max);
    const neuve = (s) => (typeof s === 'string' ? s.replace(/^(images\/icones\/[del]-[\w-]+)\.png$/, '$1.webp') : s);      // ces icônes ont changé de format : les anciennes photos les retrouvent
    const image = (s) => typeof s === 'string' && (IMAGE.test(s) && !s.includes('..'));
    if (!p || !LIEUX_PHOTO.includes(p.lieu) || !SAISONS.includes(p.saison) || !image(p.fond) || !nombres(p.cadre, 3, 2) || p.cadre[2] < .1 || !Array.isArray(p.couches)) return null;
    const couches = p.couches.slice(0, 80).filter((c) => c && (image(c.s) || (typeof c.s === 'string' && DESSIN.test(c.s))) && nombres([c.x, c.y, c.l, c.k], 4, 9) && nombres(c.m, 4, 9)).map(({ s, x, y, l, k, m }) => ({ s: neuve(s), x, y, l, k, m }));
    return { lieu: p.lieu, saison: p.saison, temps: typeof p.temps === 'string' && /^[a-z]{1,12}$/.test(p.temps) ? p.temps : 'soleil', cadre: p.cadre, fond: p.fond, couches, ...(p.souvenir === true ? { souvenir: true } : {}) };
  }
  /* L'aménagement : la couleur de la grange et les objets posés sur l'herbe (js/amenager.js), pied en fraction du décor. */
  const POSES = 24, GAGNES = ['fanions', 'arche', 'piquenique', 'charrette', 'tipi', 'balancoire', 'bassin', 'ecureuil', 'pigeonnier', 'fontaine', 'eolienne', 'kiosque', 'cabane', 'montgolfiere'];      // GAGNES : objets à gagner avec des paniers, puis à poser
  const OBJETS = ['pommier', 'sapin', 'buisson', 'fleurs', 'barriere', 'dalles', 'banc', 'puits', 'epouvantail', 'meule', 'lanterne', 'bain', ...GAGNES];
  const verifierAmenagement = (a) => ({ grange: a && ['rouge', 'bleu', 'vert', 'jaune'].includes(a.grange) ? a.grange : 'rouge', objets: a && Array.isArray(a.objets) ? a.objets.filter((o) => o && OBJETS.includes(o.id) && o.x >= 0 && o.x <= 1 && o.y >= .3 && o.y <= .85).slice(0, POSES).map(({ id, x, y, miroir }) => ({ id, x, y, miroir: miroir === true })) : [] });
  /* La livraison en cours (js/route.js) : destination, étape, caisses déjà chargées ou déchargées, place du tracteur [x, y, cap, cap de la remorque]. */
  const verifierRoute = (r) => (r && ['moulin', 'marche', 'etable'].includes(r.dest) && ['charger', 'conduire', 'decharger'].includes(r.phase) && Array.isArray(r.charges) && r.charges.length === 3 && Array.isArray(r.m) && r.m.length === 4 && r.m.every((v) => Number.isFinite(v) && Math.abs(v) < 40)
    ? { dest: r.dest, phase: r.phase, mode: r.mode === 'suivre' ? 'suivre' : 'conduire', charges: r.charges.map((c) => c === true), m: r.m.slice() } : null);
  /* Une série de découvertes par atelier et par saison. */
  const ATELIERS = ['poulailler', 'potager', 'champs', 'etable', 'pre', ...LIEUX, 'cour', 'tuyaux', 'enclos', 'remorque', 'chien', 'enquetes', 'meteo', 'village', 'tricot', 'paires', ...SAISONS];
  const sansDecouverte = () => Object.fromEntries(ATELIERS.map((a) => [a, { vues: [], tour: [] }]));

  function nouvelleFerme() {
    return { direct: true, avatar: 1, prenom: '', aide: 'apprenti', noms: { ...NOMS_PROPOSES }, connus: [], touches: [], saison: 'printemps', recoltes: 0, recompenses: [], payes: {}, poulailler: nouveauPoulailler(), potager: nouveauPotager(), champs: nouveauxChamps(), etable: nouvelleEtable(), pre: nouveauPre(), hiver: nouvelHiver(), decouvertes: sansDecouverte(), ateliers: 0, dues: {}, reserve: { ble: 3, paille: 3, lait: 2 }, faits: {}, lieux: Object.fromEntries(LIEUX.map((id) => [id, nouveauLieu()])), missions: nouvellesMissions(), cour: nouvelleCour(), tuyaux: R.nouvelleEau(), enclos: R.nouvelEnclos(), remorque: R.nouvelleRemorque(), chien: nouveauChien(), petits: sansPetits(), chat: nouveauChat(), enquetes: { n: 0, vus: [], fini: false }, jeux: nouveauxJeux(), meteo: { n: 0, calme: false }, album: [], souvenirs: [], amenagement: verifierAmenagement(null), route: null, projets: P.nouveaux(), choix: verifierChoix(null), modifiee: new Date().toISOString() };
  }

  /* Passe à la saison suivante. Rien ne se perd : un travail en retard attend, une plante qui n'a pas été arrosée pousse avec la pluie. */
  const suivante = (saison) => SAISONS[(SAISONS.indexOf(saison) + 1) % 4];
  function avancerParcelle(q, saison) {
    const mais = q.culture === 'mais', attend = q.etape === 'attendre';
    if (saison === 'printemps') {
      if (!mais && attend) return parcelle('ble', 'attendre', 'vert');
      if (!mais && (q.etape === 'labourer' || q.etape === 'semer')) return { ...q, culture: 'mais' };      // le blé se sème en automne
      if (mais && attend) return parcelle('mais', 'labourer');
    }
    if (saison === 'ete') {
      if (!mais && attend) return parcelle('ble', 'moissonner');
      if (mais && attend) return parcelle('mais', 'arroser', 'mais-pousse');
    }
    if (saison === 'automne') {
      if (mais && (q.etape === 'arroser' || (attend && q.stade !== 'chaume'))) return parcelle('mais', 'moissonner');
      if (mais && (q.etape === 'labourer' || q.etape === 'semer')) return { ...q, culture: 'ble' };
    }
    return q;
  }
  /* Travail fini : ce que devient la parcelle. */
  function apresTravail(q, saison) {
    const mais = q.culture === 'mais';
    if (q.etape === 'labourer') return parcelle(q.culture, 'semer');
    if (q.etape === 'semer') return mais ? parcelle('mais', 'arroser') : parcelle('ble', 'attendre', 'pousse');
    if (q.etape === 'arroser') return parcelle('mais', 'attendre', q.stade === 'mais-pousse' ? 'mais-vert' : 'mais-pousse');
    if (q.etape === 'moissonner' && !mais) return parcelle('ble', 'ramasser');
    if (q.etape === 'moissonner') return parcelle(saison === 'automne' ? 'ble' : 'mais', 'labourer');
    return parcelle('mais', saison === 'printemps' ? 'labourer' : 'attendre');      // paille rangée : le maïs suivra, au printemps
  }
  /* Le travail de la parcelle i est fini : étape suivante, gain et découverte ensemble. Un panier par champ terminé, deux avec la remorque quand on récolte. Rend le gain. */
  function finirTravail(f, i) {
    const q = f.champs.parcelles[i], recolte = q.etape === 'ramasser' || (q.etape === 'moissonner' && q.culture === 'mais');
    compter(f, q.etape); compter(f, `${q.etape}-${q.culture}`); if (q.etape === 'moissonner') recolter(f, { [q.culture]: 6 });
    const suite = f.champs.parcelles[i] = apresTravail(q, f.saison);
    return recolte || suite.etape === 'attendre' ? gagner(f, 'champs', recolte && a(f, 'remorque') ? 2 : 1) : 0;
  }
  /* Une botte est posée sur la remorque. Rend le gain quand c'est la dernière. */
  function chargerBotte(f, i, n) {
    const q = f.champs.parcelles[i];
    if (q.etape !== 'ramasser' || !q.bottes[n]) return 0;
    q.bottes[n] = false; recolter(f, { paille: 3 });      // une botte : trois portions de paille
    return q.bottes.some(Boolean) ? 0 : finirTravail(f, i);
  }
  /* La laine repousse pour l'automne et pour le printemps. En été, on finit la tonte commencée au printemps. */
  const preSuivant = (p, saison) => (saison !== 'ete' ? nouveauPre() : p.fini ? { ...nouveauPre(), laine: p.laine, tondus: p.tondus, ramasses: p.ramasses } : p);
  function changerSaison(f) {
    f.saison = suivante(f.saison);
    f.champs.parcelles = f.champs.parcelles.map((q) => avancerParcelle(q, f.saison));
    f.champs.active = Math.max(0, f.champs.parcelles.findIndex((q) => q.etape !== 'attendre'));
    f.meteo.n = 0; f.pre = preSuivant(f.pre, f.saison);
    if (f.etable.fini) f.etable = nouvelleEtable();
    if (f.poulailler.fini) f.poulailler = nouveauPoulailler();
    grandir(f);
    for (const id of ['poney', 'chevre', 'lapins', 'oies', 'chat', 'niche', 'rucher', 'serre']) if (f.lieux[id].fini) f.lieux[id] = nouveauLieu();
    f.lieux.verger = nouveauLieu();      // au verger, chaque saison a son travail
    if (f.saison === 'hiver') f.hiver = nouvelHiver();
    return f;
  }

  const entier = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
  const liste = (v, n, defaut) => Array.from({ length: n }, (_, i) => (Array.isArray(v) && typeof v[i] === 'boolean' ? v[i] : defaut));
  const textes = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string'))] : []);

  /* Une partie commencée avant la version 8 n'avait ni fumier ni paille à changer : ces travaux sont comptés comme faits. */
  const suivi = (p) => ({ fini: p.fini === true, quand: Number.isInteger(p.quand) && p.quand >= 0 ? p.quand : -REPOS });

  function verifierPoulailler(p) {
    if (!p || typeof p !== 'object') return nouveauPoulailler();
    return { ...suivi(p), crottes: liste(p.crottes, 3, false), grain: entier(p.grain, 3), oeufs: liste(p.oeufs, 6, true), couveuse: p.couveuse !== false, eau: entier(p.eau, 2), paille: liste(p.paille, 3, false) };
  }

  function verifierPotager(p) {
    if (!p || !Array.isArray(p.bacs)) return nouveauPotager();
    return { bacs: Array.from({ length: 6 }, (_, i) => {
      const b = p.bacs[i];
      if (!b || !Object.hasOwn(PLANTS, b.plante)) return b && typeof b.pret === 'boolean' ? { ...bac(null, 0, b.pret), herbes: b.pret ? Array(HERBES).fill(false) : liste(b.herbes, HERBES, true) } : bac();
      const [n, mur] = PLANTS[b.plante], reste = liste(b.reste, n, true);
      return reste.some(Boolean) ? { plante: b.plante, stade: entier(b.stade, mur), compost: b.compost === true, pret: true, herbes: liste(b.herbes, HERBES, false), reste } : bac();
    }) };
  }

  function verifierChamps(c) {
    const neuf = nouveauxChamps();
    if (!c || !Array.isArray(c.parcelles)) return neuf;
    return { active: entier(c.active, neuf.parcelles.length - 1), parcelles: neuf.parcelles.map((defaut, i) => {
      const q = c.parcelles[i];
      if (!q || !ETAPES.includes(q.etape)) return defaut;
      const bottes = liste(q.bottes, BOTTES, false);
      /* Avant la version 6, il n'y avait que du blé, en été : un champ à labourer ou à semer recevra du maïs. */
      const culture = CULTURES.includes(q.culture) ? q.culture : q.etape === 'moissonner' || q.etape === 'ramasser' ? 'ble' : 'mais';
      if (q.etape === 'ramasser') return bottes.some(Boolean) ? { ...parcelle('ble', 'ramasser'), bottes } : parcelle('mais', 'attendre');
      const ou = Array.isArray(q.ou) && q.ou.length === 3 && q.ou.every((v) => Number.isFinite(v) && Math.abs(v) < 30) ? q.ou : null;
      return { ...parcelle(culture, q.etape, STADES.includes(q.stade) ? q.stade : undefined), fait: faitValable(q.fait) ? q.fait : '', ou };
    }) };
  }

  const frotte = (s) => (faitValable(s, fraction) ? s : '');
  function verifierEtable(p) {
    if (!p || typeof p !== 'object') return nouvelleEtable();
    const lait = entier(p.lait, 8);
    return { ...suivi(p), crottes: liste(p.crottes, 3, false), litiere: liste(p.litiere, 3, true), foin: entier(p.foin, 3), eau: p.eau === true, seau: p.seau === true || lait > 0, lait, verse: p.verse === true && lait === 8, boue: frotte(p.boue), propre: p.propre === true };
  }
  function verifierPre(p) {
    if (!p || typeof p !== 'object') return nouveauPre();
    return { laine: Array.from({ length: MOUTONS }, (_, i) => frotte(Array.isArray(p.laine) ? p.laine[i] : '')), tondus: liste(p.tondus, MOUTONS, false), ramasses: liste(p.ramasses, MOUTONS, false).map((v, i) => (Array.isArray(p.ramasses) ? v : Array.isArray(p.tondus) && p.tondus[i] === true)), auge: Array.isArray(p.ramasses) ? p.auge === true : true, grain: entier(p.grain, 5), ...suivi(p) };
  }

  function verifierHiver(p) {
    if (!p || typeof p !== 'object') return nouvelHiver();
    return { boue: Array.from({ length: ENGINS }, (_, i) => frotte(Array.isArray(p.boue) ? p.boue[i] : '')), propres: liste(p.propres, ENGINS, false), enginsFinis: p.enginsFinis === true, sachets: liste(p.sachets, GRAINES.length, false), grainesFinies: p.grainesFinies === true };
  }

  const compteurs = (v, max, permis) => Object.fromEntries(Object.entries(v && typeof v === 'object' && !Array.isArray(v) ? v : {}).filter(([k, n]) => /^[a-z0-9-]{1,40}$/.test(k) && (!permis || permis.includes(k)) && Number.isInteger(n) && n > 0).slice(0, 200).map(([k, n]) => [k, Math.min(max, n)]));
  const chaines = (v, forme) => Object.fromEntries(Object.entries(v && typeof v === 'object' && !Array.isArray(v) ? v : {}).filter(([k, s]) => /^[a-z0-9-]{1,40}$/.test(k) && typeof s === 'string' && s.length <= 512 && forme.test(s)));
  function verifierLieu(p) {
    if (!p || typeof p !== 'object') return nouveauLieu();
    return { e: chaines(p.e, /^[01]*$/), f: chaines(p.f, /^[0-9a-f]*$/), choix: typeof p.choix === 'string' && /^[a-z0-9-]{1,40}$/.test(p.choix) ? p.choix : null, pris: compteurs(p.pris, PLEIN, PRODUITS), vrai: p.vrai !== false, ...suivi(p) };
  }
  function verifierCour(c) {
    const nombres = (l, n) => Array.isArray(l) && l.length === n && l.every((v) => Number.isFinite(v) && Math.abs(v) < 40);
    if (!c || typeof c !== 'object' || !nombres(c.m, 3) || !nombres(c.b, 4)) return nouvelleCour();
    return { n: entier(c.n, 1e6), m: c.m, h: Number.isFinite(c.h) ? Math.min(1, Math.max(0, c.h)) : 0, b: c.b, charge: c.charge === true, rangees: Array.from({ length: 3 }, (_, i) => (Array.isArray(c.rangees) && nombres(c.rangees[i], 4) ? c.rangees[i] : null)) };
  }
  function verifierEau(q) {
    const e = R.nouvelleEau(entier(q && q.n, 1e6)); if (!q || typeof q.pieces !== 'object' || !q.pieces) return e;
    for (const [k, v] of Object.entries(q.pieces)) { const m = /^(\d),(\d)$/.exec(k); if (m && v && ['droit', 'coude', 'te'].includes(v.p) && R.poser(e, v.p, +m[1], +m[2])) e.pieces[k].t = entier(v.t, 3); }
    e.fini = q.fini === true; return e;
  }
  function verifierRemorque(q) {
    const e = R.nouvelleRemorque(entier(q && q.n, 1e6)); if (!q || typeof q.p !== 'object' || !q.p) return e;
    for (const id of R.aCharger(e)) { const a = q.p[id]; if (Array.isArray(a) && a.length === 3 && a.every(Number.isInteger)) R.charger(e, id, a); }
    e.fini = q.fini === true && Boolean(R.verifierCharge(e).ok); return e;
  }
  function verifierEnclos(q) {
    const e = R.nouvelEnclos(entier(q && q.n, 1e6)); if (!q || !Array.isArray(q.b)) return e;
    if (typeof q.portail === 'string') R.cloturer(e, q.portail, true);
    for (const t of q.b) if (typeof t === 'string') R.cloturer(e, t);
    e.fini = q.fini === true; return e;
  }
  function verifierMissions(m) {
    if (!m || typeof m !== 'object') return nouvellesMissions();
    const faites = textes(m.faites), actives = textes(m.actives).filter((id) => !faites.includes(id));
    return { actives, faites, base: Object.fromEntries(actives.map((id) => [id, compteurs(m.base && m.base[id], 1e6)])) };
  }

  /* Avant la version 9, quitter juste après avoir pris le dernier légume ou la dernière botte laissait un bac ou un champ vide sans panier.
     Le travail était fait : on donne ce qui manquait, avec sa découverte. */
  function rattraper(f, brut) {
    if (brut && !brut.lieux) recolter(f, { ble: 3, paille: 3, lait: 2 });      // partie d'avant la version 10 : de quoi essayer les nouveaux lieux
    if (brut && !brut.direct) {      // avant la version 12, un travail commencé ne donnait rien avant d'être fini : on range ce qui était déjà ramassé
      const { poulailler: p, etable: e, pre: m } = f, fois = (l, v) => l.filter((x) => x === v).length;
      if (!p.fini) recolter(f, { oeufs: fois(p.oeufs, false) });
      if (!e.fini) { if (e.verse) ramasser(f, 'lait'); if (!e.crottes.some(Boolean)) ramasser(f, 'fumier'); }
      if (!m.fini) recolter(f, { laine: fois(m.ramasses, true) });
      for (const b of f.potager.bacs) if (estMur(b)) recolter(f, { [b.plante]: fois(b.reste, false) });
    }
    const vides = (l, n) => Array.isArray(l) && l.length === n && l.every((v) => v === false);
    for (const b of (brut.potager && Array.isArray(brut.potager.bacs) && brut.potager.bacs) || []) if (b && Object.hasOwn(PLANTS, b.plante) && b.stade === PLANTS[b.plante][1] && vides(b.reste, PLANTS[b.plante][0])) gagner(f, 'potager');
    for (const q of (brut.champs && Array.isArray(brut.champs.parcelles) && brut.champs.parcelles) || []) if (q && q.etape === 'ramasser' && vides(q.bottes, BOTTES)) gagner(f, 'champs', a(f, 'remorque') ? 2 : 1);
    return f;
  }

  /* Rend toujours une ferme utilisable, même si des champs manquent ou sont faux. */
  function verifierFerme(f) {
    if (!f || typeof f !== 'object') return null;
    const acquis = [...new Set(textes(f.recompenses))].filter((id) => Object.hasOwn(COUTS, id)), payes = verifierPayes(f.payes, acquis);
    /* Jamais de dette : si les surprises prises ont coûté plus que les paniers comptés, on repart de zéro. Sans cela, les paniers suivants rembourseraient la dette et le compteur resterait à 0. */
    const projets = P.verifier(f.projets, { route: verifierRoute, album: verifierAlbum });
    const noms = {}, recoltes = Math.max(Number.isInteger(f.recoltes) && f.recoltes >= 0 ? f.recoltes : 0, Object.values(payes).reduce((n, v) => n + v, 0) + village({ projets })), dues = {};
    for (const lieu of ['potager', 'champs']) if (f.dues && [1, 2].includes(f.dues[lieu])) dues[lieu] = f.dues[lieu];
    for (const lieu of [...LIEUX, 'cour', 'tuyaux', 'enclos', 'remorque', 'chien', 'enquetes', 'village', 'tricot', 'paires']) if (f.dues && Object.hasOwn(f.dues, lieu) && [0, 1, 2].includes(f.dues[lieu])) dues[lieu] = f.dues[lieu];
    for (const [id, propose] of Object.entries(NOMS_PROPOSES)) noms[id] = texte(f.noms && f.noms[id]) || propose;
    const f2 = rattraper({
      direct: true,
      avatar: [1, 2, 3, 4].includes(f.avatar) ? f.avatar : 1,
      prenom: texte(f.prenom),
      aide: ['apprenti', 'fermier', 'expert'].includes(f.aide) ? f.aide : 'apprenti',
      noms, connus: verifierConnus(f, textes(f.recompenses)), touches: [...new Set(textes(f.touches))].filter((id) => /^[a-z0-9-]{1,40}$/.test(id)).slice(0, 40),
      saison: SAISONS.includes(f.saison) ? f.saison : 'ete',
      recoltes, ateliers: Number.isInteger(f.ateliers) && f.ateliers >= 0 ? f.ateliers : recoltes, dues,
      recompenses: acquis, payes,
      poulailler: verifierPoulailler(f.poulailler), potager: verifierPotager(f.potager), champs: verifierChamps(f.champs), etable: verifierEtable(f.etable), pre: verifierPre(f.pre), hiver: verifierHiver(f.hiver),
      reserve: compteurs(f.reserve, PLEIN, PRODUITS), faits: compteurs(f.faits, 1e6), lieux: Object.fromEntries(LIEUX.map((id) => [id, verifierLieu(f.lieux && f.lieux[id])])), missions: verifierMissions(f.missions), cour: verifierCour(f.cour), tuyaux: verifierEau(f.tuyaux), enclos: verifierEnclos(f.enclos), remorque: verifierRemorque(f.remorque), chien: verifierChien(f.chien), petits: verifierPetits(f.petits), chat: verifierChat(f.chat), enquetes: { n: entier(f.enquetes && f.enquetes.n, 1e6), vus: f.enquetes && Array.isArray(f.enquetes.vus) ? [...new Set(f.enquetes.vus.filter((v) => typeof v === 'string' && v.length < 9))].slice(0, 6) : [], fini: Boolean(f.enquetes && f.enquetes.fini === true) }, jeux: nouveauxJeux(f.jeux), meteo: { n: entier(f.meteo && f.meteo.n, 1e6), calme: Boolean(f.meteo && f.meteo.calme === true) }, choix: verifierChoix(f.choix),
      amenagement: verifierAmenagement(f.amenagement), route: verifierRoute(f.route), projets, album: Array.isArray(f.album) ? f.album.map(verifierPhoto).filter(Boolean).slice(0, PHOTOS) : [], souvenirs: [...new Set(textes(f.souvenirs))].filter((s) => /^[a-z]{1,12}$/.test(s)).slice(0, 40),
      decouvertes: Object.fromEntries(ATELIERS.map((a) => {
        const d = (f.decouvertes && f.decouvertes[a]) || {};
        return [a, { vues: textes(d.vues), tour: textes(d.tour) }];
      })),
      modifiee: Number.isNaN(Date.parse(f.modifiee)) ? new Date().toISOString() : f.modifiee,
    }, f);
    /* En version 14, la fête comptait aussi les bonnets abandonnés : une fête déjà vue le reste, sans rien à rattraper. */
    projets.fete = Math.min(projets.fete, P.realisations(f2)); return f2;
  }

  /* Texte JSON -> état du jeu. Lève une erreur si ce n'est pas une sauvegarde du jeu. */
  function lire(json) {
    const d = JSON.parse(json);
    if (!d || typeof d !== 'object' || !Number.isInteger(d.version) || !Array.isArray(d.fermes)) throw new Error('format');
    if (d.version > VERSION) throw new Error('version');
    const etat = vide();
    for (let i = 0; i < PLACES; i++) etat.fermes[i] = verifierFerme(d.fermes[i]);
    /* Trois enquêtes de plus en version 15 : chacun garde la sienne, et le même tour. */
    if (d.version < 15) for (const f of etat.fermes) if (f) f.enquetes.n = Math.floor(f.enquetes.n / 13) * 16 + f.enquetes.n % 13;
    if (Number.isInteger(d.active) && etat.fermes[d.active]) etat.active = d.active;
    return etat;
  }

  const ecrire = (etat) => JSON.stringify({ ...etat, version: VERSION });

  /* La partie gardée ici vient-elle d'une version du jeu plus récente que celle-ci ? Alors on n'y touche pas : elle reviendra avec le bon jeu. */
  function plusRecente(stock) { try { const t = stock.getItem(CLE), n = t && JSON.parse(t).version; return Number.isInteger(n) && n > VERSION; } catch { return false; } }

  /* Une sauvegarde illisible est mise de côté, jamais écrasée sans copie. */
  function charger(stock) {
    let brut = null;
    try {
      brut = stock.getItem(CLE);
      return brut ? lire(brut) : vide();
    } catch (e) {
      try { if (brut && e.message !== 'version') stock.setItem(CLE_ABIMEE, brut); } catch (_) { /* stockage refusé */ }
      return vide();
    }
  }

  function enregistrer(stock, etat) {
    if (plusRecente(stock)) return false;
    try { stock.setItem(CLE, ecrire(etat)); return true; } catch (e) { return false; }
  }

  const api = { ESPECES, PELAGES, accueillir, rencontrer, attentePetit, attendrePetit, ramasser, POSES, OBJETS, GAGNES, PHOTOS, IMAGE, DESSIN, LIEUX_PHOTO, CLE, CLE_ABIMEE, VERSION, PLACES, LONGUEUR_NOM, NOMS_PROPOSES, texte, vide, nouvelleFerme, nouveauPoulailler, nouveauPotager, nouveauxChamps, nouvelleEtable, nouveauPre, nouvelHiver, REPOS, attente, finirAtelier, gagner, solder, ranger, estMur, finirTravail, chargerBotte, reveiller, PRODUITS, LIEUX, PLEIN, stock, assez, recolter, retirer, compter, nouvelleCour: (f, n) => { f.cour = nouvelleCour(n); }, temps, changerTemps, garderCour, lireCour, finirConstruction, nouvelleConstruction, finirJeu, finirCour, nouveauLieu, commencer, abandonner, finirLieu, accepter, renoncer, finirMission, depuis, commander, servir, finirCommande, renoncerCommande, remplacerCommande, SEMIS, plusRecente, placer, retirerElement, acheterVillage, commencerBonnet, abandonnerBonnet, finirBonnet, garderBonnet, porter, finirPaire, garderPaire, verifierVue, verifierPaire, rend, choisir, nourrirTerre, EN_PLUS, HERBES, COUTS, a, paniers, obtenir, SAISONS, suivante, changerSaison, apresTravail, GRAINES, PLANTS, ETAPES, CASES, FROTTE, plier, deplier, lire, ecrire, charger, enregistrer };
  racine.Sauvegarde = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
