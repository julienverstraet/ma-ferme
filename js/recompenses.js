/* Les récompenses : chaque atelier terminé donne un panier, et les paniers s'échangent contre des surprises.
   Rien ne presse et rien ne se perd. Les prix sont dans js/sauvegarde.js (COUTS). */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const S = window.Sauvegarde, M = window.MorceauxRecompenses, IMG = 'images/recompenses/';

  /* dire : phrase affichée quand on reçoit la récompense. voir : [écran, bouton]. */
  const GROUPES = [
    { titre: 'Pour décorer la ferme', liste: [
      { id: 'fleurs', nom: 'Des fleurs', dire: 'Les fleurs sont devant ta maison ! Elles reviennent à chaque printemps.', neige: 'Tes fleurs dorment sous la neige, devant ta maison. Tu les verras au printemps !' },
      { id: 'nichoir', nom: 'Un nichoir', dire: 'Le nichoir est près de ta maison. Les petits oiseaux vont l’adorer !' },
      { id: 'guirlande', nom: 'Une guirlande', dire: 'La guirlande est accrochée sur la grange. C’est la fête !' },
      { id: 'girouette', nom: 'Une girouette', dire: 'La girouette est sur le toit de la grange. Elle montre d’où vient le vent.' },
    ] },
    { titre: 'Pour aménager ta ferme', voir: ['amenager', 'Le poser', 'main'], liste: [
      { id: 'fanions', nom: 'Des fanions', dire: 'Les petits drapeaux sont à toi ! Choisis où les poser dans ta ferme.' },
      { id: 'arche', nom: 'Une arche de roses', dire: 'L’arche de roses est à toi ! On peut passer dessous. Où vas-tu la mettre ?' },
      { id: 'piquenique', nom: 'Une table de pique-nique', dire: 'La table est prête, avec son parasol et sa tarte. Choisis un bel endroit !' },
      { id: 'charrette', nom: 'Une charrette fleurie', dire: 'La vieille charrette est repeinte en bleu et remplie de fleurs. Pose-la où tu veux !' },
      { id: 'tipi', nom: 'Un tipi', dire: 'Un tipi pour jouer et se reposer ! Trouve-lui un coin d’herbe.' },
      { id: 'balancoire', nom: 'Des balançoires', dire: 'Deux balançoires pour toi et tes amis ! Où vas-tu les installer ?' },
      { id: 'bassin', nom: 'Un bassin aux nénuphars', dire: 'Une petite grenouille s’est déjà installée dans ton bassin ! Choisis où le mettre.' },
      { id: 'ecureuil', nom: 'L’arbre de l’écureuil', dire: 'Où veux-tu poser son arbre ?' },
      { id: 'pigeonnier', nom: 'Un pigeonnier', dire: 'Les pigeons ont enfin leur maison ! Pose-la où tu veux.' },
      { id: 'fontaine', nom: 'Une fontaine', dire: 'L’eau coule déjà dans la fontaine ! Choisis sa place.' },
      { id: 'eolienne', nom: 'Une éolienne de ferme', dire: 'Quand le vent tourne cette roue, elle fait monter l’eau du puits. Où vas-tu la mettre ?' },
      { id: 'kiosque', nom: 'Un kiosque', dire: 'Un joli kiosque avec des lumières ! On pourra y faire la fête.' },
      { id: 'cabane', nom: 'Une cabane dans un arbre', dire: 'Une vraie cabane dans un arbre, avec une échelle et un toboggan !' },
      { id: 'montgolfiere', nom: 'Une montgolfière', dire: 'La plus belle surprise de la ferme : une montgolfière ! Pose-la où tout le monde la verra.' },
    ] },
    { titre: 'De nouveaux animaux', liste: [
      { id: 'lapins', animal: 'lapin', nom: 'Des lapins', dire: 'Les lapins sont arrivés ! {lapin} te regarde déjà.' },
      { id: 'oies', animal: 'oie', nom: 'Des oies', dire: 'Les oies sont arrivées à l’étang ! La plus grande s’appelle {oie}.', neige: 'Les oies sont arrivées ! L’étang est gelé : {oie} reste au chaud dans la petite maison.' },
      { id: 'chat', animal: 'chat', nom: 'Un chat', dire: 'Un chat est arrivé ! Il t’attend sur le perron de la maison. Va vite choisir son pelage.', voir: ['chat', 'Mon chat', 'jouer'] },
      { id: 'chevre', animal: 'chevre', nom: 'Une chèvre', dire: '{chevre} la chèvre est arrivée dans le pré !' },
      { id: 'poney', animal: 'poney', nom: 'Un poney', dire: '{poney} le poney est arrivé dans le pré !' },
    ] },
    { titre: 'Pour le potager', voir: ['potager', 'Le potager', 'pousse'], liste: [
      { id: 'radis', nom: 'Des radis', dire: 'Tu peux semer des radis au printemps, en été et en automne.' },
      { id: 'fraise', nom: 'Des fraises', dire: 'Tu peux planter des fraises au printemps et en été.' },
      { id: 'pois', nom: 'Des petits pois', dire: 'Tu peux semer des petits pois au printemps.' },
      { id: 'tournesol', nom: 'Des tournesols', dire: 'Tu peux semer des tournesols au printemps et en été.' },
    ] },
    { titre: 'Pour mieux travailler', liste: [
      { id: 'grand-arrosoir', nom: 'Un grand arrosoir', dire: 'Ce grand arrosoir mouille plus de plantes à la fois.', voir: ['potager', 'Le potager', 'pousse'] },
      { id: 'tracteur-bleu', nom: 'Un tracteur bleu', dire: 'Ton tracteur est maintenant tout bleu !', voir: ['champs', 'Les champs', 'jouer'] },
      { id: 'remorque', nom: 'Une remorque', dire: 'Avec cette remorque, chaque champ récolté te donne deux paniers !' },
      { id: 'grande-charrue', nom: 'Une grande charrue', dire: 'Cette grande charrue retourne une bande de terre plus large.', voir: ['champs', 'Les champs', 'jouer'] },
    ] },
  ];
  const TOUTES = GROUPES.flatMap((g) => g.liste);
  const ICONES = { lapins: 'lapin', oies: 'oie', chat: 'chat-roux' };
  const dessin = (id) => (S.GAGNES.includes(id) ? image(`images/amenagement/i-${id}.webp`, '', 'icone') : icone(ICONES[id] || id));
  const nombre = (n) => `${n} panier${n > 1 ? 's' : ''}`;

  /* Ce que raconte chaque animal, une phrase à la fois. */
  const ANIMAUX = {
    lapin: { bruit: 'lapin', phrases: [
      { texte: 'Je m’appelle {lapin}. Mes grandes oreilles entendent tout, même un tout petit bruit.', source: 'https://fr.vikidia.org/wiki/Lapin' },
      { texte: 'Quand un bébé lapin naît, il n’a pas de poils et ses yeux sont fermés.', source: 'https://fr.vikidia.org/wiki/Lapin' },
      { texte: 'Le bébé du lapin s’appelle le lapereau. Sa maman lui donne du lait pendant plusieurs semaines.', source: 'https://fr.vikidia.org/wiki/Lapin' }] },
    oie: { bruit: 'oie', phrases: [
      { texte: 'Je m’appelle {oie}. Comme les canards, les oies aiment beaucoup l’eau.', source: 'https://fr.vikidia.org/wiki/Oie_domestique' },
      { texte: 'Il y a très longtemps, des oies ont prévenu les habitants de Rome que des ennemis arrivaient !', source: 'https://fr.vikidia.org/wiki/Oie_domestique' }] },
    chat: { bruit: 'chat', phrases: [
      { texte: 'Je m’appelle {chat}. La nuit, je vois très bien, même avec un tout petit peu de lumière.', source: 'https://fr.vikidia.org/wiki/Chat' },
      { texte: 'Miaou ! Je peux dormir seize heures par jour. Et toi ?', source: 'https://fr.vikidia.org/wiki/Chat' },
      { texte: 'Mes griffes rentrent et sortent quand je veux. Pour marcher, je les range.', source: 'https://fr.vikidia.org/wiki/Chat' },
      { texte: 'Je sens mes croquettes de très loin, même à travers un mur !', source: 'https://fr.vikidia.org/wiki/Chat' }] },
    chevre: { bruit: 'chevre', phrases: [
      { texte: 'Je m’appelle {chevre}. Je suis très agile : je peux grimper sur les rochers !', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
      { texte: 'Avec le lait de la chèvre, on fait de nombreux fromages.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' },
      { texte: 'Le papa s’appelle le bouc, et le petit s’appelle le chevreau.', source: 'https://fr.vikidia.org/wiki/Ch%C3%A8vre' }] },
    poney: { bruit: 'sabots', phrases: [
      { texte: 'Je m’appelle {poney}. Même quand il est grand, un poney reste plus petit qu’un cheval.', source: 'https://fr.vikidia.org/wiki/Poney' },
      { texte: 'Le petit du poney s’appelle le poulain. Il grandit onze mois dans le ventre de sa maman.', source: 'https://fr.vikidia.org/wiki/Poney' },
      { texte: 'Mes sabots sont comme de très gros ongles.', source: 'https://fr.vikidia.org/wiki/Cheval' }] },
  };
  const tours = {};
  function parler(animal) {
    const a = ANIMAUX[animal], n = tours[animal] || 0; tours[animal] = (n + 1) % a.phrases.length;
    /* La chèvre bêle comme le mouton, un peu plus haut. */
    if (a.bruit === 'chevre') window.Sons.jouer('mouton', .6, 1.3); else window.Sons.jouer(a.bruit);
    return a.phrases[n].texte;
  }

  /* --- Dans les décors --- */
  const couche = (nom, pos) => { const im = image(`${IMG}${nom}.webp`); im.className = 'couche'; im.dataset.nom = nom; Object.assign(im.style, window.Atelier.place(pos)); return im; };
  /* En hiver, les fleurs dorment sous la neige et les oies quittent l'étang gelé. */
  const cachee = (id, saison) => saison === 'hiver' && (id === 'fleurs' || id === 'oies');
  let nouvelle = null;      // la surprise que l'on vient de recevoir : elle brille quelques secondes sur la ferme
  function surLaFerme(f) {
    const neuve = nouvelle; nouvelle = null;
    const L = Object.keys(M.ferme).filter((id) => S.a(f, id) && !cachee(id, f.saison)).map((id) => { const im = couche('ferme-' + id, M.ferme[id].pos); if (id === neuve) im.classList.add('nouvelle'); return im; });
    if (f.saison === 'printemps' && S.a(f, 'tracteur-bleu')) L.push(couche('tracteur-ferme', M['tracteur-ferme'].pos));
    return L;
  }
  function points(f) {
    return TOUTES.filter((r) => r.animal && M.ferme[r.id] && S.a(f, r.id) && !cachee(r.id, f.saison)).map((r) => {
      const [x, y, l, k] = M.ferme[r.id].corps;
      return { x: x + l / 2, y: y + k / 2, r: Math.max(l, .05), animal: r.animal, forme: 'ferme-' + r.id, dire: () => parler(r.animal) };
    });
  }
  /* Dans le pré : l'image de l'animal, et une zone à toucher. dire(phrase) l'affiche. */
  function dansLePre(f, avecNoms, dire) {
    return TOUTES.filter((r) => r.animal && M.ferme[r.id] && S.a(f, r.id) && !cachee(r.id, f.saison)).flatMap((r) => {
      const { pos, corps } = M.pre[r.id], im = couche('pre-' + r.id, pos);
      const zone = h('button.zone.corps', { type: 'button', 'aria-label': f.noms[r.animal], style: window.Atelier.place(corps), onclick: () => {
        dire(avecNoms(parler(r.animal)));
        if (!window.Atelier.calme()) im.animate([{ transform: 'none' }, { transform: 'translateY(-3%)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
      } });
      return [im, zone];
    });
  }

  /* --- La page --- */
  function corps(f, jeu) {
    const libres = S.paniers(f), suivante = TOUTES.filter((r) => !S.a(f, r.id)).sort((a, b) => S.COUTS[a.id] - S.COUTS[b.id])[0];
    const dire = !suivante ? 'Bravo, tu as toutes les surprises !' : libres >= S.COUTS[suivante.id] ? `Tu as ${nombre(libres)}. Choisis une surprise !` : `Tu as ${nombre(libres)}. Finis un travail à la ferme pour en gagner un.`;
    const carte = (r, g) => {
      const cout = S.COUTS[r.id], ama = S.a(f, r.id), manque = cout - libres;
      return h('div.carte.ferme.surprise' + (ama ? '.ici' : ''), {}, h('div.dessin', {}, dessin(r.id)),
        h('div', {}, h('h2', {}, r.nom), ama ? null : h('p.prix', {}, trace('panier'), nombre(cout))),
        ama ? h('p.maintenant', {}, trace('ok'), 'À toi') : manque > 0 ? h('p.maintenant.encore', {}, `Encore ${nombre(manque)}`)
          : bouton('Choisir', 'cadeau', () => recevoir(r, r.voir || g.voir || (r.animal && r.id !== 'lapins' && r.id !== 'oies' ? ['pre', 'Le pré', 'jouer'] : ['ferme', 'La ferme', 'jouer']))));
    };
    function recevoir(r, [ecran, nom, ic]) {
      if (!S.obtenir(f, r.id)) return;
      jeu.enregistrer(); window.Sons.jouer('reussite');
      /* Un animal reçoit d'abord son nom. Le chat attend que l'enfant ait choisi son pelage, sur le perron. */
      const fete = () => {
        const phrase = jeu.avecNoms(cachee(r.id, f.saison) ? r.neige : r.dire), boite = h('div.decouverte.cadeau', { role: 'dialog', 'aria-modal': 'true', 'aria-label': r.nom, tabindex: '-1' },
          dessin(r.id), h('header', {}, h('h2', {}, r.nom), ecouter(phrase, 'la phrase')), h('p.question', {}, phrase),
          h('div.rangee', {}, bouton('Les surprises', 'cadeau', jeu.rejouer, '.doux'), bouton(nom, ic, () => { nouvelle = r.id; jeu.aller(ecran); })));
        document.querySelector('#jeu > .ecran').append(h('div.voile.fixe', {}, boite)); boite.focus({ preventScroll: true });
      };
      if (r.animal && r.id !== 'chat' && !f.connus.includes(r.animal)) window.Noms.nommer(document.querySelector('#jeu > .ecran'), r.animal, { ferme: f, portrait: jeu.portrait, enregistrer: jeu.enregistrer }, fete); else fete();
    }
    const toutes = GROUPES.flatMap((g) => g.liste.map((r) => [r, g])), rayon = (titre, L) => (L.length ? h('section', {}, h('h2.titre-groupe', {}, titre), h('div.corps.quatre', {}, L.map(([r, g]) => carte(r, g)))) : null);
    /* Tout est débloqué : une seule invitation, que l'on peut refermer. « Mes projets » reste ensuite en bas de la page. */
    const inviter = !suivante && !f.projets.invites.includes('surprises'), noter = () => { if (!f.projets.invites.includes('surprises')) { f.projets.invites.push('surprises'); jeu.enregistrer(); } }, DIT = 'Prépare un marché, un bonnet ou une devinette.';
    const porte = () => bouton('Mes projets', 'suite', () => { noter(); jeu.aller('projets'); }, inviter ? '' : '.doux');
    const bande = suivante ? null : inviter ? h('div.carte.missions-finies', {}, icone('l-marche'), h('div', {}, h('h2', {}, 'À toi d’inventer !'), h('p', {}, DIT)), ecouter(DIT, 'l’invitation'),
      h('div.rangee', {}, porte(), bouton('Plus tard', 'fermer', () => { noter(); bande.replaceWith(h('div.rangee.milieu', {}, porte())); }, '.doux'))) : h('div.rangee.milieu', {}, porte());
    return h('div.corps', {}, h('div.consigne.centre', { role: 'status' }, h('p', {}, dire), ecouter(dire, 'la consigne')), bande,
      rayon('À découvrir', toutes.filter(([r]) => !S.a(f, r.id)).sort(([a], [b]) => S.COUTS[a.id] - S.COUTS[b.id])), rayon('Déjà chez moi', toutes.filter(([r]) => S.a(f, r.id))));
  }

  window.Recompenses = { parler, GROUPES, TOUTES, ANIMAUX, corps, surLaFerme, points, dansLePre, nombre, couche };
})();
