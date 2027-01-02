/* La fête de la ferme : une invitation, de temps en temps, pour profiter de ce que l'on a déjà fait. Décorer l'étal, choisir sa tenue, garder une vue : chaque geste est facultatif, rien n'est à gagner ni à payer. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, P = window.Projets;
  const MOTS = ['Quelle belle fête ! Merci de nous avoir invités.', 'On est venus de tout le village pour te voir !', 'Ça sent bon le pain chaud, ici !', 'Je n’ai jamais vu une aussi jolie place.'];

  /* Sur « Mes projets » : elle revient quand de nouvelles réalisations donnent quelque chose à montrer. */
  function invitation(f, jeu) {
    /* Pas encore de fête : on dit comment l'avoir. */
    if (!P.feteOuverte(f)) { const n = P.avantFete(f), dit = !f.projets.fete ? 'Termine un projet, et tu pourras faire la fête avec le village !' : n > 1 ? `Termine encore ${n} projets, et le village reviendra faire la fête !` : 'Termine encore un projet, et le village reviendra faire la fête !'; return h('p.promesse-fete', {}, icone('guirlande'), h('span', {}, dit), ecouter(dit, 'la phrase')); }
    const texte = 'La fête de la ferme. Le village veut voir ce que tu as fait !';
    return h('div.carte.invitation-fete', {}, icone('guirlande'), h('div', {}, h('h2', {}, 'La fête de la ferme'), h('p', {}, 'Le village veut voir ce que tu as fait !')), ecouter(texte, 'l’invitation'), bouton('J’y vais', 'jouer', () => { window.Voix.arreter(); jeu.aller('fete'); }, '.premier'));
  }

  function ecran(jeu) {
    const f = jeu.ferme, decor = h('div.decor', {}, image('images/decors/4x3/village.webp', 'La place du village, un jour de fête'), window.Village.dessinDecor(f.projets.village.decor)), consigne = A.consigne();
    const moi = h('div.hote', {}), e = h('section.ecran.scene.atelier.panneau.au-village.la-fete', {}, decor, h('header.haut', {}, jeu.retour, consigne)); let vivant = true, tour = 0, panneau = null;
    e.cadre = [0, .96]; e.quitter = () => { vivant = false; }; const plusTard = (fn, ms) => setTimeout(() => { if (vivant) fn(); }, A.calme() ? Math.min(ms, 200) : ms);
    if (P.feteOuverte(f)) { f.projets.fete = P.realisations(f); jeu.enregistrer(); }
    const amis = [S.a(f, 'chat') && 'chat-' + (f.chat.robe || 'roux'), f.chien.robe && 'chien-' + f.chien.robe].filter(Boolean).map((id, i) => { const im = icone(id); im.className = 'invite-animal'; im.style.left = [30, 41][i] + '%'; return im; });
    const habiller = () => moi.replaceChildren(jeu.avatar(f.avatar, '', f)); habiller(); decor.append(moi, ...amis);
    const DIT = 'La place est à toi ! Touche ce que tu veux faire.'; consigne.dire(DIT);

    function tenue() {
      if (panneau) return; const fermer = () => { window.Voix.arreter(); panneau.remove(); panneau = null; }, mettre = (m) => { S.porter(f, m); jeu.enregistrer(); window.Sons.jouer('juste'); habiller(); fermer(); }, L = f.projets.bonnet.favoris;
      panneau = h('div.voile.clair', {}, h('div.decouverte.large', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Ma tenue' }, h('header', {}, h('h2', {}, 'Ma tenue de fête'), ecouter(L.length ? 'Choisis ton chapeau ou un de tes bonnets.' : 'Ton chapeau te va bien. Tu peux aussi tricoter un bonnet.', 'la phrase'), h('button.fermer', { type: 'button', 'aria-label': 'Fermer', onclick: fermer }, trace('fermer'))),
        h('div.tenues', {}, h('button.tenue', { type: 'button', 'aria-label': 'Mon chapeau de paille', onclick: () => mettre(null) }, icone('e-chapeau')), L.map((m, i) => h('button.tenue', { type: 'button', 'aria-label': `Mon bonnet ${i + 1}`, onclick: () => mettre(m) }, window.Bonnet.image(m)))),
        L.length ? null : h('div.rangee.fin', {}, bouton('Tricoter un bonnet', 'main', () => jeu.aller('tricot'), '.doux'))));
      e.append(panneau); panneau.querySelector('.tenue').focus({ preventScroll: true });
    }
    /* Trois fêtes, selon ce que l'enfant a vraiment fait : goûter ce qu'il a préparé, porter ses bonnets, regarder ses souvenirs. Les voisins reviennent autant de fois que l'on veut. */
    const b = f.projets.bonnet.favoris, paires = [...f.projets.album.paires, f.projets.album.derniere].filter((q) => q && q.apres), servies = f.projets.village.traces;
    const THEMES = [servies.length && ['gouter', 'Le goûter', 'Les voisins goûtent tes produits.', 'panier'], b.length && ['creations', 'Les créations', 'Les voisins portent tes bonnets.', 'main'], paires.length && ['souvenirs', 'Les souvenirs', 'Les voisins regardent tes deux vues.', 'photo']].filter(Boolean);
    const DITS = { gouter: ['Ça sent bon ! On peut goûter ?', 'C’est toi qui as préparé tout ça ? Bravo !'], creations: ['Regarde, je porte ton bonnet !', 'Tes rayures sont très belles !'], souvenirs: ['Oh, ta ferme a bien changé !', 'Quel beau souvenir !'] };
    let scene = [];
    function inviter(theme = null) {
      scene.forEach((x) => x.remove()); scene = []; const n = tour++, qui = [1, 2, 3, 4].filter((x) => x !== f.avatar), t = (DITS[theme] || MOTS)[theme ? n % 2 : n % MOTS.length];
      const L = [0, 1].map((i) => { const a = qui[(n + i) % 3], im = image(`images/avatars/avatar${a}.webp`, '', 'habitant'); im.classList.add('voisin-' + i); if (theme === 'creations') window.Bonnet.habiller(a, b[(n + i) % b.length]).then((u) => { im.src = u; }, () => {}); return im; }); scene.push(...L); decor.append(...L);
      if (theme === 'gouter') { const q = P.idee(servies[n % servies.length]); P.articles(servies[n % servies.length]).forEach((k, i) => { const l = .07, [x, y] = window.Village.COMPTOIR[i], im = window.Reserve.dessin(k); im.className = 'produit'; Object.assign(im.style, A.place([x - l / 2, y - l * 1.16 + .022, l, l * 4 / 3]), { zIndex: 7 }); scene.push(im); decor.append(im); plusTard(() => { im.classList.add('emporte'); window.Sons.jouer('prendre', .5); }, 2400 + i * 600); }); if (q && n % 2) plusTard(() => consigne.dire(`« ${q.dit} »`, q.dit), 4200); }
      if (theme === 'souvenirs') { const q = paires[n % paires.length], v = (x, nom) => h('figure', {}, window.Paires.vue(q.sujet, x, q.cadre), h('figcaption', {}, nom)), c = h('div.cadre-fete', {}, v(q.avant, 'Avant'), v(q.apres, 'Après')); scene.push(c); decor.append(c); }
      window.Sons.jouer('reussite'); setTimeout(() => L.forEach((im) => im.classList.add('la')), 40); consigne.dire(`« ${t} »`, t); if (S.a(f, 'chat')) plusTard(() => window.Sons.jouer('chat', .5), 900); if (f.chien.robe) plusTard(() => window.Sons.jouer('chien', .4), 1500);
      if (!A.calme()) amis.forEach((im, i) => im.animate([{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], { duration: 420, iterations: 3, delay: 500 + i * 260, easing: 'ease-out' }));
    }
    function choisir() {
      if (panneau) return; if (THEMES.length < 2) { inviter(THEMES.length ? THEMES[0][0] : null); return; } const fermer = () => { window.Voix.arreter(); panneau.remove(); panneau = null; }, dit = 'Quelle fête veux-tu faire ?';
      panneau = h('div.voile.clair', {}, h('div.decouverte.large', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'La fête' }, h('header', {}, icone('guirlande'), h('h2', {}, dit), ecouter(`${dit} ${THEMES.map((x) => `${x[1]}. ${x[2]}`).join(' ')}`, 'la phrase'), h('button.fermer', { type: 'button', 'aria-label': 'Fermer', onclick: fermer }, trace('fermer'))),
        h('div.trois-champs' + (THEMES.length === 2 ? '.deux' : ''), {}, THEMES.map(([id, nom, texte, ic]) => h('button.champ-carte', { type: 'button', 'data-theme': id, onclick: () => { fermer(); inviter(id); } }, trace(ic), h('b', {}, nom), h('span', {}, texte))))));
      e.append(panneau); panneau.querySelector('.champ-carte').focus({ preventScroll: true });
    }
    const geste = (nom, ic, fn, classe = '') => h('button.pastille' + classe, { type: 'button', onclick: fn }, trace(ic), nom);
    e.append(h('div.rangee.amenager-barre.gestes-fete', {}, geste('Mon étal', 'fleur', () => jeu.aller('village', 'etal')), geste('Ma tenue', 'main', tenue), geste('Une photo', 'photo', () => { if (!panneau) window.Album.photo(e, { ferme: f, lieu: 'village', enregistrer: jeu.enregistrer }); }), bouton('La fête !', 'cadeau', choisir, '.premier')));
    e.essai = { inviter, tenue, choisir }; return e;
  }
  window.Fete = { ecran, invitation };
})();
