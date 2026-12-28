/* Les noms des animaux, donnés au fur et à mesure : une carte à la première rencontre, une seule à la fois.
   f.connus (js/sauvegarde.js) : les animaux déjà rencontrés. Pour changer d'avis : la page « Mes animaux », dans la maison.
   Trois noms à toucher et à entendre ; le clavier ne s'ouvre que si l'enfant veut écrire. Tant qu'il n'a rien choisi, l'animal garde le nom proposé. */
(function () {
  'use strict';
  const { h, trace, bouton, ecouter } = window.Interface;
  const S = window.Sauvegarde;

  /* [phrase, il ou elle, noms proposés] */
  const ELLE = 'Comment s’appelle-t-elle ?', IL = 'Comment s’appelle-t-il ?';
  const ANIMAUX = {
    marguerite: ['Voici ta vache. Elle donne du bon lait.', ELLE, ['Marguerite', 'Pâquerette', 'Violette']],
    caramel: ['Voici une poule rousse. Elle adore gratter la terre.', ELLE, ['Caramel', 'Cannelle', 'Carotte']],
    plume: ['Voici une poule toute blanche.', ELLE, ['Plume', 'Neige', 'Perle']],
    reglisse: ['Voici une poule noire. Ses plumes brillent au soleil.', ELLE, ['Réglisse', 'Myrtille', 'Olive']],
    noisette: ['Voici une poule marron. Elle est très curieuse.', ELLE, ['Noisette', 'Châtaigne', 'Cacao']],
    rubis: ['Voici une poule à la queue noire.', ELLE, ['Rubis', 'Coquette', 'Capucine']],
    chien: ['Voici ton chien. Il va apprendre plein de choses avec toi.', IL, ['Filou', 'Pirate', 'Oscar']],
    chat: ['Voici ton chat. Il aime déjà cette maison.', IL, ['Mistigri', 'Minou', 'Pacha']],
    lapin: ['Voici ton lapin. Il est venu avec ses amis.', IL, ['Câlin', 'Grignote', 'Velours']],
    oie: ['Voici ton oie. Elle est venue avec son amie.', ELLE, ['Blanchette', 'Duchesse', 'Colette']],
    chevre: ['Voici ta chèvre. Elle grimpe partout !', ELLE, ['Biquette', 'Clochette', 'Églantine']],
    poney: ['Voici ton poney. Il aime les carottes et les promenades.', IL, ['Éclair', 'Tonnerre', 'Bijou']],
  };
  /* Où l'on rencontre chaque animal. Au poulailler, une seule poule par visite. */
  const CHEZ = { etable: ['marguerite'], poulailler: ['caramel', 'plume', 'reglisse', 'noisette', 'rubis'], chien: ['chien'], niche: ['chien'], chat: ['chat'], lapins: ['lapin'], oies: ['oie'], chevre: ['chevre'], poney: ['poney'] };

  /* La carte. o : { titre, dessin, phrase, question, noms, nom : nom actuel, boutons : [texte, icône, suite(nom), classe] } */
  function carte(parent, o) {
    let nom = o.nom; const phrase = `${o.phrase} ${o.question}`.trim(), voile = h('div.voile.fixe.rencontre');
    const champ = h('input.champ', { type: 'text', hidden: '', 'aria-label': 'Son nom', maxlength: S.LONGUEUR_NOM, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', value: nom, oninput: () => { nom = S.texte(champ.value); maj(); }, onkeydown: (ev) => { if (ev.key === 'Enter') champ.blur(); } });
    const autre = !o.noms.includes(nom), choix = [...(autre && nom ? [nom] : []), ...o.noms].slice(0, 3);
    const boutons = choix.map((n) => h('button.nom-propose', { type: 'button', role: 'radio', onclick: () => { nom = champ.value = n; champ.hidden = true; ecrire.hidden = false; window.Voix.dire(n, () => {}); maj(); } }, n));
    const ecrire = h('button.pastille.doux', { type: 'button', onclick: () => { champ.hidden = false; ecrire.hidden = true; champ.value = ''; nom = ''; maj(); champ.focus(); } }, trace('crayon'), 'J’écris son nom');
    const maj = () => boutons.forEach((b, i) => b.setAttribute('aria-checked', String(choix[i] === nom)));
    const boite = h('div.decouverte.carte-nom', { role: 'dialog', 'aria-modal': 'true', 'aria-label': o.titre, tabindex: '-1' },
      h('header', {}, h('h2', {}, o.titre), ecouter(phrase, 'la phrase')),
      h('div.berceau', {}, h('div.portrait-nom', {}, o.dessin), h('div', {}, h('p.question', {}, phrase), h('div.noms-proposes', { role: 'radiogroup', 'aria-label': 'Des noms' }, boutons, ecrire), champ)),
      h('div.rangee.fin', {}, o.boutons.map(([texte, ic, suite, classe]) => bouton(texte, ic, () => { window.Voix.arreter(); voile.remove(); suite(nom || o.nom); }, classe || ''))));
    voile.append(boite); parent.append(voile); maj(); boite.focus({ preventScroll: true }); return voile;
  }

  const espece = (id) => window.Donnees.ANIMAUX.find((a) => a.id === id).espece;
  /* jeu : { ferme, portrait, enregistrer }. suite : après le choix. */
  function nommer(parent, id, jeu, suite) {
    const f = jeu.ferme, [phrase, question, noms] = ANIMAUX[id], connu = f.connus.includes(id);
    return carte(parent, { titre: connu ? espece(id) : 'Une rencontre !', dessin: jeu.portrait(id), phrase: connu ? '' : phrase, question, noms, nom: f.noms[id],
      boutons: [['C’est son nom !', 'ok', (nom) => { f.noms[id] = S.texte(nom) || f.noms[id]; S.rencontrer(f, id); jeu.enregistrer(); window.Sons.jouer('juste'); suite(); }, '.premier']] });
  }
  /* En entrant dans un atelier : le premier animal que l'enfant ne connaît pas encore. Jamais par-dessus une découverte ni pendant un geste. */
  function rencontre(ecran, lieu, jeu) {
    const f = jeu.ferme, id = (CHEZ[lieu] || []).find((a) => !f.connus.includes(a)); if (!id || (id === 'chien' && !f.chien.robe) || (id === 'chat' && !f.chat.robe)) return () => {};
    const t = setTimeout(() => { if (ecran.isConnected && !ecran.querySelector('.voile, .decouverte')) nommer(ecran, id, jeu, jeu.rejouer); }, 500); return () => clearTimeout(t);
  }

  /* --- Mes animaux --- */
  function page(f, jeu) {
    const L = window.Donnees.ANIMAUX.filter((a) => f.connus.includes(a.id)), petits = window.Petits.presents(f), grands = f.petits.grands, reste = window.Donnees.ANIMAUX.filter((a) => !a.cadeau && !a.si).length - L.filter((a) => !a.cadeau && !a.si).length;
    const fiche = (dessin, nom, texte, action) => h('button.carte.animal', { type: 'button', 'aria-label': `${nom}, ${texte} : changer son nom`, onclick: action }, dessin, h('span', {}, h('b', {}, nom), h('small', {}, texte)), trace('crayon'));
    const ecran = () => document.querySelector('#jeu > .ecran');
    return h('div.corps', {}, L.length + petits.length ? h('p.note', {}, 'Touche un animal pour changer son nom.') : null,
      h('div.corps.animaux', {}, L.map((a) => fiche(jeu.portrait(a.id), f.noms[a.id], a.espece, () => nommer(ecran(), a.id, jeu, jeu.rejouer))), petits.map((e) => fiche(window.Interface.icone('petit-' + e), f.petits.la[e].nom, window.Petits.INFOS[e].nom, () => window.Petits.renommer(ecran(), e, jeu)))),
      reste > 0 ? h('p.note', {}, L.length ? `Encore ${reste} ${reste > 1 ? 'animaux' : 'animal'} à rencontrer, à l’étable ou au poulailler.` : 'Tu n’as encore rencontré aucun animal. Va voir à l’étable et au poulailler !') : null,
      grands.length ? h('div.carte.grands', {}, h('h2', {}, 'Devenus grands'), h('div.liste-grands', {}, grands.map((g) => h('span', {}, window.Interface.icone('petit-' + g.e), g.nom)))) : null);
  }

  window.Noms = { ANIMAUX, CHEZ, carte, nommer, rencontre, page };
})();
