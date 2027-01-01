/* Les petits des animaux, le chat et les soins du chien.
   Naissance et croissance : js/sauvegarde.js (ESPECES, attendrePetit, accueillir, grandir). Soins : le moteur de js/parcours.js.
   Les animaux viennent des images de Codex, préparées par outils/blender/preparer_petits.py (js/betes-petits.js). Décors et accessoires : outils/blender/jeu_petits.py. */
(function () {
  'use strict';
  const { h, image, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, LM = window.LieuxMorceaux, B = window.BetesPetits, { definir } = window.Parcours;
  const IMG = 'images/petits/', LIEU = 'images/lieux/', TAILLES = [.86, .93, 1], SOL = 1 - .07 / 1.23;      // un petit grandit à chaque saison ; SOL : la hauteur des pattes dans son image

  /* --- Les décors : les accessoires sont communs, l'animal change --- */
  const communs = (nom) => ({ pieces: Object.fromEntries(Object.entries(LM[nom].pieces).map(([n, p]) => [n, { ...p, d: nom }])), points: LM[nom].points });
  const BASES = { petits: communs('petits'), chat: communs('chat') };
  const COPIES = [];
  function monter(nom, base, q, k = 1, source = nom) {
    const [x, y, l, H] = q.pieces.bete.pos, cx = x + l / 2, cy = y + H * SOL, pt = ([a, b]) => [cx + (a - cx) * k, cy + (b - cy) * k], pos = [...pt([x, y]), l * k, H * k];
    LM[nom] = { pieces: { ...BASES[base].pieces, ...Object.fromEntries(Object.entries(q.pieces).map(([n, p]) => [n, { ...p, pos }])) }, points: { ...BASES[base].points, ...Object.fromEntries(Object.entries(q.points).map(([n, p]) => [n, pt(p)])) }, os: Object.fromEntries(Object.entries(q.os).map(([n, v]) => [n, v * k])) };
    COPIES.push([source, nom]);
  }
  window.Suite.apres('betes-petits-images', () => {
    /* Une seule ombre pour toutes les robes. */
    for (const [lieu, robes] of [['chat', S.PELAGES], ['niche', ['noir', 'brun', 'fauve']]]) for (const r of robes) window.Betes[`${LIEU}${lieu}/bete-${r}-ombre.webp`] = window.Betes[`${LIEU}${lieu}/bete-ombre.webp`];
    for (const [source, nom] of COPIES) if (source !== nom) for (const [cle, d] of Object.entries(window.Betes)) if (cle.startsWith(`${LIEU}${source}/`)) window.Betes[cle.replace(`${LIEU}${source}/`, `${LIEU}${nom}/`)] = d;
  });
  for (const e of Object.keys(S.ESPECES)) TAILLES.forEach((k, i) => monter(`petits-${e}-${i}`, 'petits', B['petits-' + e], k, 'petits-' + e));
  monter('chat', 'chat', B.chat); monter('niche', 'chat', B.niche);
  /* Le chien a sa boîte de croquettes et son ballon. */
  LM.niche.pieces.boite = { ...LM.niche.pieces.boite, d: 'niche' };
  { const p = BASES.petits.pieces.ballon, q = LM.niche.pieces.pelote.pos, l = p.pos[2] * .64, k = p.pos[3] * .64; LM.niche.pieces.pelote = { ...p, pos: [q[0] + q[2] * .30 - l / 2, q[1] + q[3] - k * .98, l, k], bord: null, d: 'petits', src: 'images/lieux/petits/ballon.webp' }; }

  /* --- Les espèces --- */
  const LAIT = ['veau', 'agneau', 'chevreau', 'poulain'];
  const INFOS = {
    veau: { nom: 'Le veau', un: 'Un veau', cri: ['vache', 1.45], noms: ['Praline', 'Domino', 'Câline'], nee: 'Cette nuit, {marguerite} a eu un petit veau. Il tient déjà sur ses pattes !', chez: 'l’étable' },
    agneau: { nom: 'L’agneau', un: 'Un agneau', cri: ['mouton', 1.45], noms: ['Flocon', 'Nuage', 'Bouclette'], nee: 'Cette nuit, une brebis a eu un petit agneau. Sa laine est toute douce !', chez: 'le pré' },
    chevreau: { nom: 'Le chevreau', un: 'Un chevreau', cri: ['mouton', 1.7], noms: ['Cabriole', 'Biscuit', 'Malice'], nee: 'Cette nuit, {chevre} a eu un petit chevreau. Il veut déjà sauter partout !', chez: 'l’abri de {chevre}' },
    poulain: { nom: 'Le poulain', un: 'Un poulain', cri: ['sabots', 1.25], noms: ['Galop', 'Caramel', 'Étoile'], nee: 'Cette nuit, un poulain est né dans le box. Regarde ses longues jambes !', chez: 'le box de {poney}' },
    lapereau: { nom: 'Le lapereau', un: 'Un lapereau', cri: ['lapin', 1.3], noms: ['Noisette', 'Pirouette', 'Coton'], nee: 'Un lapereau vient de sortir du nid de {lapin}. Il a de beaux poils tout doux.', chez: 'le clapier' },
    oison: { nom: 'L’oison', un: 'Un oison', cri: ['oie', 1.6], noms: ['Duvet', 'Mirabelle', 'Citron'], nee: 'L’œuf s’est ouvert ! Le bébé de l’oie est là, tout jaune.', chez: 'la mare des oies', oeuf: true },
    poussin: { nom: 'Le poussin', un: 'Un poussin', cri: ['oiseaux', 1], noms: ['Pompon', 'Tournesol', 'Plumeau'], nee: 'L’œuf s’est ouvert ! Le poussin est là, tout jaune.', chez: 'le poulailler', oeuf: true },
  };
  const presents = (f) => Object.keys(S.ESPECES).filter((e) => f.petits.la[e]);
  const petit = (f, e) => f.petits.la[e] || { nom: S.ESPECES[e].nom, age: 0 };
  const crier = (e, v = .6) => { const [bruit, haut] = INFOS[e].cri; if (bruit === 'oiseaux') window.Sons.jouer('piou', v); else window.Sons.jouer(bruit, v, haut); };

  /* --- Gestes communs --- */
  const BROSSE = { nom: 'La brosse', piece: 'brosse', tenu: () => A.TENUS.brosse(.08) };
  const brosser = (nom, fini) => ({ id: 'brosser', nom: 'Brosser', icone: 'brosse', fini, etapes: [
    { id: 'brosser', type: 'frotter', objet: 'brosse', sur: 'bete', boue: 'boue', nom: `Brosser ${nom}`, content: true, prendre: 'Prends la brosse.', dire: `Brosse ${nom} partout où il y a de la boue.` }] });
  const caresser = (nom, son, fini, ic) => ({ id: 'caresser', nom: 'Caresser', icone: ic, fini, etapes: [
    { id: 'caresser', type: 'toucher', geste: 'caresser', cibles: ['corps'], n: 3, son, content: true, dire: `Caresse ${nom}, tout doucement.` }] });
  const jouer = (piece, x, dire, fini, ic) => ({ id: 'jouer', nom: 'Jouer', icone: ic, avant: 'repas', trop: 'On mange d’abord. Ensuite, on joue !', fini, etapes: [
    { id: 'jouer', type: 'toucher', geste: 'appuyer', cibles: [piece], n: 3, son: 'poser', jouet: { piece, x }, content: true, dire }] });
  const bete = (scene, nom, image1, cri, vie, repas) => { const q = LM[scene].os; return { piece: 'bete', image: image1, nom, cri, repas, cou: q.cou, tete: q.tete, oreille: q.oreille, queue: q.queue, vie }; };
  const CORPS = (nom, r) => ({ nom: `Caresser ${nom}`, r });

  /* --- Les petits : un seul lieu, et l'enfant choisit de qui il s'occupe --- */
  const choisi = (f) => (f.petits.la[f.lieux.petits.choix] ? f.lieux.petits.choix : presents(f)[0] || 'veau');
  const sceneDe = (f) => { const e = choisi(f); return `petits-${e}-${Math.min(2, petit(f, e).age)}`; };
  const REPAS = {
    lait: (nom) => ({ id: 'repas', nom: 'Biberon', icone: 'biberon', fini: `${nom} a tout bu !`, etapes: [{ id: 'repas', type: 'outil', objet: 'biberon', geste: 'biberon', cibles: ['nez'], n: 3, son: 'lait', content: true, prendre: 'Prends le biberon de lait.', dire: `Donne le biberon à ${nom}.` }] }),
    legumes: (nom) => ({ id: 'repas', nom: 'Légumes', icone: 'carotte', fini: `${nom} croque déjà sa carotte !`, etapes: [{ id: 'repas', type: 'poser', objet: 'legumes', cibles: ['gamelle'], n: 3, content: true, prendre: 'Prends un légume dans le panier.', dire: 'Pose le légume dans la gamelle.' }] }),
    graines: (nom) => ({ id: 'repas', nom: 'Graines', icone: 'grain', fini: `${nom} picore les petites graines.`, etapes: [{ id: 'repas', type: 'outil', objet: 'graines', geste: 'verser', grain: 'grain', cibles: ['gamelle'], n: 3, son: 'grains', content: true, prendre: 'Prends le seau de graines.', dire: 'Verse les graines dans la gamelle.' }] }),
  };
  const repasDe = (e) => (LAIT.includes(e) ? 'lait' : e === 'lapereau' ? 'legumes' : 'graines');
  definir('petits', {
    nom: 'Les petits', icone: 'petit-agneau', alt: 'Un box clair et douillet, avec de la paille, une gamelle et des jouets', scene: sceneDe, decor: () => 'petits', libre: true, question: 'De qui veux-tu t’occuper ?',
    ferme: (f) => (presents(f).length ? null : 'Aucun petit pour le moment. Occupe-toi bien des animaux : un jour, une naissance te surprendra !'), dort: 'Bientôt, peut-être…',
    invite: (f) => { const L = presents(f), faim = L.filter((e) => !S.attentePetit(f, e)); return faim.length ? `${petit(f, faim[0]).nom} t’attend` : 'Ils font la sieste'; },
    choix: (f) => presents(f).map((e) => { const nom = petit(f, e).nom, dort = S.attentePetit(f, e); return { id: e, nom, icone: 'petit-' + e, texte: dort ? 'Fait la sieste' : INFOS[e].nom, paniers: 1, cle: 'petit-' + e, refus: dort ? `${nom} a bien mangé et fait la sieste. Reviens après un autre travail.` : null }; }),
    note: (f) => (f.petits.grands.length ? `Devenus grands : ${f.petits.grands.slice(-6).map((g) => g.nom).join(', ')}.` : ''),
    travaux: (f, e) => {
      const nom = petit(f, e).nom, doux = LAIT.includes(e);
      return [{ id: 'paille', nom: 'Paille', icone: 'paille', fini: 'Le lit est tout douillet.', etapes: [{ id: 'paille', type: 'poser', objet: 'paille', cibles: ['lit0', 'lit1', 'lit2'], prendre: 'Prends une brassée de paille.', dire: 'Étale la paille pour faire un lit.' }] },
        REPAS[repasDe(e)](nom), doux ? brosser(nom, `${nom} est tout propre !`) : caresser(nom, INFOS[e].cri[0] === 'oiseaux' ? 'piou' : INFOS[e].cri[0], `${nom} aime les gestes tout doux.`, 'petit-' + e),
        jouer('ballon', .42, `Touche le ballon pour jouer avec ${nom}.`, `${nom} s’est bien amusé !`, 'ballon')];
    },
    objets: (f, e) => ({ paille: { nom: 'La paille', piece: 'ballot', reserve: true, fond: true, tenu: { src: 'images/icones/brassee-paille.png', l: .15, ax: .5, ay: .22 } },
      ...(LAIT.includes(e) ? { brosse: BROSSE, biberon: { nom: 'Le biberon', piece: 'biberon', prise: { ay: .72, bout: [.5, .02], tourne: -72 } } } : e === 'lapereau' ? { legumes: { nom: 'Le panier de légumes', piece: 'legumes', reserve: true, tenu: { src: 'images/icones/carotte.png', l: .07, ax: .5, ay: .2 } } } : { graines: { nom: 'Le seau de graines', piece: 'graines' } }) }),
    cibles: (f, e) => ({ ...Object.fromEntries([0, 1, 2].map((i) => [`lit${i}`, { nom: `Le sol, endroit numéro ${i + 1}`, r: [.10, .05] }])), gamelle: { nom: 'La gamelle', r: [.085, .05] }, nez: { nom: `La bouche de ${petit(f, e).nom}`, r: [.05, .06] }, corps: CORPS(petit(f, e).nom, [.075, .085]), ballon: { nom: 'Le ballon' } }),
    derriere: ['paille0', 'paille1', 'paille2'],
    voir: (v, f, e) => [...[0, 1, 2].filter((i) => v.fait('paille', i)).map((i) => 'paille' + i), 'ballot', 'ballon', ...(repasDe(e) === 'graines' && v.n('repas') ? ['grain' + v.n('repas')] : []), ...(e === 'lapereau' ? ['legumes', ...[0, 1, 2].filter((i) => i < v.n('repas')).map((i) => 'mange' + i)] : [])],
    animaux: (f) => { const e = choisi(f), s = sceneDe(f), bol = !LAIT.includes(e); return [bete(s, petit(f, e).nom, 'bete', INFOS[e].cri[0] === 'oiseaux' ? ['piou', 1] : INFOS[e].cri, { baisse: { lapereau: .32, oison: .85, poussin: .5 }[e] || .4, nez: .12, leve: .09, queue: .3, souffle: e === 'agneau' ? .002 : .005 }, bol ? (v) => v.n('repas') > 0 : null)]; },
    fin: (f, e) => { const q = petit(f, e); return `${q.nom} est content. ${['Il est encore tout petit.', 'Il a déjà bien grandi !', 'Bientôt, il sera grand !'][Math.min(2, q.age)]}`; },
  });

  /* --- Le chat et le chien : croquettes, eau, brosse, caresses et jeu --- */
  const compagnon = (id, o) => definir(id, {
    nom: o.lieu, icone: o.icone, alt: 'Le perron de la maison, avec un coussin, une gamelle et un bol', scene: () => id, decor: () => 'chat', paniers: 1, invite: `{${o.nom}} t’attend`, repos: 'Fait la sieste',
    travaux: (f) => [
      { id: 'repas', nom: 'Croquettes', icone: 'croquettes', fini: 'La gamelle est pleine.', etapes: [{ id: 'repas', type: 'outil', objet: 'boite', geste: 'verser', grain: 'croquette', cibles: ['gamelle'], n: 3, son: 'grains', content: true, prendre: 'Prends la boîte de croquettes.', dire: 'Verse les croquettes dans la gamelle.' }] },
      { id: 'eau', nom: 'Eau', icone: 'l-cruche', fini: 'L’eau est bien fraîche.', etapes: [{ id: 'eau', type: 'outil', objet: 'cruche', geste: 'verser', grain: 'eau', cibles: ['bol'], n: 2, son: 'poser', prendre: 'Prends la cruche d’eau.', dire: 'Verse de l’eau dans le bol blanc.' }] },
      brosser(`{${o.nom}}`, `{${o.nom}} a le poil tout brillant !`), caresser(`{${o.nom}}`, o.caresse, o.ravi, (id === 'chat' ? 'chat-' : 'chien-') + o.robe(f)), jouer('pelote', .40, o.jeu, o.gagne, o.jouet)],
    objets: () => ({ boite: { nom: 'La boîte de croquettes', piece: 'boite', prise: { ay: .55 } }, cruche: { nom: 'La cruche d’eau', piece: 'cruche', prise: { ay: .45 } }, brosse: BROSSE }),
    cibles: () => ({ gamelle: { nom: 'La gamelle', r: [.07, .045] }, bol: { nom: 'Le bol', r: [.07, .045] }, corps: CORPS(`{${o.nom}}`, [.07, .10]), pelote: { nom: o.jouetNom, piece: 'pelote', ...(id === 'niche' && { r: [.055, .07] }) } }),
    voir: (v) => ['pelote', ...(v.n('repas') ? ['croq' + v.n('repas')] : []), v.n('eau') ? 'eau' : ''],
    animaux: (f) => [bete(id, `{${o.nom}}`, 'bete-' + o.robe(f), o.cri, o.vie, (v) => v.n('repas') > 2)],
    fin: `{${o.nom}} est content et va faire une petite sieste.`,
  });
  compagnon('chat', { nom: 'chat', lieu: 'Le chat', icone: 'chat-roux', robe: (f) => f.chat.robe || 'roux', cri: ['chat', 1], caresse: 'ronron', ravi: '{chat} ronronne. Tu l’entends ?', jeu: 'Touche ou lance la pelote pour jouer avec {chat}.', gagne: 'Quel bon joueur !', jouet: 'pelote', jouetNom: 'La pelote de laine', vie: { baisse: .16, leve: .05, queue: .5, souffle: .005 } });
  compagnon('niche', { nom: 'chien', lieu: 'Les soins du chien', icone: 'chien-noir', robe: (f) => f.chien.robe || 'noir', cri: ['chien', 1], caresse: 'paille', ravi: '{chien} remue la queue. Il est heureux !', jeu: 'Touche ou lance le ballon pour jouer avec {chien}.', gagne: 'Bien joué, {chien} !', jouet: 'ballon', jouetNom: 'Le ballon', vie: { baisse: .30, nez: .10, leve: .07, queue: .5, souffle: .006 } });

  /* Le chat arrive : l'enfant choisit d'abord son pelage. */
  const PELAGES = [['roux', 'Roux'], ['gris', 'Gris tigré'], ['noir', 'Noir et blanc'], ['brun', 'Brun tigré']];
  function ecranChat(jeu) {
    const f = jeu.ferme, e = window.Parcours.ecran('chat', jeu); if (f.chat.robe) return e;
    const patience = setTimeout(() => A.choix(e, 'Quel chat veux-tu adopter ?', PELAGES.map(([id, nom]) => ({ id, nom, icone: 'chat-' + id })), (id) => { f.chat.robe = id; jeu.enregistrer(); window.Sons.jouer('chat'); jeu.rejouer(); }), 0), avant = e.quitter;
    e.quitter = () => { clearTimeout(patience); if (avant) avant(); }; return e;
  }

  /* --- Une naissance : la surprise, puis le nom --- */
  function naissance(parent, jeu) {
    const f = jeu.ferme, e = f.petits.nee, I = INFOS[e], voile = h('div.voile.fixe');
    const boite = (titre, phrase, ...reste) => { window.Voix.arreter(); const b = h('div.decouverte.naissance', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titre, tabindex: '-1' }, h('header', {}, h('h2', {}, titre), ecouter(phrase, 'la phrase')), h('p.question', {}, phrase), ...reste); voile.replaceChildren(b); b.focus({ preventScroll: true }); return b; };
    function oeuf() {
      let n = 0; const im = h('span.coquille', { 'aria-hidden': 'true' }), b = h('button.oeuf-surprise', { type: 'button', 'aria-label': 'Toucher l’œuf', onclick: () => {
        n += 1; b.dataset.n = n; window.Sons.jouer(n < 3 ? 'poser' : 'juste', .7); if (n === 2) crier(e, .35);
        if (!A.calme()) b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 380 });
        if (n >= 3) { b.disabled = true; setTimeout(() => { if (voile.isConnected) bebe(); }, 600); }
      } }, im, h('span.fente', { 'aria-hidden': 'true' }));
      boite('Un œuf a bougé !', 'Quelqu’un tape dans la coquille. Touche l’œuf trois fois pour l’encourager.', b);
    }
    function bebe() {
      voile.remove(); window.Sons.jouer('reussite'); setTimeout(() => crier(e), 500);
      const garder = (suite) => (nom) => { S.accueillir(f, nom); jeu.enregistrer(); suite(); };
      const portrait = image(`${IMG}${e}.webp`);
      window.Noms.carte(parent, { titre: `${I.un} est né !`, dessin: portrait, phrase: jeu.avecNoms(I.nee), question: 'Comment s’appelle-t-il ?', noms: I.noms, nom: I.noms[0],
        boutons: [['Plus tard', 'pause', garder(jeu.rejouer), '.doux'], ['M’occuper de lui', 'jouer', garder(() => jeu.aller('petits')), '.premier']] });
      window.Marionnettes.rapprocher(portrait,.5,.5,1700,1.12);
      const adulte = {veau:'marguerite',poulain:'poney',chevreau:'chevre',lapereau:'lapin',poussin:'caramel',oison:'oie'}[e];
      const mere = image(adulte ? 'images/portraits/'+adulte+'.webp' : 'images/icones/mouton.png');
      portrait.parentElement.style.position = 'relative';
      Object.assign(mere.style,{position:'absolute',top:'-4%',left:'-4%',width:'41%',height:'41%',borderRadius:'50%',padding:'2%'});
      portrait.after(mere);
      if (!A.calme()) mere.animate([{rotate:'0deg'},{rotate:'14deg',translate:'13% 10%'},{rotate:'0deg'}],{duration:1800,easing:'ease-in-out'});
    }
    if (I.oeuf) { parent.append(voile); oeuf(); } else bebe();
  }
  function renommer(parent, e, jeu) {
    const q = jeu.ferme.petits.la[e]; window.Noms.carte(parent, { titre: INFOS[e].nom, dessin: image(`${IMG}${e}.webp`), phrase: '', question: 'Comment s’appelle-t-il ?', noms: INFOS[e].noms, nom: q.nom, boutons: [['C’est son nom !', 'ok', (nom) => { q.nom = nom; jeu.enregistrer(); jeu.rejouer(); }, '.premier']] });
  }
  /* Un petit devenu grand rejoint les adultes. */
  function depart(parent, jeu) {
    const f = jeu.ferme, L = f.petits.partis.splice(0), dits = L.map((g) => g.nom), noms = dits.length > 1 ? `${dits.slice(0, -1).join(', ')} et ${dits[dits.length - 1]}` : dits[0], un = L.length === 1, v = A.annonce(parent, 'petit-' + L[0].e, un ? `${noms} est grand !` : 'Ils sont grands !', un ? jeu.avecNoms(`${noms} a bien mangé et bien joué. Maintenant, sa place est avec les grands : ${INFOS[L[0].e].chez}.`) : `${noms} ont bien grandi. Maintenant, leur place est avec les grands. Merci de t’être si bien occupé d’eux !`,
      [bouton('Au revoir, petit bout !', 'ok', () => { v.remove(); window.Voix.arreter(); jeu.enregistrer(); }, '.premier')]);
    return v;
  }
  /* Sur la vue de la ferme : la surprise attend un instant, pour que l'enfant voie d'abord où il est. */
  function surprise(ecran, jeu) {
    const p = jeu.ferme.petits; if (!p.nee && !p.partis.length) return () => {};
    const t = setTimeout(() => { if (p.partis.length) depart(ecran, jeu); else naissance(ecran, jeu); }, 1100); return () => clearTimeout(t);
  }

  /* --- Dans la ferme et dans les ateliers --- */
  const larg = (e, x, y, l) => { const im = image(`${IMG}${e}.webp`); im.className = 'couche petit-ferme'; im.dataset.nom = 'petit-' + e; Object.assign(im.style, { left: `${(x - l / 2) * 100}%`, bottom: `${(1 - y) * 100}%`, width: `${l * 100}%`, height: 'auto', top: 'auto' }); return im; };
  /* x, y : les pattes ; l : largeur, en fraction du décor. */
  const CARTE = { veau: [.418, .500, .021], agneau: [.402, .556, .015], chevreau: [.348, .552, .017], poulain: [.468, .545, .022], lapereau: [.243, .517, .011], oison: [.641, .716, .010], poussin: [.158, .568, .009] };
  const dehors = (f) => (f.saison === 'hiver' ? [] : presents(f));
  const surLaFerme = (f) => dehors(f).map((e) => { const [x, y, l] = CARTE[e]; return larg(e, x, y, l * TAILLES[Math.min(2, petit(f, e).age)] * 1.08); });
  const points = (f) => dehors(f).map((e) => { const [x, y, l] = CARTE[e]; return { x, y: y - l * .6, r: Math.max(.024, l * 1.1), titre: petit(f, e).nom, icone: 'petit-' + e, forme: 'petit-' + e, dire: () => { crier(e, .5); return dit(f, e); } }; });
  const PAROLES = [(n) => `Coucou ! Moi, c’est ${n}. Tu viens jouer avec moi ?`, (n) => `${n} te suit partout des yeux. Il t’aime bien !`, (n) => `Regarde, ${n} apprend à faire comme les grands.`]; let tour = 0;
  const dit = (f, e) => PAROLES[tour++ % PAROLES.length](petit(f, e).nom);
  /* Dans l'atelier de ses parents, le petit regarde le travail. Il ne gêne aucun geste.
     Milieu, sol, largeur, tourné vers la gauche ; barriere : le petit est derrière, et l'image de la barrière se pose devant lui. */
  const ATELIER = { etable: [.868, .600, .215, true, ['etable/barriere', [.7, .3417, .3, .3417]]], pre: [.580, .478, .11, false], poulailler: [.475, .79, .055, false], poney: [.135, .612, .25, false, ['lieux/poney/barriere', [0, .3333, .4375, .3333]]], chevre: [.885, .395, .13, true], lapins: [.455, .79, .085, true], oies: [.545, .850, .078, true] };
  function dansLAtelier(id, f) {
    const e = Object.keys(S.ESPECES).find((k) => S.ESPECES[k].chez === id), q = ATELIER[id]; if (!e || !q || !f.petits.la[e]) return [];
    const [x, y, l, gauche, barriere] = q, im = larg(e, x, y, l * (barriere ? 1 : TAILLES[Math.min(2, petit(f, e).age)]));
    if (gauche) im.style.scale = '-1 1';
    const zone = h('button.zone.corps.petit-zone', { type: 'button', 'aria-label': petit(f, e).nom, style: { left: im.style.left, top: im.style.top, bottom: im.style.bottom, width: im.style.width, aspectRatio: im.style.aspectRatio || '1', clipPath: im.style.clipPath }, onclick: () => { crier(e, .5); if (!A.calme()) im.animate([{ transform: 'none' }, { transform: `translateY(${barriere ? -5 : -14}%)` }, { transform: 'none' }], { duration: 360, iterations: 2, easing: 'ease-out' }); } });
    // Le petit et sa cible restent solidaires, même derrière la barrière.
    let position = 0, inclinaison = 0, vuBaisse = false, retard = 0;
    im.suivre = (parent, baisse, dt, calme) => {
      // Il regarde d'abord, puis imite : le geste du parent lui arrive un instant plus tard.
      if (baisse !== vuBaisse) { retard += dt; if (retard > .65) { vuBaisse = baisse; retard = 0; } } else retard = 0;
      baisse = vuBaisse; const dx = Math.max(-1,Math.min(1,(parent-x)*7));
      const cible = calme ? 0 : dx*(barriere ? .12 : .32)*(baisse ? 1 : .45);
      position = window.Marionnettes.vers(position,cible,3,dt);
      inclinaison = window.Marionnettes.vers(inclinaison,!calme && baisse ? 9 : 0,4,dt);
      const pas = Math.sin(position*31)**2*Math.min(1,Math.abs(position-cible)*20);
      zone.style.translate = im.style.translate = (100*position)+'% '+(-8*pas)+'%';
      im.style.rotate = inclinaison+'deg';
    };
    im.classList.add('en-atelier'); if (!barriere) return [im, zone];
    const devant = image(`images/${barriere[0]}.webp`); devant.className = 'morceau visible'; Object.assign(devant.style, A.place(barriere[1]), { zIndex: 0 }); im.style.zIndex = 0;      // sous la toile de son parent et sous les outils
    return [im, devant, zone];
  }

  /* --- La promenade du chat ---
     Des endroits de la ferme reliés par des chemins : il marche, s'assoit, regarde, puis repart. Quand on le touche, il s'arrête et parle. */
  const LIEUX = { maison: [.185, .440], chemin: [.255, .458], croix: [.300, .478], grange: [.375, .443], portes: [.500, .441], bas: [.275, .545], poules: [.185, .588], carre: [.262, .640], jardin: [.405, .600], pont: [.232, .760], fleurs: [.390, .775], banc: [.300, .800] };
  const ROUTES = [['maison', 'chemin'], ['chemin', 'croix'], ['chemin', 'grange'], ['grange', 'portes'], ['croix', 'bas'], ['bas', 'poules'], ['bas', 'carre'], ['carre', 'jardin'], ['carre', 'pont'], ['pont', 'banc'], ['banc', 'fleurs']];
  const FROID = ['maison', 'chemin', 'grange', 'portes'];
  let ici = 'maison';
  /* Le chat n'a pas de chemin là où il traverserait un objet posé par l'enfant, ou passerait devant alors qu'il est derrière. */
  function passages(f) {
    const T = window.Terrain, D = window.Amenager.tailles(f.saison), boites = f.amenagement.objets.filter((o) => D[o.id] && o.id !== 'dalles').map((o) => { const m = D[o.id], t = T.taille(m, o.x, o.y), l = m.corps[2] * t, k = m.corps[3] * t; return { x0: o.x - l / 2, x1: o.x + l / 2, y0: o.y - k, y1: o.y + .008 }; });
    const bien = ([x, y]) => !boites.some((b) => x + .017 > b.x0 && x - .017 < b.x1 && y > b.y0 && y < b.y1);
    const places = new Set(Object.keys(LIEUX).filter((n) => (f.saison !== 'hiver' || FROID.includes(n)) && bien(LIEUX[n])));
    return { places, routes: ROUTES.filter(([a, b]) => places.has(a) && places.has(b) && Array.from({ length: 21 }, (_, i) => LIEUX[a].map((v, k) => v + (LIEUX[b][k] - v) * i / 20)).every(bien)) };
  }
  function chat(f) {
    if (!S.a(f, 'chat')) return null; const robe = f.chat.robe || 'roux', base = `${IMG}`, { places, routes } = passages(f); if (!places.has(ici)) ici = [...places][0] || 'maison';
    const assis = image(`${base}chat-${robe}.webp`, '', 'assis'), pas = h('span.pas', { style: { backgroundImage: `url("${base}marche-${robe}.webp")` } }), e = h('div.chat-promeneur', { 'aria-hidden': 'false' }, assis, pas);
    let vivant = true, minuteur = 0, marche = null, attend = false;
    /* Plus petit au loin, comme tout ce qui est posé dans la ferme. */
    const grand = ([x, y]) => 3.8 * window.Terrain.taille({ pied: LIEUX.carre }, x, y), place = (q) => ({ left: `${q[0] * 100}%`, top: `${q[1] * 100}%`, width: `${grand(q)}%` }), poser = (q) => Object.assign(e.style, place(q)); poser(LIEUX[ici]);
    const plusTard = (fn, ms) => { clearTimeout(minuteur); minuteur = setTimeout(() => { if (vivant) fn(); }, ms); };
    const voisins = (n) => routes.filter((r) => r.includes(n)).map((r) => (r[0] === n ? r[1] : r[0]));
    function partir(venu) {
      if (attend || A.calme()) return; const L = voisins(ici); if (!L.length) return; const choix = L.filter((v) => v !== venu), but = (choix.length ? choix : L)[Math.floor(Math.random() * (choix.length || L.length))], [x0, y0] = LIEUX[ici], [x1, y1] = LIEUX[but], long = Math.hypot(x1 - x0, (y1 - y0) * .75);
      // Garder des foulées entières entre deux arrêts, plus courtes au loin.
      const duree = long / .022 * 1000, taille = (grand(LIEUX[ici]) + grand(LIEUX[but])) / 7.6;
      const cycles = Math.max(1, Math.round(duree / (800 * taille)));
      pas.style.animationDuration = duree / cycles + 'ms';
      e.classList.add('marche'); e.classList.toggle('gauche', x1 < x0); const pente = (y1 - y0) * .75 / Math.abs(x1 - x0 || .001); e.classList.toggle('descend', pente > .45); e.classList.toggle('monte', pente < -.45); marche = e.animate([place(LIEUX[ici]), place(LIEUX[but])], { duration: duree, easing: 'linear' });
      const d = ici; marche.onfinish = () => { marche = null; ici = but; poser(LIEUX[but]); if (Math.random() < .45 && voisins(but).length > 1) { partir(d); return; } e.classList.remove('marche'); plusTard(() => partir(d), A.entre(4000, 11000)); };
    }
    plusTard(() => partir(null), 2500);
    /* La bulle s'ouvre : il s'assoit et attend. */
    function parler() { if (marche) { const c = getComputedStyle(e), p = e.parentNode; e.style.left = `${parseFloat(c.left) / p.clientWidth * 100}%`; e.style.top = `${parseFloat(c.top) / p.clientHeight * 100}%`; e.style.width = `${parseFloat(c.width) / p.clientWidth * 100}%`; marche.pause(); } e.classList.remove('marche'); attend = true; plusTard(() => { attend = false; if (marche) { e.classList.add('marche'); marche.play(); } else partir(null); }, 7000); }
    return { e, parler, quitter() { vivant = false; clearTimeout(minuteur); if (marche) marche.cancel(); } };
  }

  window.Petits = { INFOS, presents, petit, ecranChat, naissance, renommer, surprise, surLaFerme, points, dansLAtelier, chat, ATELIER };
})();
