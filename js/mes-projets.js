/* « Mes projets » : trois idées qui ne s'épuisent pas. Une carte dit la question, montre le résultat et le prochain geste.
   Un projet commencé ouvre une fiche : ce qui est fait, où l'on en est, ce qui vient. Les règles sont dans js/projets.js. */
(function () {
  'use strict';
  const { h, trace, image, bouton, ecouter } = window.Interface;
  const P = window.Projets, S = window.Sauvegarde, R = () => window.Reserve;
  const CARTES = { village: ['Le marché du village', 'Que veux-tu préparer ?'], bonnet: ['De la laine au bonnet', 'Quel bonnet veux-tu porter ?'], album: ['L’album vivant', 'Qu’est-ce qui a changé ?'] };
  const minuscule = (t) => t.replace(/^./, (x) => x.toLowerCase());

  /* Les étapes de chaque famille : [nom, tracé, ce que l'on revoit quand elle est faite]. */
  function etapes(f, famille) {
    const q = f.projets;
    if (famille === 'village') {
      const c = q.village.cours, i = P.IDEES[c.id], el = P.ELEMENTS[i.trace], quoi = Object.entries(i.besoin).map(([k, n]) => R().compter(k, n)).join(', ').replace(/, ([^,]*)$/, ' et $1');
      const rang = { preparer: 0, charger: 1, route: 2, installer: 3, servi: 4 }[c.etape];
      return [rang, [['Choisir', 'idee', `Tu as choisi « ${i.nom} ». ${i.demande}`], ['Préparer', 'panier', `Tu as préparé ${quoi}. Ils sont dans ta réserve.`], ['Charger', 'entrer', `Tes caisses sont rangées : ${c.plan.map((x) => (x === null ? '' : i.caisses[x].nom)).filter(Boolean).join(', ')}.`], ['Rouler', 'route', 'Ta remorque est arrivée au village.'], ['Installer', 'reposer', `Tu as installé ${minuscule(el.nom)} et posé les produits.`], ['Servir', 'ok', i.dit]], 1];
    }
    if (famille === 'bonnet') {
      const c = q.bonnet.cours, rang = ['trier', 'filer', 'composer', 'finir', 'fini'].indexOf(c.etape);
      return [rang, [['Choisir', 'idee', `${P.FORMES[c.forme]}. ${P.REGLES[c.regle][1]}${c.laine === 'pret' ? ' La laine est prêtée.' : ' Avec ta laine.'}`], ['Trier', 'main', 'Tu as enlevé tous les brins de paille.'], ['Filer', 'retourner', 'Ta laine est devenue un long fil.'], ['Tricoter', 'points', `Tes rayures : ${c.bandes.filter(Boolean).map((x) => P.LAINES[x][0]).join(', ')}.`], ['Finir', 'etoile', 'Ton bonnet est fini.'], c.laine === 'pret' ? ['Garder', 'ok', 'Ton modèle est prêt à garder.'] : ['Porter', 'ok', 'Ton bonnet est prêt à porter.']], 1];
    }
    const c = q.album.cours; return [c.apres ? 1 : 0, [['Première vue', 'photo', `Ta première vue est gardée : ${minuscule(P.SUJETS[c.sujet])}.`], ['Changer', 'main', 'Tu as changé quelque chose dans ta ferme.'], ['Comparer', 'loupe', 'Tu as trouvé la différence.']], 1];
  }

  function fiche(f, famille, jeu) {
    const a = P.avancement(f, famille), [rang, L] = etapes(f, famille), ici = Math.min(L.length - 1, rang + 1), phrase = `${a.nom}. Maintenant : ${minuscule(a.geste)}.`;
    const mot = h('p.question', { role: 'status' }, `Maintenant : ${minuscule(a.geste)}.`), vus = [ici - 1, ici, ici + 1].filter((i) => i >= 0 && i < L.length);
    const fermer = () => { window.Voix.arreter(); voile.remove(); const b = document.querySelector(`[data-projet="${famille}"]`); if (b) b.focus({ preventScroll: true }); }, c = f.projets[famille].cours, fini = famille === 'bonnet' ? c.etape === 'fini' : famille === 'village' && c.etape === 'servi';      // un ouvrage fini se garde : on ne propose pas de le laisser
    const vignette = (i) => { const [nom, ic, revoir] = L[i], fait = i < ici, contenu = [h('i', {}, trace(fait ? 'ok' : ic)), h('b', {}, nom), h('small', {}, fait ? 'Fait' : i === ici ? 'Ici' : 'Ensuite')];
      return fait ? h('button.vignette.faite', { type: 'button', 'aria-label': `${nom}, fait : revoir`, onclick: () => { mot.textContent = revoir; window.Voix.dire(revoir); } }, contenu) : h('div.vignette' + (i === ici ? '.ici' : '.ensuite'), {}, contenu); };
    const autre = () => {
      if (famille === 'village') { jeu.autres(); return; }      // regarder ne change rien
      const perdu = famille === 'album' ? 'Ta ferme ne change pas. Tes paires gardées restent dans le carnet.' : c.laine === 'pret' ? 'La laine prêtée repart. Tes bonnets gardés restent à toi.' : P.laineEntiere(c) ? 'Ta laine retourne dans ta réserve. Tes bonnets gardés restent à toi.' : 'Ta laine est déjà filée : elle partira avec ce bonnet. Si tu préfères, touche « Annuler » : ton bonnet t’attend ici.';
      jeu.demander('Voir une autre idée ?', perdu, 'Oui, changer', 'retourner', () => {
        const r = jeu.valider((g) => { if (famille === 'bonnet') return S.abandonnerBonnet(g); g.projets.album.cours = null; return true; });
        if (r === 'oui') jeu.ouvrir(famille); else if (r === 'non') { mot.textContent = 'Ta réserve de laine est pleine. Utilise un peu de laine, puis reviens.'; } else if (r === 'echec') mot.textContent = 'Ce n’est pas encore gardé. Rien n’est perdu, essaie encore.';
      });
    };
    const voile = h('div.voile.clair.fixe', { onclick: (ev) => { if (ev.target === voile) fermer(); } }, h('div.decouverte.large.fiche-projet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': a.nom },
      h('header', {}, h('h2', {}, a.nom), ecouter(phrase, 'la fiche'), h('button.fermer', { type: 'button', 'aria-label': 'Fermer', onclick: fermer }, trace('fermer'))),
      h('div.trois-vignettes', {}, vus.map(vignette)), mot, h('div.rangee.fin', {}, fini ? null : bouton(famille === 'village' ? 'Voir les autres' : 'Voir une autre idée', 'idee', autre, '.doux'), bouton('Continuer', 'jouer', () => { window.Voix.arreter(); jeu.ouvrir(famille); }, '.premier'))));
    voile.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fermer(); });
    return voile;
  }

  function corps(f, jeu) {
    const e = h('div.corps.mes-projets', {});
    const carte = (famille) => {
      const [nom, question] = CARTES[famille], a = P.avancement(f, famille), texte = `${nom}. ${question} ${a.commence ? `${a.nom} : ` : ''}${a.geste}.`;
      const b = h('button.carte.projet' + (a.commence ? '.commence' : ''), { type: 'button', 'data-projet': famille, onclick: () => { window.Voix.arreter(); if (!a.commence) { jeu.ouvrir(famille); return; } const v = fiche(f, famille, jeu); e.append(v); v.querySelector('.premier').focus({ preventScroll: true }); } },
        image(`images/cartes/projet-${famille}.webp`, '', 'illustration'), h('b', {}, nom), h('span.question', {}, a.commence ? a.nom : question), h('span.geste', {}, trace('jouer'), a.geste));
      return h('div.carte-projet', {}, b, ecouter(texte, nom));
    };
    e.append(window.Fete ? window.Fete.invitation(f, jeu) : '', h('div.trois-projets', {}, P.FAMILLES.map(carte)), h('p.note', {}, 'Tu peux arrêter et reprendre quand tu veux. Rien ne presse.'));
    return e;
  }
  window.MesProjets = { corps, etapes };
})();
