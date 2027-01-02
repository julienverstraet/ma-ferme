'use strict';
/* « Mes projets » : ce qui se prépare se prépare vraiment, rien ne se paie ni ne se gagne deux fois, et rien ne se perd à la relecture. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const P = require('../js/projets.js'), S = require('../js/sauvegarde.js');
const relire = (f) => S.lire(S.ecrire({ ...S.vide(), active: 0, fermes: [f, null, null] })).fermes[0];
const IDS = Object.keys(P.IDEES), avec = (reserve = {}, plus = {}) => Object.assign(S.nouvelleFerme(), { reserve }, plus);
/* Mène une commande jusqu'à l'étal, sans la servir. */
const installer = (f, id, niveau = 0) => { assert.ok(S.commander(f, id, niveau)); const c = f.projets.village.cours; c.plan = P.plansBons(id, niveau)[0].slice(); c.etape = 'installer'; c.monte = true; const n = c.poses.length, essai = (i, p) => { if (i === n) { c.poses = p.slice(); return !P.jugerPoses(c); } return [0, 1, 2, 3].some((x) => !p.includes(x) && essai(i + 1, [...p, x])); }; assert.ok(essai(0, [])); return c; };
/* Mène un bonnet jusqu'au dernier geste. */
const tricoter = (f, plus = {}) => { assert.ok(S.commencerBonnet(f, { forme: 'rond', regle: 'refleter', laine: 'vraie', ...plus })); const c = f.projets.bonnet.cours; c.bandes = c.regle === 'inventer' ? ['rouge', 'bleu'] : P.motif(c.regle, c.motif).bandes.slice(); c.etape = 'finir'; return c; };

test('les recettes sont celles des ateliers', () => {
  const lieux = fs.readFileSync(path.join(__dirname, '../js/lieux.js'), 'utf8');
  for (const [k, r] of Object.entries(P.RECETTES)) { const l = lieux.match(new RegExp(`id: '${k}', nom: [^\\n]*?gain: \\{ ${k}: (\\d+) \\}`)); assert.ok(l, k); assert.equal(Number(l[1]), r.gain, k); if (r.besoin) assert.ok(l[0].includes(`besoin: { ${Object.entries(r.besoin).map(([a, n]) => `${a}: ${n}`).join(', ')} }`), k); }
});
test('D02 : trois laits ne font pas à la fois le beurre et le fromage, cinq oui', () => {
  const f = avec({ lait: 3 }, { saison: 'hiver' }); f.etable.verse = true; assert.equal(P.chemin(f, { beurre: 1, fromage: 1 }).etat, 'tard');
  f.reserve.lait = 5; const c = P.chemin(f, { beurre: 1, fromage: 1 }); assert.equal(c.etat, 'preparer'); assert.deepEqual(c.pas.map((p) => p.produit).sort(), ['beurre', 'fromage']);
  f.reserve = { beurre: 1, fromage: 1 }; assert.equal(P.chemin(f, { beurre: 1, fromage: 1 }).etat, 'pret');
});
test('E01 : trois blés donnent deux pains, il reste une farine et deux paniers sont gagnés', () => {
  let f = avec({ ble: 3 }); const avant = f.recoltes; S.commander(f, 'boulangerie'); f = relire(f); let p = P.prochain(f, { pain: 2 }); assert.equal(p.pas1.lieu, 'moulin');
  S.commencer(f, 'moulin', 'farine', { ble: 3 }); f = relire(f); assert.ok(P.prochain(f, { pain: 2 }).pas1.encours); S.finirLieu(f, 'moulin', { gain: { farine: 3 }, cle: 'moudre' }); f = relire(f);
  p = P.prochain(f, { pain: 2 }); assert.equal(p.pas1.lieu, 'cuisine'); S.commencer(f, 'cuisine', 'pain', { farine: 2 }); f = relire(f); S.finirLieu(f, 'cuisine', { gain: { pain: 2 }, cle: 'pain' }); f = relire(f);
  f.projets.village.cours = null; const c = installer(f, 'boulangerie'); assert.ok(S.servir(f, c.no)); assert.deepEqual(f.reserve, { farine: 1 }); assert.equal(f.recoltes, avant + 2);
});
test('E02 : s’il manque un seul produit, rien ne sort de la réserve', () => {
  const f = avec({ pain: 1 }), c = installer(f, 'boulangerie'), poses = c.poses.slice(); assert.equal(S.servir(f, c.no), false); assert.deepEqual(f.reserve, { pain: 1 }); assert.deepEqual(P.manquants(f, { pain: 2 }), { pain: 1 }); assert.deepEqual(c.poses, poses); assert.equal(c.etape, 'installer');
  f.reserve.pain = 2; assert.equal(S.servir(f, c.no), true); assert.equal(S.servir(f, c.no), false); assert.deepEqual(f.reserve, {}); assert.equal(f.projets.village.faits, 1); assert.equal(f.faits.village, 1);
  const g = relire(f); assert.equal(S.servir(g, c.no), false); assert.ok(S.finirCommande(g, c.no)); assert.equal(S.finirCommande(g, c.no), false); assert.ok(g.projets.village.decor.presentoir);
});
test('E03 : un élément de l’étal se paie une fois, au prix annoncé', () => {
  const f = avec(); f.recoltes = 7; const avant = S.paniers(f); assert.ok(S.acheterVillage(f, 'panneau')); assert.equal(S.acheterVillage(f, 'panneau'), false); assert.equal(S.paniers(f), avant - 5);
  S.retirerElement(f, 'panneau'); assert.ok(S.placer(f, 'panneau')); const g = relire(f); assert.equal(S.paniers(g), avant - 5); assert.equal(S.acheterVillage(g, 'auvent'), false); assert.equal(S.acheterVillage(g, 'nappe'), false); assert.equal(S.paniers(g), avant - 5);
});
test('E04 : chaque chargement a une solution, et le premier sorti est près de la porte', () => {
  for (const id of IDS) for (const n of [0, 1, 2]) { const L = P.plansBons(id, n); assert.ok(L.length, `${id} ${n}`); if (n === 1) assert.ok(L.length > 1 && L.every((p) => p[2] === P.IDEES[id].premier)); assert.ok(P.jugerPlan(id, n, [null, 0, 1])); }
  for (const id of IDS) { assert.deepEqual(P.IDEES[id].caisses.map((c) => c.contient).reduce((a, c) => { for (const [k, n] of Object.entries(c)) a[k] = (a[k] || 0) + n; return a; }, {}), P.IDEES[id].besoin, id); assert.ok(P.ELEMENTS[P.IDEES[id].trace]); }
});
test('les demandes proposées se font vraiment, à toutes les saisons', () => {
  for (const saison of ['printemps', 'ete', 'automne', 'hiver']) for (const reserve of [{}, { ble: 6, lait: 6 }, { pain: 2, jus: 2, pomme: 1 }]) {
    const f = avec(reserve, { saison }); for (const id of P.offres(f)) assert.notEqual(P.chemin(f, P.IDEES[id].besoin).etat, 'tard'); for (const q of P.plusTard(f)) assert.ok(q.raison, q.id);
  }
});
test('D01 : sans panier ni produit, un bonnet prêté et une première vue restent possibles', () => {
  const f = avec({}, { recoltes: 0 }); assert.ok(S.commencerBonnet(f, { forme: 'long', regle: 'inventer', laine: 'pret' })); assert.deepEqual(f.reserve, {});
});
test('F01 : la laine prêtée ne donne ni bonnet ni panier, la vraie n’est prise qu’une fois', () => {
  const f = avec({ laine: 2 }), avant = f.recoltes; let c = tricoter(f, { laine: 'pret' }); assert.ok(S.finirBonnet(f, c.no)); assert.equal(S.garderBonnet(f, c.no), 'oui'); assert.equal(f.projets.bonnet.favoris.length, 0); assert.ok(f.projets.bonnet.patron); assert.equal(f.reserve.laine, 2);
  c = tricoter(f); assert.equal(f.reserve.laine, 1); assert.ok(S.finirBonnet(f, c.no)); assert.equal(S.finirBonnet(f, c.no), false); assert.equal(S.garderBonnet(f, c.no), 'oui'); assert.equal(S.garderBonnet(f, c.no), ''); assert.equal(f.projets.bonnet.favoris.length, 1); assert.equal(f.reserve.laine, 1); assert.equal(f.recoltes, avant);
});
test('une laine non filée est rendue, sauf si la réserve est pleine ; filée, elle part avec le bonnet', () => {
  const f = avec({ laine: 99 }); S.commencerBonnet(f, { forme: 'rond', regle: 'inventer', laine: 'vraie' }); f.reserve.laine = 99; assert.equal(S.abandonnerBonnet(f), false); assert.ok(f.projets.bonnet.cours); f.reserve.laine = 98; assert.ok(S.abandonnerBonnet(f)); assert.equal(f.reserve.laine, 99);
  S.commencerBonnet(f, { forme: 'rond', regle: 'inventer', laine: 'vraie' }); f.projets.bonnet.cours.etape = 'composer'; assert.ok(S.abandonnerBonnet(f)); assert.equal(f.reserve.laine, 98);
});
test('douze bonnets gardés : le treizième demande quelle place prendre', () => {
  const f = avec({ laine: 20 }); for (let i = 0; i < 12; i++) f.projets.bonnet.favoris.push({ forme: 'rond', bandes: [P.COULEURS[i % 6], P.COULEURS[i % 5], P.COULEURS[(i * 2) % 6], i < 6 ? 'rose' : 'ecru'], revers: 'ecru', pompon: null });
  const c = tricoter(f); S.finirBonnet(f, c.no); assert.equal(S.garderBonnet(f, c.no), 'plein'); assert.ok(f.projets.bonnet.cours); assert.equal(S.garderBonnet(f, c.no, 3), 'oui'); assert.equal(f.projets.bonnet.favoris.length, 12);
});
test('chaque motif a une seule réponse, et le miroir en est un', () => {
  for (const r of ['reproduire', 'prolonger', 'refleter']) for (let n = 0; n < 60; n++) { const m = P.motif(r, n); assert.ok(m.bandes.every((x) => P.COULEURS.includes(x))); assert.ok(new Set(m.bandes).size > 1); if (r === 'refleter') assert.deepEqual(m.bandes, [...m.bandes].reverse()); else m.bandes.forEach((x, i) => assert.equal(x, m.bandes[i % m.groupe])); }
});
test('S03 : une recette en pause ne dépasse pas 99 et ne perd rien en silence', () => {
  const f = avec({ farine: 99 }); S.commencer(f, 'cuisine', 'pain', { farine: 2 }); f.reserve.farine = 99; S.commencer(f, 'cuisine', 'soupe', {}); assert.equal(f.lieux.cuisine.choix, 'pain'); f.reserve.farine = 97; S.commencer(f, 'cuisine', 'soupe', {}); assert.equal(f.reserve.farine, 99); assert.equal(f.lieux.cuisine.choix, 'soupe');
});
test('G02 : deux petits du même nom gardent chacun leur numéro', () => {
  const f = avec(); f.petits.nee = 'poussin'; S.accueillir(f, 'Pompon'); const un = f.petits.la.poussin.id; for (let i = 0; i < 3; i++) S.changerSaison(f); f.petits.nee = 'poussin'; S.accueillir(f, 'Pompon'); assert.notEqual(f.petits.la.poussin.id, un); assert.equal(relire(f).petits.la.poussin.id, f.petits.la.poussin.id);
});
test('l’album : ce qui a bougé n’est pas parti puis revenu, et se remet comme avant', () => {
  const o = (id, x, miroir = false) => ({ id, x, y: .5, miroir }), avant = { grange: 'rouge', objets: [o('banc', .2), o('puits', .4), o('sapin', .6)] }, apres = { grange: 'bleu', objets: [o('banc', .3), o('sapin', .6, true), o('fleurs', .8)] };
  const D = P.differencesCoin(avant, apres); assert.deepEqual(D.map((d) => d.genre + ' ' + d.id).sort(), ['ajoute fleurs', 'deplace banc', 'enleve puits', 'grange grange', 'retourne sapin']); assert.deepEqual(P.differencesCoin(avant, avant), []);
  const f = avec(); f.amenagement = structuredClone(apres); assert.equal(P.defaire(f, 'coin', D, () => true), 5); assert.deepEqual(P.differencesCoin(avant, f.amenagement), []);
  f.amenagement = { grange: 'vert', objets: [] }; P.defaire(f, 'coin', D.filter((d) => d.b), () => true); assert.deepEqual(f.amenagement, { grange: 'vert', objets: [] });
});
test('S01 : une ferme d’avant les projets garde tout, et ses enquêtes reprennent au même endroit', () => {
  for (const [n, nouveau] of [[5, 5], [12, 12], [13, 16], [30, 36]]) {
    const f = avec({ pain: 4 }, { recoltes: 50, prenom: 'Zoé' }); f.enquetes.n = n; const d = JSON.parse(S.ecrire({ ...S.vide(), active: 0, fermes: [f, null, null] })); d.version = 14; delete d.fermes[0].projets; const g = S.lire(JSON.stringify(d)).fermes[0];
    assert.equal(g.enquetes.n, nouveau); assert.deepEqual(g.reserve, { pain: 4 }); assert.equal(g.recoltes, 50); assert.equal(g.prenom, 'Zoé'); assert.deepEqual(g.projets, P.nouveaux());
  }
  assert.equal(require('../js/mysteres.js').CAS.length, 16);
});
test('S01 : des projets abîmés n’emportent pas le reste de la ferme', () => {
  const f = avec({ lait: 3 }, { recoltes: 9 }); f.projets = { n: -4, vu: 'x', invites: 'non', fete: 1e99, village: { cours: { no: 1, id: 'fusée', etape: 'route' }, achats: { panneau: 5, inconnu: 3, auvent: -8 }, decor: { panneau: { ou: 'lune' }, auvent: { ou: 'auvent' } } }, bonnet: { favoris: [{ forme: 'rond', bandes: ['rouge'] }, 3], porte: 'oui' }, album: { paires: [{}] } };
  const g = relire(f); assert.deepEqual(g.reserve, { lait: 3 }); assert.equal(g.projets.village.cours, null); assert.deepEqual(g.projets.village.achats, { panneau: 5 }); assert.deepEqual(g.projets.village.decor, {}); assert.deepEqual(g.projets.bonnet.favoris, []); assert.equal(g.projets.bonnet.porte, null); assert.deepEqual(g.projets.album.paires, []);
});
test('une ancienne photo retrouve ses icônes, qui ont changé de format', () => {
  const f = avec(), c = (s) => ({ s, x: 0, y: 0, l: 1, k: 1, m: [1, 0, 0, 1] }); f.album = [{ lieu: 'ferme', saison: 'ete', temps: 'soleil', cadre: [0, 0, 1], fond: 'images/decors/4x3/ferme-ete.webp', couches: [c('images/icones/d-foin.png'), c('images/icones/poule.png')] }];
  assert.deepEqual(relire(f).album[0].couches.map((x) => x.s), ['images/icones/d-foin.webp', 'images/icones/poule.png']);
});
const vider = (f) => { for (const b of f.potager.bacs) Object.assign(b, { plante: null, stade: 0, pret: true, herbes: [false, false, false], reste: [] }); return f; };
/* Ce que l'atelier permet vraiment : un légume déjà en terre, ou une graine de la saison que l'enfant possède et un bac libre. */
const semable = (f, k) => f.potager.bacs.some((b) => b.plante === k) || (S.SEMIS[f.saison].includes(k) && (!Object.hasOwn(S.COUTS, k) || S.a(f, k)) && f.potager.bacs.some((b) => !b.plante));
test('R1 : en automne, sans radis ni bac planté, la soupe n’est pas demandée, et l’on dit pourquoi', () => {
  const f = vider(avec({ carotte: 1 }, { saison: 'automne' })); assert.ok(!P.possibles(f).includes('soupe')); assert.match(P.plusTard(f).find((x) => x.id === 'soupe').raison, /trois légumes/);
  f.recompenses.push('radis'); const c = P.chemin(f, { soupe: 2 }); assert.equal(c.etat, 'preparer'); assert.deepEqual(c.pas.filter((p) => p.lieu === 'potager').map((p) => p.produit).sort(), ['radis', 'salade']);
  const g = vider(avec({ carotte: 1 }, { saison: 'automne' })); Object.assign(g.potager.bacs[0], { plante: 'tomate', stade: 1, reste: Array(6).fill(true) }); Object.assign(g.potager.bacs[1], { plante: 'citrouille', stade: 9, reste: [true, true, true] }); assert.deepEqual(P.legumesSoupe(g), ['carotte', 'citrouille', 'tomate']);
  for (const q of g.potager.bacs.slice(2)) Object.assign(q, { plante: 'mais', stade: 0, reste: Array(8).fill(true) }); g.potager.bacs[0].plante = 'mais'; const t = P.chemin(g, { soupe: 2 }); assert.equal(t.etat, 'tard'); assert.equal(t.aller, 'potager');
  assert.equal(P.chemin(avec({ carotte: 1, pois: 1, radis: 1 }, { saison: 'hiver' }), { soupe: 2 }).etat, 'preparer');
});
test('R1 : chaque légume demandé se sème ou se cueille vraiment dans l’atelier', () => {
  for (const saison of ['printemps', 'ete', 'automne', 'hiver']) for (const graines of [[], ['radis'], ['radis', 'pois']]) for (const libres of [0, 1, 2, 6]) for (const reserve of [{}, { carotte: 1 }, { tomate: 1, pois: 1 }]) {
    const f = vider(avec(reserve, { saison })); f.recompenses.push(...graines); f.potager.bacs.slice(libres).forEach((b) => Object.assign(b, { plante: 'mais', reste: Array(8).fill(true) }));
    const c = P.chemin(f, { soupe: 2 }), L = c.pas.filter((p) => p.lieu === 'potager'); if (c.etat === 'tard') assert.ok(c.raison); else assert.ok(saison !== 'hiver' || !L.length); for (const p of L) assert.ok(semable(f, p.produit), `${saison} ${p.produit}`); assert.ok(L.length <= libres);
  }
});
test('R2 : la laine est rendue entière tant que le rouet n’a pas tourné', () => {
  const f = avec({ laine: 1 }); S.commencerBonnet(f, { forme: 'rond', regle: 'inventer', laine: 'vraie' }); let g = relire(Object.assign(f, {})); Object.assign(g.projets.bonnet.cours, { etape: 'filer', brins: Array(5).fill(true) }); g = relire(g); g.reserve.laine = 99; assert.equal(S.abandonnerBonnet(g), false); g.reserve = {}; assert.ok(S.abandonnerBonnet(g)); assert.equal(g.reserve.laine, 1); assert.equal(S.abandonnerBonnet(g), false); assert.equal(g.reserve.laine, 1);
  S.commencerBonnet(g, { forme: 'rond', regle: 'inventer', laine: 'vraie' }); Object.assign(g.projets.bonnet.cours, { etape: 'filer', fil: 1 }); assert.ok(S.abandonnerBonnet(g)); assert.equal(S.stock(g, 'laine'), 0);
});
test('R3 : la fête attend une vraie réalisation, pas un essai ni un abandon', () => {
  const f = avec({ laine: 3 }); for (let i = 0; i < 3; i++) { S.commencerBonnet(f, { forme: 'rond', regle: 'inventer', laine: 'pret' }); S.abandonnerBonnet(f); } assert.equal(f.projets.bonnet.n, 3); assert.equal(P.feteOuverte(f), false);
  let c = tricoter(f, { laine: 'pret' }); S.finirBonnet(f, c.no); S.garderBonnet(f, c.no); assert.equal(P.feteOuverte(f), false);
  c = tricoter(f); assert.equal(P.feteOuverte(f), false); assert.ok(S.finirBonnet(f, c.no)); assert.equal(S.finirBonnet(f, c.no), false); assert.equal(P.realisations(f), 1); assert.ok(P.feteOuverte(f));
  f.projets.fete = 1; assert.equal(P.feteOuverte(f), false); f.projets.village.faits = 1; f.projets.album.n = 1; assert.equal(P.feteOuverte(f), false); f.projets.album.n = 2; assert.ok(P.feteOuverte(f));
  /* Une fête déjà vue en version 14, comptée avec des bonnets abandonnés, ne se répète pas et ne demande rien à rattraper. */
  f.projets.fete = 9; const g = relire(f); assert.equal(g.projets.fete, 4); assert.equal(P.feteOuverte(g), false);
});
test('R7 : renoncer fait venir une autre idée, et les six commandes restent accessibles', () => {
  const f = avec(Object.fromEntries(S.PRODUITS.map((k) => [k, 20]))); assert.deepEqual([...P.possibles(f)].sort(), [...IDS].sort()); f.projets.village.offres = P.offres(f); const [id] = f.projets.village.offres, avant = JSON.stringify(f.reserve);
  S.commander(f, id); assert.ok(S.remplacerCommande(f, P.possibles(f)[3])); assert.equal(JSON.stringify(f.reserve), avant); assert.ok(!P.offres(f).includes(id)); assert.equal(P.offres(f).length, 2); assert.ok(S.renoncerCommande(f)); assert.equal(S.renoncerCommande(f), false);
  const c = installer(f, id); S.servir(f, c.no); assert.equal(S.remplacerCommande(f, 'jus'), false); assert.ok(f.projets.village.cours);
});

/* --- Le marché sur mesure --- */
test('une commande composée se lit dans son nom, et rien d’autre ne passe', () => {
  for (const [d, D] of P.DEMANDES.entries()) for (const a of D.familles[0][1]) for (const b of D.familles[1][1]) {
    const q = P.idee(P.composer(a, b, 'nappe', d)); assert.deepEqual(q.besoin, { [a]: 1, [b]: 1 }); assert.equal(D.familles[1][1].includes(a), false, 'un produit ne répond qu’à un souhait');
    for (const n of [0, 1, 2]) assert.ok(P.plansBons(P.composer(a, b, 'nappe', d), n).length, `${a} ${b} ${n}`);
    for (const c of q.caisses) assert.ok(fs.existsSync(path.join(__dirname, `../images/village/caisse-${c.image}.webp`)), c.image);
  }
  for (const id of ['sur-pain-pain-nappe-0', 'sur-miel-beurre-auvent-0', 'sur-miel-beurre-nappe-9', 'sur-jus-miel-nappe-0', 'sur-or-beurre-nappe-0', '', null, 'constructor']) assert.equal(P.idee(id), null, String(id));
});
test('sur mesure : après une première livraison, et seulement avec des produits que l’on peut avoir', () => {
  const plein = { pain: 2, miel: 2, jus: 2, pomme: 2, beurre: 2, fromage: 2, soupe: 2 }; assert.equal(P.surMesure(avec(plein)), null);
  const vus = new Set(); for (const saison of ['printemps', 'ete', 'automne', 'hiver']) for (const reserve of [{}, { jus: 1 }, { miel: 1, lait: 9 }, plein]) for (let n = 1; n < 6; n++) {
    const f = avec({ ...reserve }, { saison }); f.projets.village.faits = n; f.projets.village.traces = ['gouter']; const m = P.surMesure(f); if (!m) continue; vus.add(m.d); assert.ok(m.paires.length > 1);
    for (const [a, b] of m.paires) { assert.notEqual(P.chemin(f, { [a]: 1, [b]: 1 }).etat, 'tard'); assert.ok(P.idee(P.composer(a, b, m.trace, m.d))); } for (const k of m.autres) assert.ok(!m.paires.flat().includes(k));
  }
  assert.equal(vus.size, P.DEMANDES.length, 'chaque demande revient');
});
test('sur mesure : une seule dépense, aucun gain en double, et les idées conseillées ne bougent pas', () => {
  for (let no = 0; no < 4; no++) {
    const f = avec({ jus: 1, pain: 1 }); f.projets.n = no; f.projets.village.faits = 1; f.projets.village.traces = ['gouter']; f.projets.village.offres = ['jus', 'soupe']; const id = P.composer('jus', 'pain', 'nappe', 1); installer(f, id, 1);
    const g = relire(f); assert.deepEqual(g.projets.village.cours, f.projets.village.cours); assert.ok(S.servir(g, no + 1)); assert.equal(S.servir(g, no + 1), false); assert.equal(S.stock(g, 'jus') + S.stock(g, 'pain'), 0); assert.deepEqual(g.projets.village.traces, ['gouter']); assert.deepEqual(g.projets.village.offres, ['jus', 'soupe']); assert.equal(g.projets.village.faits, 2);
  }
  const f = avec({ jus: 1, pain: 1 }); assert.equal(S.commander(f, P.composer('jus', 'pain', 'nappe', 1)), false, 'un élément jamais gagné');
});
test('la promesse de fête compte juste', () => { const f = avec(); assert.equal(P.avantFete(f), 1); f.projets.village.faits = 1; assert.equal(P.avantFete(f), 0); f.projets.fete = 1; assert.equal(P.avantFete(f), 3); f.projets.village.faits = 3; assert.equal(P.avantFete(f), 1); f.projets.village.faits = 4; assert.equal(P.avantFete(f), 0); assert.ok(P.feteOuverte(f)); });
