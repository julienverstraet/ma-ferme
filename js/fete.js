/* La fête de la ferme : une invitation, de temps en temps, pour profiter de ce que l'on a déjà fait. Décorer l'étal, choisir sa tenue, garder une vue : chaque geste est facultatif, rien n'est à gagner ni à payer. */
(function () {
  'use strict';
  const { h, trace, image, icone, bouton, ecouter } = window.Interface;
  const A = window.Atelier, S = window.Sauvegarde, P = window.Projets;
  const MOTS = ['Quelle belle fête ! Merci de nous avoir invités.', 'On est venus de tout le village pour te voir !', 'Ça sent bon le pain chaud, ici !', 'Je n’ai jamais vu une aussi jolie place.'];

  /* Sur « Mes projets » : elle revient quand de nouvelles réalisations donnent quelque chose à montrer. */
  function invitation(f, jeu) {
    if (!P.feteOuverte(f)) return '';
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
    /* Les voisins arrivent, autant de fois que l'on veut. */
    function inviter() {
      if (decor.querySelector('.habitant')) return; const qui = [1, 2, 3, 4].filter((n) => n !== f.avatar), t = MOTS[tour % MOTS.length], L = [0, 1].map((i) => { const im = image(`images/avatars/avatar${qui[(tour + i) % 3]}.webp`, '', 'habitant'); im.classList.add('voisin-' + i); return im; }); tour++; decor.append(...L);
      window.Sons.jouer('reussite'); setTimeout(() => L.forEach((im) => im.classList.add('la')), 40); consigne.dire(`« ${t} »`, t); if (S.a(f, 'chat')) plusTard(() => window.Sons.jouer('chat', .5), 900); if (f.chien.robe) plusTard(() => window.Sons.jouer('chien', .4), 1500);
      if (!A.calme()) amis.forEach((im, i) => im.animate([{ transform: 'none' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], { duration: 420, iterations: 3, delay: 500 + i * 260, easing: 'ease-out' }));
    }
    const geste = (nom, ic, fn, classe = '') => h('button.pastille' + classe, { type: 'button', onclick: fn }, trace(ic), nom);
    e.append(h('div.rangee.amenager-barre.gestes-fete', {}, geste('Mon étal', 'fleur', () => jeu.aller('village', 'etal')), geste('Ma tenue', 'main', tenue), geste('Une photo', 'photo', () => { if (!panneau) window.Album.photo(e, { ferme: f, lieu: 'village', enregistrer: jeu.enregistrer }); }), bouton('La fête !', 'cadeau', inviter, '.premier')));
    e.essai = { inviter, tenue }; return e;
  }
  window.Fete = { ecran, invitation };
})();
